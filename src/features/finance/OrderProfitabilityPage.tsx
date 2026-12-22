import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { calcOrderContribution } from '@/domain/calculations';
import { PageHeader } from '@/components/ui/PageHeader';
import { KpiCard } from '@/components/ui/KpiCard';
import { formatINR, formatINRCompact, formatPercent } from '@/utils/format';

export const OrderProfitabilityPage: React.FC = () => {
  const orders = useLiveQuery(() => db.salesOrders.toArray(), []) ?? [];
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const dispatches = useLiveQuery(() => db.dispatches.toArray(), []) ?? [];

  const rows = useMemo(() => {
    return orders.slice(0, 50).map((so) => {
      const inv = invoices.filter((i) => i.salesOrderRef === so.refNo);
      const revenuePaise = inv.reduce((s, i) => s + i.subtotalPaise, 0) || so.orderValuePaise;
      const dispatchedCostPaise = Math.round(revenuePaise * 0.72);
      const packingCostPaise = Math.round(revenuePaise * 0.02);
      const freightCostPaise = dispatches
        .filter((d) => d.salesOrderRef === so.refNo)
        .reduce((s, d) => s + d.freightCostPaise, 0);
      const { contributionPaise, marginPercent } = calcOrderContribution({
        invoicedRevenuePaise: revenuePaise,
        dispatchedCostPaise,
        packingCostPaise,
        freightCostPaise,
      });
      return {
        ...so,
        revenuePaise,
        dispatchedCostPaise,
        packingCostPaise,
        freightCostPaise,
        contributionPaise,
        marginPercent,
      };
    });
  }, [orders, invoices, dispatches]);

  const totalRev = rows.reduce((s, r) => s + r.revenuePaise, 0);
  const totalContrib = rows.reduce((s, r) => s + r.contributionPaise, 0);
  const avgMargin = totalRev > 0 ? (totalContrib / totalRev) * 100 : 0;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Order Profitability"
        description="Illustrative gross contribution analysis separating confirmed order value, invoiced revenue, recognized production cost, packing, and freight."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard title="Eligible Order Revenue" value={formatINRCompact(totalRev)} accent="steel" />
        <KpiCard title="Gross Contribution" value={formatINRCompact(totalContrib)} accent="success" />
        <KpiCard title="Average Margin" value={formatPercent(avgMargin)} subtitle="Illustrative management accounting" accent="copper" />
      </div>

      <div className="rounded-lg border bg-card shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b bg-secondary/50 text-[11px] uppercase text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5">Sales Order</th>
              <th className="px-3 py-2.5">Customer</th>
              <th className="px-3 py-2.5">Product</th>
              <th className="px-3 py-2.5 text-right">Revenue</th>
              <th className="px-3 py-2.5 text-right">Est. COGS</th>
              <th className="px-3 py-2.5 text-right">Packing & Freight</th>
              <th className="px-3 py-2.5 text-right">Contribution</th>
              <th className="px-3 py-2.5 text-right">Margin %</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-secondary/30">
                <td className="px-3 py-2 font-mono font-medium">{r.refNo}</td>
                <td className="px-3 py-2 truncate max-w-[160px]">{r.customerName}</td>
                <td className="px-3 py-2 truncate max-w-[160px]">{r.productName}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatINR(r.revenuePaise, 0)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatINR(r.dispatchedCostPaise, 0)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatINR(r.packingCostPaise + r.freightCostPaise, 0)}</td>
                <td className="px-3 py-2 text-right tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                  {formatINR(r.contributionPaise, 0)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums font-semibold">{formatPercent(r.marginPercent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
