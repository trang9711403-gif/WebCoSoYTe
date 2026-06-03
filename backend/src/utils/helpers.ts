export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export async function uniqueSlug(base: string, exists: (slug: string) => Promise<boolean>): Promise<string> {
  let slug = slugify(base);
  let counter = 1;
  while (await exists(slug)) {
    slug = `${slugify(base)}-${counter++}`;
  }
  return slug;
}

export function parseDecimal(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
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

export function serializeFacility<T extends { latitude?: unknown; longitude?: unknown }>(
  facility: T,
): Omit<T, 'latitude' | 'longitude'> & { latitude: number | null; longitude: number | null } {
  return {
    ...facility,
    latitude: parseDecimal(facility.latitude),
    longitude: parseDecimal(facility.longitude),
  };
}
