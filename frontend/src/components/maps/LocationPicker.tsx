import { Marker } from 'react-leaflet';
import L from 'leaflet';
import { MapView } from './MapView';
import { formatCoordPair } from '@/shared/lib/formatNumber';
import type { LatLngExpression } from 'leaflet';

const pickerIcon = L.divIcon({
  className: '',
  html: '<div style="width:24px;height:24px;background:#0D9488;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3);margin:-12px 0 0 -12px"></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

interface LocationPickerProps {
  latitude?: number | null;
  longitude?: number | null;
  onChange: (lat: number, lng: number) => void;
  height?: string;
}

export function LocationPicker({
  latitude,
  longitude,
  onChange,
  height = '320px',
}: LocationPickerProps) {
  const center: LatLngExpression | undefined =
    latitude != null && longitude != null ? [latitude, longitude] : undefined;

  return (
    <div className="space-y-2">
      <p className="text-sm text-on-surface-variant">Nhấp vào bản đồ để chọn vị trí cơ sở y tế</p>
      <MapView
        center={center}
        zoom={15}
        height={height}
        onMapClick={onChange}
      >
        {latitude != null && longitude != null && (
          <Marker position={[latitude, longitude]} icon={pickerIcon} />
        )}
      </MapView>
      {latitude != null && longitude != null && (
        <p className="text-xs text-on-surface-variant">
          Tọa độ: {formatCoordPair(latitude, longitude, 6)}
        </p>
      )}
    </div>
  );
}
