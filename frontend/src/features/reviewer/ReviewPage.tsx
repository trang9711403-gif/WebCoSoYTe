import { useState, lazy, Suspense } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MapView, FieldPhotoGallery } from '@/components/maps';
import {
  Card,
  Button,
  LoadingSpinner,
  StatusBadge,
  useToast,
  MaterialIcon,
  AnimatedSection,
} from '@/shared/components';
import { fetchFacility, reviewFacility } from '@/shared/api/endpoints';

const MapillaryViewer = lazy(() =>
  import('@/components/maps/MapillaryViewer').then((m) => ({ default: m.MapillaryViewer })),
);

const CHECKLIST = [
  { id: 'addressMatch', label: 'Địa chỉ khớp thực tế' },
  { id: 'hasSignage', label: 'Có biển hiệu y tế' },
  { id: 'coordsValid', label: 'Tọa độ hợp lý' },
  { id: 'mapillaryMatch', label: 'Cảnh quan Mapillary khớp khu vực' },
];

export function ReviewPage() {
  const { id } = useParams<{ id: string }>();
  const [note, setNote] = useState('');
  const [tab, setTab] = useState<'map' | 'mapillary' | 'photos'>('map');
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: facility, isLoading } = useQuery({
    queryKey: ['review-facility', id],
    queryFn: () => fetchFacility(id!),
    enabled: !!id,
  });

  const reviewMutation = useMutation({
    mutationFn: (action: string) => reviewFacility(id!, action, note || undefined, checklist),
    onSuccess: () => {
      toast('Đã cập nhật thẩm định', 'success');
      queryClient.invalidateQueries({ queryKey: ['review-queue'] });
      navigate('/reviewer/queue');
    },
    onError: () => toast('Thẩm định thất bại', 'error'),
  });

  if (isLoading) return <LoadingSpinner className="mx-auto py-24" />;
  if (!facility) return <p className="py-24 text-center text-on-surface-variant">Không tìm thấy cơ sở</p>;

  return (
    <div className="space-y-6">
      <AnimatedSection>
        <Link to="/reviewer/queue" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
          <MaterialIcon name="arrow_back" className="text-base" /> Quay lại hàng đợi
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-pending/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-warning">
            Hồ sơ mới
          </span>
          <h1 className="text-2xl font-bold text-on-surface">{facility.name}</h1>
          <StatusBadge status={facility.status} />
        </div>
      </AnimatedSection>

      <div className="grid gap-6 lg:grid-cols-2">
        <AnimatedSection delay={100} className="space-y-6">
          <Card>
            <dl className="space-y-3 text-sm">
              <div><dt className="text-on-surface-variant">Mã</dt><dd className="font-medium">{facility.code}</dd></div>
              <div><dt className="text-on-surface-variant">Địa chỉ</dt><dd>{facility.addressLine}</dd></div>
              {facility.phone && <div><dt className="text-on-surface-variant">Điện thoại</dt><dd>{facility.phone}</dd></div>}
            </dl>
            <div className="mt-6 space-y-2">
              <p className="text-sm font-medium text-on-surface">Checklist xác minh</p>
              {CHECKLIST.map((item) => (
                <label key={item.id} className="flex cursor-pointer items-center gap-3 rounded-lg border border-outline-variant p-3 transition-colors hover:bg-surface-container-low">
                  <input
                    type="checkbox"
                    checked={!!checklist[item.id]}
                    onChange={(e) => setChecklist((c) => ({ ...c, [item.id]: e.target.checked }))}
                    className="h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary"
                  />
                  <span className="text-sm">{item.label}</span>
                </label>
              ))}
            </div>
            <div className="mt-4">
              <label className="mb-1 block text-sm font-medium text-on-surface">Ghi chú</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Nhập ghi chú thẩm định..."
              />
            </div>
          </Card>
          <div className="flex flex-wrap gap-3">
            <Button loading={reviewMutation.isPending} onClick={() => reviewMutation.mutate('verified')}>
              <MaterialIcon name="check_circle" /> Duyệt hồ sơ
            </Button>
            <Button variant="outline" loading={reviewMutation.isPending} onClick={() => reviewMutation.mutate('needs_revision')} className="border-orange-300 text-orange-600 hover:bg-orange-50">
              Yêu cầu cập nhật
            </Button>
            <Button variant="danger" loading={reviewMutation.isPending} onClick={() => reviewMutation.mutate('rejected')}>
              Từ chối
            </Button>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={180}>
          <Card padding="none" className="overflow-hidden">
            <div className="flex border-b border-outline-variant">
              {(
                [
                  { id: 'map' as const, label: 'Bản đồ OSM' },
                  { id: 'mapillary' as const, label: 'Mapillary' },
                  { id: 'photos' as const, label: 'Ảnh thực địa' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex-1 px-2 py-3 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${tab === t.id ? 'border-b-2 border-primary bg-primary/5 text-primary' : 'text-on-surface-variant hover:bg-surface-container-low'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {tab === 'map' && facility.latitude != null && facility.longitude != null ? (
              <MapView facilities={[facility]} center={[facility.latitude, facility.longitude]} zoom={16} height="420px" />
            ) : tab === 'mapillary' && facility.latitude != null && facility.longitude != null ? (
              <Suspense fallback={<LoadingSpinner className="mx-auto my-24" />}>
                <MapillaryViewer
                  latitude={facility.latitude}
                  longitude={facility.longitude}
                  facilityId={facility.id}
                  height="420px"
                />
              </Suspense>
            ) : tab === 'photos' ? (
              <FieldPhotoGallery
                attachments={facility.attachments}
                height="420px"
                emptyMessage="Cơ sở chưa có ảnh thực địa — yêu cầu Staff bổ sung"
              />
            ) : (
              <div className="flex h-96 items-center justify-center text-on-surface-variant">Chưa có tọa độ</div>
            )}
          </Card>
        </AnimatedSection>
      </div>
    </div>
  );
}
