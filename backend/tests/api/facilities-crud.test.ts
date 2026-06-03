import request from 'supertest';
import { createApp } from '../../src/app';
import { loginAs, prisma } from '../helpers/setup';

const app = createApp();

describe('Facilities CRUD', () => {
  it('Admin creates facility', async () => {
    const { token } = await loginAs('admin@webcosoyte.vn');
    const district = await prisma.district.findFirst({ where: { code: 'VL-TPVL' } });
    const ward = await prisma.ward.findFirst({ where: { districtId: district!.id } });
    const type = await prisma.facilityType.findFirst();
    const province = await prisma.province.findFirst({ where: { code: 'VL' } });

    const res = await request(app)
      .post('/api/v1/facilities')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: `CS-ADMIN-${Date.now()}`,
        name: 'PK Admin Tạo',
        facilityTypeId: type!.id,
        addressLine: '123 Admin Street',
        provinceId: province!.id,
        districtId: district!.id,
        wardId: ward!.id,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('draft');
  });

  it('Returns 400 when required fields are missing', async () => {
    const { token } = await loginAs('admin@webcosoyte.vn');

    const res = await request(app)
      .post('/api/v1/facilities')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: '',
        name: 'A',
        facilityTypeId: '',
        addressLine: '123',
        provinceId: '',
        districtId: '',
        wardId: '',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toBeDefined();
  });

  it('Staff creates facility in scope', async () => {
    const { token } = await loginAs('staff@webcosoyte.vn');
    const district = await prisma.district.findFirst({ where: { code: 'VL-TPVL' } });
    const ward = await prisma.ward.findFirst({ where: { districtId: district!.id } });
    const type = await prisma.facilityType.findFirst();
    const province = await prisma.province.findFirst({ where: { code: 'VL' } });

    const res = await request(app)
      .post('/api/v1/facilities')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: 'CS-NEW-001',
        name: 'PK Mới Staff Tạo',
        facilityTypeId: type!.id,
        addressLine: '456 Nguyễn Huệ, Q1',
        provinceId: province!.id,
        districtId: district!.id,
        wardId: ward!.id,
        latitude: 10.777,
        longitude: 106.701,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('draft');
  });

  it('Staff lists facilities', async () => {
    const { token } = await loginAs('staff@webcosoyte.vn');
    const res = await request(app)
      .get('/api/v1/facilities')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThan(0);
  });

  it('Manager can soft delete facility', async () => {
    const { token: staffToken } = await loginAs('staff@webcosoyte.vn');
    const district = await prisma.district.findFirst({ where: { code: 'VL-TPVL' } });
    const ward = await prisma.ward.findFirst({ where: { districtId: district!.id } });
    const type = await prisma.facilityType.findFirst();
    const province = await prisma.province.findFirst({ where: { code: 'VL' } });

    const createRes = await request(app)
      .post('/api/v1/facilities')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        code: 'CS-DEL-001',
        name: 'PK Xóa Test',
        facilityTypeId: type!.id,
        addressLine: '789 Lê Lợi',
        provinceId: province!.id,
        districtId: district!.id,
        wardId: ward!.id,
      });

    const facilityId = createRes.body.data.id;
    const { token: managerToken } = await loginAs('manager@webcosoyte.vn');

    const deleteRes = await request(app)
      .delete(`/api/v1/facilities/${facilityId}`)
      .set('Authorization', `Bearer ${managerToken}`);

    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.data.deletedAt).toBeDefined();
  });

  it('PATCH location updates coordinates', async () => {
    const { token } = await loginAs('staff@webcosoyte.vn');
    const district = await prisma.district.findFirst({ where: { code: 'VL-TPVL' } });
    const ward = await prisma.ward.findFirst({ where: { districtId: district!.id } });
    const type = await prisma.facilityType.findFirst();
    const province = await prisma.province.findFirst({ where: { code: 'VL' } });

    const createRes = await request(app)
      .post('/api/v1/facilities')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: `CS-LOC-${Date.now()}`,
        name: 'PK Location Test',
        facilityTypeId: type!.id,
        addressLine: '100 Loc St',
        provinceId: province!.id,
        districtId: district!.id,
        wardId: ward!.id,
      });

    const facilityId = createRes.body.data.id;

    const res = await request(app)
      .patch(`/api/v1/facilities/${facilityId}/location`)
      .set('Authorization', `Bearer ${token}`)
      .send({ latitude: 10.78, longitude: 106.71 });

    expect(res.status).toBe(200);
    expect(Number(res.body.data.latitude)).toBeCloseTo(10.78, 1);
  });
});
