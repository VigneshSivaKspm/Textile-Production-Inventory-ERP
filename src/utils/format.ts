import { format, parseISO, isValid } from 'date-fns';

/**
 * Format integer paise as Indian Rupee (₹) string.
 * 100 paise = ₹1.00
 */
export function formatINR(paise: number, decimals = 2): string {
  const rupees = (paise || 0) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(rupees);
}

export function formatINRCompact(paise: number): string {
  const rupees = (paise || 0) / 100;
  const abs = Math.abs(rupees);
  const sign = rupees < 0 ? '-' : '';
  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
  if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
  if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)} K`;
  return formatINR(paise, 0);
}

export function formatQty(value: number, unit?: string, decimals = 2): string {
  const n = Number.isFinite(value) ? value : 0;
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: n % 1 === 0 ? 0 : Math.min(decimals, 2),
    maximumFractionDigits: decimals,
  }).format(n);
  return unit ? `${formatted} ${unit}` : formatted;
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const d = typeof dateStr === 'string' ? parseISO(dateStr) : new Date(dateStr);
  if (!isValid(d)) return dateStr;
  return format(d, 'dd/MM/yyyy');
}

export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const d = typeof dateStr === 'string' ? parseISO(dateStr) : new Date(dateStr);
  if (!isValid(d)) return dateStr;
  return format(d, 'dd/MM/yyyy HH:mm');
}

export function formatPercent(value: number, decimals = 1): string {
  const n = Number.isFinite(value) ? value : 0;
  return `${n.toFixed(decimals)}%`;
}

export function rupeesToPaise(rupees: number): number {
  return Math.round((rupees || 0) * 100);
}

export function paiseToRupees(paise: number): number {
  return Math.round(paise || 0) / 100;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysISO(baseISO: string, days: number): string {
  const d = new Date(baseISO);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function safeNumber(val: unknown, fallback = 0): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}
