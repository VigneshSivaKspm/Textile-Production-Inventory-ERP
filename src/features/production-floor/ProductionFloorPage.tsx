import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Play, Pause, AlertOctagon, Wrench, PlusCircle } from 'lucide-react';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatQty } from '@/utils/format';
import type { Machine } from '@/types/erp';

const SECTIONS = ['ALL', 'Spinning', 'Weaving', 'Knitting', 'Dyeing & Processing', 'Finishing', 'Quality'];

export const ProductionFloorPage: React.FC = () => {
  const { activeFactoryId } = useAppStore();
  const [section, setSection] = useState('ALL');
  const machines = useLiveQuery(() => db.machines.toArray(), []) ?? [];

  const filtered = machines.filter((m) => {
    if (activeFactoryId !== 'ALL' && m.factoryId !== activeFactoryId) return false;
    if (section !== 'ALL' && m.department !== section) return false;
    return true;
  });

  const updateMachineStatus = async (m: Machine, nextStatus: Machine['operationalStatus'], label: string) => {
    await db.machines.update(m.id, {
      operationalStatus: nextStatus,
      status: nextStatus === 'Breakdown' ? 'Down' : nextStatus === 'Maintenance' ? 'Maintenance' : 'Active',
      updatedAt: new Date().toISOString(),
    });
    await logActivity({
      module: 'Production Floor',
      recordRef: m.refNo,
      action: label,
      summary: `${m.name} status recorded locally as ${nextStatus}.`,
      factoryId: m.factoryId,
    });
    toast.success(`${m.refNo}: ${label} (local demo event)`);
  };

  const recordQuickOutput = async (m: Machine) => {
    const addQty = Math.max(10, Math.round(m.planningRatePerHour * 1));
    await db.machines.update(m.id, {
      recordedOutputToday: m.recordedOutputToday + addQty,
      runningMinutesToday: m.runningMinutesToday + 60,
      updatedAt: new Date().toISOString(),
    });
    toast.success(`Recorded +${addQty} ${m.capacityUnit} demo output on ${m.refNo}`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Live Production Floor"
        description="Operational control centre across Spinning, Weaving, Knitting, Dyeing, Finishing and Quality Inspection. Local demonstration events only — no physical machinery is controlled."
      />

      {/* Department Tabs */}
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSection(s)}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              section === s
                ? 'border-primary bg-primary text-primary-foreground'
                : 'bg-card text-muted-foreground hover:bg-secondary hover:text-foreground'
            }`}
          >
            {s === 'ALL' ? `All Sections (${machines.length})` : s}
          </button>
        ))}
      </div>

      {/* Machine Cards Matrix */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {filtered.map((m) => {
          const pct = m.plannedOutputToday > 0 ? Math.min(100, Math.round((m.recordedOutputToday / m.plannedOutputToday) * 100)) : 0;
          return (
            <div key={m.id} className="flex flex-col rounded-lg border bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-xs font-semibold text-primary">{m.refNo}</div>
                  <h3 className="text-sm font-semibold">{m.name}</h3>
                  <div className="text-[11px] text-muted-foreground">{m.department} · {m.shift}</div>
                </div>
                <StatusBadge status={m.operationalStatus} />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-md bg-secondary/40 p-2.5 text-xs">
                <div>
                  <div className="text-[10px] text-muted-foreground">Job / Operator</div>
                  <div className="font-mono font-medium truncate">{m.currentJobRef || 'Unassigned'}</div>
                  <div className="text-[10px] text-muted-foreground truncate">{m.currentOperator || '—'}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-muted-foreground">Output Today</div>
                  <div className="font-semibold tabular-nums">{formatQty(m.recordedOutputToday, m.capacityUnit, 0)}</div>
                  <div className="text-[10px] text-muted-foreground tabular-nums">of {formatQty(m.plannedOutputToday, m.capacityUnit, 0)}</div>
                </div>
              </div>

              <div className="mt-2.5">
                <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                  <span>Progress</span>
                  <span className="tabular-nums font-medium">{pct}% · DT: {m.downtimeMinutesToday}m</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                  <div
                    className={`h-full transition-all ${m.operationalStatus === 'Breakdown' ? 'bg-rose-600' : 'bg-primary'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => updateMachineStatus(m, 'Running', 'Start Work Order')}
                  className="inline-flex items-center gap-1 rounded border bg-background px-2 py-1 text-[11px] font-medium hover:bg-emerald-50 hover:text-emerald-800 dark:hover:bg-emerald-950/50"
                >
                  <Play className="h-3 w-3" /> Start
                </button>
                <button
                  type="button"
                  onClick={() => recordQuickOutput(m)}
                  className="inline-flex items-center gap-1 rounded border bg-background px-2 py-1 text-[11px] font-medium hover:bg-sky-50 hover:text-sky-800 dark:hover:bg-sky-950/50"
                >
                  <PlusCircle className="h-3 w-3" /> +Output
                </button>
                <button
                  type="button"
                  onClick={() => updateMachineStatus(m, 'Idle', 'Pause / Idle')}
                  className="inline-flex items-center gap-1 rounded border bg-background px-2 py-1 text-[11px] font-medium hover:bg-amber-50 hover:text-amber-800 dark:hover:bg-amber-950/50"
                >
                  <Pause className="h-3 w-3" /> Idle
                </button>
                <button
                  type="button"
                  onClick={() => updateMachineStatus(m, 'Breakdown', 'Record Downtime')}
                  className="inline-flex items-center gap-1 rounded border bg-background px-2 py-1 text-[11px] font-medium hover:bg-rose-50 hover:text-rose-800 dark:hover:bg-rose-950/50"
                >
                  <AlertOctagon className="h-3 w-3" /> Stop
                </button>
                <button
                  type="button"
                  onClick={() => updateMachineStatus(m, 'Maintenance', 'Maintenance')}
                  className="inline-flex items-center gap-1 rounded border bg-background px-2 py-1 text-[11px] font-medium hover:bg-secondary"
                >
                  <Wrench className="h-3 w-3" /> Maint
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
