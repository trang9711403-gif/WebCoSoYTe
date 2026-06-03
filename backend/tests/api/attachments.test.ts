import request from 'supertest';
import path from 'path';
import fs from 'fs';
import { createApp } from '../../src/app';
import { loginAs, prisma } from '../helpers/setup';

const app = createApp();

describe('Attachments API', () => {
  const testImagePath = path.resolve(__dirname, '../helpers/test-image.png');

  beforeAll(() => {
    if (!fs.existsSync(testImagePath)) {
      const pngHeader = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'base64'
      );
      fs.writeFileSync(testImagePath, pngHeader);
    }
  });

  it('upload field photo', async () => {
    const { token } = await loginAs('staff@webcosoyte.vn');
    const district = await prisma.district.findFirst({ where: { code: 'VL-TPVL' } });
    const ward = await prisma.ward.findFirst({ where: { districtId: district!.id } });
    const type = await prisma.facilityType.findFirst();
    const province = await prisma.province.findFirst({ where: { code: 'VL' } });

    const createRes = await request(app)
      .post('/api/v1/facilities')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: `CS-ATT-${Date.now()}`,
        name: 'PK Attachment Test',
        facilityTypeId: type!.id,
        addressLine: '100 Att St',
        provinceId: province!.id,
        districtId: district!.id,
        wardId: ward!.id,
      });

    const facilityId = createRes.body.data.id;

    const res = await request(app)
      .post(`/api/v1/facilities/${facilityId}/attachments`)
      .set('Authorization', `Bearer ${token}`)
      .field('type', 'facade')
      .field('capturedLat', '10.776')
      .field('capturedLng', '106.700')
      .attach('file', testImagePath);

    expect(res.status).toBe(201);
    expect(res.body.data.filePath).toBeDefined();

    const updated = await prisma.facility.findUnique({ where: { id: facilityId } });
    expect(updated!.hasFieldPhoto).toBe(true);
  });

  it('lists attachments for facility', async () => {
    const { token } = await loginAs('staff@webcosoyte.vn');
    const district = await prisma.district.findFirst({ where: { code: 'VL-TPVL' } });
    const ward = await prisma.ward.findFirst({ where: { districtId: district!.id } });
    const type = await prisma.facilityType.findFirst();
    const province = await prisma.province.findFirst({ where: { code: 'VL' } });

    const createRes = await request(app)
      .post('/api/v1/facilities')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: `CS-LIST-ATT-${Date.now()}`,
        name: 'PK List Attachment',
        facilityTypeId: type!.id,
        addressLine: '101 List St',
        provinceId: province!.id,
        districtId: district!.id,
        wardId: ward!.id,
      });

    const facilityId = createRes.body.data.id;

    await request(app)
      .post(`/api/v1/facilities/${facilityId}/attachments`)
      .set('Authorization', `Bearer ${token}`)
      .field('type', 'facade')
      .attach('file', testImagePath);

    const listRes = await request(app)
      .get(`/api/v1/facilities/${facilityId}/attachments`)
      .set('Authorization', `Bearer ${token}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBeGreaterThan(0);
  });

  it('reject invalid mime type', async () => {
    const { token } = await loginAs('staff@webcosoyte.vn');
    const district = await prisma.district.findFirst({ where: { code: 'VL-TPVL' } });
    const ward = await prisma.ward.findFirst({ where: { districtId: district!.id } });
    const type = await prisma.facilityType.findFirst();
    const province = await prisma.province.findFirst({ where: { code: 'VL' } });

    const createRes = await request(app)
      .post('/api/v1/facilities')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: `CS-ATT-BAD-${Date.now()}`,
        name: 'PK Bad File Test',
        facilityTypeId: type!.id,
        addressLine: '100 Bad St',
        provinceId: province!.id,
        districtId: district!.id,
        wardId: ward!.id,
      });

    const facilityId = createRes.body.data.id;
    const txtPath = path.resolve(__dirname, '../helpers/test.txt');
    fs.writeFileSync(txtPath, 'not an image');

    const res = await request(app)
      .post(`/api/v1/facilities/${facilityId}/attachments`)
      .set('Authorization', `Bearer ${token}`)
      .field('type', 'facade')
      .attach('file', txtPath);

    expect(res.status).toBe(400);
    fs.unlinkSync(txtPath);
  });
});
