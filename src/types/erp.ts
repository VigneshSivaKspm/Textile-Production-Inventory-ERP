export type BaseRecord = {
  id: string;
  refNo: string;
  factoryId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
  archivedAt?: string;
};

export interface Factory extends BaseRecord {
  name: string;
  city: string;
  state: string;
  unitType: 'Spinning' | 'Weaving' | 'Knitting' | 'Processing' | 'Finishing & Warehouse';
  address: string;
  managerName: string;
  shiftCount: number;
}

export interface Department extends BaseRecord {
  name: string;
  code: string;
  headName: string;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  roleId: string;
  factoryId: string;
  department: string;
  status: 'Active' | 'Inactive';
}

export interface Customer extends BaseRecord {
  name: string;
  category:
    | 'Fabric Wholesaler'
    | 'Garment Manufacturer'
    | 'Textile Exporter'
    | 'Domestic Distributor'
    | 'Retail Textile Business'
    | 'Industrial Textile Buyer'
    | 'Fashion Brand'
    | 'Textile Processing Partner';
  contactPerson: string;
  phone: string;
  email: string;
  billingAddress: string;
  shippingAddress: string;
  city: string;
  state: string;
  postalCode: string;
  gstRef?: string;
  paymentTermsDays: number;
  creditLimitPaise: number;
  preferredCategories: string[];
  accountExecutive: string;
  notes?: string;
}

export interface Enquiry extends BaseRecord {
  customerId: string;
  customerName: string;
  enquiryDate: string;
  productCategory: string;
  specificationSummary: string;
  composition: string;
  yarnCount?: string;
  widthCm?: number;
  gsm?: number;
  colourShade?: string;
  quantity: number;
  unit: string;
  targetRatePaise: number;
  deliveryDate: string;
  sampleRequired: boolean;
  assignedTo: string;
  notes?: string;
}

export interface Product extends BaseRecord {
  code: string;
  name: string;
  category:
    | 'Raw Cotton'
    | 'Fibre'
    | 'Yarn'
    | 'Woven Greige Fabric'
    | 'Knitted Greige Fabric'
    | 'Dyed Fabric'
    | 'Printed Fabric'
    | 'Finished Woven Fabric'
    | 'Finished Knitted Fabric'
    | 'Processing Materials'
    | 'Packing Materials'
    | 'Scrap and By-Products';
  productType: 'material' | 'yarn' | 'fabric' | 'packing' | 'scrap';
  composition: string;
  yarnCount?: string;
  countSystem?: string;
  ply?: string;
  construction?: string;
  gsm?: number;
  widthCm?: number;
  colour?: string;
  finishType?: string;
  stockUnit: string;
  purchaseUnit: string;
  salesUnit: string;
  standardCostPaise: number;
  sellingRatePaise: number;
  minStock: number;
  reorderLevel: number;
  safetyStock: number;
  leadTimeDays: number;
  rollTracked: boolean;
  batchTracked: boolean;
  inspectionRequired: boolean;
  coneWeightKg?: number;
  notes?: string;
}

export interface SampleRecord extends BaseRecord {
  customerId: string;
  customerName: string;
  enquiryId?: string;
  productId: string;
  productName: string;
  sampleType: string;
  requestedDate: string;
  requiredDate: string;
  assignedDepartment: string;
  assignedEmployee: string;
  quantity: number;
  unit: string;
  colourShade?: string;
  feedback?: string;
  version: number;
}

export interface Quotation extends BaseRecord {
  customerId: string;
  customerName: string;
  enquiryId?: string;
  sampleId?: string;
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  unitRatePaise: number;
  discountPercent: number;
  packingChargePaise: number;
  freightChargePaise: number;
  taxPercent: number;
  grandTotalPaise: number;
  leadTimeDays: number;
  paymentTerms: string;
  validityDate: string;
  version: number;
  notes?: string;
}

export interface SalesOrder extends BaseRecord {
  customerId: string;
  customerName: string;
  quotationId?: string;
  orderDate: string;
  deliveryDate: string;
  productId: string;
  productName: string;
  orderedQty: number;
  unit: string;
  allocatedQty: number;
  productionReqQty: number;
  dispatchedQty: number;
  unitRatePaise: number;
  orderValuePaise: number;
  paymentStatus: 'Unpaid' | 'Partial' | 'Paid';
  qualityGrade: string;
  shadeRequirement?: string;
  packingNotes?: string;
  customerRef?: string;
}

