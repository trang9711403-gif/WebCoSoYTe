import { Link, NavLink, Outlet } from 'react-router-dom';
import { useState } from 'react';
import clsx from 'clsx';
import { useAuthStore } from '@/shared/store/authStore';
import { getRoleHomePath } from '@/shared/lib/roleRedirect';
import { MaterialIcon } from '@/shared/components/MaterialIcon';
import { PublicFooter } from '@/shared/components/Footers';

const NAV = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/search', label: 'Tìm kiếm' },
  { to: '/map', label: 'Bản đồ' },
];

export function PublicLayout() {
  const { isAuthenticated, user } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-background">
      <header className="sticky top-0 z-50 border-b border-outline-variant/60 bg-surface/90 backdrop-blur-lg">
        <div className="mx-auto flex max-w-container-max items-center justify-between gap-3 px-4 py-3 sm:px-gutter sm:py-4">
          <Link to="/" className="flex min-w-0 items-center gap-2 transition-opacity hover:opacity-90">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary sm:h-10 sm:w-10">
              <MaterialIcon name="local_hospital" filled />
            </div>
            <div className="min-w-0">
              <span className="block truncate text-base font-bold text-primary sm:text-lg">WebCoSoYTe</span>
              <p className="truncate text-[10px] font-medium uppercase tracking-wider text-on-surface-variant">
                Tỉnh Vĩnh Long
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  clsx(
                    'rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 sm:gap-3 md:flex">
            {isAuthenticated && user ? (
              <Link
                to={getRoleHomePath(user.role)}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary shadow-sm transition-all hover:bg-primary/90 hover:shadow-md"
              >
                Bảng điều khiển
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden rounded-lg px-4 py-2 text-sm font-medium text-on-surface-variant transition-colors hover:text-primary sm:inline-block"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/login"
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary shadow-sm transition-all hover:bg-primary/90"
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="rounded-lg p-2 md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <MaterialIcon name={mobileOpen ? 'close' : 'menu'} />
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-outline-variant bg-surface px-4 py-4 md:hidden animate-slide-up sm:px-gutter">
            <nav className="flex flex-col gap-1">
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    clsx(
                      'rounded-lg px-4 py-3 text-sm font-medium',
                      isActive ? 'bg-primary/10 text-primary' : 'text-on-surface-variant',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="mt-2 rounded-lg bg-primary px-4 py-3 text-center text-sm font-medium text-on-primary"
              >
                Đăng nhập
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <PublicFooter />
    </div>
  );
}
