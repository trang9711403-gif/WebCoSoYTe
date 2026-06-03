import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Input, Button, MaterialIcon } from '@/shared/components';
import { useToast } from '@/shared/components/Toast';
import { useAuthStore } from '@/shared/store/authStore';
import { getRoleHomePath } from '@/shared/lib/roleRedirect';
import { loginApi } from '@/shared/api/endpoints';
import { resetSessionExpiryHandled } from '@/shared/lib/sessionExpired';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showDemo, setShowDemo] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const from = (location.state as { from?: string } | null)?.from;

  const mutation = useMutation({
    mutationFn: () => loginApi(email, password),
    onSuccess: (data) => {
      resetSessionExpiryHandled();
      setAuth(data.user, data.accessToken, data.refreshToken);
      toast('Đăng nhập thành công', 'success');
      navigate(from ?? getRoleHomePath(data.user.role), { replace: true });
    },
    onError: () => toast('Email hoặc mật khẩu không đúng', 'error'),
  });

  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-1/2 overflow-hidden bg-primary lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&q=80')] bg-cover bg-center opacity-20 mix-blend-overlay" />
        <div className="relative animate-slide-in-left">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
              <MaterialIcon name="local_hospital" className="text-white" filled />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">WebCoSoYTe</p>
              <p className="text-sm text-white/80">Tỉnh Vĩnh Long</p>
            </div>
          </div>
        </div>
        <div className="relative space-y-6 animate-fade-in">
          <h2 className="text-3xl font-bold leading-tight text-white">
            Quản lý vị trí cơ sở y tế chính xác
          </h2>
          <ul className="space-y-4 text-white/90">
            {[
              'Xác minh bằng ảnh thực địa & GPS',
              'Tra cứu công khai trên bản đồ OSM',
              'Quy trình thẩm định minh bạch',
            ].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <MaterialIcon name="check_circle" className="text-primary-fixed" filled />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/60">© 2026 Sở Y tế Vĩnh Long</p>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-md animate-scale-in">
          <div className="mb-8 text-center lg:text-left">
            <div className="mb-4 flex justify-center lg:hidden">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MaterialIcon name="local_hospital" filled />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-on-surface">Đăng nhập hệ thống</h1>
            <p className="mt-2 text-sm text-on-surface-variant">
              Dành cho cán bộ y tế & quản trị viên
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              mutation.mutate();
            }}
            className="space-y-5 rounded-xl border border-outline-variant bg-surface-container-lowest p-8 shadow-sm"
          >
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@webcosoyte.vn"
              required
            />
            <Input
              label="Mật khẩu"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            <Button type="submit" className="w-full" size="lg" loading={mutation.isPending}>
              Đăng nhập
            </Button>
          </form>

          <div className="mt-6 space-y-3 text-center">
            <Link to="/" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
              <MaterialIcon name="arrow_back" className="text-base" />
              Về trang công khai
            </Link>
            <button
              type="button"
              onClick={() => setShowDemo(!showDemo)}
              className="block w-full text-xs text-on-surface-variant hover:text-primary"
            >
              {showDemo ? 'Ẩn' : 'Xem'} tài khoản demo
            </button>
            {showDemo && (
              <div className="rounded-lg bg-surface-container-low p-3 text-left text-xs text-on-surface-variant animate-slide-up">
                admin@webcosoyte.vn / Password123!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
