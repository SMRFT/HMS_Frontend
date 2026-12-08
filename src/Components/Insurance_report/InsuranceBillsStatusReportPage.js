import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { DatePicker, Spin, message } from 'antd';
import dayjs from 'dayjs';
import styled from 'styled-components';
import {
    ArrowLeft,
    Printer,
    Download,
    Search,
    RefreshCw
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import * as XLSX from 'xlsx';
import apiRequest from '../../Auth/apiRequest';
import { PageWrapper } from '../GlobalStyles';
import { printInsuranceReport } from './printInsuranceReport';
import { compareInsuranceRows } from './sortInsuranceRows';

const Container = styled(PageWrapper)`
  min-height: 100vh;
  padding: 24px;
  background: #f8fafc;

  @media print {
    padding: 0;
    background: #ffffff;
    min-height: auto;
  }
`;

const ControlBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  background: #ffffff;
  padding: 16px 20px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);

  @media print {
    display: none !important;
  }

  .left-side {
    display: flex;
    align-items: center;
    gap: 14px;

    .back-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      border-radius: 8px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: #f1f5f9;
        border-color: #94a3b8;
      }
    }

    .title-box {
      h2 {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 700;
        color: #0f172a;
      }
      p {
        margin: 2px 0 0 0;
        font-size: 0.82rem;
        color: #64748b;
      }
    }
  }

  .filters-side {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;

    select {
      height: 36px;
      border-radius: 8px;
      border: 1px solid #cbd5e1;
      padding: 0 12px;
      font-size: 0.85rem;
      background: #ffffff;
      color: #334155;
      outline: none;
    }

    button {
      display: flex;
      align-items: center;
      gap: 6px;
      height: 36px;
      padding: 0 14px;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      border: 1px solid transparent;

      &.btn-query {
        background: #134e4a;
        color: #ffffff;
        &:hover { background: #0f3f3c; }
      }

      &.btn-excel {
        background: #ecfdf5;
        border-color: #a7f3d0;
        color: #065f46;
        &:hover { background: #d1fae5; }
      }

      &.btn-print {
        background: #0284c7;
        color: #ffffff;
        &:hover { background: #0369a1; }
      }
    }
  }
`;

const PrintableSheet = styled.div`
  background: #ffffff;
  padding: 20px 24px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  width: 100%;
  overflow-x: auto;
  color: #000000;
  font-family: Arial, sans-serif;
  font-size: 10px;

  @media print {
    border: none;
    box-shadow: none;
    padding: 0;
    width: 100%;
    font-size: 8.5px;
  }

  .header-block {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 8px;

    .left-info {
      .hosp-name {
        font-size: 12px;
        font-weight: bold;
        letter-spacing: 0.5px;
      }
      .hosp-addr {
        font-size: 9.5px;
      }
      .rep-title {
        font-size: 10px;
        font-weight: normal;
        margin-top: 2px;
      }
    }

    .page-indicator {
      font-size: 10px;
    }
  }

  .report-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 6px;

    th, td {
      border: 1px solid #cbd5e1;
      padding: 8px 10px;
      font-size: 13px;
      white-space: nowrap;
    }

    th {
      background: #f1f5f9;
      font-weight: bold;
      text-align: left;
      color: #0f172a;
      font-size: 12.5px;
    }

    .num-col {
      text-align: right;
    }

    .company-row {
      background: #f8fafc;
      font-weight: bold;
      td {
        border-left: 1px solid #cbd5e1;
        border-right: 1px solid #cbd5e1;
        padding: 8px 10px;
        font-size: 13.5px;
      }
    }

    .grand-total-row {
      background: #f1f5f9;
      font-weight: bold;
      td {
        border-top: 2px solid #000000;
        border-bottom: 2px solid #000000;
        padding: 8px 10px;
        font-size: 13.5px;
      }
    }
  }

  .end-footer {
    text-align: center;
    margin-top: 10px;
    font-size: 12px;
  }
`;

const PaginationBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 14px;
  padding: 12px 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 13px;
  color: #334155;
  font-weight: 600;

  .pg-controls {
    display: flex;
    align-items: center;
    gap: 8px;

    select {
      padding: 5px 8px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-size: 13px;
      background: #fff;
    }

    button {
      padding: 6px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      background: #ffffff;
      color: #0f172a;
      font-weight: 600;
      font-size: 13px;
      cursor: pointer;
      &:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      &:hover:not(:disabled) {
        background: #f1f5f9;
      }
    }
  }

  @media print {
    display: none !important;
  }
`;

const InsuranceBillsStatusReportPage = ({ embedded = false, startDate, endDate, companyName }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const queryParams = new URLSearchParams(location.search);
    const initialFrom = startDate || queryParams.get('from_date') || dayjs().subtract(14, 'days').format('YYYY-MM-DD');
    const initialTo = endDate || queryParams.get('to_date') || dayjs().format('YYYY-MM-DD');
    const initialCompany = companyName || queryParams.get('company_name') || 'ALL';

    const [dateRange, setDateRange] = useState([dayjs(initialFrom), dayjs(initialTo)]);
    const [selectedCompany, setSelectedCompany] = useState(initialCompany);
    const [searchText, setSearchText] = useState('');
    const [companiesList, setCompaniesList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [payload, setPayload] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(50);
    const [sortBy, setSortBy] = useState('bill_no');
    const [sortOrder, setSortOrder] = useState('asc');
    const [withBillPrefix, setWithBillPrefix] = useState(true);

    const formatBillId = (billId) => {
        const raw = String(billId || '').trim();
        if (!raw || withBillPrefix) return raw;
        return raw.replace(/^[A-Za-z][A-Za-z0-9\s.&/]*-\s*/, '');
    };

    useEffect(() => {
        setCurrentPage(1);
    }, [searchText, selectedCompany, dateRange, sortBy, sortOrder]);

    const loadData = useCallback(async (dates, comp) => {
        try {
            setLoading(true);
            const getBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL || '';
            const fDate = dates && dates[0] ? dates[0].format('YYYY-MM-DD') : '';
            const tDate = dates && dates[1] ? dates[1].format('YYYY-MM-DD') : '';

            const url = `${getBaseUrl.replace(/\/$/, '')}/report-insurance-bills-status/?from_date=${fDate}&to_date=${tDate}&company_name=${encodeURIComponent(comp || 'ALL')}`;
            const res = await apiRequest(url, 'GET');

            if (res && res.success) {
                const dataObj = (res.data && res.data.grouped_data) ? res.data : (res.data || res);
                setPayload(dataObj);
                if (dataObj.companies && dataObj.companies.length > 0) {
                    setCompaniesList(dataObj.companies);
                }
            } else {
                message.warning(res?.message || 'No insurance bill records found.');
                setPayload(null);
            }
        } catch (err) {
            console.error('Error fetching insurance bills status report:', err);
            message.error('Failed to load insurance bills status report.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData(dateRange, selectedCompany);
    }, [dateRange, selectedCompany, loadData]);

    const handlePrint = () => {
        printInsuranceReport('printable-insurance-bills-status-sheet-all', {
            reportTitle: 'Insurance Bills Status Report',
            fromDate: dateRange[0]?.format('DD/MM/YYYY'),
            toDate: dateRange[1]?.format('DD/MM/YYYY'),
            orientation: 'landscape',
            compact: true
        });
    };

    const handleExportExcel = () => {
        const grouped = (payload?.grouped_data && typeof payload.grouped_data === 'object') ? payload.grouped_data : {};
        if (Object.keys(grouped).length === 0) {
            message.info('No data available to export.');
            return;
        }

        try {
            const rows = [];
            Object.entries(grouped).forEach(([compName, items]) => {
                const itemList = Array.isArray(items) ? items : [];
                itemList.forEach((r, idx) => {
                    rows.push({
                        'Sl No': r.sl_no || idx + 1,
                        'Company Name': r.company_name || compName,
                        'Bill Date': r.bill_date,
                        'OP Number': r.op_number,
                        'IP Number': r.ip_number,
                        'Bill ID': formatBillId(r.bill_id),
                        'Patient Name': r.patient_name,
                        'Admission Date': r.admission_date || '-',
                        'Discharge Date': r.discharge_date || '-',
                        'Card Number': r.card_number,
                        'Service No': r.service_no,
                        'Claim Reference': r.claim_reference,
                        'Place': r.place,
                        'Bill Amount': r.bill_amount,
                        'Despatch Date': r.despatch_date,
                        'Settlement Date': r.settlement_date,
                        'Settled Amount': r.settled_amount,
                        'TDS': r.tds,
                        'Paid By Patient': r.paid_by_patient,
                        'Disallowed Amount': r.disallowed_amount,
                        'DUE': r.due_amount,
                        'Settlement Duration': r.settlement_duration,
                        'Status': r.status || (r.is_cancelled ? 'CANCELLED' : 'BILLED')
                    });
                });
            });

            const ws = XLSX.utils.json_to_sheet(rows);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Insurance_Bills_Status');
            XLSX.writeFile(wb, `Insurance_Bills_Status_${dayjs().format('YYYYMMDD')}.xlsx`);
        } catch (e) {
            console.error('Export error:', e);
            message.error('Export failed.');
        }
    };

    const rawGroupedData = (payload?.grouped_data && typeof payload.grouped_data === 'object') ? payload.grouped_data : {};
    const qLower = searchText.trim().toLowerCase();
    const groupedData = {};
    let calcBill = 0, calcSettled = 0, calcTds = 0, calcPaid = 0, calcDisallowed = 0, calcDue = 0;

    Object.entries(rawGroupedData).forEach(([compName, items]) => {
        const list = Array.isArray(items) ? items : [];
        const matched = !qLower
            ? list
            : list.filter((r) =>
                `${compName} ${r.bill_date} ${r.op_number} ${r.ip_number} ${r.bill_id} ${r.patient_name} ${r.card_number} ${r.service_no} ${r.claim_reference} ${r.place}`
                    .toLowerCase()
                    .includes(qLower)
            );
        if (matched.length > 0) {
            groupedData[compName] = [...matched].sort((a, b) => compareInsuranceRows(a, b, sortBy, sortOrder));
            matched.forEach((r) => {
                calcBill += Number(r.bill_amount || 0);
                calcSettled += Number(r.settled_amount || 0);
                calcTds += Number(r.tds || 0);
                calcPaid += Number(r.paid_by_patient || 0);
                calcDisallowed += Number(r.disallowed_amount || 0);
                calcDue += Number(r.due_amount || 0);
            });
        }
    });

    const grandTotal = qLower
        ? {
            total_bill_amount: calcBill,
            total_settled_amount: calcSettled,
            total_tds: calcTds,
            total_paid_by_patient: calcPaid,
            total_disallowed_amount: calcDisallowed,
            total_due_amount: calcDue,
        }
        : (payload?.grand_total || {});

    const totalRecordsCount = useMemo(
        () => Object.values(groupedData).reduce((acc, items) => acc + items.length, 0),
        [groupedData]
    );
    const totalPages = Math.max(1, Math.ceil(totalRecordsCount / pageSize));
    const safePage = Math.min(currentPage, totalPages);

    const paginatedGroupedData = useMemo(() => {
        const start = (safePage - 1) * pageSize;
        const end = start + pageSize;
        const result = {};
        let idx = 0;
        for (const [compName, items] of Object.entries(groupedData)) {
            const slice = [];
            for (const item of items) {
                if (idx >= start && idx < end) {
                    slice.push(item);
                }
                idx++;
                if (idx >= end) break;
            }
            if (slice.length > 0) result[compName] = slice;
            if (idx >= end) break;
        }
        return result;
    }, [groupedData, safePage, pageSize]);

    return (
        <Container>
            <style>{`
                @media print {
                    @page {
                        size: landscape;
                        margin: 6mm 8mm;
                    }
                    body * {
                        visibility: hidden !important;
                    }
                    #printable-insurance-bills-status-sheet,
                    #printable-insurance-bills-status-sheet * {
                        visibility: visible !important;
                    }
                    #printable-insurance-bills-status-sheet {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        display: block !important;
                        background: #ffffff !important;
                        color: #000000 !important;
                        padding: 0 !important;
                        margin: 0 !important;
                    }
                    header, nav, aside, .sidebar, [class*="HeaderContainer"], [class*="SidebarContainer"], .no-print, button, input, select {
                        display: none !important;
                    }
                }
            `}</style>
            <ControlBar>
                <div className="left-side">
                    {!embedded && (
                        <button className="back-btn" onClick={() => navigate(-1)} title="Go back">
                            <ArrowLeft size={18} />
                        </button>
                    )}
                    <div className="title-box">
                        <h2>Insurance Bills Status</h2>
                        <p>Real-time corporate claim dispatch, settlement, TDS, disallowed and pending dues audit</p>
                    </div>
                </div>

                <div className="filters-side">
                    <DatePicker.RangePicker
                        value={dateRange}
                        onChange={(dates) => {
                            if (dates) {
                                setDateRange(dates);
                                loadData(dates, selectedCompany);
                            }
                        }}
                        format="DD/MM/YYYY"
                        allowClear={false}
                        style={{ height: '36px', borderRadius: '8px' }}
                    />

                    <select
                        value={selectedCompany}
                        onChange={(e) => {
                            const val = e.target.value;
                            setSelectedCompany(val);
                            loadData(dateRange, val);
                        }}
                    >
                        <option value="ALL">COMPANYNAME: ALL</option>
                        {companiesList.map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>

                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} title="Sort Field">
                        <option value="bill_no">Sort: Bill No Wise</option>
                        <option value="date">Sort: Date Wise</option>
                    </select>

                    <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} title="Sort Order">
                        <option value="asc">Ascending</option>
                        <option value="desc">Descending</option>
                    </select>

                    <label
                        title="Toggle insurance type prefix in Bill ID (checked = with prefix, unchecked = without prefix)"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            height: '36px',
                            padding: '0 10px',
                            border: '1px solid #cbd5e1',
                            borderRadius: '8px',
                            background: '#ffffff',
                            color: '#1e293b',
                            fontSize: '0.84rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                            userSelect: 'none',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        <input
                            type="checkbox"
                            checked={withBillPrefix}
                            onChange={(e) => setWithBillPrefix(e.target.checked)}
                            style={{ cursor: 'pointer', accentColor: '#2563eb' }}
                        />
                        <span>Bill ID Prefix</span>
                    </label>

                    <input
                        type="text"
                        placeholder="Search patient, IP, OP, bill, company..."
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        style={{
                            height: '36px',
                            border: '1px solid #cbd5e1',
                            borderRadius: '8px',
                            padding: '0 10px',
                            fontSize: '0.84rem',
                            minWidth: '210px'
                        }}
                    />

                    <button className="btn-query" onClick={() => loadData(dateRange, selectedCompany)}>
                        <Search size={15} /> Search
                    </button>

                    <button className="btn-excel" onClick={handleExportExcel}>
                        <Download size={15} /> Export Excel
                    </button>

                    <button className="btn-print" onClick={handlePrint}>
                        <Printer size={15} /> Print
                    </button>
                </div>
            </ControlBar>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '100px 0' }}>
                    <Spin size="large" />
                    <p style={{ marginTop: '14px', color: '#64748b', fontWeight: '500' }}>Loading insurance bills status records...</p>
                </div>
            ) : (
                <PrintableSheet id="printable-insurance-bills-status-sheet">
                    {/* Header */}
                    <div className="header-block">
                        <div className="left-info">
                            <div className="hosp-name">SHANMUGA HOSPITAL LIMITED</div>
                            <div className="hosp-addr">51/24.Saradha College Road, Salem - 636007,</div>
                            <div className="rep-title">
                                Insurance Bills Status Report From {dateRange[0]?.format('DD/MM/YYYY')} To {dateRange[1]?.format('DD/MM/YYYY')}.
                            </div>
                        </div>
                        <div className="page-indicator">
                            Page : 1.
                        </div>
                    </div>

                    <table className="report-table">
                        <thead>
                            <tr>
                                <th>Sl No</th>
                                <th>Bill date</th>
                                <th>OP Number</th>
                                <th>IP Number</th>
                                <th>Bill ID</th>
                                <th>Patient Name</th>
                                <th>Admission Date</th>
                                <th>Discharge Date</th>
                                <th>Company Name</th>
                                <th>Card Number</th>
                                <th>Service No</th>
                                <th>Claim Reference</th>
                                <th>Place</th>
                                <th className="num-col">Bill Amount</th>
                                <th className="no-print">Despatch Date</th>
                                <th>Settlement Date</th>
                                <th className="num-col">Settled Amount</th>
                                <th className="num-col">TDS</th>
                                <th className="num-col">Paid By Patient</th>
                                <th className="num-col no-print">Disallowed Amount</th>
                                <th className="num-col">DUE</th>
                                <th>Settlement Duration</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Object.keys(paginatedGroupedData).length === 0 ? (
                                <tr>
                                    <td colSpan={23} style={{ textAlign: 'center', padding: '40px', color: '#64748b', fontSize: '14px', fontWeight: 600 }}>
                                        No record found
                                    </td>
                                </tr>
                            ) : Object.entries(paginatedGroupedData).map(([compName, items]) => (
                                <React.Fragment key={compName}>
                                    <tr className="company-row">
                                        <td colSpan={23}>Company Name : {compName}</td>
                                    </tr>
                                    {items.map((r, idx) => (
                                        <tr key={idx}>
                                            <td>{r.sl_no || idx + 1}</td>
                                            <td>{r.bill_date}</td>
                                            <td>{r.op_number}</td>
                                            <td>{r.ip_number}</td>
                                            <td>{formatBillId(r.bill_id)}</td>
                                            <td>{r.patient_name}</td>
                                            <td>{r.admission_date || '-'}</td>
                                            <td>{r.discharge_date || '-'}</td>
                                            <td>{r.company_name || compName}</td>
                                            <td>{r.card_number || ''}</td>
                                            <td>{r.service_no || ''}</td>
                                            <td>{r.claim_reference || ''}</td>
                                            <td>{r.place || ''}</td>
                                            <td className="num-col">{Number(r.bill_amount || 0).toFixed(2)}</td>
                                            <td className="no-print">{r.despatch_date || ''}</td>
                                            <td>{r.settlement_date || ''}</td>
                                            <td className="num-col">{r.settled_amount ? Number(r.settled_amount).toFixed(2) : ''}</td>
                                            <td className="num-col">{r.tds ? Number(r.tds).toFixed(2) : ''}</td>
                                            <td className="num-col">{r.paid_by_patient ? Number(r.paid_by_patient).toFixed(2) : ''}</td>
                                            <td className="num-col no-print">{r.disallowed_amount ? Number(r.disallowed_amount).toFixed(2) : ''}</td>
                                            <td className="num-col">{Number(r.due_amount || 0).toFixed(2)}</td>
                                            <td>{r.settlement_duration || ''}</td>
                                            <td style={{ fontWeight: (r.status === 'CANCELLED' || r.is_cancelled || (r.status || '').includes('ESTIMATE')) ? 700 : 500, color: (r.status === 'CANCELLED' || r.is_cancelled) ? '#dc2626' : ((r.status || '').includes('ESTIMATE') ? '#d97706' : 'inherit') }}>
                                                {r.status || (r.is_cancelled ? 'CANCELLED' : 'BILLED')}
                                            </td>
                                        </tr>
                                    ))}
                                </React.Fragment>
                            ))}

                            {/* Grand Total Row */}
                            <tr className="grand-total-row">
                                <td colSpan={13} style={{ textAlign: 'right', fontWeight: 'bold' }}>Grand Total</td>
                                <td className="num-col">{Number(grandTotal.total_bill_amount || 0).toFixed(2)}</td>
                                <td className="no-print"></td>
                                <td></td>
                                <td className="num-col">{Number(grandTotal.total_settled_amount || 0).toFixed(2)}</td>
                                <td className="num-col">{Number(grandTotal.total_tds || 0).toFixed(2)}</td>
                                <td className="num-col">{Number(grandTotal.total_paid_by_patient || 0).toFixed(2)}</td>
                                <td className="num-col no-print">{Number(grandTotal.total_disallowed_amount || 0).toFixed(2)}</td>
                                <td className="num-col">{Number(grandTotal.total_due_amount || 0).toFixed(2)}</td>
                                <td></td>
                                <td></td>
                            </tr>
                        </tbody>
                    </table>

                    <PaginationBar>
                        <div>
                            Showing {totalRecordsCount > 0 ? (safePage - 1) * pageSize + 1 : 0} to {Math.min(safePage * pageSize, totalRecordsCount)} of {totalRecordsCount} records
                        </div>
                        <div className="pg-controls">
                            <span>Rows:</span>
                            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}>
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                                <option value={200}>200</option>
                            </select>
                            <button disabled={safePage <= 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}>Prev</button>
                            <span>Page {safePage} / {totalPages}</span>
                            <button disabled={safePage >= totalPages} onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}>Next</button>
                        </div>
                    </PaginationBar>

                    {/* Hidden full-data table for Print */}
                    <div id="printable-insurance-bills-status-sheet-all" style={{ display: 'none' }}>
                        <table className="report-table">
                            <thead>
                                <tr>
                                    <th>Sl No</th>
                                    <th>Bill date</th>
                                    <th>OP Number</th>
                                    <th>IP Number</th>
                                    <th>Bill ID</th>
                                    <th>Patient Name</th>
                                    <th>Admission Date</th>
                                    <th>Discharge Date</th>
                                    <th>Company Name</th>
                                    <th>Card Number</th>
                                    <th>Service No</th>
                                    <th>Claim Reference</th>
                                    <th>Place</th>
                                    <th className="num-col">Bill Amount</th>
                                    <th className="no-print">Despatch Date</th>
                                    <th>Settlement Date</th>
                                    <th className="num-col">Settled Amount</th>
                                    <th className="num-col">TDS</th>
                                    <th className="num-col">Paid By Patient</th>
                                    <th className="num-col no-print">Disallowed Amount</th>
                                    <th className="num-col">DUE</th>
                                    <th>Settlement Duration</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.entries(groupedData).map(([compName, items]) => (
                                    <React.Fragment key={compName}>
                                        <tr className="company-row">
                                            <td colSpan={23}>Company Name : {compName}</td>
                                        </tr>
                                        {items.map((r, idx) => (
                                            <tr key={idx}>
                                                <td>{r.sl_no || idx + 1}</td>
                                                <td>{r.bill_date}</td>
                                                <td>{r.op_number}</td>
                                                <td>{r.ip_number}</td>
                                                <td>{formatBillId(r.bill_id)}</td>
                                                <td>{r.patient_name}</td>
                                                <td>{r.admission_date || '-'}</td>
                                                <td>{r.discharge_date || '-'}</td>
                                                <td>{r.company_name || compName}</td>
                                                <td>{r.card_number || ''}</td>
                                                <td>{r.service_no || ''}</td>
                                                <td>{r.claim_reference || ''}</td>
                                                <td>{r.place || ''}</td>
                                                <td className="num-col">{Number(r.bill_amount || 0).toFixed(2)}</td>
                                                <td className="no-print">{r.despatch_date || ''}</td>
                                                <td>{r.settlement_date || ''}</td>
                                                <td className="num-col">{r.settled_amount ? Number(r.settled_amount).toFixed(2) : ''}</td>
                                                <td className="num-col">{r.tds ? Number(r.tds).toFixed(2) : ''}</td>
                                                <td className="num-col">{r.paid_by_patient ? Number(r.paid_by_patient).toFixed(2) : ''}</td>
                                                <td className="num-col no-print">{r.disallowed_amount ? Number(r.disallowed_amount).toFixed(2) : ''}</td>
                                                <td className="num-col">{Number(r.due_amount || 0).toFixed(2)}</td>
                                                <td>{r.settlement_duration || ''}</td>
                                                <td style={{ fontWeight: (r.status === 'CANCELLED' || r.is_cancelled) ? 700 : 500, color: (r.status === 'CANCELLED' || r.is_cancelled) ? '#dc2626' : 'inherit' }}>
                                                    {r.status || (r.is_cancelled ? 'CANCELLED' : 'BILLED')}
                                                </td>
                                            </tr>
                                        ))}
                                    </React.Fragment>
                                ))}
                                <tr className="grand-total-row">
                                    <td colSpan={13} style={{ textAlign: 'right', fontWeight: 'bold' }}>Grand Total</td>
                                    <td className="num-col">{Number(grandTotal.total_bill_amount || 0).toFixed(2)}</td>
                                    <td className="no-print"></td>
                                    <td></td>
                                    <td className="num-col">{Number(grandTotal.total_settled_amount || 0).toFixed(2)}</td>
                                    <td className="num-col">{Number(grandTotal.total_tds || 0).toFixed(2)}</td>
                                    <td className="num-col">{Number(grandTotal.total_paid_by_patient || 0).toFixed(2)}</td>
                                    <td className="num-col no-print">{Number(grandTotal.total_disallowed_amount || 0).toFixed(2)}</td>
                                    <td className="num-col">{Number(grandTotal.total_due_amount || 0).toFixed(2)}</td>
                                    <td></td>
                                    <td></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="end-footer">
                        (End.)
                    </div>
                </PrintableSheet>
            )}
        </Container>
    );
};

export default InsuranceBillsStatusReportPage;

