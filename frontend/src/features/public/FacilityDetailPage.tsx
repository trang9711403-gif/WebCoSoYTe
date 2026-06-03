import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FacilityLocationTabs } from '@/components/maps';
import { Card, LoadingSpinner, Badge, Button, MaterialIcon, AnimatedSection } from '@/shared/components';
import { fetchPublicFacility, fetchNearbyFacilities } from '@/shared/api/endpoints';
import { toFiniteNumber } from '@/shared/lib/formatNumber';

export function FacilityDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data: facility, isLoading, error } = useQuery({
    queryKey: ['public-facility', slug],
    queryFn: () => fetchPublicFacility(slug!),
    enabled: !!slug,
  });

  const { data: nearby } = useQuery({
    queryKey: ['nearby-detail', facility?.latitude, facility?.longitude],
    queryFn: () => fetchNearbyFacilities(facility!.latitude!, facility!.longitude!, 5),
    enabled: facility?.latitude != null && facility?.longitude != null,
  });

  if (isLoading) return <LoadingSpinner className="mx-auto py-24" />;
  if (error || !facility) {
    return (
      <div className="py-24 text-center">
        <p className="text-on-surface-variant">Không tìm thấy cơ sở y tế</p>
        <Link to="/search"><Button className="mt-4">Quay lại tìm kiếm</Button></Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-container-max px-4 py-6 sm:px-gutter sm:py-8">
      <nav className="mb-4 text-sm text-on-surface-variant">
        <Link to="/" className="hover:text-primary">Trang chủ</Link>
        <span className="mx-2">/</span>
        <Link to="/search" className="hover:text-primary">Tìm kiếm</Link>
        <span className="mx-2">/</span>
        <span className="text-on-surface">{facility.name}</span>
      </nav>

      <AnimatedSection>
        <Card className="mb-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-bold text-on-surface">{facility.name}</h1>
                {facility.facilityType && <Badge color="secondary">{facility.facilityType.name}</Badge>}
              </div>
              <p className="mt-2 flex items-center gap-2 text-on-surface-variant">
                <MaterialIcon name="location_on" className="text-primary" />
                {facility.addressLine}
              </p>
            </div>
            {facility.phone && (
              <a href={`tel:${facility.phone}`} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary">
                <MaterialIcon name="call" className="text-base" /> {facility.phone}
              </a>
            )}
          </div>
        </Card>
      </AnimatedSection>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {facility.latitude != null && facility.longitude != null && (
            <FacilityLocationTabs
              latitude={facility.latitude}
              longitude={facility.longitude}
              facilities={[facility]}
              attachments={facility.attachments}
              facilityId={facility.id}
              height="360px"
            />
          )}
          {facility.description && (
            <Card>
              <h2 className="mb-3 font-semibold text-on-surface">Mô tả</h2>
              <p className="text-sm text-on-surface-variant">{facility.description}</p>
            </Card>
          )}
        </div>

        <div>
          {nearby && nearby.length > 1 && (
            <Card>
              <h2 className="mb-4 font-semibold text-on-surface">Cơ sở gần đây</h2>
              <ul className="space-y-3">
                {nearby.filter((n) => n.id !== facility.id).slice(0, 5).map((n) => (
                  <li key={n.id} className="rounded-lg border border-outline-variant/50 p-3 transition-colors hover:bg-surface-container-low">
                    <Link to={`/co-so/${n.slug}`} className="text-sm font-medium text-primary hover:underline">{n.name}</Link>
                    {n.distanceKm != null && (
                      <span className="ml-2 text-xs text-on-surface-variant">
                        {(toFiniteNumber(n.distanceKm) ?? 0).toFixed(1)} km
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
