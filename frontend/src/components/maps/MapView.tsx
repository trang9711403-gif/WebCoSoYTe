import { MapContainer, TileLayer, useMapEvents, useMap } from 'react-leaflet';
import { useEffect, type ReactNode } from 'react';
import type { LatLngExpression } from 'leaflet';
import { FacilityMarker } from './FacilityMarker';
import type { PublicFacility } from '@/shared/types';

const DEFAULT_CENTER: LatLngExpression = [10.2539, 105.9722];
const DEFAULT_ZOOM = 13;

interface MapViewProps {
  facilities?: PublicFacility[];
  center?: LatLngExpression;
  zoom?: number;
  height?: string;
  onFacilityClick?: (facility: PublicFacility) => void;
  onMapClick?: (lat: number, lng: number) => void;
  children?: ReactNode;
  className?: string;
}

function MapClickHandler({ onMapClick }: { onMapClick?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMapClick?.(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function MapCenterUpdater({ center, zoom }: { center?: LatLngExpression; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom ?? map.getZoom());
    }
  }, [center, zoom, map]);
  return null;
}

export function MapView({
  facilities = [],
  center,
  zoom = DEFAULT_ZOOM,
  height = '400px',
  onFacilityClick,
  onMapClick,
  children,
  className,
}: MapViewProps) {
  return (
    <div className={className} style={{ height }}>
      <MapContainer
        center={center ?? DEFAULT_CENTER}
        zoom={zoom}
        scrollWheelZoom
        style={{ height: '100%', width: '100%', borderRadius: '0.75rem' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {center && <MapCenterUpdater center={center} zoom={zoom} />}
        {onMapClick && <MapClickHandler onMapClick={onMapClick} />}
        {facilities.map((f) => (
          <FacilityMarker key={f.id} facility={f} onClick={onFacilityClick} />
        ))}
        {children}
      </MapContainer>
    </div>
  );
}
