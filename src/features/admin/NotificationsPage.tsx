import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { CheckCheck, Trash2 } from 'lucide-react';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDateTime } from '@/utils/format';

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'ALL' | 'UNREAD' | 'Critical' | 'High'>('ALL');
  const notifications = useLiveQuery(() => db.notifications.reverse().toArray(), []) ?? [];

  const filtered = notifications.filter((n) => {
    if (filter === 'UNREAD') return !n.read;
    if (filter === 'Critical' || filter === 'High') return n.priority === filter;
    return true;
  });

  const markAllRead = async () => {
    const unread = notifications.filter((n) => !n.read);
    await Promise.all(unread.map((n) => db.notifications.update(n.id, { read: true })));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications Centre"
        description="Automated local operational alerts for material shortages, delays, quality holds, downtime, and billing."
        actions={
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border bg-card px-3 text-xs font-medium hover:bg-secondary"
          >
            <CheckCheck className="h-4 w-4" /> Mark all as read
          </button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {(['ALL', 'UNREAD', 'Critical', 'High'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
              filter === f ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-secondary'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="rounded-lg border bg-card divide-y shadow-sm">
        {filtered.map((n) => (
          <div
            key={n.id}
            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 ${!n.read ? 'bg-primary/[0.03]' : ''}`}
          >
            <div
              onClick={async () => {
                await db.notifications.update(n.id, { read: true });
                navigate(n.linkPath);
              }}
              className="cursor-pointer min-w-0 flex-1"
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold">{n.title}</span>
                <StatusBadge status={n.priority} />
                {!n.read && <span className="h-2 w-2 rounded-full bg-[#C66D37]" />}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{n.message}</p>
              <div className="mt-1 text-[10px] font-mono text-muted-foreground">{formatDateTime(n.createdAt)} · {n.category}</div>
            </div>
            <button
              type="button"
              aria-label="Remove notification"
              onClick={() => db.notifications.delete(n.id)}
              className="self-end sm:self-center rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
