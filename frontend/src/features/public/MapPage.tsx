import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapView, MapillaryCoverageMarkers, MapillaryModal } from '@/components/maps';
import { LoadingSpinner, Button, MaterialIcon, Card } from '@/shared/components';
import { fetchPublicFacilities, fetchNearbyFacilities, fetchFacilityTypes } from '@/shared/api/endpoints';
import type { PublicFacility } from '@/shared/types';

const FILTER_CHIPS = [
  { label: 'Bệnh viện', codes: ['BV'] },
  { label: 'Trung tâm Y tế', codes: ['TTYT'] },
  { label: 'Phòng khám', codes: ['PK', 'PKCN'] },
] as const;

export function MapPage() {
  const [selected, setSelected] = useState<PublicFacility | null>(null);
  const [mapillaryTarget, setMapillaryTarget] = useState<PublicFacility | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [searchText, setSearchText] = useState('');
  const [activeTypeCodes, setActiveTypeCodes] = useState<string[]>([]);

  const { data: types } = useQuery({ queryKey: ['facility-types'], queryFn: fetchFacilityTypes });

  const { data: facilities, isLoading } = useQuery({
    queryKey: ['public-map-facilities', activeTypeCodes.join(',')],
    queryFn: () => {
      const typeIds = types
        ?.filter((t) => activeTypeCodes.length === 0 || activeTypeCodes.includes(t.code))
        .map((t) => t.id);
      const facilityTypeId = typeIds?.length === 1 ? typeIds[0] : undefined;
      return fetchPublicFacilities({ limit: 100, page: 1, facilityTypeId });
    },
    enabled: !!types,
  });

  const { data: nearby, refetch: refetchNearby, isFetching: nearbyLoading } = useQuery({
    queryKey: ['nearby', userLocation?.lat, userLocation?.lng],
    queryFn: () => fetchNearbyFacilities(userLocation!.lat, userLocation!.lng, 10),
    enabled: !!userLocation,
  });

  const mapFacilities = useMemo(() => {
    let items = facilities?.items ?? [];
    if (activeTypeCodes.length > 1 && types) {
      items = items.filter((f) => f.facilityType && activeTypeCodes.includes(f.facilityType.code));
    }
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      items = items.filter(
        (f) => f.name.toLowerCase().includes(q) || f.addressLine.toLowerCase().includes(q),
      );
    }
    return items;
  }, [facilities?.items, activeTypeCodes, types, searchText]);

  const mapillaryCount = useMemo(
    () => mapFacilities.filter((f) => f.mapillaryHasCoverage).length,
    [mapFacilities],
  );

  const toggleTypeFilter = (codes: readonly string[]) => {
    const match = codes.join(',');
    setActiveTypeCodes((prev) => {
      const prevKey = prev.join(',');
      return prevKey === match ? [] : [...codes];
    });
    setSelected(null);
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        refetchNearby();
      },
      () => undefined,
    );
  };

  return (
    <div className="relative h-[calc(100vh-4rem)] overflow-hidden">
      <div className="absolute left-1/2 top-4 z-[1000] w-[90%] max-w-xl -translate-x-1/2 animate-slide-up">
        <div className="flex items-center gap-2 rounded-full border border-outline-variant bg-surface/95 px-4 py-2 shadow-lg backdrop-blur">
          <MaterialIcon name="search" className="text-on-surface-variant" />
          <input
            type="text"
            placeholder="Tìm trên bản đồ..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none"
          />
          {searchText && (
            <button type="button" onClick={() => setSearchText('')} className="text-on-surface-variant">
              <MaterialIcon name="close" className="text-base" />
            </button>
          )}
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {FILTER_CHIPS.map((chip) => {
            const active = chip.codes.join(',') === activeTypeCodes.join(',');
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => toggleTypeFilter(chip.codes)}
                className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm backdrop-blur transition-colors ${
                  active
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-outline-variant bg-surface/90 text-on-surface hover:bg-primary/10 hover:text-primary'
                }`}
              >
                <MaterialIcon
                  name={chip.label === 'Bệnh viện' ? 'local_hospital' : chip.label === 'Trung tâm Y tế' ? 'medical_services' : 'vaccines'}
                  className="text-sm"
                />
                {chip.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-center text-xs text-on-surface-variant">
          {mapFacilities.length} cơ sở trên bản đồ
          {mapillaryCount > 0 && ` · ${mapillaryCount} có Mapillary`}
          {searchText && ` · lọc "${searchText}"`}
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner className="absolute inset-0 m-auto" />
      ) : (
        <MapView
          facilities={mapFacilities}
          center={userLocation ? [userLocation.lat, userLocation.lng] : undefined}
          height="100%"
          onFacilityClick={setSelected}
        >
          <MapillaryCoverageMarkers facilities={mapFacilities} />
        </MapView>
      )}

      <div className="absolute bottom-6 left-4 z-[1000] max-w-[220px] rounded-lg border border-outline-variant bg-surface/95 p-3 shadow-lg backdrop-blur animate-fade-in">
        <p className="mb-2 text-xs font-semibold uppercase text-on-surface-variant">Chú thích</p>
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-secondary" /> Bệnh viện</div>
          <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-tertiary-container" /> TTYT/PK</div>
          <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-green-500 ring-2 ring-green-300" /> Có Mapillary</div>
        </div>
        {nearby && nearby.length > 0 && userLocation && (
          <p className="mt-2 border-t border-outline-variant/50 pt-2 text-xs text-on-surface-variant">
            {nearby.length} cơ sở trong bán kính 10 km
          </p>
        )}
      </div>

      <div className="absolute bottom-6 right-4 z-[1000] flex flex-col gap-2">
        <Button onClick={handleLocateMe} loading={nearbyLoading} className="rounded-full shadow-lg" title="Vị trí của tôi">
          <MaterialIcon name="my_location" />
        </Button>
        <Link to="/search">
          <Button variant="surface" className="rounded-full shadow-lg" title="Tìm kiếm nâng cao">
            <MaterialIcon name="tune" />
          </Button>
        </Link>
      </div>

      {selected && (
        <Card className="absolute bottom-20 left-1/2 z-[1000] w-[90%] max-w-md -translate-x-1/2 animate-scale-in shadow-xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-on-surface">{selected.name}</p>
              <p className="mt-1 text-sm text-on-surface-variant">{selected.addressLine}</p>
              {selected.facilityType && (
                <span className="mt-2 inline-block text-xs font-medium text-primary">{selected.facilityType.name}</span>
              )}
              {selected.mapillaryHasCoverage && (
                <span className="ml-2 mt-2 inline-flex items-center gap-1 text-xs text-green-700">
                  <MaterialIcon name="streetview" className="text-sm" /> Mapillary
                </span>
              )}
            </div>
            <button type="button" onClick={() => setSelected(null)} className="text-on-surface-variant">
              <MaterialIcon name="close" />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {selected.latitude != null && selected.longitude != null && (
              <Button
                variant="surface"
                size="sm"
                className="gap-1"
                onClick={() => setMapillaryTarget(selected)}
              >
                <MaterialIcon name="streetview" className="text-base" />
                Xem Mapillary
              </Button>
            )}
            <Link to={`/co-so/${selected.slug}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              Xem chi tiết <MaterialIcon name="arrow_forward" className="text-base" />
            </Link>
          </div>
        </Card>
      )}

      {mapillaryTarget?.latitude != null && mapillaryTarget.longitude != null && (
        <MapillaryModal
          latitude={mapillaryTarget.latitude}
          longitude={mapillaryTarget.longitude}
          facilityName={mapillaryTarget.name}
          onClose={() => setMapillaryTarget(null)}
        />
      )}
    </div>
  );
}
