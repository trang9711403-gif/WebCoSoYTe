import request from 'supertest';
import { createApp } from '../../src/app';
import { loginAs } from '../helpers/setup';

const app = createApp();

describe('Catalogs API', () => {
  it('GET provinces - public', async () => {
    const res = await request(app).get('/api/v1/catalogs/provinces');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('GET districts by province', async () => {
    const provinces = await request(app).get('/api/v1/catalogs/provinces');
    const vl = provinces.body.data.find((p: { code: string }) => p.code === 'VL');
    const res = await request(app).get(`/api/v1/catalogs/districts?provinceId=${vl.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('Admin CRUD facility types', async () => {
    const { token } = await loginAs('admin@webcosoyte.vn');

    const createRes = await request(app)
      .post('/api/v1/catalogs/facility-types')
      .set('Authorization', `Bearer ${token}`)
      .send({ code: 'TEST', name: 'Test Type' });
    expect(createRes.status).toBe(201);

    const typeId = createRes.body.data.id;

    const updateRes = await request(app)
      .patch(`/api/v1/catalogs/facility-types/${typeId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated Type' });
    expect(updateRes.status).toBe(200);

    const deleteRes = await request(app)
      .delete(`/api/v1/catalogs/facility-types/${typeId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);
  });
});
