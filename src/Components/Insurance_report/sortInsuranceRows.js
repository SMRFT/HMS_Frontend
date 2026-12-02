export const parseInsuranceSortDate = (d) => {
    if (!d || d === '-') return 0;
    const s = String(d).trim();
    const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (m) return new Date(`${m[3]}-${m[2]}-${m[1]}`).getTime() || 0;
    const t = Date.parse(s);
    return isNaN(t) ? 0 : t;
};

export const compareInsuranceRows = (a, b, sortBy = 'bill_no', sortOrder = 'asc') => {
    const dir = sortOrder === 'desc' ? -1 : 1;
    if (sortBy === 'date') {
        const da = parseInsuranceSortDate(a.bill_date);
        const db = parseInsuranceSortDate(b.bill_date);
        if (da !== db) return (da - db) * dir;
    }
    const ba = String(a.bill_id || a.bill_no || a.sh_bill_number || a.sh_bill_no || a.company_name || '');
    const bb = String(b.bill_id || b.bill_no || b.sh_bill_number || b.sh_bill_no || b.company_name || '');
    return ba.localeCompare(bb, undefined, { numeric: true, sensitivity: 'base' }) * dir;
};
