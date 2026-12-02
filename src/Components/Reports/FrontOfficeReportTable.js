import React, { useState, useEffect, useCallback, useMemo } from "react";
import styled from "styled-components";
import dayjs from "dayjs";
import { Spin } from "antd";
import { Search, RefreshCw } from "lucide-react";
import apiRequest from "../../Auth/apiRequest";
import { toast } from "react-toastify";

const ReportWrap = styled.div`
  background: #ffffff;
  color: #0f172a;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
  padding: 16px 20px;

  @media print {
    padding: 0;
  }
`;

const PrintHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  border-bottom: 2px solid #0d9488;
  padding-bottom: 10px;
  margin-bottom: 14px;

  h2 {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 800;
    color: #0f172a;
  }
  .meta {
    font-size: 0.78rem;
    color: #475569;
    margin-top: 3px;
  }
  .right-meta {
    text-align: right;
    font-size: 0.75rem;
    color: #64748b;
  }
`;

const SummaryStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
  margin-bottom: 14px;
`;

const KpiBox = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-left: 3px solid ${p => p.$color || "#0d9488"};
  border-radius: 6px;
  padding: 8px 12px;

  .lbl {
    font-size: 0.68rem;
    font-weight: 700;
    text-transform: uppercase;
    color: #64748b;
    letter-spacing: 0.04em;
  }
  .val {
    font-size: 1rem;
    font-weight: 800;
    color: #0f172a;
    margin-top: 2px;
  }
`;

const ToolBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  flex-wrap: wrap;

  @media print {
    display: none !important;
  }
`;

const SearchBox = styled.div`
  position: relative;
  width: 280px;
  max-width: 100%;

  svg {
    position: absolute;
    left: 10px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
  }
  input {
    width: 100%;
    height: 34px;
    padding: 0 10px 0 32px;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    font-size: 0.8rem;
    outline: none;
    &:focus {
      border-color: #0d9488;
    }
  }
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.76rem;

  th {
    background: #f1f5f9;
    color: #1e293b;
    font-weight: 700;
    text-align: left;
    padding: 7px 8px;
    border: 1px solid #cbd5e1;
    white-space: nowrap;
  }
  td {
    padding: 6px 8px;
    border: 1px solid #e2e8f0;
    color: #334155;
    vertical-align: middle;
  }
  tbody tr:nth-child(even) {
    background: #f8fafc;
  }
  tfoot td {
    background: #f0fdfa;
    font-weight: 800;
    color: #0f172a;
    border: 1px solid #99f6e4;
    padding: 7px 8px;
  }
`;

const Pill = styled.span`
  display: inline-block;
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 0.68rem;
  font-weight: 700;
  background: ${p => p.$bg || "#f1f5f9"};
  color: ${p => p.$color || "#334155"};
`;

