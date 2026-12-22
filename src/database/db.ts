import Dexie, { type Table } from 'dexie';
import type {
  Factory,
  Department,
  DemoUser,
  Customer,
  Enquiry,
  Product,
  SampleRecord,
  Quotation,
  SalesOrder,
  BomVersion,
  ProcessRoute,
  ProductionOrder,
  WorkOrder,
  ProductionEntry,
  WipLot,
  WasteRecord,
  ReworkOrder,
  Warehouse,
  MaterialLot,
  FabricRoll,
  StockMovement,
  MaterialReservation,
  MaterialIssue,
  MaterialReturn,
  StockTransfer,
  StockCount,
  Supplier,
  PurchaseRequisition,
  SupplierQuote,
  PurchaseOrder,
  GoodsReceipt,
  SupplierReturn,
  JobWorkOrder,
  QualityInspection,
  ShadeLot,
  QualityHold,
  CustomerComplaint,
  Machine,
  MachineSchedule,
  MachineDowntime,
  MaintenanceRecord,
  Employee,
  AttendanceRecord,
  PieceRateRecord,
  StaffPayment,
  PackingRecord,
  DispatchRecord,
  SalesReturn,
  SalesInvoice,
  CustomerPayment,
  SupplierBill,
  SupplierPayment,
  ExpenseRecord,
  ProductionCostSheet,
  NotificationItem,
  ActivityLog,
  DocumentItem,
} from '@/types/erp';

export interface SettingRecord {
  key: string;
  value: unknown;
  updatedAt: string;
}

export interface SequenceCounter {
  prefix: string;
  lastNumber: number;
}

export class LeoTextileDatabase extends Dexie {
  factories!: Table<Factory>;
  departments!: Table<Department>;
  demoUsers!: Table<DemoUser>;
  customers!: Table<Customer>;
  enquiries!: Table<Enquiry>;
  products!: Table<Product>;
  samples!: Table<SampleRecord>;
  quotations!: Table<Quotation>;
  salesOrders!: Table<SalesOrder>;
  bomVersions!: Table<BomVersion>;
  processRoutes!: Table<ProcessRoute>;
  productionOrders!: Table<ProductionOrder>;
  workOrders!: Table<WorkOrder>;
  productionEntries!: Table<ProductionEntry>;
  wipLots!: Table<WipLot>;
  wasteRecords!: Table<WasteRecord>;
  reworkOrders!: Table<ReworkOrder>;
  warehouses!: Table<Warehouse>;
  materialLots!: Table<MaterialLot>;
  fabricRolls!: Table<FabricRoll>;
  stockMovements!: Table<StockMovement>;
  materialReservations!: Table<MaterialReservation>;
  materialIssues!: Table<MaterialIssue>;
  materialReturns!: Table<MaterialReturn>;
  stockTransfers!: Table<StockTransfer>;
  stockCounts!: Table<StockCount>;
  suppliers!: Table<Supplier>;
  purchaseRequisitions!: Table<PurchaseRequisition>;
  supplierQuotes!: Table<SupplierQuote>;
  purchaseOrders!: Table<PurchaseOrder>;
  goodsReceipts!: Table<GoodsReceipt>;
  supplierReturns!: Table<SupplierReturn>;
  jobWorkOrders!: Table<JobWorkOrder>;
  qualityInspections!: Table<QualityInspection>;
  shadeLots!: Table<ShadeLot>;
  qualityHolds!: Table<QualityHold>;
  customerComplaints!: Table<CustomerComplaint>;
  machines!: Table<Machine>;
  machineSchedules!: Table<MachineSchedule>;
  machineDowntime!: Table<MachineDowntime>;
  maintenanceRecords!: Table<MaintenanceRecord>;
  employees!: Table<Employee>;
  attendance!: Table<AttendanceRecord>;
  pieceRateRecords!: Table<PieceRateRecord>;
  staffPayments!: Table<StaffPayment>;
  packingRecords!: Table<PackingRecord>;
  dispatches!: Table<DispatchRecord>;
  salesReturns!: Table<SalesReturn>;
  invoices!: Table<SalesInvoice>;
  customerPayments!: Table<CustomerPayment>;
  supplierBills!: Table<SupplierBill>;
  supplierPayments!: Table<SupplierPayment>;
  expenses!: Table<ExpenseRecord>;
  productionCostSheets!: Table<ProductionCostSheet>;
  notifications!: Table<NotificationItem>;
  activityLogs!: Table<ActivityLog>;
  documents!: Table<DocumentItem>;
  settings!: Table<SettingRecord>;
  sequenceCounters!: Table<SequenceCounter>;

