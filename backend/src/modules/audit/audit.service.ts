import { Prisma } from '@prisma/client';
import prisma from '../../prisma/client';
import { AuthUser } from '../../types/express';
import { getUserDistrictIds } from '../../middleware/scope';

export async function listAuditLogs(
  user: AuthUser,
  filters: { entity?: string; entityId?: string; page?: number; limit?: number }
) {
  const page = filters.page || 1;
  const limit = Math.min(filters.limit || 50, 100);
  const skip = (page - 1) * limit;

  let where: Prisma.AuditLogWhereInput = {
    ...(filters.entity && { entity: filters.entity }),
    ...(filters.entityId && { entityId: filters.entityId }),
  };

  if (user.role === 'manager') {
    const districtIds = getUserDistrictIds(user);
    const facilities = await prisma.facility.findMany({
      where: { districtId: { in: districtIds } },
      select: { id: true },
    });
    where = {
      ...where,
      entity: 'facility',
      entityId: { in: facilities.map((f) => f.id) },
    };
  }

  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: { user: { select: { id: true, email: true, fullName: true } } },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
}