const fmtRs = (v) => `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const FrontOfficeReportTable = ({
  reportType,
  title,
  dateRange,
  doctorName = "all",
  visitType = "all",
  deptType = "all",
  stream = "all",
  paymentMode = "all",
}) => {
  const HMS_BASE_URL = process.env.REACT_APP_BACKEND_HMS_BASE_URL;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const startStr = dateRange?.[0] ? dayjs(dateRange[0]).format("YYYY-MM-DD") : dayjs().startOf("month").format("YYYY-MM-DD");
  const endStr = dateRange?.[1] ? dayjs(dateRange[1]).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD");

  const fetchData = useCallback(async () => {
    if (!reportType) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        report_type: reportType,
        start_date: startStr,
        end_date: endStr,
        doctor_name: doctorName || "all",
        visit_type: visitType || "all",
        dept_type: deptType || "all",
        stream: stream || "all",
        payment_mode: paymentMode || "all",
      });
      const res = await apiRequest(`${HMS_BASE_URL}front-office-reports/?${params.toString()}`, "GET");
      if (res.success && Array.isArray(res.data)) {
        setRows(res.data);
      } else if (Array.isArray(res)) {
        setRows(res);
      } else {
        setRows([]);
        if (res.error) toast.error(res.error);
      }
    } catch (err) {
      console.error("FrontOfficeReportTable fetch error:", err);
      toast.error("Failed to fetch report data");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [HMS_BASE_URL, reportType, startStr, endStr, doctorName, visitType, deptType, stream, paymentMode]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter(r =>
      Object.values(r).some(v => v !== null && v !== undefined && String(v).toLowerCase().includes(q))
    );
  }, [rows, search]);

  const kpis = useMemo(() => {
    if (reportType === "daily_investigation_count") {
      const bills = filtered.reduce((s, r) => s + Number(r.bill_count || 0), 0);
      const tests = filtered.reduce((s, r) => s + Number(r.test_count || 0), 0);
      const cash = filtered.reduce((s, r) => s + Number(r.cash_amount || 0), 0);
      const credit = filtered.reduce((s, r) => s + Number(r.credit_amount || 0), 0);
      const total = filtered.reduce((s, r) => s + Number(r.total_amount || 0), 0);
      return [
        { label: "Total Bills", value: bills, color: "#0d9488" },
        { label: "Total Tests", value: tests, color: "#2563eb" },
        { label: "Cash Collection", value: fmtRs(cash), color: "#059669" },
        { label: "Credit / Non-Cash", value: fmtRs(credit), color: "#7c3aed" },
        { label: "Total Amount", value: fmtRs(total), color: "#0f172a" },
      ];
    }
    if (reportType === "cash_and_credit_records") {
      const cash = filtered.reduce((s, r) => s + Number(r.cash_amount || 0), 0);
      const credit = filtered.reduce((s, r) => s + Number(r.credit_amount || 0), 0);
      const total = filtered.reduce((s, r) => s + Number(r.total_amount || 0), 0);
      return [
        { label: "Total Bills", value: filtered.length, color: "#0d9488" },
        { label: "Total Cash", value: fmtRs(cash), color: "#059669" },
        { label: "Total Credit / Card / UPI", value: fmtRs(credit), color: "#7c3aed" },
        { label: "Grand Total", value: fmtRs(total), color: "#0f172a" },
      ];
    }
    if (reportType === "op_pharmacy_bills") {
      const cash = filtered.reduce((s, r) => s + Number(r.cash_amount || 0), 0);
      const credit = filtered.reduce((s, r) => s + Number(r.credit_amount || 0), 0);
      const net = filtered.reduce((s, r) => s + Number(r.net_amount || 0), 0);
      return [
        { label: "OP Pharmacy Bills", value: filtered.length, color: "#0d9488" },
        { label: "Cash Sales", value: fmtRs(cash), color: "#059669" },
        { label: "Credit / Card / UPI", value: fmtRs(credit), color: "#7c3aed" },
        { label: "Net Sales", value: fmtRs(net), color: "#0f172a" },
      ];
    }
    if (reportType === "op_patients") {
      const tot = filtered.reduce((s, r) => s + Number(r.total_fees || 0), 0);
      return [
        { label: "Total Visits", value: filtered.length, color: "#0d9488" },
        { label: "Total Fees", value: fmtRs(tot), color: "#059669" },
      ];
    }
    if (reportType === "discharge_register") {
      const tot = filtered.reduce((s, r) => s + Number(r.net_amount || 0), 0);
      return [
        { label: "Discharges", value: filtered.length, color: "#e11d48" },
        { label: "Total Net Amount", value: fmtRs(tot), color: "#059669" },
      ];
    }
    if (reportType === "doctor_wise_ip_collection") {
      const tot = filtered.reduce((s, r) => s + Number(r.total_collection || 0), 0);
      return [
        { label: "Doctors", value: filtered.length, color: "#0d9488" },
        { label: "Total IP Collection", value: fmtRs(tot), color: "#059669" },
      ];
    }
    return [{ label: "Total Records", value: filtered.length, color: "#0d9488" }];
  }, [reportType, filtered]);

  const renderTable = () => {
    if (loading) {
      return (
        <div style={{ padding: 60, textAlign: "center" }}>
          <Spin size="large" />
          <div style={{ marginTop: 12, color: "#64748b", fontWeight: 600 }}>Loading {title}...</div>
        </div>
      );
    }
    if (filtered.length === 0) {
      return (
        <div style={{ padding: 50, textAlign: "center", color: "#64748b" }}>
          No records found for {dayjs(startStr).format("DD/MM/YYYY")} to {dayjs(endStr).format("DD/MM/YYYY")}.
        </div>
      );
    }

    if (reportType === "daily_investigation_count") {
      const totBills = filtered.reduce((s, r) => s + Number(r.bill_count || 0), 0);
      const totTests = filtered.reduce((s, r) => s + Number(r.test_count || 0), 0);
      const totLab = filtered.reduce((s, r) => s + Number(r.lab_count || 0), 0);
      const totRad = filtered.reduce((s, r) => s + Number(r.radiology_count || 0), 0);
      const totOther = filtered.reduce((s, r) => s + Number(r.other_count || 0), 0);
      const totCash = filtered.reduce((s, r) => s + Number(r.cash_amount || 0), 0);
      const totCredit = filtered.reduce((s, r) => s + Number(r.credit_amount || 0), 0);
      const totAmt = filtered.reduce((s, r) => s + Number(r.total_amount || 0), 0);

      return (
        <StyledTable>
          <thead>
            <tr>
              <th>#</th>
              <th>Date</th>
              <th style={{ textAlign: "right" }}>Bills</th>
              <th style={{ textAlign: "right" }}>Total Tests</th>
              <th style={{ textAlign: "right" }}>Lab</th>
              <th style={{ textAlign: "right" }}>Radiology</th>
              <th style={{ textAlign: "right" }}>Other</th>
              <th style={{ textAlign: "right" }}>Cash (₹)</th>
              <th style={{ textAlign: "right" }}>Credit/Card/UPI (₹)</th>
              <th style={{ textAlign: "right" }}>Total (₹)</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={r.date || i}>
                <td>{i + 1}</td>
                <td style={{ fontWeight: 700 }}>{r.date ? dayjs(r.date).format("DD-MM-YYYY") : "-"}</td>
                <td style={{ textAlign: "right" }}>{r.bill_count}</td>
                <td style={{ textAlign: "right", fontWeight: 700 }}>{r.test_count}</td>
                <td style={{ textAlign: "right" }}>{r.lab_count}</td>
                <td style={{ textAlign: "right" }}>{r.radiology_count}</td>
                <td style={{ textAlign: "right" }}>{r.other_count}</td>
                <td style={{ textAlign: "right", color: "#059669" }}>{fmtRs(r.cash_amount)}</td>
                <td style={{ textAlign: "right", color: "#7c3aed" }}>{fmtRs(r.credit_amount)}</td>
                <td style={{ textAlign: "right", fontWeight: 700 }}>{fmtRs(r.total_amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2}>TOTAL</td>
              <td style={{ textAlign: "right" }}>{totBills}</td>
              <td style={{ textAlign: "right" }}>{totTests}</td>
              <td style={{ textAlign: "right" }}>{totLab}</td>
              <td style={{ textAlign: "right" }}>{totRad}</td>
              <td style={{ textAlign: "right" }}>{totOther}</td>
              <td style={{ textAlign: "right" }}>{fmtRs(totCash)}</td>
              <td style={{ textAlign: "right" }}>{fmtRs(totCredit)}</td>
              <td style={{ textAlign: "right" }}>{fmtRs(totAmt)}</td>
            </tr>
          </tfoot>
        </StyledTable>
      );
    }

    if (reportType === "cash_and_credit_records") {
      const totCash = filtered.reduce((s, r) => s + Number(r.cash_amount || 0), 0);
      const totCredit = filtered.reduce((s, r) => s + Number(r.credit_amount || 0), 0);
      const totAmt = filtered.reduce((s, r) => s + Number(r.total_amount || 0), 0);

      return (
        <StyledTable>
          <thead>
            <tr>
              <th>#</th>
              <th>Date &amp; Time</th>
              <th>Bill No</th>
              <th>Department / Stream</th>
              <th>UHID</th>
              <th>Patient Name</th>
              <th>Mode</th>
              <th style={{ textAlign: "right" }}>Cash (₹)</th>
              <th style={{ textAlign: "right" }}>Credit/Non-Cash (₹)</th>
              <th style={{ textAlign: "right" }}>Total (₹)</th>
              <th>Cashier</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={`${r.bill_no}-${i}`}>
                <td>{i + 1}</td>
                <td>{r.date ? dayjs(r.date).format("DD-MM-YYYY HH:mm") : "-"}</td>
                <td style={{ fontFamily: "monospace", fontWeight: 700 }}>{r.bill_no}</td>
                <td><Pill $bg="#eff6ff" $color="#1d4ed8">{r.stream}</Pill></td>
                <td style={{ fontFamily: "monospace" }}>{r.uhid || "-"}</td>
                <td style={{ fontWeight: 600 }}>{r.patient_name || "N/A"}</td>
                <td>
                  <Pill
                    $bg={r.cash_amount > 0 && r.credit_amount === 0 ? "#dcfce7" : "#f3e8ff"}
                    $color={r.cash_amount > 0 && r.credit_amount === 0 ? "#15803d" : "#6b21a8"}
                  >
                    {r.payment_mode}
                  </Pill>
                </td>
                <td style={{ textAlign: "right", color: "#059669" }}>{fmtRs(r.cash_amount)}</td>
                <td style={{ textAlign: "right", color: "#7c3aed" }}>{fmtRs(r.credit_amount)}</td>
                <td style={{ textAlign: "right", fontWeight: 700 }}>{fmtRs(r.total_amount)}</td>
                <td>{r.cashier || "-"}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={7}>TOTAL ({filtered.length} Bills)</td>
              <td style={{ textAlign: "right" }}>{fmtRs(totCash)}</td>
              <td style={{ textAlign: "right" }}>{fmtRs(totCredit)}</td>
              <td style={{ textAlign: "right" }}>{fmtRs(totAmt)}</td>
              <td></td>
            </tr>
          </tfoot>
        </StyledTable>
      );
    }

    if (reportType === "op_pharmacy_bills") {
      const totGross = filtered.reduce((s, r) => s + Number(r.gross_amount || 0), 0);
      const totDisc = filtered.reduce((s, r) => s + Number(r.discount_amount || 0), 0);
      const totTax = filtered.reduce((s, r) => s + Number(r.tax_amount || 0), 0);
      const totNet = filtered.reduce((s, r) => s + Number(r.net_amount || 0), 0);

      return (
        <StyledTable>
          <thead>
            <tr>
              <th>#</th>
              <th>Bill No</th>
              <th>Date &amp; Time</th>
              <th>UHID</th>
              <th>Patient Name</th>
              <th>Doctor</th>
              <th>Payment Mode</th>
              <th style={{ textAlign: "right" }}>Gross (₹)</th>
              <th style={{ textAlign: "right" }}>Disc (₹)</th>
              <th style={{ textAlign: "right" }}>Tax (₹)</th>
              <th style={{ textAlign: "right" }}>Net (₹)</th>
              <th>Status</th>
              <th>Cashier</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={`${r.bill_no}-${i}`}>
                <td>{i + 1}</td>
                <td style={{ fontFamily: "monospace", fontWeight: 700 }}>{r.bill_no}</td>
                <td>{r.bill_date ? dayjs(r.bill_date).format("DD-MM-YYYY HH:mm") : "-"}</td>
                <td style={{ fontFamily: "monospace" }}>{r.uhid}</td>
                <td style={{ fontWeight: 600 }}>{r.patient_name}</td>
                <td>{r.doctor_name || "-"}</td>
                <td>
                  <Pill
                    $bg={r.cash_amount > 0 && r.credit_amount === 0 ? "#dcfce7" : "#f3e8ff"}
                    $color={r.cash_amount > 0 && r.credit_amount === 0 ? "#15803d" : "#6b21a8"}
                  >
                    {r.payment_mode}
                  </Pill>
                </td>
                <td style={{ textAlign: "right" }}>{fmtRs(r.gross_amount)}</td>
                <td style={{ textAlign: "right" }}>{fmtRs(r.discount_amount)}</td>
                <td style={{ textAlign: "right" }}>{fmtRs(r.tax_amount)}</td>
                <td style={{ textAlign: "right", fontWeight: 700, color: "#0d9488" }}>{fmtRs(r.net_amount)}</td>
                <td><Pill $bg="#f1f5f9" $color="#334155">{r.billing_status}</Pill></td>
                <td>{r.cashier || "-"}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={7}>TOTAL ({filtered.length} Bills)</td>
              <td style={{ textAlign: "right" }}>{fmtRs(totGross)}</td>
              <td style={{ textAlign: "right" }}>{fmtRs(totDisc)}</td>
              <td style={{ textAlign: "right" }}>{fmtRs(totTax)}</td>
              <td style={{ textAlign: "right" }}>{fmtRs(totNet)}</td>
              <td colSpan={2}></td>
            </tr>
          </tfoot>
        </StyledTable>
      );
    }

    if (reportType === "op_patients") {
      const tot = filtered.reduce((s, r) => s + Number(r.total_fees || 0), 0);
      return (
        <StyledTable>
          <thead>
            <tr>
              <th>#</th>
              <th>UHID</th>
              <th>Type</th>
              <th>Bill No</th>
              <th>Patient Name</th>
              <th>Age/Gen</th>
              <th>Mobile</th>
              <th>Visit Date</th>
              <th style={{ textAlign: "right" }}>Reg (₹)</th>
              <th style={{ textAlign: "right" }}>Consult (₹)</th>
              <th style={{ textAlign: "right" }}>Total (₹)</th>
              <th>Doctor</th>
              <th>Referred By</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={r._id || `${r.bill_number}-${i}`}>
                <td>{i + 1}</td>
                <td style={{ fontFamily: "monospace" }}>{r.uhid || "-"}</td>
                <td><Pill $bg={r.reg_type === "NEW" ? "#dcfce7" : "#dbeafe"} $color={r.reg_type === "NEW" ? "#15803d" : "#1d4ed8"}>{r.reg_type || (r.is_new ? "NEW" : "RENEW")}</Pill></td>
                <td style={{ fontFamily: "monospace" }}>{r.bill_number || "-"}</td>
                <td style={{ fontWeight: 600 }}>{r.patient_name || `${r.firstName || ""} ${r.lastName || ""}`.trim() || "N/A"}</td>
                <td>{`${r.age || "-"}/${r.gender || "-"}`}</td>
                <td>{r.mobilePhone || "-"}</td>
                <td>{r.created_date ? dayjs(r.created_date).format("DD-MM-YYYY HH:mm") : "-"}</td>
                <td style={{ textAlign: "right" }}>{fmtRs(r.registration_fee)}</td>
                <td style={{ textAlign: "right" }}>{fmtRs(r.consulting_fee)}</td>
                <td style={{ textAlign: "right", fontWeight: 700 }}>{fmtRs(r.total_fees)}</td>
                <td>{r.doctorName || "N/A"}</td>
                <td>{r.referredBy || "Direct"}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={10}>TOTAL ({filtered.length} Visits)</td>
              <td style={{ textAlign: "right" }}>{fmtRs(tot)}</td>
              <td colSpan={2}></td>
            </tr>
          </tfoot>
        </StyledTable>
      );
    }

    if (reportType === "referred_patients") {
      return (
        <StyledTable>
          <thead>
            <tr>
              <th>#</th>
              <th>UHID</th>
              <th>Type</th>
              <th>Patient Name</th>
              <th>Age / Gender</th>
              <th>Mobile</th>
              <th>Reg Date</th>
              <th>Referred By</th>
              <th>Consulting Doctor</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={r._id || i}>
                <td>{i + 1}</td>
                <td style={{ fontFamily: "monospace" }}>{r.uhid || "-"}</td>
                <td>{r.reg_type || (r.is_new ? "NEW" : "RENEW")}</td>
                <td style={{ fontWeight: 600 }}>{r.patient_name || `${r.firstName || ""} ${r.lastName || ""}`.trim() || "N/A"}</td>
                <td>{`${r.age || "-"}/${r.gender || "-"}`}</td>
                <td>{r.mobilePhone || "-"}</td>
                <td>{r.created_date ? dayjs(r.created_date).format("DD-MM-YYYY") : r.registration_date || "-"}</td>
                <td>{r.referredBy || "Direct"}</td>
                <td>{r.doctorName || "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </StyledTable>
      );
    }

    if (reportType === "admission_register" || reportType === "doctor_wise_admission") {
      return (
        <StyledTable>
          <thead>
            <tr>
              <th>#</th>
              <th>IP Number</th>
              <th>UHID</th>
              <th>Patient Name</th>
              <th>Admission Date</th>
              <th>Room / Bed</th>
              <th>Admitting Doctor</th>
              <th>Reason for Admission</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={r._id || i}>
                <td>{i + 1}</td>
                <td style={{ fontFamily: "monospace", fontWeight: 700 }}>{r.ipNumber || "-"}</td>
                <td style={{ fontFamily: "monospace" }}>{r.uhid || "-"}</td>
                <td style={{ fontWeight: 600 }}>{r.patient_name || `${r.firstName || ""} ${r.lastName || ""}`.trim() || "N/A"}</td>
                <td>{r.admissionDateTime ? dayjs(r.admissionDateTime).format("DD-MM-YYYY HH:mm") : "-"}</td>
                <td>{r.roomNo || "-"} / {r.bedNo || "-"}</td>
                <td>{r.admittingDoctor || "N/A"}</td>
                <td>{r.reasonForAdmission || "-"}</td>
              </tr>
            ))}
          </tbody>
        </StyledTable>
      );
    }

    if (reportType === "discharge_register") {
      const tot = filtered.reduce((s, r) => s + Number(r.net_amount || 0), 0);
      return (
        <StyledTable>
          <thead>
            <tr>
              <th>#</th>
              <th>IP No</th>
              <th>UHID</th>
              <th>Patient Name</th>
              <th>Age/Gen</th>
              <th>Mobile</th>
              <th>Admit Date</th>
              <th>Discharge Date</th>
              <th>Doctor</th>
              <th>Bill No</th>
              <th style={{ textAlign: "right" }}>Net Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={`${r.ipNo}-${i}`}>
                <td>{i + 1}</td>
                <td style={{ fontFamily: "monospace", fontWeight: 700 }}>{r.ipNo || "-"}</td>
                <td style={{ fontFamily: "monospace" }}>{r.uhid || "-"}</td>
                <td style={{ fontWeight: 600 }}>{r.patient_name || "N/A"}</td>
                <td>{`${r.age || "-"}/${r.gender || "-"}`}</td>
                <td>{r.mobile || "-"}</td>
                <td>{r.admission_date ? dayjs(r.admission_date).format("DD-MM-YYYY") : "-"}</td>
                <td>{r.dod ? dayjs(r.dod).format("DD-MM-YYYY HH:mm") : "-"}</td>
                <td>{r.admitting_doctor || "N/A"}</td>
                <td style={{ fontFamily: "monospace" }}>{r.bill_no || "-"}</td>
                <td style={{ textAlign: "right", fontWeight: 700 }}>{fmtRs(r.net_amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={10}>TOTAL ({filtered.length} Discharges)</td>
              <td style={{ textAlign: "right" }}>{fmtRs(tot)}</td>
            </tr>
          </tfoot>
        </StyledTable>
      );
    }

    if (reportType === "doctor_wise_ip_collection") {
      const tot = filtered.reduce((s, r) => s + Number(r.total_collection || 0), 0);
      return (
        <StyledTable>
          <thead>
            <tr>
              <th>#</th>
              <th>Doctor Name</th>
              <th style={{ textAlign: "right" }}>Patient Count</th>
              <th style={{ textAlign: "right" }}>Bill Count</th>
              <th style={{ textAlign: "right" }}>Total IP Collection (₹)</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={`${r.doctor_name}-${i}`}>
                <td>{i + 1}</td>
                <td style={{ fontWeight: 700 }}>{r.doctor_name || "N/A"}</td>
                <td style={{ textAlign: "right" }}>{r.patient_count || 0}</td>
                <td style={{ textAlign: "right" }}>{r.bill_count || 0}</td>
                <td style={{ textAlign: "right", fontWeight: 700 }}>{fmtRs(r.total_collection)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4}>TOTAL</td>
              <td style={{ textAlign: "right" }}>{fmtRs(tot)}</td>
            </tr>
          </tfoot>
        </StyledTable>
      );
    }

    if (reportType === "new_born_babies") {
      return (
        <StyledTable>
          <thead>
            <tr>
              <th>#</th>
              <th>Baby UHID</th>
              <th>Baby Name</th>
              <th>Mother UHID</th>
              <th>Birth Date</th>
              <th>Birth Time</th>
              <th>Weight (kg)</th>
              <th>Gender</th>
              <th>Pediatrician</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={r._id || i}>
                <td>{i + 1}</td>
                <td style={{ fontFamily: "monospace" }}>{r.uhid || "-"}</td>
                <td style={{ fontWeight: 600 }}>{`${r.firstName || ""} ${r.lastName || ""}`.trim() || `Baby of ${r.mothers_uhid_no || "Mother"}`}</td>
                <td style={{ fontFamily: "monospace" }}>{r.mothers_uhid_no || "-"}</td>
                <td>{r.created_date ? dayjs(r.created_date).format("DD-MM-YYYY") : r.registration_date || "-"}</td>
                <td>{`${r.birth_time || ""} ${r.birth_time_am_pm || ""}`.trim() || "-"}</td>
                <td>{r.weight ? `${r.weight} kg` : "-"}</td>
                <td>{r.gender || "-"}</td>
                <td>{r.pediatrician_responsible || "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </StyledTable>
      );
    }

    return null;
  };

  return (
    <ReportWrap>
      <PrintHeader>
        <div>
          <h2>{title}</h2>
          <div className="meta">
            Period: <strong>{dayjs(startStr).format("DD/MM/YYYY")}</strong> to <strong>{dayjs(endStr).format("DD/MM/YYYY")}</strong>
          </div>
        </div>
        <div className="right-meta">
          <div>Generated: {dayjs().format("DD/MM/YYYY HH:mm")}</div>
          <div>Records: {filtered.length}</div>
        </div>
      </PrintHeader>

      <SummaryStrip>
        {kpis.map((k, idx) => (
          <KpiBox key={idx} $color={k.color}>
            <div className="lbl">{k.label}</div>
            <div className="val">{k.value}</div>
          </KpiBox>
        ))}
      </SummaryStrip>

      <ToolBar className="no-print">
        <SearchBox>
          <Search size={15} />
          <input
            type="text"
            placeholder="Filter table records..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </SearchBox>
        <button
          type="button"
          onClick={fetchData}
          disabled={loading}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            height: 34,
            padding: "0 12px",
            borderRadius: 6,
            border: "1px solid #cbd5e1",
            background: "#f8fafc",
            color: "#334155",
            fontSize: "0.78rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </ToolBar>

      {renderTable()}
    </ReportWrap>
  );
};

export default FrontOfficeReportTable;
