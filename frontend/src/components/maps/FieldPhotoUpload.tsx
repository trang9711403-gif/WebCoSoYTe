import { useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Button, useToast } from '@/shared/components';
import { uploadFacilityAttachment } from '@/shared/api/endpoints';
import { getApiErrorMessage } from '@/shared/lib/apiError';
import type { FacilityAttachment } from '@/shared/types';

interface FieldPhotoUploadProps {
  facilityId: string;
  latitude?: number | null;
  longitude?: number | null;
  onUploaded?: (attachment: FacilityAttachment) => void;
}

export function FieldPhotoUpload({
  facilityId,
  latitude,
  longitude,
  onUploaded,
}: FieldPhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const mutation = useMutation({
    mutationFn: (file: File) =>
      uploadFacilityAttachment(facilityId, file, {
        type: 'facade',
        capturedLat: latitude ?? undefined,
        capturedLng: longitude ?? undefined,
      }),
    onSuccess: (attachment) => {
      toast('Đã tải ảnh thực địa lên', 'success');
      onUploaded?.(attachment);
      if (inputRef.current) inputRef.current.value = '';
    },
    onError: (err) => toast(getApiErrorMessage(err, 'Tải ảnh thất bại'), 'error'),
  });

  return (
    <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-low p-6 text-center">
      <p className="text-sm text-on-surface-variant">
        Chụp hoặc chọn ảnh mặt tiền / biển hiệu cơ sở y tế (JPEG, PNG, WebP — tối đa 5MB)
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) mutation.mutate(file);
        }}
      />
      <Button
        className="mt-4"
        loading={mutation.isPending}
        onClick={() => inputRef.current?.click()}
      >
        Chọn ảnh thực địa
      </Button>
    </div>
  );
}
