import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Search, ArrowRight } from 'lucide-react';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';

export const TraceabilityPage: React.FC = () => {
  const rolls = useLiveQuery(() => db.fabricRolls.limit(80).toArray(), []) ?? [];
  const prodOrders = useLiveQuery(() => db.productionOrders.toArray(), []) ?? [];
  const inspections = useLiveQuery(() => db.qualityInspections.toArray(), []) ?? [];
  const lots = useLiveQuery(() => db.materialLots.limit(30).toArray(), []) ?? [];
  const [selectedRef, setSelectedRef] = useState('');

  const activeRoll = useMemo(() => {
    if (!rolls.length) return undefined;
    return rolls.find((r) => r.refNo === selectedRef) || rolls[0];
  }, [rolls, selectedRef]);

  const linkedPO = prodOrders.find((p) => p.id === activeRoll?.productionOrderId);
  const linkedQC = inspections.filter((q) => q.lotOrRollRef === activeRoll?.refNo);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Batch, Lot & Traceability"
        description="End-to-end upstream and downstream genealogy from raw fibre lots through yarn, greige fabric, processing batch, shade lot, finished roll, and dispatch."
      />

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <select
            aria-label="Select fabric roll"
            value={activeRoll?.refNo || ''}
            onChange={(e) => setSelectedRef(e.target.value)}
            className="h-9 w-full rounded-md border bg-card pl-9 pr-3 text-sm"
          >
            {rolls.map((r) => (
              <option key={r.id} value={r.refNo}>
                {r.refNo} — {r.productName} ({r.shadeLotRef})
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeRoll && (
        <div className="rounded-lg border bg-card p-5 shadow-sm">
          <h3 className="font-heading text-sm font-semibold mb-4">Lineage Chain for {activeRoll.refNo}</h3>
          <div className="flex flex-wrap items-center gap-3">
            {[
              { stage: '1. Raw Fibre / Yarn Lot', ref: lots[0]?.refNo || 'LOT-2026-0001', detail: lots[0]?.productName || 'Cotton Fibre' },
              { stage: '2. Production Order', ref: linkedPO?.refNo || activeRoll.productionOrderRef, detail: linkedPO?.department || 'Weaving' },
              { stage: '3. Processing Batch', ref: activeRoll.batchRef, detail: `Shade: ${activeRoll.shadeLotRef}` },
              { stage: '4. Fabric Roll', ref: activeRoll.refNo, detail: `${activeRoll.lengthM} m · ${activeRoll.netWeightKg} kg · ${activeRoll.grade}` },
              { stage: '5. Quality Inspection', ref: linkedQC[0]?.refNo || 'QC-Passed', detail: `Status: ${activeRoll.qualityStatus}` },
              { stage: '6. Fulfillment / Stock', ref: activeRoll.allocatedOrderRef || activeRoll.warehouseName, detail: activeRoll.stockStatus },
            ].map((node, i, arr) => (
              <React.Fragment key={node.stage}>
                <div className="min-w-[175px] flex-1 rounded-lg border border-l-4 border-l-primary bg-secondary/25 p-3">
                  <div className="text-[10px] font-semibold uppercase text-muted-foreground">{node.stage}</div>
                  <div className="mt-1 font-mono text-xs font-bold text-foreground">{node.ref}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground truncate">{node.detail}</div>
                </div>
                {i < arr.length - 1 && <ArrowRight className="hidden xl:block h-4 w-4 text-muted-foreground shrink-0" />}
              </React.Fragment>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded border p-3">
              <div className="text-muted-foreground">Warehouse & Rack</div>
              <div className="mt-1 font-medium">{activeRoll.warehouseName} ({activeRoll.rackLocation})</div>
            </div>
            <div className="rounded border p-3">
              <div className="text-muted-foreground">Colour / Shade Status</div>
              <div className="mt-1 font-medium">{activeRoll.colour} — {activeRoll.shadeLotRef}</div>
            </div>
            <div className="rounded border p-3">
              <div className="text-muted-foreground">Current Roll Status</div>
              <div className="mt-1"><StatusBadge status={activeRoll.stockStatus} /></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
