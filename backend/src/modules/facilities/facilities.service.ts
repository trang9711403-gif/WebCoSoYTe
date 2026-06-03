import { FacilityStatus, Prisma, ReviewAction } from '@prisma/client';
import prisma from '../../prisma/client';
import { AuthUser } from '../../types/express';
import { createAuditLog } from '../../utils/audit';
import { uniqueSlug, serializeFacility } from '../../utils/helpers';
import {
  assertFacilityAccess,
  buildScopeFilter,
  canDeleteFacility,
  canEditFacility,
} from '../../middleware/scope';
import { AppError, ForbiddenError, NotFoundError } from '../../utils/errors';
import * as mapillaryService from '../mapillary/mapillary.service';

const facilityInclude = {
  facilityType: true,
  district: true,
  ward: true,
  createdBy: { select: { id: true, fullName: true, email: true } },
  attachments: true,
  reviews: { include: { reviewer: { select: { id: true, fullName: true } } }, orderBy: { createdAt: 'desc' as const } },
};

export async function listFacilities(
  user: AuthUser,
  filters: {
    q?: string;
    status?: FacilityStatus[];
    facilityTypeId?: string[];
    districtId?: string[];
    createdBy?: string;
    missingCoords?: boolean;
    missingFieldPhoto?: boolean;
    page?: number;
    limit?: number;
  }
) {
  const scope = buildScopeFilter(user);
  const page = filters.page || 1;
  const limit = Math.min(filters.limit || 20, 100);
  const skip = (page - 1) * limit;

  const where: Prisma.FacilityWhereInput = {
    deletedAt: null,
    ...scope,
    ...(filters.status?.length && { status: { in: filters.status } }),
    ...(filters.facilityTypeId?.length && { facilityTypeId: { in: filters.facilityTypeId } }),
    ...(filters.districtId?.length && { districtId: { in: filters.districtId } }),
    ...(filters.createdBy && { createdById: filters.createdBy }),
    ...(filters.missingCoords && { OR: [{ latitude: null }, { longitude: null }] }),
    ...(filters.missingFieldPhoto && { hasFieldPhoto: false }),
    ...(filters.q && {
      OR: [
        { name: { contains: filters.q, mode: 'insensitive' } },
        { addressLine: { contains: filters.q, mode: 'insensitive' } },
        { code: { contains: filters.q, mode: 'insensitive' } },
      ],
    }),
  };

  if (user.role === 'staff') {
    where.OR = [
      { createdById: user.id },
      ...(scope.districtId && typeof scope.districtId === 'object' && 'in' in scope.districtId
        ? [{ districtId: scope.districtId }]
        : []),
    ];
    delete (where as Record<string, unknown>).districtId;
  }

  const [items, total] = await Promise.all([
    prisma.facility.findMany({
      where,
      include: facilityInclude,
      skip,
      take: limit,
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.facility.count({ where }),
  ]);

  return {
    items: items.map(serializeFacility),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getFacility(user: AuthUser, id: string) {
  await assertFacilityAccess(user, id);
  const facility = await prisma.facility.findFirst({
    where: { id, deletedAt: null },
    include: facilityInclude,
  });
  if (!facility) throw new NotFoundError('Facility not found');
  return serializeFacility(facility);
}

export async function createFacility(
  user: AuthUser,
  data: {
    code: string;
    name: string;
    facilityTypeId: string;
    phone?: string;
    email?: string;
    website?: string;
    addressLine: string;
    provinceId: string;
    districtId: string;
    wardId: string;
    latitude?: number;
    longitude?: number;
    description?: string;
    verificationNote?: string;
  }
) {
  if (user.role === 'staff' || user.role === 'manager') {
    const scope = buildScopeFilter(user);
    if (scope.districtId && typeof scope.districtId === 'object' && 'in' in scope.districtId) {
      if (!scope.districtId.in.includes(data.districtId)) {
        throw new ForbiddenError('District not in your scope');
      }
    }
  }

  const slug = await uniqueSlug(data.name, async (s) => {
    const exists = await prisma.facility.findUnique({ where: { slug: s } });
    return !!exists;
  });

  const facility = await prisma.facility.create({
    data: {
      ...data,
      slug,
      status: 'draft',
      createdById: user.id,
      latitude: data.latitude,
      longitude: data.longitude,
    },
    include: facilityInclude,
  });

  await syncLocation(facility.id, data.latitude, data.longitude);
  if (data.latitude != null && data.longitude != null) {
    void mapillaryService.syncFacilityMapillaryCoverage(facility.id).catch(() => undefined);
  }

  await createAuditLog({
    userId: user.id,
    entity: 'facility',
    entityId: facility.id,
    action: 'create',
    newValues: { name: facility.name, status: facility.status },
  });

  return serializeFacility(facility);
}

export async function updateFacility(
  user: AuthUser,
  id: string,
  data: Partial<{
    name: string;
    phone: string;
    email: string;
    website: string;
    addressLine: string;
    description: string;
    verificationNote: string;
    openingHours: unknown;
  }>
) {
  const facility = await assertFacilityAccess(user, id);
  if (!canEditFacility(user, facility)) {
    throw new ForbiddenError('Cannot edit facility in current status');
  }

  const updated = await prisma.facility.update({
    where: { id },
    data: { ...data, updatedById: user.id, openingHours: data.openingHours as Prisma.InputJsonValue },
    include: facilityInclude,
  });

  await createAuditLog({
    userId: user.id,
    entity: 'facility',
    entityId: id,
    action: 'update',
    oldValues: { name: facility.name },
    newValues: data,
  });

  return serializeFacility(updated);
}

export async function updateLocation(user: AuthUser, id: string, latitude: number, longitude: number) {
  const facility = await assertFacilityAccess(user, id);
  if (!canEditFacility(user, facility) && user.role !== 'admin' && user.role !== 'manager') {
    throw new ForbiddenError('Cannot update location');
  }

  const updated = await prisma.facility.update({
    where: { id },
    data: { latitude, longitude, updatedById: user.id },
    include: facilityInclude,
  });

  await syncLocation(id, latitude, longitude);
  void mapillaryService.syncFacilityMapillaryCoverage(id).catch(() => undefined);

  await createAuditLog({
    userId: user.id,
    entity: 'facility',
    entityId: id,
    action: 'update_location',
    newValues: { latitude, longitude },
  });

  return serializeFacility(updated);
}

async function syncLocation(id: string, latitude?: number | null, longitude?: number | null) {
  if (latitude != null && longitude != null) {
    await prisma.$executeRawUnsafe(
      `UPDATE facilities SET location = ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography WHERE id = '${id}'`
    );
  }
}

export async function deleteFacility(user: AuthUser, id: string) {
  const facility = await assertFacilityAccess(user, id);
  if (!canDeleteFacility(user, facility)) {
    throw new ForbiddenError('Cannot delete facility');
  }

  const deleted = await prisma.facility.update({
    where: { id },
    data: { deletedAt: new Date(), updatedById: user.id },
    include: facilityInclude,
  });

  await createAuditLog({
    userId: user.id,
    entity: 'facility',
    entityId: id,
    action: 'soft_delete',
  });

  return deleted;
}

// Workflow transitions
export async function submitForReview(user: AuthUser, id: string) {
  const facility = await assertFacilityAccess(user, id);
  if (!['draft', 'needs_revision'].includes(facility.status)) {
    throw new AppError('Facility cannot be submitted in current status', 400);
  }
  if (!facility.latitude || !facility.longitude) {
    throw new AppError('Location is required before submission', 400);
  }

  const updated = await prisma.facility.update({
    where: { id },
    data: { status: 'pending_review', submittedAt: new Date(), updatedById: user.id },
    include: facilityInclude,
  });

  await createAuditLog({
    userId: user.id,
    entity: 'facility',
    entityId: id,
    action: 'submit',
    oldValues: { status: facility.status },
    newValues: { status: 'pending_review' },
  });

  return updated;
}

export async function reviewFacility(
  user: AuthUser,
  id: string,
  action: ReviewAction,
  note?: string,
  checklist?: Record<string, boolean>
) {
  const facility = await prisma.facility.findFirst({ where: { id, deletedAt: null } });
  if (!facility) throw new NotFoundError('Facility not found');
  if (facility.status !== 'pending_review') {
    throw new AppError('Facility is not pending review', 400);
  }

  const statusMap: Record<ReviewAction, FacilityStatus> = {
    verified: 'verified',
    needs_revision: 'needs_revision',
    rejected: 'rejected',
  };

  const newStatus = statusMap[action];

  await prisma.facilityReview.create({
    data: {
      facilityId: id,
      reviewerId: user.id,
      action,
      note,
      checklistJson: checklist,
    },
  });

  const updated = await prisma.facility.update({
    where: { id },
    data: {
      status: newStatus,
      revisionNote: action === 'needs_revision' ? note : facility.revisionNote,
      verifiedAt: action === 'verified' ? new Date() : facility.verifiedAt,
      verifiedById: action === 'verified' ? user.id : facility.verifiedById,
      updatedById: user.id,
    },
    include: facilityInclude,
  });

  await createAuditLog({
    userId: user.id,
    entity: 'facility',
    entityId: id,
    action: `review_${action}`,
    newValues: { status: newStatus, note },
  });

  return updated;
}

export async function approveFacility(user: AuthUser, id: string) {
  const facility = await assertFacilityAccess(user, id);
  if (facility.status !== 'verified') {
    throw new AppError('Only verified facilities can be approved', 400);
  }

  const updated = await prisma.facility.update({
    where: { id },
    data: {
      status: 'approved',
      approvedAt: new Date(),
      approvedById: user.id,
      updatedById: user.id,
    },
    include: facilityInclude,
  });

  await createAuditLog({
    userId: user.id,
    entity: 'facility',
    entityId: id,
    action: 'approve',
    newValues: { status: 'approved' },
  });

  return updated;
}

export async function rejectFinal(user: AuthUser, id: string, note?: string) {
  const facility = await assertFacilityAccess(user, id);
  if (facility.status !== 'verified') {
    throw new AppError('Only verified facilities can be rejected', 400);
  }

  const updated = await prisma.facility.update({
    where: { id },
    data: { status: 'rejected', revisionNote: note, updatedById: user.id },
    include: facilityInclude,
  });

  await createAuditLog({
    userId: user.id,
    entity: 'facility',
    entityId: id,
    action: 'reject_final',
    newValues: { status: 'rejected' },
  });

  return updated;
}

export async function inactivateFacility(user: AuthUser, id: string) {
  const facility = await assertFacilityAccess(user, id);

  const updated = await prisma.facility.update({
    where: { id },
    data: { status: 'inactive', updatedById: user.id },
    include: facilityInclude,
  });

  await createAuditLog({
    userId: user.id,
    entity: 'facility',
    entityId: id,
    action: 'inactivate',
    newValues: { status: 'inactive' },
  });

  return updated;
}

export async function bulkApprove(user: AuthUser, ids: string[]) {
  const results = [];
  for (const id of ids) {
    try {
      const result = await approveFacility(user, id);
      results.push({ id, success: true, data: result });
    } catch (err) {
      results.push({ id, success: false, error: (err as Error).message });
    }
  }
  return results;
}

export async function getReviewQueue(user: AuthUser) {
  const items = await prisma.facility.findMany({
    where: { status: 'pending_review', deletedAt: null },
    include: facilityInclude,
    orderBy: { submittedAt: 'asc' },
  });
  return items.map(serializeFacility);
}
