import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import type { PublicFacility } from '@/shared/types';

const defaultIcon = L.divIcon({
  className: 'facility-marker',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

interface FacilityMarkerProps {
  facility: PublicFacility;
  onClick?: (facility: PublicFacility) => void;
}

export function FacilityMarker({ facility, onClick }: FacilityMarkerProps) {
  if (facility.latitude == null || facility.longitude == null) return null;

  return (
    <Marker
      position={[facility.latitude, facility.longitude]}
      icon={defaultIcon}
      eventHandlers={{
        click: () => onClick?.(facility),
      }}
    >
      <Popup>
        <div className="min-w-[180px]">
          <p className="font-semibold text-on-surface">{facility.name}</p>
          <p className="text-xs text-on-surface-variant">{facility.addressLine}</p>
          {facility.facilityType && (
            <p className="mt-1 text-xs text-primary">{facility.facilityType.name}</p>
          )}
        </div>
      </Popup>
    </Marker>
  );
}
