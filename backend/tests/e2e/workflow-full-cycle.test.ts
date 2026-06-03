import request from 'supertest';
import path from 'path';
import fs from 'fs';
import { createApp } from '../../src/app';
import { loginAs, prisma } from '../helpers/setup';

const app = createApp();

describe('E2E Full Workflow Cycle', () => {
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

  it('complete cycle: staff create -> review -> approve -> public visible', async () => {
    const { token: staffToken } = await loginAs('staff@webcosoyte.vn');
    const district = await prisma.district.findFirst({ where: { code: 'VL-TPVL' } });
    const ward = await prisma.ward.findFirst({ where: { districtId: district!.id } });
    const type = await prisma.facilityType.findFirst({ where: { code: 'TYT' } });
    const province = await prisma.province.findFirst({ where: { code: 'VL' } });

    const createRes = await request(app)
      .post('/api/v1/facilities')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        code: 'E2E-001',
        name: 'Trạm Y Tế E2E Test',
        facilityTypeId: type!.id,
        addressLine: '999 Nguyễn Huệ, Phường Long Châu, tỉnh Vĩnh Long',
        provinceId: province!.id,
        districtId: district!.id,
        wardId: ward!.id,
        latitude: 10.254,
        longitude: 105.972,
      });
    expect(createRes.status).toBe(201);
    const facilityId = createRes.body.data.id;
    const slug = createRes.body.data.slug;

    await request(app)
      .post(`/api/v1/facilities/${facilityId}/attachments`)
      .set('Authorization', `Bearer ${staffToken}`)
      .field('type', 'facade')
      .attach('file', testImagePath);

    const submitRes = await request(app)
      .post(`/api/v1/facilities/${facilityId}/submit`)
      .set('Authorization', `Bearer ${staffToken}`);
    expect(submitRes.body.data.status).toBe('pending_review');

    const { token: reviewerToken } = await loginAs('reviewer@webcosoyte.vn');
    const queueRes = await request(app)
      .get('/api/v1/facilities/queue')
      .set('Authorization', `Bearer ${reviewerToken}`);
    expect(queueRes.body.data.some((f: { id: string }) => f.id === facilityId)).toBe(true);

    await request(app)
      .post(`/api/v1/facilities/${facilityId}/review`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({ action: 'verified', note: 'OK', checklist: { addressMatch: true } });

    const { token: managerToken } = await loginAs('manager@webcosoyte.vn');
    const approveRes = await request(app)
      .post(`/api/v1/facilities/${facilityId}/approve`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(approveRes.body.data.status).toBe('approved');

    const nearbyRes = await request(app)
      .get('/api/v1/public/facilities/nearby')
      .query({ lat: 10.254, lng: 105.972, radiusKm: 2 });
    expect(nearbyRes.body.data.some((f: { slug: string }) => f.slug === slug)).toBe(true);

    const { token: adminToken } = await loginAs('admin@webcosoyte.vn');
    const dashRes = await request(app)
      .get('/api/v1/dashboard/admin')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dashRes.body.data.kpis.approved).toBeGreaterThan(0);

    const auditRes = await request(app)
      .get('/api/v1/audit-logs?entity=facility')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditRes.body.data.items.some((l: { entityId: string }) => l.entityId === facilityId)).toBe(true);
  });
});
