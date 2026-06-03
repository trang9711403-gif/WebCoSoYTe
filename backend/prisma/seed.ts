import { PrismaClient, Role, FacilityStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { vinhLongFacilities, vinhLongDistricts } from './data/vinh-long-facilities';

const prisma = new PrismaClient();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

async function main() {
  console.log('Seeding database — tỉnh Vĩnh Long...');

  await prisma.auditLog.deleteMany();
  await prisma.facilityReview.deleteMany();
  await prisma.facilityAttachment.deleteMany();
  await prisma.facility.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.userScope.deleteMany();
  await prisma.user.deleteMany();
  await prisma.ward.deleteMany();
  await prisma.district.deleteMany();
  await prisma.province.deleteMany();
  await prisma.facilityType.deleteMany();
  await prisma.geocodeCache.deleteMany();

  const passwordHash = await bcrypt.hash('Password123!', 12);

  const province = await prisma.province.create({
    data: { code: 'VL', name: 'Tỉnh Vĩnh Long' },
  });

  const districtMap = new Map<string, string>();
  for (const d of vinhLongDistricts) {
    const district = await prisma.district.create({
      data: { code: d.code, name: d.name, provinceId: province.id },
    });
    districtMap.set(d.code, district.id);
  }

  const wardMap = new Map<string, string>();
  for (const f of vinhLongFacilities) {
    const wardKey = `${f.districtCode}::${f.wardName}`;
    if (wardMap.has(wardKey)) continue;
    const districtId = districtMap.get(f.districtCode)!;
    const wardCode = `${f.districtCode}-${slugify(f.wardName).slice(0, 40)}`;
    const ward = await prisma.ward.create({
      data: {
        code: wardCode,
        name: f.wardName,
        districtId,
      },
    });
    wardMap.set(wardKey, ward.id);
  }

  const typeRecords = await Promise.all([
    prisma.facilityType.create({ data: { code: 'BV', name: 'Bệnh viện', icon: 'hospital' } }),
    prisma.facilityType.create({ data: { code: 'PK', name: 'Phòng khám đa khoa', icon: 'clinic' } }),
    prisma.facilityType.create({ data: { code: 'TYT', name: 'Trạm y tế', icon: 'health' } }),
    prisma.facilityType.create({ data: { code: 'TTYT', name: 'Trung tâm Y tế', icon: 'health-center' } }),
    prisma.facilityType.create({ data: { code: 'PKCN', name: 'Phòng khám/Bệnh viện chuyên khoa', icon: 'specialist' } }),
    prisma.facilityType.create({ data: { code: 'NT', name: 'Nhà thuốc', icon: 'pharmacy' } }),
  ]);

  const typeByCode = Object.fromEntries(typeRecords.map((t) => [t.code, t.id]));

  const tpvlDistrictId = districtMap.get('VL-TPVL')!;
  const tpvlWardId =
    wardMap.get('VL-TPVL::Phường Long Châu') ??
    [...wardMap.entries()].find(([k]) => k.startsWith('VL-TPVL::'))?.[1]!;

  const admin = await prisma.user.create({
    data: {
      email: 'admin@webcosoyte.vn',
      passwordHash,
      fullName: 'Admin Sở Y tế Vĩnh Long',
      role: Role.admin,
      phone: '02703850200',
    },
  });

  const manager = await prisma.user.create({
    data: {
      email: 'manager@webcosoyte.vn',
      passwordHash,
      fullName: 'Manager TP Vĩnh Long',
      role: Role.manager,
      phone: '02703823520',
      scopes: { create: [{ districtId: tpvlDistrictId }] },
    },
  });

  const staff = await prisma.user.create({
    data: {
      email: 'staff@webcosoyte.vn',
      passwordHash,
      fullName: 'Cán bộ Y tế Vĩnh Long',
      role: Role.staff,
      phone: '02703502385',
      scopes: { create: [{ districtId: tpvlDistrictId, wardId: tpvlWardId }] },
    },
  });

  await prisma.user.create({
    data: {
      email: 'reviewer@webcosoyte.vn',
      passwordHash,
      fullName: 'Reviewer Xác Minh Vĩnh Long',
      role: Role.reviewer,
      phone: '02703826421',
    },
  });

  const usedSlugs = new Set<string>();

  for (const f of vinhLongFacilities) {
    const districtId = districtMap.get(f.districtCode)!;
    const wardId = wardMap.get(`${f.districtCode}::${f.wardName}`)!;
    const facilityTypeId = typeByCode[f.type] ?? typeByCode['BV'];

    let slug = slugify(f.name);
    let counter = 1;
    while (usedSlugs.has(slug)) {
      slug = `${slugify(f.name)}-${counter++}`;
    }
    usedSlugs.add(slug);

    const facility = await prisma.facility.create({
      data: {
        code: f.code,
        name: f.name,
        slug,
        facilityTypeId,
        phone: f.phone,
        website: f.website,
        addressLine: f.addressLine,
        provinceId: province.id,
        districtId,
        wardId,
        latitude: f.latitude,
        longitude: f.longitude,
        hasFieldPhoto: false,
        status: FacilityStatus.approved,
        description: `Cơ sở y tế thuộc ${f.districtName}, tỉnh Vĩnh Long`,
        createdById: admin.id,
        approvedById: manager.id,
        approvedAt: new Date(),
      },
    });

    await prisma.$executeRawUnsafe(
      `UPDATE facilities SET location = ST_SetSRID(ST_MakePoint(${f.longitude}, ${f.latitude}), 4326)::geography WHERE id = '${facility.id}'`
    );
  }

  // Giữ vài bản ghi workflow demo trên TP Vĩnh Long
  const demoDraft = await prisma.facility.create({
    data: {
      code: 'VL-DEMO-DRAFT',
      name: 'Phòng khám Demo (Nháp)',
      slug: 'phong-kham-demo-nhap',
      facilityTypeId: typeByCode['PK'],
      addressLine: '100 Nguyễn Huệ, Phường Long Châu, tỉnh Vĩnh Long',
      provinceId: province.id,
      districtId: tpvlDistrictId,
      wardId: tpvlWardId,
      latitude: 10.255,
      longitude: 105.975,
      status: FacilityStatus.draft,
      createdById: staff.id,
    },
  });

  await prisma.$executeRawUnsafe(
    `UPDATE facilities SET location = ST_SetSRID(ST_MakePoint(105.975, 10.255), 4326)::geography WHERE id = '${demoDraft.id}'`
  );

  console.log(`Seed completed: ${vinhLongFacilities.length} cơ sở y tế Vĩnh Long (+ 1 demo draft)`);
  console.log(`Tỉnh: ${province.name} | Huyện/TP: ${vinhLongDistricts.length}`);
  console.log('Users (password: Password123!):');
  console.log('  admin@webcosoyte.vn');
  console.log('  manager@webcosoyte.vn');
  console.log('  staff@webcosoyte.vn');
  console.log('  reviewer@webcosoyte.vn');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
