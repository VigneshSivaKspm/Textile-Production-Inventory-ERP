import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/appStore';

interface SearchResult {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  path: string;
}

export const CommandSearch: React.FC = () => {
  const { commandOpen, setCommandOpen } = useAppStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      } else if (e.key === 'Escape' && commandOpen) {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandOpen, setCommandOpen]);

  useEffect(() => {
    if (!commandOpen) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      setResults([
        { id: 'q1', group: 'Quick Nav', title: 'Manufacturing Dashboard', subtitle: 'Control tower KPIs & charts', path: '/dashboard' },
        { id: 'q2', group: 'Quick Nav', title: 'Live Production Floor', subtitle: 'Real-time demo machine matrix', path: '/production-floor' },
        { id: 'q3', group: 'Quick Nav', title: 'Fabric Roll Inventory', subtitle: '300 uniquely tracked rolls & splitting', path: '/inventory/fabric-rolls' },
        { id: 'q4', group: 'Quick Nav', title: 'Material Requirements Planning', subtitle: 'MRP net shortage calculation', path: '/planning/mrp' },
        { id: 'q5', group: 'Quick Nav', title: 'Production Costing', subtitle: 'Cost sheets & variance analysis', path: '/finance/costing' },
      ]);
      return;
    }

    let cancelled = false;
    (async () => {
      const [customers, orders, prodOrders, products, rolls, machines, suppliers, invoices] = await Promise.all([
        db.customers.limit(80).toArray(),
        db.salesOrders.limit(80).toArray(),
        db.productionOrders.limit(100).toArray(),
        db.products.limit(80).toArray(),
        db.fabricRolls.limit(120).toArray(),
        db.machines.limit(80).toArray(),
        db.suppliers.limit(60).toArray(),
        db.invoices.limit(80).toArray(),
      ]);

      if (cancelled) return;
      const found: SearchResult[] = [];

      customers.filter((x) => x.name.toLowerCase().includes(q) || x.refNo.toLowerCase().includes(q)).slice(0, 4).forEach((x) =>
        found.push({ id: x.id, group: 'Customers', title: `${x.refNo} — ${x.name}`, subtitle: `${x.category} · ${x.city}`, path: '/sales/customers' })
      );
      orders.filter((x) => x.refNo.toLowerCase().includes(q) || x.customerName.toLowerCase().includes(q)).slice(0, 4).forEach((x) =>
        found.push({ id: x.id, group: 'Sales Orders', title: `${x.refNo} — ${x.customerName}`, subtitle: `${x.productName} · ${x.status}`, path: '/sales/orders' })
      );
      prodOrders.filter((x) => x.refNo.toLowerCase().includes(q) || x.productName.toLowerCase().includes(q)).slice(0, 4).forEach((x) =>
        found.push({ id: x.id, group: 'Production Orders', title: `${x.refNo} — ${x.productName}`, subtitle: `${x.department} · ${x.status}`, path: `/production/orders/${x.id}` })
      );
      products.filter((x) => x.code.toLowerCase().includes(q) || x.name.toLowerCase().includes(q)).slice(0, 4).forEach((x) =>
        found.push({ id: x.id, group: 'Products', title: `${x.code} — ${x.name}`, subtitle: `${x.category}`, path: '/sales/products' })
      );
      rolls.filter((x) => x.refNo.toLowerCase().includes(q) || x.shadeLotRef.toLowerCase().includes(q)).slice(0, 4).forEach((x) =>
        found.push({ id: x.id, group: 'Fabric Rolls', title: `${x.refNo} — ${x.productName}`, subtitle: `${x.grade} · ${x.lengthM} m · ${x.stockStatus}`, path: `/inventory/fabric-rolls/${x.id}` })
      );
      machines.filter((x) => x.refNo.toLowerCase().includes(q) || x.name.toLowerCase().includes(q)).slice(0, 4).forEach((x) =>
        found.push({ id: x.id, group: 'Machines', title: `${x.refNo} — ${x.name}`, subtitle: `${x.department} · ${x.operationalStatus}`, path: '/machines' })
      );
      suppliers.filter((x) => x.name.toLowerCase().includes(q) || x.refNo.toLowerCase().includes(q)).slice(0, 3).forEach((x) =>
        found.push({ id: x.id, group: 'Suppliers', title: `${x.refNo} — ${x.name}`, subtitle: x.category, path: '/procurement/suppliers' })
      );
      invoices.filter((x) => x.refNo.toLowerCase().includes(q) || x.customerName.toLowerCase().includes(q)).slice(0, 3).forEach((x) =>
        found.push({ id: x.id, group: 'Invoices', title: `${x.refNo} — ${x.customerName}`, subtitle: x.status, path: '/finance/invoices' })
      );

      setResults(found);
    })();

    return () => {
      cancelled = true;
    };
  }, [query, commandOpen]);

  if (!commandOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-20 backdrop-blur-[1px]">
      <div className="w-full max-w-xl rounded-lg border bg-card shadow-2xl overflow-hidden">
        <div className="flex items-center border-b px-3">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers, sales orders, production orders, fabric rolls, machines..."
            className="h-12 w-full bg-transparent px-3 text-sm outline-none"
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={() => setCommandOpen(false)}
            className="rounded p-1 text-muted-foreground hover:bg-secondary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">No records match "{query}"</div>
          ) : (
            results.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setCommandOpen(false);
                  setQuery('');
                  navigate(r.path);
                }}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left hover:bg-secondary"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                      {r.group}
                    </span>
                    <span className="truncate text-sm font-medium">{r.title}</span>
                  </div>
                  <div className="mt-0.5 truncate text-xs text-muted-foreground">{r.subtitle}</div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
