import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  DataTable,
  Badge,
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
import { deleteUser, fetchUsers } from '@/shared/api/endpoints';
import { getRoleLabel } from '@/shared/lib/roleRedirect';
import { UserFormModal } from '@/features/admin/components/UserFormModal';
import type { Role, User } from '@/shared/types';

export function AdminUsersPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', search, roleFilter, page],
    queryFn: () =>
      fetchUsers({
        q: search || undefined,
        role: roleFilter || undefined,
        page,
        limit: DEFAULT_PAGE_SIZE,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => {
      toast('Đã xóa người dùng', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setDeleteTarget(null);
    },
    onError: () => toast('Xóa thất bại', 'error'),
  });

  const columns = useMemo(
    () => [
      {
        key: 'fullName',
        header: 'Họ tên',
        render: (row: User) => (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
              {row.fullName.split(' ').map((p) => p[0]).slice(0, 2).join('')}
            </div>
            <span className="font-medium">{row.fullName}</span>
          </div>
        ),
      },
      { key: 'email', header: 'Email', hideOnMobile: true },
      { key: 'role', header: 'Vai trò', render: (row: User) => <Badge color="secondary">{getRoleLabel(row.role)}</Badge> },
      {
        key: 'status',
        header: 'Trạng thái',
        render: (row: User) => (
          <Badge color={row.status === 'active' ? 'green' : 'red'}>
            {row.status === 'active' ? 'Hoạt động' : 'Khóa'}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: 'Thao tác',
        className: 'w-[100px]',
        render: (row: User) => (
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
        title="Quản lý nhân sự"
        subtitle="Tài khoản cán bộ y tế và quản trị"
        actions={
          <Button onClick={() => { setEditTarget(null); setFormOpen(true); }}>
            <MaterialIcon name="person_add" className="text-[20px]" /> Thêm nhân sự
          </Button>
        }
      />

      <form
        className="flex flex-wrap items-end gap-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          setSearch(q);
          setPage(1);
        }}
      >
        <div className="min-w-[200px] flex-1">
          <Input label="Tìm kiếm" placeholder="Tên, email..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="min-w-[160px]">
          <label className="mb-1 block text-sm font-medium text-on-surface">Vai trò</label>
          <select
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
            className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm"
          >
            <option value="">Tất cả</option>
            {(['admin', 'manager', 'staff', 'reviewer'] as Role[]).map((r) => (
              <option key={r} value={r}>{getRoleLabel(r)}</option>
            ))}
          </select>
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

      <UserFormModal
        open={formOpen}
        user={editTarget}
        onClose={() => { setFormOpen(false); setEditTarget(null); }}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['admin-users'] })}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Xóa người dùng"
        message={`Bạn có chắc chắn muốn xóa tài khoản "${deleteTarget?.fullName}" (${deleteTarget?.email})?`}
        confirmLabel="Xóa"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
