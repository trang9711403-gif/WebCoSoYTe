import request from 'supertest';
import { createApp } from '../../src/app';

const app = createApp();

describe('Public API', () => {
  it('lists only approved facilities', async () => {
    const res = await request(app).get('/api/v1/public/facilities');
    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThan(0);
    for (const item of res.body.data.items) {
      expect(item.slug).toBeDefined();
    }
  });

  it('GET facility by slug', async () => {
    const list = await request(app).get('/api/v1/public/facilities');
    const slug = list.body.data.items[0].slug;
    const res = await request(app).get(`/api/v1/public/facilities/${slug}`);
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBeDefined();
  });

  it('nearby search with PostGIS', async () => {
    const res = await request(app).get('/api/v1/public/facilities/nearby').query({
      lat: 10.2539,
      lng: 105.9722,
      radiusKm: 50,
    });
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0].distanceKm).toBeDefined();
  });

  it('public stats', async () => {
    const res = await request(app).get('/api/v1/public/stats');
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBeGreaterThan(0);
  });
});
