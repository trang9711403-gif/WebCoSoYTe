import prisma from '../../prisma/client';
import { NotFoundError } from '../../utils/errors';
import { createAuditLog } from '../../utils/audit';

export async function listProvinces() {
  return prisma.province.findMany({ orderBy: { name: 'asc' } });
}

export async function listDistricts(provinceId?: string) {
  return prisma.district.findMany({
    where: provinceId ? { provinceId } : undefined,
    orderBy: { name: 'asc' },
  });
}

export async function listWards(districtId?: string) {
  return prisma.ward.findMany({
    where: districtId ? { districtId } : undefined,
    orderBy: { name: 'asc' },
  });
}

export async function listFacilityTypes() {
  return prisma.facilityType.findMany({ orderBy: { name: 'asc' } });
}

export async function createFacilityType(data: { code: string; name: string; description?: string; icon?: string }, userId: string) {
  const type = await prisma.facilityType.create({ data });
  await createAuditLog({ userId, entity: 'facility_type', entityId: type.id, action: 'create', newValues: data });
  return type;
}

export async function updateFacilityType(id: string, data: { name?: string; description?: string; icon?: string }, userId: string) {
  const existing = await prisma.facilityType.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Facility type not found');
  const type = await prisma.facilityType.update({ where: { id }, data });
  await createAuditLog({ userId, entity: 'facility_type', entityId: id, action: 'update', oldValues: existing, newValues: data });
  return type;
}

export async function deleteFacilityType(id: string, userId: string) {
  const existing = await prisma.facilityType.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Facility type not found');
  await prisma.facilityType.delete({ where: { id } });
  await createAuditLog({ userId, entity: 'facility_type', entityId: id, action: 'delete' });
}
