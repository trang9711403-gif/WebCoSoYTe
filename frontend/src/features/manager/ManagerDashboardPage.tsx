import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Card,
  CardTitle,
  KpiCard,
  LoadingSpinner,
  PageHeader,
  Button,
  MaterialIcon,
  AnimatedSection,
} from '@/shared/components';
import { fetchDashboard } from '@/shared/api/endpoints';

export function ManagerDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-manager'],
    queryFn: () => fetchDashboard('manager'),
  });

  if (isLoading) return <LoadingSpinner className="mx-auto py-24" />;

  const kpis = data?.kpis ?? {};

  return (
    <div className="space-y-6">
      <PageHeader title="Bảng điều khiển" subtitle="Tổng quan khu vực quản lý" />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Tổng cơ sở" value={kpis.total ?? 0} icon="apartment" delay={0} />
        <KpiCard label="Đã duyệt" value={kpis.approved ?? 0} icon="check_circle" tone="tertiary" delay={80} />
        <KpiCard label="Chờ thẩm định" value={kpis.pendingReview ?? 0} icon="pending" tone="warning" delay={160} />
        <KpiCard label="Tiến độ" value={`${kpis.progressPercent ?? 0}%`} icon="trending_up" tone="secondary" delay={240} />
      </div>
      <AnimatedSection delay={200} className="grid gap-4 md:grid-cols-3">
        <Link to="/manager/approvals"><Button className="w-full justify-start py-4" size="lg"><MaterialIcon name="fact_check" /> Duyệt hồ sơ</Button></Link>
        <Link to="/manager/facilities"><Button variant="surface" className="w-full justify-start py-4" size="lg"><MaterialIcon name="local_hospital" /> Cơ sở y tế</Button></Link>
        <Link to="/manager/reports"><Button variant="surface" className="w-full justify-start py-4" size="lg"><MaterialIcon name="analytics" /> Báo cáo</Button></Link>
      </AnimatedSection>
      {Array.isArray(data?.charts?.byWard) && (
        <Card>
          <CardTitle>Phân bố theo phường/xã</CardTitle>
          <ul className="mt-4 space-y-2">
            {(data!.charts!.byWard as Array<{ ward: string; count: number }>).map((w) => (
              <li key={w.ward} className="flex justify-between rounded-lg bg-surface-container-low px-3 py-2 text-sm">
                <span>{w.ward}</span>
                <span className="font-semibold text-primary">{w.count}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
