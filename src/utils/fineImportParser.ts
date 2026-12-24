
export const ABU_DHABI_FINE_COLUMNS = [
  'Fine Number',
  'Status',
  'Black Points',
  'Black Points Expiry Date',
  'Source',
  'Plate Number',
  'Plate Source',
  'Plate Color',
  'Plate Kind',
  'Ticket Type',
  'Date',
  'Ticket Time',
  'Discount Rate',
  'Discount Expiry Date',
  'Amount',
  'Late Charges',
  'Total Amount',
  'Total Amount after Discount',
  'Fine Location',
  'Fine Description',
  'Driver Traffic File Number',
  'Vehicle Owner Traffic File Number',
] as const;

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export interface ParsedFineRow {
  rowNumber: number;
  fineNumber: string;
  authorityStatus: string;
  blackPoints: number;
  blackPointsExpiryDate: string;
  source: string;
  plateNumber: string;
  plateNormalized: string;
  plateSource: string;
  plateColor: string;
  plateKind: string;
  ticketType: string;
  originalFineDate: string;
  ticketTime: string;
  discountRate: string;
  discountExpiryDate: string;
  amount: number;
  lateCharges: number;
  totalAmount: number;
  totalAmountAfterDiscount: number;
  fineLocation: string;
  fineDescription: string;
  driverTrafficFileNumber: string;
  vehicleOwnerTrafficFileNumber: string;
  rawFields: Record<string, string>;
  validationErrors: string[];
  isValid: boolean;
}

export interface ParsedFineWorkbookResult {
  worksheetName: string;
  detectedColumns: string[];
  missingColumns: string[];
  totalRows: number;
  validRows: number;
  invalidRows: number;
  rows: ParsedFineRow[];
}

