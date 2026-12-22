import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Menu,
  Plus,
  Bell,
  Sun,
  Moon,
  UserCircle2,
  Clock,
  Building2,
  ChevronRight,
  CheckCheck,
} from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { findNavItemByPath } from '@/config/navigation';
import { ROLES, type RoleId } from '@/config/roles';
import { useAppStore } from '@/stores/appStore';
import { Logo } from '@/components/ui/Logo';
import { formatDate } from '@/utils/format';
import { cn } from '@/lib/utils';

const QUICK_CREATE = [
  { label: 'New Sales Order', path: '/sales/orders?new=1' },
  { label: 'New Production Order', path: '/production/orders?new=1' },
  { label: 'Create Purchase Order', path: '/procurement/purchase-orders?new=1' },
  { label: 'Record Goods Receipt', path: '/procurement/grn?new=1' },
  { label: 'Issue Material', path: '/inventory/issues?new=1' },
  { label: 'Record Production', path: '/manufacturing/daily-production?new=1' },
  { label: 'Create Fabric Roll', path: '/inventory/fabric-rolls?new=1' },
  { label: 'Record Quality Inspection', path: '/quality/fabric-inspection?new=1' },
  { label: 'Create Dispatch', path: '/dispatch?new=1' },
  { label: 'Generate Invoice', path: '/finance/invoices?new=1' },
  { label: 'Record Expense', path: '/finance/expenses?new=1' },
];

