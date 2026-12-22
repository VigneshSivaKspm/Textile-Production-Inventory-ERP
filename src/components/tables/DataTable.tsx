import React, { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table';
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Columns3,
  FileSpreadsheet,
  FileText,
  X,
} from 'lucide-react';
import { exportToCSV, exportToExcel, exportToPDF, type ExportColumn } from '@/utils/export';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface DataTableProps<T extends Record<string, any>> {
  data: T[];
  columns: ColumnDef<T, any>[];
  searchPlaceholder?: string;
  exportTitle?: string;
  exportColumns?: ExportColumn[];
  filterField?: keyof T;
  filterOptions?: string[];
  filterLabel?: string;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  pageSize?: number;
  toolbarExtra?: React.ReactNode;
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  searchPlaceholder = 'Search records...',
  exportTitle = 'LEO Textile ERP Export',
  exportColumns,
  filterField,
  filterOptions,
  filterLabel = 'Status',
  emptyMessage = 'No matching records found.',
  onRowClick,
  pageSize = 15,
  toolbarExtra,
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [filterVal, setFilterVal] = useState<string>('ALL');
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [showColMenu, setShowColMenu] = useState(false);

  const filteredData = useMemo(() => {
    if (!filterField || filterVal === 'ALL') return data;
    return data.filter((row) => String(row[filterField] ?? '') === filterVal);
  }, [data, filterField, filterVal]);

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting, globalFilter, columnVisibility },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  const resolvedExportCols: ExportColumn[] = useMemo(() => {
    if (exportColumns) return exportColumns;
    return table
      .getVisibleLeafColumns()
      .filter((c) => typeof c.columnDef.header === 'string' && (c.columnDef as any).accessorKey)
      .map((c) => ({
        header: c.columnDef.header as string,
        key: String((c.columnDef as any).accessorKey),
      }));
  }, [exportColumns, table]);

  const rowsForExport = () => table.getFilteredRowModel().rows.map((r) => r.original);

  const slug = exportTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return (
    <div className="rounded-lg border bg-card shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-col gap-2.5 border-b p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              value={globalFilter ?? ''}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-9 w-full rounded-md border bg-background pl-8 pr-8 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            {globalFilter && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setGlobalFilter('')}
                className="absolute right-2 top-2.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {filterField && filterOptions && filterOptions.length > 0 && (
            <select
              aria-label={filterLabel}
              value={filterVal}
              onChange={(e) => setFilterVal(e.target.value)}
              className="h-9 rounded-md border bg-background px-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="ALL">All {filterLabel}</option>
              {filterOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}

          {(globalFilter || filterVal !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setGlobalFilter('');
                setFilterVal('ALL');
              }}
              className="h-9 rounded-md px-2.5 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              Clear filters
            </button>
          )}

          {toolbarExtra}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowColMenu((v) => !v)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border bg-background px-2.5 text-xs font-medium hover:bg-secondary"
            >
              <Columns3 className="h-3.5 w-3.5" />
              Columns
            </button>
            {showColMenu && (
              <div className="absolute right-0 top-9 z-30 w-48 rounded-md border bg-popover p-2 shadow-lg">
                <div className="mb-1 flex items-center justify-between px-1">
                  <span className="text-[11px] font-semibold uppercase text-muted-foreground">Toggle Columns</span>
                  <button type="button" onClick={() => setShowColMenu(false)} className="text-muted-foreground hover:text-foreground">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="max-h-56 overflow-y-auto space-y-1">
                  {table.getAllLeafColumns().map((col) => (
                    <label key={col.id} className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-xs hover:bg-secondary">
                      <input
                        type="checkbox"
                        checked={col.getIsVisible()}
                        onChange={col.getToggleVisibilityHandler()}
                        className="rounded border"
                      />
                      <span className="truncate">{typeof col.columnDef.header === 'string' ? col.columnDef.header : col.id}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              exportToCSV(slug, resolvedExportCols, rowsForExport());
              toast.success('CSV exported');
            }}
            className="inline-flex h-8 items-center gap-1 rounded-md border bg-background px-2.5 text-xs font-medium hover:bg-secondary"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={async () => {
              await exportToExcel(slug, exportTitle, resolvedExportCols, rowsForExport());
              toast.success('Excel exported');
            }}
            className="inline-flex h-8 items-center gap-1 rounded-md border bg-background px-2.5 text-xs font-medium hover:bg-secondary"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Excel
          </button>
          <button
            type="button"
            onClick={async () => {
              await exportToPDF(slug, exportTitle, resolvedExportCols.slice(0, 9), rowsForExport().slice(0, 150));
              toast.success('PDF exported');
            }}
            className="inline-flex h-8 items-center gap-1 rounded-md border bg-background px-2.5 text-xs font-medium hover:bg-secondary"
          >
            <FileText className="h-3.5 w-3.5" />
            PDF
          </button>
        </div>
      </div>

      {/* Scrollable Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b bg-secondary/50 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    className={cn(
                      'px-3.5 py-2.5 whitespace-nowrap',
                      header.column.getCanSort() && 'cursor-pointer select-none hover:text-foreground'
                    )}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="inline-flex items-center gap-1">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getCanSort() && <ArrowUpDown className="h-3 w-3 opacity-50" />}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-muted-foreground">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                  className={cn(
                    'h-12 transition-colors hover:bg-secondary/35',
                    onRowClick && 'cursor-pointer'
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-3.5 py-2 whitespace-nowrap text-foreground">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col gap-2 border-t px-3.5 py-2.5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div>
          Showing{' '}
          <span className="font-medium text-foreground tabular-nums">
            {table.getFilteredRowModel().rows.length === 0
              ? 0
              : table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}
          </span>{' '}
          to{' '}
          <span className="font-medium text-foreground tabular-nums">
            {Math.min(
              (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
              table.getFilteredRowModel().rows.length
            )}
          </span>{' '}
          of <span className="font-medium text-foreground tabular-nums">{table.getFilteredRowModel().rows.length}</span> records
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Rows per page"
            value={table.getState().pagination.pageSize}
            onChange={(e) => table.setPageSize(Number(e.target.value))}
            className="h-7 rounded border bg-background px-1.5 text-xs"
          >
            {[10, 15, 25, 50, 100].map((ps) => (
              <option key={ps} value={ps}>
                {ps} / page
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            className="inline-flex h-7 items-center rounded border px-2 disabled:opacity-40 hover:bg-secondary"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="tabular-nums font-medium text-foreground">
            {table.getState().pagination.pageIndex + 1} / {Math.max(1, table.getPageCount())}
          </span>
          <button
            type="button"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            className="inline-flex h-7 items-center rounded border px-2 disabled:opacity-40 hover:bg-secondary"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
