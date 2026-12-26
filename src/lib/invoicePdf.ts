import { COMPANY_INFO } from '../data/mitsData';

export interface InvoiceLineItem {
  name: string;
  categoryName?: string;
  packSize: string;
  quantity: number;
  price: number;
  mrp?: number;
}

export interface InvoiceData {
  invoiceNo: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  paymentMethod: string;
  notes?: string;
  items: InvoiceLineItem[];
  subtotal: number;
  couponCode?: string;
  couponDiscount?: number;
  finalTotal?: number;
}

function formatRs(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-IN')}`;
}

async function loadLogoPngDataUrl(): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 944;
        canvas.height = img.naturalHeight || 171;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        resolve({
          dataUrl: canvas.toDataURL('image/png'),
          width: canvas.width,
          height: canvas.height,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = '/images/mits-logo.webp';
  });
}

export async function downloadInvoicePdf(invoice: InvoiceData): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth(); // 210
  const pageHeight = doc.internal.pageSize.getHeight(); // 297
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // Palette RGBs matching Mits Nutraceuticals
  const FOREST: [number, number, number] = [15, 61, 46];
  const GOLD: [number, number, number] = [184, 147, 74];
  const IVORY: [number, number, number] = [247, 244, 237];
  const INK: [number, number, number] = [20, 32, 27];
  const MUTED: [number, number, number] = [70, 84, 78];

  // Top accent strip
  doc.setFillColor(...FOREST);
  doc.rect(0, 0, pageWidth, 4, 'F');
  doc.setFillColor(...GOLD);
  doc.rect(0, 4, pageWidth, 1.2, 'F');

  // Company Logo (top-left)
  const logo = await loadLogoPngDataUrl();
  let leftBottomY = 16;
  if (logo) {
    const logoWidth = 66;
    const logoHeight = (logo.height / logo.width) * logoWidth;
    doc.addImage(logo.dataUrl, 'PNG', margin, 11, logoWidth, logoHeight);
    leftBottomY = 11 + logoHeight + 4;
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...FOREST);
    doc.text(COMPANY_INFO.name, margin, 18);
    leftBottomY = 23;
  }

  // Company address & contact lines
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  const addrLines = doc.splitTextToSize(COMPANY_INFO.address.full, 95) as string[];
  doc.text(addrLines, margin, leftBottomY);
  const afterAddrY = leftBottomY + addrLines.length * 4;
  doc.text(`Phone: ${COMPANY_INFO.phones[0]}  |  Email: ${COMPANY_INFO.email}`, margin, afterAddrY);

  // Right Invoice Header Badge
  const badgeW = 68;
  const badgeX = pageWidth - margin - badgeW;
  doc.setFillColor(...FOREST);
  doc.roundedRect(badgeX, 11, badgeW, 11, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('ORDER INVOICE', badgeX + badgeW / 2, 18, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...INK);
  const formattedDate = new Date(invoice.createdAt).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  doc.text(`Invoice No: ${invoice.invoiceNo}`, pageWidth - margin, 28, { align: 'right' });
  doc.text(`Date: ${formattedDate}`, pageWidth - margin, 33, { align: 'right' });
  doc.text(`Payment: ${invoice.paymentMethod}`, pageWidth - margin, 38, { align: 'right' });

  // Divider
  let y = Math.max(afterAddrY + 6, 44);
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  // Deliver To Card
  const addressTextLines = doc.splitTextToSize(invoice.address, contentWidth - 12) as string[];
  const boxHeight = 20 + addressTextLines.length * 4.2 + (invoice.notes ? 5 : 0);
  doc.setFillColor(...IVORY);
  doc.roundedRect(margin, y, contentWidth, boxHeight, 3, 3, 'F');
  doc.setDrawColor(220, 229, 220);
  doc.roundedRect(margin, y, contentWidth, boxHeight, 3, 3, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...FOREST);
  doc.text('DELIVER TO / CUSTOMER DETAILS', margin + 5, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...INK);
  doc.text(invoice.customerName, margin + 5, y + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  const contactLine = `${invoice.phone}${invoice.email ? `  |  ${invoice.email}` : ''}`;
  doc.text(contactLine, pageWidth - margin - 5, y + 12, { align: 'right' });

  doc.text(addressTextLines, margin + 5, y + 17.5);
  if (invoice.notes) {
    doc.text(
      `Note: ${invoice.notes}`,
      margin + 5,
      y + 17.5 + addressTextLines.length * 4.2 + 1,
    );
  }

  y += boxHeight + 8;

  // Table Header
  const colX = {
    num: margin + 3,
    name: margin + 12,
    pack: margin + 96,
    qty: margin + 128,
    rate: margin + 146,
    total: pageWidth - margin - 3,
  };

  doc.setFillColor(...FOREST);
  doc.roundedRect(margin, y, contentWidth, 10, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text('#', colX.num, y + 6.5);
  doc.text('PRODUCT / FORMULATION', colX.name, y + 6.5);
  doc.text('PACK SIZE', colX.pack, y + 6.5);
  doc.text('QTY', colX.qty, y + 6.5, { align: 'right' });
  doc.text('RATE', colX.rate, y + 6.5, { align: 'right' });
  doc.text('AMOUNT', colX.total, y + 6.5, { align: 'right' });

  y += 17;

  let totalSavings = 0;

  invoice.items.forEach((item, index) => {
    if (y > pageHeight - 55) {
      doc.addPage();
      y = 18;
    }

    const rowHeight = 11;
    if (index % 2 === 1) {
      doc.setFillColor(...IVORY);
      doc.rect(margin, y - 6.5, contentWidth, rowHeight, 'F');
    }

    const lineTotal = item.price * item.quantity;
    if (item.mrp && item.mrp > item.price) {
      totalSavings += (item.mrp - item.price) * item.quantity;
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(String(index + 1), colX.num, y);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...INK);
    const shortName = item.name.length > 34 ? `${item.name.slice(0, 32)}..` : item.name;
    doc.text(shortName, colX.name, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text(item.packSize || 'Standard', colX.pack, y);
    doc.text(String(item.quantity), colX.qty, y, { align: 'right' });
    doc.text(formatRs(item.price), colX.rate, y, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...FOREST);
    doc.text(formatRs(lineTotal), colX.total, y, { align: 'right' });

    y += rowHeight;
  });

  // Table Bottom Divider
  doc.setDrawColor(210, 218, 212);
  doc.setLineWidth(0.3);
  doc.line(margin, y - 2, pageWidth - margin, y - 2);
  y += 5;

  // Totals Summary Box
  const sumW = 78;
  const sumX = pageWidth - margin - sumW;
  const totalUnits = invoice.items.reduce((acc, i) => acc + i.quantity, 0);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(`Items Subtotal (${totalUnits} units)`, sumX, y);
  doc.setTextColor(...INK);
  doc.text(formatRs(invoice.subtotal), pageWidth - margin, y, { align: 'right' });
  y += 5.5;

  if (totalSavings > 0) {
    doc.setTextColor(...MUTED);
    doc.text('Total MRP Savings', sumX, y);
    doc.setTextColor(...FOREST);
    doc.text(`- ${formatRs(totalSavings)}`, pageWidth - margin, y, { align: 'right' });
    y += 5.5;
  }

  if (invoice.couponCode && invoice.couponDiscount && invoice.couponDiscount > 0) {
    doc.setTextColor(...MUTED);
    doc.text(`Coupon (${invoice.couponCode})`, sumX, y);
    doc.setTextColor(...FOREST);
    doc.text(`- ${formatRs(invoice.couponDiscount)}`, pageWidth - margin, y, { align: 'right' });
    y += 5.5;
  }

  doc.setTextColor(...MUTED);
  doc.text('Pan-India Shipping', sumX, y);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...FOREST);
  doc.text('FREE', pageWidth - margin, y, { align: 'right' });
  y += 6;

  // Grand Total Pill
  const payableAmount =
    typeof invoice.finalTotal === 'number' ? invoice.finalTotal : invoice.subtotal;
  doc.setFillColor(...FOREST);
  doc.roundedRect(sumX - 4, y - 2, sumW + 4, 11, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(255, 255, 255);
  doc.text('TOTAL PAYABLE', sumX, y + 5.2);
  doc.setTextColor(247, 244, 237);
  doc.text(formatRs(payableAmount), pageWidth - margin - 2, y + 5.2, { align: 'right' });

  // Footer
  const footerY = pageHeight - 24;
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.4);
  doc.line(margin, footerY, pageWidth - margin, footerY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...FOREST);
  doc.text(
    'WHO-GMP  |  ISO 22000:2018  |  ISO 9001:2015  |  HACCP  |  FSSAI  |  HALAL CERTIFIED',
    pageWidth / 2,
    footerY + 6,
    { align: 'center' },
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...MUTED);
  doc.text(
    `Thank you for ordering from ${COMPANY_INFO.name}. Clinical formulations are intended for use under medical supervision.`,
    pageWidth / 2,
    footerY + 11.5,
    { align: 'center' },
  );
  doc.text(
    `Generated on ${formattedDate}  |  For support: ${COMPANY_INFO.whatsapp.display}`,
    pageWidth / 2,
    footerY + 16,
    { align: 'center' },
  );

  doc.save(`${invoice.invoiceNo}.pdf`);
}
