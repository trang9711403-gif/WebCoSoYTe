import request from 'supertest';
import { createApp } from '../../src/app';
import { loginAs, prisma } from '../helpers/setup';

const app = createApp();

describe('Audit API', () => {
  it('creates audit log on facility update', async () => {
    const { token } = await loginAs('admin@webcosoyte.vn');
    const facility = await prisma.facility.findFirst({ where: { status: 'approved' } });

    await request(app)
      .patch(`/api/v1/facilities/${facility!.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'Updated by audit test' });

    const res = await request(app)
      .get('/api/v1/audit-logs')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThan(0);
  });
});
