export function getMapillaryAccessToken(): string {
  return import.meta.env.VITE_MAPILLARY_ACCESS_TOKEN ?? '';
}

export function getMapillaryClientId(): string {
  return import.meta.env.VITE_MAPILLARY_CLIENT_ID ?? '';
}

export function getMapillaryAuthUrl(): string {
  return import.meta.env.VITE_MAPILLARY_AUTH_URL ?? '';
}

export function isMapillaryConfigured(): boolean {
  return getMapillaryAccessToken().length > 0;
}

/** Bán kính tìm ảnh Mapillary gần cơ sở (mét) — API giới hạn tối đa 50 */
export const MAPILLARY_SEARCH_RADIUS_M = 50;
