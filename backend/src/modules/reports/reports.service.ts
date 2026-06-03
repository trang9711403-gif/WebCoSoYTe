import ExcelJS from 'exceljs';
import { Prisma } from '@prisma/client';
import prisma from '../../prisma/client';
import { AuthUser } from '../../types/express';
import { buildScopeFilter } from '../../middleware/scope';

export async function exportFacilities(user: AuthUser) {
  const scope = buildScopeFilter(user);
  const where: Prisma.FacilityWhereInput = { deletedAt: null, ...scope };

  const facilities = await prisma.facility.findMany({
    where,
    include: { facilityType: true, district: true, ward: true },
    orderBy: { name: 'asc' },
  });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Facilities');

  sheet.columns = [
    { header: 'Mã', key: 'code', width: 15 },
    { header: 'Tên', key: 'name', width: 30 },
    { header: 'Loại', key: 'type', width: 20 },
    { header: 'Địa chỉ', key: 'address', width: 40 },
    { header: 'Quận/Huyện', key: 'district', width: 20 },
    { header: 'Phường/Xã', key: 'ward', width: 20 },
    { header: 'Lat', key: 'lat', width: 12 },
    { header: 'Lng', key: 'lng', width: 12 },
    { header: 'Trạng thái', key: 'status', width: 15 },
    { header: 'Có ảnh thực địa', key: 'hasPhoto', width: 15 },
    { header: 'Mapillary (≤1km)', key: 'mapillaryCoverage', width: 18 },
  ];

  for (const f of facilities) {
    sheet.addRow({
      code: f.code,
      name: f.name,
      type: f.facilityType.name,
      address: f.addressLine,
      district: f.district.name,
      ward: f.ward.name,
      lat: f.latitude?.toString() ?? '',
      lng: f.longitude?.toString() ?? '',
      status: f.status,
      hasPhoto: f.hasFieldPhoto ? 'Có' : 'Không',
      mapillaryCoverage: f.mapillaryHasCoverage
        ? `Có${f.mapillaryDistanceM != null ? ` (~${Math.round(Number(f.mapillaryDistanceM))}m)` : ''}`
        : 'Không',
    });
  }

  return workbook.xlsx.writeBuffer();
}

export async function exportAuditLogs(user: AuthUser) {
  const scope = buildScopeFilter(user);
  let facilityIds: string[] | undefined;

  if (user.role === 'manager' && scope.districtId) {
    const facilities = await prisma.facility.findMany({
      where: { districtId: scope.districtId as Prisma.StringFilter, deletedAt: null },
      select: { id: true },
    });
    facilityIds = facilities.map((f) => f.id);
  }

  const logs = await prisma.auditLog.findMany({
    where: {
      ...(facilityIds && { entity: 'facility', entityId: { in: facilityIds } }),
      ...(user.role === 'manager' && !facilityIds?.length && { id: '__none__' }),
    },
    include: { user: { select: { email: true, fullName: true } } },
    orderBy: { createdAt: 'desc' },
    take: 5000,
  });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Audit Logs');

  sheet.columns = [
    { header: 'Thời gian', key: 'time', width: 20 },
    { header: 'User', key: 'user', width: 25 },
    { header: 'Entity', key: 'entity', width: 15 },
    { header: 'Action', key: 'action', width: 15 },
    { header: 'Entity ID', key: 'entityId', width: 40 },
  ];

  for (const log of logs) {
    sheet.addRow({
      time: log.createdAt.toISOString(),
      user: log.user?.email ?? 'system',
      entity: log.entity,
      action: log.action,
      entityId: log.entityId,
    });
  }

  return workbook.xlsx.writeBuffer();
}
