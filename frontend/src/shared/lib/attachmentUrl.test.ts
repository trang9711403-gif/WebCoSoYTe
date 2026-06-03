import { describe, expect, it } from 'vitest';
import { getAttachmentUrl } from './attachmentUrl';

describe('getAttachmentUrl', () => {
  it('builds upload path from file name', () => {
    expect(getAttachmentUrl('abc-123.jpg')).toBe('/uploads/abc-123.jpg');
  });

  it('strips leading slashes', () => {
    expect(getAttachmentUrl('/abc.jpg')).toBe('/uploads/abc.jpg');
  });
});
