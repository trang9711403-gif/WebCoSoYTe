import request from 'supertest';
import { createApp } from '../../src/app';
import { loginAs } from '../helpers/setup';

const app = createApp();

describe('Auth API', () => {
  it('POST /auth/login - success', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@webcosoyte.vn', password: 'Password123!' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.user.role).toBe('admin');
  });

  it('POST /auth/login - invalid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@webcosoyte.vn', password: 'wrong1' });

    expect(res.status).toBe(401);
  });

  it('GET /auth/me - with token', async () => {
    const { token } = await loginAs('staff@webcosoyte.vn');
    const res = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('staff@webcosoyte.vn');
  });

  it('POST /auth/refresh - refresh token', async () => {
    const { refreshToken } = await loginAs('admin@webcosoyte.vn');
    const res = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken });

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
  });
});
