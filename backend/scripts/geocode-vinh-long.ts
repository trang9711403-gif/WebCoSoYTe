/**
 * Geocode Vĩnh Long facilities via Nominatim/OSM.
 * Usage: npx tsx scripts/geocode-vinh-long.ts [--force]
 */
import fs from 'fs';
import path from 'path';
import { rawFacilities } from '../prisma/data/vinh-long-list';

const NOMINATIM_BASE = process.env.NOMINATIM_BASE_URL || 'https://nominatim.openstreetmap.org';
const USER_AGENT = 'WebCoSoYTe/1.0 (thesis project; contact: admin@webcosoyte.vn)';
const DELAY_MS = 1100;
const FORCE = process.argv.includes('--force');

/** Bounding box tỉnh Vĩnh Long sau sáp nhập */
const VIEWBOX = { minLng: 105.65, minLat: 9.45, maxLng: 106.85, maxLat: 10.55 };

const DISTRICT_COORDS: Record<string, { lat: number; lng: number }> = {
  'VL-TPVL': { lat: 10.2539, lng: 105.9722 },
  'VL-LH': { lat: 10.242, lng: 106.008 },
  'VL-MT': { lat: 10.117, lng: 106.089 },
  'VL-NVT': { lat: 10.152, lng: 106.012 },
  'VL-TB': { lat: 10.097, lng: 105.966 },
  'VL-TO': { lat: 10.011, lng: 105.928 },
  'VL-BTAN': { lat: 10.084, lng: 105.789 },
  'VL-BMINH': { lat: 10.071, lng: 105.826 },
  'VL-TPTV': { lat: 9.9347, lng: 106.3372 },
  'VL-CTA-TV': { lat: 9.897, lng: 106.412 },
  'VL-CN': { lat: 9.82, lng: 106.452 },
  'VL-TC': { lat: 9.803, lng: 106.175 },
  'VL-DH': { lat: 9.634, lng: 106.492 },
  'VL-CL': { lat: 9.956, lng: 106.218 },
  'VL-CKE': { lat: 9.867, lng: 106.168 },
  'VL-TRACU': { lat: 9.691, lng: 106.318 },
  'VL-LT': { lat: 9.578, lng: 106.412 },
  'VL-TPBT': { lat: 10.2434, lng: 106.3755 },
  'VL-MCN': { lat: 10.112, lng: 106.318 },
  'VL-MCB': { lat: 10.178, lng: 106.268 },
  'VL-BATRI': { lat: 10.068, lng: 106.592 },
  'VL-SONDONG': { lat: 10.218, lng: 106.352 },
  'VL-PHUTAN': { lat: 10.228, lng: 106.382 },
  'VL-CHOLACH': { lat: 10.268, lng: 106.112 },
  'VL-TPHU': { lat: 10.092, lng: 106.502 },
  'VL-GT': { lat: 10.162, lng: 106.452 },
  'VL-BDAI': { lat: 10.392, lng: 106.692 },
  'VL-CTH-BT': { lat: 10.302, lng: 106.492 },
};

const TRA_VINH_DISTRICTS = new Set([
  'VL-TPTV', 'VL-CTA-TV', 'VL-CN', 'VL-TC', 'VL-DH', 'VL-CL', 'VL-CKE', 'VL-TRACU', 'VL-LT',
]);
const BEN_TRE_DISTRICTS = new Set([
  'VL-TPBT', 'VL-MCN', 'VL-MCB', 'VL-BATRI', 'VL-SONDONG', 'VL-PHUTAN',
  'VL-CHOLACH', 'VL-TPHU', 'VL-GT', 'VL-BDAI', 'VL-CTH-BT',
]);

type GeocodeResult = {
  latitude: number;
  longitude: number;
  displayName: string;
  source: 'nominatim' | 'fallback';
  query: string;
};

type GeocodeStore = Record<string, GeocodeResult>;

type NominatimHit = {
  lat: string;
  lon: string;
  display_name: string;
  importance?: number;
  type?: string;
  class?: string;
};

