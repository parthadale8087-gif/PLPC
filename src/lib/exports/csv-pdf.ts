import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvContent(headers: string[], rows: Array<Array<string | number | null | undefined>>): string {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  return lines.join('\r\n');
}

export function downloadCsvFile(filename: string, headers: string[], rows: Array<Array<string | number | null | undefined>>) {
  const csv = buildCsvContent(headers, rows);
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export interface FeeReceiptPdfInput {
  receiptNumber: string;
  studentCode: string;
  studentName: string;
  className: string;
  batchName: string;
  academicYear: string;
  paymentDate: string;
  paymentMethod: string;
  transactionRef: string;
  amountPaid: number;
  totalFees: number;
  verifiedPaidTotal: number;
  approvedAdjustments: number;
  remainingBalance: number;
}

export function downloadFeeReceiptPdf(data: FeeReceiptPdfInput) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Top Institutional Crimson Header Bar
  doc.setFillColor(185, 28, 28); // #B91C1C
  doc.rect(0, 0, pageWidth, 84, 'F');

  // Subtle gold accent strip
  doc.setFillColor(217, 119, 6); // #D97706
  doc.rect(0, 84, pageWidth, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('PRIME LATUR PATTERN CLASSES (PLPC)', 40, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Official Tuition Fee Payment Receipt · Latur, Maharashtra', 40, 58);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Receipt No: ${data.receiptNumber}`, pageWidth - 40, 42, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Date: ${data.paymentDate}`, pageWidth - 40, 58, { align: 'right' });

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Student & Course Details', 40, 122);

  autoTable(doc, {
    startY: 132,
    theme: 'grid',
    styles: { fontSize: 10, cellPadding: 7, textColor: [30, 41, 59] },
    headStyles: { fillColor: [248, 250, 252], textColor: [15, 23, 42], fontStyle: 'bold' },
    body: [
      ['Student ID', data.studentCode, 'Academic Year', data.academicYear],
      ['Student Name', data.studentName, 'Course / Class', data.className],
      ['Assigned Batch', data.batchName, 'Payment Method', data.paymentMethod.toUpperCase()],
      ['Transaction / Ref ID', data.transactionRef, 'Receipt Status', 'VERIFIED'],
    ],
    margin: { left: 40, right: 40 },
  });

  const nextY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 26;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Fee Payment Breakdown', 40, nextY);

  autoTable(doc, {
    startY: nextY + 10,
    theme: 'striped',
    styles: { fontSize: 10.5, cellPadding: 8 },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    head: [['Description', 'Amount (INR)']],
    body: [
      ['Amount Received in This Transaction', `INR ${data.amountPaid.toLocaleString('en-IN')}`],
      ['Total Applicable Program Fees', `INR ${data.totalFees.toLocaleString('en-IN')}`],
      ['Total Verified Payments to Date', `INR ${data.verifiedPaidTotal.toLocaleString('en-IN')}`],
      ['Approved Concession / Adjustments', `INR ${data.approvedAdjustments.toLocaleString('en-IN')}`],
      ['Remaining Fee Balance', `INR ${data.remainingBalance.toLocaleString('en-IN')}`],
    ],
    margin: { left: 40, right: 40 },
  });

  const footerY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 34;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'This is an electronically generated receipt verified by the PLPC Fee Management System.',
    40,
    footerY
  );
  doc.text(
    'Remaining Fees = Total Fees - Verified Payments - Approved Adjustments.',
    40,
    footerY + 15
  );

  doc.save(`${data.receiptNumber}_${data.studentCode}.pdf`);
}

export function downloadTableReportPdf(params: {
  filename: string;
  title: string;
  subtitle: string;
  headers: string[];
  rows: Array<Array<string | number>>;
}) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(185, 28, 28);
  doc.rect(0, 0, pageWidth, 64, 'F');
  doc.setFillColor(217, 119, 6);
  doc.rect(0, 64, pageWidth, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(`PRIME LATUR PATTERN CLASSES (PLPC) — ${params.title}`, 32, 30);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(params.subtitle, 32, 48);

  autoTable(doc, {
    startY: 82,
    head: [params.headers],
    body: params.rows,
    styles: { fontSize: 8.5, cellPadding: 5 },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    margin: { left: 32, right: 32 },
  });

  doc.save(params.filename);
}
