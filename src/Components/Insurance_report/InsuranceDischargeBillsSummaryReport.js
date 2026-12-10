import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { DatePicker, Select, Button, Spin, Input } from "antd";
import dayjs from "dayjs";
import { Printer, Download, Search, RefreshCw, ArrowLeft } from "lucide-react";
import apiRequest from "../../Auth/apiRequest";
import { compareInsuranceRows } from "./sortInsuranceRows";
import {
    formatINR,
    cleanNum,
    exportToExcel,
    printReportArea,
    extractReportData,
    getSafeArray,
    ReportPageWrapper,
    ControlCard,
    HeaderBar,
    FilterBar,
    KPIGrid,
    KPICard,
    DataTableWrapper,
    ReportPrintHeader,
    ReportPrintFooter
} from "../MasterAccounts/masterAccountsHelper";

const { RangePicker } = DatePicker;
const { Option } = Select;

const InsuranceDischargeBillsSummaryReport = ({
    embedded = false,
    isModalView = false,
    startDate,
    endDate,
    company,
    initialCompany,
    paymentMode: propPaymentMode,
    mode: propMode,
    billType: propBillType,
    sortBy: propSortBy,
    sortOrder: propSortOrder,
    withBillPrefix: propWithBillPrefix
}) => {
    const navigate = useNavigate();
    const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL || "";

    const [dateRange, setDateRange] = useState([
        startDate ? dayjs(startDate) : dayjs().startOf("month"),
        endDate ? dayjs(endDate) : dayjs()
    ]);
    const [selectedCompany, setSelectedCompany] = useState(() => {
        const c = company || initialCompany;
        return c && String(c).toLowerCase() !== "all" ? c : "ALL";
    });
    const [paymentMode, setPaymentMode] = useState(() => {
        const m = propPaymentMode || propMode || propBillType;
        return m && String(m).toLowerCase() !== "all" ? m : "ALL";
    });
    const [sortBy, setSortBy] = useState(propSortBy || "bill_no");
    const [sortOrder, setSortOrder] = useState(propSortOrder || "asc");
    const [withBillPrefix, setWithBillPrefix] = useState(Boolean(propWithBillPrefix));
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(false);
    const [reportData, setReportData] = useState(null);
    const [companiesList, setCompaniesList] = useState([]);

    useEffect(() => {
        if (startDate && endDate) {
            setDateRange([dayjs(startDate), dayjs(endDate)]);
        }
    }, [startDate, endDate]);

    useEffect(() => {
        const c = company || initialCompany;
        if (c !== undefined) {
            setSelectedCompany(c && String(c).toLowerCase() !== "all" ? c : "ALL");
        }
    }, [company, initialCompany]);

    useEffect(() => {
        const m = propPaymentMode || propMode || propBillType;
        if (m !== undefined) {
            setPaymentMode(m && String(m).toLowerCase() !== "all" ? m : "ALL");
        }
    }, [propPaymentMode, propMode, propBillType]);

    useEffect(() => {
        if (propSortBy !== undefined) setSortBy(propSortBy);
    }, [propSortBy]);

    useEffect(() => {
        if (propSortOrder !== undefined) setSortOrder(propSortOrder);
    }, [propSortOrder]);

    useEffect(() => {
        if (propWithBillPrefix !== undefined) setWithBillPrefix(Boolean(propWithBillPrefix));
    }, [propWithBillPrefix]);

    const formatBillId = useCallback((rawId) => {
        const raw = String(rawId || "").trim();
        if (!raw || withBillPrefix) return raw;
        const dashIdx = raw.indexOf("-");
        return dashIdx !== -1 ? raw.slice(dashIdx + 1) : raw;
    }, [withBillPrefix]);

    const fetchReport = useCallback(async () => {
        try {
            setLoading(true);
            const fDate = dateRange[0].format("YYYY-MM-DD");
            const tDate = dateRange[1].format("YYYY-MM-DD");
            const params = new URLSearchParams({
                from_date: fDate,
                to_date: tDate,
                company_name: selectedCompany || "ALL",
                payment_mode: paymentMode || "ALL"
            });
            const url = `${HmsBaseUrl.replace(/\/$/, "")}/report-insurance-discharge-bills-summary/?${params.toString()}`;
            const res = await apiRequest(url, "GET");
            if (res?.success) {
                const extracted = extractReportData(res);
                setReportData(extracted);
                if (Array.isArray(extracted?.companies) && extracted.companies.length > 0) {
                    setCompaniesList((prev) => Array.from(new Set([...prev, ...extracted.companies])).sort());
                }
            } else {
                setReportData(null);
            }
        } catch (err) {
            console.error("Insurance Discharge Bills Summary Error:", err);
            setReportData(null);
        } finally {
            setLoading(false);
        }
    }, [dateRange, selectedCompany, paymentMode, HmsBaseUrl]);

    useEffect(() => {
        fetchReport();
    }, [fetchReport]);

    const bills = getSafeArray(reportData?.data);

    const filtered = useMemo(() => {
        const q = searchTerm.toLowerCase().trim();
        const list = q
            ? bills.filter((b) =>
                (b.bill_no && String(b.bill_no).toLowerCase().includes(q)) ||
                (b.patient_name && String(b.patient_name).toLowerCase().includes(q)) ||
                (b.ip_number && String(b.ip_number).toLowerCase().includes(q)) ||
                (b.mr_no && String(b.mr_no).toLowerCase().includes(q)) ||
                (b.company_name && String(b.company_name).toLowerCase().includes(q)) ||
                (b.payment_mode && String(b.payment_mode).toLowerCase().includes(q))
            )
            : [...bills];
        return list.sort((a, b) => compareInsuranceRows(a, b, sortBy, sortOrder));
    }, [bills, searchTerm, sortBy, sortOrder]);

    const dateGroupedBills = useMemo(() => {
        const groups = {};
        filtered.forEach((b) => {
            const dStr = b.date || b.bill_date || "Unknown Date";
            if (!groups[dStr]) groups[dStr] = [];
            groups[dStr].push(b);
        });
        const parseD = (s) => {
            const m = String(s).match(/^(\d{2})\/(\d{2})\/(\d{4})/);
            if (m) return new Date(`${m[3]}-${m[2]}-${m[1]}`).getTime() || 0;
            const t = Date.parse(s);
            return isNaN(t) ? 0 : t;
        };
        return Object.entries(groups)
            .sort(([da], [db]) => (sortOrder === "desc" ? parseD(db) - parseD(da) : parseD(da) - parseD(db)))
            .map(([date, list]) => ({
                date,
                bills: list,
                gross: list.reduce((acc, x) => acc + cleanNum(x.bill_amount || x.gross_amount), 0),
                adv: list.reduce((acc, x) => acc + cleanNum(x.advance_adjusted), 0),
                ref: list.reduce((acc, x) => acc + cleanNum(x.discharge_refund), 0),
                cash: list.reduce((acc, x) => acc + cleanNum(x.cash), 0),
                card: list.reduce((acc, x) => acc + cleanNum(x.card), 0),
                credit: list.reduce((acc, x) => acc + cleanNum(x.credit), 0),
                net: list.reduce((acc, x) => acc + cleanNum(x.net_settlement), 0)
            }));
    }, [filtered, sortOrder]);

    const grandTotals = useMemo(() => ({
        gross: filtered.reduce((acc, x) => acc + cleanNum(x.bill_amount || x.gross_amount), 0),
        adv: filtered.reduce((acc, x) => acc + cleanNum(x.advance_adjusted), 0),
        ref: filtered.reduce((acc, x) => acc + cleanNum(x.discharge_refund), 0),
        cash: filtered.reduce((acc, x) => acc + cleanNum(x.cash), 0),
        card: filtered.reduce((acc, x) => acc + cleanNum(x.card), 0),
        credit: filtered.reduce((acc, x) => acc + cleanNum(x.credit), 0),
        net: filtered.reduce((acc, x) => acc + cleanNum(x.net_settlement), 0)
    }), [filtered]);

    const handleExport = () => {
        const rows = filtered.map((b, i) => ({
            "Sl.No": i + 1,
            "Bill No": formatBillId(b.bill_no || b.bill_id),
            "Admission Date": b.admission_date || "-",
            "Discharge Date": b.discharge_date || "-",
            "IP No": b.ip_number || "-",
            "UHID": b.mr_no || "-",
            "Patient Name": b.patient_name || "-",
            "Company / TPA": b.company_name || "-",
            "Gross Bill (₹)": cleanNum(b.bill_amount || b.gross_amount),
            "Advance Adj (₹)": cleanNum(b.advance_adjusted),
            "Discharge Refund (₹)": cleanNum(b.discharge_refund),
            "Cash Amount (₹)": cleanNum(b.cash),
            "Card Amount (₹)": cleanNum(b.card),
            "Credit Amount (₹)": cleanNum(b.credit),
            "Net Paid (₹)": cleanNum(b.net_settlement),
            "Payment Mode": b.payment_mode || "Credit"
        }));
        exportToExcel(rows, "Insurance_Discharge_Bills_Summary", "InsuranceDischargeBills");
    };

    return (
        <ReportPageWrapper $isModal={embedded || isModalView} style={embedded ? { padding: "16px" } : undefined}>
            {!isModalView && (
                <ControlCard>
                <HeaderBar>
                    <div className="title-group">
                        <h1>
                            Insurance Discharge Patient Bills Summary
                            <span className="badge">Insurance &amp; TPA</span>
                        </h1>
                        <p>Insurance inpatient final discharge bills with admission &amp; discharge dates, advance adjustments, and cash/credit settlements</p>
                    </div>
                    <div className="btn-group no-print">
                        {!embedded && (
                            <Button icon={<ArrowLeft size={15} />} onClick={() => navigate("/InsuranceReportsDashboard")}>
                                Back
                            </Button>
                        )}
                        <Button icon={<Download size={15} />} onClick={handleExport}>
                            Excel Export
                        </Button>
                        <Button type="primary" icon={<Printer size={15} />} onClick={() => printReportArea("printable-ins-discharge-summary", "landscape")}>
                            Print Report
                        </Button>
                    </div>
                </HeaderBar>

                <FilterBar className="no-print">
                    <div className="filter-item">
                        <label>Date Range:</label>
                        <RangePicker
                            value={dateRange}
                            onChange={(val) => val && setDateRange(val)}
                            format="YYYY-MM-DD"
                        />
                    </div>
                    <div className="filter-item">
                        <label>Company:</label>
                        <Select
                            value={selectedCompany}
                            onChange={setSelectedCompany}
                            style={{ width: 220 }}
                            showSearch
                            optionFilterProp="children"
                        >
                            <Option value="ALL">All Companies ({companiesList.length})</Option>
                            {companiesList.map((c) => (
                                <Option key={c} value={c}>{c}</Option>
                            ))}
                        </Select>
                    </div>
                    <div className="filter-item">
                        <label>Payment Mode:</label>
                        <Select value={paymentMode} onChange={setPaymentMode} style={{ width: 165 }}>
                            <Option value="ALL">All Payment Modes</Option>
                            <Option value="Credit">Credit</Option>
                            <Option value="Cash">Cash</Option>
                            <Option value="Card">Card</Option>
                            <Option value="Cheque">Cheque</Option>
                            <Option value="Multiple Payment">Multiple Payment</Option>
                            <Option value="Refund">Discharge Refund</Option>
                        </Select>
                    </div>
                    <div className="filter-item">
                        <Select value={sortBy} onChange={setSortBy} style={{ width: 160 }}>
                            <Option value="bill_no">Sort: Bill No Wise</Option>
                            <Option value="date">Sort: Date Wise</Option>
                        </Select>
                    </div>
                    <div className="filter-item">
                        <Select value={sortOrder} onChange={setSortOrder} style={{ width: 125 }}>
                            <Option value="asc">Ascending</Option>
                            <Option value="desc">Descending</Option>
                        </Select>
                    </div>
                    <div className="filter-item">
                        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer", padding: "5px 10px", border: "1px solid #d9d9d9", borderRadius: 6, background: "#fff", fontSize: "0.85rem", fontWeight: 500 }}>
                            <input
                                type="checkbox"
                                checked={withBillPrefix}
                                onChange={(e) => setWithBillPrefix(e.target.checked)}
                            />
                            <span>Bill ID Prefix</span>
                        </label>
                    </div>
                    <div className="filter-item">
                        <Input
                            placeholder="Search bill / patient / IP / company..."
                            prefix={<Search size={14} color="#94a3b8" />}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            allowClear
                            style={{ width: 220 }}
                        />
                    </div>
                    <Button icon={<RefreshCw size={14} />} onClick={fetchReport} loading={loading}>
                        Refresh
                    </Button>
                </FilterBar>
            </ControlCard>
            )}

            {loading ? (
                <div style={{ padding: "60px", textAlign: "center" }}><Spin size="large" /></div>
            ) : (
                <div id="printable-ins-discharge-summary">
                    {!isModalView && (
                        <ReportPrintHeader
                            title="Insurance Discharge Patient Bills Summary"
                            fromDate={dateRange ? dateRange[0]?.format("YYYY-MM-DD") : undefined}
                            toDate={dateRange ? dateRange[1]?.format("YYYY-MM-DD") : undefined}
                            typeDesc="Insurance inpatient final discharge bills, admission & discharge dates, advance adjustments, and settlements"
                        />
                    )}

                    {!isModalView && (
                        <KPIGrid className="no-print">
                            <KPICard $border="#0f172a">
                                <span className="kpi-title">Total Gross Bill</span>
                                <span className="kpi-value">₹{formatINR(grandTotals.gross)}</span>
                                <span className="kpi-subtitle">{filtered.length} Insurance bills</span>
                            </KPICard>
                            <KPICard $border="#d97706">
                                <span className="kpi-title">Advance Adjusted</span>
                                <span className="kpi-value">₹{formatINR(grandTotals.adv)}</span>
                                <span className="kpi-subtitle">Adjusted from IP advances</span>
                            </KPICard>
                            <KPICard $border="#059669">
                                <span className="kpi-title">Cash Amount</span>
                                <span className="kpi-value">₹{formatINR(grandTotals.cash)}</span>
                                <span className="kpi-subtitle">Collected in cash</span>
                            </KPICard>
                            <KPICard $border="#0284c7">
                                <span className="kpi-title">Card Amount</span>
                                <span className="kpi-value">₹{formatINR(grandTotals.card)}</span>
                                <span className="kpi-subtitle">Collected via Card / POS</span>
                            </KPICard>
                            <KPICard $border="#6366f1">
                                <span className="kpi-title">Credit Amount</span>
                                <span className="kpi-value">₹{formatINR(grandTotals.credit)}</span>
                                <span className="kpi-subtitle">Insurance credit</span>
                            </KPICard>
                        </KPIGrid>
                    )}

                    <DataTableWrapper>
                        <table>
                            <thead>
                                <tr>
                                    <th style={{ width: "45px" }}>SLNO</th>
                                    <th>Bill No</th>
                                    <th>Admission Date</th>
                                    <th>Discharge Date</th>
                                    <th>IP No</th>
                                    <th>UHID</th>
                                    <th>Patient Name</th>
                                    <th>Company / TPA</th>
                                    <th className="text-right">Gross Bill (₹)</th>
                                    <th className="text-right">Advance Adj (₹)</th>
                                    <th className="text-right" style={{ color: "#dc2626" }}>Discharge Refund (₹)</th>
                                    <th className="text-right" style={{ color: "#059669" }}>Cash Amount (₹)</th>
                                    <th className="text-right" style={{ color: "#0284c7" }}>Card (₹)</th>
                                    <th className="text-right" style={{ color: "#4f46e5" }}>Credit (₹)</th>
                                    <th className="text-right">Net Paid (₹)</th>
                                    <th>Payment Mode</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dateGroupedBills.length === 0 ? (
                                    <tr>
                                        <td colSpan={16} style={{ textAlign: "center", padding: "30px", color: "#94a3b8" }}>
                                            No insurance discharge bill records found.
                                        </td>
                                    </tr>
                                ) : (
                                    (() => {
                                        let globalIndex = 1;
                                        return dateGroupedBills.map((group, gIdx) => (
                                            <React.Fragment key={gIdx}>
                                                <tr className="date-group-header" style={{ background: "#f1f5f9" }}>
                                                    <td colSpan={16} style={{ fontWeight: 700, padding: "8px 12px", color: "#1e293b", fontSize: "0.85rem" }}>
                                                        📅 Date: {group.date} &nbsp;
                                                        <span style={{ fontSize: "0.78rem", background: "#cbd5e1", padding: "2px 8px", borderRadius: "10px" }}>
                                                            {group.bills.length} Patient{group.bills.length !== 1 ? "s" : ""}
                                                        </span>
                                                    </td>
                                                </tr>
                                                {group.bills.map((b, idx) => {
                                                    const curIndex = globalIndex++;
                                                    const cAmt = cleanNum(b.cash);
                                                    const cardAmt = cleanNum(b.card);
                                                    const crAmt = cleanNum(b.credit);
                                                    const refAmt = cleanNum(b.discharge_refund);
                                                    const isRefund = refAmt > 0 || b.is_refund;
                                                    return (
                                                        <tr key={`${b.bill_no || idx}-${gIdx}-${idx}`} style={isRefund ? { background: "#fff5f5" } : undefined}>
                                                            <td>{curIndex}</td>
                                                            <td className="font-mono">
                                                                <strong>{formatBillId(b.bill_no || b.bill_id)}</strong>
                                                                {isRefund && (
                                                                    <span style={{ fontSize: "0.7rem", background: "#fee2e2", color: "#b91c1c", padding: "1px 6px", borderRadius: "4px", marginLeft: "6px", fontWeight: 700 }}>
                                                                        REFUND
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td>{b.admission_date || "-"}</td>
                                                            <td>{b.discharge_date || b.date || "-"}</td>
                                                            <td className="font-mono">{b.ip_number || "-"}</td>
                                                            <td className="font-mono">{b.mr_no || "-"}</td>
                                                            <td><strong>{b.patient_name}</strong></td>
                                                            <td>{b.company_name || "-"}</td>
                                                            <td className="text-right font-mono">{formatINR(b.bill_amount || b.gross_amount)}</td>
                                                            <td className="text-right font-mono" style={{ color: "#d97706" }}>
                                                                {formatINR(b.advance_adjusted)}
                                                            </td>
                                                            <td className="text-right font-mono font-bold" style={{ color: refAmt > 0 ? "#dc2626" : "#94a3b8" }}>
                                                                {refAmt > 0 ? formatINR(refAmt) : "0.00"}
                                                            </td>
                                                            <td className="text-right font-mono font-bold" style={{ color: cAmt > 0 ? "#059669" : cAmt < 0 ? "#dc2626" : "#64748b" }}>
                                                                {formatINR(cAmt)}
                                                            </td>
                                                            <td className="text-right font-mono font-bold" style={{ color: cardAmt > 0 ? "#0284c7" : "#64748b" }}>
                                                                {cardAmt > 0 ? formatINR(cardAmt) : "0.00"}
                                                            </td>
                                                            <td className="text-right font-mono font-bold" style={{ color: crAmt > 0 ? "#4f46e5" : "#64748b" }}>
                                                                {crAmt > 0 ? formatINR(crAmt) : "0.00"}
                                                            </td>
                                                            <td className="text-right font-mono font-bold">{formatINR(b.net_settlement)}</td>
                                                            <td>{b.payment_mode || "Credit"}</td>
                                                        </tr>
                                                    );
                                                })}
                                                <tr className="subtotal-row" style={{ background: "#f8fafc", fontWeight: 700 }}>
                                                    <td colSpan={8} style={{ textAlign: "right", paddingRight: "14px" }}>
                                                        Subtotal ({group.date}):
                                                    </td>
                                                    <td className="text-right font-mono">{formatINR(group.gross)}</td>
                                                    <td className="text-right font-mono" style={{ color: "#d97706" }}>{formatINR(group.adv)}</td>
                                                    <td className="text-right font-mono" style={{ color: "#dc2626" }}>{formatINR(group.ref)}</td>
                                                    <td className="text-right font-mono" style={{ color: "#059669" }}>{formatINR(group.cash)}</td>
                                                    <td className="text-right font-mono" style={{ color: "#0284c7" }}>{formatINR(group.card)}</td>
                                                    <td className="text-right font-mono" style={{ color: "#4f46e5" }}>{formatINR(group.credit)}</td>
                                                    <td className="text-right font-mono">{formatINR(group.net)}</td>
                                                    <td></td>
                                                </tr>
                                            </React.Fragment>
                                        ));
                                    })()
                                )}
                            </tbody>
                            {filtered.length > 0 && (
                                <tfoot>
                                    <tr className="grand-total-row" style={{ background: "#e2e8f0", fontWeight: 800 }}>
                                        <td colSpan={8} style={{ textAlign: "right", paddingRight: "14px" }}>
                                            Grand Total ({filtered.length} Bills):
                                        </td>
                                        <td className="text-right font-mono">{formatINR(grandTotals.gross)}</td>
                                        <td className="text-right font-mono" style={{ color: "#d97706" }}>{formatINR(grandTotals.adv)}</td>
                                        <td className="text-right font-mono" style={{ color: "#dc2626" }}>{formatINR(grandTotals.ref)}</td>
                                        <td className="text-right font-mono" style={{ color: "#059669" }}>{formatINR(grandTotals.cash)}</td>
                                        <td className="text-right font-mono" style={{ color: "#0284c7" }}>{formatINR(grandTotals.card)}</td>
                                        <td className="text-right font-mono" style={{ color: "#4f46e5" }}>{formatINR(grandTotals.credit)}</td>
                                        <td className="text-right font-mono">{formatINR(grandTotals.net)}</td>
                                        <td></td>
                                    </tr>
                                </tfoot>
                            )}
                        </table>
                    </DataTableWrapper>

                    <ReportPrintFooter />
                </div>
            )}
        </ReportPageWrapper>
    );
};

export default InsuranceDischargeBillsSummaryReport;
