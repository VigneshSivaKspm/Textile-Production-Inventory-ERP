export interface NavItem {
  label: string;
  path: string;
  icon: string;
  moduleKey: string;
}

export interface NavGroup {
  id: string;
  title: string;
  moduleKey: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    title: 'Overview',
    moduleKey: 'overview',
    items: [
      { label: 'Manufacturing Dashboard', path: '/dashboard', icon: 'LayoutDashboard', moduleKey: 'overview' },
      { label: 'Live Production Floor', path: '/production-floor', icon: 'Factory', moduleKey: 'overview' },
      { label: 'Production Calendar', path: '/calendar', icon: 'CalendarDays', moduleKey: 'overview' },
      { label: 'My Workspace', path: '/workspace', icon: 'Briefcase', moduleKey: 'overview' },
    ],
  },
  {
    id: 'sales',
    title: 'Sales & Product Management',
    moduleKey: 'sales',
    items: [
      { label: 'Customers', path: '/sales/customers', icon: 'Users', moduleKey: 'sales' },
      { label: 'Enquiries', path: '/sales/enquiries', icon: 'MessageSquare', moduleKey: 'sales' },
      { label: 'Quotations', path: '/sales/quotations', icon: 'FileText', moduleKey: 'sales' },
      { label: 'Fabric Specifications', path: '/sales/specifications', icon: 'Ruler', moduleKey: 'sales' },
      { label: 'Product Catalogue', path: '/sales/products', icon: 'Package', moduleKey: 'sales' },
      { label: 'Sample Development', path: '/sales/samples', icon: 'SwatchBook', moduleKey: 'sales' },
      { label: 'Sales Orders', path: '/sales/orders', icon: 'ShoppingCart', moduleKey: 'sales' },
      { label: 'Delivery Schedule', path: '/sales/delivery-schedule', icon: 'CalendarClock', moduleKey: 'sales' },
    ],
  },
  {
    id: 'planning',
    title: 'Production Planning',
    moduleKey: 'planning',
    items: [
      { label: 'Production Orders', path: '/production/orders', icon: 'ClipboardList', moduleKey: 'planning' },
      { label: 'Bill of Materials', path: '/planning/bom', icon: 'GitBranch', moduleKey: 'planning' },
      { label: 'Process Routing', path: '/planning/routing', icon: 'Route', moduleKey: 'planning' },
      { label: 'Material Requirements Planning', path: '/planning/mrp', icon: 'Calculator', moduleKey: 'planning' },
      { label: 'Capacity Planning', path: '/planning/capacity', icon: 'Gauge', moduleKey: 'planning' },
      { label: 'Production Schedule', path: '/planning/schedule', icon: 'GanttChartSquare', moduleKey: 'planning' },
      { label: 'Work Orders', path: '/planning/work-orders', icon: 'Wrench', moduleKey: 'planning' },
      { label: 'Job Cards', path: '/planning/job-cards', icon: 'Ticket', moduleKey: 'planning' },
    ],
  },
  {
    id: 'manufacturing',
    title: 'Manufacturing',
    moduleKey: 'manufacturing',
    items: [
      { label: 'Spinning Production', path: '/manufacturing/spinning', icon: 'Disc3', moduleKey: 'manufacturing' },
      { label: 'Weaving Production', path: '/manufacturing/weaving', icon: 'Grid3x3', moduleKey: 'manufacturing' },
      { label: 'Knitting Production', path: '/manufacturing/knitting', icon: 'Layers', moduleKey: 'manufacturing' },
      { label: 'Dyeing and Processing', path: '/manufacturing/processing', icon: 'Droplets', moduleKey: 'manufacturing' },
      { label: 'Finishing Operations', path: '/manufacturing/finishing', icon: 'Sparkles', moduleKey: 'manufacturing' },
      { label: 'Daily Production', path: '/manufacturing/daily-production', icon: 'ClipboardCheck', moduleKey: 'manufacturing' },
      { label: 'Shift Production', path: '/manufacturing/shift-production', icon: 'Clock', moduleKey: 'manufacturing' },
      { label: 'Work-in-Progress', path: '/manufacturing/wip', icon: 'Activity', moduleKey: 'manufacturing' },
      { label: 'Rework', path: '/manufacturing/rework', icon: 'RotateCcw', moduleKey: 'manufacturing' },
      { label: 'Waste and Scrap', path: '/manufacturing/waste', icon: 'Trash2', moduleKey: 'manufacturing' },
    ],
  },
  {
    id: 'inventory',
    title: 'Inventory & Warehouses',
    moduleKey: 'inventory',
    items: [
      { label: 'Raw Materials', path: '/inventory/raw-materials', icon: 'Boxes', moduleKey: 'inventory' },
      { label: 'Yarn Inventory', path: '/inventory/yarn', icon: 'Spool', moduleKey: 'inventory' },
      { label: 'Processing Materials', path: '/inventory/processing-materials', icon: 'FlaskConical', moduleKey: 'inventory' },
      { label: 'Greige Fabric', path: '/inventory/greige-fabric', icon: 'ScrollText', moduleKey: 'inventory' },
      { label: 'Finished Fabric', path: '/inventory/finished-fabric', icon: 'CheckSquare', moduleKey: 'inventory' },
      { label: 'Fabric Roll Inventory', path: '/inventory/fabric-rolls', icon: 'Cylinder', moduleKey: 'inventory' },
      { label: 'Batch and Lot Tracking', path: '/inventory/traceability', icon: 'QrCode', moduleKey: 'inventory' },
      { label: 'Material Reservations', path: '/inventory/reservations', icon: 'BookmarkCheck', moduleKey: 'inventory' },
      { label: 'Material Issue', path: '/inventory/issues', icon: 'ArrowUpFromLine', moduleKey: 'inventory' },
      { label: 'Material Returns', path: '/inventory/returns', icon: 'ArrowDownToLine', moduleKey: 'inventory' },
      { label: 'Stock Transfers', path: '/inventory/transfers', icon: 'ArrowLeftRight', moduleKey: 'inventory' },
      { label: 'Stock Adjustments', path: '/inventory/adjustments', icon: 'SlidersHorizontal', moduleKey: 'inventory' },
      { label: 'Physical Stock Count', path: '/inventory/stock-counts', icon: 'ScanLine', moduleKey: 'inventory' },
    ],
  },
  {
    id: 'procurement',
    title: 'Procurement',
    moduleKey: 'procurement',
    items: [
      { label: 'Suppliers', path: '/procurement/suppliers', icon: 'Building2', moduleKey: 'procurement' },
      { label: 'Purchase Requisitions', path: '/procurement/requisitions', icon: 'FilePlus2', moduleKey: 'procurement' },
      { label: 'Supplier Quotations', path: '/procurement/supplier-quotes', icon: 'Scale', moduleKey: 'procurement' },
      { label: 'Purchase Orders', path: '/procurement/purchase-orders', icon: 'ShoppingBag', moduleKey: 'procurement' },
      { label: 'Goods Receipt Notes', path: '/procurement/grn', icon: 'PackageCheck', moduleKey: 'procurement' },
      { label: 'Supplier Returns', path: '/procurement/returns', icon: 'Undo2', moduleKey: 'procurement' },
      { label: 'Outsourced Job Work', path: '/procurement/job-work', icon: 'Handshake', moduleKey: 'procurement' },
    ],
  },
  {
    id: 'quality',
    title: 'Quality Management',
    moduleKey: 'quality',
    items: [
      { label: 'Incoming Material Inspection', path: '/quality/incoming', icon: 'SearchCheck', moduleKey: 'quality' },
      { label: 'In-Process Inspection', path: '/quality/in-process', icon: 'ClipboardList', moduleKey: 'quality' },
      { label: 'Fabric Roll Inspection', path: '/quality/fabric-inspection', icon: 'Microscope', moduleKey: 'quality' },
      { label: 'Shade Lot Management', path: '/quality/shade-lots', icon: 'Palette', moduleKey: 'quality' },
      { label: 'Quality Holds', path: '/quality/holds', icon: 'ShieldAlert', moduleKey: 'quality' },
      { label: 'Rejection and Rework', path: '/quality/rejections', icon: 'XOctagon', moduleKey: 'quality' },
      { label: 'Customer Complaints', path: '/quality/complaints', icon: 'AlertTriangle', moduleKey: 'quality' },
    ],
  },
  {
    id: 'machinery',
    title: 'Machinery & Workforce',
    moduleKey: 'machinery',
    items: [
      { label: 'Machine Directory', path: '/machines', icon: 'Cog', moduleKey: 'machinery' },
      { label: 'Machine Allocation', path: '/machines/allocation', icon: 'Network', moduleKey: 'machinery' },
      { label: 'Machine Downtime', path: '/machines/downtime', icon: 'PowerOff', moduleKey: 'machinery' },
      { label: 'Maintenance', path: '/machines/maintenance', icon: 'Hammer', moduleKey: 'machinery' },
      { label: 'Employees', path: '/workforce/employees', icon: 'IdCard', moduleKey: 'machinery' },
      { label: 'Shift Scheduling', path: '/workforce/shifts', icon: 'CalendarRange', moduleKey: 'machinery' },
      { label: 'Attendance', path: '/workforce/attendance', icon: 'UserCheck', moduleKey: 'machinery' },
      { label: 'Labour Productivity', path: '/workforce/productivity', icon: 'TrendingUp', moduleKey: 'machinery' },
      { label: 'Piece-Rate Work Records', path: '/workforce/piece-rates', icon: 'Coins', moduleKey: 'machinery' },
      { label: 'Staff Payments', path: '/workforce/payments', icon: 'Wallet', moduleKey: 'machinery' },
    ],
  },
  {
    id: 'logistics',
    title: 'Finished Goods & Logistics',
    moduleKey: 'logistics',
    items: [
      { label: 'Finished Goods Inventory', path: '/logistics/finished-goods', icon: 'Warehouse', moduleKey: 'logistics' },
      { label: 'Fabric Roll Packing', path: '/logistics/packing', icon: 'PackageOpen', moduleKey: 'logistics' },
      { label: 'Order Allocation', path: '/logistics/allocation', icon: 'ListChecks', moduleKey: 'logistics' },
      { label: 'Dispatch Planning', path: '/dispatch', icon: 'Truck', moduleKey: 'logistics' },
      { label: 'Delivery Challans', path: '/logistics/challans', icon: 'FileCheck2', moduleKey: 'logistics' },
      { label: 'Sales Returns', path: '/logistics/sales-returns', icon: 'CornerUpLeft', moduleKey: 'logistics' },
    ],
  },
  {
    id: 'finance',
    title: 'Billing & Finance',
    moduleKey: 'finance',
    items: [
      { label: 'Sales Invoices', path: '/finance/invoices', icon: 'Receipt', moduleKey: 'finance' },
      { label: 'Customer Payments', path: '/finance/customer-payments', icon: 'IndianRupee', moduleKey: 'finance' },
      { label: 'Supplier Bills', path: '/finance/supplier-bills', icon: 'FileSpreadsheet', moduleKey: 'finance' },
      { label: 'Supplier Payments', path: '/finance/supplier-payments', icon: 'CreditCard', moduleKey: 'finance' },
      { label: 'Manufacturing Expenses', path: '/finance/expenses', icon: 'Landmark', moduleKey: 'finance' },
      { label: 'Production Costing', path: '/finance/costing', icon: 'Sigma', moduleKey: 'finance' },
      { label: 'Order Profitability', path: '/finance/profitability', icon: 'LineChart', moduleKey: 'finance' },
      { label: 'Financial Overview', path: '/finance/overview', icon: 'PieChart', moduleKey: 'finance' },
    ],
  },
  {
    id: 'intelligence',
    title: 'Intelligence',
    moduleKey: 'intelligence',
    items: [
      { label: 'Production Reports', path: '/reports?category=production', icon: 'BarChart3', moduleKey: 'intelligence' },
      { label: 'Inventory Reports', path: '/reports?category=inventory', icon: 'Boxes', moduleKey: 'intelligence' },
      { label: 'Quality Reports', path: '/reports?category=quality', icon: 'ShieldCheck', moduleKey: 'intelligence' },
      { label: 'Machine Reports', path: '/reports?category=machines', icon: 'Activity', moduleKey: 'intelligence' },
      { label: 'Procurement Reports', path: '/reports?category=procurement', icon: 'ShoppingBag', moduleKey: 'intelligence' },
      { label: 'Financial Reports', path: '/reports?category=finance', icon: 'TrendingUp', moduleKey: 'intelligence' },
    ],
  },
  {
    id: 'admin',
    title: 'Administration',
    moduleKey: 'admin',
    items: [
      { label: 'Documents', path: '/admin/documents', icon: 'FolderOpen', moduleKey: 'admin' },
      { label: 'Notifications', path: '/admin/notifications', icon: 'Bell', moduleKey: 'admin' },
      { label: 'Activity History', path: '/admin/activity', icon: 'History', moduleKey: 'admin' },
      { label: 'Settings', path: '/settings', icon: 'Settings', moduleKey: 'admin' },
      { label: 'Help and About', path: '/about', icon: 'Info', moduleKey: 'overview' },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function findNavItemByPath(pathname: string): { group?: NavGroup; item?: NavItem } {
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      const basePath = item.path.split('?')[0];
      if (basePath === pathname) return { group, item };
    }
  }
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      const basePath = item.path.split('?')[0];
      if (basePath !== '/' && pathname.startsWith(basePath + '/')) return { group, item };
    }
  }
  return {};
}
