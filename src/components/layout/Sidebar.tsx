import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen, Settings, X } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { NAV_GROUPS } from '@/config/navigation';
import { canAccessModule } from '@/config/roles';
import { BRAND } from '@/config/brand';
import { useAppStore } from '@/stores/appStore';
import { Logo } from '@/components/ui/Logo';
import { DynamicIcon } from './DynamicIcon';
import { cn } from '@/lib/utils';

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const {
    sidebarCollapsed,
    toggleSidebar,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    activeFactoryId,
    setActiveFactoryId,
    activeRoleId,
  } = useAppStore();

  const factories = useLiveQuery(() => db.factories.toArray(), []) ?? [];
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    overview: true,
    sales: true,
    planning: true,
    manufacturing: true,
    inventory: false,
    procurement: false,
    quality: false,
    machinery: false,
    logistics: false,
    finance: false,
    intelligence: false,
    admin: false,
  });

  const toggleGroup = (id: string) =>
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));

  const visibleGroups = NAV_GROUPS.filter((g) => canAccessModule(activeRoleId, g.moduleKey) || g.id === 'admin');

  const renderContent = (isMobile = false) => {
    const collapsed = !isMobile && sidebarCollapsed;
    return (
      <div className="flex h-full flex-col bg-[#182A38] dark:bg-[#152531] text-slate-200 select-none">
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-3 shrink-0">
          <div className={cn('flex items-center gap-2.5 min-w-0', collapsed && 'justify-center w-full')}>
            <Logo className="h-9 w-9 rounded bg-white/95 p-0.5" />
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-heading text-sm font-bold tracking-tight text-white truncate">
                  {BRAND.shortName}
                </div>
                <div className="text-[10px] text-sky-200/75 truncate">Control Tower</div>
              </div>
            )}
          </div>
          {isMobile ? (
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileSidebarOpen(false)}
              className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !collapsed && (
              <button
                type="button"
                aria-label="Collapse sidebar"
                onClick={toggleSidebar}
                className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Factory Selector */}
        {!collapsed && (
          <div className="border-b border-white/10 px-3 py-2.5 shrink-0">
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Production Unit
            </label>
            <select
              aria-label="Select production unit"
              value={activeFactoryId}
              onChange={(e) => setActiveFactoryId(e.target.value)}
              className="h-8 w-full rounded border border-white/15 bg-[#203447] px-2 text-xs text-slate-100 outline-none focus:border-sky-400"
            >
              <option value="ALL">All 5 Production Units</option>
              {factories.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.unitType} – {f.city}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
          {collapsed && (
            <button
              type="button"
              aria-label="Expand sidebar"
              onClick={toggleSidebar}
              className="mb-2 flex w-full items-center justify-center rounded-md p-2 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}
          {visibleGroups.map((group) => {
            const isOpen = openGroups[group.id] || group.items.some((i) => location.pathname === i.path.split('?')[0]);
            const visibleItems = group.items.filter((i) => canAccessModule(activeRoleId, i.moduleKey));
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.id} className="mb-1">
                {!collapsed && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="flex w-full items-center justify-between rounded px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 hover:bg-white/5 hover:text-slate-200"
                  >
                    <span className="truncate">{group.title}</span>
                    {isOpen ? <ChevronDown className="h-3 w-3 shrink-0" /> : <ChevronRight className="h-3 w-3 shrink-0" />}
                  </button>
                )}
                {(collapsed || isOpen) && (
                  <div className={cn('space-y-0.5', !collapsed && 'mt-0.5')}>
                    {visibleItems.map((item) => {
                      const isActive =
                        location.pathname + location.search === item.path ||
                        (item.path.indexOf('?') === -1 &&
                          (location.pathname === item.path ||
                            (item.path !== '/' && location.pathname.startsWith(item.path + '/'))));
                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          title={collapsed ? item.label : undefined}
                          onClick={() => isMobile && setMobileSidebarOpen(false)}
                          className={cn(
                            'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[12.5px] font-medium transition-colors',
                            collapsed && 'justify-center px-0 py-2',
                            isActive
                              ? 'bg-[#29475B] text-[#E6F1FA]'
                              : 'text-slate-300 hover:bg-white/5 hover:text-white'
                          )}
                        >
                          <DynamicIcon name={item.icon} className="h-4 w-4 shrink-0 opacity-90" />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Footer Attribution */}
        <div className="border-t border-white/10 p-3 shrink-0">
          {!collapsed && (
            <NavLink
              to="/settings"
              onClick={() => isMobile && setMobileSidebarOpen(false)}
              className="mb-2 flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-slate-300 hover:bg-white/5 hover:text-white"
            >
              <Settings className="h-3.5 w-3.5" />
              Settings
            </NavLink>
          )}
          <div className={cn('text-[11px] text-slate-400', collapsed && 'text-center')}>
            {collapsed ? (
              <a
                href={BRAND.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-300 hover:underline font-medium"
                title={`Powered by ${BRAND.developer}`}
              >
                LO
              </a>
            ) : (
              <span>
                Powered by{' '}
                <a
                  href={BRAND.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-sky-300 hover:text-sky-200 hover:underline"
                >
                  {BRAND.developer}
                </a>
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 h-screen sticky top-0 transition-all duration-200 border-r border-[#203447]',
          sidebarCollapsed ? 'w-[72px]' : 'w-[270px]'
        )}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/55" onClick={() => setMobileSidebarOpen(false)} />
          <aside className="relative z-10 h-full w-[270px] max-w-[85vw] shadow-2xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
