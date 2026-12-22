import { db } from './db';
import { addDaysISO, todayISO } from '@/utils/format';
import { estimateFabricWeightKg, assignFabricGrade } from '@/domain/calculations';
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

function pad(n: number, len = 4): string {
  return String(n).padStart(len, '0');
}

function pick<T>(arr: readonly T[], i: number): T {
  return arr[i % arr.length];
}

// Deterministic pseudo-random generator for stable demo numbers
function seeded(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export async function seedDatabaseIfEmpty(force = false): Promise<void> {
  if (!force) {
    const count = await db.factories.count();
    if (count > 0) return;
  }

  const now = new Date().toISOString();
  const today = todayISO();
  const baseAudit = {
    createdAt: now,
    updatedAt: now,
    createdBy: 'Demo Administrator',
    updatedBy: 'Demo Administrator',
  };

  const factories: Factory[] = [
    {
      id: 'FAC-01',
      refNo: 'UNT-001',
      factoryId: 'FAC-01',
      name: 'LEO Textile Spinning Unit – Coimbatore',
      city: 'Coimbatore',
      state: 'Tamil Nadu',
      unitType: 'Spinning',
      address: 'SF No. 412, Avinashi Industrial Corridor, Coimbatore 641014',
      managerName: 'R. Sundaram',
      shiftCount: 3,
      status: 'Active',
      ...baseAudit,
    },
    {
      id: 'FAC-02',
      refNo: 'UNT-002',
      factoryId: 'FAC-02',
      name: 'LEO Textile Weaving Unit – Erode',
      city: 'Erode',
      state: 'Tamil Nadu',
      unitType: 'Weaving',
      address: 'Plot 18, SIPCOT Textile Zone, Erode 638005',
      managerName: 'K. Manikandan',
      shiftCount: 3,
      status: 'Active',
      ...baseAudit,
    },
    {
      id: 'FAC-03',
      refNo: 'UNT-003',
      factoryId: 'FAC-03',
      name: 'LEO Textile Knitting Unit – Tiruppur',
      city: 'Tiruppur',
      state: 'Tamil Nadu',
      unitType: 'Knitting',
      address: 'No. 88, Palladam Road Knitwear Park, Tiruppur 641604',
      managerName: 'S. Karthikeyan',
      shiftCount: 3,
      status: 'Active',
      ...baseAudit,
    },
    {
      id: 'FAC-04',
      refNo: 'UNT-004',
      factoryId: 'FAC-04',
      name: 'LEO Textile Processing Unit – Perundurai',
      city: 'Perundurai',
      state: 'Tamil Nadu',
      unitType: 'Processing',
      address: 'Sector C, SIPCOT Industrial Growth Centre, Perundurai 638052',
      managerName: 'P. Elangovan',
      shiftCount: 3,
      status: 'Active',
      ...baseAudit,
    },
    {
      id: 'FAC-05',
      refNo: 'UNT-005',
      factoryId: 'FAC-05',
      name: 'LEO Textile Finishing & Warehouse – Salem',
      city: 'Salem',
      state: 'Tamil Nadu',
      unitType: 'Finishing & Warehouse',
      address: 'NH-44 Logistics & Finishing Hub, Salem 636010',
      managerName: 'M. Selvakumar',
      shiftCount: 2,
      status: 'Active',
      ...baseAudit,
    },
  ];

  const deptNames = [
    ['SPN', 'Spinning', 'FAC-01', 'R. Sundaram'],
    ['WND', 'Winding & Doubling', 'FAC-01', 'T. Balasubramanian'],
    ['WRP', 'Warping & Sizing', 'FAC-02', 'N. Sivakumar'],
    ['WVG', 'Weaving Loom Shed', 'FAC-02', 'K. Manikandan'],
    ['KNT', 'Circular Knitting', 'FAC-03', 'S. Karthikeyan'],
    ['DYE', 'Dyeing & Processing', 'FAC-04', 'P. Elangovan'],
    ['FIN', 'Finishing & Compaction', 'FAC-05', 'M. Selvakumar'],
    ['QCD', 'Quality Control', 'FAC-05', 'V. Anitha'],
    ['STR', 'Raw Material & Yarn Stores', 'FAC-01', 'G. Murugan'],
    ['PCK', 'Packing & Dispatch', 'FAC-05', 'D. Prabhu'],
    ['MNT', 'Maintenance Engineering', 'FAC-02', 'A. Vignesh'],
    ['PLN', 'Production Planning (PPC)', 'FAC-01', 'L. Priya'],
  ] as const;

  const departments: Department[] = deptNames.map(([code, name, factoryId, headName], idx) => ({
    id: `DEPT-${pad(idx + 1, 2)}`,
    refNo: `DEP-${pad(idx + 1, 3)}`,
    code,
    name,
    factoryId,
    headName,
    status: 'Active',
    ...baseAudit,
  }));

  const demoUsers: DemoUser[] = [
    { id: 'USR-01', name: 'V. Natarajan', email: 'admin@example.com', roleId: 'super_admin', factoryId: 'FAC-01', department: 'Management', status: 'Active' },
    { id: 'USR-02', name: 'S. Rajendran', email: 'owner@example.com', roleId: 'factory_owner', factoryId: 'FAC-01', department: 'Executive', status: 'Active' },
    { id: 'USR-03', name: 'R. Sundaram', email: 'prod.mgr@example.com', roleId: 'production_manager', factoryId: 'FAC-01', department: 'Spinning', status: 'Active' },
    { id: 'USR-04', name: 'L. Priya', email: 'planner@example.com', roleId: 'production_planner', factoryId: 'FAC-01', department: 'Planning', status: 'Active' },
    { id: 'USR-05', name: 'K. Manikandan', email: 'sup.weaving@example.com', roleId: 'shift_supervisor', factoryId: 'FAC-02', department: 'Weaving', status: 'Active' },
    { id: 'USR-06', name: 'G. Murugan', email: 'stores@example.com', roleId: 'storekeeper', factoryId: 'FAC-01', department: 'Stores', status: 'Active' },
    { id: 'USR-07', name: 'C. Lakshmi', email: 'purchase@example.com', roleId: 'purchase_manager', factoryId: 'FAC-01', department: 'Procurement', status: 'Active' },
    { id: 'USR-08', name: 'V. Anitha', email: 'qc@example.com', roleId: 'qc_inspector', factoryId: 'FAC-05', department: 'Quality', status: 'Active' },
    { id: 'USR-09', name: 'A. Vignesh', email: 'maint@example.com', roleId: 'maintenance_engineer', factoryId: 'FAC-02', department: 'Maintenance', status: 'Active' },
    { id: 'USR-10', name: 'M. Deepa', email: 'sales@example.com', roleId: 'sales_executive', factoryId: 'FAC-05', department: 'Sales', status: 'Active' },
    { id: 'USR-11', name: 'D. Prabhu', email: 'dispatch@example.com', roleId: 'dispatch_coordinator', factoryId: 'FAC-05', department: 'Dispatch', status: 'Active' },
    { id: 'USR-12', name: 'S. Kavitha', email: 'accounts@example.com', roleId: 'accountant', factoryId: 'FAC-01', department: 'Finance', status: 'Active' },
    { id: 'USR-13', name: 'S. Karthikeyan', email: 'sup.knit@example.com', roleId: 'shift_supervisor', factoryId: 'FAC-03', department: 'Knitting', status: 'Active' },
    { id: 'USR-14', name: 'P. Elangovan', email: 'sup.proc@example.com', roleId: 'shift_supervisor', factoryId: 'FAC-04', department: 'Processing', status: 'Active' },
    { id: 'USR-15', name: 'M. Selvakumar', email: 'sup.fin@example.com', roleId: 'shift_supervisor', factoryId: 'FAC-05', department: 'Finishing', status: 'Active' },
  ];

  const customerBases = [
    'Kongu Apparel Ventures', 'Meridian Fabric Traders', 'Southern Loom Enterprises',
    'Aarohan Garment Works', 'Vaigai Textile Distribution', 'Crestline Fashion Materials',
    'NovaWeave Industries', 'Bharathi Knitwear Exports', 'Kaveri Cotton Mills',
    'Palani Garments Pvt Ltd', 'Deccan Fashion Fabrics', 'Nila Apparel Sourcing',
    'Poompuhar Textile House', 'Coromandel Drapery Co', 'Nilgiri Uniform Fabrics',
    'Sahyadri Workwear Ltd', 'Kovai Hosiery Suppliers', 'Erode Loom Mart',
    'Tiruppur Knit Collective', 'Madurai Heritage Weaves', 'Chennai Coastal Apparels',
    'Bengaluru Urban Threads', 'Mumbai Loom Studio', 'Surat Weave Exports',
    'Jaipur Block Prints Co', 'Coimbatore Yarn Hub', 'Kanchipuram Silk & Blend',
    'Salem Cotton Corporation', 'Karur Home Textiles', 'Dindigul Garment Park',
    'Thanjavur Fabric Depot', 'Trichy Textile Emporium', 'Pollachi Agro Apparel',
    'Hosur Industrial Fabrics', 'Vellore Workwear Systems',
  ];
  const custCats: Customer['category'][] = [
    'Garment Manufacturer', 'Fabric Wholesaler', 'Textile Exporter',
    'Domestic Distributor', 'Fashion Brand', 'Industrial Textile Buyer',
    'Retail Textile Business', 'Textile Processing Partner',
  ];
  const cities = ['Tiruppur', 'Coimbatore', 'Erode', 'Karur', 'Chennai', 'Bengaluru', 'Mumbai', 'Surat', 'Salem', 'Madurai'];
  const execs = ['M. Deepa', 'R. Arvind', 'S. Nithya', 'K. Prakash'];

  const customers: Customer[] = customerBases.map((name, i) => ({
    id: `CUST-${pad(i + 1, 3)}`,
    refNo: `CUS-${pad(i + 1)}`,
    factoryId: pick(factories, i).id,
    name,
    category: pick(custCats, i),
    contactPerson: `${pick(['R.', 'S.', 'K.', 'M.', 'P.', 'A.'], i)} ${pick(['Senthil', 'Revathi', 'Dinesh', 'Sharmila', 'Bharath', 'Meenakshi', 'Vinoth', 'Divya'], i)}`,
    phone: `+91 98400 ${pad(1000 + i * 37, 4)}X`,
    email: `orders.${i + 1}@example.com`,
    billingAddress: `No. ${12 + i * 3}, Industrial Estate Road, ${pick(cities, i)}`,
    shippingAddress: `Warehouse ${1 + (i % 5)}, Logistics Park, ${pick(cities, i)}`,
    city: pick(cities, i),
    state: pick(cities, i) === 'Mumbai' ? 'Maharashtra' : pick(cities, i) === 'Surat' ? 'Gujarat' : pick(cities, i) === 'Bengaluru' ? 'Karnataka' : 'Tamil Nadu',
    postalCode: `6${pad(10000 + i * 421, 5)}`,
    gstRef: `33DEMO${pad(1000 + i, 4)}A1Z${i % 9}`,
    paymentTermsDays: pick([15, 30, 45, 60], i),
    creditLimitPaise: (25 + (i % 10) * 15) * 100000 * 100,
    preferredCategories: [pick(['Cotton Poplin', 'Single Jersey', 'Cotton Twill', 'Dyed Cotton', 'Interlock'], i)],
    accountExecutive: pick(execs, i),
    status: i % 14 === 0 ? 'On Hold' : 'Active',
    ...baseAudit,
  }));

  // 65 Products (materials, yarns, greige, finished fabrics, packing, scrap)
  const products: Product[] = [];
  const rawMaterials = [
    ['Shankar-6 Raw Cotton Bale', 'Raw Cotton', 'kg', 16800],
    ['MCU-5 Long Staple Cotton', 'Raw Cotton', 'kg', 18200],
    ['Organic Combed Cotton Fibre', 'Fibre', 'kg', 21500],
    ['Polyester Staple Fibre 1.2D', 'Fibre', 'kg', 11200],
    ['Viscose Staple Fibre', 'Fibre', 'kg', 15600],
    ['Modal Blend Fibre', 'Fibre', 'kg', 26500],
    ['Bamboo Viscose Fibre', 'Fibre', 'kg', 24000],
    ['Reactive Dye – Navy Series A', 'Processing Materials', 'kg', 48000],
    ['Reactive Dye – Crimson Series B', 'Processing Materials', 'kg', 52000],
    ['Reactive Dye – Charcoal Series C', 'Processing Materials', 'kg', 44000],
    ['Reactive Dye – Olive Series D', 'Processing Materials', 'kg', 46500],
    ['Disperse Dye – Royal Blue', 'Processing Materials', 'kg', 41000],
    ['Enzyme Wash Auxiliaries (Demo)', 'Processing Materials', 'kg', 21000],
    ['Softener Finish Agent (Demo)', 'Processing Materials', 'kg', 19500],
    ['Scouring Auxiliaries (Demo)', 'Processing Materials', 'kg', 16500],
    ['Poly Roll Wrapper 60"', 'Packing Materials', 'm', 1800],
    ['Export Corrugated Bale Carton', 'Packing Materials', 'pcs', 14500],
    ['HDPE Woven Bale Sheet', 'Packing Materials', 'm', 2400],
    ['Paper Core Tube 76mm', 'Packing Materials', 'pcs', 4200],
    ['Comber Noil Recoverable Scrap', 'Scrap and By-Products', 'kg', 6800],
    ['Hard Yarn Waste Scrap', 'Scrap and By-Products', 'kg', 4200],
    ['Fabric Selvedge Trim Scrap', 'Scrap and By-Products', 'kg', 3100],
  ] as const;

  rawMaterials.forEach(([name, cat, unit, cost], i) => {
    products.push({
      id: `PRD-M-${pad(i + 1, 3)}`,
      refNo: `MAT-${pad(i + 1)}`,
      code: `MAT-${pad(i + 1)}`,
      factoryId: cat === 'Processing Materials' ? 'FAC-04' : cat === 'Packing Materials' ? 'FAC-05' : 'FAC-01',
      name,
      category: cat as Product['category'],
      productType: cat === 'Packing Materials' ? 'packing' : cat === 'Scrap and By-Products' ? 'scrap' : 'material',
      composition: cat.includes('Cotton') ? '100% Cotton' : cat === 'Fibre' ? 'Man-Made / Blended' : 'Industrial Grade (Demo)',
      stockUnit: unit,
      purchaseUnit: unit,
      salesUnit: unit,
      standardCostPaise: cost,
      sellingRatePaise: Math.round(cost * 1.15),
      minStock: unit === 'pcs' ? 200 : 500,
      reorderLevel: unit === 'pcs' ? 400 : 1200,
      safetyStock: unit === 'pcs' ? 150 : 400,
      leadTimeDays: 5 + (i % 7),
      rollTracked: false,
      batchTracked: true,
      inspectionRequired: cat !== 'Packing Materials',
      status: 'Active',
      ...baseAudit,
    });
  });

  const yarnSpecs = [
    ['Cotton Combed Yarn 20s Ne', '20s', '100% Cotton', 24500, 1.89],
    ['Cotton Combed Yarn 30s Ne', '30s', '100% Cotton', 26800, 1.89],
    ['Cotton Combed Yarn 40s Ne', '40s', '100% Cotton', 29800, 1.89],
    ['Cotton Carded Yarn 24s Ne', '24s', '100% Cotton', 22800, 2.0],
    ['Cotton Compact Yarn 60s Ne', '60s', '100% Cotton', 36500, 1.5],
    ['PC Blend Yarn 30s (65/35)', '30s', '65% Poly / 35% Cotton', 22200, 1.89],
    ['PV Blend Yarn 40s (60/40)', '40s', '60% Poly / 40% Viscose', 25400, 1.89],
    ['Melange Cotton Yarn 30s Grey', '30s', '100% Cotton', 31200, 1.89],
    ['Cotton Open-End Yarn 16s', '16s', '100% Cotton', 19800, 2.2],
    ['Slub Cotton Yarn 28s Ne', '28s', '100% Cotton', 28900, 1.89],
    ['Organic Combed Yarn 30s Ne', '30s', '100% Organic Cotton', 32500, 1.89],
    ['Organic Combed Yarn 40s Ne', '40s', '100% Organic Cotton', 35200, 1.89],
    ['Cotton Doubling Yarn 2/40s', '2/40s', '100% Cotton', 33000, 2.0],
    ['Cotton Doubling Yarn 2/60s', '2/60s', '100% Cotton', 41000, 1.8],
    ['Core Spun Stretch Yarn 20s', '20s', '96% Cotton / 4% Elastane', 34500, 1.8],
    ['Viscose Vortex Yarn 30s', '30s', '100% Viscose', 27400, 1.89],
    ['Polyester Filament Yarn 150D', '150D', '100% Polyester', 16800, 2.5],
    ['Cotton Mercerized Yarn 2/80s', '2/80s', '100% Cotton', 52000, 1.5],
    ['Recycled Cotton Yarn 20s', '20s', '80% Recycled Cotton / 20% Poly', 18600, 2.0],
    ['Bamboo Cotton Blend 30s', '30s', '70% Bamboo / 30% Cotton', 34800, 1.89],
  ] as const;

  yarnSpecs.forEach(([name, count, comp, cost, coneWt], i) => {
    products.push({
      id: `PRD-Y-${pad(i + 1, 3)}`,
      refNo: `YRN-${pad(i + 1)}`,
      code: `YRN-${pad(i + 1)}`,
      factoryId: 'FAC-01',
      name,
      category: 'Yarn',
      productType: 'yarn',
      composition: comp,
      yarnCount: count,
      countSystem: count.includes('D') ? 'Denier' : 'Ne',
      ply: count.startsWith('2/') ? '2 Ply' : 'Single',
      colour: name.includes('Grey') ? 'Grey Melange' : 'Raw White',
      stockUnit: 'kg',
      purchaseUnit: 'kg',
      salesUnit: 'kg',
      standardCostPaise: cost,
      sellingRatePaise: Math.round(cost * 1.18),
      minStock: 800,
      reorderLevel: 1500,
      safetyStock: 500,
      leadTimeDays: 6,
      rollTracked: false,
      batchTracked: true,
      inspectionRequired: true,
      coneWeightKg: coneWt,
      status: 'Active',
      ...baseAudit,
    });
  });

  const fabricSpecs = [
    ['Plain Woven Greige Fabric 40x40', 'Woven Greige Fabric', 'Plain Weave', 120, 150, 'Greige', 9200],
    ['Cotton Poplin 40s White', 'Finished Woven Fabric', 'Poplin', 125, 148, 'Optical White', 13800],
    ['Cotton Poplin 40s Sky Blue', 'Dyed Fabric', 'Poplin', 125, 148, 'Sky Blue', 14900],
    ['Cotton Twill 3/1 Navy 240 GSM', 'Dyed Fabric', '3/1 Twill', 240, 152, 'Deep Navy', 21500],
    ['Cotton Twill Greige 220 GSM', 'Woven Greige Fabric', '3/1 Twill', 220, 155, 'Greige', 16200],
    ['Cotton Canvas 300 GSM Duck', 'Finished Woven Fabric', 'Canvas', 300, 150, 'Natural Ecru', 24500],
    ['Cotton Satin 60s Charcoal', 'Dyed Fabric', 'Satin', 145, 148, 'Charcoal', 22800],
    ['Oxford Shirting Blue', 'Finished Woven Fabric', 'Oxford', 155, 150, 'Classic Blue', 18400],
    ['Single Jersey 160 GSM Greige', 'Knitted Greige Fabric', 'Single Jersey', 160, 165, 'Greige', 14200],
    ['Single Jersey 180 GSM Navy', 'Finished Knitted Fabric', 'Single Jersey', 180, 162, 'Navy Blue', 17800],
    ['Single Jersey 180 GSM Crimson', 'Finished Knitted Fabric', 'Single Jersey', 180, 162, 'Crimson Red', 18200],
    ['Single Jersey 160 GSM Melange', 'Finished Knitted Fabric', 'Single Jersey', 160, 162, 'Grey Melange', 17400],
    ['Interlock Fabric 220 GSM White', 'Finished Knitted Fabric', 'Interlock', 220, 158, 'Pure White', 20800],
    ['Interlock Fabric 220 GSM Black', 'Finished Knitted Fabric', 'Interlock', 220, 158, 'Jet Black', 21600],
    ['1x1 Rib Knit 200 GSM Navy', 'Finished Knitted Fabric', '1x1 Rib', 200, 150, 'Navy Blue', 19400],
    ['2x2 Rib Knit 240 GSM Olive', 'Finished Knitted Fabric', '2x2 Rib', 240, 145, 'Olive Green', 22400],
    ['Pique Knit 220 GSM Polo White', 'Finished Knitted Fabric', 'Lacoste Pique', 220, 160, 'Polo White', 20600],
    ['Pique Knit 220 GSM Royal Blue', 'Finished Knitted Fabric', 'Lacoste Pique', 220, 160, 'Royal Blue', 21900],
    ['Fleece Terry 280 GSM Charcoal', 'Finished Knitted Fabric', 'French Terry', 280, 165, 'Charcoal', 25800],
    ['Cotton Linen Blend 170 GSM', 'Finished Woven Fabric', 'Plain Weave', 170, 145, 'Sand Beige', 26500],
    ['PC Workwear Twill 245 GSM', 'Dyed Fabric', '2/1 Twill', 245, 152, 'Industrial Blue', 18900],
    ['Printed Floral Cotton Poplin', 'Printed Fabric', 'Poplin', 120, 145, 'Multi Print', 17200],
    ['Printed Geometric Single Jersey', 'Printed Fabric', 'Single Jersey', 165, 160, 'Indigo Print', 19200],
  ] as const;

  fabricSpecs.forEach(([name, cat, construction, gsm, widthCm, colour, cost], i) => {
    products.push({
      id: `PRD-F-${pad(i + 1, 3)}`,
      refNo: `FAB-${pad(i + 1)}`,
      code: `FAB-${pad(i + 1)}`,
      factoryId: cat.includes('Knitted') ? 'FAC-03' : cat === 'Dyed Fabric' || cat === 'Printed Fabric' ? 'FAC-04' : cat.includes('Finished') ? 'FAC-05' : 'FAC-02',
      name,
      category: cat as Product['category'],
      productType: 'fabric',
      composition: name.includes('PC') ? '65% Poly / 35% Cotton' : name.includes('Linen') ? '55% Linen / 45% Cotton' : '100% Cotton',
      construction,
      gsm,
      widthCm,
      colour,
      finishType: cat.includes('Greige') ? 'Unfinished Greige' : 'Enzyme + Softener Finish',
      stockUnit: cat.includes('Knitted') ? 'kg' : 'm',
      purchaseUnit: cat.includes('Knitted') ? 'kg' : 'm',
      salesUnit: cat.includes('Knitted') ? 'kg' : 'm',
      standardCostPaise: cost,
      sellingRatePaise: Math.round(cost * 1.24),
      minStock: 1000,
      reorderLevel: 2500,
      safetyStock: 800,
      leadTimeDays: 10,
      rollTracked: true,
      batchTracked: true,
      inspectionRequired: true,
      status: 'Active',
      ...baseAudit,
    });
  });

  const fabricProducts = products.filter((p) => p.productType === 'fabric');
  const yarnProducts = products.filter((p) => p.productType === 'yarn');
  const rawMaterialProducts = products.filter((p) => p.productType === 'material');

  // Warehouses (15)
  const warehouseTemplates = [
    ['Raw Cotton Store A', 'Raw Material Store', 'FAC-01', 12, 48, '120 MT'],
    ['Raw Fibre Store B', 'Raw Material Store', 'FAC-01', 8, 32, '80 MT'],
    ['Spinning Yarn Store', 'Yarn Store', 'FAC-01', 16, 64, '60 MT'],
    ['Weaving Yarn Store', 'Yarn Store', 'FAC-02', 14, 56, '45 MT'],
    ['Weaving Greige Store', 'Greige Fabric Store', 'FAC-02', 10, 40, '180,000 m'],
    ['Weaving WIP Store', 'WIP Store', 'FAC-02', 6, 24, '60,000 m'],
    ['Knitting Yarn Store', 'Yarn Store', 'FAC-03', 12, 48, '40 MT'],
    ['Knitting Greige Store', 'Greige Fabric Store', 'FAC-03', 8, 32, '35 MT'],
    ['Processing Material Store', 'Processing Material Store', 'FAC-04', 10, 40, '25 MT'],
    ['Dyeing WIP Holding Bay', 'WIP Store', 'FAC-04', 8, 32, '45 MT'],
    ['Finished Fabric Warehouse A', 'Finished Goods Warehouse', 'FAC-05', 20, 80, '250,000 m'],
    ['Finished Knit Warehouse B', 'Finished Goods Warehouse', 'FAC-05', 14, 56, '65 MT'],
    ['Packing Material Store', 'Packing Material Store', 'FAC-05', 6, 24, '10,000 pcs'],
    ['Rejected & Quality Hold Store', 'Rejected Material Store', 'FAC-05', 4, 16, '15,000 m'],
    ['Recoverable Scrap Yard', 'Scrap Store', 'FAC-01', 4, 12, '20 MT'],
  ] as const;

  const warehouses: Warehouse[] = warehouseTemplates.map(([name, category, factoryId, rackCount, binCount, capacityLabel], i) => ({
    id: `WH-${pad(i + 1, 2)}`,
    refNo: `WH-${pad(i + 1, 3)}`,
    factoryId,
    name,
    category,
    managerName: pick(['G. Murugan', 'T. Ravi', 'S. Balaji', 'M. Kumar', 'P. Anand'], i),
    rackCount,
    binCount,
    capacityLabel,
    status: 'Active',
    ...baseAudit,
  }));

  // Suppliers (35)
  const supplierNames = [
    'Sakthi Cotton Agencies', 'Kaveri Spinning Fibres', 'Deccan Agro Cotton',
    'Apex Yarn Distributors', 'Vanguard Filament Corp', 'South India Dye Supplies',
    'Prime Textile Auxiliaries', 'Metro Poly Packaging', 'Crown Corrugations Pvt Ltd',
    'Narmada Fibre Traders', 'Ganga Cotton Corp', 'Surya Yarns & Blends',
    'Trupti Sizing Chemicals', 'Precision Loom Spares', 'Kovai Machine Tools',
    'Erode Powerloom Jobworks', 'Tiruppur Knit Partners', 'Perundurai Dye House',
    'Salem Finishing Associates', 'Bhavani Processing Unit', 'FastTrack Textile Logistics',
    'Southern Freight Movers', 'TransTamil Carriers', 'Omega Bearings & Belts',
    'Alpha Textile Motors', 'GreenEarth Organic Cotton', 'EcoFibre India Ltd',
    'Classic Cone & Tube Co', 'Star Bale Strapping', 'Elite Yarn Twisters',
    'Kamaraj Weave Subcontract', 'Vasanth Knit Subcontract', 'Global Shade Dyes',
    'Indus Enzymes & Softeners', 'Bala Maintenance Services',
  ];
  const suppCats = [
    'Cotton Traders', 'Fibre Suppliers', 'Yarn Suppliers', 'Processing Material Suppliers',
    'Packaging Suppliers', 'Spare Parts Suppliers', 'Outsourced Weaving Units',
    'Outsourced Knitting Units', 'Dyeing Partners', 'Finishing Partners', 'Transport Providers',
  ];
  const suppliers: Supplier[] = supplierNames.map((name, i) => ({
    id: `SUP-${pad(i + 1, 3)}`,
    refNo: `SUP-${pad(i + 1)}`,
    factoryId: pick(factories, i).id,
    name,
    category: pick(suppCats, i),
    city: pick(cities, i + 2),
    contactPerson: pick(['A. Muthu', 'S. Ganesh', 'K. Ramesh', 'V. Jayakumar', 'M. Sudha'], i),
    phone: `+91 94430 ${pad(2000 + i * 29, 4)}X`,
    email: `supply.${i + 1}@example.com`,
    leadTimeDays: 4 + (i % 10),
    paymentTermsDays: pick([15, 30, 45], i),
    qualityRate: Math.round((91 + seeded(i) * 8.5) * 10) / 10,
    outstandingPayablePaise: Math.round((45000 + seeded(i + 4) * 320000) * 100),
    rating: Math.round((3.8 + seeded(i + 7) * 1.1) * 10) / 10,
    status: i % 16 === 0 ? 'Under Review' : 'Active',
    ...baseAudit,
  }));

  // Machines (80)
  const machineConfigs = [
    ['Spinning', 'FAC-01', 'Ring Spinning Frame', 'Lakshmi Textile Works', 'LR-900', 48, 'kg', 16],
    ['Spinning', 'FAC-01', 'Autoconer Winding Machine', 'Saurer Tech (Demo)', 'AC-X6', 120, 'kg', 6],
    ['Weaving', 'FAC-02', 'Air-Jet Loom', 'PicaTech Looms (Demo)', 'AJ-820', 42, 'm', 14],
    ['Weaving', 'FAC-02', 'Rapier Loom', 'Itema Loom Co (Demo)', 'R9500', 30, 'm', 10],
    ['Weaving', 'FAC-02', 'Warping Machine', 'KarlTech (Demo)', 'WP-300', 220, 'm', 4],
    ['Knitting', 'FAC-03', 'Circular Knitting Machine', 'MayerTech (Demo)', 'CK-320', 24, 'kg', 12],
    ['Dyeing & Processing', 'FAC-04', 'Soft-Flow Dyeing Vessel', 'ThiesTech (Demo)', 'SF-500', 60, 'kg', 8],
    ['Finishing', 'FAC-05', 'Stenter Finishing Machine', 'BrucknerTech (Demo)', 'ST-240', 320, 'm', 4],
    ['Finishing', 'FAC-05', 'Compaction Calendar', 'FerraroTech (Demo)', 'CP-180', 180, 'kg', 3],
    ['Quality', 'FAC-05', 'Fabric Inspection Frame', 'LeoInspect (Demo)', 'FI-200', 450, 'm', 3],
  ] as const;

  const opStatuses: Machine['operationalStatus'][] = [
    'Running', 'Running', 'Running', 'Running', 'Setup', 'Available', 'Idle', 'Planned Stop', 'Maintenance', 'Breakdown',
  ];
  const machines: Machine[] = [];
  let mIdx = 0;
  for (const [dept, factoryId, cat, mfg, model, rate, unit, count] of machineConfigs) {
    for (let k = 0; k < count; k++) {
      mIdx++;
      const status = pick(opStatuses, mIdx + k * 3);
      const runningMins = status === 'Running' ? 280 + Math.round(seeded(mIdx) * 180) : status === 'Setup' ? 90 : 0;
      const downtimeMins = status === 'Breakdown' ? 140 : status === 'Maintenance' ? 240 : Math.round(seeded(mIdx + 2) * 55);
      const plannedToday = Math.round(rate * 7.5);
      const recordedToday = status === 'Running' ? Math.round(plannedToday * (0.62 + seeded(mIdx + 5) * 0.34)) : 0;
      machines.push({
        id: `MCH-${pad(mIdx, 3)}`,
        refNo: `${dept.slice(0, 3).toUpperCase()}-${pad(k + 1, 2)}`,
        factoryId,
        name: `${cat} #${k + 1}`,
        department: dept as Machine['department'],
        category: cat,
        manufacturer: mfg,
        model,
        planningRatePerHour: rate,
        capacityUnit: unit,
        currentJobRef: status === 'Running' || status === 'Setup' ? `WO-2026-${pad(1 + (mIdx % 180))}` : undefined,
        currentOperator: status === 'Running' ? pick(['M. Muthuvel', 'S. Prakash', 'K. Velu', 'R. Sekar', 'P. Murugesan'], mIdx) : undefined,
        shift: pick(['Shift A', 'Shift B', 'Shift C'], mIdx),
        runningMinutesToday: runningMins,
        downtimeMinutesToday: downtimeMins,
        recordedOutputToday: recordedToday,
        plannedOutputToday: plannedToday,
        nextMaintenanceDate: addDaysISO(today, 2 + (mIdx % 25)),
        operationalStatus: status,
        status: status === 'Breakdown' ? 'Down' : status === 'Maintenance' ? 'Maintenance' : 'Active',
        ...baseAudit,
      });
    }
  }

  // Employees (60)
  const firstNames = ['Muthu', 'Karthik', 'Senthil', 'Prakash', 'Saravanan', 'Balaji', 'Anitha', 'Kavitha', 'Priya', 'Revathi', 'Dinesh', 'Vignesh', 'Ramesh', 'Suresh', 'Arvind', 'Deepa', 'Lakshmi', 'Nithya', 'Mani', 'Kumar'];
  const initials = ['R.', 'S.', 'K.', 'M.', 'P.', 'T.', 'V.', 'A.', 'G.', 'D.'];
  const designations = [
    ['Spinning', 'Spinning Operator', 'FAC-01'],
    ['Weaving', 'Loom Operator', 'FAC-02'],
    ['Knitting', 'Knitting Operator', 'FAC-03'],
    ['Dyeing & Processing', 'Processing Operator', 'FAC-04'],
    ['Finishing', 'Finishing Operator', 'FAC-05'],
    ['Quality Control', 'Quality Inspector', 'FAC-05'],
    ['Maintenance', 'Maintenance Technician', 'FAC-02'],
    ['Stores', 'Storekeeper', 'FAC-01'],
    ['Packing & Dispatch', 'Packing Employee', 'FAC-05'],
    ['Production Planning', 'Shift Supervisor', 'FAC-02'],
  ] as const;

  const employees: Employee[] = Array.from({ length: 60 }, (_, i) => {
    const [dept, desig, fid] = pick(designations, i);
    return {
      id: `EMP-${pad(i + 1, 3)}`,
      refNo: `EMP-${pad(i + 1)}`,
      factoryId: fid,
      name: `${pick(initials, i)} ${pick(firstNames, i)}`,
      department: dept,
      designation: desig,
      employmentType: pick(['Permanent', 'Permanent', 'Permanent', 'Contract', 'Trainee'], i),
      phone: `+91 97890 ${pad(3000 + i * 19, 4)}X`,
      joiningDate: addDaysISO(today, -(180 + i * 24)),
      supervisorName: pick(['R. Sundaram', 'K. Manikandan', 'S. Karthikeyan', 'P. Elangovan', 'M. Selvakumar'], i),
      skills: [dept, pick(['Machine Operation', 'Inspection', 'Material Handling', 'Changeover'], i)],
      shift: pick(['Shift A', 'Shift B', 'Shift C', 'General'], i),
      compensationType: pick(['Monthly', 'Piece-Rate', 'Daily'], i),
      status: i % 19 === 0 ? 'On Leave' : 'Active',
      ...baseAudit,
    };
  });

  // BOMs (45)
  const bomVersions: BomVersion[] = Array.from({ length: 45 }, (_, i) => {
    const prod = pick([...yarnProducts, ...fabricProducts], i);
    const isYarn = prod.productType === 'yarn';
    const baseQty = isYarn ? 100 : 1000;
    const matA = isYarn ? pick(rawMaterialProducts.slice(0, 6), i) : pick(yarnProducts, i);
    const matB = isYarn ? pick(rawMaterialProducts.slice(0, 6), i + 1) : pick(yarnProducts, i + 2);
    const matC = pick(rawMaterialProducts.slice(7, 15), i);
    const rev = `R0${(i % 2) + 1}`;
    return {
      id: `BOM-${pad(i + 1, 3)}`,
      refNo: `BOM-${pad(i + 1)}-${rev}`,
      factoryId: prod.factoryId,
      productId: prod.id,
      productName: prod.name,
      bomType: isYarn ? 'Yarn Production BOM' : prod.category.includes('Knitted') ? 'Knitted Fabric BOM' : 'Woven Fabric BOM',
      revision: rev,
      baseOutputQty: baseQty,
      baseOutputUnit: prod.stockUnit,
      expectedYieldPercent: isYarn ? 84.5 : 95.5,
      effectiveDate: addDaysISO(today, -60 + (i % 45)),
      items: isYarn
        ? [
            { materialId: matA.id, materialName: matA.name, category: matA.category, requiredQty: 118, unit: 'kg', allowancePercent: 2, operation: 'Carding & Spinning', costPaise: matA.standardCostPaise },
          ]
        : [
            { materialId: matA.id, materialName: matA.name, category: matA.category, requiredQty: 98, unit: 'kg', allowancePercent: 3.5, operation: 'Warping / Knitting', costPaise: matA.standardCostPaise },
            { materialId: matB.id, materialName: matB.name, category: matB.category, requiredQty: 74, unit: 'kg', allowancePercent: 3.0, operation: 'Weaving / Knitting', costPaise: matB.standardCostPaise },
            { materialId: matC.id, materialName: matC.name, category: matC.category, requiredQty: 12, unit: 'kg', allowancePercent: 1.5, operation: 'Processing', costPaise: matC.standardCostPaise },
          ],
      status: i % 9 === 0 ? 'Pending Review' : i % 15 === 0 ? 'Superseded' : 'Approved',
      notes: 'Illustrative planning BOM — not a certified chemical or industrial recipe.',
      ...baseAudit,
    };
  });

  // Process Routes (25)
  const routeTemplates = {
    Spinning: ['Raw Material Preparation', 'Carding', 'Drawing', 'Spinning', 'Winding', 'Yarn Inspection', 'Packing'],
    Weaving: ['Yarn Preparation', 'Warping', 'Sizing', 'Weaving', 'Greige Inspection', 'Roll Winding'],
    Knitting: ['Yarn Issue', 'Circular Knitting', 'Greige Inspection', 'Roll Preparation'],
    'Finished Fabric': ['Greige Preparation', 'Textile Processing', 'Dyeing', 'Finishing', 'Final Inspection', 'Packing'],
  } as const;
  const routeTypes: ProcessRoute['routeType'][] = ['Spinning', 'Weaving', 'Knitting', 'Finished Fabric'];
  const processRoutes: ProcessRoute[] = Array.from({ length: 25 }, (_, i) => {
    const rt = pick(routeTypes, i);
    const prod = rt === 'Spinning' ? pick(yarnProducts, i) : pick(fabricProducts, i);
    const rev = `R0${(i % 2) + 1}`;
    return {
      id: `RTE-${pad(i + 1, 3)}`,
      refNo: `RTE-${pad(i + 1)}-${rev}`,
      factoryId: prod.factoryId,
      productId: prod.id,
      productName: prod.name,
      routeType: rt,
      revision: rev,
      operations: routeTemplates[rt].map((name, idx) => ({
        seq: (idx + 1) * 10,
        name,
        department: rt === 'Finished Fabric' ? (idx < 3 ? 'Dyeing & Processing' : 'Finishing') : rt,
        machineType: rt === 'Spinning' ? 'Ring Spinning Frame' : rt === 'Weaving' ? 'Air-Jet Loom' : rt === 'Knitting' ? 'Circular Knitting Machine' : 'Soft-Flow Dyeing Vessel',
        setupMinutes: 20 + idx * 10,
        ratePerHour: rt === 'Spinning' ? 48 : rt === 'Weaving' ? 42 : rt === 'Knitting' ? 24 : 180,
        outputUnit: prod.stockUnit,
        expectedYieldPercent: idx === 0 ? 98 : 97,
        qualityCheckpoint: name.includes('Inspection') || idx === routeTemplates[rt].length - 1,
        outsourced: rt === 'Finished Fabric' && idx === 2 && i % 4 === 0,
      })),
      status: 'Approved',
      ...baseAudit,
    };
  });

  // Enquiries (45)
  const enqStatuses = ['New', 'Requirement Review', 'Sample Required', 'Sample Development', 'Quotation Prepared', 'Negotiation', 'Approved', 'Converted', 'Lost'];
  const enquiries: Enquiry[] = Array.from({ length: 45 }, (_, i) => {
    const cust = pick(customers, i);
    const prod = pick(fabricProducts, i);
    return {
      id: `ENQ-${pad(i + 1, 3)}`,
      refNo: `ENQ-2026-${pad(i + 1)}`,
      factoryId: prod.factoryId,
      customerId: cust.id,
      customerName: cust.name,
      enquiryDate: addDaysISO(today, -(40 - (i % 35))),
      productCategory: prod.category,
      specificationSummary: `${prod.name} · ${prod.gsm || 160} GSM · ${prod.widthCm || 150} cm`,
      composition: prod.composition,
      widthCm: prod.widthCm,
      gsm: prod.gsm,
      colourShade: prod.colour,
      quantity: 1500 + (i % 8) * 750,
      unit: prod.salesUnit,
      targetRatePaise: Math.round(prod.sellingRatePaise * 0.96),
      deliveryDate: addDaysISO(today, 14 + (i % 30)),
      sampleRequired: i % 2 === 0,
      assignedTo: pick(execs, i),
      status: pick(enqStatuses, i),
      ...baseAudit,
    };
  });

  // Samples (45)
  const sampleTypes = ['Fabric Swatch', 'Lab Shade Sample', 'Yarn Sample', 'Trial Weaving Sample', 'Trial Knitting Sample', 'Finished Fabric Sample', 'Customer Approval Sample'];
  const sampleStatuses = ['Requested', 'Under Development', 'Ready', 'Shared Manually', 'Revision Required', 'Approved', 'Rejected'];
  const samples: SampleRecord[] = Array.from({ length: 45 }, (_, i) => {
    const enq = pick(enquiries, i);
    const prod = pick(fabricProducts, i);
    return {
      id: `SMP-${pad(i + 1, 3)}`,
      refNo: `SMP-2026-${pad(i + 1)}`,
      factoryId: prod.factoryId,
      customerId: enq.customerId,
      customerName: enq.customerName,
      enquiryId: enq.id,
      productId: prod.id,
      productName: prod.name,
      sampleType: pick(sampleTypes, i),
      requestedDate: addDaysISO(today, -(28 - (i % 20))),
      requiredDate: addDaysISO(today, 3 + (i % 15)),
      assignedDepartment: prod.category.includes('Knitted') ? 'Knitting' : 'Finishing',
      assignedEmployee: pick(employees, i).name,
      quantity: 5 + (i % 10),
      unit: 'm',
      colourShade: prod.colour,
      version: (i % 2) + 1,
      status: pick(sampleStatuses, i),
      feedback: i % 3 === 0 ? 'Handfeel and shade approved for bulk quotation.' : undefined,
      ...baseAudit,
    };
  });

  // Quotations (40)
  const qStatuses = ['Draft', 'Internal Review', 'Prepared', 'Shared Manually', 'Negotiation', 'Approved', 'Rejected', 'Converted'];
  const quotations: Quotation[] = Array.from({ length: 40 }, (_, i) => {
    const cust = pick(customers, i);
    const prod = pick(fabricProducts, i);
    const qty = 2000 + (i % 6) * 1000;
    const rate = prod.sellingRatePaise;
    const line = qty * rate;
    const disc = i % 3 === 0 ? 2 : 0;
    const packing = 12000 * 100;
    const freight = 18000 * 100;
    const taxable = Math.round(line * (1 - disc / 100)) + packing + freight;
    const tax = 5;
    return {
      id: `QUO-${pad(i + 1, 3)}`,
      refNo: `QUO-2026-${pad(i + 1)}`,
      factoryId: prod.factoryId,
      customerId: cust.id,
      customerName: cust.name,
      enquiryId: pick(enquiries, i).id,
      sampleId: pick(samples, i).id,
      productId: prod.id,
      productName: prod.name,
      quantity: qty,
      unit: prod.salesUnit,
      unitRatePaise: rate,
      discountPercent: disc,
      packingChargePaise: packing,
      freightChargePaise: freight,
      taxPercent: tax,
      grandTotalPaise: Math.round(taxable * (1 + tax / 100)),
      leadTimeDays: 18 + (i % 14),
      paymentTerms: `Net ${cust.paymentTermsDays} Days`,
      validityDate: addDaysISO(today, 15 + (i % 20)),
      version: 1,
      status: pick(qStatuses, i),
      ...baseAudit,
    };
  });

  // Sales Orders (65)
  const soStatuses = ['Confirmed', 'Material Planning', 'Production Planned', 'In Production', 'Quality Inspection', 'Finished Goods Ready', 'Partially Dispatched', 'Fully Dispatched', 'Completed'];
  const salesOrders: SalesOrder[] = Array.from({ length: 65 }, (_, i) => {
    const cust = pick(customers, i);
    const prod = pick(fabricProducts, i);
    const orderedQty = 2000 + (i % 10) * 600;
    const allocatedQty = Math.round(orderedQty * (i % 3 === 0 ? 0.35 : 0.15));
    const status = pick(soStatuses, i);
    const dispatchedQty = status === 'Completed' || status === 'Fully Dispatched' ? orderedQty : status === 'Partially Dispatched' ? Math.round(orderedQty * 0.55) : 0;
    return {
      id: `SO-${pad(i + 1, 3)}`,
      refNo: `SO-2026-${pad(i + 1)}`,
      factoryId: prod.factoryId,
      customerId: cust.id,
      customerName: cust.name,
      quotationId: i < 40 ? quotations[i].id : undefined,
      orderDate: addDaysISO(today, -(45 - (i % 40))),
      deliveryDate: addDaysISO(today, -6 + (i % 38)),
      productId: prod.id,
      productName: prod.name,
      orderedQty,
      unit: prod.salesUnit,
      allocatedQty,
      productionReqQty: Math.max(0, orderedQty - allocatedQty),
      dispatchedQty,
      unitRatePaise: prod.sellingRatePaise,
      orderValuePaise: orderedQty * prod.sellingRatePaise,
      paymentStatus: status === 'Completed' ? 'Paid' : status === 'Partially Dispatched' ? 'Partial' : 'Unpaid',
      qualityGrade: i % 5 === 0 ? 'Grade A Strict' : 'Grade A',
      shadeRequirement: prod.colour,
      customerRef: `PO-C-${200 + i}`,
      status,
      ...baseAudit,
    };
  });

  // Production Orders (90)
  const poStatuses = ['Planned', 'Awaiting Material', 'Released', 'Scheduled', 'In Progress', 'In Progress', 'Quality Hold', 'Partially Completed', 'Completed', 'Closed'];
  const productionOrders: ProductionOrder[] = Array.from({ length: 90 }, (_, i) => {
    const so = pick(salesOrders, i);
    const prod = fabricProducts.find((p) => p.id === so.productId) || pick(fabricProducts, i);
    const bom = pick(bomVersions, i);
    const route = pick(processRoutes, i);
    const status = pick(poStatuses, i);
    const planned = Math.max(800, so.productionReqQty || 2000);
    const good = status === 'Completed' || status === 'Closed' ? Math.round(planned * 0.96) : status === 'In Progress' ? Math.round(planned * (0.25 + seeded(i) * 0.55)) : status === 'Partially Completed' ? Math.round(planned * 0.72) : 0;
    const rej = Math.round(good * 0.025);
    const wip = status === 'In Progress' || status === 'Quality Hold' ? Math.max(0, planned - good - rej) : 0;
    return {
      id: `PRDORD-${pad(i + 1, 3)}`,
      refNo: `PRD-2026-${pad(i + 1)}`,
      factoryId: prod.factoryId,
      salesOrderId: so.id,
      salesOrderRef: so.refNo,
      productId: prod.id,
      productName: prod.name,
      bomId: bom.id,
      bomRef: bom.refNo,
      routeId: route.id,
      routeRef: route.refNo,
      department: prod.category.includes('Knitted') ? 'Knitting' : prod.category.includes('Dyed') ? 'Dyeing & Processing' : 'Weaving',
      plannedQty: planned,
      goodQty: good,
      wipQty: wip,
      rejectedQty: rej,
      unit: prod.stockUnit,
      startDate: addDaysISO(today, -(25 - (i % 22))),
      targetDate: addDaysISO(today, -4 + (i % 26)),
      currentOperation: pick(route.operations, i).name,
      priority: pick(['Normal', 'Normal', 'High', 'Urgent', 'Low'], i),
      managerName: pick(['R. Sundaram', 'K. Manikandan', 'S. Karthikeyan', 'P. Elangovan'], i),
      requiredGrade: 'Grade A',
      status,
      ...baseAudit,
    };
  });

  // Work Orders (240)
  const woStatuses = ['Pending', 'Awaiting Input', 'Ready', 'Assigned', 'Setup', 'Running', 'Running', 'Quality Hold', 'Completed'];
  const workOrders: WorkOrder[] = Array.from({ length: 240 }, (_, i) => {
    const po = pick(productionOrders, i);
    const m = pick(machines, i);
    const status = pick(woStatuses, i);
    const plannedOut = Math.round(po.plannedQty / 2.5);
    const actualOut = status === 'Completed' ? plannedOut : status === 'Running' ? Math.round(plannedOut * (0.3 + seeded(i) * 0.55)) : 0;
    return {
      id: `WO-${pad(i + 1, 3)}`,
      refNo: `WO-2026-${pad(i + 1)}`,
      factoryId: po.factoryId,
      productionOrderId: po.id,
      productionOrderRef: po.refNo,
      operationName: po.currentOperation,
      department: po.department,
      productId: po.productId,
      productName: po.productName,
      machineId: m.id,
      machineRef: m.refNo,
      shift: pick(['Shift A', 'Shift B', 'Shift C'], i),
      supervisorName: pick(['K. Manikandan', 'S. Karthikeyan', 'P. Elangovan', 'M. Selvakumar'], i),
      operatorName: pick(employees, i).name,
      plannedInputQty: Math.round(plannedOut * 1.04),
      plannedOutputQty: plannedOut,
      actualOutputQty: actualOut,
      rejectedQty: Math.round(actualOut * 0.02),
      wasteQty: Math.round(actualOut * 0.03),
      unit: po.unit,
      plannedStart: addDaysISO(today, -(12 - (i % 15))),
      plannedEnd: addDaysISO(today, 2 + (i % 14)),
      qualityCheckpoint: i % 3 === 0,
      status,
      ...baseAudit,
    };
  });

  // Shift Production Entries (300)
  const prodDepts: ProductionEntry['department'][] = ['Spinning', 'Weaving', 'Knitting', 'Dyeing & Processing', 'Finishing'];
  const productionEntries: ProductionEntry[] = Array.from({ length: 300 }, (_, i) => {
    const wo = pick(workOrders, i);
    const dept = pick(prodDepts, i);
    const m = machines.find((x) => x.department === dept) || pick(machines, i);
    const planned = dept === 'Spinning' || dept === 'Knitting' ? 140 + (i % 5) * 35 : 260 + (i % 6) * 55;
    const good = Math.round(planned * (0.82 + seeded(i) * 0.19));
    const rej = Math.round(good * (0.01 + seeded(i + 3) * 0.03));
    const rework = Math.round(good * 0.015);
    const waste = Math.round(planned * 0.03);
    return {
      id: `PE-${pad(i + 1, 3)}`,
      refNo: `PRD-ENT-${pad(i + 1)}`,
      factoryId: m.factoryId,
      productionDate: addDaysISO(today, -(i % 28)),
      department: dept,
      shift: pick(['Shift A', 'Shift B', 'Shift C'], i),
      productionOrderId: wo.productionOrderId,
      productionOrderRef: wo.productionOrderRef,
      workOrderId: wo.id,
      workOrderRef: wo.refNo,
      machineId: m.id,
      machineRef: m.refNo,
      operatorName: pick(employees, i).name,
      inputLotRef: `LOT-2026-${pad(1 + (i % 120))}`,
      inputQty: good + rej + waste,
      plannedQty: planned,
      grossOutputQty: good + rej + rework,
      goodOutputQty: good,
      rejectedQty: rej,
      reworkQty: rework,
      wasteQty: waste,
      unit: dept === 'Spinning' || dept === 'Knitting' ? 'kg' : 'm',
      runningMinutes: 380 + Math.round(seeded(i) * 80),
      setupMinutes: 20 + (i % 4) * 10,
      downtimeMinutes: Math.round(seeded(i + 9) * 45),
      status: i % 11 === 0 ? 'Submitted' : 'Approved',
      ...baseAudit,
    };
  });

  // Material Lots (180)
  const materialLots: MaterialLot[] = Array.from({ length: 180 }, (_, i) => {
    const isYarn = i >= 80;
    const prod = isYarn ? pick(yarnProducts, i) : pick(rawMaterialProducts, i);
    const wh = isYarn ? warehouses[2] : prod.category === 'Processing Materials' ? warehouses[8] : warehouses[0];
    const physical = isYarn ? 420 + Math.round(seeded(i) * 1400) : 650 + Math.round(seeded(i) * 2800);
    const reserved = Math.round(physical * (i % 3 === 0 ? 0.25 : 0.1));
    const qStatus: MaterialLot['qualityStatus'] = i % 15 === 0 ? 'Quality Hold' : i % 19 === 0 ? 'Inspection Pending' : i % 29 === 0 ? 'Rejected' : 'Accepted';
    const held = qStatus === 'Accepted' ? 0 : Math.round(physical * 0.4);
    const available = Math.max(0, physical - reserved - held);
    return {
      id: `LOT-${pad(i + 1, 3)}`,
      refNo: `LOT-2026-${pad(i + 1)}`,
      factoryId: wh.factoryId,
      productId: prod.id,
      productName: prod.name,
      category: prod.category,
      warehouseId: wh.id,
      warehouseName: wh.name,
      locationBin: `R${1 + (i % 8)}-B${1 + (i % 6)}`,
      supplierLot: `SL-${1000 + i}`,
      supplierName: pick(suppliers, i).name,
      unit: prod.stockUnit,
      physicalQty: physical,
      reservedQty: reserved,
      qualityHeldQty: held,
      availableQty: available,
      unitCostPaise: prod.standardCostPaise,
      qualityStatus: qStatus,
      expiryDate: prod.category === 'Processing Materials' ? addDaysISO(today, 30 + (i % 180)) : undefined,
      coneCount: isYarn && prod.coneWeightKg ? Math.round(physical / prod.coneWeightKg) : undefined,
      grossWeightKg: isYarn ? Math.round(physical * 1.04) : undefined,
      tareWeightKg: isYarn ? Math.round(physical * 0.04) : undefined,
      status: available <= prod.minStock * 0.2 ? 'Low Stock' : 'Active',
      ...baseAudit,
    };
  });

  // Shade Lots (40)
  const shadePalette = [
    ['Deep Navy', '#1B365D'], ['Sky Blue', '#76A9CE'], ['Crimson Red', '#9E2A2B'],
    ['Olive Green', '#556B2F'], ['Charcoal', '#36454F'], ['Pure White', '#F4F5F7'],
    ['Jet Black', '#1C1F22'], ['Sand Beige', '#D6C4A8'], ['Royal Blue', '#2B54A4'],
    ['Indigo', '#354F78'], ['Industrial Blue', '#245578'], ['Grey Melange', '#8E99A2'],
  ] as const;
  const shadeStatuses = ['Accepted', 'Accepted', 'Accepted', 'Pending Review', 'Conditional Acceptance', 'Shade Hold', 'Reprocessing Required'];
  const shadeLots: ShadeLot[] = Array.from({ length: 40 }, (_, i) => {
    const [colourRef, swatchHex] = pick(shadePalette, i);
    const prod = pick(fabricProducts, i);
    return {
      id: `SHD-${pad(i + 1, 3)}`,
      refNo: `SHD-2026-${pad(i + 1)}`,
      factoryId: 'FAC-04',
      productName: prod.name,
      colourRef,
      swatchHex,
      processingBatchRef: `BCH-2026-${pad(1 + (i % 100))}`,
      rollCount: 6 + (i % 8),
      comparisonOutcome: i % 6 === 0 ? 'Minor deviation vs reference swatch' : 'Matches approved reference swatch',
      inspectorName: 'V. Anitha',
      status: pick(shadeStatuses, i),
      ...baseAudit,
    };
  });

  // Fabric Rolls (300)
  const rollStockStatuses: FabricRoll['stockStatus'][] = ['Available', 'Available', 'Available', 'Reserved', 'Packed', 'Dispatched', 'Consumed', 'Rejected'];
  const fabricRolls: FabricRoll[] = Array.from({ length: 300 }, (_, i) => {
    const prod = pick(fabricProducts, i);
    const po = pick(productionOrders, i);
    const shade = pick(shadeLots, i);
    const lengthM = 60 + Math.round(seeded(i) * 65);
    const widthCm = prod.widthCm || 150;
    const gsm = prod.gsm || 165;
    const netWeightKg = estimateFabricWeightKg(lengthM, widthCm, gsm);
    const defectScore = Math.round(seeded(i + 11) * 32);
    const grade = assignFabricGrade(defectScore);
    const qStatus: FabricRoll['qualityStatus'] = grade === 'Rejected' ? 'Rejected' : i % 17 === 0 ? 'On Hold' : i % 19 === 0 ? 'Inspection Pending' : 'Accepted';
    const stockStatus: FabricRoll['stockStatus'] = qStatus === 'Rejected' ? 'Rejected' : pick(rollStockStatuses, i);
    const wh = prod.category.includes('Greige') ? warehouses[4] : stockStatus === 'Rejected' ? warehouses[13] : warehouses[10];
    return {
      id: `ROL-${pad(i + 1, 3)}`,
      refNo: `ROL-2026-${pad(i + 1)}`,
      factoryId: wh.factoryId,
      productId: prod.id,
      productName: prod.name,
      fabricCode: prod.code,
      productionOrderId: po.id,
      productionOrderRef: po.refNo,
      batchRef: shade.processingBatchRef,
      shadeLotRef: shade.refNo,
      lengthM,
      netWeightKg,
      widthCm,
      gsm,
      colour: shade.colourRef,
      grade,
      warehouseId: wh.id,
      warehouseName: wh.name,
      rackLocation: `Z${1 + (i % 4)}-R${1 + (i % 10)}-S${1 + (i % 4)}`,
      qualityStatus: qStatus,
      stockStatus,
      allocatedOrderRef: stockStatus === 'Reserved' || stockStatus === 'Packed' || stockStatus === 'Dispatched' ? pick(salesOrders, i).refNo : undefined,
      defectScore,
      status: stockStatus,
      ...baseAudit,
    };
  });

  // WIP Lots (80)
  const wipLots: WipLot[] = Array.from({ length: 80 }, (_, i) => {
    const po = pick(productionOrders, i);
    return {
      id: `WIP-${pad(i + 1, 3)}`,
      refNo: `WIP-2026-${pad(i + 1)}`,
      factoryId: po.factoryId,
      productionOrderId: po.id,
      productionOrderRef: po.refNo,
      productId: po.productId,
      productName: po.productName,
      batchRef: `BCH-2026-${pad(1 + (i % 100))}`,
      currentOperation: po.currentOperation,
      previousOperation: 'Yarn Preparation',
      nextOperation: 'Quality Inspection',
      quantity: 250 + (i % 8) * 180,
      unit: po.unit,
      location: pick(['Weaving Floor A', 'Knitting Bay B', 'Dyeing Staging', 'Finishing Hold', 'QC Inspection Bay'], i),
      qualityStatus: i % 10 === 0 ? 'Quality Hold' : i % 8 === 0 ? 'Rework' : i % 5 === 0 ? 'Pending' : 'Accepted',
      ageDays: 1 + (i % 18),
      status: i % 10 === 0 ? 'On Hold' : 'Active',
      ...baseAudit,
    };
  });

  // Waste Records (35) & Rework Orders (20)
  const wasteCats = ['Fibre Waste', 'Yarn Waste', 'Weaving Waste', 'Knitting Waste', 'Roll-End Waste', 'Processing Loss', 'Rejected Fabric', 'Packing Waste', 'Recoverable Scrap'];
  const wasteRecords: WasteRecord[] = Array.from({ length: 35 }, (_, i) => {
    const po = pick(productionOrders, i);
    return {
      id: `WST-${pad(i + 1, 3)}`,
      refNo: `WST-2026-${pad(i + 1)}`,
      factoryId: po.factoryId,
      productionOrderId: po.id,
      productionOrderRef: po.refNo,
      department: po.department,
      inputLotRef: `LOT-2026-${pad(1 + (i % 90))}`,
      category: pick(wasteCats, i),
      quantity: 14 + Math.round(seeded(i) * 48),
      unit: po.unit,
      recoverable: i % 3 !== 0,
      reason: pick(['Normal edge trim', 'Start-up tension variance', 'Broken end waste', 'Batch changeover loss'], i),
      approvedBy: 'R. Sundaram',
      status: i % 4 === 0 ? 'Pending' : 'Recorded',
      ...baseAudit,
    };
  });

  const reworkOrders: ReworkOrder[] = Array.from({ length: 20 }, (_, i) => {
    const po = pick(productionOrders, i);
    const qty = 80 + (i % 5) * 40;
    return {
      id: `RWK-${pad(i + 1, 3)}`,
      refNo: `RWK-2026-${pad(i + 1)}`,
      factoryId: po.factoryId,
      productionOrderId: po.id,
      productionOrderRef: po.refNo,
      lotRef: `BCH-2026-${pad(1 + i)}`,
      defectReason: pick(['Shade variation', 'Crease mark', 'Surface stain', 'Width tolerance drift'], i),
      quantity: qty,
      unit: po.unit,
      reworkOperation: pick(['Re-finishing', 'Shade Correction Batch', 'Spot Cleaning & Re-inspection'], i),
      machineRef: pick(machines, i).refNo,
      estimatedCostPaise: (4500 + i * 800) * 100,
      recoveredQty: Math.round(qty * 0.85),
      remainingRejectedQty: Math.round(qty * 0.15),
      status: pick(['Open', 'In Progress', 'Completed'], i),
      ...baseAudit,
    };
  });

  // Stock Movements (500)
  const moveTypes = ['Purchase Receipt', 'Production Receipt', 'Material Issue', 'Material Consumption', 'Material Return', 'WIP Transfer', 'Warehouse Transfer', 'Sales Dispatch', 'Quality Hold', 'Waste'];
  const stockMovements: StockMovement[] = Array.from({ length: 500 }, (_, i) => {
    const lot = pick(materialLots, i);
    const mt = pick(moveTypes, i);
    return {
      id: `MOV-${pad(i + 1, 4)}`,
      refNo: `MOV-2026-${pad(i + 1)}`,
      factoryId: lot.factoryId,
      movementType: mt,
      productId: lot.productId,
      productName: lot.productName,
      lotRef: lot.refNo,
      warehouseId: lot.warehouseId,
      warehouseName: lot.warehouseName,
      destinationWarehouse: mt === 'Warehouse Transfer' ? pick(warehouses, i + 3).name : undefined,
      quantity: 40 + Math.round(seeded(i) * 320),
      unit: lot.unit,
      referenceDoc: `PRD-2026-${pad(1 + (i % 90))}`,
      movementDate: addDaysISO(today, -(i % 35)),
      status: 'Posted',
      ...baseAudit,
    };
  });

  // Reservations (120), Issues (100), Returns (50), Transfers (40), Counts (30)
  const materialReservations: MaterialReservation[] = Array.from({ length: 120 }, (_, i) => {
    const po = pick(productionOrders, i);
    const lot = pick(materialLots, i);
    const req = 180 + (i % 6) * 60;
    return {
      id: `RES-${pad(i + 1, 3)}`,
      refNo: `RES-2026-${pad(i + 1)}`,
      factoryId: po.factoryId,
      productionOrderId: po.id,
      productionOrderRef: po.refNo,
      productId: lot.productId,
      productName: lot.productName,
      lotRef: lot.refNo,
      warehouseName: lot.warehouseName,
      requiredQty: req,
      reservedQty: i % 5 === 0 ? Math.round(req * 0.6) : req,
      unit: lot.unit,
      requiredDate: addDaysISO(today, 1 + (i % 15)),
      status: i % 5 === 0 ? 'Partially Reserved' : i % 7 === 0 ? 'Issued' : 'Reserved',
      ...baseAudit,
    };
  });

  const materialIssues: MaterialIssue[] = Array.from({ length: 100 }, (_, i) => {
    const po = pick(productionOrders, i);
    const lot = pick(materialLots, i);
    const issued = 120 + (i % 8) * 35;
    const consumed = Math.round(issued * 0.85);
    return {
      id: `ISS-${pad(i + 1, 3)}`,
      refNo: `ISS-2026-${pad(i + 1)}`,
      factoryId: po.factoryId,
      productionOrderId: po.id,
      productionOrderRef: po.refNo,
      workOrderRef: pick(workOrders, i).refNo,
      productId: lot.productId,
      productName: lot.productName,
      lotRef: lot.refNo,
      warehouseName: lot.warehouseName,
      issuedQty: issued,
      consumedQty: consumed,
      returnedQty: i % 4 === 0 ? Math.max(0, issued - consumed) : 0,
      unit: lot.unit,
      issueDate: addDaysISO(today, -(i % 25)),
      issuedBy: 'G. Murugan',
      receivingDepartment: po.department,
      status: i % 6 === 0 ? 'Issued' : 'Consumed',
      ...baseAudit,
    };
  });

  const materialReturns: MaterialReturn[] = Array.from({ length: 50 }, (_, i) => {
    const iss = pick(materialIssues, i);
    return {
      id: `MRT-${pad(i + 1, 3)}`,
      refNo: `RTN-2026-${pad(i + 1)}`,
      factoryId: iss.factoryId,
      issueRef: iss.refNo,
      productionOrderRef: iss.productionOrderRef,
      productName: iss.productName,
      lotRef: iss.lotRef,
      returnQty: 12 + (i % 15),
      unit: iss.unit,
      condition: i % 9 === 0 ? 'Held' : 'Good',
      destinationWarehouse: iss.warehouseName,
      returnedBy: pick(employees, i).name,
      returnDate: addDaysISO(today, -(i % 20)),
      status: i % 9 === 0 ? 'Inspection Pending' : 'Accepted',
      ...baseAudit,
    };
  });

  const stockTransfers: StockTransfer[] = Array.from({ length: 35 }, (_, i) => {
    const lot = pick(materialLots, i);
    const qty = 80 + (i % 7) * 40;
    return {
      id: `TRF-${pad(i + 1, 3)}`,
      refNo: `TRF-2026-${pad(i + 1)}`,
      factoryId: lot.factoryId,
      sourceWarehouse: lot.warehouseName,
      destinationWarehouse: pick(warehouses, i + 4).name,
      productName: lot.productName,
      lotRef: lot.refNo,
      quantity: qty,
      unit: lot.unit,
      dispatchDate: addDaysISO(today, -(i % 14)),
      expectedReceiptDate: addDaysISO(today, 2 + (i % 5)),
      receivedQty: i % 4 === 0 ? 0 : qty,
      responsibleEmployee: pick(employees, i).name,
      status: i % 4 === 0 ? 'In Transit' : 'Received',
      ...baseAudit,
    };
  });

  const stockCounts: StockCount[] = Array.from({ length: 30 }, (_, i) => {
    const lot = pick(materialLots, i);
    const diff = i % 3 === 0 ? -Math.round(5 + seeded(i) * 18) : i % 5 === 0 ? 6 : 0;
    return {
      id: `CNT-${pad(i + 1, 3)}`,
      refNo: `CNT-2026-${pad(i + 1)}`,
      factoryId: lot.factoryId,
      warehouseName: lot.warehouseName,
      productName: lot.productName,
      lotRef: lot.refNo,
      systemQty: lot.physicalQty,
      countedQty: lot.physicalQty + diff,
      differenceQty: diff,
      unit: lot.unit,
      countDate: addDaysISO(today, -(i % 15)),
      countedBy: 'G. Murugan',
      reason: diff !== 0 ? 'Moisture / handling variance under review' : 'Matched system count',
      status: diff === 0 ? 'Verified' : i % 2 === 0 ? 'Pending Approval' : 'Approved',
      ...baseAudit,
    };
  });

  // Procurement: Requisitions (60), Quotes (50), POs (60), GRNs (50), Returns (20), Job Work (25)
  const purchaseRequisitions: PurchaseRequisition[] = Array.from({ length: 60 }, (_, i) => {
    const mat = pick([...rawMaterialProducts, ...yarnProducts], i);
    const qty = 500 + (i % 8) * 250;
    return {
      id: `PRQ-${pad(i + 1, 3)}`,
      refNo: `PRQ-2026-${pad(i + 1)}`,
      factoryId: mat.factoryId,
      materialId: mat.id,
      materialName: mat.name,
      requiredQty: qty,
      unit: mat.stockUnit,
      requiredByDate: addDaysISO(today, 3 + (i % 20)),
      productionOrderRef: pick(productionOrders, i).refNo,
      department: 'Production Planning',
      preferredSupplier: pick(suppliers, i).name,
      estimatedRatePaise: mat.standardCostPaise,
      estimatedTotalPaise: qty * mat.standardCostPaise,
      priority: pick(['Normal', 'High', 'Urgent', 'Low'], i),
      status: pick(['Submitted', 'Approved', 'Converted to PO', 'Draft'], i),
      ...baseAudit,
    };
  });

  const supplierQuotes: SupplierQuote[] = Array.from({ length: 50 }, (_, i) => {
    const req = pick(purchaseRequisitions, i);
    const supp = pick(suppliers, i);
    const rate = Math.round(req.estimatedRatePaise * (0.94 + seeded(i) * 0.12));
    const transport = 8500 * 100;
    const tax = 5;
    return {
      id: `SQT-${pad(i + 1, 3)}`,
      refNo: `SQT-2026-${pad(i + 1)}`,
      factoryId: req.factoryId,
      supplierId: supp.id,
      supplierName: supp.name,
      requisitionRef: req.refNo,
      materialName: req.materialName,
      offeredQty: req.requiredQty,
      unit: req.unit,
      ratePaise: rate,
      transportCostPaise: transport,
      taxPercent: tax,
      landedTotalPaise: Math.round((req.requiredQty * rate + transport) * (1 + tax / 100)),
      leadTimeDays: 4 + (i % 10),
      validityDate: addDaysISO(today, 10 + (i % 14)),
      status: pick(['Received', 'Shortlisted', 'Selected', 'Rejected'], i),
      ...baseAudit,
    };
  });

  const purchaseOrders: PurchaseOrder[] = Array.from({ length: 60 }, (_, i) => {
    const supp = pick(suppliers, i);
    const mat = pick([...rawMaterialProducts, ...yarnProducts], i);
    const ordered = 800 + (i % 7) * 300;
    const status = pick(['Approved', 'Ordered Manually', 'Partially Received', 'Received', 'Closed'], i);
    const received = status === 'Received' || status === 'Closed' ? ordered : status === 'Partially Received' ? Math.round(ordered * 0.55) : 0;
    return {
      id: `PO-${pad(i + 1, 3)}`,
      refNo: `PO-2026-${pad(i + 1)}`,
      factoryId: mat.factoryId,
      supplierId: supp.id,
      supplierName: supp.name,
      requisitionRef: purchaseRequisitions[i].refNo,
      warehouseName: mat.category === 'Yarn' ? warehouses[2].name : warehouses[0].name,
      purchaseDate: addDaysISO(today, -(30 - (i % 25))),
      deliveryDate: addDaysISO(today, -3 + (i % 24)),
      materialName: mat.name,
      orderedQty: ordered,
      receivedQty: received,
      unit: mat.stockUnit,
      ratePaise: mat.standardCostPaise,
      taxPercent: 5,
      totalValuePaise: Math.round(ordered * mat.standardCostPaise * 1.05),
      paymentTerms: `Net ${supp.paymentTermsDays} Days`,
      status,
      ...baseAudit,
    };
  });

  const goodsReceipts: GoodsReceipt[] = Array.from({ length: 50 }, (_, i) => {
    const po = pick(purchaseOrders, i);
    const rec = Math.round(po.orderedQty * (i % 3 === 0 ? 0.6 : 1));
    const rej = i % 7 === 0 ? Math.round(rec * 0.05) : 0;
    return {
      id: `GRN-${pad(i + 1, 3)}`,
      refNo: `GRN-2026-${pad(i + 1)}`,
      factoryId: po.factoryId,
      purchaseOrderId: po.id,
      purchaseOrderRef: po.refNo,
      supplierName: po.supplierName,
      warehouseName: po.warehouseName,
      receiptDate: addDaysISO(today, -(i % 22)),
      materialName: po.materialName,
      orderedQty: po.orderedQty,
      receivedQty: rec,
      acceptedQty: rec - rej,
      rejectedQty: rej,
      unit: po.unit,
      supplierLot: `SUP-LOT-${200 + i}`,
      internalLot: `LOT-2026-${pad(1 + i)}`,
      receivedBy: 'G. Murugan',
      status: i % 8 === 0 ? 'Inspection Pending' : 'Accepted',
      ...baseAudit,
    };
  });

  const supplierReturns: SupplierReturn[] = Array.from({ length: 20 }, (_, i) => {
    const grn = pick(goodsReceipts, i);
    return {
      id: `SRN-${pad(i + 1, 3)}`,
      refNo: `SRN-2026-${pad(i + 1)}`,
      factoryId: grn.factoryId,
      supplierName: grn.supplierName,
      grnRef: grn.refNo,
      materialName: grn.materialName,
      lotRef: grn.internalLot,
      returnQty: 25 + (i % 5) * 15,
      unit: grn.unit,
      reason: pick(['Moisture above limit', 'Count variation', 'Package damage', 'Shade mismatch'], i),
      creditAmountPaise: (12500 + i * 2400) * 100,
      status: pick(['Approved', 'Return Recorded', 'Credit Recorded', 'Requested'], i),
      ...baseAudit,
    };
  });

  const jobWorkOrders: JobWorkOrder[] = Array.from({ length: 25 }, (_, i) => {
    const po = pick(productionOrders, i);
    const issued = 600 + (i % 6) * 200;
    const status = pick(['Material Dispatched', 'With Vendor', 'Partially Returned', 'Returned', 'Completed'], i);
    const retGood = status === 'Completed' || status === 'Returned' ? Math.round(issued * 0.94) : status === 'Partially Returned' ? Math.round(issued * 0.5) : 0;
    const waste = status === 'Completed' ? Math.round(issued * 0.04) : 0;
    return {
      id: `JW-${pad(i + 1, 3)}`,
      refNo: `JW-2026-${pad(i + 1)}`,
      factoryId: po.factoryId,
      productionOrderRef: po.refNo,
      jobWorkType: pick(['Outsourced Dyeing', 'Outsourced Weaving', 'Outsourced Knitting', 'Outsourced Finishing'], i),
      vendorName: pick(['Perundurai Dye House', 'Erode Powerloom Jobworks', 'Tiruppur Knit Partners', 'Salem Finishing Associates'], i),
      materialName: po.productName,
      inputLotRef: `BCH-2026-${pad(1 + i)}`,
      issuedQty: issued,
      returnedGoodQty: retGood,
      returnedRejectedQty: i % 6 === 0 && retGood > 0 ? 12 : 0,
      unusedReturnedQty: status === 'Completed' ? Math.max(0, issued - retGood - waste) : 0,
      wasteQty: waste,
      unit: po.unit,
      ratePerUnitPaise: 3200,
      dispatchDate: addDaysISO(today, -(15 - (i % 12))),
      expectedReturnDate: addDaysISO(today, 3 + (i % 10)),
      status,
      ...baseAudit,
    };
  });

  // Quality: Inspections (200), Holds (25), Complaints (15)
  const qResults: QualityInspection['result'][] = ['Passed', 'Passed', 'Passed', 'Passed', 'Conditionally Accepted', 'Quality Hold', 'Rejected', 'Pending'];
  const qualityInspections: QualityInspection[] = Array.from({ length: 200 }, (_, i) => {
    const type: QualityInspection['inspectionType'] = i < 60 ? 'Incoming' : i < 120 ? 'In-Process' : 'Fabric Roll';
    const roll = pick(fabricRolls, i);
    const result = pick(qResults, i);
    const score = type === 'Fabric Roll' ? roll.defectScore || 8 : Math.round(seeded(i) * 14);
    return {
      id: `QC-${pad(i + 1, 3)}`,
      refNo: `QC-2026-${pad(i + 1)}`,
      factoryId: type === 'Incoming' ? 'FAC-01' : 'FAC-05',
      inspectionType: type,
      sourceRef: type === 'Incoming' ? pick(goodsReceipts, i).refNo : type === 'In-Process' ? pick(workOrders, i).refNo : roll.productionOrderRef,
      productName: type === 'Incoming' ? pick(goodsReceipts, i).materialName : roll.productName,
      lotOrRollRef: type === 'Fabric Roll' ? roll.refNo : `LOT-2026-${pad(1 + (i % 120))}`,
      parameterSummary: type === 'Fabric Roll' ? `GSM ${roll.gsm} / Width ${roll.widthCm} cm` : 'Count / Moisture / Visual',
      targetValue: type === 'Fabric Roll' ? `${roll.gsm} ±5 GSM` : 'Within Spec',
      recordedValue: type === 'Fabric Roll' ? `${roll.gsm + (i % 5) - 2} GSM` : result === 'Passed' ? 'Nominal' : 'Variance Detected',
      defectScore: score,
      grade: type === 'Fabric Roll' ? roll.grade : undefined,
      result,
      inspectorName: 'V. Anitha',
      inspectionDate: addDaysISO(today, -(i % 25)),
      defects: type === 'Fabric Roll' && score > 0 ? [
        { positionM: Math.round(roll.lengthM * 0.22), category: 'Missing Yarn', points: Math.min(4, Math.ceil(score / 3)) },
        { positionM: Math.round(roll.lengthM * 0.64), category: 'Stain', points: Math.min(4, Math.floor(score / 3)) },
      ] : [],
      status: result,
      ...baseAudit,
    };
  });

  const qualityHolds: QualityHold[] = Array.from({ length: 25 }, (_, i) => {
    const roll = pick(fabricRolls, i * 3);
    return {
      id: `QH-${pad(i + 1, 3)}`,
      refNo: `HLD-2026-${pad(i + 1)}`,
      factoryId: roll.factoryId,
      itemName: roll.productName,
      lotRef: roll.refNo,
      quantity: roll.lengthM,
      unit: 'm',
      reason: pick(['Shade variation vs reference', 'GSM below tolerance', 'Visible surface stain', 'Edge defect'], i),
      inspectionRef: pick(qualityInspections, i).refNo,
      reportedDate: addDaysISO(today, -(i % 16)),
      reviewerName: 'V. Anitha',
      proposedDisposition: pick(['Rework', 'Conditional Acceptance', 'Downgrade', 'Reject'], i),
      status: pick(['Open Hold', 'Under Review', 'Resolved'], i),
      ...baseAudit,
    };
  });

  const customerComplaints: CustomerComplaint[] = Array.from({ length: 15 }, (_, i) => {
    const so = pick(salesOrders, i);
    return {
      id: `CMP-${pad(i + 1, 3)}`,
      refNo: `CMP-2026-${pad(i + 1)}`,
      factoryId: so.factoryId,
      customerName: so.customerName,
      salesOrderRef: so.refNo,
      dispatchRef: `DSP-2026-${pad(1 + i)}`,
      lotOrRollRef: `ROL-2026-${pad(1 + i * 5)}`,
      category: pick(['Shade Difference', 'Length Shortage', 'Surface Defect', 'Packing Damage'], i),
      reportedQty: 65 + (i % 4) * 35,
      unit: so.unit,
      description: 'Customer reported localized variance during cutting inspection.',
      assignedManager: 'V. Anitha',
      correctiveAction: i % 2 === 0 ? 'Root-cause review completed; replacement roll earmarked.' : undefined,
      status: pick(['Reported', 'Under Investigation', 'Action Required', 'Resolved'], i),
      ...baseAudit,
    };
  });

  // Machine Schedules (150), Downtime (90), Maintenance (35)
  const machineSchedules: MachineSchedule[] = Array.from({ length: 150 }, (_, i) => {
    const m = pick(machines, i);
    const wo = pick(workOrders, i);
    const startOffset = -2 + (i % 14);
    const durDays = 1 + (i % 3);
    return {
      id: `SCH-${pad(i + 1, 3)}`,
      refNo: `SCH-2026-${pad(i + 1)}`,
      factoryId: m.factoryId,
      machineId: m.id,
      machineRef: m.refNo,
      department: m.department,
      workOrderRef: wo.refNo,
      productionOrderRef: wo.productionOrderRef,
      productName: wo.productName,
      startDate: addDaysISO(today, startOffset),
      endDate: addDaysISO(today, startOffset + durDays),
      durationHours: durDays * 16,
      entryType: i % 12 === 0 ? 'Maintenance' : i % 9 === 0 ? 'Setup' : 'Production',
      status: 'Scheduled',
      ...baseAudit,
    };
  });

  const dtCats = ['Mechanical Issue', 'Electrical Issue', 'Material Waiting', 'Operator Unavailable', 'Changeover', 'Quality Review', 'Planned Maintenance', 'Utility Interruption'];
  const machineDowntime: MachineDowntime[] = Array.from({ length: 90 }, (_, i) => {
    const m = pick(machines, i);
    const cat = pick(dtCats, i);
    const dur = 25 + Math.round(seeded(i) * 145);
    return {
      id: `DT-${pad(i + 1, 3)}`,
      refNo: `DWN-2026-${pad(i + 1)}`,
      factoryId: m.factoryId,
      machineId: m.id,
      machineRef: m.refNo,
      department: m.department,
      workOrderRef: m.currentJobRef,
      shift: pick(['Shift A', 'Shift B', 'Shift C'], i),
      category: cat,
      startTime: `${addDaysISO(today, -(i % 20))}T09:15:00`,
      endTime: `${addDaysISO(today, -(i % 20))}T11:00:00`,
      durationMinutes: dur,
      planned: cat === 'Planned Maintenance' || cat === 'Changeover',
      reportedBy: pick(employees, i).name,
      technicianName: 'A. Vignesh',
      status: pick(['Resolved', 'Resolved', 'In Progress', 'Reported'], i),
      ...baseAudit,
    };
  });

  const maintenanceRecords: MaintenanceRecord[] = Array.from({ length: 35 }, (_, i) => {
    const m = pick(machines, i);
    const est = (6500 + (i % 6) * 4200) * 100;
    return {
      id: `MNT-${pad(i + 1, 3)}`,
      refNo: `MNT-2026-${pad(i + 1)}`,
      factoryId: m.factoryId,
      machineId: m.id,
      machineRef: m.refNo,
      category: i % 3 === 0 ? 'Corrective' : 'Preventive',
      issue: i % 3 === 0 ? 'Tension sensor calibration check (demo)' : 'Routine lubrication and alignment inspection',
      scheduledStart: addDaysISO(today, -(5 - (i % 18))),
      expectedCompletion: addDaysISO(today, 1 + (i % 6)),
      technicianName: 'A. Vignesh',
      estimatedCostPaise: est,
      actualCostPaise: i % 2 === 0 ? est : 0,
      spareParts: i % 3 === 0 ? 'Drive belt, bearing kit' : 'Standard consumables',
      status: pick(['Scheduled', 'In Progress', 'Completed', 'Awaiting Parts'], i),
      ...baseAudit,
    };
  });

  // Workforce: Attendance (250), Piece Rates (80), Staff Payments (40)
  const attStatuses = ['Present', 'Present', 'Present', 'Present', 'Late', 'Absent', 'Leave', 'Partial Shift'];
  const attendance: AttendanceRecord[] = Array.from({ length: 250 }, (_, i) => {
    const emp = pick(employees, i);
    const st = pick(attStatuses, i);
    return {
      id: `ATT-${pad(i + 1, 3)}`,
      refNo: `ATT-${pad(i + 1)}`,
      factoryId: emp.factoryId,
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.department,
      shift: emp.shift,
      date: addDaysISO(today, -(i % 7)),
      checkIn: st === 'Absent' || st === 'Leave' ? undefined : '08:02',
      checkOut: st === 'Absent' || st === 'Leave' ? undefined : '16:15',
      workingHours: st === 'Absent' || st === 'Leave' ? 0 : st === 'Partial Shift' ? 4 : 8,
      status: st,
      ...baseAudit,
    };
  });

  const pieceRateRecords: PieceRateRecord[] = Array.from({ length: 80 }, (_, i) => {
    const emp = pick(employees, i);
    const qty = 85 + (i % 10) * 28;
    const rate = 220; // ₹2.20 per unit
    return {
      id: `PR-${pad(i + 1, 3)}`,
      refNo: `PCR-2026-${pad(i + 1)}`,
      factoryId: emp.factoryId,
      employeeId: emp.id,
      employeeName: emp.name,
      workOrderRef: pick(workOrders, i).refNo,
      operation: pick(['Weaving Output', 'Knitting Output', 'Finishing Roll', 'Packing'], i),
      attributableQty: qty,
      unit: i % 2 === 0 ? 'm' : 'kg',
      ratePaise: rate,
      compensationPaise: qty * rate,
      status: pick(['Approved', 'Approved', 'Submitted', 'Settled'], i),
      ...baseAudit,
    };
  });

  const staffPayments: StaffPayment[] = Array.from({ length: 40 }, (_, i) => {
    const emp = pick(employees, i);
    const total = (18000 + (i % 8) * 3500) * 100;
    const paid = i % 4 === 0 ? 0 : total;
    return {
      id: `SP-${pad(i + 1, 3)}`,
      refNo: `PAY-STF-${pad(i + 1)}`,
      factoryId: emp.factoryId,
      employeeId: emp.id,
      employeeName: emp.name,
      period: 'Nov 2026',
      approvedTotalPaise: total,
      paidAmountPaise: paid,
      paymentDate: addDaysISO(today, -(i % 12)),
      method: 'Bank Transfer Recorded',
      txRef: `DEMO-TX-${5000 + i}`,
      status: paid === total ? 'Paid Recorded' : 'Pending Approval',
      ...baseAudit,
    };
  });

  // Logistics: Packing (45), Dispatches (50), Sales Returns (12)
  const packingRecords: PackingRecord[] = Array.from({ length: 45 }, (_, i) => {
    const so = pick(salesOrders, i);
    const rCount = 3 + (i % 5);
    const net = 85 + rCount * 22;
    return {
      id: `PCK-${pad(i + 1, 3)}`,
      refNo: `PCK-2026-${pad(i + 1)}`,
      factoryId: 'FAC-05',
      salesOrderRef: so.refNo,
      customerName: so.customerName,
      rollRefs: Array.from({ length: rCount }, (_, r) => `ROL-2026-${pad(1 + ((i * 3 + r) % 280))}`),
      rollCount: rCount,
      packingType: pick(['Bale', 'Poly Roll', 'Box', 'Pallet'], i),
      grossWeightKg: net + 4,
      tareWeightKg: 4,
      netWeightKg: net,
      totalLengthM: rCount * 95,
      packingDate: addDaysISO(today, -(i % 18)),
      packedBy: 'D. Prabhu',
      status: pick(['Packed', 'Ready for Dispatch', 'Dispatched'], i),
      ...baseAudit,
    };
  });

  const dispatches: DispatchRecord[] = Array.from({ length: 50 }, (_, i) => {
    const so = pick(salesOrders, i);
    const pck = pick(packingRecords, i);
    return {
      id: `DSP-${pad(i + 1, 3)}`,
      refNo: `DSP-2026-${pad(i + 1)}`,
      factoryId: 'FAC-05',
      salesOrderId: so.id,
      salesOrderRef: so.refNo,
      customerName: so.customerName,
      packingRef: pck.refNo,
      rollCount: pck.rollCount,
      dispatchedQty: Math.min(so.orderedQty, pck.totalLengthM),
      unit: so.unit,
      transportProvider: pick(['FastTrack Textile Logistics', 'Southern Freight Movers', 'TransTamil Carriers'], i),
      vehicleRef: `TN-38-DEMO-${1000 + i}`,
      dispatchDate: addDaysISO(today, -(i % 24)),
      expectedDeliveryDate: addDaysISO(today, 2 + (i % 5)),
      freightCostPaise: (6500 + (i % 6) * 1800) * 100,
      challanRef: `DC-2026-${pad(i + 1)}`,
      coordinatorName: 'D. Prabhu',
      status: pick(['Delivered — Manually Recorded', 'In Transit — Manually Recorded', 'Dispatch Recorded', 'Ready', 'Planned'], i),
      ...baseAudit,
    };
  });

  const salesReturns: SalesReturn[] = Array.from({ length: 12 }, (_, i) => {
    const dsp = pick(dispatches, i);
    return {
      id: `SLR-${pad(i + 1, 3)}`,
      refNo: `SLR-2026-${pad(i + 1)}`,
      factoryId: 'FAC-05',
      customerName: dsp.customerName,
      salesOrderRef: dsp.salesOrderRef,
      dispatchRef: dsp.refNo,
      invoiceRef: `INV-2026-${pad(1 + i)}`,
      rollRef: `ROL-2026-${pad(1 + i * 7)}`,
      returnedQty: 85 + (i % 3) * 40,
      unit: dsp.unit,
      reason: pick(['Shade variation', 'Visible weaving defect', 'Short width'], i),
      condition: 'Held for Inspection',
      creditAmountPaise: (16500 + i * 3200) * 100,
      status: pick(['Inspection Pending', 'Accepted', 'Credit Approved', 'Requested'], i),
      ...baseAudit,
    };
  });

  // Finance: Invoices (75), Customer Payments (65), Supplier Bills (50), Supplier Payments (40), Expenses (110), Cost Sheets (50)
  const invoices: SalesInvoice[] = Array.from({ length: 75 }, (_, i) => {
    const so = pick(salesOrders, i);
    const qty = Math.round(so.orderedQty * (i % 3 === 0 ? 0.5 : 1));
    const subtotal = qty * so.unitRatePaise;
    const freight = 12000 * 100;
    const packing = 6500 * 100;
    const tax = 5;
    const grand = Math.round((subtotal + freight + packing) * (1 + tax / 100));
    const st = pick(['Paid', 'Paid', 'Partially Paid', 'Issued', 'Overdue'], i);
    const paid = st === 'Paid' ? grand : st === 'Partially Paid' ? Math.round(grand * 0.5) : 0;
    return {
      id: `INV-${pad(i + 1, 3)}`,
      refNo: `INV-2026-${pad(i + 1)}`,
      factoryId: so.factoryId,
      customerId: so.customerId,
      customerName: so.customerName,
      salesOrderRef: so.refNo,
      dispatchRef: pick(dispatches, i).refNo,
      invoiceDate: addDaysISO(today, -(42 - (i % 38))),
      dueDate: addDaysISO(today, -8 + (i % 34)),
      productName: so.productName,
      quantity: qty,
      unit: so.unit,
      unitRatePaise: so.unitRatePaise,
      subtotalPaise: subtotal,
      freightPaise: freight,
      packingPaise: packing,
      taxPercent: tax,
      grandTotalPaise: grand,
      paidAmountPaise: paid,
      status: st,
      ...baseAudit,
    };
  });

  const customerPayments: CustomerPayment[] = Array.from({ length: 65 }, (_, i) => {
    const inv = pick(invoices, i);
    const amt = inv.paidAmountPaise > 0 ? inv.paidAmountPaise : Math.round(inv.grandTotalPaise * 0.4);
    return {
      id: `CPAY-${pad(i + 1, 3)}`,
      refNo: `RCP-2026-${pad(i + 1)}`,
      factoryId: inv.factoryId,
      customerId: inv.customerId,
      customerName: inv.customerName,
      invoiceRef: inv.refNo,
      paymentDate: addDaysISO(today, -(i % 30)),
      amountPaise: amt,
      method: pick(['Bank Transfer Recorded', 'UPI Recorded', 'Cheque Recorded', 'Cash Recorded'], i),
      txRef: `DEMO-CR-${8000 + i}`,
      receivedBy: 'S. Kavitha',
      status: 'Recorded',
      ...baseAudit,
    };
  });

  const supplierBills: SupplierBill[] = Array.from({ length: 50 }, (_, i) => {
    const po = pick(purchaseOrders, i);
    const subtotal = Math.round(po.totalValuePaise / 1.05);
    const total = po.totalValuePaise;
    const st = pick(['Paid', 'Partially Paid', 'Approved', 'Overdue'], i);
    const paid = st === 'Paid' ? total : st === 'Partially Paid' ? Math.round(total * 0.5) : 0;
    return {
      id: `SB-${pad(i + 1, 3)}`,
      refNo: `BILL-2026-${pad(i + 1)}`,
      factoryId: po.factoryId,
      supplierId: po.supplierId,
      supplierName: po.supplierName,
      purchaseOrderRef: po.refNo,
      grnRef: pick(goodsReceipts, i).refNo,
      billDate: addDaysISO(today, -(30 - (i % 24))),
      dueDate: addDaysISO(today, -4 + (i % 26)),
      description: po.materialName,
      subtotalPaise: subtotal,
      taxPercent: 5,
      totalPaise: total,
      paidAmountPaise: paid,
      status: st,
      ...baseAudit,
    };
  });

  const supplierPayments: SupplierPayment[] = Array.from({ length: 40 }, (_, i) => {
    const sb = pick(supplierBills, i);
    return {
      id: `SPAY-${pad(i + 1, 3)}`,
      refNo: `PAY-SUP-${pad(i + 1)}`,
      factoryId: sb.factoryId,
      supplierId: sb.supplierId,
      supplierName: sb.supplierName,
      billRef: sb.refNo,
      paymentDate: addDaysISO(today, -(i % 22)),
      amountPaise: sb.paidAmountPaise > 0 ? sb.paidAmountPaise : Math.round(sb.totalPaise * 0.5),
      method: 'Bank Transfer Recorded',
      txRef: `DEMO-DR-${3000 + i}`,
      recordedBy: 'S. Kavitha',
      status: 'Recorded',
      ...baseAudit,
    };
  });

  const expCats = ['Power and Utilities', 'Machine Maintenance', 'Labour', 'Transportation', 'Spare Parts', 'Packing', 'Factory Rent', 'Quality Inspection', 'External Job Work', 'Administrative Expenses'];
  const expenses: ExpenseRecord[] = Array.from({ length: 110 }, (_, i) => {
    const cat = pick(expCats, i);
    const costType: ExpenseRecord['costType'] =
      cat === 'Labour' || cat === 'External Job Work' || cat === 'Packing'
        ? 'Direct Manufacturing'
        : cat === 'Administrative Expenses'
        ? 'Operating Expense'
        : 'Factory Overhead';
    return {
      id: `EXP-${pad(i + 1, 3)}`,
      refNo: `EXP-2026-${pad(i + 1)}`,
      factoryId: pick(factories, i).id,
      department: pick(['Spinning', 'Weaving', 'Knitting', 'Dyeing & Processing', 'Finishing'], i),
      productionOrderRef: costType === 'Direct Manufacturing' ? pick(productionOrders, i).refNo : undefined,
      category: cat,
      description: `${cat} monthly/batch entry (demonstration)`,
      expenseDate: addDaysISO(today, -(i % 45)),
      amountPaise: (14500 + Math.round(seeded(i) * 85000)) * 100,
      costType,
      vendorOrEmployee: pick(suppliers, i).name,
      paymentStatus: i % 4 === 0 ? 'Pending' : 'Paid',
      status: i % 7 === 0 ? 'Pending Approval' : 'Approved',
      ...baseAudit,
    };
  });

  const productionCostSheets: ProductionCostSheet[] = Array.from({ length: 50 }, (_, i) => {
    const po = pick(productionOrders, i);
    const good = Math.max(100, po.goodQty || Math.round(po.plannedQty * 0.92));
    const stdMat = Math.round(good * 11200);
    const actMat = Math.round(stdMat * (0.96 + seeded(i) * 0.1));
    const labour = Math.round(good * 1450);
    const jobWork = i % 3 === 0 ? Math.round(good * 980) : 0;
    const overhead = Math.round(good * 1850);
    const scrapCredit = Math.round(good * 280);
    const totalCost = actMat + labour + jobWork + overhead - scrapCredit;
    return {
      id: `PCS-${pad(i + 1, 3)}`,
      refNo: `PCS-2026-${pad(i + 1)}`,
      factoryId: po.factoryId,
      productionOrderId: po.id,
      productionOrderRef: po.refNo,
      productName: po.productName,
      plannedOutput: po.plannedQty,
      acceptedGoodOutput: good,
      unit: po.unit,
      standardMaterialCostPaise: stdMat,
      actualMaterialCostPaise: actMat,
      labourCostPaise: labour,
      jobWorkCostPaise: jobWork,
      overheadPaise: overhead,
      scrapCreditPaise: scrapCredit,
      totalCostPaise: totalCost,
      costPerUnitPaise: Math.round(totalCost / good),
      variancePaise: actMat - stdMat,
      status: po.status === 'Completed' || po.status === 'Closed' ? 'Finalized' : 'Provisional',
      ...baseAudit,
    };
  });

  // Notifications (60)
  const notifSpecs = [
    ['Material Shortage', 'Cotton Combed Yarn 30s Ne is below net MRP requirement for active weaving orders.', 'High', '/planning/mrp'],
    ['Delayed Production', 'PRD-2026-0004 target date is approaching with remaining WIP at Dyeing Bay.', 'Critical', '/production/orders'],
    ['Machine Downtime', 'Air-Jet Loom #04 reported mechanical stop requiring maintenance review.', 'High', '/machines/downtime'],
    ['Quality Hold', 'Shade variation detected on batch BCH-2026-0010 — held pending disposition.', 'High', '/quality/holds'],
    ['Pending Goods Inspection', 'GRN-2026-0008 awaiting incoming QC clearance before production issue.', 'Medium', '/quality/incoming'],
    ['Scheduled Maintenance', 'Preventive lubrication scheduled for Ring Spinning Frame #02.', 'Low', '/machines/maintenance'],
    ['Outstanding Customer Invoice', 'INV-2026-0005 past illustrative due date — follow up payment recording.', 'Medium', '/finance/invoices'],
    ['Sales Delivery Due', 'SO-2026-0006 scheduled for dispatch this week from Salem Warehouse.', 'Medium', '/dispatch'],
    ['Stock Reorder', 'Reactive Dye – Navy Series A nearing configured reorder level.', 'Medium', '/inventory/processing-materials'],
    ['Job Work Return Due', 'JW-2026-0003 outsourced dyeing batch expected back tomorrow.', 'Medium', '/procurement/job-work'],
  ] as const;

  const notifications: NotificationItem[] = Array.from({ length: 60 }, (_, i) => {
    const [category, message, priority, linkPath] = pick(notifSpecs, i);
    return {
      id: `NTF-${pad(i + 1, 3)}`,
      title: `${category} Alert #${i + 1}`,
      message,
      category,
      priority: priority as NotificationItem['priority'],
      linkPath,
      read: i >= 18,
      createdAt: addDaysISO(today, -(i % 14)) + 'T08:30:00.000Z',
    };
  });

  const activityLogs: ActivityLog[] = [
    { id: 'ACT-01', timestamp: now, userName: 'Demo Administrator', factoryId: 'FAC-01', module: 'System', recordRef: 'ERP-SEED', action: 'Initialized', summary: 'Demonstration dataset initialized across 5 textile production units.' },
    { id: 'ACT-02', timestamp: addDaysISO(today, -1) + 'T14:20:00Z', userName: 'L. Priya', factoryId: 'FAC-02', module: 'Planning', recordRef: 'PRD-2026-0002', action: 'Released', summary: 'Released production order with approved BOM-0002-R01 and route snapshot.' },
    { id: 'ACT-03', timestamp: addDaysISO(today, -1) + 'T16:45:00Z', userName: 'V. Anitha', factoryId: 'FAC-05', module: 'Quality', recordRef: 'QC-2026-0014', action: 'Approved', summary: 'Fabric roll ROL-2026-0014 graded A (defect score 6) and cleared for dispatch.' },
    { id: 'ACT-04', timestamp: addDaysISO(today, -2) + 'T11:10:00Z', userName: 'G. Murugan', factoryId: 'FAC-01', module: 'Inventory', recordRef: 'GRN-2026-0005', action: 'Received', summary: 'Recorded incoming cotton yarn receipt into Spinning Yarn Store.' },
    { id: 'ACT-05', timestamp: addDaysISO(today, -2) + 'T17:05:00Z', userName: 'D. Prabhu', factoryId: 'FAC-05', module: 'Logistics', recordRef: 'DSP-2026-0003', action: 'Dispatched', summary: 'Recorded partial dispatch and generated Delivery Challan DC-2026-0003.' },
  ];

  const documents: DocumentItem[] = [
    { id: 'DOC-01', refNo: 'DOC-2026-0001', factoryId: 'FAC-02', title: 'Cotton Twill 240 GSM Spec Sheet', category: 'Customer Specifications', relatedRef: 'FAB-0004', version: 'R01', docDate: today, fileName: 'cotton-twill-spec.pdf', mimeType: 'application/pdf', sizeBytes: 184320, status: 'Active', ...baseAudit },
    { id: 'DOC-02', refNo: 'DOC-2026-0002', factoryId: 'FAC-04', title: 'Deep Navy Shade Swatch Approval', category: 'Shade Approval Records', relatedRef: 'SHD-2026-0001', version: 'R01', docDate: addDaysISO(today, -3), fileName: 'deep-navy-swatch.png', mimeType: 'image/png', sizeBytes: 94210, status: 'Active', ...baseAudit },
    { id: 'DOC-03', refNo: 'DOC-2026-0003', factoryId: 'FAC-01', title: 'Woven Fabric BOM Reference', category: 'BOM Documents', relatedRef: 'BOM-0002-R01', version: 'R01', docDate: addDaysISO(today, -7), fileName: 'bom-woven-ref.pdf', mimeType: 'application/pdf', sizeBytes: 215040, status: 'Active', ...baseAudit },
    { id: 'DOC-04', refNo: 'DOC-2026-0004', factoryId: 'FAC-05', title: 'Dispatch Packing Summary DC-0003', category: 'Packing Lists', relatedRef: 'DSP-2026-0003', version: 'R01', docDate: addDaysISO(today, -2), fileName: 'packing-summary.pdf', mimeType: 'application/pdf', sizeBytes: 142336, status: 'Active', ...baseAudit },
  ];

  await db.transaction(
    'rw',
    [
      db.factories, db.departments, db.demoUsers, db.customers, db.enquiries, db.products,
      db.samples, db.quotations, db.salesOrders, db.bomVersions, db.processRoutes,
      db.productionOrders, db.workOrders, db.productionEntries, db.wipLots, db.wasteRecords,
      db.reworkOrders, db.warehouses, db.materialLots, db.fabricRolls, db.stockMovements,
      db.materialReservations, db.materialIssues, db.materialReturns, db.stockTransfers,
      db.stockCounts, db.suppliers, db.purchaseRequisitions, db.supplierQuotes, db.purchaseOrders,
      db.goodsReceipts, db.supplierReturns, db.jobWorkOrders, db.qualityInspections, db.shadeLots,
      db.qualityHolds, db.customerComplaints, db.machines, db.machineSchedules, db.machineDowntime,
      db.maintenanceRecords, db.employees, db.attendance, db.pieceRateRecords, db.staffPayments,
      db.packingRecords, db.dispatches, db.salesReturns, db.invoices, db.customerPayments,
      db.supplierBills, db.supplierPayments, db.expenses, db.productionCostSheets,
      db.notifications, db.activityLogs, db.documents, db.settings, db.sequenceCounters,
    ],
    async () => {
      if (force) {
        await Promise.all(db.tables.map((t) => t.clear()));
      }
      await db.factories.bulkPut(factories);
      await db.departments.bulkPut(departments);
      await db.demoUsers.bulkPut(demoUsers);
      await db.customers.bulkPut(customers);
      await db.enquiries.bulkPut(enquiries);
      await db.products.bulkPut(products);
      await db.samples.bulkPut(samples);
      await db.quotations.bulkPut(quotations);
      await db.salesOrders.bulkPut(salesOrders);
      await db.bomVersions.bulkPut(bomVersions);
      await db.processRoutes.bulkPut(processRoutes);
      await db.productionOrders.bulkPut(productionOrders);
      await db.workOrders.bulkPut(workOrders);
      await db.productionEntries.bulkPut(productionEntries);
      await db.wipLots.bulkPut(wipLots);
      await db.wasteRecords.bulkPut(wasteRecords);
      await db.reworkOrders.bulkPut(reworkOrders);
      await db.warehouses.bulkPut(warehouses);
      await db.materialLots.bulkPut(materialLots);
      await db.fabricRolls.bulkPut(fabricRolls);
      await db.stockMovements.bulkPut(stockMovements);
      await db.materialReservations.bulkPut(materialReservations);
      await db.materialIssues.bulkPut(materialIssues);
      await db.materialReturns.bulkPut(materialReturns);
      await db.stockTransfers.bulkPut(stockTransfers);
      await db.stockCounts.bulkPut(stockCounts);
      await db.suppliers.bulkPut(suppliers);
      await db.purchaseRequisitions.bulkPut(purchaseRequisitions);
      await db.supplierQuotes.bulkPut(supplierQuotes);
      await db.purchaseOrders.bulkPut(purchaseOrders);
      await db.goodsReceipts.bulkPut(goodsReceipts);
      await db.supplierReturns.bulkPut(supplierReturns);
      await db.jobWorkOrders.bulkPut(jobWorkOrders);
      await db.qualityInspections.bulkPut(qualityInspections);
      await db.shadeLots.bulkPut(shadeLots);
      await db.qualityHolds.bulkPut(qualityHolds);
      await db.customerComplaints.bulkPut(customerComplaints);
      await db.machines.bulkPut(machines);
      await db.machineSchedules.bulkPut(machineSchedules);
      await db.machineDowntime.bulkPut(machineDowntime);
      await db.maintenanceRecords.bulkPut(maintenanceRecords);
      await db.employees.bulkPut(employees);
      await db.attendance.bulkPut(attendance);
      await db.pieceRateRecords.bulkPut(pieceRateRecords);
      await db.staffPayments.bulkPut(staffPayments);
      await db.packingRecords.bulkPut(packingRecords);
      await db.dispatches.bulkPut(dispatches);
      await db.salesReturns.bulkPut(salesReturns);
      await db.invoices.bulkPut(invoices);
      await db.customerPayments.bulkPut(customerPayments);
      await db.supplierBills.bulkPut(supplierBills);
      await db.supplierPayments.bulkPut(supplierPayments);
      await db.expenses.bulkPut(expenses);
      await db.productionCostSheets.bulkPut(productionCostSheets);
      await db.notifications.bulkPut(notifications);
      await db.activityLogs.bulkPut(activityLogs);
      await db.documents.bulkPut(documents);
      await db.settings.bulkPut([
        { key: 'companyName', value: 'LEO Textile Manufacturing Pvt. Ltd. (Demo)', updatedAt: now },
        { key: 'currency', value: 'INR', updatedAt: now },
        { key: 'timezone', value: 'Asia/Kolkata', updatedAt: now },
        { key: 'taxRatePercent', value: 5, updatedAt: now },
        { key: 'valuationMethod', value: 'Lot-Specific Weighted Acquisition Cost', updatedAt: now },
        { key: 'defectGradeA', value: 12, updatedAt: now },
        { key: 'defectGradeB', value: 24, updatedAt: now },
        { key: 'defectGradeC', value: 40, updatedAt: now },
      ]);
      await db.sequenceCounters.bulkPut([
        { prefix: 'PRD-2026', lastNumber: 90 },
        { prefix: 'SO-2026', lastNumber: 65 },
        { prefix: 'WO-2026', lastNumber: 240 },
        { prefix: 'ROL-2026', lastNumber: 300 },
        { prefix: 'LOT-2026', lastNumber: 180 },
        { prefix: 'PO-2026', lastNumber: 60 },
        { prefix: 'GRN-2026', lastNumber: 50 },
        { prefix: 'INV-2026', lastNumber: 75 },
        { prefix: 'DSP-2026', lastNumber: 50 },
      ]);
    }
  );
}
