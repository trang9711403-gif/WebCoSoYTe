export interface FacilityCreateFormValues {
  code: string;
  name: string;
  facilityTypeId: string;
  phone?: string;
  addressLine: string;
  provinceId: string;
  districtId: string;
  wardId: string;
  description?: string;
}

export function validateFacilityCreateForm(form: FacilityCreateFormValues): string | null {
  if (!form.code.trim()) return 'Vui lòng nhập mã cơ sở';
  if (form.name.trim().length < 2) return 'Tên cơ sở phải có ít nhất 2 ký tự';
  if (!form.facilityTypeId) return 'Vui lòng chọn loại hình';
  if (form.addressLine.trim().length < 5) return 'Địa chỉ phải có ít nhất 5 ký tự';
  if (!form.provinceId) return 'Vui lòng chọn tỉnh/thành';
  if (!form.districtId) return 'Vui lòng chọn quận/huyện';
  if (!form.wardId) return 'Vui lòng chọn phường/xã';
  return null;
}

export function buildCreateFacilityPayload(form: FacilityCreateFormValues) {
  return {
    code: form.code.trim(),
    name: form.name.trim(),
    facilityTypeId: form.facilityTypeId,
    phone: form.phone?.trim() || undefined,
    addressLine: form.addressLine.trim(),
    provinceId: form.provinceId,
    districtId: form.districtId,
    wardId: form.wardId,
    description: form.description?.trim() || undefined,
  };
}