export interface BomItem {
  materialId: string;
  materialName: string;
  category: string;
  requiredQty: number;
  unit: string;
  allowancePercent: number;
  operation: string;
  costPaise: number;
}

export interface BomVersion extends BaseRecord {
  productId: string;
  productName: string;
  bomType: string;
  revision: string;
  baseOutputQty: number;
  baseOutputUnit: string;
  expectedYieldPercent: number;
  effectiveDate: string;
  items: BomItem[];
  notes?: string;
}

export interface RouteOperation {
  seq: number;
  name: string;
  department: string;
  machineType: string;
  setupMinutes: number;
  ratePerHour: number;
  outputUnit: string;
  expectedYieldPercent: number;
  qualityCheckpoint: boolean;
  outsourced: boolean;
}

export interface ProcessRoute extends BaseRecord {
  productId: string;
  productName: string;
  routeType: 'Spinning' | 'Weaving' | 'Knitting' | 'Finished Fabric';
  revision: string;
  operations: RouteOperation[];
}

export interface ProductionOrder extends BaseRecord {
  salesOrderId?: string;
  salesOrderRef?: string;
  productId: string;
  productName: string;
  bomId: string;
  bomRef: string;
  routeId: string;
  routeRef: string;
  department: string;
  plannedQty: number;
  goodQty: number;
  wipQty: number;
  rejectedQty: number;
  unit: string;
  startDate: string;
  targetDate: string;
  currentOperation: string;
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
  managerName: string;
  requiredGrade: string;
  notes?: string;
}

export interface WorkOrder extends BaseRecord {
  productionOrderId: string;
  productionOrderRef: string;
  operationName: string;
  department: string;
  productId: string;
  productName: string;
  machineId?: string;
  machineRef?: string;
  shift: 'Shift A' | 'Shift B' | 'Shift C' | 'General';
  supervisorName: string;
  operatorName: string;
  plannedInputQty: number;
  plannedOutputQty: number;
  actualOutputQty: number;
  rejectedQty: number;
  wasteQty: number;
  unit: string;
  plannedStart: string;
  plannedEnd: string;
  qualityCheckpoint: boolean;
}

export interface ProductionEntry extends BaseRecord {
  productionDate: string;
  department: 'Spinning' | 'Weaving' | 'Knitting' | 'Dyeing & Processing' | 'Finishing';
  shift: 'Shift A' | 'Shift B' | 'Shift C' | 'General';
  productionOrderId: string;
  productionOrderRef: string;
  workOrderId: string;
  workOrderRef: string;
  machineId: string;
  machineRef: string;
  operatorName: string;
  inputLotRef?: string;
  inputQty: number;
  plannedQty: number;
  grossOutputQty: number;
  goodOutputQty: number;
  rejectedQty: number;
  reworkQty: number;
  wasteQty: number;
  unit: string;
  runningMinutes: number;
  setupMinutes: number;
  downtimeMinutes: number;
  notes?: string;
}

export interface WipLot extends BaseRecord {
  productionOrderId: string;
  productionOrderRef: string;
  productId: string;
  productName: string;
  batchRef: string;
  currentOperation: string;
  previousOperation: string;
  nextOperation: string;
  quantity: number;
  unit: string;
  location: string;
  qualityStatus: 'Pending' | 'Accepted' | 'Quality Hold' | 'Rework';
  ageDays: number;
}

export interface WasteRecord extends BaseRecord {
  productionOrderId: string;
  productionOrderRef: string;
  department: string;
  inputLotRef: string;
  category: string;
  quantity: number;
  unit: string;
  recoverable: boolean;
  reason: string;
  approvedBy: string;
}

export interface ReworkOrder extends BaseRecord {
  productionOrderId: string;
  productionOrderRef: string;
  lotRef: string;
  defectReason: string;
  quantity: number;
  unit: string;
  reworkOperation: string;
  machineRef: string;
  estimatedCostPaise: number;
  recoveredQty: number;
  remainingRejectedQty: number;
}

export interface Warehouse extends BaseRecord {
  name: string;
  category: string;
  managerName: string;
  rackCount: number;
  binCount: number;
  capacityLabel: string;
}

export interface MaterialLot extends BaseRecord {
  productId: string;
  productName: string;
  category: string;
  warehouseId: string;
  warehouseName: string;
  locationBin: string;
  supplierLot?: string;
  supplierName?: string;
  unit: string;
  physicalQty: number;
  reservedQty: number;
  qualityHeldQty: number;
  availableQty: number;
  unitCostPaise: number;
  qualityStatus: 'Accepted' | 'Inspection Pending' | 'Quality Hold' | 'Rejected';
  expiryDate?: string;
  coneCount?: number;
  grossWeightKg?: number;
  tareWeightKg?: number;
}

