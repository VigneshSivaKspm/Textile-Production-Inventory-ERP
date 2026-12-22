import React from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '@/database/db';
import { EntityModulePage } from '@/components/common/EntityModulePage';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatINR, formatINRCompact, formatQty, rupeesToPaise } from '@/utils/format';

const mono = (v: string) => <span className="font-mono text-xs font-medium">{v}</span>;
const badge = (v: string) => <StatusBadge status={v} />;

/* -------------------- SALES & PRODUCT MANAGEMENT -------------------- */
export const CustomersPage = () => (
  <EntityModulePage
    title="Customers"
    description="B2B textile buyer directory with credit limits, payment terms, categories, and city coverage."
    table={db.customers}
    refPrefix="CUS"
    filterField="status"
    filterOptions={['Active', 'On Hold']}
    createButtonLabel="New Customer"
    kpis={[
      { label: 'Total Customers', value: (r) => r.length, accent: 'steel' },
      { label: 'Active Accounts', value: (r) => r.filter((x) => x.status === 'Active').length, accent: 'success' },
      { label: 'Credit Exposure Cap', value: (r) => formatINRCompact(r.reduce((s, x) => s + (x.creditLimitPaise || 0), 0)), accent: 'info' },
      { label: 'On Hold', value: (r) => r.filter((x) => x.status === 'On Hold').length, accent: 'warning' },
    ]}
    columns={[
      { accessorKey: 'refNo', header: 'ID', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'name', header: 'Customer Name' },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'city', header: 'City' },
      { accessorKey: 'contactPerson', header: 'Contact' },
      { accessorKey: 'paymentTermsDays', header: 'Terms', cell: (c) => `Net ${c.getValue()}d` },
      { accessorKey: 'creditLimitPaise', header: 'Credit Limit', cell: (c) => <span className="tabular-nums">{formatINRCompact(c.getValue())}</span> },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
    formFields={[
      { name: 'name', label: 'Customer Business Name', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'select', required: true, options: ['Garment Manufacturer', 'Fabric Wholesaler', 'Textile Exporter', 'Domestic Distributor', 'Fashion Brand', 'Industrial Textile Buyer'] },
      { name: 'contactPerson', label: 'Contact Person', type: 'text', required: true },
      { name: 'city', label: 'City', type: 'text', required: true },
      { name: 'email', label: 'Example Email', type: 'text', defaultValue: 'buyer@example.com' },
      { name: 'phone', label: 'Masked Phone', type: 'text', defaultValue: '+91 98400 0000X' },
      { name: 'paymentTermsDays', label: 'Payment Terms (Days)', type: 'number', defaultValue: 30 },
      { name: 'creditLimitRupees', label: 'Credit Limit (INR)', type: 'number', defaultValue: 500000 },
    ]}
    transformCreate={(v) => ({
      creditLimitPaise: rupeesToPaise(v.creditLimitRupees || 0),
      state: 'Tamil Nadu',
      postalCode: '641001',
      billingAddress: v.city || '',
      shippingAddress: v.city || '',
      preferredCategories: ['Cotton Poplin'],
      accountExecutive: 'M. Deepa',
      status: 'Active',
    })}
  />
);

export const EnquiriesPage = () => (
  <EntityModulePage
    title="Customer Enquiries"
    description="Track incoming textile buyer requirements, fabric specs, target rates, and sample requests."
    table={db.enquiries}
    refPrefix="ENQ"
    filterField="status"
    filterOptions={['New', 'Requirement Review', 'Sample Required', 'Sample Development', 'Quotation Prepared', 'Negotiation', 'Approved', 'Converted', 'Lost']}
    createButtonLabel="New Enquiry"
    columns={[
      { accessorKey: 'refNo', header: 'Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'customerName', header: 'Customer' },
      { accessorKey: 'enquiryDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'specificationSummary', header: 'Specification' },
      { accessorKey: 'quantity', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'deliveryDate', header: 'Delivery', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'assignedTo', header: 'Owner' },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
    formFields={[
      { name: 'customerName', label: 'Customer Name', type: 'text', required: true },
      { name: 'productCategory', label: 'Product Category', type: 'text', defaultValue: 'Finished Woven Fabric' },
      { name: 'specificationSummary', label: 'Fabric Specification', type: 'text', required: true },
      { name: 'composition', label: 'Composition', type: 'text', defaultValue: '100% Cotton' },
      { name: 'quantity', label: 'Required Quantity', type: 'number', required: true, defaultValue: 2000 },
      { name: 'unit', label: 'Unit', type: 'select', options: ['m', 'kg'], defaultValue: 'm' },
      { name: 'deliveryDate', label: 'Requested Delivery', type: 'date', required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['New', 'Requirement Review', 'Sample Required'], defaultValue: 'New' },
    ]}
    transformCreate={() => ({ customerId: 'CUST-001', enquiryDate: new Date().toISOString().slice(0, 10), targetRatePaise: 15000, sampleRequired: true, assignedTo: 'M. Deepa' })}
  />
);

export const QuotationsPage = () => (
  <EntityModulePage
    title="Customer Quotations"
    description="Commercial yarn and fabric quotations with packing, freight, illustrative tax, and approval status."
    table={db.quotations}
    refPrefix="QUO"
    filterField="status"
    filterOptions={['Draft', 'Internal Review', 'Prepared', 'Shared Manually', 'Negotiation', 'Approved', 'Rejected', 'Converted']}
    createButtonLabel="New Quotation"
    columns={[
      { accessorKey: 'refNo', header: 'Quote Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'customerName', header: 'Customer' },
      { accessorKey: 'productName', header: 'Product' },
      { accessorKey: 'quantity', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'unitRatePaise', header: 'Rate', cell: (c) => formatINR(c.getValue(), 2) },
      { accessorKey: 'grandTotalPaise', header: 'Grand Total', cell: (c) => <span className="font-semibold tabular-nums">{formatINR(c.getValue(), 0)}</span> },
      { accessorKey: 'validityDate', header: 'Valid Till', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const SpecificationsPage = () => (
  <EntityModulePage
    title="Fabric Specifications"
    description="Technical construction, GSM, width, composition, and finish parameters for textile products."
    table={db.products}
    filterRows={(r) => r.filter((p) => p.productType === 'fabric')}
    filterField="category"
    filterOptions={['Woven Greige Fabric', 'Knitted Greige Fabric', 'Dyed Fabric', 'Printed Fabric', 'Finished Woven Fabric', 'Finished Knitted Fabric']}
    filterLabel="Category"
    columns={[
      { accessorKey: 'code', header: 'Code', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'name', header: 'Fabric Name' },
      { accessorKey: 'construction', header: 'Construction' },
      { accessorKey: 'composition', header: 'Composition' },
      { accessorKey: 'gsm', header: 'GSM', cell: (c) => `${c.getValue() || '—'}` },
      { accessorKey: 'widthCm', header: 'Width', cell: (c) => `${c.getValue() || '—'} cm` },
      { accessorKey: 'colour', header: 'Colour' },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const ProductsPage = () => (
  <EntityModulePage
    title="Product Catalogue"
    description="Central master for raw cotton, fibres, yarns, greige fabrics, finished fabrics, packing, and recoverable scrap."
    table={db.products}
    refPrefix="PRD"
    filterField="category"
    filterOptions={['Raw Cotton', 'Fibre', 'Yarn', 'Woven Greige Fabric', 'Knitted Greige Fabric', 'Dyed Fabric', 'Finished Woven Fabric', 'Finished Knitted Fabric', 'Processing Materials', 'Packing Materials', 'Scrap and By-Products']}
    filterLabel="Category"
    createButtonLabel="New Product"
    columns={[
      { accessorKey: 'code', header: 'Code', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'name', header: 'Product Name' },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'composition', header: 'Composition' },
      { accessorKey: 'stockUnit', header: 'Unit' },
      { accessorKey: 'standardCostPaise', header: 'Std Cost', cell: (c) => formatINR(c.getValue(), 2) },
      { accessorKey: 'sellingRatePaise', header: 'Selling Rate', cell: (c) => formatINR(c.getValue(), 2) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
    formFields={[
      { name: 'name', label: 'Product Name', type: 'text', required: true },
      { name: 'code', label: 'Product Code', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'select', required: true, options: ['Yarn', 'Raw Cotton', 'Fibre', 'Finished Woven Fabric', 'Finished Knitted Fabric', 'Processing Materials'] },
      { name: 'composition', label: 'Composition', type: 'text', defaultValue: '100% Cotton' },
      { name: 'stockUnit', label: 'Stock Unit', type: 'select', options: ['kg', 'm', 'pcs'], defaultValue: 'kg' },
      { name: 'costRupees', label: 'Standard Cost (INR)', type: 'number', defaultValue: 220 },
    ]}
    transformCreate={(v) => ({
      productType: (v.category === 'Yarn' ? 'yarn' : String(v.category).includes('Fabric') ? 'fabric' : 'material') as 'material' | 'yarn' | 'fabric',
      purchaseUnit: v.stockUnit || 'kg',
      salesUnit: v.stockUnit || 'kg',
      standardCostPaise: rupeesToPaise(v.costRupees || 0),
      sellingRatePaise: rupeesToPaise((v.costRupees || 0) * 1.2),
      minStock: 500, reorderLevel: 1200, safetyStock: 400, leadTimeDays: 7,
      rollTracked: String(v.category).includes('Fabric'), batchTracked: true, inspectionRequired: true,
    })}
  />
);

export const SamplesPage = () => (
  <EntityModulePage
    title="Sample Development"
    description="Manage yarn samples, fabric swatches, lab shade samples, and customer approval revisions."
    table={db.samples}
    refPrefix="SMP"
    filterField="status"
    filterOptions={['Requested', 'Under Development', 'Ready', 'Shared Manually', 'Revision Required', 'Approved', 'Rejected']}
    columns={[
      { accessorKey: 'refNo', header: 'Sample Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'customerName', header: 'Customer' },
      { accessorKey: 'productName', header: 'Product' },
      { accessorKey: 'sampleType', header: 'Type' },
      { accessorKey: 'colourShade', header: 'Shade' },
      { accessorKey: 'requiredDate', header: 'Required', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'assignedDepartment', header: 'Dept' },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const SalesOrdersPage = () => (
  <EntityModulePage
    title="Sales Orders"
    description="Confirmed customer textile orders linked to finished goods allocation, production demand, and dispatch tracking."
    table={db.salesOrders}
    refPrefix="SO"
    filterField="status"
    filterOptions={['Confirmed', 'Material Planning', 'Production Planned', 'In Production', 'Quality Inspection', 'Finished Goods Ready', 'Partially Dispatched', 'Fully Dispatched', 'Completed']}
    createButtonLabel="New Sales Order"
    kpis={[
      { label: 'Total Orders', value: (r) => r.length, accent: 'steel' },
      { label: 'Order Value', value: (r) => formatINRCompact(r.reduce((s, x) => s + (x.orderValuePaise || 0), 0)), accent: 'info' },
      { label: 'In Production', value: (r) => r.filter((x) => x.status === 'In Production').length, accent: 'copper' },
      { label: 'Completed', value: (r) => r.filter((x) => x.status === 'Completed' || x.status === 'Fully Dispatched').length, accent: 'success' },
    ]}
    columns={[
      { accessorKey: 'refNo', header: 'SO Number', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'customerName', header: 'Customer' },
      { accessorKey: 'productName', header: 'Product' },
      { accessorKey: 'orderedQty', header: 'Ordered', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'allocatedQty', header: 'Allocated', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'dispatchedQty', header: 'Dispatched', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'orderValuePaise', header: 'Value', cell: (c) => <span className="tabular-nums font-medium">{formatINRCompact(c.getValue())}</span> },
      { accessorKey: 'deliveryDate', header: 'Delivery', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
    formFields={[
      { name: 'customerName', label: 'Customer', type: 'text', required: true },
      { name: 'productName', label: 'Product', type: 'text', required: true },
      { name: 'orderedQty', label: 'Ordered Quantity', type: 'number', required: true, defaultValue: 3000 },
      { name: 'unit', label: 'Unit', type: 'select', options: ['m', 'kg'], defaultValue: 'm' },
      { name: 'rateRupees', label: 'Unit Rate (INR)', type: 'number', required: true, defaultValue: 185 },
      { name: 'deliveryDate', label: 'Delivery Date', type: 'date', required: true },
      { name: 'qualityGrade', label: 'Quality Grade', type: 'text', defaultValue: 'Grade A' },
      { name: 'status', label: 'Status', type: 'select', options: ['Confirmed', 'Material Planning'], defaultValue: 'Confirmed' },
    ]}
    transformCreate={(v) => ({
      customerId: 'CUST-001',
      productId: 'PRD-F-001',
      orderDate: new Date().toISOString().slice(0, 10),
      allocatedQty: 0,
      productionReqQty: v.orderedQty || 0,
      dispatchedQty: 0,
      unitRatePaise: rupeesToPaise(v.rateRupees || 0),
      orderValuePaise: Math.round((v.orderedQty || 0) * rupeesToPaise(v.rateRupees || 0)),
      paymentStatus: 'Unpaid' as const,
    })}
  />
);

export const DeliverySchedulePage = () => (
  <EntityModulePage
    title="Delivery Schedule"
    description="Chronological customer delivery commitments, remaining quantities, and fulfillment readiness."
    table={db.salesOrders}
    filterField="status"
    filterOptions={['Confirmed', 'In Production', 'Finished Goods Ready', 'Partially Dispatched', 'Fully Dispatched', 'Completed']}
    columns={[
      { accessorKey: 'deliveryDate', header: 'Target Delivery', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'refNo', header: 'SO Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'customerName', header: 'Customer' },
      { accessorKey: 'productName', header: 'Product' },
      { accessorKey: 'orderedQty', header: 'Ordered', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'dispatchedQty', header: 'Dispatched', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

/* -------------------- PRODUCTION PLANNING -------------------- */
export const ProductionOrdersPage = () => {
  const navigate = useNavigate();
  return (
    <EntityModulePage
      title="Production Orders"
      description="Central manufacturing orders linking customer demand, approved BOM versions, routing snapshots, and floor progress."
      table={db.productionOrders}
      refPrefix="PRD"
      filterField="status"
      filterOptions={['Planned', 'Awaiting Material', 'Released', 'Scheduled', 'In Progress', 'Quality Hold', 'Partially Completed', 'Completed', 'Closed']}
      createButtonLabel="New Production Order"
      onRowClick={(row) => navigate(`/production/orders/${row.id}`)}
      kpis={[
        { label: 'Total Orders', value: (r) => r.length, accent: 'steel' },
        { label: 'In Progress', value: (r) => r.filter((x) => x.status === 'In Progress').length, accent: 'info' },
        { label: 'Quality Hold', value: (r) => r.filter((x) => x.status === 'Quality Hold').length, accent: 'warning' },
        { label: 'Completed', value: (r) => r.filter((x) => x.status === 'Completed' || x.status === 'Closed').length, accent: 'success' },
      ]}
      columns={[
        { accessorKey: 'refNo', header: 'Order Ref', cell: (c) => mono(c.getValue()) },
        { accessorKey: 'salesOrderRef', header: 'Sales Order', cell: (c) => mono(c.getValue() || 'Stock') },
        { accessorKey: 'productName', header: 'Product' },
        { accessorKey: 'department', header: 'Dept' },
        { accessorKey: 'plannedQty', header: 'Planned', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
        { accessorKey: 'goodQty', header: 'Good', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
        { accessorKey: 'targetDate', header: 'Target Date', cell: (c) => formatDate(c.getValue()) },
        { accessorKey: 'currentOperation', header: 'Current Op' },
        { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
      ]}
      formFields={[
        { name: 'productName', label: 'Product', type: 'text', required: true },
        { name: 'department', label: 'Department', type: 'select', options: ['Spinning', 'Weaving', 'Knitting', 'Dyeing & Processing', 'Finishing'], defaultValue: 'Weaving' },
        { name: 'plannedQty', label: 'Planned Quantity', type: 'number', required: true, defaultValue: 2000 },
        { name: 'unit', label: 'Unit', type: 'select', options: ['m', 'kg'], defaultValue: 'm' },
        { name: 'targetDate', label: 'Target Completion', type: 'date', required: true },
        { name: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Normal', 'High', 'Urgent'], defaultValue: 'Normal' },
        { name: 'status', label: 'Status', type: 'select', options: ['Planned', 'Released'], defaultValue: 'Planned' },
      ]}
      transformCreate={() => ({
        productId: 'PRD-F-001', bomId: 'BOM-001', bomRef: 'BOM-0001-R01',
        routeId: 'RTE-001', routeRef: 'RTE-0001-R01', goodQty: 0, wipQty: 0, rejectedQty: 0,
        startDate: new Date().toISOString().slice(0, 10), currentOperation: 'Yarn Preparation',
        managerName: 'R. Sundaram', requiredGrade: 'Grade A',
      })}
    />
  );
};

export const BomPage = () => (
  <EntityModulePage
    title="Bill of Materials (BOM)"
    description="Versioned planning BOMs defining yarn, fibre, and material requirements with explicit allowances. Not certified chemical recipes."
    table={db.bomVersions}
    refPrefix="BOM"
    filterField="status"
    filterOptions={['Approved', 'Pending Review', 'Superseded']}
    columns={[
      { accessorKey: 'refNo', header: 'BOM Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productName', header: 'Product' },
      { accessorKey: 'bomType', header: 'Type' },
      { accessorKey: 'revision', header: 'Rev' },
      { accessorKey: 'baseOutputQty', header: 'Base Output', cell: (c) => formatQty(c.getValue(), c.row.original.baseOutputUnit, 0) },
      { accessorKey: 'expectedYieldPercent', header: 'Yield %', cell: (c) => `${c.getValue()}%` },
      { accessorKey: 'effectiveDate', header: 'Effective', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const RoutingPage = () => (
  <EntityModulePage
    title="Process Routing"
    description="High-level configurable textile manufacturing process routes across spinning, weaving, knitting, and finishing."
    table={db.processRoutes}
    filterField="routeType"
    filterOptions={['Spinning', 'Weaving', 'Knitting', 'Finished Fabric']}
    filterLabel="Route Type"
    columns={[
      { accessorKey: 'refNo', header: 'Route Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productName', header: 'Product' },
      { accessorKey: 'routeType', header: 'Route Type' },
      { accessorKey: 'revision', header: 'Rev' },
      { accessorKey: 'operations', header: 'Steps', cell: (c) => `${(c.getValue() as any[])?.length || 0} operations` },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const WorkOrdersPage = () => (
  <EntityModulePage
    title="Work Orders"
    description="Operation-level work orders assigned to machines, shifts, supervisors, and operators."
    table={db.workOrders}
    refPrefix="WO"
    filterField="status"
    filterOptions={['Pending', 'Awaiting Input', 'Ready', 'Assigned', 'Setup', 'Running', 'Quality Hold', 'Completed']}
    columns={[
      { accessorKey: 'refNo', header: 'WO Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productionOrderRef', header: 'Parent Order', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'operationName', header: 'Operation' },
      { accessorKey: 'department', header: 'Dept' },
      { accessorKey: 'machineRef', header: 'Machine', cell: (c) => mono(c.getValue() || '—') },
      { accessorKey: 'shift', header: 'Shift' },
      { accessorKey: 'plannedOutputQty', header: 'Planned', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'actualOutputQty', header: 'Actual', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const JobCardsPage = () => (
  <EntityModulePage
    title="Job Cards"
    description="Printable shop-floor job cards referencing approved specifications, machines, shifts, and output tracking."
    table={db.workOrders}
    filterField="department"
    filterOptions={['Spinning', 'Weaving', 'Knitting', 'Dyeing & Processing', 'Finishing']}
    filterLabel="Department"
    columns={[
      { accessorKey: 'refNo', header: 'Job Card', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productionOrderRef', header: 'Order', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productName', header: 'Product' },
      { accessorKey: 'operatorName', header: 'Operator' },
      { accessorKey: 'shift', header: 'Shift' },
      { accessorKey: 'plannedStart', header: 'Start', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'wasteQty', header: 'Waste', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

/* -------------------- MANUFACTURING -------------------- */
const makeDeptProdPage = (title: string, desc: string, dept?: string) => () => (
  <EntityModulePage
    title={title}
    description={desc}
    table={db.productionEntries}
    refPrefix="PE"
    filterRows={dept ? (r) => r.filter((x) => x.department === dept) : undefined}
    filterField="shift"
    filterOptions={['Shift A', 'Shift B', 'Shift C', 'General']}
    filterLabel="Shift"
    createButtonLabel="Record Production"
    columns={[
      { accessorKey: 'refNo', header: 'Entry Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productionDate', header: 'Date', cell: (c) => formatDate(c.getValue()) },
      { accessorKey: 'department', header: 'Dept' },
      { accessorKey: 'shift', header: 'Shift' },
      { accessorKey: 'machineRef', header: 'Machine', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'operatorName', header: 'Operator' },
      { accessorKey: 'goodOutputQty', header: 'Good Out', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'rejectedQty', header: 'Rejected', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'wasteQty', header: 'Waste', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
    formFields={[
      { name: 'department', label: 'Department', type: 'select', options: ['Spinning', 'Weaving', 'Knitting', 'Dyeing & Processing', 'Finishing'], defaultValue: dept || 'Weaving' },
      { name: 'shift', label: 'Shift', type: 'select', options: ['Shift A', 'Shift B', 'Shift C'], defaultValue: 'Shift A' },
      { name: 'machineRef', label: 'Machine Ref', type: 'text', required: true, defaultValue: 'WEA-01' },
      { name: 'operatorName', label: 'Operator Name', type: 'text', required: true, defaultValue: 'R. Muthu' },
      { name: 'goodOutputQty', label: 'Good Output Qty', type: 'number', required: true, defaultValue: 220 },
      { name: 'rejectedQty', label: 'Rejected Qty', type: 'number', defaultValue: 4 },
      { name: 'wasteQty', label: 'Waste Qty', type: 'number', defaultValue: 6 },
      { name: 'unit', label: 'Unit', type: 'select', options: ['m', 'kg'], defaultValue: dept === 'Spinning' || dept === 'Knitting' ? 'kg' : 'm' },
    ]}
    transformCreate={(v) => ({
      productionDate: new Date().toISOString().slice(0, 10),
      productionOrderId: 'PRDORD-001', productionOrderRef: 'PRD-2026-0001',
      workOrderId: 'WO-001', workOrderRef: 'WO-2026-0001', machineId: 'MCH-001',
      inputQty: (v.goodOutputQty || 0) + (v.rejectedQty || 0) + (v.wasteQty || 0),
      plannedQty: v.goodOutputQty || 200, grossOutputQty: (v.goodOutputQty || 0) + (v.rejectedQty || 0),
      reworkQty: 0, runningMinutes: 420, setupMinutes: 25, downtimeMinutes: 15, status: 'Approved',
    })}
  />
);

export const SpinningPage = makeDeptProdPage('Spinning Production', 'Track yarn spinning output, cone lots, waste, and shift yield (demo records only).', 'Spinning');
export const WeavingPage = makeDeptProdPage('Weaving Production', 'Record loom shift output, greige fabric production, and loom downtime.', 'Weaving');
export const KnittingPage = makeDeptProdPage('Knitting Production', 'Record circular knitting batch output, yarn lot consumption, and waste.', 'Knitting');
export const ProcessingPage = makeDeptProdPage('Dyeing & Processing', 'Operational tracking for dyeing and processing batches (no chemical instructions).', 'Dyeing & Processing');
export const FinishingPage = makeDeptProdPage('Finishing Operations', 'Fabric drying, finishing, compaction, and roll winding records.', 'Finishing');
export const DailyProductionPage = makeDeptProdPage('Daily Production Recording', 'Centralized daily manufacturing output ledger separating good, rejected, rework, and waste.');
export const ShiftProductionPage = makeDeptProdPage('Shift Production Recording', 'Shift-wise production performance across all textile manufacturing departments.');

export const WipPage = () => (
  <EntityModulePage
    title="Work-in-Progress (WIP)"
    description="Track intermediate inventory by operation, batch lineage, location, quality clearance, and aging."
    table={db.wipLots}
    filterField="qualityStatus"
    filterOptions={['Pending', 'Accepted', 'Quality Hold', 'Rework']}
    filterLabel="Quality"
    columns={[
      { accessorKey: 'refNo', header: 'WIP Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productionOrderRef', header: 'Order', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productName', header: 'Product' },
      { accessorKey: 'currentOperation', header: 'Current Op' },
      { accessorKey: 'quantity', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'location', header: 'Location' },
      { accessorKey: 'ageDays', header: 'Age', cell: (c) => `${c.getValue()}d` },
      { accessorKey: 'qualityStatus', header: 'Quality', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const ReworkPage = () => (
  <EntityModulePage
    title="Rework Management"
    description="Track defect rework orders without double-counting recovered quantities as new production."
    table={db.reworkOrders}
    filterField="status"
    filterOptions={['Open', 'In Progress', 'Completed']}
    columns={[
      { accessorKey: 'refNo', header: 'Rework Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productionOrderRef', header: 'Order', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'lotRef', header: 'Lot', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'defectReason', header: 'Defect Reason' },
      { accessorKey: 'quantity', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'recoveredQty', header: 'Recovered', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'estimatedCostPaise', header: 'Est Cost', cell: (c) => formatINR(c.getValue(), 0) },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);

export const WastePage = () => (
  <EntityModulePage
    title="Waste & Scrap Management"
    description="Record fibre waste, yarn waste, roll-end waste, processing loss, and recoverable scrap by department."
    table={db.wasteRecords}
    filterField="department"
    filterOptions={['Spinning', 'Weaving', 'Knitting', 'Dyeing & Processing', 'Finishing']}
    filterLabel="Department"
    columns={[
      { accessorKey: 'refNo', header: 'Ref', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'productionOrderRef', header: 'Order', cell: (c) => mono(c.getValue()) },
      { accessorKey: 'department', header: 'Dept' },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'quantity', header: 'Qty', cell: (c) => formatQty(c.getValue(), c.row.original.unit, 0) },
      { accessorKey: 'recoverable', header: 'Recoverable', cell: (c) => (c.getValue() ? 'Yes' : 'No') },
      { accessorKey: 'reason', header: 'Reason' },
      { accessorKey: 'status', header: 'Status', cell: (c) => badge(c.getValue()) },
    ]}
  />
);
