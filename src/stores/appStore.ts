import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RoleId } from '@/config/roles';

export type ThemeMode = 'light' | 'dark' | 'system';

interface AppState {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  activeFactoryId: string; // 'ALL' or factory id
  activeRoleId: RoleId;
  activeShift: 'Shift A' | 'Shift B' | 'Shift C' | 'General';
  commandOpen: boolean;
  tableDensity: 'compact' | 'comfortable';
  setTheme: (theme: ThemeMode) => void;
  toggleSidebar: () => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setActiveFactoryId: (id: string) => void;
  setActiveRoleId: (role: RoleId) => void;
  setActiveShift: (shift: 'Shift A' | 'Shift B' | 'Shift C' | 'General') => void;
  setCommandOpen: (open: boolean) => void;
  setTableDensity: (density: 'compact' | 'comfortable') => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'light',
      sidebarCollapsed: false,
      mobileSidebarOpen: false,
      activeFactoryId: 'ALL',
      activeRoleId: 'super_admin',
      activeShift: 'Shift A',
      commandOpen: false,
      tableDensity: 'compact',
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
      setActiveFactoryId: (id) => set({ activeFactoryId: id }),
      setActiveRoleId: (role) => set({ activeRoleId: role }),
      setActiveShift: (shift) => set({ activeShift: shift }),
      setCommandOpen: (open) => set({ commandOpen: open }),
      setTableDensity: (density) => set({ tableDensity: density }),
    }),
    {
      name: 'leo-textile-erp-prefs',
      partialize: (s) => ({
        theme: s.theme,
        sidebarCollapsed: s.sidebarCollapsed,
        activeFactoryId: s.activeFactoryId,
        activeRoleId: s.activeRoleId,
        activeShift: s.activeShift,
        tableDensity: s.tableDensity,
      }),
    }
  )
);