export interface FabricRoll extends BaseRecord {
  productId: string;
  productName: string;
  fabricCode: string;
  productionOrderId: string;
  productionOrderRef: string;
  parentRollRef?: string;
  batchRef: string;
  shadeLotRef: string;
  lengthM: number;
  netWeightKg: number;
  widthCm: number;
  gsm: number;
  colour: string;
  grade: 'Grade A' | 'Grade B' | 'Grade C' | 'Rework' | 'Rejected';
  warehouseId: string;
  warehouseName: string;
  rackLocation: string;
  qualityStatus: 'Inspection Pending' | 'Accepted' | 'On Hold' | 'Rejected';
  stockStatus: 'Available' | 'Reserved' | 'Packed' | 'Dispatched' | 'Returned' | 'Consumed' | 'Rejected';
  allocatedOrderRef?: string;
  defectScore?: number;
}

export interface StockMovement extends BaseRecord {
  movementType: string;
  productId: string;
  productName: string;
  lotRef: string;
  warehouseId: string;
  warehouseName: string;
  destinationWarehouse?: string;
  quantity: number;
  unit: string;
  referenceDoc: string;
  movementDate: string;
  notes?: string;
}

export interface MaterialReservation extends BaseRecord {
  productionOrderId: string;
  productionOrderRef: string;
  productId: string;
  productName: string;
  lotRef: string;
  warehouseName: string;
  requiredQty: number;
  reservedQty: number;
  unit: string;
  requiredDate: string;
}

export interface MaterialIssue extends BaseRecord {
  productionOrderId: string;
  productionOrderRef: string;
  workOrderRef: string;
  productId: string;
  productName: string;
  lotRef: string;
  warehouseName: string;
  issuedQty: number;
  consumedQty: number;
  returnedQty: number;
  unit: string;
  issueDate: string;
  issuedBy: string;
  receivingDepartment: string;
}

export interface MaterialReturn extends BaseRecord {
  issueRef: string;
  productionOrderRef: string;
  productName: string;
  lotRef: string;
  returnQty: number;
  unit: string;
  condition: 'Good' | 'Damaged' | 'Held';
  destinationWarehouse: string;
  returnedBy: string;
  returnDate: string;
}

export interface StockTransfer extends BaseRecord {
  sourceWarehouse: string;
  destinationWarehouse: string;
  productName: string;
  lotRef: string;
  quantity: number;
  unit: string;
  dispatchDate: string;
  expectedReceiptDate: string;
  receivedQty: number;
  responsibleEmployee: string;
}

export interface StockCount extends BaseRecord {
  warehouseName: string;
  productName: string;
  lotRef: string;
  systemQty: number;
  countedQty: number;
  differenceQty: number;
  unit: string;
  countDate: string;
  countedBy: string;
  reason?: string;
}

export interface Supplier extends BaseRecord {
  name: string;
  category: string;
  city: string;
  contactPerson: string;
  phone: string;
  email: string;
  leadTimeDays: number;
  paymentTermsDays: number;
  qualityRate: number;
  outstandingPayablePaise: number;
  rating: number;
}

export interface PurchaseRequisition extends BaseRecord {
  materialId: string;
  materialName: string;
  requiredQty: number;
  unit: string;
  requiredByDate: string;
  productionOrderRef?: string;
  department: string;
  preferredSupplier?: string;
  estimatedRatePaise: number;
  estimatedTotalPaise: number;
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
}

export interface SupplierQuote extends BaseRecord {
  supplierId: string;
  supplierName: string;
  requisitionRef?: string;
  materialName: string;
  offeredQty: number;
  unit: string;
  ratePaise: number;
  transportCostPaise: number;
  taxPercent: number;
  landedTotalPaise: number;
  leadTimeDays: number;
  validityDate: string;
}

export interface PurchaseOrder extends BaseRecord {
  supplierId: string;
  supplierName: string;
  requisitionRef?: string;
  warehouseName: string;
  purchaseDate: string;
  deliveryDate: string;
  materialName: string;
  orderedQty: number;
  receivedQty: number;
  unit: string;
  ratePaise: number;
  taxPercent: number;
  totalValuePaise: number;
  paymentTerms: string;
}

