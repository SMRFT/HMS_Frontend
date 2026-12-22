import * as XLSX from 'xlsx';
import dayjs from 'dayjs';
import { sortDateGrnItems, sortDateReturnItems } from './printStoresReport';
import { getSelectedStoreDepartment } from './storesDepartmentHelper';

const formatDateDMY = (dateStr) => {
    if (!dateStr) return '-';
    if (typeof dateStr === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(dateStr.trim())) {
        return dateStr.trim();
    }
    const parsed = dayjs(dateStr);
    return parsed.isValid() ? parsed.format('DD/MM/YYYY') : String(dateStr);
};

const toNum = (val) => {
    const n = Number(val);
    return Number.isFinite(n) ? n : 0;
};

const fmtNumStr = (val) =>
    toNum(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Build a worksheet matching the exact layout of
 * "Stores Reports Dashboard - Shanmuga Hospital.pdf"
 * (centered header, column headers, department banner, GRN DATE groups,
 * Pending markers, R-n return rows, daily subtotals, and grand summary).
 */
export const buildDateWiseGrnPrintSheet = (reportData, options = {}) => {
    const hospitalName =
        options.hospitalName ||
        (typeof localStorage !== 'undefined' && localStorage.getItem('hospital_name')) ||
        'SHANMUGA HOSPITAL LIMITED';
    const fromDateStr = formatDateDMY(options.fromDate || dayjs().startOf('month').format('YYYY-MM-DD'));
    const toDateStr = formatDateDMY(options.toDate || dayjs().format('YYYY-MM-DD'));
    const departmentName = String(
        options.department || getSelectedStoreDepartment() || 'ALL DEPARTMENTS'
    ).toUpperCase();
    const reportTitle =
        options.reportTitle || `Date Wise Purchase / GRN Report From ${fromDateStr} to ${toDateStr}`;

    const rawDates = Array.isArray(reportData) ? reportData : [];
    const dates = [...rawDates].sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf());

    const rows = [];
    const merges = [];
    const numCells = []; // { r, c, fmt }

    // Row 0: Hospital Name
    rows.push([hospitalName, '', '', '', '', '']);
    merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } });

    // Row 1: Report Title & Date Range
    rows.push([reportTitle, '', '', '', '', '']);
    merges.push({ s: { r: 1, c: 0 }, e: { r: 1, c: 5 } });

    // Row 2: Spacer
    rows.push(['', '', '', '', '', '']);

    // Row 3: Column Headers (exact match to reference PDF)
    rows.push(['Sl No.', 'Purchase / GRN No', 'Invoice / DBN No', 'Invoice Date', 'Supplier / Vendor', 'Amount']);

    // Row 4: Department / Scope Banner
    rows.push([departmentName, '', '', '', '', '']);
    merges.push({ s: { r: 4, c: 0 }, e: { r: 4, c: 5 } });

    let calcGrandGrn = 0;
    let calcGrandRet = 0;

    dates.forEach((d) => {
        const grns = sortDateGrnItems(d.grns, {
            sortByGrnNo: Boolean(options.sortByGrnNo),
            sortByVendor: options.sortByVendor !== false,
        });
        const returns = sortDateReturnItems(d.returns, {
            sortByGrnNo: Boolean(options.sortByGrnNo),
            sortByVendor: options.sortByVendor !== false,
        });

        const dayStr = d.day_of_week ? ` (${d.day_of_week})` : '';
        const grnCount = d.total_grns != null ? d.total_grns : grns.length;
        const dateHeader = `GRN DATE: ${formatDateDMY(d.date)}${dayStr} - ${grnCount} GRN(S)`.toUpperCase();

        // Date Group Sub-header
        const grpRowIdx = rows.length;
        rows.push([dateHeader, '', '', '', '', '']);
        merges.push({ s: { r: grpRowIdx, c: 0 }, e: { r: grpRowIdx, c: 5 } });

        // GRN Rows
        grns.forEach((g, gIdx) => {
            const purchaseNo = g.grn_number || g.purchase_number || '-';
            const grnLabel = g.is_approved ? purchaseNo : `${purchaseNo} [Pending]`;
            const invoiceNo = g.invoice_no || '-';
            const invoiceDate = g.invoice_date ? formatDateDMY(g.invoice_date) : '-';
            const supplierName = g.vendor_name || g.vendor_id || '-';
            const amt = toNum(g.total_amount);
            const rIdx = rows.length;
            rows.push([gIdx + 1, grnLabel, invoiceNo, invoiceDate, supplierName, amt]);
            numCells.push({ r: rIdx, c: 5 });
        });

        // Purchase Return (DBN) Rows
        returns.forEach((ret, retIdx) => {
            const returnNo = ret.debit_note_no || ret.return_id || '-';
            const refGrn = ret.grn_number ? `DBN (Against ${ret.grn_number})` : ret.reason || 'Purchase Return';
            const invoiceDate = ret.invoice_date ? formatDateDMY(ret.invoice_date) : '-';
            const supplierName = ret.vendor_name || ret.vendor_id || '-';
            const retAmt = -Math.abs(toNum(ret.total_amount));
            const rIdx = rows.length;
            rows.push([`R-${retIdx + 1}`, returnNo, refGrn, invoiceDate, supplierName, retAmt]);
            numCells.push({ r: rIdx, c: 5 });
        });

        // Daily Subtotal Row
        const dateGrnTotal = toNum(d.total_amount);
        const dateRetTotal = toNum(d.return_amount);
        const dateNetTotal = d.net_amount != null ? toNum(d.net_amount) : dateGrnTotal - dateRetTotal;
        calcGrandGrn += dateGrnTotal;
        calcGrandRet += dateRetTotal;

        const subtotalLabel =
            dateRetTotal > 0
                ? `Total for ${formatDateDMY(d.date)} (GRN: ${fmtNumStr(dateGrnTotal)} - Ret: ${fmtNumStr(dateRetTotal)}) :`
                : `Total for ${formatDateDMY(d.date)} :`;

        const subRowIdx = rows.length;
        rows.push([subtotalLabel, '', '', '', '', dateNetTotal]);
        merges.push({ s: { r: subRowIdx, c: 0 }, e: { r: subRowIdx, c: 4 } });
        numCells.push({ r: subRowIdx, c: 5 });
    });

    // Grand Summary Rows
    const grandGrn =
        options.summary && typeof options.summary.grand_total_amount === 'number'
            ? options.summary.grand_total_amount
            : calcGrandGrn;
    const grandRet =
        options.summary && typeof options.summary.grand_return_amount === 'number'
            ? options.summary.grand_return_amount
            : calcGrandRet;
    const grandNet =
        options.summary && typeof options.summary.grand_net_amount === 'number'
            ? options.summary.grand_net_amount
            : grandGrn - grandRet;

    if (grandRet > 0) {
        const gRow1 = rows.length;
        rows.push(['Total GRN Value:', '', '', '', '', grandGrn]);
        merges.push({ s: { r: gRow1, c: 0 }, e: { r: gRow1, c: 4 } });
        numCells.push({ r: gRow1, c: 5 });

        const gRow2 = rows.length;
        rows.push(['Total Purchase Returns (Debit):', '', '', '', '', -Math.abs(grandRet)]);
        merges.push({ s: { r: gRow2, c: 0 }, e: { r: gRow2, c: 4 } });
        numCells.push({ r: gRow2, c: 5 });
    }

    const netRowIdx = rows.length;
    rows.push(['Net Amount', '', '', '', '', grandNet]);
    merges.push({ s: { r: netRowIdx, c: 0 }, e: { r: netRowIdx, c: 4 } });
    numCells.push({ r: netRowIdx, c: 5 });

    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!merges'] = merges;
    ws['!cols'] = [
        { wch: 8 },  // Sl No.
        { wch: 28 }, // Purchase / GRN No
        { wch: 26 }, // Invoice / DBN No
        { wch: 14 }, // Invoice Date
        { wch: 36 }, // Supplier / Vendor
        { wch: 16 }, // Amount
    ];

    // Apply standard currency number format to Amount column
    numCells.forEach(({ r, c }) => {
        const addr = XLSX.utils.encode_cell({ r, c });
        if (ws[addr] && typeof ws[addr].v === 'number') {
            ws[addr].z = '#,##0.00';
        }
    });

    // Print page setup (A4 portrait, fit to 1 page wide)
    ws['!pageSetup'] = {
        paperSize: 9, // A4
        orientation: 'portrait',
        fitToWidth: 1,
        fitToHeight: 0,
    };

    return ws;
};

