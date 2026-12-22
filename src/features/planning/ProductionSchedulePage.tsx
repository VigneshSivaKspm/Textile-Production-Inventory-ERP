import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { addDays, format } from 'date-fns';
import { db } from '@/database/db';
import { hasScheduleOverlap } from '@/domain/calculations';
import { PageHeader } from '@/components/ui/PageHeader';
import { AlertTriangle } from 'lucide-react';

export const ProductionSchedulePage: React.FC = () => {
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [spanDays, setSpanDays] = useState(14);
  const schedules = useLiveQuery(() => db.machineSchedules.toArray(), []) ?? [];
  const machines = useLiveQuery(() => db.machines.toArray(), []) ?? [];

  const today = new Date();
  const dates = useMemo(() => Array.from({ length: spanDays }, (_, i) => addDays(today, i - 1)), [spanDays]);

  const visibleMachines = useMemo(
    () => machines.filter((m) => deptFilter === 'ALL' || m.department === deptFilter).slice(0, 28),
    [machines, deptFilter]
  );

  // Detect overlapping reservations per machine
  const conflictCount = useMemo(() => {
    let count = 0;
    visibleMachines.forEach((m) => {
      const mSched = schedules.filter((s) => s.machineId === m.id);
      for (let i = 0; i < mSched.length; i++) {
        for (let j = i + 1; j < mSched.length; j++) {
          if (hasScheduleOverlap(mSched[i].startDate, mSched[i].endDate, mSched[j].startDate, mSched[j].endDate)) {
            count++;
          }
        }
      }
    });
    return count;
  }, [visibleMachines, schedules]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Production Schedule (Gantt Timeline)"
        description="Machine-wise scheduling timeline displaying work orders, setup windows, and preventive maintenance blocks."
        actions={
          <div className="flex items-center gap-2">
            <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="h-9 rounded-md border bg-card px-2.5 text-xs">
              <option value="ALL">All Departments</option>
              <option value="Spinning">Spinning</option>
              <option value="Weaving">Weaving</option>
              <option value="Knitting">Knitting</option>
              <option value="Dyeing & Processing">Dyeing & Processing</option>
              <option value="Finishing">Finishing</option>
            </select>
            <select value={spanDays} onChange={(e) => setSpanDays(Number(e.target.value))} className="h-9 rounded-md border bg-card px-2.5 text-xs">
              <option value={7}>7 Days</option>
              <option value={14}>14 Days</option>
              <option value={21}>21 Days</option>
            </select>
          </div>
        }
      />

      {conflictCount > 0 && (
        <div className="flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>Detected {conflictCount} overlapping machine schedule block(s) — review before releasing orders.</span>
        </div>
      )}

      <div className="rounded-lg border bg-card shadow-sm overflow-x-auto">
        <div style={{ minWidth: `${220 + spanDays * 78}px` }}>
          {/* Header Row */}
          <div className="flex border-b bg-secondary/50 text-xs font-semibold text-muted-foreground">
            <div className="w-[220px] shrink-0 border-r px-3 py-2.5">Machine / Dept</div>
            <div className="flex flex-1">
              {dates.map((d) => (
                <div key={d.toISOString()} className="flex-1 min-w-[78px] border-r last:border-r-0 px-1 py-2 text-center">
                  <div className="text-[10px] uppercase">{format(d, 'EEE')}</div>
                  <div className="font-mono text-[11px] text-foreground">{format(d, 'dd/MM')}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Machine Rows */}
          <div className="divide-y">
            {visibleMachines.map((m) => {
              const mSched = schedules.filter((s) => s.machineId === m.id);
              return (
                <div key={m.id} className="flex min-h-[48px] items-stretch hover:bg-secondary/20">
                  <div className="w-[220px] shrink-0 border-r px-3 py-2">
                    <div className="font-mono text-xs font-semibold">{m.refNo}</div>
                    <div className="truncate text-[11px] text-muted-foreground">{m.name}</div>
                  </div>
                  <div className="flex flex-1 relative">
                    {dates.map((d) => {
                      const iso = format(d, 'yyyy-MM-dd');
                      const active = mSched.find((s) => s.startDate <= iso && s.endDate >= iso);
                      return (
                        <div key={iso} className="flex-1 min-w-[78px] border-r last:border-r-0 p-1">
                          {active && (
                            <div
                              title={`${active.workOrderRef} — ${active.productName} (${active.entryType})`}
                              className={`truncate rounded px-1.5 py-1 text-[10px] font-medium ${
                                active.entryType === 'Maintenance'
                                  ? 'bg-amber-200 text-amber-950 dark:bg-amber-900 dark:text-amber-100'
                                  : active.entryType === 'Setup'
                                  ? 'bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200'
                                  : 'bg-[#245578] text-white'
                              }`}
                            >
                              {active.entryType === 'Maintenance' ? 'MAINT' : active.workOrderRef.slice(-4)}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
