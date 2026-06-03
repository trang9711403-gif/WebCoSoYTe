import 'mapillary-js/dist/mapillary.css';

import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Viewer } from 'mapillary-js';
import { LoadingSpinner, MaterialIcon } from '@/shared/components';
import { fetchNearestMapillaryImage } from '@/shared/lib/mapillaryApi';
import { getMapillaryAccessToken, isMapillaryConfigured } from '@/shared/lib/mapillaryConfig';

interface MapillaryViewerProps {
  latitude: number;
  longitude: number;
  height?: string;
  className?: string;
  facilityId?: string;
}

function formatCaptureDate(iso: string | null): string | null {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString('vi-VN');
  } catch {
    return null;
  }
}

export function MapillaryViewer({
  latitude,
  longitude,
  height = '360px',
  className,
  facilityId,
}: MapillaryViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: image, isLoading, isError, error } = useQuery({
    queryKey: ['mapillary-image', latitude, longitude, facilityId],
    queryFn: () => fetchNearestMapillaryImage(longitude, latitude, undefined, facilityId),
    enabled: isMapillaryConfigured(),
    staleTime: 24 * 60 * 60 * 1000,
  });

  useEffect(() => {
    if (!containerRef.current || !image?.imageId || !isMapillaryConfigured()) return;

    const viewer = new Viewer({
      accessToken: getMapillaryAccessToken(),
      container: containerRef.current,
      imageId: image.imageId,
    });

    return () => {
      viewer.remove();
    };
  }, [image?.imageId]);

  if (!isMapillaryConfigured()) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-surface-container-low text-on-surface-variant ${className ?? ''}`}
        style={{ height }}
      >
        <MaterialIcon name="streetview" className="text-5xl opacity-40" />
        <p className="mt-2 px-4 text-center text-sm">Chưa cấu hình Mapillary token (VITE_MAPILLARY_ACCESS_TOKEN)</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center bg-surface-container-low ${className ?? ''}`} style={{ height }}>
        <LoadingSpinner />
        <span className="ml-2 text-sm text-on-surface-variant">Đang tìm ảnh đường phố Mapillary…</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-surface-container-low text-on-surface-variant ${className ?? ''}`}
        style={{ height }}
      >
        <MaterialIcon name="error_outline" className="text-5xl opacity-40" />
        <p className="mt-2 px-4 text-center text-sm">Không tải được Mapillary: {(error as Error).message}</p>
      </div>
    );
  }

  if (!image) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-surface-container-low text-on-surface-variant ${className ?? ''}`}
        style={{ height }}
      >
        <MaterialIcon name="no_photography" className="text-5xl opacity-40" />
        <p className="mt-2 px-4 text-center text-sm">Không có ảnh Mapillary trong bán kính ~1 km quanh cơ sở</p>
        <p className="mt-1 px-4 text-center text-xs opacity-80">Vui lòng xem ảnh thực địa do cán bộ y tế upload</p>
      </div>
    );
  }

  const captureLabel = formatCaptureDate(image.capturedAt);

  return (
    <div className={className}>
      <div ref={containerRef} style={{ height, width: '100%' }} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-outline-variant bg-surface px-3 py-2 text-xs text-on-surface-variant">
        {image.distanceM != null && (
          <span>
            Cách cơ sở: ~{Math.round(image.distanceM)} m
            {image.expandedSearch && ' (ảnh đường phố gần nhất)'}
          </span>
        )}
        {captureLabel && <span>Chụp: {captureLabel}</span>}
        {image.creatorUsername && <span>© {image.creatorUsername}</span>}
        <a
          href="https://www.mapillary.com"
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto text-primary hover:underline"
        >
          Mapillary
        </a>
      </div>
    </div>
  );
}