/**
 * Export Date-Based GRN Report Excel with Sheet 1 matching the PDF print format.
 * Optionally appends raw detail sheets ("Date Summary", "GRN Invoices", "Purchase Returns").
 */
export const exportDateWiseGrnExcel = (reportData, options = {}) => {
    if (!Array.isArray(reportData) || reportData.length === 0) return;

    const wb = XLSX.utils.book_new();
    const wsPrint = buildDateWiseGrnPrintSheet(reportData, options);
    XLSX.utils.book_append_sheet(wb, wsPrint, 'Date Wise GRN');

    if (Array.isArray(options.extraSheets)) {
        options.extraSheets.forEach(({ name, rows }) => {
            if (Array.isArray(rows) && rows.length > 0) {
                const wsExtra = XLSX.utils.json_to_sheet(rows);
                XLSX.utils.book_append_sheet(wb, wsExtra, String(name).slice(0, 31));
            }
        });
    }

    const fileName =
        options.fileName || `Date_Wise_GRN_Report_${dayjs().format('YYYYMMDD')}.xlsx`;
    XLSX.writeFile(wb, fileName);
};

/**
 * Export Stores / Drug GRN General Report Excel in the same print-like
 * Shanmuga Hospital header + bordered ledger + grand total layout.
 */
export const exportGrnGeneralExcel = (lineItems, options = {}) => {
    if (!Array.isArray(lineItems) || lineItems.length === 0) return;

    const hospitalName =
        options.hospitalName ||
        (typeof localStorage !== 'undefined' && localStorage.getItem('hospital_name')) ||
        'SHANMUGA HOSPITAL LIMITED';
    const fromDateStr = formatDateDMY(options.fromDate || dayjs().startOf('month').format('YYYY-MM-DD'));
    const toDateStr = formatDateDMY(options.toDate || dayjs().format('YYYY-MM-DD'));
    const departmentName = String(
        options.department || getSelectedStoreDepartment() || 'ALL DEPARTMENTS'
    ).toUpperCase();
    const baseTitle = options.reportTitle || 'Stores GRN General Report';
    const subtitle = `${baseTitle} From ${fromDateStr} to ${toDateStr}`;

    const headers = [
        'Sl No.',
        'GRN No',
        'Invoice No',
        'Date',
        'Supplier / Vendor',
        'Item Name',
        'Batch',
        'Expiry',
        'Billed Qty',
        'Free',
        'Unit Rate',
        'MRP',
        'Taxable Amt',
        'Tax Amt',
        'Line Total',
    ];
    const lastCol = headers.length - 1;

    const rows = [];
    const merges = [];
    const numCells = [];

    // Row 0: Hospital Name
    rows.push([hospitalName]);
    merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: lastCol } });

    // Row 1: Report Title & Date Range
    rows.push([subtitle]);
    merges.push({ s: { r: 1, c: 0 }, e: { r: 1, c: lastCol } });

    // Row 2: Spacer
    rows.push([]);

    // Row 3: Column Headers
    rows.push(headers);

    // Row 4: Department / Scope Banner
    rows.push([departmentName]);
    merges.push({ s: { r: 4, c: 0 }, e: { r: 4, c: lastCol } });

    let totQty = 0;
    let totFree = 0;
    let totTaxable = 0;
    let totTax = 0;
    let totCost = 0;

    lineItems.forEach((r, idx) => {
        const qty = toNum(r.quantity);
        const free = toNum(r.free_qty);
        const rate = toNum(r.unit_rate);
        const mrp = toNum(r.mrp);
        const taxable = toNum(r.taxable_amount);
        const tax = toNum(r.tax_amount);
        const total = toNum(r.total_cost);

        totQty += qty;
        totFree += free;
        totTaxable += taxable;
        totTax += tax;
        totCost += total;

        const rIdx = rows.length;
        rows.push([
            r.sno != null ? r.sno : idx + 1,
            r.grn_number || '-',
            r.invoice_no || '-',
            formatDateDMY(r.date),
            r.vendor_name || '-',
            r.item_name || '-',
            r.batch || '-',
            r.expiry || '-',
            qty,
            free,
            rate,
            mrp,
            taxable,
            tax,
            total,
        ]);
        [10, 11, 12, 13, 14].forEach((c) => numCells.push({ r: rIdx, c }));
    });

    // Grand Total Row
    const totRowIdx = rows.length;
    rows.push([
        'Grand Total :',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        totQty,
        totFree,
        '',
        '',
        totTaxable,
        totTax,
        totCost,
    ]);
    merges.push({ s: { r: totRowIdx, c: 0 }, e: { r: totRowIdx, c: 7 } });
    [12, 13, 14].forEach((c) => numCells.push({ r: totRowIdx, c }));

    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!merges'] = merges;
    ws['!cols'] = [
        { wch: 7 },  // Sl No.
        { wch: 18 }, // GRN No
        { wch: 16 }, // Invoice No
        { wch: 12 }, // Date
        { wch: 28 }, // Supplier / Vendor
        { wch: 28 }, // Item Name
        { wch: 12 }, // Batch
        { wch: 11 }, // Expiry
        { wch: 10 }, // Billed Qty
        { wch: 8 },  // Free
        { wch: 12 }, // Unit Rate
        { wch: 12 }, // MRP
        { wch: 14 }, // Taxable Amt
        { wch: 12 }, // Tax Amt
        { wch: 14 }, // Line Total
    ];

    numCells.forEach(({ r, c }) => {
        const addr = XLSX.utils.encode_cell({ r, c });
        if (ws[addr] && typeof ws[addr].v === 'number') {
            ws[addr].z = '#,##0.00';
        }
    });

    ws['!pageSetup'] = {
        paperSize: 9, // A4
        orientation: 'landscape',
        fitToWidth: 1,
        fitToHeight: 0,
    };

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'GRN General Report');

    const fileName =
        options.fileName || `GRN_General_Report_${dayjs().format('YYYY-MM-DD')}.xlsx`;
    XLSX.writeFile(wb, fileName);
};
