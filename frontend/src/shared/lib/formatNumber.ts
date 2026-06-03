export function toFiniteNumber(value: unknown): number | null {
  if (value == null || value === '') return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string') {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  if (typeof value === 'object' && value !== null && 'toString' in value) {
    const n = Number(String(value));
    return Number.isFinite(n) ? n : null;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function formatCoordinate(value: unknown, decimals = 4): string {
  const n = toFiniteNumber(value);
  return n != null ? n.toFixed(decimals) : '—';
}

export function formatCoordPair(lat: unknown, lng: unknown, decimals = 4): string {
  const la = toFiniteNumber(lat);
  if (la == null) return '—';
  const lo = toFiniteNumber(lng);
  return `${la.toFixed(decimals)}, ${lo != null ? lo.toFixed(decimals) : '—'}`;
}

export function normalizeFacilityCoords<T extends { latitude?: unknown; longitude?: unknown }>(
  facility: T,
): T & { latitude: number | null; longitude: number | null } {
  return {
    ...facility,
    latitude: toFiniteNumber(facility.latitude),
    longitude: toFiniteNumber(facility.longitude),
  };
}
