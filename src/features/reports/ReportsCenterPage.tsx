import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { exportToCSV, exportToExcel, exportToPDF } from '@/utils/export';

interface ReportDef {
  id: string;
  title: string;
  category: 'production' | 'inventory' | 'procurement' | 'quality' | 'machines' | 'finance';
  table: () => Promise<Record<string, any>[]>;
  cols: { header: string; key: string }[];
}

const REPORT_DEFS: ReportDef[] = [
  { id: 'r1', title: 'Daily Production Report', category: 'production', table: () => db.productionEntries.toArray(), cols: [{ header: 'Ref', key: 'refNo' }, { header: 'Date', key: 'productionDate' }, { header: 'Dept', key: 'department' }, { header: 'Shift', key: 'shift' }, { header: 'Good Out', key: 'goodOutputQty' }, { header: 'Unit', key: 'unit' }, { header: 'Waste', key: 'wasteQty' }] },
  { id: 'r2', title: 'Production Order Status', category: 'production', table: () => db.productionOrders.toArray(), cols: [{ header: 'Order', key: 'refNo' }, { header: 'Product', key: 'productName' }, { header: 'Planned', key: 'plannedQty' }, { header: 'Good', key: 'goodQty' }, { header: 'WIP', key: 'wipQty' }, { header: 'Status', key: 'status' }] },
  { id: 'r3', title: 'WIP Aging Report', category: 'production', table: () => db.wipLots.toArray(), cols: [{ header: 'WIP Ref', key: 'refNo' }, { header: 'Order', key: 'productionOrderRef' }, { header: 'Product', key: 'productName' }, { header: 'Qty', key: 'quantity' }, { header: 'Age Days', key: 'ageDays' }, { header: 'Quality', key: 'qualityStatus' }] },
  { id: 'r4', title: 'Waste & Scrap Report', category: 'production', table: () => db.wasteRecords.toArray(), cols: [{ header: 'Ref', key: 'refNo' }, { header: 'Dept', key: 'department' }, { header: 'Category', key: 'category' }, { header: 'Qty', key: 'quantity' }, { header: 'Unit', key: 'unit' }, { header: 'Reason', key: 'reason' }] },
  { id: 'r5', title: 'Rework Summary Report', category: 'production', table: () => db.reworkOrders.toArray(), cols: [{ header: 'Ref', key: 'refNo' }, { header: 'Order', key: 'productionOrderRef' }, { header: 'Reason', key: 'defectReason' }, { header: 'Qty', key: 'quantity' }, { header: 'Recovered', key: 'recoveredQty' }, { header: 'Status', key: 'status' }] },
  { id: 'r6', title: 'Raw Material Inventory Register', category: 'inventory', table: () => db.materialLots.toArray(), cols: [{ header: 'Lot', key: 'refNo' }, { header: 'Material', key: 'productName' }, { header: 'Warehouse', key: 'warehouseName' }, { header: 'Physical', key: 'physicalQty' }, { header: 'Available', key: 'availableQty' }, { header: 'Unit', key: 'unit' }, { header: 'QC Status', key: 'qualityStatus' }] },
  { id: 'r7', title: 'Fabric Roll Register', category: 'inventory', table: () => db.fabricRolls.toArray(), cols: [{ header: 'Roll ID', key: 'refNo' }, { header: 'Product', key: 'productName' }, { header: 'Shade Lot', key: 'shadeLotRef' }, { header: 'Length (m)', key: 'lengthM' }, { header: 'Weight (kg)', key: 'netWeightKg' }, { header: 'Grade', key: 'grade' }, { header: 'Status', key: 'stockStatus' }] },
  { id: 'r8', title: 'Stock Movement Register', category: 'inventory', table: () => db.stockMovements.limit(250).toArray(), cols: [{ header: 'Ref', key: 'refNo' }, { header: 'Type', key: 'movementType' }, { header: 'Product', key: 'productName' }, { header: 'Lot', key: 'lotRef' }, { header: 'Qty', key: 'quantity' }, { header: 'Date', key: 'movementDate' }] },
  { id: 'r9', title: 'Purchase Order Register', category: 'procurement', table: () => db.purchaseOrders.toArray(), cols: [{ header: 'PO Ref', key: 'refNo' }, { header: 'Supplier', key: 'supplierName' }, { header: 'Material', key: 'materialName' }, { header: 'Ordered', key: 'orderedQty' }, { header: 'Received', key: 'receivedQty' }, { header: 'Status', key: 'status' }] },
  { id: 'r10', title: 'Goods Receipt Register', category: 'procurement', table: () => db.goodsReceipts.toArray(), cols: [{ header: 'GRN', key: 'refNo' }, { header: 'PO', key: 'purchaseOrderRef' }, { header: 'Supplier', key: 'supplierName' }, { header: 'Received', key: 'receivedQty' }, { header: 'Accepted', key: 'acceptedQty' }, { header: 'Status', key: 'status' }] },
  { id: 'r11', title: 'Job Work Reconciliation', category: 'procurement', table: () => db.jobWorkOrders.toArray(), cols: [{ header: 'JW Ref', key: 'refNo' }, { header: 'Vendor', key: 'vendorName' }, { header: 'Type', key: 'jobWorkType' }, { header: 'Issued', key: 'issuedQty' }, { header: 'Returned Good', key: 'returnedGoodQty' }, { header: 'Status', key: 'status' }] },
  { id: 'r12', title: 'Quality Inspection Register', category: 'quality', table: () => db.qualityInspections.toArray(), cols: [{ header: 'QC Ref', key: 'refNo' }, { header: 'Type', key: 'inspectionType' }, { header: 'Item', key: 'productName' }, { header: 'Score', key: 'defectScore' }, { header: 'Result', key: 'result' }, { header: 'Date', key: 'inspectionDate' }] },
  { id: 'r13', title: 'Shade Lot Report', category: 'quality', table: () => db.shadeLots.toArray(), cols: [{ header: 'Shade Ref', key: 'refNo' }, { header: 'Product', key: 'productName' }, { header: 'Colour', key: 'colourRef' }, { header: 'Batch', key: 'processingBatchRef' }, { header: 'Rolls', key: 'rollCount' }, { header: 'Status', key: 'status' }] },
  { id: 'r14', title: 'Quality Holds Register', category: 'quality', table: () => db.qualityHolds.toArray(), cols: [{ header: 'Hold Ref', key: 'refNo' }, { header: 'Item', key: 'itemName' }, { header: 'Lot', key: 'lotRef' }, { header: 'Reason', key: 'reason' }, { header: 'Disposition', key: 'proposedDisposition' }, { header: 'Status', key: 'status' }] },
  { id: 'r15', title: 'Machine Utilization & Status', category: 'machines', table: () => db.machines.toArray(), cols: [{ header: 'Machine', key: 'refNo' }, { header: 'Name', key: 'name' }, { header: 'Dept', key: 'department' }, { header: 'Status', key: 'operationalStatus' }, { header: 'Run Min', key: 'runningMinutesToday' }, { header: 'DT Min', key: 'downtimeMinutesToday' }] },
  { id: 'r16', title: 'Machine Downtime Report', category: 'machines', table: () => db.machineDowntime.toArray(), cols: [{ header: 'Ref', key: 'refNo' }, { header: 'Machine', key: 'machineRef' }, { header: 'Category', key: 'category' }, { header: 'Shift', key: 'shift' }, { header: 'Duration (m)', key: 'durationMinutes' }, { header: 'Status', key: 'status' }] },
  { id: 'r17', title: 'Maintenance Schedule Report', category: 'machines', table: () => db.maintenanceRecords.toArray(), cols: [{ header: 'Ref', key: 'refNo' }, { header: 'Machine', key: 'machineRef' }, { header: 'Category', key: 'category' }, { header: 'Issue', key: 'issue' }, { header: 'Start', key: 'scheduledStart' }, { header: 'Status', key: 'status' }] },
  { id: 'r18', title: 'Sales Invoice Register', category: 'finance', table: () => db.invoices.toArray(), cols: [{ header: 'Invoice', key: 'refNo' }, { header: 'Customer', key: 'customerName' }, { header: 'Date', key: 'invoiceDate' }, { header: 'Due', key: 'dueDate' }, { header: 'Total (paise)', key: 'grandTotalPaise' }, { header: 'Status', key: 'status' }] },
  { id: 'r19', title: 'Production Cost Sheet Register', category: 'finance', table: () => db.productionCostSheets.toArray(), cols: [{ header: 'Sheet', key: 'refNo' }, { header: 'Order', key: 'productionOrderRef' }, { header: 'Product', key: 'productName' }, { header: 'Good Out', key: 'acceptedGoodOutput' }, { header: 'Total (paise)', key: 'totalCostPaise' }, { header: 'Status', key: 'status' }] },
  { id: 'r20', title: 'Manufacturing Expense Register', category: 'finance', table: () => db.expenses.toArray(), cols: [{ header: 'Ref', key: 'refNo' }, { header: 'Category', key: 'category' }, { header: 'Cost Type', key: 'costType' }, { header: 'Dept', key: 'department' }, { header: 'Date', key: 'expenseDate' }, { header: 'Status', key: 'status' }] },
];

