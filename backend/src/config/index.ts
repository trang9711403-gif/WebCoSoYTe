import dotenv from 'dotenv';
import path from 'path';

const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
dotenv.config({ path: path.resolve(__dirname, '../../', envFile) });

function parseJwtDuration(duration: string, fallbackSeconds: number): number {
  const match = duration.match(/^(\d+)([dhm])$/);
  if (!match) return fallbackSeconds;
  const value = parseInt(match[1], 10);
  switch (match[2]) {
    case 'd':
      return value * 86_400;
    case 'h':
      return value * 3_600;
    case 'm':
      return value * 60;
    default:
      return fallbackSeconds;
  }
}

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '30m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },
  uploadDir: path.resolve(process.env.UPLOAD_DIR || './uploads'),
  nominatimBaseUrl: process.env.NOMINATIM_BASE_URL || 'https://nominatim.openstreetmap.org',
  mapillary: {
    accessToken: process.env.MAPILLARY_ACCESS_TOKEN || '',
    searchRadiusM: parseInt(process.env.MAPILLARY_SEARCH_RADIUS_M || '50', 10),
    /** ~0.005° ≈ 550m — bbox fallback when radius search empty */
    fallbackBBoxDelta: parseFloat(process.env.MAPILLARY_FALLBACK_BBOX_DELTA || '0.005'),
    maxFallbackDistanceM: parseInt(process.env.MAPILLARY_MAX_FALLBACK_DISTANCE_M || '1000', 10),
    fallbackLimit: parseInt(process.env.MAPILLARY_FALLBACK_LIMIT || '30', 10),
    cacheTtlMs: parseInt(process.env.MAPILLARY_CACHE_TTL_MS || String(7 * 24 * 60 * 60 * 1000), 10),
  },
  isTest: process.env.NODE_ENV === 'test',
};

export const jwtDurations = {
  accessSeconds: parseJwtDuration(config.jwt.accessExpiresIn, 30 * 60),
  refreshSeconds: parseJwtDuration(config.jwt.refreshExpiresIn, 30 * 86_400),
};
