import { CircleMarker } from 'react-leaflet';
import type { PublicFacility } from '@/shared/types';

interface MapillaryCoverageMarkersProps {
  facilities: PublicFacility[];
}

export function MapillaryCoverageMarkers({ facilities }: MapillaryCoverageMarkersProps) {
  return (
    <>
      {facilities
        .filter((f) => f.mapillaryHasCoverage && f.latitude != null && f.longitude != null)
        .map((f) => (
          <CircleMarker
            key={`mapillary-${f.id}`}
            center={[f.latitude!, f.longitude!]}
            radius={10}
            pathOptions={{
              color: '#16a34a',
              fillColor: '#22c55e',
              fillOpacity: 0.55,
              weight: 2,
            }}
          />
        ))}
    </>
  );
}
