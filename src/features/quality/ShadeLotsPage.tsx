import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';

export const ShadeLotsPage: React.FC = () => {
  const shadeLots = useLiveQuery(() => db.shadeLots.toArray(), []) ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Shade Lot Management"
        description="Reference shade lots and visual colour cards. Screen-displayed swatches are illustrative references only, not laboratory colour measurements."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shadeLots.map((s) => (
          <div key={s.id} className="overflow-hidden rounded-lg border bg-card shadow-sm">
            <div className="h-20 w-full border-b" style={{ backgroundColor: s.swatchHex }} />
            <div className="p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold">{s.refNo}</span>
                <StatusBadge status={s.status} />
              </div>
              <div className="text-sm font-medium truncate">{s.colourRef}</div>
              <div className="text-xs text-muted-foreground truncate">{s.productName}</div>
              <div className="flex justify-between pt-1 text-[11px] text-muted-foreground border-t">
                <span>Batch: <strong className="font-mono text-foreground">{s.processingBatchRef}</strong></span>
                <span>{s.rollCount} rolls</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
