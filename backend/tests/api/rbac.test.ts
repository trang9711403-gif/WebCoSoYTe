import request from 'supertest';
import { createApp } from '../../src/app';
import { loginAs } from '../helpers/setup';

const app = createApp();

describe('RBAC', () => {
  it('Staff cannot access admin users', async () => {
    const { token } = await loginAs('staff@webcosoyte.vn');
    const res = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  it('Admin can access admin users', async () => {
    const { token } = await loginAs('admin@webcosoyte.vn');
    const res = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThan(0);
    expect(res.body.data.total).toBeGreaterThan(0);
  });

  it('Reviewer cannot create facility', async () => {
    const { token } = await loginAs('reviewer@webcosoyte.vn');
    const res = await request(app)
      .post('/api/v1/facilities')
      .set('Authorization', `Bearer ${token}`)
      .send({ code: 'X', name: 'Test' });

    expect(res.status).toBe(403);
  });

  it('Unauthenticated request returns 401', async () => {
    const res = await request(app).get('/api/v1/facilities');
    expect(res.status).toBe(401);
  });
});
