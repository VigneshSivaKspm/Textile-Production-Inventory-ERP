import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';
import { BRAND } from '@/config/brand';

export interface ExportColumn {
  header: string;
  key: string;
}

export function exportToCSV(fileName: string, columns: ExportColumn[], rows: Record<string, any>[]): void {
  const escape = (v: unknown) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const headerLine = columns.map((c) => escape(c.header)).join(',');
  const dataLines = rows.map((r) => columns.map((c) => escape(r[c.key])).join(','));
  const csv = [headerLine, ...dataLines].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, fileName.endsWith('.csv') ? fileName : `${fileName}.csv`);
}

export async function exportToExcel(
  fileName: string,
  sheetTitle: string,
  columns: ExportColumn[],
  rows: Record<string, any>[]
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = BRAND.developer;
  wb.created = new Date();
  const ws = wb.addWorksheet(sheetTitle.slice(0, 31));

  ws.mergeCells(1, 1, 1, Math.max(1, columns.length));
  const titleCell = ws.getCell('A1');
  titleCell.value = `${BRAND.fullName} — ${sheetTitle}`;
  titleCell.font = { bold: true, size: 13, color: { argb: 'FF245578' } };

  ws.mergeCells(2, 1, 2, Math.max(1, columns.length));
  const metaCell = ws.getCell('A2');
  metaCell.value = `${BRAND.demoNotice} | Generated: ${new Date().toLocaleString('en-IN')} | Powered by ${BRAND.developer}`;
  metaCell.font = { italic: true, size: 9, color: { argb: 'FF647580' } };

  const headerRow = ws.addRow(columns.map((c) => c.header));
  headerRow.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF182A38' } };
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  });

  rows.forEach((r) => {
    ws.addRow(columns.map((c) => r[c.key] ?? ''));
  });

  ws.columns.forEach((col) => {
    col.width = 18;
  });

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerDownload(blob, fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`);
}

let cachedLogoDataUrl: string | null = null;

async function getLogoDataUrl(): Promise<string | null> {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;
  try {
    const res = await fetch(BRAND.logoLocal);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        cachedLogoDataUrl = typeof reader.result === 'string' ? reader.result : null;
        resolve(cachedLogoDataUrl);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function exportToPDF(
  fileName: string,
  title: string,
  columns: ExportColumn[],
  rows: Record<string, any>[],
  subtitle?: string
): Promise<void> {
  const doc = new jsPDF({ orientation: columns.length > 6 ? 'landscape' : 'portrait', unit: 'pt', format: 'a4' });
  const logo = await getLogoDataUrl();
  if (logo) {
    try {
      doc.addImage(logo, 'PNG', 36, 20, 34, 34);
    } catch {
      // ignore if image fails in headless test
    }
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(36, 85, 120);
  doc.text(BRAND.fullName, logo ? 78 : 36, 34);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(32, 42, 51);
  doc.text(title, logo ? 78 : 36, 48);

  if (subtitle) {
    doc.setFontSize(8.5);
    doc.setTextColor(100, 117, 128);
    doc.text(subtitle, 36, 68);
  }

  const head = [columns.map((c) => c.header)];
  const body = rows.map((r) =>
    columns.map((c) => {
      // jsPDF helvetica doesn't embed ₹ glyph reliably; render "Rs. " for PDF clarity
      return String(r[c.key] ?? '').replace(/₹/g, 'INR ');
    })
  );

  autoTable(doc, {
    startY: subtitle ? 78 : 64,
    head,
    body,
    theme: 'striped',
    styles: { fontSize: 8, cellPadding: 4, textColor: [32, 42, 51] },
    headStyles: { fillColor: [24, 42, 56], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [242, 245, 247] },
    margin: { left: 36, right: 36, bottom: 42 },
    didDrawPage: (data) => {
      const pageHeight = doc.internal.pageSize.getHeight();
      const pageWidth = doc.internal.pageSize.getWidth();
      doc.setFontSize(7.5);
      doc.setTextColor(100, 117, 128);
      doc.text(`${BRAND.demoNotice} | Powered by ${BRAND.developer} (${BRAND.website})`, 36, pageHeight - 18);
      doc.text(`Page ${data.pageNumber}`, pageWidth - 70, pageHeight - 18);
    },
  });

  doc.save(fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);
}

function triggerDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
