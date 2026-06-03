import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  DataTable,
  StatusBadge,
  LoadingSpinner,
  PageHeader,
  Button,
  MaterialIcon,
  Input,
  ConfirmDialog,
  IconButton,
  DEFAULT_PAGE_SIZE,
  useToast,
} from '@/shared/components';
import { deleteFacility, fetchFacilities } from '@/shared/api/endpoints';
import { FacilityFormModal } from '@/features/admin/components/FacilityFormModal';
import type { Facility } from '@/shared/types';

export function ManagerFacilitiesPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Facility | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Facility | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['manager-facilities', search, page],
    queryFn: () => fetchFacilities({ q: search || undefined, page, limit: DEFAULT_PAGE_SIZE }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteFacility(id),
    onSuccess: () => {
      toast('Đã xóa cơ sở y tế', 'success');
      queryClient.invalidateQueries({ queryKey: ['manager-facilities'] });
      setDeleteTarget(null);
    },
    onError: () => toast('Xóa thất bại', 'error'),
  });

  const columns = useMemo(
    () => [
      { key: 'code', header: 'Mã' },
      { key: 'name', header: 'Tên cơ sở', render: (row: Facility) => <span className="font-medium text-primary">{row.name}</span> },
      { key: 'status', header: 'Trạng thái', render: (row: Facility) => <StatusBadge status={row.status} /> },
      { key: 'ward', header: 'Phường/Xã', render: (row: Facility) => row.ward?.name ?? '—', hideOnMobile: true },
      {
        key: 'actions',
        header: 'Thao tác',
        className: 'w-[100px]',
        render: (row: Facility) => (
          <div className="flex justify-end gap-1.5">
            <IconButton
              icon="edit_square"
              label="Sửa"
              variant="edit"
              onClick={() => { setEditTarget(row); setFormOpen(true); }}
            />
            <IconButton
              icon="delete_outline"
              label="Xóa"
              variant="delete"
              onClick={() => setDeleteTarget(row)}
            />
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cơ sở y tế"
        subtitle="Trong phạm vi khu vực quản lý"
        actions={
          <Button onClick={() => { setEditTarget(null); setFormOpen(true); }}>
            <MaterialIcon name="add_business" className="text-[20px]" /> Thêm cơ sở
          </Button>
        }
      />

      <form
        className="flex flex-wrap items-end gap-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
        onSubmit={(e) => { e.preventDefault(); setSearch(q); setPage(1); }}
      >
        <div className="min-w-[200px] flex-1">
          <Input label="Tìm kiếm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tên, mã..." />
        </div>
        <Button type="submit"><MaterialIcon name="filter_list" className="text-[20px]" /> Lọc</Button>
      </form>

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

      <FacilityFormModal
        open={formOpen}
        facility={editTarget}
        onClose={() => { setFormOpen(false); setEditTarget(null); }}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['manager-facilities'] })}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Xóa cơ sở y tế"
        message={`Bạn có chắc chắn muốn xóa "${deleteTarget?.name}"?`}
        confirmLabel="Xóa"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
