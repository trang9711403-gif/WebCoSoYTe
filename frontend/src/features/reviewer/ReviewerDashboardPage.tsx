import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { KpiCard, LoadingSpinner, PageHeader, Button, MaterialIcon, AnimatedSection } from '@/shared/components';
import { fetchDashboard } from '@/shared/api/endpoints';

export function ReviewerDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-reviewer'],
    queryFn: () => fetchDashboard('reviewer'),
  });

  if (isLoading) return <LoadingSpinner className="mx-auto py-24" />;

  const kpis = data?.kpis ?? {};

  return (
    <div className="space-y-6">
      <PageHeader title="Bảng điều khiển thẩm định" subtitle="Hàng đợi xác minh cơ sở y tế" />
      <div className="grid gap-6 md:grid-cols-2">
        <KpiCard label="Hàng đợi" value={kpis.queueSize ?? 0} icon="inbox" tone="primary" delay={0} />
        <KpiCard label="Chờ xử lý" value={kpis.pendingReview ?? 0} icon="pending" tone="warning" delay={80} />
      </div>
      <AnimatedSection delay={160}>
        <Link to="/reviewer/queue">
          <Button size="lg" className="gap-2">
            Xem hàng đợi <MaterialIcon name="arrow_forward" />
          </Button>
        </Link>
      </AnimatedSection>
    </div>
  );
}
