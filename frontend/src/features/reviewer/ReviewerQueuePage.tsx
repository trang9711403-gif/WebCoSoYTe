import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { StatusBadge, LoadingSpinner, PageHeader, MaterialIcon, AnimatedSection, Pagination, paginateClient, DEFAULT_PAGE_SIZE } from '@/shared/components';
import { fetchReviewQueue } from '@/shared/api/endpoints';

export function ReviewerQueuePage() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['review-queue'],
    queryFn: fetchReviewQueue,
  });

  const paged = useMemo(
    () => paginateClient(data ?? [], page, DEFAULT_PAGE_SIZE),
    [data, page],
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Hàng đợi thẩm định" subtitle="Cơ sở chờ xác minh vị trí & ảnh thực địa" />
      {isLoading ? (
        <LoadingSpinner className="mx-auto py-12" />
      ) : !data?.length ? (
        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest py-16 text-center">
          <MaterialIcon name="inbox" className="mx-auto text-5xl text-outline" />
          <p className="mt-4 text-on-surface-variant">Không có cơ sở trong hàng đợi</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm">
          <div className="grid gap-4 p-4 md:grid-cols-2">
            {paged.items.map((row, i) => (
              <AnimatedSection key={row.id} delay={i * 40}>
                <Link
                  to={`/reviewer/review/${row.id}`}
                  className="block rounded-lg border border-outline-variant bg-surface p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-on-surface">{row.name}</p>
                      <p className="mt-1 text-sm text-on-surface-variant">{row.addressLine}</p>
                      <p className="mt-1 font-mono text-xs text-on-surface-variant">{row.code}</p>
                    </div>
                    <StatusBadge status={row.status} />
                  </div>
                  <p className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                    Thẩm định ngay <MaterialIcon name="arrow_forward" className="text-[18px]" />
                  </p>
                </Link>
              </AnimatedSection>
            ))}
          </div>
          <Pagination
            page={paged.page}
            totalPages={paged.totalPages}
            total={paged.total}
            pageSize={paged.limit}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
