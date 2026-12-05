import React, { useState, useEffect, useMemo, useRef } from 'react';
import { DatePicker, Spin, message } from 'antd';
import dayjs from 'dayjs';
import styled from 'styled-components';
import {
    ShieldCheck,
    Search,
    Printer,
    Download,
    ArrowLeft,
    RefreshCw,
    Building2,
    Calendar,
    BadgePercent,
    Wallet,
    FileSpreadsheet,
    FileText,
    CheckCircle2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import apiRequest from '../../Auth/apiRequest';
import { colors, PageWrapper, fadeIn } from '../GlobalStyles';
import { printInsuranceReport } from './printInsuranceReport';
import { compareInsuranceRows } from './sortInsuranceRows';

const { RangePicker } = DatePicker;

const Container = styled(PageWrapper)`
  min-height: 100vh;
  padding: 24px;
  background: #f8fafc;

  @media print {
    padding: 0;
    background: #ffffff;
  }
`;

const HeaderBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 20px;
  animation: ${fadeIn} 0.3s ease-out;

  @media print {
    display: none;
  }

  .left-section {
    display: flex;
    align-items: center;
    gap: 12px;

    .back-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      color: #0f172a;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: #f1f5f9;
        border-color: #cbd5e1;
      }
    }

    h1 {
      margin: 0;
      font-size: 1.6rem;
      font-weight: 800;
      color: #0f172a;
      display: flex;
      align-items: center;
      gap: 10px;

      .icon-box {
        background: #f0fdf4;
        color: #16a34a;
        padding: 8px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }

    p {
      margin: 2px 0 0 0;
      color: #64748b;
      font-size: 0.85rem;
    }
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
`;

const ControlsBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  background: #ffffff;
  padding: 14px 18px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  margin-bottom: 20px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.02);

  @media print {
    display: none;
  }

  .filter-group {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
`;

const SearchInput = styled.div`
  position: relative;
  width: 280px;

  svg {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
  }

  input {
    width: 100%;
    height: 38px;
    padding: 0 12px 0 38px;
    border-radius: 8px;
    border: 1px solid #cbd5e1;
    font-size: 0.85rem;
    outline: none;
    transition: all 0.2s;

    &:focus {
      border-color: #16a34a;
      box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.1);
    }
  }
`;

const SelectBox = styled.select`
  height: 38px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  font-size: 0.85rem;
  background: #ffffff;
  color: #334155;
  outline: none;
  cursor: pointer;

  &:focus {
    border-color: #16a34a;
  }
`;

const ActionBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 14px;
  height: 38px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  border: ${props => props.$primary ? 'none' : '1px solid #cbd5e1'};
  background: ${props => props.$primary ? '#16a34a' : '#ffffff'};
  color: ${props => props.$primary ? '#ffffff' : '#334155'};

  &:hover {
    background: ${props => props.$primary ? '#15803d' : '#f8fafc'};
  }
`;

const KPIGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-bottom: 20px;

  @media print {
    display: none;
  }
`;

const KPICard = styled.div`
  background: #ffffff;
  padding: 16px 20px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.02);
  display: flex;
  align-items: center;
  justify-content: space-between;

  .label {
    font-size: 0.8rem;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }

  .value {
    font-size: 1.45rem;
    font-weight: 800;
    color: ${props => props.$color || '#0f172a'};
    margin-top: 4px;
  }

  .icon-wrap {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: ${props => props.$bg || '#f1f5f9'};
    color: ${props => props.$color || '#475569'};
  }
`;

const PrintDocument = styled.div`
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 2px 6px rgba(0,0,0,0.03);
  padding: 24px;

  @media print {
    border: none;
    box-shadow: none;
    padding: 0;
  }
`;

const HospitalHeader = styled.div`
  text-align: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1.5px solid #0f172a;

  h2 {
    font-size: 1.35rem;
    font-weight: 800;
    color: #0f172a;
    margin: 0;
    letter-spacing: 0.03em;
  }

  .sub {
    font-size: 0.85rem;
    color: #334155;
    margin: 2px 0;
  }

  .report-title-line {
    font-size: 0.92rem;
    font-weight: 700;
    color: #0f172a;
    margin-top: 6px;
  }
`;

const ReportTable = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.92rem;
  color: #0f172a;
  font-family: inherit;

  th {
    background: #f1f5f9;
    color: #1e293b;
    font-weight: 700;
    padding: 10px 12px;
    font-size: 0.9rem;
    border-top: 1px solid #cbd5e1;
    border-bottom: 2px solid #94a3b8;
    text-align: left;
    white-space: nowrap;

    &.text-right {
      text-align: right;
    }
  }

  .company-header-row {
    td {
      background: #f8fafc;
      padding: 10px 12px;
      border-top: 2px solid #cbd5e1;
      border-bottom: 1px solid #e2e8f0;
    }
  }

  .item-row-1 {
    td {
      padding: 8px 10px 3px 10px;
      background: #ffffff;
      border-top: 1px solid #f1f5f9;
      white-space: nowrap;

      &.text-right {
        text-align: right;
      }
      &.bold {
        font-weight: 700;
      }
    }

    &:hover td {
      background: #f8fafc;
    }
  }

  .item-row-2 {
    td {
      padding: 3px 10px 10px 10px;
      background: #ffffff;
      border-bottom: 1px solid #e2e8f0;

      .meta-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
      }

      .info-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 4px;
        padding: 2px 7px;
        font-size: 0.72rem;
        color: #334155;

        strong {
          color: #64748b;
          font-weight: 600;
        }

        &.success {
          background: #ecfdf5;
          border-color: #a7f3d0;
          color: #059669;
          strong {
            color: #047857;
          }
        }
      }
    }

    &:hover td {
      background: #f8fafc;
    }
  }

  .subtotal-row {
    td {
      font-weight: 700;
      font-size: 0.80rem;
      padding: 6px 10px 12px 10px;
      color: #0f172a;
      border-bottom: 1px solid #cbd5e1;
    }
  }

  .grand-total-row {
    td {
      font-weight: 800;
      font-size: 1rem;
      padding: 12px 10px;
      background: #f1f5f9;
      border-top: 2px solid #0f172a;
      border-bottom: 2px solid #0f172a;

      &.text-right {
        text-align: right;
      }
    }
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

const InsuranceBillsStatusReport = ({ embedded = false }) => {
    const navigate = useNavigate();
    const today = dayjs();
    const [dateRange, setDateRange] = useState([dayjs().subtract(30, 'days'), today]);
    const [companyFilter, setCompanyFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(50);
    const [sortBy, setSortBy] = useState('bill_no');
    const [sortOrder, setSortOrder] = useState('asc');
    const printAllRef = useRef(null);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, companyFilter, dateRange, sortBy, sortOrder]);
    const [reportData, setReportData] = useState({
        data: [],
        summary: {},
        companies: [],
        date_range: {}
    });

    const printRef = useRef(null);

    const fetchData = async () => {
        try {
            setLoading(true);
            const getBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL || '';
            const startStr = dateRange && dateRange[0] ? dateRange[0].format('YYYY-MM-DD') : '';
            const endStr = dateRange && dateRange[1] ? dateRange[1].format('YYYY-MM-DD') : '';

            const url = `${getBaseUrl.replace(/\/$/, '')}/insurance-credit-report/?report_key=insurance_bills_status_report&start_date=${startStr}&end_date=${endStr}&company_code=${companyFilter}&search=${encodeURIComponent(searchQuery)}`;
            const res = await apiRequest(url, 'GET');

            if (res && res.success) {
                const payload = res.data || {};
                const list = Array.isArray(payload.data)
                    ? payload.data
                    : Array.isArray(payload)
                    ? payload
                    : Array.isArray(res.data)
                    ? res.data
                    : [];
                setReportData({
                    data: list,
                    summary: payload.summary || res.summary || {},
                    companies: Array.isArray(payload.companies) ? payload.companies : (Array.isArray(res.companies) ? res.companies : []),
                    date_range: payload.date_range || res.date_range || {}
                });
            } else {
                setReportData({ data: [], summary: {}, companies: [], date_range: {} });
            }
        } catch (err) {
            console.error('Error fetching insurance status report data:', err);
            message.error('Failed to load Insurance Bills Status Report');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [dateRange, companyFilter]);

    // Group rows by company_name
    const groupedData = useMemo(() => {
        const groups = {};
        const q = searchQuery.toLowerCase().trim();
        const rawList = Array.isArray(reportData?.data)
            ? reportData.data
            : Array.isArray(reportData?.data?.data)
            ? reportData.data.data
            : [];

        const filtered = rawList.filter(item => {
            if (!q) return true;
            return (
                (item.patient_name || '').toLowerCase().includes(q) ||
                (item.ip_number || '').toLowerCase().includes(q) ||
                (item.bill_id || '').toLowerCase().includes(q) ||
                (item.company_name || '').toLowerCase().includes(q) ||
                (item.card_number || '').toLowerCase().includes(q) ||
                (item.service_no || '').toLowerCase().includes(q) ||
                (item.status || '').toLowerCase().includes(q)
            );
        });

        filtered.forEach(row => {
            const comp = row.company_name || 'OTHER';
            if (!groups[comp]) {
                groups[comp] = [];
            }
            groups[comp].push(row);
        });

        Object.keys(groups).forEach((comp) => {
            groups[comp].sort((a, b) => compareInsuranceRows(a, b, sortBy, sortOrder));
        });

        return groups;
    }, [reportData.data, searchQuery, sortBy, sortOrder]);

    // Computed totals
    const grandTotals = useMemo(() => {
        let billAmt = 0;
        let advance = 0;
        let due = 0;

        Object.values(groupedData || {}).forEach(rows => {
            if (Array.isArray(rows)) {
                rows.forEach(r => {
                    billAmt += Number(r.bill_amount) || 0;
                    advance += Number(r.advance) || 0;
                    due += Number(r.due_amount) || 0;
                });
            }
        });

        return {
            billAmt: billAmt.toFixed(2),
            advance: advance.toFixed(2),
            due: due.toFixed(2)
        };
    }, [groupedData]);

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

    const handlePrint = () => {
        printInsuranceReport(printAllRef.current || printRef.current, {
            reportTitle: 'Insurance Bills Status Report',
            fromDate: fromDateStr,
            toDate: toDateStr,
            orientation: 'landscape',
            compact: true
        });
    };

    const handleExportExcel = () => {
        const rows = [];
        // Headers matching PDF Row 1 & Row 2
        rows.push([
            "Company Name", "Bill Date", "Patient Name", "Bill Amount", "Despatch Date",
            "Settlement Date", "Settled Amount", "Disallowed Amount", "DUE",
            "Card Number", "Service No", "Claim Reference", "TDS", "Paid By Patient",
            "Settlement Duration", "IP Number", "Bill ID", "Place", "Sh Bill Number",
            "Admitting Date", "Discharge Date", "Advance", "Sl No", "Status", "Old Billno"
        ]);

        Object.entries(groupedData).forEach(([comp, items]) => {
            items.forEach((it, idx) => {
                rows.push([
                    comp,
                    it.bill_date || '',
                    it.patient_name || '',
                    it.bill_amount || 0,
                    it.despatch_date || '',
                    it.settlement_date || '',
                    it.settled_amount || 0,
                    it.disallowed_amount || 0,
                    it.due_amount || 0,
                    it.card_number || '',
                    it.service_no || '',
                    it.claim_ref || '',
                    it.tds || 0,
                    it.paid_by_patient || 0,
                    it.settlement_duration || '',
                    it.ip_number || '',
                    it.bill_id || '',
                    it.place || '',
                    it.sh_bill_no || '',
                    it.admitting_date || '',
                    it.discharge_date || '',
                    it.advance || 0,
                    it.sl_no || (idx + 1),
                    it.status || 'NOT BILLED',
                    it.old_billno || ''
                ]);
            });
        });

        rows.push([
            "Grand Total", "", "", Number(grandTotals.billAmt), "", "", "", "", Number(grandTotals.due),
            "", "", "", "", "", "", "", "", "", "", "", "", Number(grandTotals.advance)
        ]);

        const ws = XLSX.utils.aoa_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Insurance_Bills_Status_Report");
        XLSX.writeFile(wb, `Insurance_Bills_Status_Report_${dayjs().format('YYYYMMDD')}.xlsx`);
    };

    const fromDateStr = dateRange && dateRange[0] ? dateRange[0].format('DD/MM/YYYY') : '';
    const toDateStr = dateRange && dateRange[1] ? dateRange[1].format('DD/MM/YYYY') : '';

    return (
        <Container>
            {/* Header section */}
            <HeaderBar>
                <div className="left-section">
                    {!embedded && (
                        <button className="back-btn" onClick={() => navigate('/InsuranceReportsDashboard')} title="Back to Insurance Dashboard">
                            <ArrowLeft size={18} />
                        </button>
                    )}
                    <div>
                        <h1>
                            <span className="icon-box"><ShieldCheck size={22} /></span>
                            Insurance Bills Status Report
                        </h1>
                        <p>Complete status report per insurance company with Sl No, status, Sh Bill Number, admitting/discharge dates, and subtotals.</p>
                    </div>
                </div>

                <div className="actions">
                    <ActionBtn onClick={fetchData} title="Refresh Data">
                        <RefreshCw size={15} /> Refresh
                    </ActionBtn>
                    <ActionBtn onClick={handleExportExcel}>
                        <Download size={15} /> Excel
                    </ActionBtn>
                    <ActionBtn $primary onClick={handlePrint}>
                        <Printer size={15} /> Print Report
                    </ActionBtn>
                </div>
            </HeaderBar>

            {/* Filter controls */}
            <ControlsBar>
                <div className="filter-group">
                    <RangePicker
                        value={dateRange}
                        onChange={(dates) => setDateRange(dates)}
                        format="DD/MM/YYYY"
                        style={{ height: '38px', borderRadius: '8px' }}
                    />

                    <SelectBox
                        value={companyFilter}
                        onChange={(e) => setCompanyFilter(e.target.value)}
                    >
                        <option value="all">All Insurance Companies</option>
                        {(reportData.companies || []).map((c) => (
                            <option key={c.code || c.name} value={c.code || c.name}>
                                {c.name}
                            </option>
                        ))}
                    </SelectBox>

                    <SelectBox value={sortBy} onChange={(e) => setSortBy(e.target.value)} title="Sort Field" style={{ minWidth: '150px' }}>
                        <option value="bill_no">Sort: Bill No Wise</option>
                        <option value="date">Sort: Date Wise</option>
                    </SelectBox>

                    <SelectBox value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} title="Sort Order" style={{ minWidth: '130px' }}>
                        <option value="asc">Ascending</option>
                        <option value="desc">Descending</option>
                    </SelectBox>
                </div>

                <SearchInput>
                    <Search size={16} />
                    <input
                        type="text"
                        placeholder="Search patient, IP no, bill no, status..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </SearchInput>
            </ControlsBar>

            {/* KPI Summary Cards */}
            <KPIGrid>
                <KPICard $color="#16a34a" $bg="#f0fdf4">
                    <div>
                        <div className="label">Total Bills</div>
                        <div className="value">
                            {Object.values(groupedData).reduce((a, b) => a + b.length, 0)}
                        </div>
                    </div>
                    <div className="icon-wrap"><FileText size={22} /></div>
                </KPICard>

                <KPICard $color="#2563eb" $bg="#eff6ff">
                    <div>
                        <div className="label">Total Billed</div>
                        <div className="value">₹{Number(grandTotals.billAmt).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    </div>
                    <div className="icon-wrap"><Wallet size={22} /></div>
                </KPICard>

                <KPICard $color="#0891b2" $bg="#ecfeff">
                    <div>
                        <div className="label">Total Advance</div>
                        <div className="value">₹{Number(grandTotals.advance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    </div>
                    <div className="icon-wrap"><BadgePercent size={22} /></div>
                </KPICard>

                <KPICard $color="#dc2626" $bg="#fef2f2">
                    <div>
                        <div className="label">Total DUE</div>
                        <div className="value">₹{Number(grandTotals.due).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    </div>
                    <div className="icon-wrap"><CheckCircle2 size={22} /></div>
                </KPICard>
            </KPIGrid>

            {/* Global Print Isolation Stylesheet */}
            <style>{`
                @media print {
                    @page {
                        size: landscape;
                        margin: 6mm 8mm;
                    }
                    body * {
                        visibility: hidden !important;
                    }
                    #printable-insurance-report-area,
                    #printable-insurance-report-area * {
                        visibility: visible !important;
                    }
                    #printable-insurance-report-area {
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

            {/* Document Print Container */}
            <PrintDocument ref={printRef} id="printable-insurance-report-area">
                <HospitalHeader>
                    <h2>SHANMUGA HOSPITAL LIMITED</h2>
                    <div className="sub">51/24.Saradha College Road, Salem - 636007,</div>
                    <div className="report-title-line">
                        Insurance Bills Status Report From {fromDateStr} To {toDateStr}.
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '11px', color: '#000', marginTop: '2px', fontWeight: 'bold' }}>
                        Page : 1.
                    </div>
                </HospitalHeader>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px 0' }}>
                        <Spin size="large" />
                        <p style={{ marginTop: '12px', color: '#64748b' }}>Loading Insurance Status Report...</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <ReportTable>
                            <thead>
                                {/* Two-Tier Headers matching Insurance Bills Status Report.pdf */}
                                <tr>
                                    <th style={{ width: '9%' }}>Bill date</th>
                                    <th style={{ width: '23%' }}>Patient Name</th>
                                    <th className="text-right" style={{ width: '11%' }}>Bill Amount</th>
                                    <th style={{ width: '10%' }}>Despatch Date</th>
                                    <th style={{ width: '10%' }}>Settlement Date</th>
                                    <th className="text-right" style={{ width: '12%' }}>Settled Amount</th>
                                    <th className="text-right" style={{ width: '13%' }}>Disallowed Amount</th>
                                    <th className="text-right" style={{ width: '12%' }}>DUE</th>
                                </tr>
                                <tr className="no-print">
                                    <th colSpan="8" style={{ background: '#f8fafc', color: '#64748b', fontSize: '0.73rem', padding: '6px 10px', fontWeight: 600, borderBottom: '1px solid #cbd5e1' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <FileText size={13} color="#0891b2" />
                                            <span>Detailed metadata line per patient includes: Card No &bull; Service No &bull; Claim Ref &bull; IP Number &bull; Bill ID &bull; Place &bull; Sh Bill &bull; Adm/Dis Date &bull; Advance &bull; Status &bull; TDS</span>
                                        </div>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.keys(paginatedGroupedData).length === 0 ? (
                                    <tr>
                                        <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#64748b', fontSize: '14px', fontWeight: 600 }}>
                                            No record found
                                        </td>
                                    </tr>
                                ) : (
                                    Object.entries(paginatedGroupedData).map(([compName, items]) => {
                                        const compBilled = items.reduce((acc, it) => acc + (Number(it.bill_amount) || 0), 0);
                                        const compDue = items.reduce((acc, it) => acc + (Number(it.due_amount) || 0), 0);
                                        const compAdvance = items.reduce((acc, it) => acc + (Number(it.advance) || 0), 0);

                                        return (
                                            <React.Fragment key={compName}>
                                                {/* Formal Ledger Company Header Row */}
                                                <tr className="company-header-row" style={{ background: '#f8fafc' }}>
                                                    <td colSpan="8" style={{ fontWeight: 'bold', padding: '8px 10px', borderTop: '1px solid #000', borderBottom: '1px solid #000', fontSize: '13.5px' }}>
                                                        Company Name : {compName}
                                                    </td>
                                                </tr>

                                                {/* Items: 2 lines per record */}
                                                {items.map((row, idx) => (
                                                    <React.Fragment key={`${compName}-${idx}`}>
                                                        <tr className="item-row-1" style={{ borderBottom: 'none' }}>
                                                            <td>{row.bill_date || ''}</td>
                                                            <td className="bold">
                                                                {row.patient_name || ''}
                                                                {(row.status === 'CANCELLED' || row.is_cancelled) && (
                                                                    <span style={{ marginLeft: '8px', padding: '1px 6px', fontSize: '10.5px', fontWeight: 700, borderRadius: '4px', background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5' }}>CANCELLED</span>
                                                                )}
                                                                {(row.status || '').includes('ESTIMATE') && (
                                                                    <span style={{ marginLeft: '8px', padding: '1px 6px', fontSize: '10.5px', fontWeight: 700, borderRadius: '4px', background: '#fef3c7', color: '#d97706', border: '1px solid #fcd34d' }}>ESTIMATE / UNBILLED</span>
                                                                )}
                                                            </td>
                                                            <td className="text-right">₹{Number(row.bill_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                            <td>{row.despatch_date || ''}</td>
                                                            <td>{row.settlement_date || ''}</td>
                                                            <td className="text-right">₹{Number(row.settled_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                            <td className="text-right">₹{Number(row.disallowed_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                            <td className="text-right bold">
                                                                ₹{Number(row.due_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                            </td>
                                                        </tr>
                                                        <tr className="item-row-2" style={{ borderBottom: '1px dashed #cbd5e1' }}>
                                                            <td colSpan="8" style={{ padding: '4px 10px 8px 10px', fontSize: '12.5px', color: '#334155', background: '#fafafa' }}>
                                                                {[
                                                                    row.card_number && `Card: ${row.card_number}`,
                                                                    row.service_no && `Service No: ${row.service_no}`,
                                                                    row.claim_ref && `Claim Ref: ${row.claim_ref}`,
                                                                    row.ip_number && `IP No: ${row.ip_number}`,
                                                                    row.bill_id && `Bill ID: ${row.bill_id}`,
                                                                    row.sh_bill_no && `Sh Bill: ${row.sh_bill_no}`,
                                                                    row.admitting_date && `Adm: ${row.admitting_date}`,
                                                                    row.discharge_date && `Dis: ${row.discharge_date}`,
                                                                    row.place && `Place: ${row.place}`,
                                                                    Number(row.advance || 0) > 0 && `Advance: ₹${Number(row.advance).toFixed(2)}`,
                                                                    Number(row.tds || 0) > 0 && `TDS: ₹${Number(row.tds).toFixed(2)}`,
                                                                    Number(row.paid_by_patient || 0) > 0 && `Paid By Pat: ₹${Number(row.paid_by_patient).toFixed(2)}`,
                                                                    row.settlement_duration && `Dur: ${row.settlement_duration}`,
                                                                    row.status && `Status: ${row.status}`
                                                                ].filter(Boolean).join('   •   ')}
                                                            </td>
                                                        </tr>
                                                    </React.Fragment>
                                                ))}

                                                {/* Company Subtotal */}
                                                <tr className="company-subtotal-row" style={{ fontWeight: 'bold', borderTop: '1px dashed #000', borderBottom: '1px dashed #000', background: '#f8fafc' }}>
                                                    <td colSpan="2">Total ({items.length} {items.length === 1 ? 'record' : 'records'})</td>
                                                    <td className="text-right">₹{compBilled.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                    <td colSpan="2"></td>
                                                    <td className="text-right">₹{items.reduce((acc, it) => acc + (Number(it.settled_amount) || 0), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                    <td className="text-right">₹{items.reduce((acc, it) => acc + (Number(it.disallowed_amount) || 0), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                    <td className="text-right">₹{compDue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                </tr>

                                                {/* Subtotal per company */}
                                                <tr className="subtotal-row">
                                                    <td colSpan="8">
                                                        Total Bills for {compName} : {items.length}
                                                    </td>
                                                </tr>
                                            </React.Fragment>
                                        );
                                    })
                                )}

                                {/* Grand Total Row */}
                                {Object.keys(groupedData).length > 0 && (
                                    <tr className="grand-total-row">
                                        <td colSpan="2">Grand Total</td>
                                        <td className="text-right">{grandTotals.billAmt}</td>
                                        <td colSpan="4" className="text-right" style={{ color: '#0891b2', fontSize: '0.9rem' }}>
                                            Total Advance: ₹{grandTotals.advance}
                                        </td>
                                        <td className="text-right" style={{ color: '#dc2626' }}>{grandTotals.due}</td>
                                    </tr>
                                )}
                            </tbody>
                        </ReportTable>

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
                        <div ref={printAllRef} style={{ display: 'none' }}>
                            <ReportTable>
                                <thead>
                                    <tr>
                                        <th style={{ width: '9%' }}>Bill date</th>
                                        <th style={{ width: '23%' }}>Patient Name</th>
                                        <th className="text-right" style={{ width: '11%' }}>Bill Amount</th>
                                        <th style={{ width: '10%' }}>Despatch Date</th>
                                        <th style={{ width: '10%' }}>Settlement Date</th>
                                        <th className="text-right" style={{ width: '12%' }}>Settled Amount</th>
                                        <th className="text-right" style={{ width: '13%' }}>Disallowed Amount</th>
                                        <th className="text-right" style={{ width: '12%' }}>DUE</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.entries(groupedData).map(([compName, items]) => {
                                        const compBilled = items.reduce((acc, it) => acc + (Number(it.bill_amount) || 0), 0);
                                        const compDue = items.reduce((acc, it) => acc + (Number(it.due_amount) || 0), 0);
                                        return (
                                            <React.Fragment key={compName}>
                                                <tr className="company-header-row" style={{ background: '#f8fafc' }}>
                                                    <td colSpan="8" style={{ fontWeight: 'bold', padding: '6px 8px', borderTop: '1px solid #000', borderBottom: '1px solid #000', fontSize: '11px' }}>
                                                        Company Name : {compName}
                                                    </td>
                                                </tr>
                                                {items.map((row, idx) => (
                                                    <React.Fragment key={`${compName}-${idx}`}>
                                                        <tr className="item-row-1" style={{ borderBottom: 'none' }}>
                                                            <td>{row.bill_date || ''}</td>
                                                            <td className="bold">
                                                                {row.patient_name || ''}
                                                                {(row.status === 'CANCELLED' || row.is_cancelled) && (
                                                                    <span style={{ marginLeft: '8px', padding: '1px 6px', fontSize: '10.5px', fontWeight: 700, borderRadius: '4px', background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5' }}>CANCELLED</span>
                                                                )}
                                                                {(row.status || '').includes('ESTIMATE') && (
                                                                    <span style={{ marginLeft: '8px', padding: '1px 6px', fontSize: '10.5px', fontWeight: 700, borderRadius: '4px', background: '#fef3c7', color: '#d97706', border: '1px solid #fcd34d' }}>ESTIMATE / UNBILLED</span>
                                                                )}
                                                            </td>
                                                            <td className="text-right">₹{Number(row.bill_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                            <td>{row.despatch_date || ''}</td>
                                                            <td>{row.settlement_date || ''}</td>
                                                            <td className="text-right">₹{Number(row.settled_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                            <td className="text-right">₹{Number(row.disallowed_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                            <td className="text-right bold">₹{Number(row.due_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                        </tr>
                                                        <tr className="item-row-2" style={{ borderBottom: '1px dashed #cbd5e1' }}>
                                                            <td colSpan="8" style={{ padding: '3px 8px 6px 8px', fontSize: '10px', color: '#334155', background: '#fafafa' }}>
                                                                {[
                                                                    row.card_number && `Card: ${row.card_number}`,
                                                                    row.service_no && `Service No: ${row.service_no}`,
                                                                    row.claim_ref && `Claim Ref: ${row.claim_ref}`,
                                                                    row.ip_number && `IP No: ${row.ip_number}`,
                                                                    row.bill_id && `Bill ID: ${row.bill_id}`,
                                                                    row.sh_bill_no && `Sh Bill: ${row.sh_bill_no}`,
                                                                    row.admitting_date && `Adm: ${row.admitting_date}`,
                                                                    row.discharge_date && `Dis: ${row.discharge_date}`,
                                                                    row.place && `Place: ${row.place}`,
                                                                    Number(row.advance || 0) > 0 && `Advance: ₹${Number(row.advance).toFixed(2)}`,
                                                                    Number(row.tds || 0) > 0 && `TDS: ₹${Number(row.tds).toFixed(2)}`,
                                                                    Number(row.paid_by_patient || 0) > 0 && `Paid By Pat: ₹${Number(row.paid_by_patient).toFixed(2)}`,
                                                                    row.settlement_duration && `Dur: ${row.settlement_duration}`,
                                                                    row.status && `Status: ${row.status}`
                                                                ].filter(Boolean).join('   •   ')}
                                                            </td>
                                                        </tr>
                                                    </React.Fragment>
                                                ))}
                                                <tr className="company-subtotal-row" style={{ fontWeight: 'bold', borderTop: '1px dashed #000', borderBottom: '1px dashed #000', background: '#f8fafc' }}>
                                                    <td colSpan="2">Total ({items.length} {items.length === 1 ? 'record' : 'records'})</td>
                                                    <td className="text-right">₹{compBilled.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                    <td colSpan="2"></td>
                                                    <td className="text-right">₹{items.reduce((acc, it) => acc + (Number(it.settled_amount) || 0), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                    <td className="text-right">₹{items.reduce((acc, it) => acc + (Number(it.disallowed_amount) || 0), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                    <td className="text-right">₹{compDue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                </tr>
                                            </React.Fragment>
                                        );
                                    })}
                                    {Object.keys(groupedData).length > 0 && (
                                        <tr className="grand-total-row">
                                            <td colSpan="2">Grand Total</td>
                                            <td className="text-right">{grandTotals.billAmt}</td>
                                            <td colSpan="4" className="text-right" style={{ color: '#0891b2' }}>Total Advance: ₹{grandTotals.advance}</td>
                                            <td className="text-right" style={{ color: '#dc2626' }}>{grandTotals.due}</td>
                                        </tr>
                                    )}
                                </tbody>
                            </ReportTable>
                        </div>
                    </div>
                )}
            </PrintDocument>
        </Container>
    );
};

export default InsuranceBillsStatusReport;

