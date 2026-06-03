import request from 'supertest';
import { createApp } from '../../src/app';

const app = createApp();

describe('Mapillary API', () => {
  it('GET /mapillary/nearest validates coordinates', async () => {
    const res = await request(app).get('/api/v1/mapillary/nearest');
    expect(res.status).toBe(400);
  });

  it('GET /mapillary/nearest returns data shape', async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            id: '12345',
            captured_at: 1700000000,
            creator: { username: 'test_mapper' },
            geometry: { coordinates: [105.97, 10.254] },
          },
        ],
      }),
    }) as unknown as typeof fetch;

    const res = await request(app)
      .get('/api/v1/mapillary/nearest')
      .query({ lat: 10.2539, lng: 105.9722 });

    global.fetch = originalFetch;

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    if (process.env.MAPILLARY_ACCESS_TOKEN) {
      expect(res.body.data?.imageId).toBe('12345');
      expect(res.body.data?.creatorUsername).toBe('test_mapper');
    } else {
      expect(res.body.data).toBeNull();
    }
  });

  it('GET /mapillary/nearest returns null when Mapillary upstream fails', async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => '{"error":{"message":"upstream"}}',
    }) as unknown as typeof fetch;

    const res = await request(app)
      .get('/api/v1/mapillary/nearest')
      .query({ lat: 10.2611, lng: 105.989, radius: 50 });

    global.fetch = originalFetch;

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeNull();
  });
});
