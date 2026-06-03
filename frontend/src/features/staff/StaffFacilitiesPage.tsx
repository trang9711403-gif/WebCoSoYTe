import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button, DataTable, StatusBadge, LoadingSpinner, PageHeader, MaterialIcon, DEFAULT_PAGE_SIZE } from '@/shared/components';
import { fetchFacilities } from '@/shared/api/endpoints';
import type { Facility } from '@/shared/types';

export function StaffFacilitiesPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['staff-facilities', page],
    queryFn: () => fetchFacilities({ page, limit: DEFAULT_PAGE_SIZE }),
  });

  const columns = [
    { key: 'code', header: 'Mã' },
    { key: 'name', header: 'Tên cơ sở', render: (row: Facility) => <span className="font-medium text-primary">{row.name}</span> },
    { key: 'status', header: 'Trạng thái', render: (row: Facility) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cơ sở của tôi"
        subtitle="Danh sách cơ sở bạn đã tạo"
        actions={
          <Link to="/staff/wizard">
            <Button><MaterialIcon name="add_business" className="text-[20px]" /> Thêm mới</Button>
          </Link>
        }
      />
      {isLoading ? (
        <LoadingSpinner className="mx-auto py-12" />
      ) : (
        <DataTable
          columns={columns}
          data={data?.items ?? []}
          keyExtractor={(r) => r.id}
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
