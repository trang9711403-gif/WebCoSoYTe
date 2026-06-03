import { useState } from 'react';
import clsx from 'clsx';
import { MaterialIcon } from '@/shared/components';
import { getAttachmentUrl } from '@/shared/lib/attachmentUrl';
import { formatCoordPair } from '@/shared/lib/formatNumber';
import type { FacilityAttachment } from '@/shared/types';

const TYPE_LABELS: Record<FacilityAttachment['type'], string> = {
  facade: 'Mặt tiền',
  panorama: 'Toàn cảnh',
  license: 'Giấy phép',
};

interface FieldPhotoGalleryProps {
  attachments?: FacilityAttachment[];
  height?: string;
  className?: string;
  emptyMessage?: string;
}

export function FieldPhotoGallery({
  attachments = [],
  height = '360px',
  className,
  emptyMessage = 'Chưa có ảnh thực địa',
}: FieldPhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!attachments.length) {
    return (
      <div
        className={clsx(
          'flex flex-col items-center justify-center bg-surface-container-low text-on-surface-variant',
          className,
        )}
        style={{ height }}
      >
        <MaterialIcon name="photo_camera" className="text-5xl opacity-40" />
        <p className="mt-2 px-4 text-center text-sm">{emptyMessage}</p>
      </div>
    );
  }

  const active = attachments[activeIndex] ?? attachments[0];

  return (
    <div className={clsx('flex flex-col', className)} style={{ height }}>
      <div className="relative min-h-0 flex-1 bg-black/5">
        <img
          src={getAttachmentUrl(active.filePath)}
          alt={active.fileName}
          className="h-full w-full object-contain"
        />
      </div>
      <div className="shrink-0 border-t border-outline-variant bg-surface px-3 py-2 text-xs text-on-surface-variant">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-medium text-on-surface">{TYPE_LABELS[active.type] ?? active.type}</span>
          <span>{active.fileName}</span>
          {active.capturedLat != null && active.capturedLng != null && (
            <span>GPS: {formatCoordPair(active.capturedLat, active.capturedLng, 5)}</span>
          )}
          {active.capturedAt && (
            <span>Chụp: {new Date(active.capturedAt).toLocaleDateString('vi-VN')}</span>
          )}
        </div>
      </div>
      {attachments.length > 1 && (
        <div className="flex shrink-0 gap-2 overflow-x-auto border-t border-outline-variant bg-surface-container-low p-2">
          {attachments.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={clsx(
                'h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors',
                index === activeIndex ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100',
              )}
            >
              <img
                src={getAttachmentUrl(item.filePath)}
                alt={item.fileName}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