export function normalizePlateNumber(plate: unknown): string {
  return String(plate ?? '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

export function extractPlateCoreDigits(plate: unknown): string {
  const raw = String(plate ?? '').trim().toUpperCase();
  if (!raw) return '';

  // Handle separator-prefixed plates like "5/70166", "AD 5/70166", "DXB-A-70166", "AD 70166"
  if (/[\s/\-_.]/.test(raw)) {
    const parts = raw
      .split(/[\s/\-_.]+/)
      .map((p) => p.replace(/[^A-Z0-9]/g, ''))
      .filter(Boolean);
    const last = parts[parts.length - 1] || '';
    if (/^\d{4,}$/.test(last)) return last;
    const strippedLast = last.replace(/^[A-Z]+/, '');
    if (/^\d{4,}$/.test(strippedLast)) return strippedLast;
  }

  // Handle concatenated emirate letters + digits like "AD70166" or "DXB70166"
  const norm = normalizePlateNumber(raw);
  const strippedLetters = norm.replace(/^[A-Z]+/, '');
  if (/^\d{4,}$/.test(strippedLetters) && strippedLetters !== norm) {
    return strippedLetters;
  }

  // Pure digit plate like "70166"
  if (/^\d{4,}$/.test(norm)) return norm;
  return '';
}

export function doPlateNumbersMatch(plateA: unknown, plateB: unknown): boolean {
  const normA = normalizePlateNumber(plateA);
  const normB = normalizePlateNumber(plateB);
  if (!normA || !normB) return false;
  if (normA === normB) return true;

  const coreA = extractPlateCoreDigits(plateA);
  const coreB = extractPlateCoreDigits(plateB);
  if (coreA && coreB && coreA === coreB) {
    return true;
  }
  return false;
}

export function buildReportingPeriod(month: string, year: number | string): {
  reportingMonth: string;
  reportingYear: number;
  reportingPeriod: string;
} {
  const cleanMonth = String(month || '').trim();
  const matchedMonth =
    MONTH_NAMES.find((m) => m.toLowerCase() === cleanMonth.toLowerCase()) ||
    (() => {
      const idx = Number(cleanMonth);
      if (Number.isInteger(idx) && idx >= 1 && idx <= 12) return MONTH_NAMES[idx - 1];
      return '';
    })();
  const yr = Number(year);
  if (!matchedMonth) throw new Error('Please select a valid Reporting Month (January–December).');
  if (!Number.isInteger(yr) || yr < 2000 || yr > 2100) {
    throw new Error('Please select a valid Reporting Year.');
  }
  return {
    reportingMonth: matchedMonth,
    reportingYear: yr,
    reportingPeriod: `${matchedMonth} ${yr}`,
  };
}

export function normalizeFineDate(val: unknown): string {
  if (val === null || val === undefined || val === '') return '';
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const y = val.getUTCFullYear();
    const m = String(val.getUTCMonth() + 1).padStart(2, '0');
    const d = String(val.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  if (typeof val === 'number' && Number.isFinite(val) && val > 10000 && val < 90000) {
    // Excel serial date (epoch 1899-12-30)
    const utcMs = Math.round((val - 25569) * 86400 * 1000);
    const dObj = new Date(utcMs);
    if (!Number.isNaN(dObj.getTime())) {
      const y = dObj.getUTCFullYear();
      const m = String(dObj.getUTCMonth() + 1).padStart(2, '0');
      const d = String(dObj.getUTCDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
  }

  const s = String(val).trim();
  if (!s) return '';

  // Numeric string Excel serial
  if (/^\d{5}(\.\d+)?$/.test(s)) {
    return normalizeFineDate(Number(s));
  }

  // ISO YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:\b|T)/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]);
    const d = Number(isoMatch[3]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }

  // DMY DD/MM/YYYY or DD-MM-YYYY (standard UAE/Abu Dhabi Traffic format)
  const dmyMatch = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})(?:\s.*)?$/);
  if (dmyMatch) {
    const a = Number(dmyMatch[1]);
    const b = Number(dmyMatch[2]);
    let y = Number(dmyMatch[3]);
    if (y < 100) y += 2000;
    // Assume DD/MM/YYYY unless second part > 12 (MM/DD/YYYY fallback)
    let day = a;
    let month = b;
    if (b > 12 && a <= 12) {
      month = a;
      day = b;
    }
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  // Named month formats e.g. "12 Dec 2026" or "Dec 12, 2026"
  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  return s;
}

export function normalizeTicketTime(val: unknown): string {
  if (val === null || val === undefined || val === '') return '';
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const hh = String(val.getUTCHours()).padStart(2, '0');
    const mm = String(val.getUTCMinutes()).padStart(2, '0');
    const ss = String(val.getUTCSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }
  if (typeof val === 'number' && Number.isFinite(val) && val >= 0 && val < 1) {
    const totalSec = Math.round(val * 86400);
    const hh = String(Math.floor(totalSec / 3600) % 24).padStart(2, '0');
    const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const ss = String(totalSec % 60).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }
  return String(val).trim();
}

export function parseAedNumber(val: unknown): number {
  if (typeof val === 'number') {
    return Number.isFinite(val) ? Math.round(val * 100) / 100 : 0;
  }
  const s = String(val ?? '')
    .replace(/AED/gi, '')
    .replace(/,/g, '')
    .trim();
  if (!s) return 0;
  const n = Number(s);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

function unwrapCellValue(raw: unknown): unknown {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'object' && !(raw instanceof Date)) {
    const obj = raw as Record<string, unknown>;
    if ('result' in obj && obj.result !== undefined) return obj.result;
    if ('text' in obj && obj.text !== undefined) return obj.text;
    if (Array.isArray(obj.richText)) {
      return obj.richText.map((part) => String((part as Record<string, unknown>)?.text || '')).join('');
    }
    if ('hyperlink' in obj && obj.text !== undefined) return obj.text;
  }
  return raw;
}

function normalizeHeaderKey(h: unknown): string {
  return String(h ?? '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\./g, '')
    .replace(/\s+/g, ' ');
}

const FINE_HEADER_ALIASES: Record<string, string[]> = {
  'Fine Number': [
    'fine number',
    'fine no',
    'ticket number',
    'ticket no',
    'violation no',
    'violation number',
    'fine id',
    'reference no',
    'reference number',
  ],
  Status: ['status', 'fine status', 'authority status', 'ticket status', 'payment status'],
  'Black Points': ['black points', 'black point', 'blackpoints', 'points'],
  'Black Points Expiry Date': ['black points expiry date', 'points expiry date', 'black points expiry'],
  Source: ['source', 'authority', 'issuing authority', 'traffic source', 'fine source'],
  'Plate Number': [
    'plate number',
    'plate no',
    'vehicle plate',
    'bike plate',
    'registration number',
    'reg no',
    'vehicle number',
    'plate',
  ],
  'Plate Source': ['plate source', 'emirate', 'plate emirate'],
  'Plate Color': ['plate color', 'plate colour', 'color'],
  'Plate Kind': ['plate kind', 'plate type', 'plate category'],
  'Ticket Type': ['ticket type', 'violation type', 'fine type'],
  Date: ['date', 'fine date', 'violation date', 'ticket date', 'offence date', 'offense date'],
  'Ticket Time': ['ticket time', 'time', 'fine time', 'violation time'],
  'Discount Rate': ['discount rate', 'discount %', 'discount percent'],
  'Discount Expiry Date': ['discount expiry date', 'discount expiry'],
  Amount: ['amount', 'fine amount', 'original amount', 'fee', 'ticket amount'],
  'Late Charges': ['late charges', 'late fee', 'late fees', 'delay charges', 'delay fee'],
  'Total Amount': ['total amount', 'total', 'gross amount', 'total fine amount'],
  'Total Amount after Discount': [
    'total amount after discount',
    'total after discount',
    'amount after discount',
    'discounted amount',
    'net amount',
    'payable amount',
  ],
  'Fine Location': ['fine location', 'location', 'place', 'street', 'area'],
  'Fine Description': ['fine description', 'description', 'violation', 'offence', 'offense', 'remarks', 'details'],
  'Driver Traffic File Number': ['driver traffic file number', 'driver traffic file', 'driver tfn', 'traffic file number'],
  'Vehicle Owner Traffic File Number': ['vehicle owner traffic file number', 'owner traffic file number', 'owner tfn'],
};

function getHeaderLookupCandidates(colName: string): string[] {
  const base = normalizeHeaderKey(colName);
  const aliases = FINE_HEADER_ALIASES[colName] || [];
  return Array.from(new Set([base, ...aliases.map((a) => normalizeHeaderKey(a))]));
}

function parseCsvLines(csvText: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  const text = csvText.replace(/^\uFEFF/, '');

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && text[i + 1] === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

function mapRawRowToFine(rawMap: Record<string, unknown>, rowNumber: number): ParsedFineRow {
  const byNormalized = new Map<string, unknown>();
  for (const [k, v] of Object.entries(rawMap)) {
    const nk = normalizeHeaderKey(k);
    if (!byNormalized.has(nk) || unwrapCellValue(v) !== '') {
      byNormalized.set(nk, unwrapCellValue(v));
    }
  }

  const getField = (colName: string): unknown => {
    for (const candidate of getHeaderLookupCandidates(colName)) {
      if (byNormalized.has(candidate)) {
        const val = byNormalized.get(candidate);
        if (val !== undefined && val !== null && String(val).trim() !== '') {
          return val;
        }
      }
    }
    return '';
  };

  const getStr = (colName: string): string => {
    const val = getField(colName);
    if (val instanceof Date) return normalizeFineDate(val);
    return String(val ?? '').trim();
  };

  const fineNumber = getStr('Fine Number');
  const authorityStatus = getStr('Status');
  const blackPointsRaw = getField('Black Points');
  const blackPoints = Math.max(0, Math.round(parseAedNumber(blackPointsRaw)));
  const blackPointsExpiryDate = normalizeFineDate(getField('Black Points Expiry Date'));
  const source = getStr('Source');
  const plateNumber = getStr('Plate Number');
  const plateNormalized = normalizePlateNumber(plateNumber);
  const plateSource = getStr('Plate Source');
  const plateColor = getStr('Plate Color');
  const plateKind = getStr('Plate Kind');
  const ticketType = getStr('Ticket Type');
  const originalFineDate = normalizeFineDate(getField('Date'));
  const ticketTime = normalizeTicketTime(getField('Ticket Time'));
  const discountRate = getStr('Discount Rate');
  const discountExpiryDate = normalizeFineDate(getField('Discount Expiry Date'));
  const rawTotalAmountField = getField('Total Amount');
  const rawAmountField = getField('Amount');
  const lateCharges = parseAedNumber(getField('Late Charges'));
  const parsedAmount =
    rawAmountField !== '' ? parseAedNumber(rawAmountField) : parseAedNumber(rawTotalAmountField);
  const amount = parsedAmount;
  const totalAmount =
    rawTotalAmountField !== ''
      ? parseAedNumber(rawTotalAmountField)
      : Math.round((amount + lateCharges) * 100) / 100;
  const totalAfterRaw = getField('Total Amount after Discount');
  const totalAmountAfterDiscount =
    totalAfterRaw !== '' && totalAfterRaw !== null && totalAfterRaw !== undefined
      ? parseAedNumber(totalAfterRaw)
      : totalAmount;
  const fineLocation = getStr('Fine Location');
  const fineDescription = getStr('Fine Description');
  const driverTrafficFileNumber = getStr('Driver Traffic File Number');
  const vehicleOwnerTrafficFileNumber = getStr('Vehicle Owner Traffic File Number');

  const rawFields: Record<string, string> = {};
  for (const col of ABU_DHABI_FINE_COLUMNS) {
    if (col === 'Date') rawFields[col] = originalFineDate;
    else if (col === 'Ticket Time') rawFields[col] = ticketTime;
    else if (col === 'Black Points Expiry Date') rawFields[col] = blackPointsExpiryDate;
    else if (col === 'Discount Expiry Date') rawFields[col] = discountExpiryDate;
    else rawFields[col] = getStr(col);
  }

  const validationErrors: string[] = [];
  if (!fineNumber) validationErrors.push('Missing Fine Number');
  if (!plateNumber) validationErrors.push('Missing Plate Number');
  if (!originalFineDate) validationErrors.push('Missing or invalid Date');
  if (amount < 0 || totalAmount < 0 || totalAmountAfterDiscount < 0) {
    validationErrors.push('Negative fine amount');
  }

  return {
    rowNumber,
    fineNumber,
    authorityStatus,
    blackPoints,
    blackPointsExpiryDate,
    source,
    plateNumber,
    plateNormalized,
    plateSource,
    plateColor,
    plateKind,
    ticketType,
    originalFineDate,
    ticketTime,
    discountRate,
    discountExpiryDate,
    amount,
    lateCharges,
    totalAmount,
    totalAmountAfterDiscount,
    fineLocation,
    fineDescription,
    driverTrafficFileNumber,
    vehicleOwnerTrafficFileNumber,
    rawFields,
    validationErrors,
    isValid: validationErrors.length === 0,
  };
}

export async function parseAbuDhabiFineFile(params: {
  fileBuffer: Uint8Array | ArrayBuffer;
  fileName: string;
}): Promise<ParsedFineWorkbookResult> {
  const lowerName = String(params.fileName || '').toLowerCase();
  const buf = params.fileBuffer instanceof Uint8Array ? params.fileBuffer : new Uint8Array(params.fileBuffer);

  let worksheetName = 'report';
  let headerRow: string[] = [];
  const rawObjects: Array<{ rowNumber: number; data: Record<string, unknown> }> = [];

  if (lowerName.endsWith('.csv') || lowerName.endsWith('.txt')) {
    worksheetName = 'csv';
    const text = new TextDecoder('utf-8').decode(buf);
    let matrix = parseCsvLines(text, ',');
    if (matrix.length > 0 && matrix[0].length <= 2 && text.includes(';')) {
      const semiMatrix = parseCsvLines(text, ';');
      if (semiMatrix[0] && semiMatrix[0].length > matrix[0].length) {
        matrix = semiMatrix;
      }
    }
    if (matrix.length === 0) {
      throw new Error('CSV file is empty.');
    }
    headerRow = matrix[0].map((c) => c.trim());
    for (let i = 1; i < matrix.length; i++) {
      const line = matrix[i];
      if (!line.some((cell) => cell.trim() !== '')) continue;
      const obj: Record<string, unknown> = {};
      headerRow.forEach((col, idx) => {
        if (col) obj[col] = line[idx] ?? '';
      });
      rawObjects.push({ rowNumber: i + 1, data: obj });
    }
  } else {
    const { default: ExcelJS } = await import('exceljs');
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buf as unknown as ArrayBuffer);

    const exactReport = workbook.worksheets.find((ws) => ws.name.trim().toLowerCase() === 'report');
    const sheet = exactReport || workbook.worksheets[0];
    if (!sheet) {
      throw new Error('Excel workbook does not contain any readable worksheet.');
    }
    worksheetName = sheet.name;

    const fineNumCandidates = new Set(getHeaderLookupCandidates('Fine Number'));
    const plateNumCandidates = new Set(getHeaderLookupCandidates('Plate Number'));

    // Locate the header row within top 15 rows (exact "report" sheet usually has header on row 1)
    let headerRowIndex = 1;
    for (let r = 1; r <= Math.min(15, sheet.rowCount); r++) {
      const row = sheet.getRow(r);
      const cells: string[] = [];
      row.eachCell({ includeEmpty: false }, (cell) => {
        cells.push(normalizeHeaderKey(unwrapCellValue(cell.value)));
      });
      const hasFineNum = cells.some((c) => fineNumCandidates.has(c));
      const hasPlateNum = cells.some((c) => plateNumCandidates.has(c));
      if (hasFineNum && hasPlateNum) {
        headerRowIndex = r;
        break;
      }
    }

    const headerCells = sheet.getRow(headerRowIndex);
    const colHeaderByNumber = new Map<number, string>();
    headerCells.eachCell({ includeEmpty: false }, (cell, colNumber) => {
      const colName = String(unwrapCellValue(cell.value) ?? '').trim();
      if (colName) {
        colHeaderByNumber.set(colNumber, colName);
        headerRow.push(colName);
      }
    });

    for (let r = headerRowIndex + 1; r <= sheet.rowCount; r++) {
      const row = sheet.getRow(r);
      const obj: Record<string, unknown> = {};
      let hasAnyValue = false;
      colHeaderByNumber.forEach((colName, colNumber) => {
        const val = unwrapCellValue(row.getCell(colNumber).value);
        if (val !== '' && val !== null && val !== undefined) {
          hasAnyValue = true;
        }
        obj[colName] = val;
      });
      if (hasAnyValue) {
        rawObjects.push({ rowNumber: r, data: obj });
      }
    }
  }

  const normalizedDetected = new Set(headerRow.map((h) => normalizeHeaderKey(h)));
  const missingColumns = ABU_DHABI_FINE_COLUMNS.filter(
    (col) => !getHeaderLookupCandidates(col).some((candidate) => normalizedDetected.has(candidate))
  );

  const rows = rawObjects.map((item) => mapRawRowToFine(item.data, item.rowNumber));
  const validRows = rows.filter((r) => r.isValid).length;

  return {
    worksheetName,
    detectedColumns: headerRow,
    missingColumns,
    totalRows: rows.length,
    validRows,
    invalidRows: rows.length - validRows,
    rows,
  };
}
