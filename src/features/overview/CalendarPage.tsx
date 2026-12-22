import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { addMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';

export const CalendarPage: React.FC = () => {
  const [cursor, setCursor] = useState(new Date());
  const schedules = useLiveQuery(() => db.machineSchedules.toArray(), []) ?? [];
  const salesOrders = useLiveQuery(() => db.salesOrders.toArray(), []) ?? [];
  const maintenance = useLiveQuery(() => db.maintenanceRecords.toArray(), []) ?? [];

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor));
    const end = endOfWeek(endOfMonth(cursor));
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, { label: string; tone: string }[]> = {};
    const push = (d: string, label: string, tone: string) => {
      if (!map[d]) map[d] = [];
      map[d].push({ label, tone });
    };
    schedules.slice(0, 80).forEach((s) =>
      push(s.startDate, `${s.machineRef}: ${s.workOrderRef}`, 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200')
    );
    salesOrders.slice(0, 50).forEach((o) =>
      push(o.deliveryDate, `Due: ${o.refNo}`, 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200')
    );
    maintenance.forEach((m) =>
      push(m.scheduledStart, `Maint: ${m.machineRef}`, 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200')
    );
    return map;
  }, [schedules, salesOrders, maintenance]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Production Calendar"
        description="Unified monthly schedule of machine allocations, customer delivery commitments, and preventive maintenance blocks."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCursor((c) => addMonths(c, -1))}
              className="rounded-md border bg-card p-1.5 hover:bg-secondary"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[130px] text-center text-sm font-semibold">{format(cursor, 'MMMM yyyy')}</span>
            <button
              type="button"
              onClick={() => setCursor((c) => addMonths(c, 1))}
              className="rounded-md border bg-card p-1.5 hover:bg-secondary"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        }
      />

      <div className="rounded-lg border bg-card shadow-sm overflow-x-auto">
        <div className="min-w-[720px]">
          <div className="grid grid-cols-7 border-b bg-secondary/40 text-center text-xs font-semibold text-muted-foreground">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-2 border-r last:border-r-0">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((day) => {
              const iso = format(day, 'yyyy-MM-dd');
              const evs = eventsByDate[iso] || [];
              return (
                <div
                  key={iso}
                  className={`min-h-[96px] border-b border-r p-1.5 text-xs ${
                    !isSameMonth(day, cursor) ? 'bg-secondary/20 text-muted-foreground' : ''
                  }`}
                >
                  <div className="font-mono text-[11px] font-semibold mb-1">{format(day, 'd')}</div>
                  <div className="space-y-1">
                    {evs.slice(0, 3).map((ev, i) => (
                      <div key={i} className={`truncate rounded px-1.5 py-0.5 text-[10px] font-medium ${ev.tone}`}>
                        {ev.label}
                      </div>
                    ))}
                    {evs.length > 3 && (
                      <div className="text-[10px] text-muted-foreground pl-1">+{evs.length - 3} more</div>
                    )}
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
