import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DataTable, LoadingSpinner, PageHeader, Badge, DEFAULT_PAGE_SIZE } from '@/shared/components';
import { fetchAuditLogs } from '@/shared/api/endpoints';
import type { AuditLog } from '@/shared/types';

export function AdminAuditPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-audit', page],
    queryFn: () => fetchAuditLogs({ page, limit: DEFAULT_PAGE_SIZE }),
  });

  const columns = [
    {
      key: 'createdAt',
      header: 'Thời gian',
      render: (row: AuditLog) => new Date(row.createdAt).toLocaleString('vi-VN'),
    },
    {
      key: 'action',
      header: 'Hành động',
      render: (row: AuditLog) => <Badge color="secondary">{row.action}</Badge>,
    },
    { key: 'entity', header: 'Đối tượng' },
    {
      key: 'user',
      header: 'Người thực hiện',
      render: (row: AuditLog) => row.user?.fullName ?? row.userId,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Nhật ký hệ thống" subtitle="Lịch sử thao tác trên hệ thống" />
      {isLoading ? (
        <LoadingSpinner className="mx-auto py-12" />
      ) : (
        <DataTable
          columns={columns}
          data={data?.items ?? []}
          keyExtractor={(r) => r.id}
          emptyMessage="Chưa có nhật ký"
          pagination={
            data
              ? {
                  page: data.page,
                  totalPages: data.totalPages,
                  total: data.total,
                  pageSize: data.limit,
                  onPageChange: setPage,
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
