import request from 'supertest';
import { createApp } from '../../src/app';
import { loginAs } from '../helpers/setup';

const app = createApp();

describe('Dashboard API', () => {
  it('Admin dashboard', async () => {
    const { token } = await loginAs('admin@webcosoyte.vn');
    const res = await request(app)
      .get('/api/v1/dashboard/admin')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.kpis.totalFacilities).toBeGreaterThan(0);
  });

  it('Manager dashboard', async () => {
    const { token } = await loginAs('manager@webcosoyte.vn');
    const res = await request(app)
      .get('/api/v1/dashboard/manager')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.kpis).toBeDefined();
  });

  it('Staff dashboard', async () => {
    const { token } = await loginAs('staff@webcosoyte.vn');
    const res = await request(app)
      .get('/api/v1/dashboard/staff')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.kpis).toBeDefined();
  });

  it('Reviewer dashboard', async () => {
    const { token } = await loginAs('reviewer@webcosoyte.vn');
    const res = await request(app)
      .get('/api/v1/dashboard/reviewer')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.kpis.queueCount).toBeGreaterThanOrEqual(0);
  });
});
