import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Card,
  KpiCard,
  LoadingSpinner,
  PageHeader,
  Button,
  MaterialIcon,
  AnimatedSection,
  DataTable,
  StatusBadge,
  DEFAULT_PAGE_SIZE,
  paginateClient,
} from '@/shared/components';
import { fetchDashboard } from '@/shared/api/endpoints';
import type { Facility } from '@/shared/types';

interface ReportsPageProps {
  role: 'admin' | 'manager';
}

export function ReportsPage({ role }: ReportsPageProps) {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: [`dashboard-${role}`],
    queryFn: () => fetchDashboard(role),
  });

  const recentPaged = useMemo(
    () => paginateClient(data?.recentFacilities ?? [], page, DEFAULT_PAGE_SIZE),
    [data?.recentFacilities, page],
  );

  if (isLoading) return <LoadingSpinner className="mx-auto py-24" />;

  const kpis = data?.kpis ?? {};

  return (
    <div className="space-y-6">
      <PageHeader
        title="Báo cáo thống kê"
        subtitle={role === 'admin' ? 'Toàn tỉnh Vĩnh Long' : 'Theo khu vực quản lý'}
        actions={
          <>
            <Button variant="surface">
              <MaterialIcon name="picture_as_pdf" /> Xuất PDF
            </Button>
            <Button>
              <MaterialIcon name="file_download" /> Xuất Excel
            </Button>
          </>
        }
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Tổng cơ sở" value={kpis.totalFacilities ?? 0} icon="apartment" delay={0} />
        <KpiCard label="Đã duyệt" value={kpis.approved ?? 0} icon="check_circle" tone="tertiary" delay={80} />
        <KpiCard label="Chờ thẩm định" value={kpis.pendingReview ?? 0} icon="pending" tone="warning" delay={160} />
        <KpiCard label="Cần chỉnh sửa" value={kpis.needsRevision ?? 0} icon="edit_note" tone="secondary" delay={240} />
      </div>

      <AnimatedSection delay={200}>
        <Card padding="none" className="overflow-hidden">
          <div className="border-b border-outline-variant p-6">
            <h2 className="text-lg font-semibold text-on-surface">Cơ sở gần đây</h2>
          </div>
          <DataTable<Facility>
            columns={[
              { key: 'name', header: 'Tên cơ sở', render: (r) => <span className="font-medium text-primary">{r.name}</span> },
              { key: 'status', header: 'Trạng thái', render: (r) => <StatusBadge status={r.status} /> },
            ]}
            data={recentPaged.items}
            keyExtractor={(r) => r.id}
            emptyMessage="Chưa có dữ liệu báo cáo"
            pagination={{
              page: recentPaged.page,
              totalPages: recentPaged.totalPages,
              total: recentPaged.total,
              pageSize: recentPaged.limit,
              onPageChange: setPage,
            }}
          />
        </Card>
      </AnimatedSection>
    </div>
  );
}

export function AdminReportsPage() {
  return <ReportsPage role="admin" />;
}
