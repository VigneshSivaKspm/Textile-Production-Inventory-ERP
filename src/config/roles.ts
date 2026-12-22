export type RoleId =
  | 'super_admin'
  | 'factory_owner'
  | 'production_manager'
  | 'production_planner'
  | 'shift_supervisor'
  | 'storekeeper'
  | 'purchase_manager'
  | 'qc_inspector'
  | 'maintenance_engineer'
  | 'sales_executive'
  | 'dispatch_coordinator'
  | 'accountant';

export interface RoleDefinition {
  id: RoleId;
  name: string;
  shortName: string;
  description: string;
  allowedModules: string[]; // '*' means all
  defaultRoute: string;
}

export const ROLES: RoleDefinition[] = [
  {
    id: 'super_admin',
    name: 'Super Administrator',
    shortName: 'Admin',
    description: 'Complete application access across all production units, settings, and data management.',
    allowedModules: ['*'],
    defaultRoute: '/dashboard',
  },
  {
    id: 'factory_owner',
    name: 'Factory Owner',
    shortName: 'Owner',
    description: 'Executive oversight of production efficiency, costs, revenue, profitability, and approvals.',
    allowedModules: ['*'],
    defaultRoute: '/dashboard',
  },
  {
    id: 'production_manager',
    name: 'Production Manager',
    shortName: 'Prod Mgr',
    description: 'Production orders, machine planning, WIP management, work orders, and manufacturing progress.',
    allowedModules: ['overview', 'planning', 'manufacturing', 'inventory', 'quality', 'machinery', 'intelligence', 'sales'],
    defaultRoute: '/production/orders',
  },
  {
    id: 'production_planner',
    name: 'Production Planner',
    shortName: 'Planner',
    description: 'Material requirements planning, capacity planning, production scheduling, and delivery schedules.',
    allowedModules: ['overview', 'planning', 'inventory', 'sales', 'intelligence'],
    defaultRoute: '/planning/mrp',
  },
  {
    id: 'shift_supervisor',
    name: 'Shift Supervisor',
    shortName: 'Supervisor',
    description: 'Assigned work orders, shift production recording, machine status, and material usage.',
    allowedModules: ['overview', 'manufacturing', 'quality', 'machinery'],
    defaultRoute: '/production-floor',
  },
  {
    id: 'storekeeper',
    name: 'Storekeeper',
    shortName: 'Stores',
    description: 'Raw material inventory, yarn store, material issue, returns, transfers, and physical stock counts.',
    allowedModules: ['overview', 'inventory', 'procurement', 'logistics'],
    defaultRoute: '/inventory/raw-materials',
  },
  {
    id: 'purchase_manager',
    name: 'Purchase Manager',
    shortName: 'Purchase',
    description: 'Suppliers, requisitions, quotations, purchase orders, goods receipts, and job work.',
    allowedModules: ['overview', 'procurement', 'inventory', 'planning', 'intelligence'],
    defaultRoute: '/procurement/purchase-orders',
  },
  {
    id: 'qc_inspector',
    name: 'Quality Control Inspector',
    shortName: 'QC Inspector',
    description: 'Incoming inspection, in-process quality, fabric roll inspection, shade lots, and quality holds.',
    allowedModules: ['overview', 'quality', 'inventory', 'manufacturing'],
    defaultRoute: '/quality/fabric-inspection',
  },
  {
    id: 'maintenance_engineer',
    name: 'Maintenance Engineer',
    shortName: 'Maintenance',
    description: 'Machine records, downtime tracking, preventive & corrective maintenance schedules.',
    allowedModules: ['overview', 'machinery', 'manufacturing'],
    defaultRoute: '/machines',
  },
  {
    id: 'sales_executive',
    name: 'Sales Executive',
    shortName: 'Sales',
    description: 'Customers, enquiries, samples, quotations, sales orders, and delivery schedules.',
    allowedModules: ['overview', 'sales', 'logistics', 'intelligence'],
    defaultRoute: '/sales/orders',
  },
  {
    id: 'dispatch_coordinator',
    name: 'Dispatch Coordinator',
    shortName: 'Dispatch',
    description: 'Finished goods allocation, packing lists, delivery challans, dispatch, and sales returns.',
    allowedModules: ['overview', 'logistics', 'inventory', 'sales'],
    defaultRoute: '/dispatch',
  },
  {
    id: 'accountant',
    name: 'Accountant',
    shortName: 'Accounts',
    description: 'Sales invoices, customer/supplier payments, expenses, production costing, and financial reports.',
    allowedModules: ['overview', 'finance', 'intelligence', 'sales', 'procurement'],
    defaultRoute: '/finance/overview',
  },
];

export function canAccessModule(roleId: RoleId, moduleKey: string): boolean {
  const role = ROLES.find((r) => r.id === roleId);
  if (!role) return false;
  if (role.allowedModules.includes('*')) return true;
  if (moduleKey === 'admin') return roleId === 'super_admin' || roleId === 'factory_owner';
  return role.allowedModules.includes(moduleKey);
}
