import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import { ArrowLeft, Printer, Scissors } from 'lucide-react';
import { db, nextRef, logActivity } from '@/database/db';
import { calcRollSplit } from '@/domain/calculations';
import { BRAND } from '@/config/brand';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { KpiCard } from '@/components/ui/KpiCard';
import { CrudModal } from '@/components/ui/CrudModal';
import { Logo } from '@/components/ui/Logo';
import { formatQty } from '@/utils/format';

export const FabricRollDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [splitOpen, setSplitOpen] = useState(false);
  const [splitLength, setSplitLength] = useState(30);

  const roll = useLiveQuery(() => (id ? db.fabricRolls.get(id) : undefined), [id]);
  const childRolls = useLiveQuery(
    () => (roll ? db.fabricRolls.filter((r) => r.parentRollRef === roll.refNo).toArray() : []),
    [roll?.refNo]
  ) ?? [];

  if (!roll) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-muted-foreground">Fabric roll not found.</p>
        <button onClick={() => navigate('/inventory/fabric-rolls')} className="mt-3 text-xs text-primary hover:underline">
          Back to Fabric Roll Inventory
        </button>
      </div>
    );
  }

  const handleSplit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = calcRollSplit(roll.lengthM, roll.netWeightKg, [splitLength]);
    if (!res.valid) {
      toast.error(res.error || 'Invalid split length');
      return;
    }
    const childRef = await nextRef('ROL');
    const now = new Date().toISOString();
    const childWeight = res.childWeightsKg[0];

    await db.transaction('rw', db.fabricRolls, db.activityLogs, async () => {
      await db.fabricRolls.update(roll.id, {
        lengthM: res.remainingLengthM,
        netWeightKg: Math.max(0, Math.round((roll.netWeightKg - childWeight) * 100) / 100),
        updatedAt: now,
      });
      await db.fabricRolls.add({
        ...roll,
        id: crypto.randomUUID(),
        refNo: childRef,
        parentRollRef: roll.refNo,
        lengthM: splitLength,
        netWeightKg: childWeight,
        stockStatus: 'Available',
        status: 'Available',
        createdAt: now,
        updatedAt: now,
      });
      await logActivity({
        module: 'Fabric Rolls',
        recordRef: roll.refNo,
        action: 'Split Roll',
        summary: `Split ${splitLength} m from ${roll.refNo} into child roll ${childRef}. Remaining: ${res.remainingLengthM} m.`,
        factoryId: roll.factoryId,
      });
    });

    toast.success(`Created child roll ${childRef} (${splitLength} m)`);
    setSplitOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${roll.refNo} — ${roll.productName}`}
        description={`Batch: ${roll.batchRef} · Shade Lot: ${roll.shadeLotRef} · Location: ${roll.warehouseName} (${roll.rackLocation})`}
        badge={<StatusBadge status={roll.stockStatus} />}
        actions={
          <div className="flex gap-2 no-print">
            <button onClick={() => navigate('/inventory/fabric-rolls')} className="inline-flex h-9 items-center gap-1 rounded-md border bg-card px-3 text-xs font-medium hover:bg-secondary">
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </button>
            {roll.stockStatus === 'Available' && roll.lengthM > 5 && (
              <button
                onClick={() => {
                  setSplitLength(Math.round(roll.lengthM / 2));
                  setSplitOpen(true);
                }}
                className="inline-flex h-9 items-center gap-1 rounded-md border bg-card px-3 text-xs font-medium hover:bg-secondary"
              >
                <Scissors className="h-3.5 w-3.5" /> Split Roll
              </button>
            )}
            <button onClick={() => window.print()} className="inline-flex h-9 items-center gap-1 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90">
              <Printer className="h-3.5 w-3.5" /> Print Label
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard title="Measured Length" value={formatQty(roll.lengthM, 'm', 1)} accent="steel" />
        <KpiCard title="Net Weight" value={formatQty(roll.netWeightKg, 'kg', 2)} accent="info" />
        <KpiCard title="Width / GSM" value={`${roll.widthCm} cm / ${roll.gsm}`} subtitle={`Colour: ${roll.colour}`} accent="copper" />
        <KpiCard title="Quality Grade" value={roll.grade} subtitle={`Score: ${roll.defectScore ?? 0} · ${roll.qualityStatus}`} accent={roll.grade === 'Grade A' ? 'success' : roll.grade === 'Rejected' ? 'danger' : 'warning'} />
      </div>

      {/* Printable Fabric Roll Label Card */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-lg border-2 border-dashed bg-card p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4 border-b pb-3 mb-3">
            <div className="flex items-center gap-2.5">
              <Logo className="h-10 w-10" />
              <div>
                <div className="font-heading text-sm font-bold text-foreground">{BRAND.shortName}</div>
                <div className="text-[10px] text-muted-foreground">Fabric Roll Identification Label</div>
              </div>
            </div>
            <div className="font-mono text-sm font-bold text-primary">{roll.refNo}</div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1 text-xs">
              <div><span className="text-muted-foreground">Product:</span> <strong>{roll.productName}</strong></div>
              <div><span className="text-muted-foreground">Batch / Shade:</span> <span className="font-mono">{roll.batchRef} / {roll.shadeLotRef}</span></div>
              <div><span className="text-muted-foreground">Length / Weight:</span> <strong className="tabular-nums">{roll.lengthM} m · {roll.netWeightKg} kg</strong></div>
              <div><span className="text-muted-foreground">Grade:</span> <strong>{roll.grade}</strong> ({roll.colour})</div>
              <div><span className="text-muted-foreground">Order Ref:</span> <span className="font-mono">{roll.productionOrderRef}</span></div>
            </div>
            <div className="rounded border bg-white p-2 shrink-0">
              <QRCodeSVG value={`LEO|ROL|${roll.refNo}|${roll.batchRef}|${roll.shadeLotRef}`} size={88} />
            </div>
          </div>
          <div className="mt-3 border-t pt-2 text-[9px] text-muted-foreground">
            {BRAND.demoNotice} · Powered by {BRAND.developer}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-5 shadow-sm">
          <h3 className="font-heading text-sm font-semibold mb-3">Parent-Child Roll Lineage</h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between rounded bg-secondary/40 px-3 py-2">
              <span className="text-muted-foreground">Source Production Order</span>
              <span className="font-mono font-medium">{roll.productionOrderRef}</span>
            </div>
            <div className="flex justify-between rounded bg-secondary/40 px-3 py-2">
              <span className="text-muted-foreground">Parent Roll Reference</span>
              <span className="font-mono font-medium">{roll.parentRollRef || 'Original Roll'}</span>
            </div>
            {childRolls.length > 0 && (
              <div className="pt-2">
                <div className="font-semibold mb-1.5">Split Child Rolls ({childRolls.length})</div>
                <div className="space-y-1">
                  {childRolls.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => navigate(`/inventory/fabric-rolls/${c.id}`)}
                      className="flex cursor-pointer items-center justify-between rounded border px-3 py-1.5 hover:bg-secondary/40"
                    >
                      <span className="font-mono font-medium">{c.refNo}</span>
                      <span className="tabular-nums">{c.lengthM} m · {c.netWeightKg} kg</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <CrudModal open={splitOpen} onClose={() => setSplitOpen(false)} title={`Split Roll ${roll.refNo}`} subtitle={`Current length: ${roll.lengthM} m`}>
        <form onSubmit={handleSplit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Child Roll Length (m)</label>
            <input
              type="number"
              step="0.1"
              min="1"
              max={roll.lengthM - 1}
              value={splitLength}
              onChange={(e) => setSplitLength(Number(e.target.value))}
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Remaining parent roll length: <strong>{Math.max(0, Math.round((roll.lengthM - splitLength) * 100) / 100)} m</strong> (weight prorated proportionally as estimate).
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setSplitOpen(false)} className="h-9 rounded-md border px-4 text-xs">Cancel</button>
            <button type="submit" className="h-9 rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground">Confirm Split</button>
          </div>
        </form>
      </CrudModal>
    </div>
  );
};
