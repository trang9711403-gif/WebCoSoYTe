import { lazy, Suspense } from 'react';
import { LoadingSpinner, MaterialIcon, Button } from '@/shared/components';

const MapillaryViewer = lazy(() =>
  import('./MapillaryViewer').then((m) => ({ default: m.MapillaryViewer })),
);

interface MapillaryModalProps {
  latitude: number;
  longitude: number;
  facilityName: string;
  onClose: () => void;
}

export function MapillaryModal({ latitude, longitude, facilityName, onClose }: MapillaryModalProps) {
  return (
    <div className="fixed inset-0 z-[2000] flex items-end justify-center bg-black/50 p-4 sm:items-center">
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-outline-variant bg-surface shadow-2xl animate-scale-in">
        <div className="flex items-center justify-between border-b border-outline-variant px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-on-surface">Mapillary — {facilityName}</p>
            <p className="text-xs text-on-surface-variant">Ảnh đường phố cộng đồng quanh cơ sở</p>
          </div>
          <button type="button" onClick={onClose} className="text-on-surface-variant hover:text-on-surface">
            <MaterialIcon name="close" />
          </button>
        </div>
        <Suspense
          fallback={
            <div className="flex h-[360px] items-center justify-center bg-surface-container-low">
              <LoadingSpinner />
            </div>
          }
        >
          <MapillaryViewer latitude={latitude} longitude={longitude} height="360px" />
        </Suspense>
        <div className="border-t border-outline-variant px-4 py-3">
          <Button variant="surface" className="w-full" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </div>
  );
}
