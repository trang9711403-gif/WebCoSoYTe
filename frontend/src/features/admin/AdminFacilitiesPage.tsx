import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  DataTable,
  StatusBadge,
  Input,
  LoadingSpinner,
  PageHeader,
  Button,
  MaterialIcon,
  AnimatedSection,
  ConfirmDialog,
  IconButton,
  DEFAULT_PAGE_SIZE,
  useToast,
} from '@/shared/components';
import { deleteFacility, fetchFacilities } from '@/shared/api/endpoints';
import { formatCoordPair } from '@/shared/lib/formatNumber';
import { FacilityFormModal } from '@/features/admin/components/FacilityFormModal';
import type { Facility } from '@/shared/types';

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'draft', label: 'Nháp' },
  { value: 'pending_review', label: 'Chờ thẩm định' },
  { value: 'verified', label: 'Đã xác minh' },
  { value: 'approved', label: 'Đã duyệt' },
  { value: 'rejected', label: 'Từ chối' },
];

export function AdminFacilitiesPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Facility | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Facility | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-facilities', search, statusFilter, page],
    queryFn: () =>
      fetchFacilities({
        q: search || undefined,
        status: statusFilter || undefined,
        page,
        limit: DEFAULT_PAGE_SIZE,
      }),
    retry: (count, err) => {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 401 || status === 403) return false;
      return count < 2;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteFacility(id),
    onSuccess: () => {
      toast('Đã xóa cơ sở y tế', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-facilities'] });
      setDeleteTarget(null);
    },
    onError: () => toast('Xóa thất bại', 'error'),
  });

  const columns = useMemo(
    () => [
      { key: 'code', header: 'Mã', render: (row: Facility) => <span className="font-mono text-xs">{row.code}</span> },
      { key: 'name', header: 'Tên cơ sở', render: (row: Facility) => <span className="font-medium text-primary">{row.name}</span> },
      { key: 'status', header: 'Trạng thái', render: (row: Facility) => <StatusBadge status={row.status} /> },
      { key: 'district', header: 'Quận/Huyện', render: (row: Facility) => row.district?.name ?? '—' },
      {
        key: 'coords',
        header: 'Tọa độ',
        hideOnMobile: true,
        render: (row: Facility) => formatCoordPair(row.latitude, row.longitude),
      },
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
              onClick={(e) => {
                e.stopPropagation();
                setEditTarget(row);
                setFormOpen(true);
              }}
            />
            <IconButton
              icon="delete_outline"
              label="Xóa"
              variant="delete"
              onClick={(e) => {
                e.stopPropagation();
                setDeleteTarget(row);
              }}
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
        title="Quản lý cơ sở y tế"
        subtitle="Danh sách toàn tỉnh Vĩnh Long"
        actions={
          <Button
            onClick={() => {
              setEditTarget(null);
              setFormOpen(true);
            }}
          >
            <MaterialIcon name="add_business" className="text-[20px]" /> Thêm cơ sở
          </Button>
        }
      />

      <AnimatedSection delay={100}>
        <form
          className="flex flex-wrap items-end gap-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 shadow-sm"
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(q);
            setPage(1);
          }}
        >
          <div className="min-w-[200px] flex-1 sm:min-w-0">
            <Input label="Tìm kiếm" placeholder="Tên, mã, địa chỉ..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="min-w-[180px]">
            <label className="mb-1 block text-sm font-medium text-on-surface">Trạng thái</label>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <Button type="submit">
            <MaterialIcon name="filter_list" className="text-[20px]" /> Lọc
          </Button>
        </form>
      </AnimatedSection>

      {isLoading ? (
        <LoadingSpinner className="mx-auto py-12" />
      ) : isError ? (
        <div className="rounded-xl border border-error/30 bg-error-container/30 p-6 text-center">
          <p className="text-sm text-on-surface">
            {(error as { response?: { status?: number } })?.response?.status === 401
              ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
              : 'Không tải được danh sách cơ sở y tế.'}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Button variant="outline" onClick={() => refetch()}>Thử lại</Button>
            <Link to="/login"><Button>Đăng nhập</Button></Link>
          </div>
        </div>
      ) : (
        <AnimatedSection delay={180}>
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
        </AnimatedSection>
      )}

      <FacilityFormModal
        open={formOpen}
        facility={editTarget}
        onClose={() => {
          setFormOpen(false);
          setEditTarget(null);
        }}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['admin-facilities'] })}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Xóa cơ sở y tế"
        message={`Bạn có chắc chắn muốn xóa "${deleteTarget?.name}"? Hành động này không thể hoàn tác.`}
        confirmLabel="Xóa"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
