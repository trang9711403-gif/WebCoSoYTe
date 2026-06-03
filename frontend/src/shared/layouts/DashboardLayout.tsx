import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import clsx from 'clsx';
import { useAuthStore } from '@/shared/store/authStore';
import { getRoleLabel } from '@/shared/lib/roleRedirect';
import { DASHBOARD_NAV, DASHBOARD_SUBTITLE } from '@/shared/lib/dashboardNav';
import { MaterialIcon } from '@/shared/components/MaterialIcon';
import { DashboardFooter } from '@/shared/components/Footers';
import apiClient from '@/shared/api/client';
import type { Role } from '@/shared/types';

interface DashboardLayoutProps {
  role: Role;
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function DashboardLayout({ role }: DashboardLayoutProps) {
  const { user, logout, refreshToken } = useAuthStore();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navItems = DASHBOARD_NAV[role];

  const handleLogout = async () => {
    try {
      await apiClient.post('/auth/logout', { refreshToken });
    } catch {
      /* ignore */
    }
    logout();
    navigate('/login');
  };

  const sidebar = (
    <>
      <div className="mb-8 px-gutter">
        <div className="text-xl font-bold text-primary">WebCoSoYTe</div>
        <p className="text-xs text-on-surface-variant">{DASHBOARD_SUBTITLE[role]}</p>
      </div>

      <div className="mb-6 flex items-center gap-4 px-gutter">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-outline-variant bg-primary/10 text-sm font-bold text-primary shadow-sm">
          {user ? getInitials(user.fullName) : '?'}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-on-surface">{user?.fullName}</p>
          <p className="text-xs text-on-surface-variant">{user && getRoleLabel(user.role)}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-4 custom-scrollbar">
        <p className="px-4 pb-2 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant/70">
          Menu chính
        </p>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'scale-[0.98] border-l-4 border-primary bg-primary/5 font-bold text-primary'
                  : 'text-on-surface-variant hover:bg-surface-container-high',
              )
            }
          >
            <MaterialIcon name={item.icon} filled={false} className="text-[20px]" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-1 px-4 pt-4">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-on-surface-variant transition-colors hover:bg-surface-container-low"
        >
          <MaterialIcon name="home" />
          Về trang chủ
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-error transition-colors hover:bg-error-container/30"
        >
          <MaterialIcon name="logout" />
          Đăng xuất
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-sidebar flex-col border-r border-outline-variant bg-surface py-4 md:flex">
        {sidebar}
      </aside>

      {sidebarOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={() => setSidebarOpen(false)} />
          <aside className="fixed inset-y-0 left-0 z-50 flex w-sidebar flex-col border-r border-outline-variant bg-surface py-4 md:hidden animate-slide-in-left">
            {sidebar}
          </aside>
        </>
      )}

      <div className="flex min-h-0 flex-1 flex-col md:ml-sidebar">
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-outline-variant bg-surface px-4 sm:px-gutter">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <button
              type="button"
              className="shrink-0 rounded-lg p-2 text-on-surface-variant hover:bg-surface-container md:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <MaterialIcon name="menu" />
            </button>
            <h1 className="truncate text-sm font-semibold text-on-surface sm:text-lg md:text-xl">
              <span className="md:hidden">{DASHBOARD_SUBTITLE[role]}</span>
              <span className="hidden md:inline">{DASHBOARD_SUBTITLE[role]} — Vĩnh Long</span>
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button type="button" className="hidden rounded-full p-2 text-on-surface-variant transition-colors hover:bg-surface-container sm:block">
              <MaterialIcon name="notifications" />
            </button>
            <button type="button" className="hidden rounded-full p-2 text-on-surface-variant transition-colors hover:bg-surface-container sm:block">
              <MaterialIcon name="help" />
            </button>
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-outline-variant bg-primary/10 text-xs font-bold text-primary">
              {user ? getInitials(user.fullName) : '?'}
            </div>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 sm:p-gutter custom-scrollbar">
          <div className="mx-auto max-w-container-max animate-fade-in">
            <Outlet />
          </div>
        </main>

        <DashboardFooter />
      </div>
    </div>
  );
}
