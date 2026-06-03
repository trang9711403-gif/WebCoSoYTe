import { AuthUser } from '../types/express';
import { ForbiddenError, NotFoundError } from '../utils/errors';
import prisma from '../prisma/client';
import { FacilityStatus, Role } from '@prisma/client';

export function getUserDistrictIds(user: AuthUser): string[] {
  return [...new Set(user.scopes.map((s) => s.districtId))];
}

export function userHasDistrictAccess(user: AuthUser, districtId: string): boolean {
  if (user.role === 'admin') return true;
  if (user.role === 'reviewer') return true;
  return getUserDistrictIds(user).includes(districtId);
}

export function buildScopeFilter(user: AuthUser) {
  if (user.role === 'admin' || user.role === 'reviewer') {
    return {};
  }
  const districtIds = getUserDistrictIds(user);
  if (districtIds.length === 0) {
    return { districtId: '__none__' };
  }
  return { districtId: { in: districtIds } };
}

export async function assertFacilityAccess(user: AuthUser, facilityId: string) {
  const facility = await prisma.facility.findFirst({
    where: { id: facilityId, deletedAt: null },
  });
  if (!facility) throw new NotFoundError('Facility not found');

  if (user.role === 'admin') return facility;
  if (user.role === 'reviewer') return facility;

  if (user.role === 'staff') {
    const inScope = userHasDistrictAccess(user, facility.districtId);
    const isOwner = facility.createdById === user.id;
    if (!inScope && !isOwner) {
      throw new ForbiddenError('No access to this facility');
    }
    return facility;
  }

  if (user.role === 'manager') {
    if (!userHasDistrictAccess(user, facility.districtId)) {
      throw new ForbiddenError('No access to this facility in your scope');
    }
    return facility;
  }

  throw new ForbiddenError('No access');
}

export function canEditFacility(
  user: AuthUser,
  facility: { status: FacilityStatus; createdById: string; districtId: string }
): boolean {
  if (user.role === 'admin') return true;
  if (user.role === 'manager') return userHasDistrictAccess(user, facility.districtId);
  if (user.role === 'staff') {
    const editable = ['draft', 'needs_revision'].includes(facility.status);
    return (
      editable &&
      userHasDistrictAccess(user, facility.districtId) &&
      facility.createdById === user.id
    );
  }
  return false;
}

export function canDeleteFacility(user: AuthUser, facility: { districtId: string }): boolean {
  if (user.role === 'admin') return true;
  if (user.role === 'manager') return userHasDistrictAccess(user, facility.districtId);
  return false;
}
