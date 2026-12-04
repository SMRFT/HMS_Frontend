import React, { useState, useEffect, useMemo } from 'react';
import dayjs from 'dayjs';
import * as XLSX from 'xlsx';
import { 
    Search, Calendar, RefreshCw, FileText, Download, Printer, 
    Eye, Building2, CheckCircle2, Clock, AlertCircle, X, ShieldCheck
} from 'lucide-react';
import apiRequest from '../../Auth/apiRequest';
import { printStoresReport } from '../Stores/printStoresReport';
import { getSelectedStoreDepartment, setSelectedStoreDepartment, useStoresDepartment } from '../Stores/storesDepartmentHelper';
import DepartmentSelectionModal, { DepartmentFilterControl } from '../Stores/DepartmentSelectionModal';
import TablePagination, { usePagination } from '../Stores/TablePagination';
import {
    PageWrapper,
    Container,
    ControlsContainer,
    Input,
    Button,
    TableWrapper,
    Table,
    Th,
    Td,
    Tr,
    ModalOverlay,
    ModalContainer,
    ModalHeader,
    ModalTitle,
    ModalBody,
    CloseButton,
    colors
} from '../GlobalStyles';

const StoresGRNGeneralReport = ({ department: propDepartment = '', departmentName: propDepartmentName = '', isModalView = false, onClose }) => {
    const today = dayjs().format('YYYY-MM-DD');
    const oneMonthAgo = dayjs().subtract(1, 'month').format('YYYY-MM-DD');

    const [grns, setGrns] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [fromDate, setFromDate] = useState(oneMonthAgo);
    const [toDate, setToDate] = useState(today);
    const [filterStatus, setFilterStatus] = useState('VERIFIED');
    const [selectedDepartment, setSelectedDepartment] = useState(propDepartment || getSelectedStoreDepartment() || 'ALL');
    const [departments, setDepartments] = useState([]);
    const [selectedGrnForDetails, setSelectedGrnForDetails] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('ALL');

    const getBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL || '';

    // Department helper synchronization
    useEffect(() => {
        setSelectedDepartment(propDepartment || 'ALL');
    }, [propDepartment]);

    useStoresDepartment((newDept) => {
        setSelectedDepartment(newDept || 'ALL');
    });

    // Fetch department list
    useEffect(() => {
        const fetchDepts = async () => {
            try {
                const res = await apiRequest(`${getBaseUrl.replace(/\/$/, '')}/department-master/`);
                if (res && res.success && Array.isArray(res.data)) {
                    setDepartments(res.data);
                }
            } catch (err) {
                console.error("Error fetching departments:", err);
            }
        };
        fetchDepts();
    }, [getBaseUrl]);

    // Fetch GRNs
    const fetchGRNs = async () => {
        setLoading(true);
        try {
            const params = [];
            if (fromDate) params.push(`from_date=${encodeURIComponent(fromDate)}`);
            if (toDate) params.push(`to_date=${encodeURIComponent(toDate)}`);
            if (selectedDepartment && selectedDepartment !== 'ALL') params.push(`department=${encodeURIComponent(selectedDepartment)}`);
            if (selectedCategory && selectedCategory !== 'ALL') params.push(`category=${encodeURIComponent(selectedCategory)}`);
            const qs = params.length ? `?${params.join('&')}` : '';
            const response = await apiRequest(`${getBaseUrl.replace(/\/$/, '')}/stores-grn/${qs}`, 'GET');
            if (response && response.success && Array.isArray(response.data)) {
                setGrns(response.data);
            } else if (Array.isArray(response)) {
                setGrns(response);
            } else {
                setGrns([]);
            }
        } catch (error) {
            console.error("Error fetching GRNs:", error);
            setGrns([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGRNs();
    }, [selectedDepartment, selectedCategory]);

    // Filter GRNs based on search and status
    const filteredGrns = useMemo(() => {
        return grns.filter((g) => {
            const term = searchTerm.toLowerCase().trim();
            const grnNo = (g.grn_number || '').toLowerCase();
            const vendor = (g.vendor_name || '').toLowerCase();
            const invNo = (g.invoice_no || '').toLowerCase();
            const dept = (g.department || '').toLowerCase();

            const itemsArr = Array.isArray(g.items) ? g.items : [];
            const matchesItem = itemsArr.some(it =>
                String(it?.itemName || it?.name || '').toLowerCase().includes(term) ||
                String(it?.batch || it?.batch_number || '').toLowerCase().includes(term)
            );
            const matchesSearch = !term || grnNo.includes(term) || vendor.includes(term) || invNo.includes(term) || dept.includes(term) || matchesItem;

            const isCancelled = Boolean(g.is_cancelled);
            const isApproved = Boolean(g.is_approved);

            let matchesStatus = true;
            if (filterStatus === 'VERIFIED') matchesStatus = isApproved && !isCancelled;
            else if (filterStatus === 'PENDING') matchesStatus = !isApproved && !isCancelled;
            else if (filterStatus === 'CANCELLED') matchesStatus = isCancelled;

            return matchesSearch && matchesStatus;
        }).sort((a, b) => String(a.vendor_name || a.grn_number || '').localeCompare(String(b.vendor_name || b.grn_number || ''), undefined, { sensitivity: 'base' }));
    }, [grns, searchTerm, filterStatus]);

    // Flatten GRNs into itemized line-by-line rows (matching Drug Purchase GRN General Report)
    const lineItems = useMemo(() => {
        const rows = [];
        let sno = 1;
        const term = searchTerm.toLowerCase().trim();
        filteredGrns.forEach((g) => {
            if (g.is_cancelled) return;
            const grnNo = g.grn_number || '-';
            const invNo = g.invoice_no || '-';
            const invDt = g.invoice_date ? dayjs(g.invoice_date).format('DD/MM/YYYY') : (g.date ? dayjs(g.date).format('DD/MM/YYYY') : '-');
            const vName = g.vendor_name || '-';
            const itemsArr = Array.isArray(g.items) ? g.items : [];
            itemsArr.forEach((it) => {
                if (!it || typeof it !== 'object') return;
                const iname = it.itemName || it.name || it.item_name || '-';
                const bno = it.batch || it.batch_number || '-';
                const exp = it.expiry || it.expiry_date || it.exp_date || '-';
                const qty = Number(it.quantity || it.qty || 0);
                const free = Number(it.free || it.free_qty || 0);
                const rate = Number(it.unitPrice || it.unit_price || it.packingPrice || it.packing_price || it.rate || 0);
                const mrp = Number(it.mrp || it.max_packing_mrp || 0);
                const gross = qty * rate;
                const disc = Number(it.purchase_discount_amt || it.discountedAmt || it.discount || 0);
                const explicitTaxable = Number(it.item_value || it.itemValue || it.taxableAmt || it.taxable_amount || 0);
                const taxable = explicitTaxable > 0 ? explicitTaxable : Math.max(0, gross - disc);
                const cgstAmt = Number(it.cgst_amt || it.cgstAmt || 0);
                const sgstAmt = Number(it.sgst_amt || it.sgstAmt || 0);
                const igstAmt = Number(it.igst_amt || it.igstAmt || it.igst || 0);
                let taxAmt = cgstAmt + sgstAmt + igstAmt;
                const taxRate = Number(it.tax || it.purchase_tax_rate || (Number(it.cgst_percent || 0) + Number(it.sgst_percent || 0) + Number(it.igst_percent || 0)) || 0);
                if (taxAmt === 0 && taxRate > 0) {
                    taxAmt = (taxable * taxRate) / 100.0;
                }
                const lineTotal = Number(it.net_total || it.total_amount || 0) || (taxable + taxAmt);

                if (term && !`${grnNo} ${invNo} ${vName} ${iname} ${bno}`.toLowerCase().includes(term)) {
                    return;
                }

                rows.push({
                    sno: sno++,
                    grn_number: grnNo,
                    invoice_no: invNo,
                    date: invDt,
                    vendor_name: vName,
                    item_name: iname,
                    batch: bno,
                    expiry: exp,
                    quantity: qty,
                    free_qty: free,
                    unit_rate: Number(rate.toFixed(2)),
                    mrp: Number(mrp.toFixed(2)),
                    taxable_amount: Number(taxable.toFixed(2)),
                    tax_amount: Number(taxAmt.toFixed(2)),
                    total_cost: Number(lineTotal.toFixed(2)),
                    grn_ref: g
                });
            });
        });
        return rows;
    }, [filteredGrns, searchTerm]);

    // Calculate Summary Metrics
    const summary = useMemo(() => {
        let totalTaxable = 0;
        let totalTax = 0;
        let totalGrnValue = 0;
        let totalQty = 0;

        lineItems.forEach((r) => {
            totalTaxable += r.taxable_amount;
            totalTax += r.tax_amount;
            totalGrnValue += r.total_cost;
            totalQty += r.quantity + r.free_qty;
        });

        return {
            total_line_items: lineItems.length,
            total_received_qty: totalQty,
            total_taxable_amount: totalTaxable,
            total_tax_amount: totalTax,
            total_grn_value: totalGrnValue
        };
    }, [lineItems]);

    // Pagination
    const pagination = usePagination(lineItems, 25);
    const paginatedRows = useMemo(() => {
        return (lineItems || []).slice(pagination.startIndex, pagination.endIndex);
    }, [lineItems, pagination.startIndex, pagination.endIndex]);

    const handleClearFilters = () => {
        setFromDate(oneMonthAgo);
        setToDate(today);
        setSearchTerm('');
        setFilterStatus('VERIFIED');
        setSelectedDepartment('ALL');
        setSelectedCategory('ALL');
        setSelectedStoreDepartment('');
        setTimeout(fetchGRNs, 50);
    };

    const handlePrint = () => {
        printStoresReport("stores-grn-general-report-table", {
            reportTitle: "Stores GRN General Report",
            department: selectedDepartment !== 'ALL' ? selectedDepartment : 'ALL DEPARTMENTS',
            fromDate,
            toDate,
            summary: {
                "TOTAL LINE ITEMS": summary.total_line_items,
                "TOTAL RECEIVED QTY": summary.total_received_qty,
                "TOTAL TAXABLE AMOUNT": `₹${summary.total_taxable_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
                "TOTAL TAX AMOUNT": `₹${summary.total_tax_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
                "TOTAL GRN VALUE": `₹${summary.total_grn_value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
            }
        });
    };

    const handleExportExcel = () => {
        if (!lineItems.length) return;

        const excelData = lineItems.map((r) => ({
            "S/No": r.sno,
            "GRN No": r.grn_number,
            "Invoice No": r.invoice_no,
            "Date": r.date,
            "Supplier (Vendor)": r.vendor_name,
            "Item Name": r.item_name,
            "Batch": r.batch,
            "Expiry": r.expiry,
            "Billed Qty": r.quantity,
            "Free": r.free_qty,
            "Unit Rate (₹)": r.unit_rate,
            "MRP (₹)": r.mrp,
            "Taxable Amt (₹)": r.taxable_amount,
            "Tax Amt (₹)": r.tax_amount,
            "Line Total (₹)": r.total_cost
        }));

        const ws = XLSX.utils.json_to_sheet(excelData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Stores GRN General Report");
        XLSX.writeFile(wb, `Stores_GRN_General_Report_${dayjs().format('YYYY-MM-DD')}.xlsx`);
    };

    return (
        <PageWrapper style={{ background: '#f8fafc', minHeight: '100vh', padding: '24px' }}>
            <Container style={{ maxWidth: '1440px', margin: '0 auto' }}>
                {/* Header Section */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FileText size={24} color="#059669" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '1.4rem', fontWeight: '800', color: colors.textMain, margin: 0 }}>
                                Stores GRN General Report
                            </h1>
                            <p style={{ fontSize: '0.82rem', color: colors.textMuted, margin: '2px 0 0' }}>
                                Comprehensive Goods Received Note ledger, invoice verification, and supplier purchase audit.
                            </p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <Button 
                            onClick={handleExportExcel}
                            style={{ background: '#ffffff', color: '#059669', border: '1px solid #10b981', display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', fontWeight: '600' }}
                        >
                            <Download size={16} /> Export Excel
                        </Button>
                        <Button 
                            onClick={handlePrint}
                            style={{ background: '#059669', color: '#ffffff', border: 'none', display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', fontWeight: '600' }}
                        >
                            <Printer size={16} /> Print Report
                        </Button>
                    </div>
                </div>

                {/* Filter Controls Bar */}
                <ControlsContainer style={{ background: '#ffffff', padding: '16px 20px', borderRadius: '12px', border: `1px solid ${colors.border}`, marginBottom: '20px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap', width: '100%' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '700', color: colors.textMuted }}>FROM DATE</label>
                            <Input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                style={{ width: '150px', padding: '7px 10px', borderRadius: '6px', border: `1px solid ${colors.border}` }}
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '700', color: colors.textMuted }}>TO DATE</label>
                            <Input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                style={{ width: '150px', padding: '7px 10px', borderRadius: '6px', border: `1px solid ${colors.border}` }}
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '700', color: colors.textMuted }}>STORE DEPARTMENT</label>
                            <DepartmentFilterControl
                                departments={departments}
                                onDepartmentChange={(dept) => setSelectedDepartment(dept || 'ALL')}
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '700', color: colors.textMuted }}>PURCHASE CATEGORY</label>
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                style={{
                                    padding: '8px 12px',
                                    borderRadius: '6px',
                                    border: `1.5px solid ${selectedCategory === 'ALL' ? colors.border : colors.primary}`,
                                    fontSize: '0.85rem',
                                    fontWeight: '700',
                                    color: selectedCategory === 'ALL' ? colors.textMuted : colors.primary,
                                    background: '#ffffff',
                                    minWidth: '140px',
                                    cursor: 'pointer'
                                }}
                                title="Filter by Purchase Category (Cash / Credit)"
                            >
                                <option value="ALL">All Categories</option>
                                <option value="CASH">CASH</option>
                                <option value="CREDIT">CREDIT</option>
                            </select>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '700', color: colors.textMuted }}>GRN STATUS</label>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                style={{ padding: '8px 12px', borderRadius: '6px', border: `1px solid ${colors.border}`, fontSize: '0.85rem', background: '#ffffff', minWidth: '140px' }}
                            >
                                <option value="ALL">All Statuses</option>
                                <option value="VERIFIED">Verified / Approved</option>
                                <option value="PENDING">Pending Verification</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>
                        </div>

                        <div style={{ flex: '1', minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '700', color: colors.textMuted }}>SEARCH GRN / VENDOR / INVOICE</label>
                            <Input
                                type="text"
                                placeholder="Search GRN No, Vendor Name, Invoice No..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ padding: '7px 12px', borderRadius: '6px', border: `1px solid ${colors.border}` }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '8px' }}>
                            <Button 
                                onClick={fetchGRNs}
                                style={{ background: '#059669', color: '#ffffff', padding: '8px 16px', borderRadius: '6px', border: 'none', fontWeight: '600' }}
                            >
                                <Search size={15} /> Filter
                            </Button>
                            <Button 
                                onClick={handleClearFilters}
                                style={{ background: '#e2e8f0', color: colors.textMain, padding: '8px 12px', borderRadius: '6px', border: 'none' }}
                                title="Reset Filters"
                            >
                                <RefreshCw size={15} />
                            </Button>
                        </div>
                    </div>
                </ControlsContainer>

                {/* Key Metrics Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '20px' }}>
                    <div style={{ background: '#ffffff', padding: '14px 18px', borderRadius: '12px', border: `1px solid ${colors.border}` }}>
                        <div style={{ color: colors.textMuted, fontSize: '0.75rem', fontWeight: '700' }}>TOTAL LINE ITEMS</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#7c3aed', marginTop: '2px' }}>
                            {summary.total_line_items}
                        </div>
                    </div>
                    <div style={{ background: '#ffffff', padding: '14px 18px', borderRadius: '12px', border: `1px solid ${colors.border}` }}>
                        <div style={{ color: colors.textMuted, fontSize: '0.75rem', fontWeight: '700' }}>TOTAL RECEIVED QTY</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0284c7', marginTop: '2px' }}>
                            {summary.total_received_qty}
                        </div>
                    </div>
                    <div style={{ background: '#ffffff', padding: '14px 18px', borderRadius: '12px', border: `1px solid ${colors.border}` }}>
                        <div style={{ color: colors.textMuted, fontSize: '0.75rem', fontWeight: '700' }}>TOTAL TAXABLE AMOUNT</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#d97706', marginTop: '2px' }}>
                            ₹{summary.total_taxable_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                    </div>
                    <div style={{ background: '#ffffff', padding: '14px 18px', borderRadius: '12px', border: `1px solid ${colors.border}` }}>
                        <div style={{ color: colors.textMuted, fontSize: '0.75rem', fontWeight: '700' }}>TOTAL TAX AMOUNT (GST)</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#059669', marginTop: '2px' }}>
                            ₹{summary.total_tax_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                    </div>
                    <div style={{ background: '#ffffff', padding: '14px 18px', borderRadius: '12px', border: `1px solid ${colors.border}` }}>
                        <div style={{ color: colors.textMuted, fontSize: '0.75rem', fontWeight: '700' }}>TOTAL GRN VALUE</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '800', color: colors.primary, marginTop: '2px' }}>
                            ₹{summary.total_grn_value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                    </div>
                </div>

                {/* Main Table (Dynamic Horizontal Scroll matching Drug Purchase GRN General Report) */}
                <div id="stores-grn-general-report-table">
                    <TableWrapper style={{ background: '#ffffff', borderRadius: '12px', border: `1px solid ${colors.border}`, overflowX: 'auto' }}>
                        <Table style={{ minWidth: 'max-content' }}>
                            <thead>
                                <Tr style={{ background: '#f8fafc' }}>
                                    <Th style={{ width: '55px', whiteSpace: 'nowrap' }}>S/No</Th>
                                    <Th style={{ minWidth: '125px', whiteSpace: 'nowrap' }}>GRN No</Th>
                                    <Th style={{ minWidth: '110px', whiteSpace: 'nowrap' }}>Invoice No</Th>
                                    <Th style={{ minWidth: '100px', whiteSpace: 'nowrap' }}>Date</Th>
                                    <Th style={{ minWidth: '200px', whiteSpace: 'nowrap' }}>Supplier (Vendor)</Th>
                                    <Th style={{ minWidth: '220px', whiteSpace: 'nowrap' }}>Item Name</Th>
                                    <Th style={{ minWidth: '100px', whiteSpace: 'nowrap' }}>Batch</Th>
                                    <Th style={{ minWidth: '95px', whiteSpace: 'nowrap' }}>Expiry</Th>
                                    <Th style={{ minWidth: '85px', textAlign: 'right', whiteSpace: 'nowrap' }}>Billed Qty</Th>
                                    <Th style={{ minWidth: '65px', textAlign: 'right', whiteSpace: 'nowrap' }}>Free</Th>
                                    <Th style={{ minWidth: '95px', textAlign: 'right', whiteSpace: 'nowrap' }}>Unit Rate</Th>
                                    <Th style={{ minWidth: '90px', textAlign: 'right', whiteSpace: 'nowrap' }}>MRP</Th>
                                    <Th style={{ minWidth: '115px', textAlign: 'right', whiteSpace: 'nowrap' }}>Taxable Amt</Th>
                                    <Th style={{ minWidth: '95px', textAlign: 'right', whiteSpace: 'nowrap' }}>Tax Amt</Th>
                                    <Th style={{ minWidth: '115px', textAlign: 'right', whiteSpace: 'nowrap' }}>Line Total</Th>
                                </Tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <Tr><Td colSpan="15" style={{ textAlign: 'center', padding: '40px', color: colors.textMuted }}>Loading GRN line items...</Td></Tr>
                                ) : paginatedRows.length === 0 ? (
                                    <Tr><Td colSpan="15" style={{ textAlign: 'center', padding: '40px', color: colors.textMuted }}>No Goods Received Notes found for this period.</Td></Tr>
                                ) : (
                                    paginatedRows.map((r, idx) => (
                                        <Tr key={`${r.grn_number}-${r.sno}-${idx}`}>
                                            <Td>{r.sno}</Td>
                                            <Td style={{ fontWeight: '700', color: colors.primary, whiteSpace: 'nowrap' }}>{r.grn_number}</Td>
                                            <Td style={{ whiteSpace: 'nowrap' }}>{r.invoice_no}</Td>
                                            <Td style={{ whiteSpace: 'nowrap' }}>{r.date}</Td>
                                            <Td style={{ fontWeight: '600', color: colors.textMain }}>{r.vendor_name}</Td>
                                            <Td style={{ fontWeight: '600', color: colors.textMain }}>{r.item_name}</Td>
                                            <Td style={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{r.batch}</Td>
                                            <Td style={{ whiteSpace: 'nowrap' }}>{r.expiry}</Td>
                                            <Td style={{ textAlign: 'right' }}>{r.quantity}</Td>
                                            <Td style={{ textAlign: 'right' }}>{r.free_qty}</Td>
                                            <Td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>₹{r.unit_rate.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Td>
                                            <Td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>₹{r.mrp.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Td>
                                            <Td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>₹{r.taxable_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Td>
                                            <Td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>₹{r.tax_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Td>
                                            <Td style={{ textAlign: 'right', fontWeight: '700', color: colors.textMain, whiteSpace: 'nowrap' }}>₹{r.total_cost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Td>
                                        </Tr>
                                    ))
                                )}
                            </tbody>
                        </Table>
                    </TableWrapper>
                </div>

                {/* Pagination */}
                <div style={{ marginTop: '16px' }}>
                    <TablePagination {...pagination} />
                </div>

                {/* Read-Only GRN Details Modal */}
                {selectedGrnForDetails && (
                    <ModalOverlay style={{ zIndex: 1100, padding: '20px' }}>
                        <ModalContainer style={{ maxWidth: '950px', width: '95vw', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
                            <ModalHeader style={{ background: '#f8fafc', padding: '16px 24px', borderBottom: `1px solid ${colors.border}` }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <FileText size={22} color="#059669" />
                                    <div>
                                        <ModalTitle style={{ fontSize: '1.15rem', color: colors.textMain }}>
                                            GRN Details: {selectedGrnForDetails.grn_number}
                                        </ModalTitle>
                                        <div style={{ fontSize: '0.8rem', color: colors.textMuted }}>
                                            Vendor: {selectedGrnForDetails.vendor_name} | Invoice No: {selectedGrnForDetails.invoice_no || '-'} ({selectedGrnForDetails.invoice_date ? dayjs(selectedGrnForDetails.invoice_date).format('DD/MM/YYYY') : '-'})
                                        </div>
                                    </div>
                                </div>
                                <CloseButton onClick={() => setSelectedGrnForDetails(null)}>
                                    <X size={20} />
                                </CloseButton>
                            </ModalHeader>

                            <ModalBody style={{ padding: '20px', overflowY: 'auto' }}>
                                {/* Header Details Summary */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', border: `1px solid ${colors.border}` }}>
                                    <div>
                                        <div style={{ fontSize: '0.72rem', color: colors.textMuted, fontWeight: '700' }}>DEPARTMENT</div>
                                        <div style={{ fontSize: '0.88rem', fontWeight: '600' }}>{selectedGrnForDetails.department || '-'}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.72rem', color: colors.textMuted, fontWeight: '700' }}>DATE</div>
                                        <div style={{ fontSize: '0.88rem', fontWeight: '600' }}>{selectedGrnForDetails.date ? dayjs(selectedGrnForDetails.date).format('DD/MM/YYYY') : '-'}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.72rem', color: colors.textMuted, fontWeight: '700' }}>PAYMENT MODE</div>
                                        <div style={{ fontSize: '0.88rem', fontWeight: '600' }}>{selectedGrnForDetails.payment_mode || 'CREDIT'}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.72rem', color: colors.textMuted, fontWeight: '700' }}>STATUS</div>
                                        <div style={{ fontSize: '0.88rem', fontWeight: '600', color: selectedGrnForDetails.is_cancelled ? '#b91c1c' : (selectedGrnForDetails.is_approved ? '#15803d' : '#b45309') }}>
                                            {selectedGrnForDetails.is_cancelled ? 'Cancelled' : (selectedGrnForDetails.is_approved ? 'Verified' : 'Pending')}
                                        </div>
                                    </div>
                                </div>

                                {/* Items Breakdown Table */}
                                <div style={{ fontWeight: '700', fontSize: '0.85rem', color: colors.textMain, marginBottom: '8px' }}>
                                    RECEIVED LINE ITEMS ({selectedGrnForDetails.items?.length || 0})
                                </div>
                                <TableWrapper style={{ border: `1px solid ${colors.border}`, borderRadius: '8px', overflow: 'hidden' }}>
                                    <Table>
                                        <thead>
                                            <Tr style={{ background: '#f1f5f9' }}>
                                                <Th style={{ width: '40px' }}>#</Th>
                                                <Th>ITEM NAME</Th>
                                                <Th>HSN</Th>
                                                <Th>BATCH</Th>
                                                <Th>EXPIRY</Th>
                                                <Th style={{ textAlign: 'right' }}>QTY</Th>
                                                <Th style={{ textAlign: 'right' }}>RATE (₹)</Th>
                                                <Th style={{ textAlign: 'right' }}>TAX %</Th>
                                                <Th style={{ textAlign: 'right' }}>TOTAL (₹)</Th>
                                            </Tr>
                                        </thead>
                                        <tbody>
                                            {(!selectedGrnForDetails.items || selectedGrnForDetails.items.length === 0) ? (
                                                <Tr><Td colSpan="9" style={{ textAlign: 'center', padding: '24px', color: colors.textMuted }}>No items found in this GRN.</Td></Tr>
                                            ) : (
                                                selectedGrnForDetails.items.map((it, idx) => (
                                                    <Tr key={idx}>
                                                        <Td>{idx + 1}</Td>
                                                        <Td style={{ fontWeight: '600' }}>{it.item_name || it.name || '-'}</Td>
                                                        <Td>{it.hsn || '-'}</Td>
                                                        <Td>{it.batch_no || '-'}</Td>
                                                        <Td>{it.expiry_date ? dayjs(it.expiry_date).format('MM/YYYY') : '-'}</Td>
                                                        <Td style={{ textAlign: 'right', fontWeight: '600' }}>{it.quantity || it.qty || 0}</Td>
                                                        <Td style={{ textAlign: 'right' }}>{Number(it.rate || it.unit_rate || 0).toFixed(2)}</Td>
                                                        <Td style={{ textAlign: 'right' }}>{it.tax_percent || it.tax || 0}%</Td>
                                                        <Td style={{ textAlign: 'right', fontWeight: '700' }}>
                                                            {Number(it.net_total || it.total_amount || (it.quantity * it.rate) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                                        </Td>
                                                    </Tr>
                                                ))
                                            )}
                                        </tbody>
                                    </Table>
                                </TableWrapper>

                                {/* Totals Summary */}
                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                                    <div style={{ width: '280px', background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: `1px solid ${colors.border}` }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                                            <span style={{ color: colors.textMuted }}>Tax Amount:</span>
                                            <span style={{ fontWeight: '600' }}>₹{Number(selectedGrnForDetails.tax_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                                            <span style={{ color: colors.textMuted }}>Round Off:</span>
                                            <span style={{ fontWeight: '600' }}>₹{Number(selectedGrnForDetails.round_amount || 0) > 0 ? `+${Number(selectedGrnForDetails.round_amount).toFixed(2)}` : Number(selectedGrnForDetails.round_amount || 0).toFixed(2)}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', fontWeight: '800', borderTop: `1px solid ${colors.border}`, paddingTop: '6px', color: colors.primary }}>
                                            <span>Net Total Amount:</span>
                                            <span>₹{Number(selectedGrnForDetails.net_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    </div>
                                </div>
                            </ModalBody>
                        </ModalContainer>
                    </ModalOverlay>
                )}
            </Container>
        </PageWrapper>
    );
};

export default StoresGRNGeneralReport;

