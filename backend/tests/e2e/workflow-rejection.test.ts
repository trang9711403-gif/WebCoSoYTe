import request from 'supertest';
import { createApp } from '../../src/app';
import { loginAs, prisma } from '../helpers/setup';

const app = createApp();

describe('E2E Rejection Workflow', () => {
  it('needs_revision -> staff fix -> resubmit -> approve', async () => {
    const { token: staffToken } = await loginAs('staff@webcosoyte.vn');
    const district = await prisma.district.findFirst({ where: { code: 'VL-TPVL' } });
    const ward = await prisma.ward.findFirst({ where: { districtId: district!.id } });
    const type = await prisma.facilityType.findFirst();
    const province = await prisma.province.findFirst({ where: { code: 'VL' } });

    const createRes = await request(app)
      .post('/api/v1/facilities')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        code: 'E2E-REJ-001',
        name: 'PK Rejection Flow',
        facilityTypeId: type!.id,
        addressLine: '111 Reject St',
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

    const { token: reviewerToken } = await loginAs('reviewer@webcosoyte.vn');
    await request(app)
      .post(`/api/v1/facilities/${facilityId}/review`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({ action: 'needs_revision', note: 'Cần sửa tọa độ' });

    const fixRes = await request(app)
      .patch(`/api/v1/facilities/${facilityId}/location`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ latitude: 10.255, longitude: 105.975 });
    expect(fixRes.status).toBe(200);

    const resubmitRes = await request(app)
      .post(`/api/v1/facilities/${facilityId}/submit`)
      .set('Authorization', `Bearer ${staffToken}`);
    expect(resubmitRes.body.data.status).toBe('pending_review');

    await request(app)
      .post(`/api/v1/facilities/${facilityId}/review`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({ action: 'verified' });

    const { token: managerToken } = await loginAs('manager@webcosoyte.vn');
    const approveRes = await request(app)
      .post(`/api/v1/facilities/${facilityId}/approve`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(approveRes.body.data.status).toBe('approved');
  });
});
