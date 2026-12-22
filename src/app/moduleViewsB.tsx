import React from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '@/database/db';
import { EntityModulePage } from '@/components/common/EntityModulePage';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatDateTime, formatINR, formatINRCompact, formatQty } from '@/utils/format';

const mono = (v: string) => <span className="font-mono text-xs font-medium">{v}</span>;
const badge = (v: string) => <StatusBadge status={v} />;

/* -------------------- INVENTORY & WAREHOUSES -------------------- */
const makeLotPage = (title: string, desc: string, filterFn?: (r: any[]) => any[]) => () => (
  <EntityModulePage
    title={title}
    description={desc}
    table={db.materialLots}
    filterRows={filterFn}
    filterField="qualityStatus"
    filterOptions={['Accepted', 'Inspection Pending', 'Quality Hold', 'Rejected']}
    filterLabel="QC Status"
    columns={[
      { accessorKey: 'refNo', header: 'Lot Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productName', header: 'Material' },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'warehouseName', header: 'Warehouse' },
      { accessorKey: 'physicalQty', header: 'Physical', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'reservedQty', header: 'Reserved', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'availableQty', header: 'Available', cell: (c) => <span className="font-semibold tabular-nums">{formatQty(c.getValue(), c.row.original.unit, 0)}</span> },
      { accessorKey: 'qualityStatus', header: 'QC Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const RawMaterialsPage = makeLotPage('Raw Material Inventory', 'Physical, reserved, held, and eligible available raw materials across warehouses.');
export const YarnInventoryPage = makeLotPage('Yarn Inventory', 'Lot-tracked yarn stock with actual net weights, cone counts, and warehouse allocation.', (r) => r.filter((x) => x.category === 'Yarn'));
export const ProcessingMaterialsPage = makeLotPage('Processing Materials Inventory', 'Business inventory records for fictional processing materials with expiry tracking.', (r) => r.filter((x) => x.category === 'Processing Materials'));

const makeRollPage = (title: string, desc: string, filterFn?: (r: any[]) => any[]) => () => {
  const navigate = useNavigate();
  return (
    <EntityModulePage
      title={title}
      description={desc}
      table={db.fabricRolls}
      filterRows={filterFn}
      filterField="stockStatus"
      filterOptions={['Available', 'Reserved', 'Packed', 'Dispatched', 'Consumed', 'Rejected']}
      onRowClick={(row) => navigate(`/inventory/fabric-rolls/${row.id}`)}
      kpis={[
        { label: 'Total Rolls', value: (r) => r.length, accent: 'steel' },
        { label: 'Available', value: (r) => r.filter((x) => x.stockStatus === 'Available').length, accent: 'success' },
        { label: 'Grade A Rolls', value: (r) => r.filter((x) => x.grade === 'Grade A').length, accent: 'info' },
        { label: 'Total Length (m)', value: (r) => formatQty(r.reduce((s, x) => s + (x.lengthM || 0), 0), 'm', 0), accent: 'copper' },
      ]}
      columns={[
        { accessorKey: 'refNo', header: 'Roll ID', cell: (c) => mono(c.getValue()) },
        { accessorKey: 'productName', header: 'Fabric' },
        { accessorKey: 'shadeLotRef', header: 'Shade Lot', cell: (c) => mono(c.getValue()) },
        { accessorKey: 'lengthM', header: 'Length', cell: (c) => `${c.getValue()} m` },
        { accessorKey: 'netWeightKg', header: 'Weight', cell: (c) => `${c.getValue()} kg` },
        { accessorKey: 'gsm', header: 'GSM' },
        { accessorKey: 'grade', header: 'Grade' },
        { accessorKey: 'qualityStatus', header: 'QC', cell: (c) => badge(c.getValue()) },
        { accessorKey: 'stockStatus', header: 'Status', cell: (c) => badge(c.getValue()) },
      ]}
    />
  );
};

export const FabricRollsPage = makeRollPage('Fabric Roll Inventory', 'Click any roll to open its QR label, parent-child lineage, and split-roll tool.');
export const GreigeFabricPage = makeRollPage('Greige Fabric Inventory', 'Intermediate greige fabric rolls awaiting dyeing or finishing.', (r) => r.filter((x) => String(x.productName).toLowerCase().includes('greige')));
export const FinishedFabricPage = makeRollPage('Finished Fabric Inventory', 'Quality-approved finished fabric rolls eligible for allocation and packing.', (r) => r.filter((x) => !String(x.productName).toLowerCase().includes('greige') && x.qualityStatus === 'Accepted'));

export const ReservationsPage = () => (
  <EntityModulePage
    title="Material Reservations"
    description="Production-linked stock reservations preventing double allocation of eligible lots."
    table={db.materialReservations}
    filterField="status"
    filterOptions={['Reserved', 'Partially Reserved', 'Issued']}
    columns={[
      { accessorKey: 'refNo', header: 'Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productionOrderRef', header: 'Order', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productName', header: 'Material' },
      { accessorKey: 'lotRef', header: 'Lot', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'requiredQty', header: 'Required', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'reservedQty', header: 'Reserved', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'requiredDate', header: 'Required By', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const MaterialIssuesPage = () => (
  <EntityModulePage
    title="Material Issue"
    description="Issue eligible material lots to work orders. Material issue is tracked separately from actual consumption."
    table={db.materialIssues}
    refPrefix="ISS"
    filterField="status"
    filterOptions={['Issued', 'Consumed']}
    columns={[
      { accessorKey: 'refNo', header: 'Issue Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productionOrderRef', header: 'Order', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productName', header: 'Material' },
      { accessorKey: 'lotRef', header: 'Lot', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'issuedQty', header: 'Issued', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'consumedQty', header: 'Consumed', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'issueDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const MaterialReturnsPage = () => (
  <EntityModulePage
    title="Material Returns"
    description="Return unused unconsumed material from production floor back to warehouse stores."
    table={db.materialReturns}
    filterField="status"
    filterOptions={['Accepted', 'Inspection Pending']}
    columns={[
      { accessorKey: 'refNo', header: 'Return Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'issueRef', header: 'Orig Issue', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productName', header: 'Material' },
      { accessorKey: 'returnQty', header: 'Return Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'condition', header: 'Condition' },
      { accessorKey: 'destinationWarehouse', header: 'To Warehouse' },
      { accessorKey: 'returnDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const StockTransfersPage = () => (
  <EntityModulePage
    title="Stock Transfers"
    description="Inter-warehouse transfers tracking in-transit quantities explicitly."
    table={db.stockTransfers}
    filterField="status"
    filterOptions={['In Transit', 'Received']}
    columns={[
      { accessorKey: 'refNo', header: 'Transfer Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'sourceWarehouse', header: 'From' },
      { accessorKey: 'destinationWarehouse', header: 'To' },
      { accessorKey: 'productName', header: 'Material' },
      { accessorKey: 'quantity', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'dispatchDate', header: 'Dispatched', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const StockAdjustmentsPage = () => (
  <EntityModulePage
    title="Stock Adjustments"
    description="Historical movement ledger covering opening stock, adjustments, receipts, issues, and waste."
    table={db.stockMovements}
    filterField="movementType"
    filterOptions={['Purchase Receipt', 'Production Receipt', 'Material Issue', 'Material Consumption', 'Material Return', 'WIP Transfer', 'Warehouse Transfer', 'Sales Dispatch', 'Quality Hold', 'Waste']}
    filterLabel="Movement"
    columns={[
      { accessorKey: 'refNo', header: 'Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'movementType', header: 'Type' },
      { accessorKey: 'productName', header: 'Product' },
      { accessorKey: 'lotRef', header: 'Lot', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'warehouseName', header: 'Warehouse' },
      { accessorKey: 'quantity', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'movementDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
    ]}
  />
);

export const StockCountsPage = () => (
  <EntityModulePage
    title="Physical Stock Count"
    description="Reconcile system stock vs physically counted quantities before authorization."
    table={db.stockCounts}
    filterField="status"
    filterOptions={['Verified', 'Pending Approval', 'Approved']}
    columns={[
      { accessorKey: 'refNo', header: 'Count Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'warehouseName', header: 'Warehouse' },
      { accessorKey: 'productName', header: 'Material' },
      { accessorKey: 'systemQty', header: 'System', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'countedQty', header: 'Counted', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'differenceQty', header: 'Variance', cell: (c) => <span className={c.getValue() < 0 ? 'text-rose-600 font-semibold' : ''}>{c.getValue()}</span> },
      { accessorKey: 'countDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

/* -------------------- PROCUREMENT -------------------- */
export const SuppliersPage = () => (
  <EntityModulePage
    title="Suppliers"
    description="Directory of cotton traders, yarn suppliers, processing partners, packaging vendors, and logistics providers."
    table={db.suppliers}
    refPrefix="SUP"
    filterField="status"
    filterOptions={['Active', 'Under Review']}
    columns={[
      { accessorKey: 'refNo', header: 'ID', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'name', header: 'Supplier Name' },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'city', header: 'City' },
      { accessorKey: 'leadTimeDays', header: 'Lead Time', cell: (c) => `${c.getValue()}d` },
      { accessorKey: 'qualityRate', header: 'QC Rate', cell: (c) => `${c.getValue()}%` },
      { accessorKey: 'outstandingPayablePaise', header: 'Payable', cell: (c) => formatINRCompact(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const RequisitionsPage = () => (
  <EntityModulePage
    title="Purchase Requisitions"
    description="Material procurement requests generated manually or from MRP shortages."
    table={db.purchaseRequisitions}
    refPrefix="PRQ"
    filterField="status"
    filterOptions={['Draft', 'Submitted', 'Approved', 'Converted to PO']}
    columns={[
      { accessorKey: 'refNo', header: 'PR Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'materialName', header: 'Material' },
      { accessorKey: 'requiredQty', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'requiredByDate', header: 'Required By', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'estimatedTotalPaise', header: 'Est Value', cell: (c) => formatINRCompact(c.getValue()) },
      { accessorKey: 'priority', header: 'Priority', cell: (c) => badge(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const SupplierQuotesPage = () => (
  <EntityModulePage
    title="Supplier Quotations"
    description="Compare equivalent unit rates, transport, taxes, landed costs, and supplier lead times."
    table={db.supplierQuotes}
    filterField="status"
    filterOptions={['Received', 'Shortlisted', 'Selected', 'Rejected']}
    columns={[
      { accessorKey: 'refNo', header: 'Quote Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'supplierName', header: 'Supplier' },
      { accessorKey: 'materialName', header: 'Material' },
      { accessorKey: 'ratePaise', header: 'Unit Rate', cell: (c) => formatINR(c.getValue(), 2) },
      { accessorKey: 'landedTotalPaise', header: 'Landed Total', cell: (c) => formatINR(c.getValue(), 0) },
      { accessorKey: 'leadTimeDays', header: 'Lead Time', cell: (c) => `${c.getValue()}d` },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const PurchaseOrdersPage = () => (
  <EntityModulePage
    title="Purchase Orders"
    description="Procurement commitments (not physical inventory until Goods Receipt is recorded)."
    table={db.purchaseOrders}
    refPrefix="PO"
    filterField="status"
    filterOptions={['Approved', 'Ordered Manually', 'Partially Received', 'Received', 'Closed']}
    createButtonLabel="New Purchase Order"
    columns={[
      { accessorKey: 'refNo', header: 'PO Number', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'supplierName', header: 'Supplier' },
      { accessorKey: 'materialName', header: 'Material' },
      { accessorKey: 'orderedQty', header: 'Ordered', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'receivedQty', header: 'Received', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'totalValuePaise', header: 'Value', cell: (c) => formatINRCompact(c.getValue()) },
      { accessorKey: 'deliveryDate', header: 'Expected', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const GrnPage = () => (
  <EntityModulePage
    title="Goods Receipt Notes (GRN)"
    description="Record incoming material receipts with accepted/rejected quantities and internal lot references."
    table={db.goodsReceipts}
    refPrefix="GRN"
    filterField="status"
    filterOptions={['Inspection Pending', 'Accepted']}
    columns={[
      { accessorKey: 'refNo', header: 'GRN Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'purchaseOrderRef', header: 'PO Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'supplierName', header: 'Supplier' },
      { accessorKey: 'materialName', header: 'Material' },
      { accessorKey: 'receivedQty', header: 'Received', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'acceptedQty', header: 'Accepted', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'internalLot', header: 'Lot', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const SupplierReturnsPage = () => (
  <EntityModulePage
    title="Supplier Returns"
    description="Controlled vendor return records linked to original GRNs and supplier credit adjustments."
    table={db.supplierReturns}
    filterField="status"
    filterOptions={['Requested', 'Approved', 'Return Recorded', 'Credit Recorded']}
    columns={[
      { accessorKey: 'refNo', header: 'Return Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'supplierName', header: 'Supplier' },
      { accessorKey: 'grnRef', header: 'GRN', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'materialName', header: 'Material' },
      { accessorKey: 'returnQty', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'creditAmountPaise', header: 'Credit', cell: (c) => formatINR(c.getValue(), 0) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const JobWorkPage = () => (
  <EntityModulePage
    title="Outsourced Job Work"
    description="Track vendor-held material, outsourced weaving/knitting/dyeing/finishing returns, waste, and reconciliation."
    table={db.jobWorkOrders}
    refPrefix="JW"
    filterField="status"
    filterOptions={['Material Dispatched', 'With Vendor', 'Partially Returned', 'Returned', 'Completed']}
    columns={[
      { accessorKey: 'refNo', header: 'JW Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'jobWorkType', header: 'Type' },
      { accessorKey: 'vendorName', header: 'Vendor' },
      { accessorKey: 'materialName', header: 'Material' },
      { accessorKey: 'issuedQty', header: 'Issued', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'returnedGoodQty', header: 'Returned Good', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'expectedReturnDate', header: 'Due', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

/* -------------------- QUALITY MANAGEMENT -------------------- */
const makeQcPage = (title: string, desc: string, type: 'Incoming' | 'In-Process' | 'Fabric Roll') => () => (
  <EntityModulePage
    title={title}
    description={desc}
    table={db.qualityInspections}
    filterRows={(r) => r.filter((x) => x.inspectionType === type)}
    filterField="result"
    filterOptions={['Passed', 'Conditionally Accepted', 'Quality Hold', 'Rejected', 'Pending']}
    filterLabel="Result"
    columns={[
      { accessorKey: 'refNo', header: 'QC Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'sourceRef', header: 'Source', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productName', header: 'Product' },
      { accessorKey: 'lotOrRollRef', header: 'Lot / Roll', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'parameterSummary', header: 'Parameters' },
      { accessorKey: 'defectScore', header: 'Score' },
      { accessorKey: 'inspectionDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'result', header: 'Result', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const IncomingQualityPage = makeQcPage('Incoming Material Inspection', 'Inspect received raw materials and yarn lots prior to releasing into eligible stock.', 'Incoming');
export const InProcessQualityPage = makeQcPage('In-Process Inspection', 'Operation-level quality checkpoints across spinning, weaving, knitting, and processing.', 'In-Process');
export const FabricInspectionPage = makeQcPage('Fabric Roll Inspection', 'Configurable four-point-style demonstration defect scoring and grading for fabric rolls.', 'Fabric Roll');

export const QualityHoldsPage = () => (
  <EntityModulePage
    title="Quality Holds"
    description="Quarantined lots and rolls blocked from unrestricted issue or dispatch pending disposition."
    table={db.qualityHolds}
    filterField="status"
    filterOptions={['Open Hold', 'Under Review', 'Resolved']}
    columns={[
      { accessorKey: 'refNo', header: 'Hold Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'itemName', header: 'Item' },
      { accessorKey: 'lotRef', header: 'Lot / Roll', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'quantity', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'reason', header: 'Reason' },
      { accessorKey: 'proposedDisposition', header: 'Disposition' },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const CustomerComplaintsPage = () => (
  <EntityModulePage
    title="Customer Complaints"
    description="Post-dispatch quality investigations linked to sales orders, dispatches, and fabric roll lots."
    table={db.customerComplaints}
    filterField="status"
    filterOptions={['Reported', 'Under Investigation', 'Action Required', 'Resolved']}
    columns={[
      { accessorKey: 'refNo', header: 'Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'customerName', header: 'Customer' },
      { accessorKey: 'salesOrderRef', header: 'SO Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'reportedQty', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'assignedManager', header: 'Owner' },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

/* -------------------- MACHINERY & WORKFORCE -------------------- */
export const MachinesPage = () => (
  <EntityModulePage
    title="Machine Directory"
    description="Textile machinery catalogue with planning production rates, current assignments, and operational status."
    table={db.machines}
    filterField="operationalStatus"
    filterOptions={['Running', 'Setup', 'Available', 'Idle', 'Planned Stop', 'Maintenance', 'Breakdown']}
    filterLabel="Status"
    columns={[
      { accessorKey: 'refNo', header: 'Machine ID', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'name', header: 'Machine Name' },
      { accessorKey: 'department', header: 'Dept' },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'planningRatePerHour', header: 'Plan Rate', cell: (c) => `${c.getValue()} ${c.row.original.capacityUnit}/h` },
      { accessorKey: 'currentJobRef', header: 'Current Job', cell: (c) => mono(c.getValue() || '—') },
      { accessorKey: 'nextMaintenanceDate', header: 'Next Maint', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'operationalStatus', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const MachineAllocationPage = () => (
  <EntityModulePage
    title="Machine Allocation"
    description="Scheduled machine-to-work-order assignments across textile departments."
    table={db.machineSchedules}
    filterField="entryType"
    filterOptions={['Production', 'Setup', 'Maintenance']}
    filterLabel="Type"
    columns={[
      { accessorKey: 'refNo', header: 'Sched Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'machineRef', header: 'Machine', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'department', header: 'Dept' },
      { accessorKey: 'workOrderRef', header: 'Work Order', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productName', header: 'Product' },
      { accessorKey: 'startDate', header: 'Start', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'endDate', header: 'End', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'entryType', header: 'Type', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const MachineDowntimePage = () => (
  <EntityModulePage
    title="Machine Downtime"
    description="Track planned and unplanned downtime events separately with recorded lost minutes."
    table={db.machineDowntime}
    filterField="status"
    filterOptions={['Reported', 'In Progress', 'Resolved']}
    columns={[
      { accessorKey: 'refNo', header: 'Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'machineRef', header: 'Machine', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'department', header: 'Dept' },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'shift', header: 'Shift' },
      { accessorKey: 'durationMinutes', header: 'Minutes', cell: (c) => `${c.getValue()} min` },
      { accessorKey: 'planned', header: 'Planned', cell: (c) => (c.getValue() ? 'Yes' : 'Unplanned') },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const MaintenancePage = () => (
  <EntityModulePage
    title="Preventive & Corrective Maintenance"
    description="Schedule equipment servicing blocks reflected in production capacity planning."
    table={db.maintenanceRecords}
    filterField="status"
    filterOptions={['Scheduled', 'In Progress', 'Awaiting Parts', 'Completed']}
    columns={[
      { accessorKey: 'refNo', header: 'Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'machineRef', header: 'Machine', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'issue', header: 'Issue / Scope' },
      { accessorKey: 'scheduledStart', header: 'Start', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'estimatedCostPaise', header: 'Est Cost', cell: (c) => formatINR(c.getValue(), 0) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const EmployeesPage = () => (
  <EntityModulePage
    title="Employees"
    description="Fictional textile workforce directory with departments, skills, shift assignments, and compensation types."
    table={db.employees}
    filterField="department"
    filterOptions={['Spinning', 'Weaving', 'Knitting', 'Dyeing & Processing', 'Finishing', 'Quality Control', 'Maintenance', 'Stores', 'Packing & Dispatch']}
    filterLabel="Department"
    columns={[
      { accessorKey: 'refNo', header: 'Emp ID', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'designation', header: 'Designation' },
      { accessorKey: 'shift', header: 'Shift' },
      { accessorKey: 'compensationType', header: 'Pay Type' },
      { accessorKey: 'joiningDate', header: 'Joined', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const AttendancePage = () => (
  <EntityModulePage
    title="Attendance"
    description="Daily shift attendance tracking across all textile production units."
    table={db.attendance}
    filterField="status"
    filterOptions={['Present', 'Late', 'Absent', 'Leave', 'Partial Shift']}
    columns={[
      { accessorKey: 'date', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'employeeName', header: 'Employee' },
      { accessorKey: 'department', header: 'Dept' },
      { accessorKey: 'shift', header: 'Shift' },
      { accessorKey: 'checkIn', header: 'In', cell: (c) => c.getValue() || '—' },
      { accessorKey: 'checkOut', header: 'Out', cell: (c) => c.getValue() || '—' },
      { accessorKey: 'workingHours', header: 'Hours' },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const PieceRatesPage = () => (
  <EntityModulePage
    title="Piece-Rate Work Records"
    description="Attributable production quantity compensation records with quality acceptance checks."
    table={db.pieceRateRecords}
    filterField="status"
    filterOptions={['Submitted', 'Approved', 'Settled']}
    columns={[
      { accessorKey: 'refNo', header: 'Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'employeeName', header: 'Employee' },
      { accessorKey: 'workOrderRef', header: 'WO Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'operation', header: 'Operation' },
      { accessorKey: 'attributableQty', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'ratePaise', header: 'Rate', cell: (c) => formatINR(c.getValue(), 2) },
      { accessorKey: 'compensationPaise', header: 'Amount', cell: (c) => formatINR(c.getValue(), 0) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const StaffPaymentsPage = () => (
  <EntityModulePage
    title="Staff Payments"
    description="Local demonstration compensation payment records (no live salary transfers)."
    table={db.staffPayments}
    filterField="status"
    filterOptions={['Pending Approval', 'Paid Recorded']}
    columns={[
      { accessorKey: 'refNo', header: 'Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'employeeName', header: 'Employee' },
      { accessorKey: 'period', header: 'Period' },
      { accessorKey: 'approvedTotalPaise', header: 'Approved', cell: (c) => formatINR(c.getValue(), 0) },
      { accessorKey: 'paidAmountPaise', header: 'Paid', cell: (c) => formatINR(c.getValue(), 0) },
      { accessorKey: 'paymentDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

/* -------------------- LOGISTICS -------------------- */
export const PackingPage = () => (
  <EntityModulePage
    title="Fabric Roll Packing"
    description="Bale, poly roll, box, and pallet packing lists linked to traceable fabric rolls."
    table={db.packingRecords}
    filterField="status"
    filterOptions={['Packed', 'Ready for Dispatch', 'Dispatched']}
    columns={[
      { accessorKey: 'refNo', header: 'Packing Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'salesOrderRef', header: 'SO Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'customerName', header: 'Customer' },
      { accessorKey: 'packingType', header: 'Type' },
      { accessorKey: 'rollCount', header: 'Rolls' },
      { accessorKey: 'netWeightKg', header: 'Net Wt', cell: (c) => `${c.getValue()} kg` },
      { accessorKey: 'totalLengthM', header: 'Length', cell: (c) => `${c.getValue()} m` },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const DispatchPage = () => (
  <EntityModulePage
    title="Dispatch Planning & Delivery Challans"
    description="Record local dispatches, transport details, and delivery challans against allocated finished goods."
    table={db.dispatches}
    refPrefix="DSP"
    filterField="status"
    filterOptions={['Planned', 'Ready', 'Dispatch Recorded', 'In Transit — Manually Recorded', 'Delivered — Manually Recorded']}
    columns={[
      { accessorKey: 'refNo', header: 'Dispatch Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'challanRef', header: 'Challan', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'customerName', header: 'Customer' },
      { accessorKey: 'dispatchedQty', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'transportProvider', header: 'Transporter' },
      { accessorKey: 'vehicleRef', header: 'Vehicle', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'dispatchDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const SalesReturnsPage = () => (
  <EntityModulePage
    title="Sales Returns"
    description="Customer returns held in inspection prior to restocking or credit approval."
    table={db.salesReturns}
    filterField="status"
    filterOptions={['Requested', 'Inspection Pending', 'Accepted', 'Credit Approved']}
    columns={[
      { accessorKey: 'refNo', header: 'Return Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'customerName', header: 'Customer' },
      { accessorKey: 'dispatchRef', header: 'Dispatch', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'rollRef', header: 'Roll', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'returnedQty', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'creditAmountPaise', header: 'Credit', cell: (c) => formatINR(c.getValue(), 0) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

/* -------------------- FINANCE -------------------- */
export const InvoicesPage = () => (
  <EntityModulePage
    title="Sales Invoices"
    description="Illustrative GST-ready sales billing linked to sales orders and dispatches."
    table={db.invoices}
    refPrefix="INV"
    filterField="status"
    filterOptions={['Issued', 'Partially Paid', 'Paid', 'Overdue']}
    kpis={[
      { label: 'Total Invoiced', value: (r) => formatINRCompact(r.reduce((s, x) => s + (x.grandTotalPaise || 0), 0)), accent: 'steel' },
      { label: 'Collected', value: (r) => formatINRCompact(r.reduce((s, x) => s + (x.paidAmountPaise || 0), 0)), accent: 'success' },
      { label: 'Outstanding', value: (r) => formatINRCompact(r.reduce((s, x) => s + Math.max(0, (x.grandTotalPaise || 0) - (x.paidAmountPaise || 0)), 0)), accent: 'warning' },
      { label: 'Overdue Invoices', value: (r) => r.filter((x) => x.status === 'Overdue').length, accent: 'danger' },
    ]}
    columns={[
      { accessorKey: 'refNo', header: 'Invoice Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'customerName', header: 'Customer' },
      { accessorKey: 'salesOrderRef', header: 'SO Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'invoiceDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'dueDate', header: 'Due Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'grandTotalPaise', header: 'Grand Total', cell: (c) => <span className="font-semibold tabular-nums">{formatINR(c.getValue(), 0)}</span> },
      { accessorKey: 'paidAmountPaise', header: 'Paid', cell: (c) => formatINR(c.getValue(), 0) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const CustomerPaymentsPage = () => (
  <EntityModulePage
    title="Customer Payments"
    description="Local receivable receipts allocated against issued sales invoices (no live banking)."
    table={db.customerPayments}
    columns={[
      { accessorKey: 'refNo', header: 'Receipt Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'customerName', header: 'Customer' },
      { accessorKey: 'invoiceRef', header: 'Invoice', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'paymentDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'amountPaise', header: 'Amount', cell: (c) => <span className="font-semibold tabular-nums">{formatINR(c.getValue(), 0)}</span> },
      { accessorKey: 'method', header: 'Method' },
      { accessorKey: 'txRef', header: 'Reference', cell: (c) => mono(c.getValue()) },
    ]}
  />
);

export const SupplierBillsPage = () => (
  <EntityModulePage
    title="Supplier Bills"
    description="Accounts payable bills linked to purchase orders and goods receipts."
    table={db.supplierBills}
    filterField="status"
    filterOptions={['Approved', 'Partially Paid', 'Paid', 'Overdue']}
    columns={[
      { accessorKey: 'refNo', header: 'Bill Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'supplierName', header: 'Supplier' },
      { accessorKey: 'purchaseOrderRef', header: 'PO Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'billDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'dueDate', header: 'Due', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'totalPaise', header: 'Total', cell: (c) => formatINR(c.getValue(), 0) },
      { accessorKey: 'paidAmountPaise', header: 'Paid', cell: (c) => formatINR(c.getValue(), 0) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const SupplierPaymentsPage = () => (
  <EntityModulePage
    title="Supplier Payments"
    description="Recorded payable settlements allocated against approved supplier bills."
    table={db.supplierPayments}
    columns={[
      { accessorKey: 'refNo', header: 'Payment Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'supplierName', header: 'Supplier' },
      { accessorKey: 'billRef', header: 'Bill Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'paymentDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'amountPaise', header: 'Amount', cell: (c) => formatINR(c.getValue(), 0) },
      { accessorKey: 'method', header: 'Method' },
      { accessorKey: 'txRef', header: 'Reference', cell: (c) => mono(c.getValue()) },
    ]}
  />
);

export const ExpensesPage = () => (
  <EntityModulePage
    title="Manufacturing Expenses"
    description="Direct manufacturing, factory overhead, and general operating costs tracked separately."
    table={db.expenses}
    refPrefix="EXP"
    filterField="costType"
    filterOptions={['Direct Manufacturing', 'Factory Overhead', 'Operating Expense']}
    filterLabel="Cost Type"
    createButtonLabel="Record Expense"
    columns={[
      { accessorKey: 'refNo', header: 'Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'costType', header: 'Classification' },
      { accessorKey: 'department', header: 'Dept' },
      { accessorKey: 'vendorOrEmployee', header: 'Vendor' },
      { accessorKey: 'expenseDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'amountPaise', header: 'Amount', cell: (c) => formatINR(c.getValue(), 0) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
    formFields={[
      { name: 'category', label: 'Category', type: 'select', options: ['Power and Utilities', 'Machine Maintenance', 'Labour', 'Transportation', 'Spare Parts', 'Packing', 'Factory Rent'], defaultValue: 'Power and Utilities' },
      { name: 'costType', label: 'Cost Type', type: 'select', options: ['Direct Manufacturing', 'Factory Overhead', 'Operating Expense'], defaultValue: 'Factory Overhead' },
      { name: 'department', label: 'Department', type: 'select', options: ['Spinning', 'Weaving', 'Knitting', 'Dyeing & Processing', 'Finishing'], defaultValue: 'Weaving' },
      { name: 'vendorOrEmployee', label: 'Vendor / Payee', type: 'text', required: true },
      { name: 'amountRupees', label: 'Amount (INR)', type: 'number', required: true, defaultValue: 15000 },
      { name: 'expenseDate', label: 'Expense Date', type: 'date', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
    ]}
    transformCreate={(v) => ({
      amountPaise: Math.round((v.amountRupees || 0) * 100),
      paymentStatus: 'Paid' as const,
      status: 'Approved',
    })}
  />
);

/* -------------------- ADMINISTRATION -------------------- */
export const DocumentsPage = () => (
  <EntityModulePage
    title="Document Library"
    description="Centralized index of textile specifications, swatches, BOMs, job cards, inspection reports, and challans."
    table={db.documents}
    filterField="category"
    filterOptions={['Customer Specifications', 'Shade Approval Records', 'BOM Documents', 'Packing Lists']}
    columns={[
      { accessorKey: 'refNo', header: 'Doc Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'title', header: 'Title' },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'relatedRef', header: 'Linked Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'version', header: 'Rev' },
      { accessorKey: 'docDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'fileName', header: 'File' },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const ActivityHistoryPage = () => (
  <EntityModulePage
    title="Activity History (Local Audit Log)"
    description="Chronological log of local demonstration actions across all ERP modules. Not a regulatory audit system."
    table={db.activityLogs}
    columns={[
      { accessorKey: 'timestamp', header: 'Timestamp', cell: (c) => formatDateTime(c.getValue()) },
      { accessorKey: 'userName', header: 'User' },
      { accessorKey: 'module', header: 'Module' },
      { accessorKey: 'recordRef', header: 'Record Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'action', header: 'Action', cell: (c) => badge(c.getValue()) },
      { accessorKey: 'summary', header: 'Summary' },
    ]}
  />
);
