import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapView } from '@/components/maps';
import {
  Input,
  Button,
  LoadingSpinner,
  Badge,
  MaterialIcon,
  AnimatedSection,
  Pagination,
} from '@/shared/components';
import { fetchPublicFacilities, fetchFacilityTypes } from '@/shared/api/endpoints';

export function SearchPage() {
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [facilityTypeId, setFacilityTypeId] = useState('');
  const [page, setPage] = useState(1);

  const { data: types } = useQuery({ queryKey: ['facility-types'], queryFn: fetchFacilityTypes });

  const { data, isLoading } = useQuery({
    queryKey: ['public-search', search, facilityTypeId, page],
    queryFn: () =>
      fetchPublicFacilities({
        q: search || undefined,
        facilityTypeId: facilityTypeId || undefined,
        page,
        limit: 12,
      }),
    enabled: search.length > 0 || facilityTypeId.length > 0,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(q);
    setPage(1);
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col lg:flex-row">
      <div className="flex w-full min-h-0 flex-col border-r border-outline-variant bg-surface lg:w-[40%]">
        <div className="border-b border-outline-variant px-4 py-4 sm:p-gutter">
          <h1 className="text-xl font-bold text-on-surface">Tìm kiếm cơ sở y tế</h1>
          <form onSubmit={handleSearch} className="mt-4 space-y-3">
            <Input
              label="Từ khóa"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tên, địa chỉ..."
            />
            <div>
              <label className="mb-1 block text-sm font-medium text-on-surface">Loại hình</label>
              <select
                value={facilityTypeId}
                onChange={(e) => { setFacilityTypeId(e.target.value); setPage(1); }}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Tất cả</option>
                {types?.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <Button type="submit" className="w-full">
              <MaterialIcon name="search" /> Tìm kiếm
            </Button>
          </form>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 sm:p-gutter custom-scrollbar">
          {isLoading && <LoadingSpinner className="mx-auto py-12" />}
          {data && (
            <>
              <p className="mb-4 text-sm text-on-surface-variant">Tìm thấy {data.total} kết quả</p>
              <div className="space-y-3">
                {data.items.map((f, i) => (
                  <Link
                    key={f.id}
                    to={`/co-so/${f.slug}`}
                    className="block rounded-lg border border-outline-variant bg-surface-container-lowest p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md animate-slide-up opacity-0"
                    style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'forwards' }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-on-surface">{f.name}</h3>
                        <p className="mt-1 text-sm text-on-surface-variant">{f.addressLine}</p>
                      </div>
                      {f.facilityType && <Badge color="primary">{f.facilityType.name}</Badge>}
                    </div>
                  </Link>
                ))}
              </div>
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                total={data.total}
                pageSize={data.limit}
                onPageChange={setPage}
                className="mt-4 rounded-xl border border-outline-variant bg-surface-container-lowest"
              />
            </>
          )}
          {!search && !facilityTypeId && !isLoading && (
            <p className="py-12 text-center text-on-surface-variant">Nhập từ khóa để bắt đầu tìm kiếm</p>
          )}
        </div>
      </div>

      <div className="relative hidden flex-1 lg:block">
        <AnimatedSection animation="fade-in" className="h-full min-h-[500px]">
          <MapView facilities={data?.items ?? []} height="100%" className="min-h-[calc(100vh-8rem)]" />
        </AnimatedSection>
      </div>
    </div>
  );
}
