import prisma from '../../prisma/client';

import { config } from '../../config';

import { parseDecimal } from '../../utils/helpers';



export interface MapillaryImageResult {

  imageId: string;

  capturedAt: string | null;

  creatorUsername: string | null;

  imageLat: number | null;

  imageLng: number | null;

  distanceM: number | null;

  /** true when found via bbox fallback (>50m API radius) */

  expandedSearch?: boolean;

}



interface MapillaryGraphImage {

  id: string;

  captured_at?: number;

  creator?: { username?: string };

  geometry?: { coordinates?: [number, number] };

}



function haversineM(lat1: number, lng1: number, lat2: number, lng2: number): number {

  const R = 6371000;

  const toRad = (d: number) => (d * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);

  const dLng = toRad(lng2 - lng1);

  const a =

    Math.sin(dLat / 2) ** 2 +

    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

}



function parseGraphImage(

  image: MapillaryGraphImage,

  facilityLat: number,

  facilityLng: number,

  expandedSearch = false,

): MapillaryImageResult {

  const coords = image.geometry?.coordinates;

  const imageLng = coords?.[0] ?? null;

  const imageLat = coords?.[1] ?? null;

  const distanceM =

    imageLat != null && imageLng != null

      ? haversineM(facilityLat, facilityLng, imageLat, imageLng)

      : null;



  return {

    imageId: String(image.id),

    capturedAt: image.captured_at ? new Date(image.captured_at * 1000).toISOString() : null,

    creatorUsername: image.creator?.username ?? null,

    imageLat,

    imageLng,

    distanceM,

    expandedSearch,

  };

}



async function queryMapillaryImages(query: Record<string, string>): Promise<MapillaryGraphImage[]> {

  const token = config.mapillary.accessToken;

  if (!token) return [];



  const params = new URLSearchParams({

    access_token: token,

    fields: 'id,captured_at,creator,geometry',

    ...query,

  });



  const res = await fetch(`https://graph.mapillary.com/images?${params.toString()}`);

  if (!res.ok) {

    const detail = await res.text().catch(() => '');

    console.warn(`Mapillary API error: ${res.status}`, detail.slice(0, 300));

    return [];

  }



  const body = (await res.json()) as { data?: MapillaryGraphImage[] };

  return body.data ?? [];

}



async function fetchByRadius(lng: number, lat: number, radiusM: number): Promise<MapillaryImageResult | null> {

  const effectiveRadius = Math.min(Math.max(radiusM, 1), 50);

  const images = await queryMapillaryImages({

    lat: String(lat),

    lng: String(lng),

    radius: String(effectiveRadius),

    limit: '1',

  });

  const image = images[0];

  if (!image?.id) return null;

  return parseGraphImage(image, lat, lng, false);

}



async function fetchByBboxFallback(lng: number, lat: number): Promise<MapillaryImageResult | null> {

  const delta = config.mapillary.fallbackBBoxDelta;

  const maxDist = config.mapillary.maxFallbackDistanceM;

  const images = await queryMapillaryImages({

    bbox: `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`,

    limit: String(config.mapillary.fallbackLimit),

  });



  let nearest: { image: MapillaryGraphImage; distanceM: number } | null = null;

  for (const image of images) {

    const coords = image.geometry?.coordinates;

    if (!coords?.[0] || !coords?.[1]) continue;

    const distanceM = haversineM(lat, lng, coords[1], coords[0]);

    if (distanceM > maxDist) continue;

    if (!nearest || distanceM < nearest.distanceM) {

      nearest = { image, distanceM };

    }

  }



  if (!nearest) return null;

  return parseGraphImage(nearest.image, lat, lng, true);

}



export async function fetchNearestFromMapillary(

  lng: number,

  lat: number,

  radiusM = config.mapillary.searchRadiusM,

): Promise<MapillaryImageResult | null> {

  if (!config.mapillary.accessToken) return null;



  const radiusResult = await fetchByRadius(lng, lat, radiusM);

  if (radiusResult) return radiusResult;



  return fetchByBboxFallback(lng, lat);

}



function coordsMatch(

  facilityLat: number | null,

  facilityLng: number | null,

  lat: number,

  lng: number,

): boolean {

  if (facilityLat == null || facilityLng == null) return false;

  return Math.abs(facilityLat - lat) < 0.0001 && Math.abs(facilityLng - lng) < 0.0001;

}



function cachedResult(facility: {

  mapillaryHasCoverage: boolean;

  mapillaryImageId: string | null;

  mapillaryDistanceM: unknown;

}): MapillaryImageResult | null {

  if (!facility.mapillaryHasCoverage || !facility.mapillaryImageId) return null;

  const distanceM = parseDecimal(facility.mapillaryDistanceM);

  return {

    imageId: facility.mapillaryImageId,

    capturedAt: null,

    creatorUsername: null,

    imageLat: null,

    imageLng: null,

    distanceM,

    expandedSearch: distanceM != null && distanceM > 50,

  };

}



export async function syncFacilityMapillaryCoverage(facilityId: string): Promise<MapillaryImageResult | null> {

  const facility = await prisma.facility.findUnique({ where: { id: facilityId } });

  if (!facility?.latitude || !facility?.longitude) return null;



  const lat = parseDecimal(facility.latitude)!;

  const lng = parseDecimal(facility.longitude)!;

  const result = await fetchNearestFromMapillary(lng, lat);



  await prisma.facility.update({

    where: { id: facilityId },

    data: {

      mapillaryHasCoverage: !!result,

      mapillaryImageId: result?.imageId ?? null,

      mapillaryDistanceM: result?.distanceM ?? null,

      mapillaryCheckedAt: new Date(),

    },

  });



  return result;

}



export async function getNearestMapillaryImage(

  lng: number,

  lat: number,

  facilityId?: string,

  radiusM = config.mapillary.searchRadiusM,

): Promise<MapillaryImageResult | null> {

  if (facilityId) {

    const facility = await prisma.facility.findUnique({

      where: { id: facilityId },

      select: {

        latitude: true,

        longitude: true,

        mapillaryHasCoverage: true,

        mapillaryImageId: true,

        mapillaryDistanceM: true,

        mapillaryCheckedAt: true,

      },

    });



    if (facility?.mapillaryCheckedAt) {

      const age = Date.now() - facility.mapillaryCheckedAt.getTime();

      const fLat = parseDecimal(facility.latitude);

      const fLng = parseDecimal(facility.longitude);

      if (
        age < config.mapillary.cacheTtlMs &&
        coordsMatch(fLat, fLng, lat, lng) &&
        facility.mapillaryHasCoverage
      ) {
        return cachedResult(facility);
      }

    }

  }



  const result = await fetchNearestFromMapillary(lng, lat, radiusM);



  if (facilityId) {

    await prisma.facility.update({

      where: { id: facilityId },

      data: {

        mapillaryHasCoverage: !!result,

        mapillaryImageId: result?.imageId ?? null,

        mapillaryDistanceM: result?.distanceM ?? null,

        mapillaryCheckedAt: new Date(),

      },

    });

  }



  return result;

}

