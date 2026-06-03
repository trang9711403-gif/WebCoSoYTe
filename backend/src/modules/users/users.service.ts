import { Role, UserStatus } from '@prisma/client';
import prisma from '../../prisma/client';
import { hashPassword } from '../auth/auth.service';
import { createAuditLog } from '../../utils/audit';
import { NotFoundError } from '../../utils/errors';

export async function listUsers(filters: {
  role?: Role;
  status?: UserStatus;
  q?: string;
  page?: number;
  limit?: number;
}) {
  const page = filters.page || 1;
  const limit = Math.min(filters.limit || 20, 100);
  const skip = (page - 1) * limit;

  const where = {
    ...(filters.role && { role: filters.role }),
    ...(filters.status && { status: filters.status }),
    ...(filters.q && {
      OR: [
        { email: { contains: filters.q, mode: 'insensitive' as const } },
        { fullName: { contains: filters.q, mode: 'insensitive' as const } },
      ],
    }),
  };

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        status: true,
        phone: true,
        createdAt: true,
        scopes: { include: { district: true, ward: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return { items, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
}

export async function getUser(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    include: { scopes: { include: { district: true, ward: true } } },
  });
  if (!user) throw new NotFoundError('User not found');
  const { passwordHash: _, ...rest } = user;
  return rest;
}

export async function createUser(
  data: {
    email: string;
    password: string;
    fullName: string;
    role: Role;
    phone?: string;
    scopes?: { districtId: string; wardId?: string }[];
  },
  adminId: string
) {
  const passwordHash = await hashPassword(data.password);
  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      fullName: data.fullName,
      role: data.role,
      phone: data.phone,
      scopes: data.scopes?.length
        ? { create: data.scopes.map((s) => ({ districtId: s.districtId, wardId: s.wardId })) }
        : undefined,
    },
    include: { scopes: true },
  });

  await createAuditLog({
    userId: adminId,
    entity: 'user',
    entityId: user.id,
    action: 'create',
    newValues: { email: user.email, role: user.role },
  });

  const { passwordHash: _, ...rest } = user;
  return rest;
}

export async function updateUser(
  id: string,
  data: {
    fullName?: string;
    role?: Role;
    status?: UserStatus;
    phone?: string;
    password?: string;
    scopes?: { districtId: string; wardId?: string }[];
  },
  adminId: string
) {
  const existing = await getUser(id);

  if (data.scopes !== undefined) {
    await prisma.userScope.deleteMany({ where: { userId: id } });
    if (data.scopes.length > 0) {
      await prisma.userScope.createMany({
        data: data.scopes.map((s) => ({ userId: id, districtId: s.districtId, wardId: s.wardId })),
      });
    }
  }

  const updateData: Record<string, unknown> = {};
  if (data.fullName) updateData.fullName = data.fullName;
  if (data.role) updateData.role = data.role;
  if (data.status) updateData.status = data.status;
  if (data.phone !== undefined) updateData.phone = data.phone;
  if (data.password) updateData.passwordHash = await hashPassword(data.password);

  const user = await prisma.user.update({
    where: { id },
    data: updateData,
    include: { scopes: { include: { district: true, ward: true } } },
  });

  await createAuditLog({
    userId: adminId,
    entity: 'user',
    entityId: id,
    action: 'update',
    oldValues: { role: existing.role, status: existing.status },
    newValues: { role: user.role, status: user.status },
  });

  const { passwordHash: _, ...rest } = user;
  return rest;
}

export async function deleteUser(id: string, adminId: string) {
  const user = await prisma.user.update({
    where: { id },
    data: { status: 'locked' },
  });

  await createAuditLog({
    userId: adminId,
    entity: 'user',
    entityId: id,
    action: 'lock',
    newValues: { status: 'locked' },
  });

  const { passwordHash: _, ...rest } = user;
  return rest;
}
