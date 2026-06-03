export function getAttachmentUrl(filePath: string): string {
  return `/uploads/${filePath.replace(/^\/+/, '')}`;
}
