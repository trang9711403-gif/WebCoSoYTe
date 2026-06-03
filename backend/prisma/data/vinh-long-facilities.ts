import geocodedCoords from './vinh-long-geocoded.json';
import { rawFacilities, type VinhLongFacilityInput } from './vinh-long-list';

export type { VinhLongFacilityInput } from './vinh-long-list';
export { rawFacilities } from './vinh-long-list';

function normalizePhone(raw?: string): string | undefined {
  if (!raw || /chưa có/i.test(raw)) return undefined;
  const first = raw.split(/[;,]/)[0].trim();
  const digits = first.replace(/[^\d+]/g, '');
  if (digits.startsWith('0')) return digits;
  return digits || undefined;
}

function normalizeWebsite(raw?: string): string | undefined {
  if (!raw || /chưa có/i.test(raw.trim())) return undefined;
  const url = raw.trim();
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `https://${url}`;
}

type GeocodedEntry = { latitude: number; longitude: number };

export const vinhLongFacilities: VinhLongFacilityInput[] = rawFacilities.map((item) => {
  const coords = (geocodedCoords as Record<string, GeocodedEntry>)[item.code];
  if (!coords) {
    throw new Error(`Missing geocoded coordinates for ${item.code}. Run: npm run geocode:vinh-long`);
  }
  return {
    ...item,
    phone: normalizePhone(item.phone),
    website: normalizeWebsite(item.website),
    latitude: coords.latitude,
    longitude: coords.longitude,
  };
});

export const vinhLongDistricts = Array.from(
  new Map(
    vinhLongFacilities.map((f) => [f.districtCode, { code: f.districtCode, name: f.districtName }])
  ).values()
);
