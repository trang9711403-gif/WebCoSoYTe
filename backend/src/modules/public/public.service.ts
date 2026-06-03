import { Prisma } from '@prisma/client';
import prisma from '../../prisma/client';
import { NotFoundError } from '../../utils/errors';
import { serializeFacility } from '../../utils/helpers';

export async function listPublicFacilities(filters: {
  q?: string;
  facilityTypeId?: string;
  provinceId?: string;
  districtId?: string;
  wardId?: string;
  hasFieldPhoto?: boolean;
  page?: number;
  limit?: number;
}) {
  const page = filters.page || 1;
  const limit = Math.min(filters.limit || 20, 100);
  const skip = (page - 1) * limit;

  const where: Prisma.FacilityWhereInput = {
    status: 'approved',
    deletedAt: null,
    ...(filters.facilityTypeId && { facilityTypeId: filters.facilityTypeId }),
    ...(filters.provinceId && { provinceId: filters.provinceId }),
    ...(filters.districtId && { districtId: filters.districtId }),
    ...(filters.wardId && { wardId: filters.wardId }),
    ...(filters.hasFieldPhoto !== undefined && { hasFieldPhoto: filters.hasFieldPhoto }),
    ...(filters.q && {
      OR: [
        { name: { contains: filters.q, mode: 'insensitive' } },
        { addressLine: { contains: filters.q, mode: 'insensitive' } },
      ],
    }),
  };

  const [items, total] = await Promise.all([
    prisma.facility.findMany({
      where,
      select: {
        id: true,
        code: true,
        name: true,
        slug: true,
        addressLine: true,
        latitude: true,
        longitude: true,
        hasFieldPhoto: true,
        mapillaryHasCoverage: true,
        phone: true,
        facilityType: { select: { code: true, name: true, icon: true } },
        district: { select: { name: true } },
        ward: { select: { name: true } },
      },
      skip,
      take: limit,
      orderBy: { name: 'asc' },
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

export async function getPublicFacility(slug: string) {
  const facility = await prisma.facility.findFirst({
    where: { slug, status: 'approved', deletedAt: null },
    include: {
      facilityType: true,
      district: true,
      ward: true,
      attachments: {
        select: {
          id: true,
          type: true,
          filePath: true,
          fileName: true,
          capturedLat: true,
          capturedLng: true,
          capturedAt: true,
        },
      },
    },
  });
  if (!facility) throw new NotFoundError('Facility not found');
  return serializeFacility(facility);
}

export async function findNearby(lat: number, lng: number, radiusKm: number, limit = 20) {
  const radiusMeters = radiusKm * 1000;

  const items = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      slug: string;
      address_line: string;
      latitude: number;
      longitude: number;
      distance_m: number;
    }>
  >`
    SELECT
      f.id,
      f.name,
      f.slug,
      f.address_line,
      f.latitude::float,
      f.longitude::float,
      ST_Distance(
        f.location,
        ST_SetSRID(ST_MakePoint(${lng}::float, ${lat}::float), 4326)::geography
      ) AS distance_m
    FROM facilities f
    WHERE f.status = 'approved'
      AND f.deleted_at IS NULL
      AND f.location IS NOT NULL
      AND ST_DWithin(
        f.location,
        ST_SetSRID(ST_MakePoint(${lng}::float, ${lat}::float), 4326)::geography,
        ${radiusMeters}::float
      )
    ORDER BY distance_m ASC
    LIMIT ${limit}
  `;

  return items.map((item) => ({
    ...item,
    distanceKm: Math.round((item.distance_m / 1000) * 100) / 100,
  }));
}

export async function getPublicStats(provinceId?: string) {
  const where: Prisma.FacilityWhereInput = {
    status: 'approved',
    deletedAt: null,
    ...(provinceId && { provinceId }),
  };

  const [total, withPhoto, byType] = await Promise.all([
    prisma.facility.count({ where }),
    prisma.facility.count({ where: { ...where, hasFieldPhoto: true } }),
    prisma.facility.groupBy({
      by: ['facilityTypeId'],
      where,
      _count: true,
    }),
  ]);

  const types = await prisma.facilityType.findMany();
  const typeMap = Object.fromEntries(types.map((t) => [t.id, t]));

  return {
    total,
    withFieldPhoto: withPhoto,
    byType: byType.map((b) => ({
      type: typeMap[b.facilityTypeId],
      count: b._count,
    })),
  };
}
