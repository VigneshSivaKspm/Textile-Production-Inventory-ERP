import React, { useState } from 'react';
import { toast } from 'sonner';
import { Download, Upload, RotateCcw, Sun, Moon, Monitor } from 'lucide-react';
import { db } from '@/database/db';
import { seedDatabaseIfEmpty } from '@/database/seed';
import { useAppStore } from '@/stores/appStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { BRAND } from '@/config/brand';

export const SettingsPage: React.FC = () => {
  const { theme, setTheme, tableDensity, setTableDensity } = useAppStore();
  const [resetText, setResetText] = useState('');
  const [busy, setBusy] = useState(false);

  const exportBackup = async () => {
    setBusy(true);
    try {
      const payload: Record<string, unknown> = {
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        product: BRAND.fullName,
        tables: {},
      };
      const tablesData: Record<string, any[]> = {};
      for (const table of db.tables) {
        tablesData[table.name] = await table.toArray();
      }
      payload.tables = tablesData;
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leo-textile-erp-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Full JSON backup exported');
    } catch {
      toast.error('Backup export failed');
    } finally {
      setBusy(false);
    }
  };

  const importBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      if (!json?.tables || typeof json.tables !== 'object') {
        throw new Error('Invalid backup format');
      }
      await db.transaction('rw', db.tables, async () => {
        for (const table of db.tables) {
          const rows = json.tables[table.name];
          if (Array.isArray(rows)) {
            await table.clear();
            if (rows.length > 0) await table.bulkPut(rows);
          }
        }
      });
      toast.success('Backup restored successfully');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Restore failed');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleReset = async () => {
    if (resetText.trim() !== 'RESET') {
      toast.error('Type RESET in uppercase to confirm.');
      return;
    }
    setBusy(true);
    try {
      await seedDatabaseIfEmpty(true);
      setResetText('');
      toast.success('Demonstration data reset to factory defaults.');
    } catch {
      toast.error('Reset failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Settings & Data Management"
        description="Configure appearance, manufacturing defaults, local JSON backup/restore, and demonstration dataset reset."
      />

      {/* Appearance */}
      <section className="rounded-lg border bg-card p-5 shadow-sm space-y-4">
        <h3 className="font-heading text-sm font-semibold">Appearance & Density</h3>
        <div className="flex flex-wrap gap-2">
          {([
            ['light', 'Light Mode', Sun],
            ['dark', 'Dark Mode', Moon],
            ['system', 'System', Monitor],
          ] as const).map(([val, lbl, Icon]) => (
            <button
              key={val}
              type="button"
              onClick={() => setTheme(val)}
              className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-medium ${
                theme === val ? 'border-primary bg-primary text-primary-foreground' : 'bg-background hover:bg-secondary'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {lbl}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 pt-2">
          <span className="text-xs font-medium text-muted-foreground">Table Density:</span>
          <button
            type="button"
            onClick={() => setTableDensity('compact')}
            className={`rounded border px-2.5 py-1 text-xs ${tableDensity === 'compact' ? 'bg-primary text-primary-foreground' : ''}`}
          >
            Compact
          </button>
          <button
            type="button"
            onClick={() => setTableDensity('comfortable')}
            className={`rounded border px-2.5 py-1 text-xs ${tableDensity === 'comfortable' ? 'bg-primary text-primary-foreground' : ''}`}
          >
            Comfortable
          </button>
        </div>
      </section>

      {/* Business Configuration Summary */}
      <section className="rounded-lg border bg-card p-5 shadow-sm space-y-3">
        <h3 className="font-heading text-sm font-semibold">Business & Costing Profile</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
          <div className="rounded border p-3"><div className="text-muted-foreground">Product Name</div><div className="font-medium mt-0.5">{BRAND.fullName}</div></div>
          <div className="rounded border p-3"><div className="text-muted-foreground">Currency / Timezone</div><div className="font-medium mt-0.5">INR (₹) · {BRAND.timezone}</div></div>
          <div className="rounded border p-3"><div className="text-muted-foreground">Inventory Valuation Method</div><div className="font-medium mt-0.5">Lot-Specific Weighted Acquisition Cost</div></div>
          <div className="rounded border p-3"><div className="text-muted-foreground">Defect Scoring (A / B / C Max)</div><div className="font-medium mt-0.5">12 / 24 / 40 points (configurable demo rule)</div></div>
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="rounded-lg border bg-card p-5 shadow-sm space-y-4">
        <h3 className="font-heading text-sm font-semibold">Local Browser Database Backup & Restore</h3>
        <p className="text-xs text-muted-foreground">
          All ERP data is stored locally in IndexedDB inside this browser. Export regular JSON backups before clearing browser data.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={exportBackup}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> Export JSON Backup
          </button>
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border bg-background px-4 text-xs font-medium hover:bg-secondary">
            <Upload className="h-4 w-4" /> Restore from JSON
            <input type="file" accept="application/json" className="hidden" onChange={importBackup} />
          </label>
        </div>
      </section>

      {/* Reset Demo Data */}
      <section className="rounded-lg border border-rose-200 dark:border-rose-900 bg-card p-5 shadow-sm space-y-3">
        <h3 className="font-heading text-sm font-semibold text-rose-700 dark:text-rose-400">Reset Demonstration Data</h3>
        <p className="text-xs text-muted-foreground">
          This removes all local edits and restores the initial realistic fictional dataset. Type <strong>RESET</strong> below to confirm.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={resetText}
            onChange={(e) => setResetText(e.target.value)}
            placeholder="Type RESET"
            className="h-9 w-48 rounded-md border bg-background px-3 text-sm font-mono"
          />
          <button
            type="button"
            disabled={busy || resetText.trim() !== 'RESET'}
            onClick={handleReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-rose-600 px-4 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Data
          </button>
        </div>
      </section>
    </div>
  );
};
