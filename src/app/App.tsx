import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { seedDatabaseIfEmpty } from '@/database/seed';
import { useAppStore } from '@/stores/appStore';
import { BRAND } from '@/config/brand';
import { Logo } from '@/components/ui/Logo';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { ProductionFloorPage } from '@/features/production-floor/ProductionFloorPage';
import { CalendarPage } from '@/features/overview/CalendarPage';
import { WorkspacePage } from '@/features/overview/WorkspacePage';
import { MrpPage } from '@/features/planning/MrpPage';
import { ProductionSchedulePage } from '@/features/planning/ProductionSchedulePage';
import { CapacityPlanningPage } from '@/features/planning/CapacityPlanningPage';
import { ProductionOrderDetailPage } from '@/features/planning/ProductionOrderDetailPage';
import { FabricRollDetailPage } from '@/features/inventory/FabricRollDetailPage';
import { TraceabilityPage } from '@/features/inventory/TraceabilityPage';
import { ShadeLotsPage } from '@/features/quality/ShadeLotsPage';
import { ProductionCostingPage } from '@/features/finance/ProductionCostingPage';
import { OrderProfitabilityPage } from '@/features/finance/OrderProfitabilityPage';
import { ReportsCenterPage } from '@/features/reports/ReportsCenterPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { AboutPage } from '@/features/admin/AboutPage';
import { NotificationsPage } from '@/features/admin/NotificationsPage';
import {
  CustomersPage,
  EnquiriesPage,
  QuotationsPage,
  SpecificationsPage,
  ProductsPage,
  SamplesPage,
  SalesOrdersPage,
  DeliverySchedulePage,
  ProductionOrdersPage,
  BomPage,
  RoutingPage,
  WorkOrdersPage,
  JobCardsPage,
  SpinningPage,
  WeavingPage,
  KnittingPage,
  ProcessingPage,
  FinishingPage,
  DailyProductionPage,
  ShiftProductionPage,
  WipPage,
  ReworkPage,
  WastePage,
} from './moduleViewsA';
import {
  RawMaterialsPage,
  YarnInventoryPage,
  ProcessingMaterialsPage,
  FabricRollsPage,
  GreigeFabricPage,
  FinishedFabricPage,
  ReservationsPage,
  MaterialIssuesPage,
  MaterialReturnsPage,
  StockTransfersPage,
  StockAdjustmentsPage,
  StockCountsPage,
  SuppliersPage,
  RequisitionsPage,
  SupplierQuotesPage,
  PurchaseOrdersPage,
  GrnPage,
  SupplierReturnsPage,
  JobWorkPage,
  IncomingQualityPage,
  InProcessQualityPage,
  FabricInspectionPage,
  QualityHoldsPage,
  CustomerComplaintsPage,
  MachinesPage,
  MachineAllocationPage,
  MachineDowntimePage,
  MaintenancePage,
  EmployeesPage,
  AttendancePage,
  PieceRatesPage,
  StaffPaymentsPage,
  PackingPage,
  DispatchPage,
  SalesReturnsPage,
  InvoicesPage,
  CustomerPaymentsPage,
  SupplierBillsPage,
  SupplierPaymentsPage,
  ExpensesPage,
  DocumentsPage,
  ActivityHistoryPage,
} from './moduleViewsB';

