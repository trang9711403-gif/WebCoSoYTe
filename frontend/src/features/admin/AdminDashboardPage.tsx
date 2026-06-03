import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Card,
  CardTitle,
  LoadingSpinner,
  StatusBadge,
  KpiCard,
  MaterialIcon,
  AnimatedSection,
  Button,
  DataTable,
  DEFAULT_PAGE_SIZE,
  paginateClient,
} from '@/shared/components';
import { fetchDashboard } from '@/shared/api/endpoints';
import type { Facility } from '@/shared/types';

const PIE_COLORS = ['#00685f', '#0051d5', '#006b2c', '#d97706'];

export function AdminDashboardPage() {
  const [recentPage, setRecentPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-admin'],
    queryFn: () => fetchDashboard('admin'),
  });

  if (isLoading) return <LoadingSpinner className="mx-auto py-24" />;

  const recentPaged = paginateClient(data?.recentFacilities ?? [], recentPage, DEFAULT_PAGE_SIZE);

  const kpis = data?.kpis ?? {};
  const chartData = [
    { month: 'T1', count: 3 },
    { month: 'T2', count: 5 },
    { month: 'T3', count: 4 },
    { month: 'T4', count: 8 },
    { month: 'T5', count: 6 },
    { month: 'T6', count: 7 },
  ];
  const typeData = [
    { name: 'Bệnh viện', value: 20 },
    { name: 'TTYT', value: 27 },
    { name: 'PK', value: 5 },
    { name: 'Khác', value: 3 },
  ];

  return (
    <div className="space-y-6">
      <AnimatedSection>
        <h1 className="text-2xl font-bold text-on-surface md:text-3xl">Dashboard</h1>
        <p className="text-on-surface-variant">Tổng quan hệ thống WebCoSoYTe — Tỉnh Vĩnh Long</p>
      </AnimatedSection>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Tổng cơ sở y tế" value={kpis.totalFacilities ?? 0} icon="apartment" tone="primary" delay={0} />
        <KpiCard label="Đã duyệt" value={kpis.approved ?? 0} icon="check_circle" tone="tertiary" delay={80} />
        <KpiCard label="Chờ thẩm định" value={kpis.pendingReview ?? 0} icon="pending" tone="warning" delay={160} />
        <KpiCard label="Người dùng" value={kpis.activeUsers ?? 0} icon="group" tone="secondary" delay={240} />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Mapillary (≤1km)"
          value={`${kpis.mapillaryCoveragePercent ?? 0}%`}
          icon="streetview"
          tone="tertiary"
          delay={0}
        />
        <KpiCard
          label="Có coverage Mapillary"
          value={kpis.withMapillaryCoverage ?? 0}
          icon="photo_camera"
          tone="primary"
          delay={80}
        />
        <KpiCard label="Có ảnh thực địa" value={kpis.withFieldPhoto ?? 0} icon="add_a_photo" tone="secondary" delay={160} />
        <KpiCard label="Thiếu tọa độ" value={kpis.missingCoords ?? 0} icon="wrong_location" tone="warning" delay={240} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <AnimatedSection delay={200} className="space-y-4">
          <h2 className="text-xl font-semibold text-on-surface">Thao tác nhanh</h2>
          <Link to="/admin/facilities">
            <Button className="w-full justify-start gap-3 py-4" size="lg">
              <MaterialIcon name="add_business" /> Thêm cơ sở mới
            </Button>
          </Link>
          <Link to="/admin/users">
            <Button variant="surface" className="w-full justify-start gap-3 py-4" size="lg">
              <MaterialIcon name="manage_accounts" /> Quản lý người dùng
            </Button>
          </Link>
          <Link to="/admin/reports">
            <Button variant="surface" className="w-full justify-start gap-3 py-4" size="lg">
              <MaterialIcon name="file_download" /> Xuất báo cáo
            </Button>
          </Link>
        </AnimatedSection>

        <AnimatedSection delay={280} className="lg:col-span-2 grid gap-6 md:grid-cols-2">
          <Card padding="md">
            <CardTitle className="mb-4 text-sm font-medium text-on-surface-variant">
              Cơ sở mới (6 tháng)
            </CardTitle>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#bcc9c6" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#00685f" fill="#00685f33" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
          <Card padding="md">
            <CardTitle className="mb-4 text-sm font-medium text-on-surface-variant">
              Phân bổ loại hình
            </CardTitle>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={typeData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                  {typeData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </AnimatedSection>
      </div>

      {data?.recentFacilities && data.recentFacilities.length > 0 && (
        <AnimatedSection delay={360}>
          <Card padding="none" className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-outline-variant p-6">
              <CardTitle>Cập nhật gần đây</CardTitle>
              <Link to="/admin/facilities" className="text-sm font-medium text-primary hover:underline">
                Xem tất cả
              </Link>
            </div>
            <DataTable<Facility>
              columns={[
                { key: 'name', header: 'Tên cơ sở', render: (f) => <span className="font-medium text-primary">{f.name}</span> },
                { key: 'status', header: 'Trạng thái', render: (f) => <StatusBadge status={f.status} /> },
              ]}
              data={recentPaged.items}
              keyExtractor={(f) => f.id}
              pagination={{
                page: recentPaged.page,
                totalPages: recentPaged.totalPages,
                total: recentPaged.total,
                pageSize: recentPaged.limit,
                onPageChange: setRecentPage,
              }}
            />
          </Card>
        </AnimatedSection>
      )}
    </div>
  );
}
