import { useState, lazy, Suspense } from 'react';
import clsx from 'clsx';
import { MapView } from './MapView';
import { FieldPhotoGallery } from './FieldPhotoGallery';
import { LoadingSpinner } from '@/shared/components';
import type { FacilityAttachment, PublicFacility } from '@/shared/types';

const MapillaryViewer = lazy(() =>
  import('./MapillaryViewer').then((m) => ({ default: m.MapillaryViewer })),
);

type LocationTab = 'map' | 'mapillary' | 'photos';

interface FacilityLocationTabsProps {
  latitude: number;
  longitude: number;
  facilities?: PublicFacility[];
  attachments?: FacilityAttachment[];
  height?: string;
  className?: string;
  defaultTab?: LocationTab;
  showPhotosTab?: boolean;
  facilityId?: string;
}

export function FacilityLocationTabs({
  latitude,
  longitude,
  facilities = [],
  attachments = [],
  height = '360px',
  className,
  defaultTab = 'map',
  showPhotosTab = true,
  facilityId,
}: FacilityLocationTabsProps) {
  const [tab, setTab] = useState<LocationTab>(defaultTab);

  const tabs: { id: LocationTab; label: string }[] = [
    { id: 'map', label: 'Bản đồ OSM' },
    { id: 'mapillary', label: 'Mapillary' },
  ];
  if (showPhotosTab) {
    tabs.push({ id: 'photos', label: 'Ảnh thực địa' });
  }

  return (
    <div className={clsx('overflow-hidden rounded-xl border border-outline-variant bg-surface', className)}>
      <div className="flex border-b border-outline-variant">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={clsx(
              'flex-1 px-2 py-3 text-xs font-medium transition-colors sm:px-3 sm:text-sm',
              tab === t.id
                ? 'border-b-2 border-primary bg-primary/5 text-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'map' && (
        <MapView
          facilities={facilities}
          center={[latitude, longitude]}
          zoom={16}
          height={height}
        />
      )}
      {tab === 'mapillary' && (
        <Suspense
          fallback={
            <div className="flex items-center justify-center bg-surface-container-low" style={{ height }}>
              <LoadingSpinner />
            </div>
          }
        >
          <MapillaryViewer
            latitude={latitude}
            longitude={longitude}
            height={height}
            facilityId={facilityId}
          />
        </Suspense>
      )}
      {tab === 'photos' && (
        <FieldPhotoGallery attachments={attachments} height={height} />
      )}
    </div>
  );
}