export const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    theme,
    setTheme,
    activeFactoryId,
    activeRoleId,
    setActiveRoleId,
    activeShift,
    setActiveShift,
    setMobileSidebarOpen,
    setCommandOpen,
  } = useAppStore();

  const [quickOpen, setQuickOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);

  const factories = useLiveQuery(() => db.factories.toArray(), []) ?? [];
  const unreadNotifs = useLiveQuery(
    () => db.notifications.filter((n) => !n.read).toArray(),
    []
  ) ?? [];

  const activeFactory = factories.find((f) => f.id === activeFactoryId);
  const activeRole = ROLES.find((r) => r.id === activeRoleId) || ROLES[0];
  const navMatch = findNavItemByPath(location.pathname);

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const markAllRead = async () => {
    const ids = unreadNotifs.map((n) => n.id);
    await Promise.all(ids.map((id) => db.notifications.update(id, { read: true })));
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-card px-3 sm:px-6 shrink-0">
      {/* Left: Mobile Menu + Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={() => setMobileSidebarOpen(true)}
          className="rounded-md p-2 text-muted-foreground hover:bg-secondary lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Logo className="h-7 w-7 lg:hidden" />

        <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
          <span className="truncate font-medium text-foreground/80">
            {navMatch.group?.title || 'Control Tower'}
          </span>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
          <span className="truncate font-semibold text-foreground">
            {navMatch.item?.label || 'Dashboard'}
          </span>
        </div>
      </div>

      {/* Center: Global Search Trigger */}
      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        className="hidden md:flex h-9 w-64 lg:w-80 items-center justify-between rounded-md border bg-background px-3 text-xs text-muted-foreground hover:border-primary/50 hover:text-foreground transition-colors"
      >
        <span className="flex items-center gap-2 truncate">
          <Search className="h-3.5 w-3.5 shrink-0" />
          Search orders, rolls, lots, machines...
        </span>
        <kbd className="rounded border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          Ctrl K
        </kbd>
      </button>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          aria-label="Global search"
          onClick={() => setCommandOpen(true)}
          className="rounded-md p-2 text-muted-foreground hover:bg-secondary md:hidden"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Active Factory Pill */}
        <div className="hidden xl:flex items-center gap-1.5 rounded-md border bg-secondary/40 px-2.5 py-1 text-[11px] font-medium text-foreground">
          <Building2 className="h-3.5 w-3.5 text-primary" />
          <span>{activeFactory ? `${activeFactory.unitType} (${activeFactory.city})` : 'All 5 Units'}</span>
        </div>

        {/* Active Shift Selector */}
        <div className="hidden md:flex items-center gap-1 rounded-md border bg-background px-2 py-1">
          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
          <select
            aria-label="Active shift"
            value={activeShift}
            onChange={(e) => setActiveShift(e.target.value as any)}
            className="bg-transparent text-xs font-medium outline-none"
          >
            <option value="Shift A">Shift A</option>
            <option value="Shift B">Shift B</option>
            <option value="Shift C">Shift C</option>
            <option value="General">General</option>
          </select>
        </div>

        {/* Current Date */}
        <span className="hidden xl:inline text-xs font-mono text-muted-foreground px-1">
          {formatDate(new Date().toISOString())}
        </span>

        {/* Quick Create Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setQuickOpen((v) => !v);
              setNotifOpen(false);
              setRoleOpen(false);
            }}
            className="inline-flex h-8 items-center gap-1 rounded-md bg-primary px-2.5 text-xs font-medium text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Quick Create</span>
          </button>
          {quickOpen && (
            <div className="absolute right-0 top-10 z-40 w-56 rounded-lg border bg-popover p-1.5 shadow-xl">
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Quick Actions
              </div>
              {QUICK_CREATE.map((q) => (
                <button
                  key={q.path}
                  type="button"
                  onClick={() => {
                    setQuickOpen(false);
                    navigate(q.path);
                  }}
                  className="flex w-full items-center rounded px-2 py-1.5 text-left text-xs hover:bg-secondary"
                >
                  {q.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => {
              setNotifOpen((v) => !v);
              setQuickOpen(false);
              setRoleOpen(false);
            }}
            className="relative rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Bell className="h-4 w-4" />
            {unreadNotifs.length > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C66D37] px-1 text-[9px] font-bold text-white">
                {unreadNotifs.length > 9 ? '9+' : unreadNotifs.length}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-10 z-40 w-80 max-w-[90vw] rounded-lg border bg-popover shadow-xl">
              <div className="flex items-center justify-between border-b px-3 py-2">
                <span className="text-xs font-semibold">Alerts ({unreadNotifs.length} unread)</span>
                {unreadNotifs.length > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y">
                {unreadNotifs.slice(0, 8).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={async () => {
                      await db.notifications.update(n.id, { read: true });
                      setNotifOpen(false);
                      navigate(n.linkPath);
                    }}
                    className="flex w-full flex-col gap-0.5 px-3 py-2 text-left hover:bg-secondary/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium truncate">{n.title}</span>
                      <span
                        className={cn(
                          'rounded px-1.5 py-0.5 text-[9px] font-semibold',
                          n.priority === 'Critical'
                            ? 'bg-rose-100 text-rose-700'
                            : n.priority === 'High'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-sky-100 text-sky-700'
                        )}
                      >
                        {n.priority}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-2">{n.message}</p>
                  </button>
                ))}
                {unreadNotifs.length === 0 && (
                  <div className="p-4 text-center text-xs text-muted-foreground">All caught up!</div>
                )}
              </div>
              <div className="border-t p-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/admin/notifications');
                  }}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Theme Switch */}
        <button
          type="button"
          aria-label="Toggle theme"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Role Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setRoleOpen((v) => !v);
              setQuickOpen(false);
              setNotifOpen(false);
            }}
            className="flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 text-xs hover:bg-secondary"
          >
            <UserCircle2 className="h-4 w-4 text-primary" />
            <span className="hidden sm:inline font-medium max-w-[110px] truncate">{activeRole.shortName}</span>
          </button>
          {roleOpen && (
            <div className="absolute right-0 top-10 z-40 w-64 rounded-lg border bg-popover p-1.5 shadow-xl">
              <div className="border-b px-2 py-1.5 mb-1">
                <div className="text-xs font-semibold">Demo Role Switcher</div>
                <div className="text-[10px] text-muted-foreground">
                  Simulated local permissions (demo only)
                </div>
              </div>
              <div className="max-h-72 overflow-y-auto space-y-0.5">
                {ROLES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setActiveRoleId(r.id as RoleId);
                      setRoleOpen(false);
                    }}
                    className={cn(
                      'flex w-full flex-col rounded px-2 py-1.5 text-left text-xs hover:bg-secondary',
                      r.id === activeRoleId && 'bg-primary/10 text-primary font-semibold'
                    )}
                  >
                    <span>{r.name}</span>
                    <span className="text-[10px] font-normal text-muted-foreground line-clamp-1">{r.description}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
