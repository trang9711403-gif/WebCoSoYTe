import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DataTable, StatusBadge, LoadingSpinner, useToast, PageHeader, IconButton, DEFAULT_PAGE_SIZE } from '@/shared/components';
import { approveFacility, fetchFacilities } from '@/shared/api/endpoints';
import type { Facility } from '@/shared/types';

export function ManagerApprovalsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['manager-approvals', page],
    queryFn: () => fetchFacilities({ status: 'verified', page, limit: DEFAULT_PAGE_SIZE }),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => approveFacility(id),
    onSuccess: () => {
      toast('Đã phê duyệt', 'success');
      queryClient.invalidateQueries({ queryKey: ['manager-approvals'] });
    },
    onError: () => toast('Phê duyệt thất bại', 'error'),
  });

  const columns = [
    { key: 'name', header: 'Tên cơ sở', render: (row: Facility) => <span className="font-medium text-primary">{row.name}</span> },
    { key: 'status', header: 'Trạng thái', render: (row: Facility) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      header: 'Thao tác',
      className: 'w-[80px]',
      render: (row: Facility) => (
        <IconButton
          icon="check_circle"
          label="Phê duyệt"
          variant="approve"
          disabled={approveMutation.isPending}
          onClick={(e) => {
            e.stopPropagation();
            approveMutation.mutate(row.id);
          }}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Duyệt hồ sơ" subtitle="Phê duyệt cơ sở đã xác minh trong khu vực" />
      {isLoading ? (
        <LoadingSpinner className="mx-auto py-12" />
      ) : (
        <DataTable
          columns={columns}
          data={data?.items ?? []}
          keyExtractor={(r) => r.id}
          emptyMessage="Không có cơ sở chờ phê duyệt"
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
