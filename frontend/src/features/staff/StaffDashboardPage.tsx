import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { KpiCard, LoadingSpinner, PageHeader, Button, MaterialIcon, AnimatedSection } from '@/shared/components';
import { fetchDashboard } from '@/shared/api/endpoints';

export function StaffDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-staff'],
    queryFn: () => fetchDashboard('staff'),
  });

  if (isLoading) return <LoadingSpinner className="mx-auto py-24" />;

  const kpis = data?.kpis ?? {};

  return (
    <div className="space-y-6">
      <PageHeader title="Bảng điều khiển" subtitle="Công việc cá nhân" />
      <div className="grid gap-6 md:grid-cols-3">
        <KpiCard label="Bản nháp" value={kpis.myDrafts ?? 0} icon="draft" tone="secondary" delay={0} />
        <KpiCard label="Đang chờ" value={kpis.myPending ?? 0} icon="pending" tone="warning" delay={80} />
        <KpiCard label="Tổng cơ sở" value={kpis.total ?? 0} icon="apartment" delay={160} />
      </div>
      <AnimatedSection delay={200}>
        <Link to="/staff/wizard">
          <Button size="lg" className="gap-3 px-8 py-4">
            <MaterialIcon name="add_business" /> Thêm cơ sở mới
          </Button>
        </Link>
      </AnimatedSection>
    </div>
  );
}
