import request from 'supertest';
import { createApp } from '../../src/app';
import { loginAs, prisma } from '../helpers/setup';

const app = createApp();

describe('Facilities Workflow', () => {
  it('submit -> review -> approve flow', async () => {
    const { token: staffToken } = await loginAs('staff@webcosoyte.vn');
    const district = await prisma.district.findFirst({ where: { code: 'VL-TPVL' } });
    const ward = await prisma.ward.findFirst({ where: { districtId: district!.id } });
    const type = await prisma.facilityType.findFirst();
    const province = await prisma.province.findFirst({ where: { code: 'VL' } });

    const createRes = await request(app)
      .post('/api/v1/facilities')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        code: 'CS-WF-001',
        name: 'Workflow Test PK',
        facilityTypeId: type!.id,
        addressLine: '100 Workflow St',
        provinceId: province!.id,
        districtId: district!.id,
        wardId: ward!.id,
        latitude: 10.776,
        longitude: 106.7,
      });

    const facilityId = createRes.body.data.id;

    const submitRes = await request(app)
      .post(`/api/v1/facilities/${facilityId}/submit`)
      .set('Authorization', `Bearer ${staffToken}`);
    expect(submitRes.status).toBe(200);
    expect(submitRes.body.data.status).toBe('pending_review');

    const { token: reviewerToken } = await loginAs('reviewer@webcosoyte.vn');
    const reviewRes = await request(app)
      .post(`/api/v1/facilities/${facilityId}/review`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({
        action: 'verified',
        note: 'Vị trí khớp',
        checklist: { addressMatch: true, hasSignage: true },
      });
    expect(reviewRes.status).toBe(200);
    expect(reviewRes.body.data.status).toBe('verified');

    const { token: managerToken } = await loginAs('manager@webcosoyte.vn');
    const approveRes = await request(app)
      .post(`/api/v1/facilities/${facilityId}/approve`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.status).toBe('approved');
  });

  it('review needs_revision', async () => {
    const { token: staffToken } = await loginAs('staff@webcosoyte.vn');
    const district = await prisma.district.findFirst({ where: { code: 'VL-TPVL' } });
    const ward = await prisma.ward.findFirst({ where: { districtId: district!.id } });
    const type = await prisma.facilityType.findFirst();
    const province = await prisma.province.findFirst({ where: { code: 'VL' } });

    const createRes = await request(app)
      .post('/api/v1/facilities')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        code: `CS-REV-${Date.now()}`,
        name: 'PK Revision Test',
        facilityTypeId: type!.id,
        addressLine: '200 Revision St',
        provinceId: province!.id,
        districtId: district!.id,
        wardId: ward!.id,
        latitude: 10.254,
        longitude: 105.972,
      });
    const facilityId = createRes.body.data.id;

    await request(app)
      .post(`/api/v1/facilities/${facilityId}/submit`)
      .set('Authorization', `Bearer ${staffToken}`);

    const { token } = await loginAs('reviewer@webcosoyte.vn');
    const res = await request(app)
      .post(`/api/v1/facilities/${facilityId}/review`)
      .set('Authorization', `Bearer ${token}`)
      .send({ action: 'needs_revision', note: 'Sai tọa độ' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('needs_revision');
  });
});
