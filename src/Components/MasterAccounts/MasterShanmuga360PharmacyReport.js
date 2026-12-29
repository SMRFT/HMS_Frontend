import React, { useState, useEffect, useCallback } from "react";
import styled from "styled-components";
import { DatePicker, Input, Button, Select, Table, Tag, Card, Statistic, Row, Col } from "antd";
import { Search, Download, Printer, RefreshCw, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import apiRequest from "../../Auth/apiRequest";
import { fetchCachedOutlets } from "./masterAccountsHelper";

const { RangePicker } = DatePicker;
const { Option } = Select;

const PageWrap = styled.div`
    padding: 20px 24px;
    background: #f8fafc;
    min-height: 100vh;
`;

const HeaderRow = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 18px;

    h2 {
        margin: 0;
        font-size: 1.4rem;
        font-weight: 800;
        color: #0f172a;
    }
    p {
        margin: 2px 0 0;
        font-size: 0.85rem;
        color: #64748b;
    }
`;

const FilterBar = styled.div`
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 14px 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    margin-bottom: 16px;
`;

const fmt = (val) =>
    Number(val || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const MasterShanmuga360PharmacyReport = ({
    isModalView = false,
    startDate,
    endDate,
    initialStartDate,
    initialEndDate,
    outlet,
    initialOutlet,
}) => {
    const navigate = useNavigate();
    const HmsBaseUrl = (process.env.REACT_APP_BACKEND_HMS_BASE_URL || "").replace(/\/$/, "") + "/";

    const [dateRange, setDateRange] = useState([
        dayjs(startDate || initialStartDate || dayjs().startOf("month").format("YYYY-MM-DD")),
        dayjs(endDate || initialEndDate || dayjs().format("YYYY-MM-DD")),
    ]);
    const [selectedOutlet, setSelectedOutlet] = useState(outlet || initialOutlet || "all");
    const [outletsList, setOutletsList] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(false);
    const [rows, setRows] = useState([]);
    const [summary, setSummary] = useState({
        total_bills: 0,
        total_gross: 0,
        total_discount: 0,
        total_cgst: 0,
        total_sgst: 0,
        total_net: 0,
        total_cash: 0,
        total_bank: 0,
        total_credit: 0,
    });

    useEffect(() => {
        fetchCachedOutlets(HmsBaseUrl).then((list) => setOutletsList(Array.isArray(list) ? list : []));
    }, [HmsBaseUrl]);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const fromStr = dateRange?.[0]?.format("YYYY-MM-DD") || "";
            const toStr = dateRange?.[1]?.format("YYYY-MM-DD") || "";
            const qs = new URLSearchParams({
                from_date: fromStr,
                to_date: toStr,
                outlet_code: selectedOutlet || "all",
                status: statusFilter || "all",
                search: searchTerm || "",
            }).toString();

            const res = await apiRequest(`${HmsBaseUrl}master-accounts/op-pharmacy-shanmuga360/?${qs}`, "GET");
            const payload = res?.data?.success !== undefined ? res.data : res;
            if (payload && payload.success) {
                setRows(Array.isArray(payload.data) ? payload.data : []);
                if (payload.summary) setSummary(payload.summary);
            } else {
                setRows([]);
            }
        } catch (err) {
            console.error("Failed loading Shanmuga 360 OP Pharmacy report:", err);
            setRows([]);
        } finally {
            setLoading(false);
        }
    }, [HmsBaseUrl, dateRange, selectedOutlet, statusFilter, searchTerm]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleExportExcel = () => {
        if (!rows.length) return;
        const excelRows = rows.map((r, i) => ({
            "Sl No": i + 1,
            "Bill No": r.bill_no,
            "Bill Date": r.bill_date,
            "UHID": r.uhid,
            "Patient Name": r.patient_name,
            "Doctor": r.doctor_name,
            "Outlet": r.outlet_code,
            "Shift No": r.shift_no,
            "Status": r.billing_status,
            "Payment Mode": r.payment_mode,
            "Gross (Rs.)": r.gross_amount,
            "Discount (Rs.)": r.discount_amount,
            "CGST (Rs.)": r.cgst_amount,
            "SGST (Rs.)": r.sgst_amount,
            "Round Off (Rs.)": r.round_off,
            "Net Amount (Rs.)": r.net_amount,
            "Cash (Rs.)": r.cash_amount,
            "Card/Bank (Rs.)": r.bank_amount,
            "Credit (Rs.)": r.credit_amount,
        }));
        const ws = XLSX.utils.json_to_sheet(excelRows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Shanmuga 360 Pharmacy");
        XLSX.writeFile(wb, `OP_Pharmacy_Shanmuga360_${dayjs().format("YYYYMMDD")}.xlsx`);
    };

    const handlePrint = () => {
        const fromStr = dateRange?.[0]?.format("DD/MM/YYYY") || "";
        const toStr = dateRange?.[1]?.format("DD/MM/YYYY") || "";
        const bodyRows = rows
            .map(
                (r, idx) => `
            <tr>
                <td>${idx + 1}</td>
                <td>${r.bill_no}</td>
                <td>${r.bill_date}</td>
                <td>${r.uhid}</td>
                <td>${r.patient_name}</td>
                <td>${r.doctor_name}</td>
                <td>${r.payment_mode}</td>
                <td style="text-align:right;">${fmt(r.gross_amount)}</td>
                <td style="text-align:right;">${fmt(r.cgst_amount)}</td>
                <td style="text-align:right;">${fmt(r.sgst_amount)}</td>
                <td style="text-align:right;"><strong>${fmt(r.net_amount)}</strong></td>
            </tr>`
            )
            .join("");

        const html = `
            <html>
                <head>
                    <title>OP Pharmacy - Shanmuga 360 Report</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 24px; color: #0f172a; font-size: 12px; }
                        .hdr { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 14px; }
                        .hdr h2 { margin: 0; font-size: 18px; }
                        .hdr p { margin: 4px 0 0; font-weight: bold; }
                        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                        th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
                        th { background: #f1f5f9; font-weight: 700; }
                        .tot { background: #e2e8f0; font-weight: bold; }
                    </style>
                </head>
                <body>
                    <div class="hdr">
                        <h2>SHANMUGA HOSPITAL LIMITED</h2>
                        <p>OP Pharmacy — Shanmuga 360 Report (${fromStr} to ${toStr})</p>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>#</th><th>Bill No</th><th>Date</th><th>UHID</th><th>Patient</th><th>Doctor</th><th>Mode</th>
                                <th style="text-align:right;">Gross</th><th style="text-align:right;">CGST</th><th style="text-align:right;">SGST</th><th style="text-align:right;">Net</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${bodyRows}
                            <tr class="tot">
                                <td colspan="7" style="text-align:right;">Grand Total (${summary.total_bills} Bills):</td>
                                <td style="text-align:right;">${fmt(summary.total_gross)}</td>
                                <td style="text-align:right;">${fmt(summary.total_cgst)}</td>
                                <td style="text-align:right;">${fmt(summary.total_sgst)}</td>
                                <td style="text-align:right;">${fmt(summary.total_net)}</td>
                            </tr>
                        </tbody>
                    </table>
                </body>
            </html>`;

        const iframe = document.createElement("iframe");
        iframe.style.position = "fixed";
        iframe.style.width = "0";
        iframe.style.height = "0";
        iframe.style.border = "0";
        document.body.appendChild(iframe);
        const doc = iframe.contentWindow?.document || iframe.contentDocument;
        doc.open();
        doc.write(html);
        doc.close();
        setTimeout(() => {
            try {
                iframe.contentWindow?.focus();
                iframe.contentWindow?.print();
            } finally {
                setTimeout(() => iframe.parentNode?.removeChild(iframe), 1000);
            }
        }, 150);
    };

    const columns = [
        { title: "#", key: "sl", width: 55, render: (_, __, i) => i + 1 },
        { title: "Bill No", dataIndex: "bill_no", key: "bill_no", render: (v) => <strong>{v}</strong> },
        { title: "Bill Date", dataIndex: "bill_date", key: "bill_date" },
        { title: "UHID", dataIndex: "uhid", key: "uhid" },
        { title: "Patient Name", dataIndex: "patient_name", key: "patient_name" },
        { title: "Doctor", dataIndex: "doctor_name", key: "doctor_name" },
        { title: "Outlet", dataIndex: "outlet_code", key: "outlet_code" },
        {
            title: "Status",
            dataIndex: "billing_status",
            key: "billing_status",
            render: (v) => <Tag color={String(v).toLowerCase() === "paid" ? "green" : "orange"}>{v}</Tag>,
        },
        { title: "Mode", dataIndex: "payment_mode", key: "payment_mode" },
        { title: "Gross", dataIndex: "gross_amount", key: "gross_amount", align: "right", render: (v) => fmt(v) },
        { title: "CGST", dataIndex: "cgst_amount", key: "cgst_amount", align: "right", render: (v) => fmt(v) },
        { title: "SGST", dataIndex: "sgst_amount", key: "sgst_amount", align: "right", render: (v) => fmt(v) },
        {
            title: "Net Amount",
            dataIndex: "net_amount",
            key: "net_amount",
            align: "right",
            render: (v) => <strong style={{ color: "#0f766e" }}>₹{fmt(v)}</strong>,
        },
    ];

    return (
        <PageWrap style={isModalView ? { padding: "12px", minHeight: "auto" } : undefined}>
            {!isModalView && (
                <HeaderRow>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <Button icon={<ArrowLeft size={16} />} onClick={() => navigate(-1)}>
                            Back
                        </Button>
                        <div>
                            <h2>OP Pharmacy — Shanmuga 360 Report</h2>
                            <p>Separate report for hospital_pharmacybilling records flagged with is_shanmuga360: true</p>
                        </div>
                    </div>
                </HeaderRow>
            )}

            <FilterBar>
                <RangePicker value={dateRange} onChange={(val) => val && setDateRange(val)} format="YYYY-MM-DD" />
                <Select value={selectedOutlet} onChange={setSelectedOutlet} style={{ width: 190 }}>
                    <Option value="all">All Outlets</Option>
                    {outletsList.map((o) => (
                        <Option key={o.outlet_code} value={o.outlet_code}>
                            {o.outlet_name || o.outlet_code}
                        </Option>
                    ))}
                </Select>
                <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 140 }}>
                    <Option value="all">All Active</Option>
                    <Option value="Paid">Paid</Option>
                    <Option value="Pending">Pending</Option>
                    <Option value="Completed">Completed</Option>
                </Select>
                <Input
                    placeholder="Search bill, UHID, patient..."
                    prefix={<Search size={14} color="#94a3b8" />}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: 220 }}
                    allowClear
                />
                <Button type="primary" icon={<RefreshCw size={14} />} onClick={fetchData} loading={loading}>
                    Refresh
                </Button>
                <Button icon={<Download size={14} />} onClick={handleExportExcel} disabled={!rows.length}>
                    Excel
                </Button>
                <Button icon={<Printer size={14} />} onClick={handlePrint} disabled={!rows.length}>
                    Print
                </Button>
            </FilterBar>

            <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
                <Col xs={12} sm={6} md={4}>
                    <Card size="small"><Statistic title="Total Bills" value={summary.total_bills} /></Card>
                </Col>
                <Col xs={12} sm={6} md={5}>
                    <Card size="small"><Statistic title="Gross (₹)" value={summary.total_gross} precision={2} /></Card>
                </Col>
                <Col xs={12} sm={6} md={5}>
                    <Card size="small"><Statistic title="CGST + SGST (₹)" value={Number(summary.total_cgst || 0) + Number(summary.total_sgst || 0)} precision={2} /></Card>
                </Col>
                <Col xs={12} sm={6} md={5}>
                    <Card size="small"><Statistic title="Cash (₹)" value={summary.total_cash} precision={2} /></Card>
                </Col>
                <Col xs={12} sm={6} md={5}>
                    <Card size="small"><Statistic title="Net Amount (₹)" value={summary.total_net} precision={2} valueStyle={{ color: "#0f766e", fontWeight: 700 }} /></Card>
                </Col>
            </Row>

            <Table
                rowKey="bill_no"
                columns={columns}
                dataSource={rows}
                loading={loading}
                size="small"
                bordered
                scroll={{ x: 1100 }}
                pagination={{ pageSize: 25, showSizeChanger: true }}
                expandable={{
                    expandedRowRender: (record) => (
                        <div style={{ padding: "6px 12px" }}>
                            <strong>Medicine Particulars ({record.items_count || 0}):</strong>
                            <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 6, fontSize: 12 }}>
                                <thead>
                                    <tr style={{ background: "#f1f5f9" }}>
                                        <th style={{ padding: 6, border: "1px solid #e2e8f0" }}>Item</th>
                                        <th style={{ padding: 6, border: "1px solid #e2e8f0" }}>Batch</th>
                                        <th style={{ padding: 6, border: "1px solid #e2e8f0", textAlign: "right" }}>Qty</th>
                                        <th style={{ padding: 6, border: "1px solid #e2e8f0", textAlign: "right" }}>Price</th>
                                        <th style={{ padding: 6, border: "1px solid #e2e8f0", textAlign: "right" }}>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(record.items || []).map((it, idx) => (
                                        <tr key={idx}>
                                            <td style={{ padding: 6, border: "1px solid #e2e8f0" }}>{it.item_name || it.itemName || "-"}</td>
                                            <td style={{ padding: 6, border: "1px solid #e2e8f0" }}>{it.batch_number || it.batch || "-"}</td>
                                            <td style={{ padding: 6, border: "1px solid #e2e8f0", textAlign: "right" }}>{it.qty ?? it.quantity ?? 0}</td>
                                            <td style={{ padding: 6, border: "1px solid #e2e8f0", textAlign: "right" }}>{fmt(it.price)}</td>
                                            <td style={{ padding: 6, border: "1px solid #e2e8f0", textAlign: "right" }}>{fmt(it.total ?? it.calculated_price)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ),
                }}
            />
        </PageWrap>
    );
};

export default MasterShanmuga360PharmacyReport;