const outPath = path.resolve(__dirname, '../prisma/data/vinh-long-geocoded.json');

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function ascii(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

function legacyProvince(districtCode: string) {
  if (TRA_VINH_DISTRICTS.has(districtCode)) return 'Tra Vinh';
  if (BEN_TRE_DISTRICTS.has(districtCode)) return 'Ben Tre';
  return 'Vinh Long';
}

function inViewbox(lat: number, lng: number) {
  return lat >= VIEWBOX.minLat && lat <= VIEWBOX.maxLat && lng >= VIEWBOX.minLng && lng <= VIEWBOX.maxLng;
}

function buildQueries(f: (typeof rawFacilities)[number]): string[] {
  const province = legacyProvince(f.districtCode);
  const district = ascii(f.districtName.replace(/^(Thành phố|Huyện|Thị xã|Phường)\s+/i, ''));
  const ward = ascii(f.wardName.replace(/^(Phường|Xã)\s+/i, ''));
  const name = ascii(f.name);
  const address = ascii(f.addressLine.replace(/tỉnh Vĩnh Long/gi, province));

  return [
    `${name}, ${district}, ${province}, Vietnam`,
    `${name}, ${province}, Vietnam`,
    `${address}, ${ward}, ${district}, ${province}, Vietnam`,
    `${ward}, ${district}, ${province}, Vietnam`,
    `${district}, ${province}, Vietnam`,
  ];
}

function scoreHit(hit: NominatimHit, f: (typeof rawFacilities)[number], province: string): number {
  const lat = parseFloat(hit.lat);
  const lng = parseFloat(hit.lon);
  if (!inViewbox(lat, lng)) return -1;

  const dn = hit.display_name.toLowerCase();
  const namePart = ascii(f.name).toLowerCase().slice(0, 20);
  let score = hit.importance ?? 0;

  if (dn.includes(province.toLowerCase()) || dn.includes('vinh long') || dn.includes('tra vinh') || dn.includes('ben tre')) {
    score += 0.5;
  }
  if (dn.includes(namePart.slice(0, 12))) score += 1;
  if (hit.class === 'amenity' && (hit.type === 'hospital' || hit.type === 'clinic' || hit.type === 'doctors')) {
    score += 0.8;
  }
  if (hit.class === 'building') score += 0.2;

  return score;
}

async function nominatimSearch(q: string): Promise<NominatimHit[]> {
  const params = new URLSearchParams({
    q,
    format: 'json',
    limit: '8',
    countrycodes: 'vn',
    viewbox: `${VIEWBOX.minLng},${VIEWBOX.maxLat},${VIEWBOX.maxLng},${VIEWBOX.minLat}`,
    bounded: '1',
    addressdetails: '1',
  });

  const res = await fetch(`${NOMINATIM_BASE}/search?${params}`, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
  });

  if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`);
  return res.json();
}

function districtFallback(f: (typeof rawFacilities)[number], index: number): GeocodeResult {
  const base = DISTRICT_COORDS[f.districtCode] ?? DISTRICT_COORDS['VL-TPVL'];
  const d = (index % 7) * 0.0015;
  return {
    latitude: base.lat + d * 0.35,
    longitude: base.lng + d * 0.65,
    displayName: `${f.districtName} (tâm huyện — chưa geocode được)`,
    source: 'fallback',
    query: 'district-center',
  };
}

async function geocodeFacility(f: (typeof rawFacilities)[number], index: number): Promise<GeocodeResult> {
  const province = legacyProvince(f.districtCode);
  let best: { hit: NominatimHit; score: number; query: string } | null = null;

  for (const query of buildQueries(f)) {
    const results = await nominatimSearch(query);
    for (const hit of results) {
      const score = scoreHit(hit, f, province);
      if (score >= 0 && (!best || score > best.score)) {
        best = { hit, score, query };
      }
    }
    if (best && best.score >= 1) break;
    await sleep(DELAY_MS);
  }

  if (best && best.score >= 0.3) {
    return {
      latitude: parseFloat(best.hit.lat),
      longitude: parseFloat(best.hit.lon),
      displayName: best.hit.display_name,
      source: 'nominatim',
      query: best.query,
    };
  }

  return districtFallback(f, index);
}

function isValidCached(entry: GeocodeResult | undefined) {
  if (!entry) return false;
  if (!inViewbox(entry.latitude, entry.longitude)) return false;
  if (FORCE) return false;
  return true;
}

async function main() {
  const existing: GeocodeStore = fs.existsSync(outPath)
    ? JSON.parse(fs.readFileSync(outPath, 'utf8'))
    : {};

  const store: GeocodeStore = FORCE ? {} : { ...existing };
  let nominatim = 0;
  let fallback = 0;
  let skipped = 0;

  console.log(`Geocoding ${rawFacilities.length} facilities (${FORCE ? 'force' : 'incremental'})...`);

  for (let i = 0; i < rawFacilities.length; i++) {
    const f = rawFacilities[i];
    if (isValidCached(store[f.code])) {
      skipped++;
      console.log(`  skip ${f.code}`);
      continue;
    }

    const result = await geocodeFacility(f, i);
    store[f.code] = result;
    if (result.source === 'nominatim') nominatim++;
    else fallback++;

    const tag = result.source === 'nominatim' ? 'ok  ' : 'fb  ';
    console.log(`  ${tag} ${f.code} → ${result.latitude.toFixed(6)}, ${result.longitude.toFixed(6)}`);
    fs.writeFileSync(outPath, JSON.stringify(store, null, 2), 'utf8');
    await sleep(DELAY_MS);
  }

  console.log(`\nDone: ${nominatim} nominatim, ${fallback} fallback, ${skipped} skipped`);
  console.log(`Saved: ${outPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