export const App: React.FC = () => {
  const { theme } = useAppStore();
  const [ready, setReady] = useState(false);

  // Sync light/dark theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    const isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.classList.toggle('dark', isDark);
  }, [theme]);

  // Initialize IndexedDB demo dataset once
  useEffect(() => {
    let active = true;
    seedDatabaseIfEmpty()
      .catch((err) => console.error('Seed error:', err))
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#182A38] text-white p-6 text-center">
        <Logo className="h-16 w-16 rounded-lg bg-white p-1.5 shadow-lg" />
        <h1 className="mt-4 font-heading text-xl font-bold tracking-tight">{BRAND.fullName}</h1>
        <p className="mt-1 text-xs text-sky-200/80">{BRAND.tagline}</p>
        <div className="mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-white/15">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-[#C66D37]" />
        </div>
        <p className="mt-3 text-[11px] text-slate-300">Initializing local manufacturing database...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors closeButton />
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Overview */}
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/production-floor" element={<ProductionFloorPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/workspace" element={<WorkspacePage />} />

          {/* Sales & Product Management */}
          <Route path="/sales/customers" element={<CustomersPage />} />
          <Route path="/sales/enquiries" element={<EnquiriesPage />} />
          <Route path="/sales/quotations" element={<QuotationsPage />} />
          <Route path="/sales/specifications" element={<SpecificationsPage />} />
          <Route path="/sales/products" element={<ProductsPage />} />
          <Route path="/sales/samples" element={<SamplesPage />} />
          <Route path="/sales/orders" element={<SalesOrdersPage />} />
          <Route path="/sales/delivery-schedule" element={<DeliverySchedulePage />} />

          {/* Production Planning */}
          <Route path="/production/orders" element={<ProductionOrdersPage />} />
          <Route path="/production/orders/:id" element={<ProductionOrderDetailPage />} />
          <Route path="/planning/bom" element={<BomPage />} />
          <Route path="/planning/routing" element={<RoutingPage />} />
          <Route path="/planning/mrp" element={<MrpPage />} />
          <Route path="/planning/capacity" element={<CapacityPlanningPage />} />
          <Route path="/planning/schedule" element={<ProductionSchedulePage />} />
          <Route path="/planning/work-orders" element={<WorkOrdersPage />} />
          <Route path="/planning/job-cards" element={<JobCardsPage />} />

          {/* Manufacturing */}
          <Route path="/manufacturing/spinning" element={<SpinningPage />} />
          <Route path="/manufacturing/weaving" element={<WeavingPage />} />
          <Route path="/manufacturing/knitting" element={<KnittingPage />} />
          <Route path="/manufacturing/processing" element={<ProcessingPage />} />
          <Route path="/manufacturing/finishing" element={<FinishingPage />} />
          <Route path="/manufacturing/daily-production" element={<DailyProductionPage />} />
          <Route path="/manufacturing/shift-production" element={<ShiftProductionPage />} />
          <Route path="/manufacturing/wip" element={<WipPage />} />
          <Route path="/manufacturing/rework" element={<ReworkPage />} />
          <Route path="/manufacturing/waste" element={<WastePage />} />

          {/* Inventory & Warehouses */}
          <Route path="/inventory/raw-materials" element={<RawMaterialsPage />} />
          <Route path="/inventory/yarn" element={<YarnInventoryPage />} />
          <Route path="/inventory/processing-materials" element={<ProcessingMaterialsPage />} />
          <Route path="/inventory/greige-fabric" element={<GreigeFabricPage />} />
          <Route path="/inventory/finished-fabric" element={<FinishedFabricPage />} />
          <Route path="/inventory/fabric-rolls" element={<FabricRollsPage />} />
          <Route path="/inventory/fabric-rolls/:id" element={<FabricRollDetailPage />} />
          <Route path="/inventory/traceability" element={<TraceabilityPage />} />
          <Route path="/inventory/reservations" element={<ReservationsPage />} />
          <Route path="/inventory/issues" element={<MaterialIssuesPage />} />
          <Route path="/inventory/returns" element={<MaterialReturnsPage />} />
          <Route path="/inventory/transfers" element={<StockTransfersPage />} />
          <Route path="/inventory/adjustments" element={<StockAdjustmentsPage />} />
          <Route path="/inventory/stock-counts" element={<StockCountsPage />} />

          {/* Procurement */}
          <Route path="/procurement/suppliers" element={<SuppliersPage />} />
          <Route path="/procurement/requisitions" element={<RequisitionsPage />} />
          <Route path="/procurement/supplier-quotes" element={<SupplierQuotesPage />} />
          <Route path="/procurement/purchase-orders" element={<PurchaseOrdersPage />} />
          <Route path="/procurement/grn" element={<GrnPage />} />
          <Route path="/procurement/returns" element={<SupplierReturnsPage />} />
          <Route path="/procurement/job-work" element={<JobWorkPage />} />

          {/* Quality Management */}
          <Route path="/quality/incoming" element={<IncomingQualityPage />} />
          <Route path="/quality/in-process" element={<InProcessQualityPage />} />
          <Route path="/quality/fabric-inspection" element={<FabricInspectionPage />} />
          <Route path="/quality/inspections" element={<FabricInspectionPage />} />
          <Route path="/quality/shade-lots" element={<ShadeLotsPage />} />
          <Route path="/quality/holds" element={<QualityHoldsPage />} />
          <Route path="/quality/rejections" element={<ReworkPage />} />
          <Route path="/quality/complaints" element={<CustomerComplaintsPage />} />

          {/* Machinery & Workforce */}
          <Route path="/machines" element={<MachinesPage />} />
          <Route path="/machines/allocation" element={<MachineAllocationPage />} />
          <Route path="/machines/downtime" element={<MachineDowntimePage />} />
          <Route path="/machines/maintenance" element={<MaintenancePage />} />
          <Route path="/workforce/employees" element={<EmployeesPage />} />
          <Route path="/workforce/shifts" element={<AttendancePage />} />
          <Route path="/workforce/attendance" element={<AttendancePage />} />
          <Route path="/workforce/productivity" element={<PieceRatesPage />} />
          <Route path="/workforce/piece-rates" element={<PieceRatesPage />} />
          <Route path="/workforce/payments" element={<StaffPaymentsPage />} />

          {/* Finished Goods & Logistics */}
          <Route path="/logistics/finished-goods" element={<FinishedFabricPage />} />
          <Route path="/logistics/packing" element={<PackingPage />} />
          <Route path="/logistics/allocation" element={<SalesOrdersPage />} />
          <Route path="/dispatch" element={<DispatchPage />} />
          <Route path="/logistics/challans" element={<DispatchPage />} />
          <Route path="/logistics/sales-returns" element={<SalesReturnsPage />} />

          {/* Billing & Finance */}
          <Route path="/finance/invoices" element={<InvoicesPage />} />
          <Route path="/finance/customer-payments" element={<CustomerPaymentsPage />} />
          <Route path="/finance/supplier-bills" element={<SupplierBillsPage />} />
          <Route path="/finance/supplier-payments" element={<SupplierPaymentsPage />} />
          <Route path="/finance/expenses" element={<ExpensesPage />} />
          <Route path="/finance/costing" element={<ProductionCostingPage />} />
          <Route path="/finance/profitability" element={<OrderProfitabilityPage />} />
          <Route path="/finance/overview" element={<OrderProfitabilityPage />} />

          {/* Intelligence */}
          <Route path="/reports" element={<ReportsCenterPage />} />

          {/* Administration */}
          <Route path="/admin/documents" element={<DocumentsPage />} />
          <Route path="/admin/notifications" element={<NotificationsPage />} />
          <Route path="/admin/activity" element={<ActivityHistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/about" element={<AboutPage />} />

          {/* Catch-all fallback to dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
