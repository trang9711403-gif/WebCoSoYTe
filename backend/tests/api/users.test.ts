import request from 'supertest';
import { createApp } from '../../src/app';
import { loginAs, prisma } from '../helpers/setup';

const app = createApp();

describe('Users API', () => {
  it('Admin CRUD user', async () => {
    const { token } = await loginAs('admin@webcosoyte.vn');
    const district = await prisma.district.findFirst();

    const createRes = await request(app)
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${token}`)
      .send({
        email: 'newstaff@test.vn',
        password: 'Password123!',
        fullName: 'New Staff',
        role: 'staff',
        scopes: [{ districtId: district!.id }],
      });

    expect(createRes.status).toBe(201);
    const userId = createRes.body.data.id;

    const getRes = await request(app)
      .get(`/api/v1/admin/users/${userId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(200);

    const updateRes = await request(app)
      .patch(`/api/v1/admin/users/${userId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ fullName: 'Updated Staff' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.fullName).toBe('Updated Staff');

    const deleteRes = await request(app)
      .delete(`/api/v1/admin/users/${userId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.data.status).toBe('locked');
  });
});
