import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env.test') });

import prisma from '../../src/prisma/client';

afterAll(async () => {
  await prisma.$disconnect();
});

export async function loginAs(email: string) {
  const { createApp } = await import('../../src/app');
  const request = (await import('supertest')).default;
  const app = createApp();
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ email, password: 'Password123!' });
  return {
    app,
    request,
    token: res.body.data.accessToken as string,
    refreshToken: res.body.data.refreshToken as string,
    user: res.body.data.user,
  };
}

export { prisma };
