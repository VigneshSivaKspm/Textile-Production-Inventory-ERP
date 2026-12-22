import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight } from 'lucide-react';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { ROLES } from '@/config/roles';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatQty } from '@/utils/format';

export const WorkspacePage: React.FC = () => {
  const navigate = useNavigate();
  const { activeRoleId } = useAppStore();
  const role = ROLES.find((r) => r.id === activeRoleId) || ROLES[0];

  const prodOrders = useLiveQuery(() => db.productionOrders.limit(12).toArray(), []) ?? [];
  const holds = useLiveQuery(() => db.qualityHolds.limit(8).toArray(), []) ?? [];
  const pendingGRN = useLiveQuery(() => db.goodsReceipts.filter((g) => g.status === 'Inspection Pending').toArray(), []) ?? [];
  const lowLots = useLiveQuery(() => db.materialLots.filter((l) => l.status === 'Low Stock' || l.availableQty < 450).limit(8).toArray(), []) ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={`My Workspace — ${role.name}`}
        description={role.description}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-heading text-sm font-semibold">Priority Production Orders</h3>
            <button onClick={() => navigate('/production/orders')} className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
              Open <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="divide-y">
            {prodOrders.slice(0, 6).map((po) => (
              <div key={po.id} onClick={() => navigate(`/production/orders/${po.id}`)} className="flex cursor-pointer items-center justify-between py-2 hover:bg-secondary/30 px-1 rounded">
                <div className="min-w-0">
                  <div className="font-mono text-xs font-semibold">{po.refNo}</div>
                  <div className="truncate text-xs text-muted-foreground">{po.productName}</div>
                </div>
                <StatusBadge status={po.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-heading text-sm font-semibold">Quality Holds Pending Review</h3>
            <button onClick={() => navigate('/quality/holds')} className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
              Open <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="divide-y">
            {holds.slice(0, 6).map((h) => (
              <div key={h.id} className="flex items-center justify-between py-2">
                <div className="min-w-0">
                  <div className="font-mono text-xs font-semibold">{h.refNo} · {h.lotRef}</div>
                  <div className="truncate text-xs text-muted-foreground">{h.reason}</div>
                </div>
                <StatusBadge status={h.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-heading text-sm font-semibold">Pending Incoming Inspections</h3>
            <button onClick={() => navigate('/quality/incoming')} className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
              Open <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="divide-y">
            {pendingGRN.slice(0, 6).map((g) => (
              <div key={g.id} className="flex items-center justify-between py-2">
                <div>
                  <div className="font-mono text-xs font-semibold">{g.refNo}</div>
                  <div className="text-xs text-muted-foreground">{g.materialName}</div>
                </div>
                <span className="text-xs tabular-nums font-medium">{formatQty(g.receivedQty, g.unit, 0)}</span>
              </div>
            ))}
            {pendingGRN.length === 0 && <div className="py-6 text-center text-xs text-muted-foreground">No pending incoming inspections.</div>}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-heading text-sm font-semibold">Low Stock & Shortage Queue</h3>
            <button onClick={() => navigate('/planning/mrp')} className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
              Open MRP <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="divide-y">
            {lowLots.slice(0, 6).map((l) => (
              <div key={l.id} className="flex items-center justify-between py-2">
                <div>
                  <div className="text-xs font-medium">{l.productName}</div>
                  <div className="font-mono text-[10px] text-muted-foreground">{l.refNo}</div>
                </div>
                <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                  {formatQty(l.availableQty, l.unit, 0)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