const CATEGORIES = [
  { id: 'all', label: 'All Reports' },
  { id: 'production', label: 'Production' },
  { id: 'inventory', label: 'Inventory' },
  { id: 'procurement', label: 'Procurement' },
  { id: 'quality', label: 'Quality' },
  { id: 'machines', label: 'Machines' },
  { id: 'finance', label: 'Financial' },
];

export const ReportsCenterPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const cat = params.get('category') || 'all';
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = useMemo(
    () => (cat === 'all' ? REPORT_DEFS : REPORT_DEFS.filter((r) => r.category === cat)),
    [cat]
  );

  const runExport = async (rep: ReportDef, format: 'csv' | 'excel' | 'pdf') => {
    setBusyId(rep.id);
    try {
      const data = await rep.table();
      const slug = rep.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      if (format === 'csv') exportToCSV(slug, rep.cols, data);
      else if (format === 'excel') await exportToExcel(slug, rep.title, rep.cols, data);
      else await exportToPDF(slug, rep.title, rep.cols, data.slice(0, 150));
      toast.success(`${rep.title} exported as ${format.toUpperCase()} (${data.length} records)`);
    } catch {
      toast.error('Export failed');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Intelligence & Reports Centre"
        description="Live manufacturing, inventory, procurement, quality, machinery, and financial reports generated directly from persistent IndexedDB records."
      />

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setParams(c.id === 'all' ? {} : { category: c.id })}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
              cat === c.id ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-secondary'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((rep) => (
          <div key={rep.id} className="flex flex-col justify-between rounded-lg border bg-card p-4 shadow-sm">
            <div>
              <span className="rounded bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">
                {rep.category}
              </span>
              <h3 className="mt-2 font-heading text-sm font-semibold">{rep.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {rep.cols.length} structured columns · Live IndexedDB query
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t pt-3">
              <button
                type="button"
                disabled={busyId === rep.id}
                onClick={() => runExport(rep, 'csv')}
                className="inline-flex items-center gap-1 rounded border bg-background px-2.5 py-1 text-xs font-medium hover:bg-secondary disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </button>
              <button
                type="button"
                disabled={busyId === rep.id}
                onClick={() => runExport(rep, 'excel')}
                className="inline-flex items-center gap-1 rounded border bg-background px-2.5 py-1 text-xs font-medium hover:bg-secondary disabled:opacity-50"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
              </button>
              <button
                type="button"
                disabled={busyId === rep.id}
                onClick={() => runExport(rep, 'pdf')}
                className="inline-flex items-center gap-1 rounded border bg-background px-2.5 py-1 text-xs font-medium hover:bg-secondary disabled:opacity-50"
              >
                <FileText className="h-3.5 w-3.5" /> PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
