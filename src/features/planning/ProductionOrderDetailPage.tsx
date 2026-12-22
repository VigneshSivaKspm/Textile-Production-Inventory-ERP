import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Printer } from 'lucide-react';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { KpiCard } from '@/components/ui/KpiCard';
import { formatDate, formatQty } from '@/utils/format';

export const ProductionOrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const po = useLiveQuery(() => (id ? db.productionOrders.get(id) : undefined), [id]);
  const bom = useLiveQuery(() => (po ? db.bomVersions.get(po.bomId) : undefined), [po?.bomId]);
  const route = useLiveQuery(() => (po ? db.processRoutes.get(po.routeId) : undefined), [po?.routeId]);
  const workOrders = useLiveQuery(
    () => (po ? db.workOrders.where('productionOrderId').equals(po.id).toArray() : []),
    [po?.id]
  ) ?? [];

  if (!po) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-muted-foreground">Production order not found.</p>
        <button onClick={() => navigate('/production/orders')} className="mt-3 text-xs text-primary hover:underline">
          Back to Production Orders
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${po.refNo} — ${po.productName}`}
        description={`Sales Order: ${po.salesOrderRef || 'Stock Order'} · Dept: ${po.department} · Manager: ${po.managerName}`}
        badge={<StatusBadge status={po.status} />}
        actions={
          <div className="flex gap-2">
            <button onClick={() => navigate('/production/orders')} className="inline-flex h-9 items-center gap-1 rounded-md border bg-card px-3 text-xs font-medium hover:bg-secondary">
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </button>
            <button onClick={() => window.print()} className="inline-flex h-9 items-center gap-1 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90 no-print">
              <Printer className="h-3.5 w-3.5" /> Print Sheet
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard title="Planned Quantity" value={formatQty(po.plannedQty, po.unit, 0)} subtitle={`Start: ${formatDate(po.startDate)}`} accent="steel" />
        <KpiCard title="Good Output" value={formatQty(po.goodQty, po.unit, 0)} subtitle={`Grade: ${po.requiredGrade}`} accent="success" />
        <KpiCard title="WIP Quantity" value={formatQty(po.wipQty, po.unit, 0)} subtitle={`Operation: ${po.currentOperation}`} accent="info" />
        <KpiCard title="Rejected Qty" value={formatQty(po.rejectedQty, po.unit, 0)} subtitle={`Target: ${formatDate(po.targetDate)}`} accent="danger" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-4 shadow-sm">
          <h3 className="font-heading text-sm font-semibold mb-3">BOM Snapshot ({po.bomRef})</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b text-muted-foreground">
                <tr>
                  <th className="py-1.5">Material</th>
                  <th className="py-1.5">Qty / Base</th>
                  <th className="py-1.5">Allowance</th>
                  <th className="py-1.5">Operation</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {bom?.items.map((item, i) => (
                  <tr key={i}>
                    <td className="py-2 font-medium">{item.materialName}</td>
                    <td className="py-2 tabular-nums">{item.requiredQty} {item.unit}</td>
                    <td className="py-2 tabular-nums">{item.allowancePercent}%</td>
                    <td className="py-2 text-muted-foreground">{item.operation}</td>
                  </tr>
                )) || <tr><td colSpan={4} className="py-4 text-center text-muted-foreground">No BOM lines linked.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4 shadow-sm">
          <h3 className="font-heading text-sm font-semibold mb-3">Process Route Snapshot ({po.routeRef})</h3>
          <div className="space-y-2">
            {route?.operations.map((op) => (
              <div key={op.seq} className="flex items-center justify-between rounded border bg-secondary/20 px-3 py-2 text-xs">
                <div>
                  <span className="font-mono text-muted-foreground mr-2">#{op.seq}</span>
                  <span className="font-medium">{op.name}</span>
                  <span className="ml-2 text-muted-foreground">({op.department})</span>
                </div>
                <span className="text-[11px] font-medium">
                  {op.qualityCheckpoint ? 'QC Gate' : `${op.ratePerHour} ${op.outputUnit}/h`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-4 shadow-sm">
        <h3 className="font-heading text-sm font-semibold mb-3">Linked Work Orders ({workOrders.length})</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-secondary/40 text-muted-foreground">
              <tr>
                <th className="px-3 py-2">WO Ref</th>
                <th className="px-3 py-2">Operation</th>
                <th className="px-3 py-2">Machine</th>
                <th className="px-3 py-2">Shift</th>
                <th className="px-3 py-2">Planned</th>
                <th className="px-3 py-2">Actual</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {workOrders.map((wo) => (
                <tr key={wo.id}>
                  <td className="px-3 py-2 font-mono font-medium">{wo.refNo}</td>
                  <td className="px-3 py-2">{wo.operationName}</td>
                  <td className="px-3 py-2 font-mono">{wo.machineRef || '—'}</td>
                  <td className="px-3 py-2">{wo.shift}</td>
                  <td className="px-3 py-2 tabular-nums">{formatQty(wo.plannedOutputQty, wo.unit, 0)}</td>
                  <td className="px-3 py-2 tabular-nums">{formatQty(wo.actualOutputQty, wo.unit, 0)}</td>
                  <td className="px-3 py-2"><StatusBadge status={wo.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
