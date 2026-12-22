import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Calculator, ShoppingBag } from 'lucide-react';
import { db, nextRef, logActivity } from '@/database/db';
import { calcBomGrossRequirement, calcMrpShortage } from '@/domain/calculations';
import { PageHeader } from '@/components/ui/PageHeader';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatQty, todayISO, addDaysISO } from '@/utils/format';

export const MrpPage: React.FC = () => {
  const prodOrders = useLiveQuery(() => db.productionOrders.toArray(), []) ?? [];
  const boms = useLiveQuery(() => db.bomVersions.toArray(), []) ?? [];
  const lots = useLiveQuery(() => db.materialLots.toArray(), []) ?? [];
  const pos = useLiveQuery(() => db.purchaseOrders.toArray(), []) ?? [];
  const products = useLiveQuery(() => db.products.toArray(), []) ?? [];

  const mrpRows = useMemo(() => {
    const reqMap: Record<string, { materialId: string; materialName: string; unit: string; gross: number; orders: Set<string> }> = {};

    prodOrders
      .filter((po) => ['Planned', 'Awaiting Material', 'Released', 'Scheduled', 'In Progress'].includes(po.status))
      .forEach((po) => {
        const bom = boms.find((b) => b.id === po.bomId) || boms[0];
        if (!bom) return;
        bom.items.forEach((item) => {
          const { grossQty } = calcBomGrossRequirement(po.plannedQty, bom.baseOutputQty, item.requiredQty, item.allowancePercent);
          if (!reqMap[item.materialId]) {
            reqMap[item.materialId] = { materialId: item.materialId, materialName: item.materialName, unit: item.unit, gross: 0, orders: new Set() };
          }
          reqMap[item.materialId].gross += grossQty;
          reqMap[item.materialId].orders.add(po.refNo);
        });
      });

    return Object.values(reqMap).map((r) => {
      const eligibleLots = lots.filter((l) => l.productId === r.materialId && l.qualityStatus === 'Accepted');
      const eligibleStock = eligibleLots.reduce((s, l) => s + l.physicalQty, 0);
      const reservedQty = eligibleLots.reduce((s, l) => s + l.reservedQty, 0);
      const expectedReceipts = pos
        .filter((p) => p.materialName === r.materialName && ['Approved', 'Ordered Manually', 'Partially Received'].includes(p.status))
        .reduce((s, p) => s + Math.max(0, p.orderedQty - p.receivedQty), 0);
      const prod = products.find((p) => p.id === r.materialId);
      const safetyStock = prod?.safetyStock || 400;
      const calc = calcMrpShortage({
        grossRequirement: r.gross,
        eligibleAvailableStock: eligibleStock,
        reservedQty,
        expectedReceipts,
        safetyStock,
      });

      return {
        ...r,
        eligibleStock,
        reservedQty,
        expectedReceipts,
        safetyStock,
        ...calc,
        orderCount: r.orders.size,
      };
    }).sort((a, b) => b.netShortage - a.netShortage);
  }, [prodOrders, boms, lots, pos, products]);

  const shortageCount = mrpRows.filter((r) => r.netShortage > 0).length;
  const totalReqCount = mrpRows.length;

  const createRequisition = async (row: (typeof mrpRows)[number]) => {
    const refNo = await nextRef('PRQ');
    const prod = products.find((p) => p.id === row.materialId);
    const rate = prod?.standardCostPaise || 22000;
    const now = new Date().toISOString();
    await db.purchaseRequisitions.add({
      id: crypto.randomUUID(),
      refNo,
      factoryId: prod?.factoryId || 'FAC-01',
      materialId: row.materialId,
      materialName: row.materialName,
      requiredQty: row.suggestedOrderQty,
      unit: row.unit,
      requiredByDate: addDaysISO(todayISO(), 7),
      department: 'Production Planning',
      estimatedRatePaise: rate,
      estimatedTotalPaise: row.suggestedOrderQty * rate,
      priority: row.netShortage > 1500 ? 'Urgent' : 'High',
      status: 'Submitted',
      createdAt: now,
      updatedAt: now,
      createdBy: 'Production Planner',
      updatedBy: 'Production Planner',
    });
    await logActivity({
      module: 'MRP',
      recordRef: refNo,
      action: 'Created Requisition',
      summary: `Generated ${refNo} for ${row.suggestedOrderQty} ${row.unit} of ${row.materialName} from MRP shortage.`,
    });
    toast.success(`Created Purchase Requisition ${refNo}`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Material Requirements Planning (MRP)"
        description="Time-phased local planning calculation comparing BOM gross demand against eligible accepted stock, reservations, expected receipts, and safety buffers. Quality-held and rejected lots are excluded."
        badge={<StatusBadge status="Local Calculation" />}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard title="Materials Evaluated" value={totalReqCount} icon={<Calculator className="h-4 w-4" />} accent="steel" />
        <KpiCard title="Shortage Items" value={shortageCount} subtitle="Require procurement action" accent={shortageCount > 0 ? 'warning' : 'success'} />
        <KpiCard title="Covered Items" value={totalReqCount - shortageCount} subtitle="No net shortage projected" accent="success" />
      </div>

      <div className="rounded-lg border bg-card shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b bg-secondary/50 text-[11px] uppercase text-muted-foreground">
            <tr>
              <th className="px-3.5 py-2.5">Material</th>
              <th className="px-3.5 py-2.5">Orders</th>
              <th className="px-3.5 py-2.5 text-right">Gross Req</th>
              <th className="px-3.5 py-2.5 text-right">Eligible Stock</th>
              <th className="px-3.5 py-2.5 text-right">Reserved</th>
              <th className="px-3.5 py-2.5 text-right">Open PO</th>
              <th className="px-3.5 py-2.5 text-right">Net Shortage</th>
              <th className="px-3.5 py-2.5">Status</th>
              <th className="px-3.5 py-2.5">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {mrpRows.map((r) => (
              <tr key={r.materialId} className="hover:bg-secondary/30">
                <td className="px-3.5 py-2.5 font-medium">{r.materialName}</td>
                <td className="px-3.5 py-2.5 tabular-nums">{r.orderCount}</td>
                <td className="px-3.5 py-2.5 text-right tabular-nums">{formatQty(r.gross, r.unit, 0)}</td>
                <td className="px-3.5 py-2.5 text-right tabular-nums">{formatQty(r.eligibleStock, r.unit, 0)}</td>
                <td className="px-3.5 py-2.5 text-right tabular-nums">{formatQty(r.reservedQty, r.unit, 0)}</td>
                <td className="px-3.5 py-2.5 text-right tabular-nums">{formatQty(r.expectedReceipts, r.unit, 0)}</td>
                <td className={`px-3.5 py-2.5 text-right tabular-nums font-semibold ${r.netShortage > 0 ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                  {formatQty(r.netShortage, r.unit, 0)}
                </td>
                <td className="px-3.5 py-2.5">
                  <StatusBadge status={r.netShortage > 0 ? 'Shortage' : 'Covered'} />
                </td>
                <td className="px-3.5 py-2.5">
                  {r.netShortage > 0 ? (
                    <button
                      type="button"
                      onClick={() => createRequisition(r)}
                      className="inline-flex items-center gap-1 rounded bg-primary px-2 py-1 text-[11px] font-medium text-primary-foreground hover:opacity-90"
                    >
                      <ShoppingBag className="h-3 w-3" /> Raise PR
                    </button>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
