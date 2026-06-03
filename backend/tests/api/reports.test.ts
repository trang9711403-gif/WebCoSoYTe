import request from 'supertest';
import { createApp } from '../../src/app';
import { loginAs } from '../helpers/setup';

const app = createApp();

describe('Reports API', () => {
  it('export facilities xlsx', async () => {
    const { token } = await loginAs('admin@webcosoyte.vn');
    const res = await request(app)
      .get('/api/v1/reports/facilities/export.xlsx')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('spreadsheetml');
  });

  it('export audit xlsx', async () => {
    const { token } = await loginAs('admin@webcosoyte.vn');
    const res = await request(app)
      .get('/api/v1/reports/audit/export.xlsx')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('spreadsheetml');
  });
});