export interface GoodsReceipt extends BaseRecord {
  purchaseOrderId: string;
  purchaseOrderRef: string;
  supplierName: string;
  warehouseName: string;
  receiptDate: string;
  materialName: string;
  orderedQty: number;
  receivedQty: number;
  acceptedQty: number;
  rejectedQty: number;
  unit: string;
  supplierLot: string;
  internalLot: string;
  receivedBy: string;
}

export interface SupplierReturn extends BaseRecord {
  supplierName: string;
  grnRef: string;
  materialName: string;
  lotRef: string;
  returnQty: number;
  unit: string;
  reason: string;
  creditAmountPaise: number;
}

export interface JobWorkOrder extends BaseRecord {
  productionOrderRef: string;
  jobWorkType: string;
  vendorName: string;
  materialName: string;
  inputLotRef: string;
  issuedQty: number;
  returnedGoodQty: number;
  returnedRejectedQty: number;
  unusedReturnedQty: number;
  wasteQty: number;
  unit: string;
  ratePerUnitPaise: number;
  dispatchDate: string;
  expectedReturnDate: string;
}

export interface QualityInspection extends BaseRecord {
  inspectionType: 'Incoming' | 'In-Process' | 'Fabric Roll';
  sourceRef: string;
  productName: string;
  lotOrRollRef: string;
  parameterSummary: string;
  targetValue: string;
  recordedValue: string;
  defectScore: number;
  grade?: string;
  result: 'Pending' | 'Passed' | 'Conditionally Accepted' | 'Quality Hold' | 'Rejected';
  inspectorName: string;
  inspectionDate: string;
  defects?: { positionM: number; category: string; points: number }[];
  notes?: string;
}

export interface ShadeLot extends BaseRecord {
  productName: string;
  colourRef: string;
  swatchHex: string;
  processingBatchRef: string;
  rollCount: number;
  comparisonOutcome: string;
  inspectorName: string;
}

export interface QualityHold extends BaseRecord {
  itemName: string;
  lotRef: string;
  quantity: number;
  unit: string;
  reason: string;
  inspectionRef: string;
  reportedDate: string;
  reviewerName: string;
  proposedDisposition: string;
}

export interface CustomerComplaint extends BaseRecord {
  customerName: string;
  salesOrderRef: string;
  dispatchRef: string;
  lotOrRollRef: string;
  category: string;
  reportedQty: number;
  unit: string;
  description: string;
  assignedManager: string;
  correctiveAction?: string;
}

export interface Machine extends BaseRecord {
  name: string;
  department: 'Spinning' | 'Weaving' | 'Knitting' | 'Dyeing & Processing' | 'Finishing' | 'Quality' | 'Packing';
  category: string;
  manufacturer: string;
  model: string;
  planningRatePerHour: number;
  capacityUnit: string;
  currentJobRef?: string;
  currentOperator?: string;
  shift: string;
  runningMinutesToday: number;
  downtimeMinutesToday: number;
  recordedOutputToday: number;
  plannedOutputToday: number;
  nextMaintenanceDate: string;
  operationalStatus:
    | 'Available'
    | 'Setup'
    | 'Running'
    | 'Idle'
    | 'Planned Stop'
    | 'Breakdown'
    | 'Maintenance'
    | 'Quality Hold';
}

export interface MachineSchedule extends BaseRecord {
  machineId: string;
  machineRef: string;
  department: string;
  workOrderRef: string;
  productionOrderRef: string;
  productName: string;
  startDate: string;
  endDate: string;
  durationHours: number;
  entryType: 'Production' | 'Setup' | 'Maintenance' | 'QC Checkpoint';
}

export interface MachineDowntime extends BaseRecord {
  machineId: string;
  machineRef: string;
  department: string;
  workOrderRef?: string;
  shift: string;
  category: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  planned: boolean;
  reportedBy: string;
  technicianName: string;
  resolutionNotes?: string;
}

export interface MaintenanceRecord extends BaseRecord {
  machineId: string;
  machineRef: string;
  category: 'Preventive' | 'Corrective';
  issue: string;
  scheduledStart: string;
  expectedCompletion: string;
  technicianName: string;
  estimatedCostPaise: number;
  actualCostPaise: number;
  spareParts?: string;
}

export interface Employee extends BaseRecord {
  name: string;
  department: string;
  designation: string;
  employmentType: 'Permanent' | 'Contract' | 'Trainee';
  phone: string;
  joiningDate: string;
  supervisorName: string;
  skills: string[];
  shift: string;
  compensationType: 'Monthly' | 'Daily' | 'Piece-Rate';
}