  constructor() {
    super('leo-textile-erp-db');
    this.version(1).stores({
      factories: 'id, refNo, unitType, status',
      departments: 'id, refNo, factoryId, code',
      demoUsers: 'id, roleId, factoryId',
      customers: 'id, refNo, factoryId, category, status, city',
      enquiries: 'id, refNo, factoryId, customerId, status, enquiryDate',
      products: 'id, refNo, code, category, productType, status',
      samples: 'id, refNo, factoryId, customerId, productId, status',
      quotations: 'id, refNo, factoryId, customerId, productId, status',
      salesOrders: 'id, refNo, factoryId, customerId, productId, status, deliveryDate',
      bomVersions: 'id, refNo, productId, status',
      processRoutes: 'id, refNo, productId, routeType, status',
      productionOrders: 'id, refNo, factoryId, salesOrderId, productId, status, targetDate, priority',
      workOrders: 'id, refNo, factoryId, productionOrderId, machineId, department, status',
      productionEntries: 'id, refNo, factoryId, productionDate, department, shift, productionOrderId, machineId, status',
      wipLots: 'id, refNo, factoryId, productionOrderId, productId, qualityStatus, status',
      wasteRecords: 'id, refNo, factoryId, productionOrderId, department, category',
      reworkOrders: 'id, refNo, factoryId, productionOrderId, status',
      warehouses: 'id, refNo, factoryId, category',
      materialLots: 'id, refNo, factoryId, productId, warehouseId, category, qualityStatus, status',
      fabricRolls: 'id, refNo, factoryId, productId, productionOrderId, batchRef, shadeLotRef, grade, warehouseId, qualityStatus, stockStatus',
      stockMovements: 'id, refNo, factoryId, movementType, productId, warehouseId, movementDate',
      materialReservations: 'id, refNo, factoryId, productionOrderId, productId, status',
      materialIssues: 'id, refNo, factoryId, productionOrderId, productId, issueDate, status',
      materialReturns: 'id, refNo, factoryId, issueRef, productionOrderRef, returnDate',
      stockTransfers: 'id, refNo, factoryId, status, dispatchDate',
      stockCounts: 'id, refNo, factoryId, status, countDate',
      suppliers: 'id, refNo, category, status, city',
      purchaseRequisitions: 'id, refNo, factoryId, materialId, status, priority',
      supplierQuotes: 'id, refNo, supplierId, requisitionRef, status',
      purchaseOrders: 'id, refNo, factoryId, supplierId, status, deliveryDate',
      goodsReceipts: 'id, refNo, factoryId, purchaseOrderId, receiptDate, status',
      supplierReturns: 'id, refNo, factoryId, grnRef, status',
      jobWorkOrders: 'id, refNo, factoryId, productionOrderRef, status, jobWorkType',
      qualityInspections: 'id, refNo, factoryId, inspectionType, result, inspectionDate, lotOrRollRef',
      shadeLots: 'id, refNo, factoryId, status, processingBatchRef',
      qualityHolds: 'id, refNo, factoryId, status, reportedDate',
      customerComplaints: 'id, refNo, factoryId, status, salesOrderRef',
      machines: 'id, refNo, factoryId, department, category, operationalStatus',
      machineSchedules: 'id, refNo, factoryId, machineId, startDate, endDate, entryType',
      machineDowntime: 'id, refNo, factoryId, machineId, department, status, startTime',
      maintenanceRecords: 'id, refNo, factoryId, machineId, category, status',
      employees: 'id, refNo, factoryId, department, shift, status',
      attendance: 'id, refNo, factoryId, employeeId, date, status',
      pieceRateRecords: 'id, refNo, factoryId, employeeId, status',
      staffPayments: 'id, refNo, factoryId, employeeId, status, period',
      packingRecords: 'id, refNo, factoryId, salesOrderRef, status, packingDate',
      dispatches: 'id, refNo, factoryId, salesOrderId, dispatchDate, status',
      salesReturns: 'id, refNo, factoryId, salesOrderRef, status',
      invoices: 'id, refNo, factoryId, customerId, salesOrderRef, invoiceDate, status',
      customerPayments: 'id, refNo, factoryId, customerId, invoiceRef, paymentDate',
      supplierBills: 'id, refNo, factoryId, supplierId, purchaseOrderRef, status',
      supplierPayments: 'id, refNo, factoryId, supplierId, billRef, paymentDate',
      expenses: 'id, refNo, factoryId, category, costType, expenseDate, status',
      productionCostSheets: 'id, refNo, factoryId, productionOrderId, status',
      notifications: 'id, category, priority, read, createdAt',
      activityLogs: 'id, timestamp, module, recordRef, factoryId',
      documents: 'id, refNo, factoryId, category, docDate, status',
      settings: 'key',
      sequenceCounters: 'prefix',
    });
  }
}

export const db = new LeoTextileDatabase();

export async function nextRef(prefix: string, includeYear = true): Promise<string> {
  const year = new Date().getFullYear();
  const key = includeYear ? `${prefix}-${year}` : prefix;
  let num = 1;
  await db.transaction('rw', db.sequenceCounters, async () => {
    const existing = await db.sequenceCounters.get(key);
    num = existing ? existing.lastNumber + 1 : 1;
    await db.sequenceCounters.put({ prefix: key, lastNumber: num });
  });
  return `${key}-${String(num).padStart(4, '0')}`;
}

export async function logActivity(params: {
  module: string;
  recordRef: string;
  action: string;
  summary: string;
  factoryId?: string;
  userName?: string;
}): Promise<void> {
  await db.activityLogs.add({
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    userName: params.userName || 'Demo Administrator',
    factoryId: params.factoryId || 'FAC-01',
    module: params.module,
    recordRef: params.recordRef,
    action: params.action,
    summary: params.summary,
  });
}
