import fs from 'node:fs';
import path from 'node:path';
import { type FineInvoiceViewModel } from '../utils/fineInvoiceData.ts';

function resolveLocalLogoPath(logoUrl?: string): string | null {
  const candidates = [
    logoUrl && !logoUrl.startsWith('http') && !logoUrl.startsWith('/api/')
      ? path.resolve(process.cwd(), 'public', logoUrl.replace(/^\/+/, ''))
      : '',
    path.resolve(process.cwd(), 'public/admin/icons/admin-192.png'),
    path.resolve(process.cwd(), 'public/rider/icons/rider-192.png'),
    path.resolve(process.cwd(), 'public/pwa-192x192.png'),
  ].filter(Boolean);

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

export async function generateFineInvoicePdfBuffer(
  vm: FineInvoiceViewModel,
  customLogoBuffer?: Buffer | null
): Promise<Buffer> {
  const { default: PDFDocument } = await import('pdfkit');
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 36, bottom: 36, left: 36, right: 36 },
      info: {
        Title: `FLEDX Traffic Fine Invoice ${vm.invoiceNumber}`,
        Author: vm.companyName,
        Subject: `Traffic Fine ${vm.fineNumber}`,
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageWidth = doc.page.width; // 595.28
    const left = 36;
    const contentWidth = pageWidth - left * 2; // 523.28

    // Top Corporate Header Band
    doc.rect(0, 0, pageWidth, 86).fill('#102139');
    doc.rect(0, 86, pageWidth, 4).fill('#16C5AC');

    // Logo in Header
    const logoPath = resolveLocalLogoPath(vm.companyLogoUrl);
    try {
      if (customLogoBuffer && customLogoBuffer.length > 0) {
        doc.image(customLogoBuffer, left, 18, { fit: [48, 48] });
      } else if (logoPath) {
        doc.image(logoPath, left, 18, { fit: [48, 48] });
      }
    } catch {
      // Fallback monogram badge if image format unsupported
      doc.roundedRect(left, 18, 48, 48, 8).fill('#16C5AC');
      doc.fillColor('#102139').font('Helvetica-Bold').fontSize(22).text('F', left + 16, 30);
    }

    // Header Title
    doc.fillColor('#16C5AC').font('Helvetica-Bold').fontSize(15).text('FLEDX', left + 60, 20);
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(13).text('TRAFFIC FINE INVOICE', left + 60, 39);
    doc.fillColor('#CBD5E1').font('Helvetica').fontSize(8.5).text(vm.companyName, left + 60, 58);

    // Header Right Metadata Box
    const metaX = left + contentWidth - 205;
    doc.fillColor('#94A3B8').font('Helvetica').fontSize(8);
    doc.text('INVOICE NUMBER', metaX, 18, { width: 95 });
    doc.text('TRAFFIC FINE NO.', metaX + 102, 18, { width: 103 });
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9.5);
    doc.text(vm.invoiceNumber, metaX, 28, { width: 95 });
    doc.text(vm.fineNumber || '—', metaX + 102, 28, { width: 103 });

    doc.fillColor('#94A3B8').font('Helvetica').fontSize(8);
    doc.text('INVOICE DATE', metaX, 49, { width: 95 });
    doc.text('REPORTING PERIOD', metaX + 102, 49, { width: 103 });
    doc.fillColor('#E2E8F0').font('Helvetica-Bold').fontSize(9);
    doc.text(vm.invoiceDate || '—', metaX, 59, { width: 95 });
    doc.text(vm.reportingPeriod || '—', metaX + 102, 59, { width: 103 });

    let y = 104;

    const drawSectionHeader = (title: string, accentColor = '#102139') => {
      doc.rect(left, y, contentWidth, 20).fill('#EEF2F6');
      doc.rect(left, y, 4, 20).fill(accentColor);
      doc.fillColor('#102139').font('Helvetica-Bold').fontSize(9.5).text(title.toUpperCase(), left + 10, y + 5.5);
      y += 24;
    };

    const drawKeyValueGrid = (rows: Array<[string, string, string, string]>, boxBg = '#F8FAFC') => {
      const rowH = 22;
      const totalH = rows.length * rowH + 6;
      doc.roundedRect(left, y, contentWidth, totalH, 4).fillAndStroke(boxBg, '#E2E8F0');
      let ry = y + 5;
      for (const [k1, v1, k2, v2] of rows) {
        doc.fillColor('#64748B').font('Helvetica').fontSize(8).text(k1, left + 10, ry, { width: 110 });
        doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(8.5).text(v1 || '—', left + 122, ry, { width: 135 });
        if (k2) {
          doc.fillColor('#64748B').font('Helvetica').fontSize(8).text(k2, left + 268, ry, { width: 115 });
          doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(8.5).text(v2 || '—', left + 385, ry, { width: 130 });
        }
        ry += rowH;
      }
      y += totalH + 10;
    };

    // Section A & B Side-by-Side Cards
    const halfW = (contentWidth - 12) / 2;
    const cardTopY = y;
    const cardH = 92;

    // Section A: Company Information
    doc.roundedRect(left, cardTopY, halfW, cardH, 5).fillAndStroke('#F8FAFC', '#CBD5E1');
    doc.rect(left, cardTopY, halfW, 20).fill('#102139');
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(8.5).text('SECTION A – COMPANY INFORMATION', left + 10, cardTopY + 6);
    doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(9.5).text(vm.companyName, left + 10, cardTopY + 28, { width: halfW - 20 });
    doc.fillColor('#475569').font('Helvetica').fontSize(8);
    doc.text(vm.companyAddress, left + 10, cardTopY + 44, { width: halfW - 20 });
    doc.text(vm.companyContactInfo, left + 10, cardTopY + 58, { width: halfW - 20 });
    doc.text(vm.companyEmail, left + 10, cardTopY + 72, { width: halfW - 20 });

    // Section B: Rider Information
    const rightX = left + halfW + 12;
    doc.roundedRect(rightX, cardTopY, halfW, cardH, 5).fillAndStroke('#F8FAFC', '#CBD5E1');
    doc.rect(rightX, cardTopY, halfW, 20).fill('#1D4ED8');
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(8.5).text('SECTION B – RIDER & VEHICLE INFORMATION', rightX + 10, cardTopY + 6);
    doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(9.5).text(`${vm.riderFullName} (${vm.riderId})`, rightX + 10, cardTopY + 28, { width: halfW - 20 });
    doc.fillColor('#475569').font('Helvetica').fontSize(8);
    doc.text(`Mobile: ${vm.riderMobile}`, rightX + 10, cardTopY + 44, { width: halfW - 20 });
    doc.text(`Bike: ${vm.bikeNumber} · ${vm.bikeBrand}`, rightX + 10, cardTopY + 58, { width: halfW - 20 });
    doc.text(`Project: ${vm.projectName} · Co: ${vm.companyName}`, rightX + 10, cardTopY + 72, { width: halfW - 20 });

    y = cardTopY + cardH + 12;

    // Section C: Traffic Fine Details
    drawSectionHeader('Section C – Traffic Fine Details', '#1D4ED8');
    drawKeyValueGrid([
      ['Original Fine Number', vm.fineNumber, 'Traffic Authority / Source', vm.authoritySource],
      ['Fine Date', vm.fineDate, 'Fine Time', vm.fineTime],
      ['Plate Number', vm.plateNumber, 'Plate Source / Kind', `${vm.plateSource} · ${vm.plateKind}`],
      ['Plate Color', vm.plateColor, 'Ticket Type', vm.ticketType],
      ['Driver Traffic File No.', vm.driverTrafficFileNumber, 'Vehicle Owner File No.', vm.vehicleOwnerTrafficFileNumber],
      ['Fine Location', vm.fineLocation, 'Authority Fine Status', vm.authorityStatus],
    ]);

    // Full-width Fine Description box
    doc.roundedRect(left, y - 4, contentWidth, 30, 4).fillAndStroke('#F8FAFC', '#E2E8F0');
    doc.fillColor('#64748B').font('Helvetica').fontSize(7.5).text('FINE DESCRIPTION', left + 10, y + 1);
    doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(8.5).text(vm.fineDescription || '—', left + 10, y + 11, {
      width: contentWidth - 20,
      ellipsis: true,
    });
    y += 36;

    // Section D: Financial Details Table
    drawSectionHeader('Section D – Financial Summary (AED)', '#102139');
    const finRows: Array<{ label: string; value: string; bold?: boolean; highlight?: boolean }> = [
      { label: 'Original Fine Amount (Authority)', value: `${vm.originalAmount.toFixed(2)} AED` },
      { label: 'Authority Discount Rate', value: vm.discountRate || '0%' },
      { label: 'Discount Difference (Authority Report)', value: vm.discountedSavingsNote },
      { label: 'Late Charges', value: `${vm.lateCharges.toFixed(2)} AED` },
      { label: 'Total Fine Amount (Before Discount)', value: `${vm.totalFineAmount.toFixed(2)} AED`, bold: true },
      { label: 'Total Amount After Discount (Payable Reference)', value: `${vm.totalAmountAfterDiscount.toFixed(2)} AED`, bold: true, highlight: true },
    ];

    // Table Header
    doc.rect(left, y, contentWidth, 20).fill('#102139');
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(8.5);
    doc.text('DESCRIPTION', left + 10, y + 6, { width: 350 });
    doc.text('AMOUNT (AED)', left + contentWidth - 150, y + 6, { width: 140, align: 'right' });
    y += 20;

    for (const row of finRows) {
      const rowH = row.highlight ? 24 : 19;
      doc.rect(left, y, contentWidth, rowH).fillAndStroke(row.highlight ? '#ECFEFF' : '#FFFFFF', '#E2E8F0');
      doc
        .fillColor(row.highlight ? '#0F172A' : '#334155')
        .font(row.bold ? 'Helvetica-Bold' : 'Helvetica')
        .fontSize(row.highlight ? 9.5 : 8.5);
      doc.text(row.label, left + 10, y + (row.highlight ? 7 : 5), { width: 360 });
      doc.text(row.value, left + contentWidth - 165, y + (row.highlight ? 7 : 5), { width: 155, align: 'right' });
      y += rowH;
    }
    y += 12;

    // Section E: BLACK POINTS (Visually Highlighted Standalone Callout)
    doc.roundedRect(left, y, contentWidth, 56, 5).fillAndStroke('#FFFBEB', '#F59E0B');
    doc.rect(left, y, contentWidth, 18).fill('#B45309');
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(8.5).text('SECTION E – BLACK POINTS & TRANSFER STATUS (NON-MONETARY)', left + 10, y + 5);
    doc.fillColor('#78350F').font('Helvetica').fontSize(8);
    doc.text('Black Points', left + 12, y + 25);
    doc.text('Expiry Date', left + 120, y + 25);
    doc.text('Transfer Eligibility', left + 235, y + 25);
    doc.text('Transfer Status', left + 380, y + 25);

    doc.fillColor('#111827').font('Helvetica-Bold').fontSize(10);
    doc.text(`${vm.blackPoints} Pts`, left + 12, y + 38);
    doc.fontSize(8.5);
    doc.text(vm.blackPointsExpiryDate || '—', left + 120, y + 39);
    doc.text(vm.transferEligibility, left + 235, y + 39);
    doc.text(vm.transferStatus, left + 380, y + 39);
    y += 66;

    // Section F: Payment Information
    drawSectionHeader('Section F – Payment & Verification Information', '#0F766E');
    drawKeyValueGrid(
      [
        ['Traffic Fine Status', vm.authorityStatus, 'FLEDX Payment Status', vm.fledxPaymentStatus],
        ['Submitted / Paid Amount', `${vm.paymentAmount.toFixed(2)} AED`, 'Verification Status', vm.paymentVerificationStatus],
        ['Payment Date', vm.paymentDate, 'Transfer Reference', vm.transferReference || '—'],
      ],
      '#F8FAFC'
    );

    // Footer at bottom of Page 1
    const footerY = doc.page.height - 46;
    doc.moveTo(left, footerY - 6).lineTo(left + contentWidth, footerY - 6).strokeColor('#CBD5E1').lineWidth(0.75).stroke();
    doc.fillColor('#475569').font('Helvetica').fontSize(7.5);
    doc.text(vm.invoiceFooterText, left, footerY, { width: 390 });
    doc.fillColor('#102139').font('Helvetica-Bold').fontSize(7.5);
    doc.text(`Invoice ${vm.invoiceNumber} · Page 1 of 1`, left + 395, footerY, { width: contentWidth - 395, align: 'right' });

    doc.end();
  });
}
