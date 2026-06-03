import { useEffect, useState, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Card, CardTitle, Input, Button, useToast, LoadingSpinner } from '@/shared/components';
import { LocationPicker, FieldPhotoGallery, FieldPhotoUpload } from '@/components/maps';
import {
  createFacility,
  fetchDistricts,
  fetchFacilityTypes,
  fetchProvinces,
  fetchWards,
  submitFacility,
  updateFacilityLocation,
} from '@/shared/api/endpoints';
import { formatCoordPair } from '@/shared/lib/formatNumber';

const MapillaryViewer = lazy(() =>
  import('@/components/maps/MapillaryViewer').then((m) => ({ default: m.MapillaryViewer })),
);
import { getApiErrorMessage } from '@/shared/lib/apiError';
import { buildCreateFacilityPayload, validateFacilityCreateForm } from '@/shared/lib/facilityForm';
import type { FacilityAttachment } from '@/shared/types';

const STEPS = ['Thông tin cơ bản', 'Địa chỉ', 'Vị trí bản đồ', 'Ảnh thực địa', 'Xác nhận'];

export function FacilityWizardPage() {
  const [step, setStep] = useState(0);
  const [facilityId, setFacilityId] = useState<string | null>(null);
  const [uploadedPhotos, setUploadedPhotos] = useState<FacilityAttachment[]>([]);
  const [form, setForm] = useState({
    code: '',
    name: '',
    facilityTypeId: '',
    phone: '',
    email: '',
    addressLine: '',
    provinceId: '',
    districtId: '',
    wardId: '',
    latitude: null as number | null,
    longitude: null as number | null,
    description: '',
  });

  const { toast } = useToast();
  const navigate = useNavigate();

  const { data: types } = useQuery({ queryKey: ['types'], queryFn: fetchFacilityTypes });
  const { data: provinces } = useQuery({ queryKey: ['provinces'], queryFn: fetchProvinces });
  const { data: districts } = useQuery({
    queryKey: ['districts', form.provinceId],
    queryFn: () => fetchDistricts(form.provinceId),
    enabled: !!form.provinceId,
  });
  const { data: wards } = useQuery({
    queryKey: ['wards', form.districtId],
    queryFn: () => fetchWards(form.districtId),
    enabled: !!form.districtId,
  });

  useEffect(() => {
    if (!provinces?.length || form.provinceId) return;
    const vinhLong = provinces.find((p) => p.code === 'VL' || p.name.includes('Vĩnh Long'));
    if (vinhLong) {
      setForm((prev) => ({ ...prev, provinceId: vinhLong.id, districtId: '', wardId: '' }));
    }
  }, [provinces, form.provinceId]);

  const createMutation = useMutation({
    mutationFn: () => createFacility(buildCreateFacilityPayload(form)),
    onSuccess: (data) => {
      setFacilityId(data.id);
      toast('Đã tạo bản nháp', 'success');
      setStep(2);
    },
    onError: (err) => toast(getApiErrorMessage(err, 'Tạo cơ sở thất bại'), 'error'),
  });

  const locationMutation = useMutation({
    mutationFn: () =>
      updateFacilityLocation(facilityId!, form.latitude!, form.longitude!),
    onSuccess: () => {
      toast('Đã lưu vị trí', 'success');
      setStep(3);
    },
    onError: () => toast('Lưu vị trí thất bại', 'error'),
  });

  const submitMutation = useMutation({
    mutationFn: () => submitFacility(facilityId!),
    onSuccess: () => {
      toast('Đã gửi thẩm định', 'success');
      navigate('/staff/facilities');
    },
    onError: () => toast('Gửi thẩm định thất bại', 'error'),
  });

  const updateField = (key: keyof typeof form, value: string | number | null) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const next = () => {
    if (step === 0) {
      if (!form.code.trim() || form.name.trim().length < 2 || !form.facilityTypeId) {
        toast('Vui lòng điền đầy đủ mã, tên và loại hình', 'error');
        return;
      }
      setStep(1);
    } else if (step === 1) {
      const validationError = validateFacilityCreateForm(form);
      if (validationError) {
        toast(validationError, 'error');
        return;
      }
      createMutation.mutate();
    } else if (step === 2) {
      if (form.latitude == null || form.longitude == null) {
        toast('Vui lòng chọn vị trí trên bản đồ', 'error');
        return;
      }
      locationMutation.mutate();
    } else if (step === 3) {
      if (uploadedPhotos.length === 0) {
        toast('Vui lòng tải ít nhất một ảnh thực địa', 'error');
        return;
      }
      setStep(4);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-on-surface">Thêm cơ sở y tế mới</h1>

      <div className="relative mb-2">
        <div className="absolute left-0 top-1/2 h-1 w-full -translate-y-1/2 rounded bg-surface-container" />
        <div
          className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded bg-primary transition-all duration-500"
          style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
        />
        <div className="relative flex justify-between">
          {STEPS.map((label, i) => (
            <div key={label} className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                  i <= step ? 'bg-primary text-on-primary ring-4 ring-primary/20' : 'bg-surface-container-high text-on-surface-variant'
                }`}
              >
                {i + 1}
              </div>
              <span className={`mt-2 hidden text-center text-[10px] font-medium sm:block ${i === step ? 'text-primary' : 'text-on-surface-variant'}`}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <Card className="animate-slide-up">
        {step === 0 && (
          <div className="space-y-4">
            <CardTitle>Bước 1: Thông tin cơ bản</CardTitle>
            <Input label="Mã cơ sở" value={form.code} onChange={(e) => updateField('code', e.target.value)} required />
            <Input label="Tên cơ sở" value={form.name} onChange={(e) => updateField('name', e.target.value)} required />
            <div>
              <label className="mb-1 block text-sm font-medium text-on-surface">Loại hình</label>
              <select
                value={form.facilityTypeId}
                onChange={(e) => updateField('facilityTypeId', e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Chọn loại hình</option>
                {types?.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <Input label="Điện thoại" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} />
            <Input label="Email" type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} />
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <CardTitle>Bước 2: Địa chỉ</CardTitle>
            <Input label="Địa chỉ" value={form.addressLine} onChange={(e) => updateField('addressLine', e.target.value)} required />
            <div>
              <label className="mb-1 block text-sm font-medium text-on-surface">Tỉnh/Thành</label>
              <select
                value={form.provinceId}
                onChange={(e) => {
                  updateField('provinceId', e.target.value);
                  updateField('districtId', '');
                  updateField('wardId', '');
                }}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Chọn tỉnh/thành</option>
                {provinces?.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-on-surface">Quận/Huyện</label>
              <select
                value={form.districtId}
                onChange={(e) => {
                  updateField('districtId', e.target.value);
                  updateField('wardId', '');
                }}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Chọn quận/huyện</option>
                {districts?.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-on-surface">Phường/Xã</label>
              <select
                value={form.wardId}
                onChange={(e) => updateField('wardId', e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Chọn phường/xã</option>
                {wards?.map((w) => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <CardTitle>Bước 3: Vị trí trên bản đồ</CardTitle>
            <LocationPicker
              latitude={form.latitude}
              longitude={form.longitude}
              onChange={(lat, lng) => {
                updateField('latitude', lat);
                updateField('longitude', lng);
              }}
            />
            {form.latitude != null && form.longitude != null && (
              <div>
                <p className="mb-2 text-sm font-medium text-on-surface">Xem trước Mapillary</p>
                <Suspense
                  fallback={
                    <div className="flex h-[280px] items-center justify-center rounded-xl border border-outline-variant bg-surface-container-low">
                      <LoadingSpinner />
                    </div>
                  }
                >
                  <MapillaryViewer
                    latitude={form.latitude}
                    longitude={form.longitude}
                    height="280px"
                    className="rounded-xl overflow-hidden border border-outline-variant"
                  />
                </Suspense>
              </div>
            )}
          </div>
        )}

        {step === 3 && facilityId && (
          <div className="space-y-4">
            <CardTitle>Bước 4: Ảnh thực địa</CardTitle>
            <FieldPhotoUpload
              facilityId={facilityId}
              latitude={form.latitude}
              longitude={form.longitude}
              onUploaded={(attachment: FacilityAttachment) => setUploadedPhotos((prev) => [attachment, ...prev])}
            />
            {uploadedPhotos.length > 0 && (
              <FieldPhotoGallery attachments={uploadedPhotos} height="280px" />
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <CardTitle>Bước 5: Xác nhận & gửi thẩm định</CardTitle>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-on-surface-variant">Mã</dt><dd>{form.code}</dd></div>
              <div className="flex justify-between"><dt className="text-on-surface-variant">Tên</dt><dd>{form.name}</dd></div>
              <div className="flex justify-between"><dt className="text-on-surface-variant">Địa chỉ</dt><dd>{form.addressLine}</dd></div>
              {form.latitude != null && (
                <div className="flex justify-between">
                  <dt className="text-on-surface-variant">Tọa độ</dt>
                  <dd>{formatCoordPair(form.latitude, form.longitude, 5)}</dd>
                </div>
              )}
              {uploadedPhotos.length > 0 && (
                <div className="flex justify-between">
                  <dt className="text-on-surface-variant">Ảnh thực địa</dt>
                  <dd>{uploadedPhotos.length} ảnh</dd>
                </div>
              )}
            </dl>
            <Button
              className="w-full"
              loading={submitMutation.isPending}
              onClick={() => submitMutation.mutate()}
            >
              Gửi thẩm định
            </Button>
          </div>
        )}

        {step < 4 && (
          <div className="mt-6 flex justify-between">
            <Button
              variant="outline"
              disabled={step === 0}
              onClick={() => setStep((s) => s - 1)}
            >
              Quay lại
            </Button>
            <Button
              loading={createMutation.isPending || locationMutation.isPending}
              onClick={next}
            >
              Tiếp theo
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
