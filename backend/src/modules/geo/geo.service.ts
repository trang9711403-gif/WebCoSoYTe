import crypto from 'crypto';
import prisma from '../../prisma/client';
import { config } from '../../config';

function hashQuery(type: string, text: string): string {
  return crypto.createHash('sha256').update(`${type}:${text}`).digest('hex');
}

async function getCached(type: string, text: string) {
  const queryHash = hashQuery(type, text);
  const cached = await prisma.geocodeCache.findUnique({ where: { queryHash } });
  if (cached && cached.expiresAt > new Date()) {
    return cached.result;
  }
  return null;
}

async function setCache(type: string, text: string, result: unknown) {
  const queryHash = hashQuery(type, text);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);

  await prisma.geocodeCache.upsert({
    where: { queryHash },
    create: { queryHash, queryType: type, queryText: text, result: result as object, expiresAt },
    update: { result: result as object, expiresAt },
  });
}

export async function reverseGeocode(lat: number, lng: number) {
  const key = `${lat},${lng}`;
  const cached = await getCached('reverse', key);
  if (cached) return cached;

  const url = `${config.nominatimBaseUrl}/reverse?lat=${lat}&lon=${lng}&format=json`;
  const response = await fetch(url, {
    headers: { 'User-Agent': 'WebCoSoYTe/1.0 (thesis project)' },
  });

  if (!response.ok) {
    throw new Error('Geocoding service unavailable');
  }

  const result = await response.json();
  await setCache('reverse', key, result);
  return result;
}

export async function searchAddress(q: string) {
  const cached = await getCached('search', q);
  if (cached) return cached;

  const url = `${config.nominatimBaseUrl}/search?q=${encodeURIComponent(q)}&format=json&limit=5&countrycodes=vn`;
  const response = await fetch(url, {
    headers: { 'User-Agent': 'WebCoSoYTe/1.0 (thesis project)' },
  });

  if (!response.ok) {
    throw new Error('Geocoding service unavailable');
  }

  const result = await response.json();
  await setCache('search', q, result);
  return result;
}
