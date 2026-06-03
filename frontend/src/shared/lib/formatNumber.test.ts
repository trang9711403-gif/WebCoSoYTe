import { describe, expect, it } from 'vitest';
import { formatCoordPair, toFiniteNumber } from './formatNumber';

describe('formatNumber', () => {
  it('parses string decimals from API', () => {
    expect(toFiniteNumber('10.254')).toBeCloseTo(10.254, 3);
    expect(formatCoordPair('10.5', '105.9')).toBe('10.5000, 105.9000');
  });

  it('handles null coordinates', () => {
    expect(formatCoordPair(null, null)).toBe('—');
  });
});
