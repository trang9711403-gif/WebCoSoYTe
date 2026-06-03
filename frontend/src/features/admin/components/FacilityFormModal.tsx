import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Modal, Input, Button, useToast } from '@/shared/components';
import {
  createFacility,
  updateFacility,
  fetchFacilityTypes,
  fetchProvinces,
  fetchDistricts,
  fetchWards,
} from '@/shared/api/endpoints';
import type { Facility } from '@/shared/types';
import { getApiErrorMessage } from '@/shared/lib/apiError';
import { buildCreateFacilityPayload, validateFacilityCreateForm } from '@/shared/lib/facilityForm';

interface FacilityFormModalProps {
  open: boolean;
  facility?: Facility | null;
  onClose: () => void;
  onSuccess: () => void;
}

const selectClass =
  'w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';

export function FacilityFormModal({ open, facility, onClose, onSuccess }: FacilityFormModalProps) {
  const isEdit = !!facility;
  const { toast } = useToast();
  const [form, setForm] = useState({
    code: '',
    name: '',
    facilityTypeId: '',
    phone: '',
    addressLine: '',
    provinceId: '',
    districtId: '',
    wardId: '',
    description: '',
  });

  const { data: types } = useQuery({ queryKey: ['facility-types'], queryFn: fetchFacilityTypes, enabled: open });
  const { data: provinces } = useQuery({ queryKey: ['provinces'], queryFn: fetchProvinces, enabled: open && !isEdit });
  const { data: districts } = useQuery({
    queryKey: ['districts', form.provinceId],
    queryFn: () => fetchDistricts(form.provinceId),
    enabled: open && !isEdit && !!form.provinceId,
  });
  const { data: wards } = useQuery({
    queryKey: ['wards', form.districtId],
    queryFn: () => fetchWards(form.districtId),
    enabled: open && !isEdit && !!form.districtId,
  });

  useEffect(() => {
    if (!open) return;
    if (facility) {
      setForm({
        code: facility.code,
        name: facility.name,
        facilityTypeId: facility.facilityType?.id ?? '',
        phone: facility.phone ?? '',
        addressLine: facility.addressLine,
        provinceId: '',
        districtId: facility.district?.id ?? '',
        wardId: facility.ward?.id ?? '',
        description: facility.description ?? '',
      });
    } else {
      setForm({
        code: '',
        name: '',
        facilityTypeId: '',
        phone: '',
        addressLine: '',
        provinceId: '',
        districtId: '',
        wardId: '',
        description: '',
      });
    }
  }, [open, facility]);

  useEffect(() => {
    if (!open || isEdit || !provinces?.length || form.provinceId) return;
    const vinhLong = provinces.find((p) => p.code === 'VL' || p.name.includes('Vĩnh Long'));
    if (vinhLong) {
      setForm((f) => ({ ...f, provinceId: vinhLong.id, districtId: '', wardId: '' }));
    }
  }, [open, isEdit, provinces, form.provinceId]);

  const mutation = useMutation({
    mutationFn: () =>
      isEdit
        ? updateFacility(facility!.id, {
            name: form.name.trim(),
            phone: form.phone.trim() || undefined,
            addressLine: form.addressLine.trim(),
            description: form.description.trim() || undefined,
          })
        : createFacility(buildCreateFacilityPayload(form)),
    onSuccess: () => {
      toast(isEdit ? 'Đã cập nhật cơ sở' : 'Đã thêm cơ sở mới', 'success');
      onSuccess();
      onClose();
    },
    onError: (err) => {
      const msg = getApiErrorMessage(err);
      if (msg) toast(msg, 'error');
    },
  });

  const handleSubmit = () => {
    if (!isEdit) {
      const validationError = validateFacilityCreateForm(form);
      if (validationError) {
        toast(validationError, 'error');
        return;
      }
    } else if (form.name.trim().length < 2) {
      toast('Tên cơ sở phải có ít nhất 2 ký tự', 'error');
      return;
    } else if (form.addressLine.trim().length < 5) {
      toast('Địa chỉ phải có ít nhất 5 ký tự', 'error');
      return;
    }
    mutation.mutate();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Sửa cơ sở y tế' : 'Thêm cơ sở y tế'}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button loading={mutation.isPending} onClick={handleSubmit}>
            {isEdit ? 'Lưu thay đổi' : 'Tạo cơ sở'}
          </Button>
        </>
      }
    >
      <div className="mx-auto w-full max-w-xl">
      <div className="grid gap-4 sm:grid-cols-2">
        {!isEdit && (
          <Input
            label="Mã cơ sở"
            value={form.code}
            onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
            placeholder="VL-BV-001"
          />
        )}
        <Input
          label="Tên cơ sở"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className={isEdit ? 'sm:col-span-2' : undefined}
        />
        {!isEdit && (
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-on-surface">Loại hình</label>
            <select
              value={form.facilityTypeId}
              onChange={(e) => setForm((f) => ({ ...f, facilityTypeId: e.target.value }))}
              className={selectClass}
            >
              <option value="">Chọn loại hình</option>
              {types?.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
        )}
        <Input
          label="Điện thoại"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
        />
        <Input
          label="Địa chỉ"
          value={form.addressLine}
          onChange={(e) => setForm((f) => ({ ...f, addressLine: e.target.value }))}
          className="sm:col-span-2"
        />
        {!isEdit && (
          <>
            <div>
              <label className="mb-1 block text-sm font-medium text-on-surface">Tỉnh/Thành</label>
              <select
                value={form.provinceId}
                onChange={(e) => setForm((f) => ({ ...f, provinceId: e.target.value, districtId: '', wardId: '' }))}
                className={selectClass}
              >
                <option value="">Chọn tỉnh</option>
                {provinces?.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-on-surface">Quận/Huyện</label>
              <select
                value={form.districtId}
                onChange={(e) => setForm((f) => ({ ...f, districtId: e.target.value, wardId: '' }))}
                className={selectClass}
              >
                <option value="">Chọn quận/huyện</option>
                {districts?.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-on-surface">Phường/Xã</label>
              <select
                value={form.wardId}
                onChange={(e) => setForm((f) => ({ ...f, wardId: e.target.value }))}
                className={selectClass}
              >
                <option value="">Chọn phường/xã</option>
                {wards?.map((w) => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>
          </>
        )}
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-on-surface">Mô tả</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={3}
            className={selectClass}
          />
        </div>
      </div>
      </div>
    </Modal>
  );
}
