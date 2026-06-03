import apiClient from '@/shared/api/client';

import { MAPILLARY_SEARCH_RADIUS_M } from '@/shared/lib/mapillaryConfig';



export interface MapillaryImageResult {

  imageId: string;

  capturedAt: string | null;

  creatorUsername: string | null;

  imageLat: number | null;

  imageLng: number | null;

  distanceM: number | null;
  expandedSearch?: boolean;
}



export async function fetchNearestMapillaryImage(

  longitude: number,

  latitude: number,

  radiusM = MAPILLARY_SEARCH_RADIUS_M,

  facilityId?: string,

): Promise<MapillaryImageResult | null> {

  const res = await apiClient.get<{ success: boolean; data: MapillaryImageResult | null }>(

    '/mapillary/nearest',

    {

      params: {

        lat: latitude,

        lng: longitude,

        radius: radiusM,

        ...(facilityId ? { facilityId } : {}),

      },

    },

  );

  return res.data.data;

}

