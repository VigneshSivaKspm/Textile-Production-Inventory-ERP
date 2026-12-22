import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { calcCapacityHours } from '@/domain/calculations';
import { PageHeader } from '@/components/ui/PageHeader';
import { formatPercent } from '@/utils/format';

export const CapacityPlanningPage: React.FC = () => {
  const machines = useLiveQuery(() => db.machines.toArray(), []) ?? [];
  const workOrders = useLiveQuery(() => db.workOrders.toArray(), []) ?? [];

  const rows = useMemo(() => {
    const depts = ['Spinning', 'Weaving', 'Knitting', 'Dyeing & Processing', 'Finishing'];
    return depts.map((dept) => {
      const dm = machines.filter((m) => m.department === dept);
      const dw = workOrders.filter((w) => w.department === dept && !['Completed', 'Cancelled'].includes(w.status));
      const availableHours = dm.length * 16; // 2 active shifts x 8h demo baseline
      const avgRate = dm.length > 0 ? dm.reduce((s, m) => s + m.planningRatePerHour, 0) / dm.length : 40;
      const requiredHours = dw.reduce((s, w) => s + calcCapacityHours(w.plannedOutputQty, avgRate, 20).totalHours, 0);
      const loadPct = availableHours > 0 ? (requiredHours / availableHours) * 100 : 0;
      return {
        dept,
        machineCount: dm.length,
        activeWOs: dw.length,
        availableHours,
        requiredHours: Math.round(requiredHours),
        remainingHours: Math.round(availableHours - requiredHours),
        loadPct,
      };
    });
  }, [machines, workOrders]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Capacity Planning"
        description="Department machine-hour capacity balance and visual load heatmap derived from active work orders and configured machine planning rates."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((r) => {
          const overloaded = r.loadPct > 100;
          return (
            <div key={r.dept} className="rounded-lg border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-sm font-semibold">{r.dept}</h3>
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                    overloaded
                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                      : r.loadPct > 80
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200'
                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                  }`}
                >
                  {formatPercent(r.loadPct)} Load
                </span>
              </div>
              <div className="mt-3 h-3 w-full rounded-full bg-secondary overflow-hidden">
                <div
                  className={`h-full transition-all ${overloaded ? 'bg-rose-600' : r.loadPct > 80 ? 'bg-amber-500' : 'bg-emerald-600'}`}
                  style={{ width: `${Math.min(100, r.loadPct)}%` }}
                />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-muted-foreground">Machines:</span>{' '}
                  <span className="font-semibold tabular-nums">{r.machineCount}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Active WOs:</span>{' '}
                  <span className="font-semibold tabular-nums">{r.activeWOs}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Available Hrs:</span>{' '}
                  <span className="font-semibold tabular-nums">{r.availableHours} h</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Required Hrs:</span>{' '}
                  <span className="font-semibold tabular-nums">{r.requiredHours} h</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
