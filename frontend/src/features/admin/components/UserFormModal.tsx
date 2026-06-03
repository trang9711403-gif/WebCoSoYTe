import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Modal, Input, Button, useToast } from '@/shared/components';
import { createUser, updateUser } from '@/shared/api/endpoints';
import type { Role, User } from '@/shared/types';

interface UserFormModalProps {
  open: boolean;
  user?: User | null;
  onClose: () => void;
  onSuccess: () => void;
}

const selectClass =
  'w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';

const ROLES: { value: Role; label: string }[] = [
  { value: 'admin', label: 'Quản trị viên' },
  { value: 'manager', label: 'Quản lý' },
  { value: 'staff', label: 'Cán bộ nhập liệu' },
  { value: 'reviewer', label: 'Thẩm định viên' },
];

export function UserFormModal({ open, user, onClose, onSuccess }: UserFormModalProps) {
  const isEdit = !!user;
  const { toast } = useToast();
  const [form, setForm] = useState({
    email: '',
    password: '',
    fullName: '',
    role: 'staff' as Role,
    phone: '',
    status: 'active' as 'active' | 'locked',
  });

  useEffect(() => {
    if (!open) return;
    if (user) {
      setForm({
        email: user.email,
        password: '',
        fullName: user.fullName,
        role: user.role,
        phone: user.phone ?? '',
        status: user.status ?? 'active',
      });
    } else {
      setForm({ email: '', password: '', fullName: '', role: 'staff', phone: '', status: 'active' });
    }
  }, [open, user]);

  const mutation = useMutation({
    mutationFn: () =>
      isEdit
        ? updateUser(user!.id, {
            fullName: form.fullName,
            role: form.role,
            phone: form.phone || undefined,
            status: form.status,
            ...(form.password ? { password: form.password } : {}),
          })
        : createUser({
            email: form.email,
            password: form.password,
            fullName: form.fullName,
            role: form.role,
            phone: form.phone || undefined,
          }),
    onSuccess: () => {
      toast(isEdit ? 'Đã cập nhật người dùng' : 'Đã thêm người dùng', 'success');
      onSuccess();
      onClose();
    },
    onError: () => toast('Thao tác thất bại', 'error'),
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Sửa nhân sự' : 'Thêm nhân sự'}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button loading={mutation.isPending} onClick={() => mutation.mutate()}>
            {isEdit ? 'Lưu' : 'Tạo tài khoản'}
          </Button>
        </>
      }
    >
      <div className="mx-auto w-full max-w-md space-y-4">
        <Input
          label="Họ tên"
          value={form.fullName}
          onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
        />
        <Input
          label="Email"
          type="email"
          value={form.email}
          disabled={isEdit}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
        />
        <Input
          label={isEdit ? 'Mật khẩu mới (để trống nếu không đổi)' : 'Mật khẩu'}
          type="password"
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
        />
        <Input
          label="Số điện thoại"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
        />
        <div>
          <label className="mb-1 block text-sm font-medium text-on-surface">Vai trò</label>
          <select
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as Role }))}
            className={selectClass}
          >
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
        {isEdit && (
          <div>
            <label className="mb-1 block text-sm font-medium text-on-surface">Trạng thái</label>
            <select
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as 'active' | 'locked' }))}
              className={selectClass}
            >
              <option value="active">Hoạt động</option>
              <option value="locked">Khóa</option>
            </select>
          </div>
        )}
      </div>
    </Modal>
  );
}
