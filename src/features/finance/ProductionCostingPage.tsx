import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINR, formatINRCompact, formatQty } from '@/utils/format';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

export const ProductionCostingPage: React.FC = () => {
  const sheets = useLiveQuery(() => db.productionCostSheets.toArray(), []) ?? [];

  const totals = useMemo(() => {
    const std = sheets.reduce((s, c) => s + c.standardMaterialCostPaise, 0);
    const act = sheets.reduce((s, c) => s + c.actualMaterialCostPaise, 0);
    const total = sheets.reduce((s, c) => s + c.totalCostPaise, 0);
    const finalized = sheets.filter((c) => c.status === 'Finalized').length;
    return { std, act, variance: act - std, total, finalized };
  }, [sheets]);

  const chartData = useMemo(
    () =>
      sheets.slice(0, 10).map((s) => ({
        ref: s.productionOrderRef.slice(-4),
        Standard: Math.round(s.standardMaterialCostPaise / 100 / 1000),
        Actual: Math.round(s.actualMaterialCostPaise / 100 / 1000),
      })),
    [sheets]
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Production Costing"
        description="Lot-specific weighted acquisition cost sheets separating standard vs actual material consumption, direct labour, job work, overhead, and scrap credits."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Total Manufacturing Cost" value={formatINRCompact(totals.total)} subtitle={`${sheets.length} cost sheets`} accent="steel" />
        <KpiCard title="Actual Material Cost" value={formatINRCompact(totals.act)} subtitle={`Std: ${formatINRCompact(totals.std)}`} accent="info" />
        <KpiCard
          title="Material Cost Variance"
          value={formatINRCompact(totals.variance)}
          subtitle={totals.variance > 0 ? 'Unfavorable variance' : 'Favorable variance'}
          accent={totals.variance > 0 ? 'danger' : 'success'}
        />
        <KpiCard title="Finalized Sheets" value={`${totals.finalized} / ${sheets.length}`} subtitle="Accepted output based" accent="success" />
      </div>

      <div className="rounded-lg border bg-card p-4 shadow-sm">
        <h3 className="font-heading text-sm font-semibold mb-3">Standard vs Actual Material Cost (₹ Thousands)</h3>
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
              <XAxis dataKey="ref" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Standard" fill="#94A3B8" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Actual" fill="#245578" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-lg border bg-card shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b bg-secondary/50 text-[11px] uppercase text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5">Cost Sheet</th>
              <th className="px-3 py-2.5">Order / Product</th>
              <th className="px-3 py-2.5 text-right">Good Out</th>
              <th className="px-3 py-2.5 text-right">Material</th>
              <th className="px-3 py-2.5 text-right">Labour</th>
              <th className="px-3 py-2.5 text-right">Overhead</th>
              <th className="px-3 py-2.5 text-right">Total Cost</th>
              <th className="px-3 py-2.5 text-right">Cost / Unit</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {sheets.map((s) => (
              <tr key={s.id} className="hover:bg-secondary/30">
                <td className="px-3 py-2 font-mono font-medium">{s.refNo}</td>
                <td className="px-3 py-2">
                  <div className="font-medium truncate max-w-[200px]">{s.productName}</div>
                  <div className="font-mono text-[10px] text-muted-foreground">{s.productionOrderRef}</div>
                </td>
                <td className="px-3 py-2 text-right tabular-nums">{formatQty(s.acceptedGoodOutput, s.unit, 0)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatINR(s.actualMaterialCostPaise, 0)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatINR(s.labourCostPaise, 0)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatINR(s.overheadPaise, 0)}</td>
                <td className="px-3 py-2 text-right tabular-nums font-semibold">{formatINR(s.totalCostPaise, 0)}</td>
                <td className="px-3 py-2 text-right tabular-nums font-medium">{formatINR(s.costPerUnitPaise, 2)}</td>
                <td className="px-3 py-2"><StatusBadge status={s.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
