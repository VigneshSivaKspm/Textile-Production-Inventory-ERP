import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Table } from 'dexie';
import type { ColumnDef } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { logActivity, nextRef } from '@/database/db';
import { useAppStore } from '@/stores/appStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { KpiCard } from '@/components/ui/KpiCard';
import { DataTable } from '@/components/tables/DataTable';
import { CrudModal } from '@/components/ui/CrudModal';
import { generateId } from '@/lib/utils';
import { todayISO } from '@/utils/format';

export interface FormFieldConfig {
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'textarea';
  required?: boolean;
  options?: { label: string; value: string }[] | string[];
  defaultValue?: string | number;
  placeholder?: string;
}

export interface ModuleKpi {
  label: string;
  value: (rows: any[]) => string | number;
  accent?: 'steel' | 'copper' | 'success' | 'warning' | 'danger' | 'info';
  subtitle?: (rows: any[]) => string;
}

interface EntityModulePageProps<T extends Record<string, any>> {
  title: string;
  description: string;
  table: Table<T>;
  columns: ColumnDef<T, any>[];
  refPrefix?: string;
  filterField?: keyof T;
  filterOptions?: string[];
  filterLabel?: string;
  kpis?: ModuleKpi[];
  formFields?: FormFieldConfig[];
  createButtonLabel?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  filterRows?: (rows: T[]) => T[];
  transformCreate?: (values: Record<string, any>, refNo: string, factoryId: string) => Partial<T>;
  onRowClick?: (row: T) => void;
  moduleName?: string;
  extraHeaderActions?: React.ReactNode;
}

export function EntityModulePage<T extends Record<string, any>>({
  title,
  description,
  table,
  columns,
  refPrefix = 'REC',
  filterField,
  filterOptions,
  filterLabel = 'Status',
  kpis,
  formFields,
  createButtonLabel = 'New Record',
  searchPlaceholder,
  emptyMessage,
  filterRows,
  transformCreate,
  onRowClick,
  moduleName,
  extraHeaderActions,
}: EntityModulePageProps<T>) {
  const { activeFactoryId } = useAppStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [formState, setFormState] = useState<Record<string, any>>({});

  const rawRows = useLiveQuery(() => table.toArray(), [table]) ?? [];

  const rows = useMemo(() => {
    let list = rawRows;
    if (activeFactoryId !== 'ALL') {
      list = list.filter((r) => !r.factoryId || r.factoryId === activeFactoryId);
    }
    if (filterRows) {
      list = filterRows(list);
    }
    return list;
  }, [rawRows, activeFactoryId, filterRows]);

  const openCreate = () => {
    const init: Record<string, any> = {};
    formFields?.forEach((f) => {
      init[f.name] = f.defaultValue ?? (f.type === 'date' ? todayISO() : f.type === 'number' ? 0 : '');
    });
    setFormState(init);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const refNo = await nextRef(refPrefix);
      const now = new Date().toISOString();
      const fid = activeFactoryId === 'ALL' ? 'FAC-01' : activeFactoryId;
      const baseRecord: Record<string, any> = {
        id: generateId(),
        refNo,
        factoryId: fid,
        status: formState.status || 'Active',
        createdAt: now,
        updatedAt: now,
        createdBy: 'Demo Administrator',
        updatedBy: 'Demo Administrator',
        ...formState,
      };
      const finalRecord = transformCreate
        ? { ...baseRecord, ...transformCreate(formState, refNo, fid) }
        : baseRecord;
      await table.add(finalRecord as T);
      await logActivity({
        module: moduleName || title,
        recordRef: refNo,
        action: 'Created',
        summary: `Created ${title} record ${refNo}.`,
        factoryId: fid,
      });
      toast.success(`Created ${refNo}`);
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save record');
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        description={description}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            {extraHeaderActions}
            {formFields && formFields.length > 0 && (
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                {createButtonLabel}
              </button>
            )}
          </div>
        }
      />

      {kpis && kpis.length > 0 && (
        <div className={`grid grid-cols-2 gap-3 lg:grid-cols-${Math.min(4, kpis.length)}`}>
          {kpis.map((k, idx) => (
            <KpiCard
              key={idx}
              title={k.label}
              value={k.value(rows)}
              subtitle={k.subtitle?.(rows)}
              accent={k.accent || 'steel'}
            />
          ))}
        </div>
      )}

      <DataTable
        data={rows}
        columns={columns}
        exportTitle={title}
        filterField={filterField}
        filterOptions={filterOptions}
        filterLabel={filterLabel}
        searchPlaceholder={searchPlaceholder || `Search ${title.toLowerCase()}...`}
        emptyMessage={emptyMessage || `No ${title.toLowerCase()} records found.`}
        onRowClick={onRowClick}
      />

      {formFields && (
        <CrudModal open={modalOpen} onClose={() => setModalOpen(false)} title={createButtonLabel} subtitle={`Add a new demonstration record to ${title}`}>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {formFields.map((f) => (
              <div key={f.name} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <label className="mb-1 block text-xs font-medium text-foreground">
                  {f.label} {f.required && <span className="text-rose-600">*</span>}
                </label>
                {f.type === 'select' ? (
                  <select
                    required={f.required}
                    value={formState[f.name] ?? ''}
                    onChange={(e) => setFormState((s) => ({ ...s, [f.name]: e.target.value }))}
                    className="h-9 w-full rounded-md border bg-background px-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">Select...</option>
                    {f.options?.map((o) => {
                      const val = typeof o === 'string' ? o : o.value;
                      const lbl = typeof o === 'string' ? o : o.label;
                      return (
                        <option key={val} value={val}>
                          {lbl}
                        </option>
                      );
                    })}
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea
                    rows={3}
                    required={f.required}
                    placeholder={f.placeholder}
                    value={formState[f.name] ?? ''}
                    onChange={(e) => setFormState((s) => ({ ...s, [f.name]: e.target.value }))}
                    className="w-full rounded-md border bg-background px-2.5 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                ) : (
                  <input
                    type={f.type}
                    step={f.type === 'number' ? 'any' : undefined}
                    required={f.required}
                    placeholder={f.placeholder}
                    value={formState[f.name] ?? ''}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        [f.name]: f.type === 'number' ? Number(e.target.value) : e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border bg-background px-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                )}
              </div>
            ))}
            <div className="sm:col-span-2 flex justify-end gap-2 pt-3 border-t mt-1">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 rounded-md border px-4 text-xs font-medium hover:bg-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                Save Record
              </button>
            </div>
          </form>
        </CrudModal>
      )}
    </div>
  );
}
