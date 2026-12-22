import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Activity,
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Cog,
  IndianRupee,
  Layers,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINRCompact, formatQty, formatPercent, todayISO } from '@/utils/format';

const CHART_COLORS = ['#245578', '#C66D37', '#218359', '#2878A7', '#B66A0B', '#647580'];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { activeFactoryId } = useAppStore();
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month'>('month');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');

  const prodOrdersAll = useLiveQuery(() => db.productionOrders.toArray(), []) ?? [];
  const machinesAll = useLiveQuery(() => db.machines.toArray(), []) ?? [];
  const entriesAll = useLiveQuery(() => db.productionEntries.toArray(), []) ?? [];
  const materialLotsAll = useLiveQuery(() => db.materialLots.toArray(), []) ?? [];
  const rollsAll = useLiveQuery(() => db.fabricRolls.toArray(), []) ?? [];
  const salesOrdersAll = useLiveQuery(() => db.salesOrders.toArray(), []) ?? [];
  const invoicesAll = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const paymentsAll = useLiveQuery(() => db.customerPayments.toArray(), []) ?? [];
  const inspectionsAll = useLiveQuery(() => db.qualityInspections.toArray(), []) ?? [];
  const costSheetsAll = useLiveQuery(() => db.productionCostSheets.toArray(), []) ?? [];

  const inScope = <T extends { factoryId: string; department?: string }>(items: T[]) =>
    items.filter((x) => {
      if (activeFactoryId !== 'ALL' && x.factoryId !== activeFactoryId) return false;
      if (deptFilter !== 'ALL' && x.department && x.department !== deptFilter) return false;
      return true;
    });

  const prodOrders = useMemo(() => inScope(prodOrdersAll), [prodOrdersAll, activeFactoryId, deptFilter]);
  const machines = useMemo(() => inScope(machinesAll), [machinesAll, activeFactoryId, deptFilter]);
  const entries = useMemo(() => inScope(entriesAll), [entriesAll, activeFactoryId, deptFilter]);
  const materialLots = useMemo(
    () => materialLotsAll.filter((x) => activeFactoryId === 'ALL' || x.factoryId === activeFactoryId),
    [materialLotsAll, activeFactoryId]
  );
  const rolls = useMemo(
    () => rollsAll.filter((x) => activeFactoryId === 'ALL' || x.factoryId === activeFactoryId),
    [rollsAll, activeFactoryId]
  );
  const salesOrders = useMemo(
    () => salesOrdersAll.filter((x) => activeFactoryId === 'ALL' || x.factoryId === activeFactoryId),
    [salesOrdersAll, activeFactoryId]
  );
  const invoices = useMemo(
    () => invoicesAll.filter((x) => activeFactoryId === 'ALL' || x.factoryId === activeFactoryId),
    [invoicesAll, activeFactoryId]
  );
  const payments = useMemo(
    () => paymentsAll.filter((x) => activeFactoryId === 'ALL' || x.factoryId === activeFactoryId),
    [paymentsAll, activeFactoryId]
  );
  const inspections = useMemo(
    () => inspectionsAll.filter((x) => activeFactoryId === 'ALL' || x.factoryId === activeFactoryId),
    [inspectionsAll, activeFactoryId]
  );
  const costSheets = useMemo(
    () => costSheetsAll.filter((x) => activeFactoryId === 'ALL' || x.factoryId === activeFactoryId),
    [costSheetsAll, activeFactoryId]
  );

  // Separate output units cleanly (never mix kg & m!)
  const metrics = useMemo(() => {
    const today = todayISO();
    const activePOs = prodOrders.filter((p) => ['In Progress', 'Released', 'Scheduled', 'Partially Completed'].includes(p.status));
    const delayedPOs = prodOrders.filter(
      (p) => !['Completed', 'Closed', 'Cancelled'].includes(p.status) && p.targetDate < today
    );

    const outputKg = entries.filter((e) => e.unit === 'kg').reduce((s, e) => s + e.goodOutputQty, 0);
    const outputM = entries.filter((e) => e.unit === 'm').reduce((s, e) => s + e.goodOutputQty, 0);
    const plannedKg = entries.filter((e) => e.unit === 'kg').reduce((s, e) => s + e.plannedQty, 0);
    const plannedM = entries.filter((e) => e.unit === 'm').reduce((s, e) => s + e.plannedQty, 0);

    const wipM = prodOrders.filter((p) => p.unit === 'm').reduce((s, p) => s + p.wipQty, 0);
    const wipKg = prodOrders.filter((p) => p.unit === 'kg').reduce((s, p) => s + p.wipQty, 0);

    const runningMachines = machines.filter((m) => m.operationalStatus === 'Running').length;
    const utilization = machines.length > 0 ? (runningMachines / machines.length) * 100 : 0;

    const passedQC = inspections.filter((q) => q.result === 'Passed' || q.result === 'Conditionally Accepted').length;
    const qcRate = inspections.length > 0 ? (passedQC / inspections.length) * 100 : 0;

    const lowStockLots = materialLots.filter((l) => l.status === 'Low Stock' || l.availableQty < 300).length;
    const rawStockValuePaise = materialLots.reduce((s, l) => s + Math.round(l.physicalQty * l.unitCostPaise), 0);
    const yarnKg = materialLots.filter((l) => l.category === 'Yarn').reduce((s, l) => s + l.availableQty, 0);
    const heldStockCount = materialLots.filter((l) => l.qualityStatus === 'Quality Hold').length + rolls.filter((r) => r.qualityStatus === 'On Hold').length;
    const finishedRolls = rolls.filter((r) => r.stockStatus === 'Available' || r.stockStatus === 'Reserved' || r.stockStatus === 'Packed').length;

    const confirmedSOValue = salesOrders.reduce((s, o) => s + o.orderValuePaise, 0);
    const invoicedValue = invoices.reduce((s, i) => s + i.grandTotalPaise, 0);
    const collectedValue = payments.reduce((s, p) => s + p.amountPaise, 0);
    const outstandingValue = invoices.reduce((s, i) => s + Math.max(0, i.grandTotalPaise - i.paidAmountPaise), 0);
    const mfgCostValue = costSheets.reduce((s, c) => s + c.totalCostPaise, 0);

    return {
      activePOs: activePOs.length,
      delayedPOs: delayedPOs.length,
      outputKg,
      outputM,
      plannedKg,
      plannedM,
      wipM,
      wipKg,
      runningMachines,
      totalMachines: machines.length,
      utilization,
      qcRate,
      lowStockLots,
      rawStockValuePaise,
      yarnKg,
      heldStockCount,
      finishedRolls,
      confirmedSOValue,
      invoicedValue,
      collectedValue,
      outstandingValue,
      mfgCostValue,
    };
  }, [prodOrders, machines, entries, materialLots, rolls, salesOrders, invoices, payments, inspections, costSheets]);

  // Chart data
  const deptOutputChart = useMemo(() => {
    const map: Record<string, { dept: string; planned: number; actual: number; unit: string }> = {};
    entries.forEach((e) => {
      const key = e.department;
      if (!map[key]) map[key] = { dept: key, planned: 0, actual: 0, unit: e.unit };
      map[key].planned += e.plannedQty;
      map[key].actual += e.goodOutputQty;
    });
    return Object.values(map);
  }, [entries]);

  const machineStatusChart = useMemo(() => {
    const map: Record<string, number> = {};
    machines.forEach((m) => {
      map[m.operationalStatus] = (map[m.operationalStatus] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [machines]);

  const qualityChart = useMemo(() => {
    const map: Record<string, number> = {};
    inspections.forEach((q) => {
      map[q.result] = (map[q.result] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [inspections]);

  const inventoryByCatChart = useMemo(() => {
    const map: Record<string, number> = {};
    materialLots.forEach((l) => {
      const lakhs = (l.physicalQty * l.unitCostPaise) / 100 / 100000;
      map[l.category] = (map[l.category] || 0) + lakhs;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }));
  }, [materialLots]);

  const dailyTrendChart = useMemo(() => {
    const map: Record<string, { date: string; goodM: number; goodKg: number; waste: number }> = {};
    entries.slice(0, 120).forEach((e) => {
      const d = e.productionDate.slice(5);
      if (!map[d]) map[d] = { date: d, goodM: 0, goodKg: 0, waste: 0 };
      if (e.unit === 'm') map[d].goodM += e.goodOutputQty;
      else map[d].goodKg += e.goodOutputQty;
      map[d].waste += e.wasteQty;
    });
    return Object.values(map).sort((a, b) => a.date.localeCompare(b.date)).slice(-12);
  }, [entries]);

  const shortageLots = useMemo(
    () => materialLots.filter((l) => l.status === 'Low Stock' || l.availableQty < 450).slice(0, 8),
    [materialLots]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manufacturing Performance Overview"
        description="Monitor production, material availability, factory efficiency and order fulfillment."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Date range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
              className="h-9 rounded-md border bg-card px-2.5 text-xs font-medium"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
            <select
              aria-label="Department filter"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="h-9 rounded-md border bg-card px-2.5 text-xs font-medium"
            >
              <option value="ALL">All Departments</option>
              <option value="Spinning">Spinning</option>
              <option value="Weaving">Weaving</option>
              <option value="Knitting">Knitting</option>
              <option value="Dyeing & Processing">Dyeing & Processing</option>
              <option value="Finishing">Finishing</option>
            </select>
          </div>
        }
      />

      {/* Primary Production KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Active Production Orders"
          value={metrics.activePOs}
          subtitle={`${prodOrders.length} total orders in scope`}
          icon={<ClipboardList className="h-4 w-4" />}
          accent="steel"
          onClick={() => navigate('/production/orders')}
        />
        <KpiCard
          title="Output (Fabric — Metres)"
          value={formatQty(metrics.outputM, 'm', 0)}
          subtitle={`vs ${formatQty(metrics.plannedM, 'm', 0)} planned`}
          icon={<Layers className="h-4 w-4" />}
          accent="info"
          onClick={() => navigate('/manufacturing/daily-production')}
        />
        <KpiCard
          title="Output (Yarn & Knit — kg)"
          value={formatQty(metrics.outputKg, 'kg', 0)}
          subtitle={`vs ${formatQty(metrics.plannedKg, 'kg', 0)} planned`}
          icon={<Boxes className="h-4 w-4" />}
          accent="success"
          onClick={() => navigate('/manufacturing/spinning')}
        />
        <KpiCard
          title="Machine Utilization"
          value={formatPercent(metrics.utilization)}
          subtitle={`${metrics.runningMachines} of ${metrics.totalMachines} running`}
          icon={<Cog className="h-4 w-4" />}
          accent="copper"
          onClick={() => navigate('/production-floor')}
        />
        <KpiCard
          title="Work-in-Progress (m / kg)"
          value={`${formatQty(metrics.wipM, 'm', 0)}`}
          subtitle={`Plus ${formatQty(metrics.wipKg, 'kg', 0)} in yarn/knit WIP`}
          icon={<Activity className="h-4 w-4" />}
          accent="info"
          onClick={() => navigate('/manufacturing/wip')}
        />
        <KpiCard
          title="Delayed Orders"
          value={metrics.delayedPOs}
          subtitle="Past target completion date"
          icon={<AlertTriangle className="h-4 w-4" />}
          accent={metrics.delayedPOs > 0 ? 'danger' : 'success'}
          onClick={() => navigate('/production/orders')}
        />
        <KpiCard
          title="Quality Acceptance Rate"
          value={formatPercent(metrics.qcRate)}
          subtitle={`${inspections.length} recorded inspections`}
          icon={<ShieldCheck className="h-4 w-4" />}
          accent="success"
          onClick={() => navigate('/quality/fabric-inspection')}
        />
        <KpiCard
          title="Material Shortages / Holds"
          value={metrics.lowStockLots}
          subtitle={`${metrics.heldStockCount} items currently on QC hold`}
          icon={<AlertTriangle className="h-4 w-4" />}
          accent="warning"
          onClick={() => navigate('/planning/mrp')}
        />
      </div>

      {/* Inventory & Financial Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <div className="rounded-lg border bg-card p-3">
          <div className="text-[11px] font-medium text-muted-foreground">Raw Stock Value</div>
          <div className="mt-1 font-heading text-lg font-semibold tabular-nums">
            {formatINRCompact(metrics.rawStockValuePaise)}
          </div>
        </div>
        <div className="rounded-lg border bg-card p-3">
          <div className="text-[11px] font-medium text-muted-foreground">Available Yarn</div>
          <div className="mt-1 font-heading text-lg font-semibold tabular-nums">
            {formatQty(metrics.yarnKg, 'kg', 0)}
          </div>
        </div>
        <div className="rounded-lg border bg-card p-3">
          <div className="text-[11px] font-medium text-muted-foreground">Active Fabric Rolls</div>
          <div className="mt-1 font-heading text-lg font-semibold tabular-nums">{metrics.finishedRolls}</div>
        </div>
        <div className="rounded-lg border bg-card p-3">
          <div className="text-[11px] font-medium text-muted-foreground">Confirmed SO Value</div>
          <div className="mt-1 font-heading text-lg font-semibold tabular-nums">
            {formatINRCompact(metrics.confirmedSOValue)}
          </div>
        </div>
        <div className="rounded-lg border bg-card p-3">
          <div className="text-[11px] font-medium text-muted-foreground">Invoiced / Collected</div>
          <div className="mt-1 font-heading text-sm font-semibold tabular-nums">
            {formatINRCompact(metrics.invoicedValue)} /{' '}
            <span className="text-emerald-700 dark:text-emerald-400">
              {formatINRCompact(metrics.collectedValue)}
            </span>
          </div>
        </div>
        <div className="rounded-lg border bg-card p-3">
          <div className="text-[11px] font-medium text-muted-foreground">Receivables Due</div>
          <div className="mt-1 font-heading text-lg font-semibold tabular-nums text-[#C66D37] dark:text-[#F2A66F]">
            {formatINRCompact(metrics.outstandingValue)}
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-heading text-sm font-semibold">Planned vs Actual Output by Department</h3>
            <span className="text-[11px] text-muted-foreground">Grouped by unit</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptOutputChart}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                <XAxis dataKey="dept" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="planned" name="Planned" fill="#94A3B8" radius={[3, 3, 0, 0]} />
                <Bar dataKey="actual" name="Actual Good" fill="#245578" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-heading text-sm font-semibold">Daily Production Trend</h3>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyTrendChart}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="goodM" name="Fabric (m)" stroke="#245578" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="goodKg" name="Yarn/Knit (kg)" stroke="#C66D37" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-lg border bg-card p-4 shadow-sm">
          <h3 className="mb-3 font-heading text-sm font-semibold">Machine Status Distribution</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={machineStatusChart} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={42} outerRadius={72} paddingAngle={2}>
                  {machineStatusChart.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4 shadow-sm">
          <h3 className="mb-3 font-heading text-sm font-semibold">Quality Inspection Results</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={qualityChart} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={42} outerRadius={72} paddingAngle={2}>
                  {qualityChart.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[(i + 2) % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4 shadow-sm">
          <h3 className="mb-3 font-heading text-sm font-semibold">Inventory Value by Category (₹ Lakhs)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryByCatChart} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="value" name="₹ Lakhs" fill="#C66D37" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Operational Tables: Production Order Progress & Material Shortages */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-lg border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h3 className="font-heading text-sm font-semibold">Active Production Order Progress</h3>
            <button
              type="button"
              onClick={() => navigate('/production/orders')}
              className="text-xs font-medium text-primary hover:underline"
            >
              View all orders
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-secondary/40 text-[11px] uppercase text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">Order Ref</th>
                  <th className="px-3 py-2">Product</th>
                  <th className="px-3 py-2">Planned</th>
                  <th className="px-3 py-2">Good Out</th>
                  <th className="px-3 py-2">Operation</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {prodOrders.slice(0, 8).map((po) => {
                  const pct = po.plannedQty > 0 ? Math.min(100, Math.round((po.goodQty / po.plannedQty) * 100)) : 0;
                  return (
                    <tr
                      key={po.id}
                      onClick={() => navigate(`/production/orders/${po.id}`)}
                      className="cursor-pointer hover:bg-secondary/35"
                    >
                      <td className="px-3 py-2.5 font-mono font-medium">{po.refNo}</td>
                      <td className="px-3 py-2.5 max-w-[180px] truncate">{po.productName}</td>
                      <td className="px-3 py-2.5 tabular-nums">{formatQty(po.plannedQty, po.unit, 0)}</td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-14 rounded-full bg-secondary overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="tabular-nums text-[11px]">{pct}%</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground">{po.currentOperation}</td>
                      <td className="px-3 py-2.5"><StatusBadge status={po.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-lg border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h3 className="font-heading text-sm font-semibold">Material Shortage & Low Stock</h3>
            <button
              type="button"
              onClick={() => navigate('/planning/mrp')}
              className="text-xs font-medium text-primary hover:underline"
            >
              Open MRP
            </button>
          </div>
          <div className="divide-y">
            {shortageLots.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center text-xs text-muted-foreground">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 mb-2" />
                All material requirements are currently covered.
              </div>
            ) : (
              shortageLots.map((lot) => (
                <div key={lot.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium">{lot.productName}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">{lot.refNo} · {lot.warehouseName}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-400">
                      {formatQty(lot.availableQty, lot.unit, 0)}
                    </div>
                    <div className="text-[10px] text-muted-foreground">available</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
