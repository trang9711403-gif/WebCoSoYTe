import { parseDecimal, serializeFacility, slugify } from '../../src/utils/helpers';

describe('helpers', () => {
  it('slugify vietnamese text', () => {
    expect(slugify('Trạm Y Tế Bến Nghé')).toBe('tram-y-te-ben-nghe');
  });

  it('slugify removes special chars', () => {
    expect(slugify('PK @ Quận 1!')).toBe('pk-quan-1');
  });

  it('parseDecimal converts string decimals from Prisma', () => {
    expect(parseDecimal('10.2540000')).toBeCloseTo(10.254, 3);
    expect(parseDecimal(null)).toBeNull();
  });

  it('serializeFacility normalizes coordinates', () => {
    const result = serializeFacility({ id: '1', latitude: '10.5', longitude: '105.9' });
    expect(result.latitude).toBeCloseTo(10.5, 1);
    expect(result.longitude).toBeCloseTo(105.9, 1);
  });
});