export interface AttendanceRecord extends BaseRecord {
  employeeId: string;
  employeeName: string;
  department: string;
  shift: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  workingHours: number;
}

export interface PieceRateRecord extends BaseRecord {
  employeeId: string;
  employeeName: string;
  workOrderRef: string;
  operation: string;
  attributableQty: number;
  unit: string;
  ratePaise: number;
  compensationPaise: number;
}

export interface StaffPayment extends BaseRecord {
  employeeId: string;
  employeeName: string;
  period: string;
  approvedTotalPaise: number;
  paidAmountPaise: number;
  paymentDate: string;
  method: string;
  txRef: string;
}

export interface PackingRecord extends BaseRecord {
  salesOrderRef: string;
  customerName: string;
  rollRefs: string[];
  rollCount: number;
  packingType: 'Bale' | 'Poly Roll' | 'Box' | 'Pallet';
  grossWeightKg: number;
  tareWeightKg: number;
  netWeightKg: number;
  totalLengthM: number;
  packingDate: string;
  packedBy: string;
}

export interface DispatchRecord extends BaseRecord {
  salesOrderId: string;
  salesOrderRef: string;
  customerName: string;
  packingRef: string;
  rollCount: number;
  dispatchedQty: number;
  unit: string;
  transportProvider: string;
  vehicleRef: string;
  dispatchDate: string;
  expectedDeliveryDate: string;
  freightCostPaise: number;
  challanRef: string;
  coordinatorName: string;
}

export interface SalesReturn extends BaseRecord {
  customerName: string;
  salesOrderRef: string;
  dispatchRef: string;
  invoiceRef: string;
  rollRef: string;
  returnedQty: number;
  unit: string;
  reason: string;
  condition: string;
  creditAmountPaise: number;
}

export interface SalesInvoice extends BaseRecord {
  customerId: string;
  customerName: string;
  salesOrderRef: string;
  dispatchRef: string;
  invoiceDate: string;
  dueDate: string;
  productName: string;
  quantity: number;
  unit: string;
  unitRatePaise: number;
  subtotalPaise: number;
  freightPaise: number;
  packingPaise: number;
  taxPercent: number;
  grandTotalPaise: number;
  paidAmountPaise: number;
}

export interface CustomerPayment extends BaseRecord {
  customerId: string;
  customerName: string;
  invoiceRef: string;
  paymentDate: string;
  amountPaise: number;
  method: 'Cash Recorded' | 'Bank Transfer Recorded' | 'Cheque Recorded' | 'UPI Recorded';
  txRef: string;
  receivedBy: string;
}

export interface SupplierBill extends BaseRecord {
  supplierId: string;
  supplierName: string;
  purchaseOrderRef: string;
  grnRef: string;
  billDate: string;
  dueDate: string;
  description: string;
  subtotalPaise: number;
  taxPercent: number;
  totalPaise: number;
  paidAmountPaise: number;
}

export interface SupplierPayment extends BaseRecord {
  supplierId: string;
  supplierName: string;
  billRef: string;
  paymentDate: string;
  amountPaise: number;
  method: string;
  txRef: string;
  recordedBy: string;
}

export interface ExpenseRecord extends BaseRecord {
  department: string;
  productionOrderRef?: string;
  category: string;
  description: string;
  expenseDate: string;
  amountPaise: number;
  costType: 'Direct Manufacturing' | 'Factory Overhead' | 'Operating Expense';
  vendorOrEmployee: string;
  paymentStatus: 'Pending' | 'Paid';
}

export interface ProductionCostSheet extends BaseRecord {
  productionOrderId: string;
  productionOrderRef: string;
  productName: string;
  plannedOutput: number;
  acceptedGoodOutput: number;
  unit: string;
  standardMaterialCostPaise: number;
  actualMaterialCostPaise: number;
  labourCostPaise: number;
  jobWorkCostPaise: number;
  overheadPaise: number;
  scrapCreditPaise: number;
  totalCostPaise: number;
  costPerUnitPaise: number;
  variancePaise: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  linkPath: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  userName: string;
  factoryId: string;
  module: string;
  recordRef: string;
  action: string;
  summary: string;
}

export interface DocumentItem extends BaseRecord {
  title: string;
  category: string;
  relatedRef: string;
  version: string;
  docDate: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  description?: string;
  blob?: Blob;
}
