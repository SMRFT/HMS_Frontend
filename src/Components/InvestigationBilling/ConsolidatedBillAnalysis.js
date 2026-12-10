import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useLocation } from "react-router-dom";
import styled from "styled-components";
import { Spin } from "antd";
import * as XLSX from "xlsx";
import { toast } from "react-toastify";
import {
  Search,
  Printer,
  Download,
  RefreshCw,
  FileText,
  Users,
  X,
  AlertCircle,
} from "lucide-react";
import apiRequest from "../../Auth/apiRequest";
import PatientSearchModal from "../Common/PatientSearchModal";

const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const cleanNum = (val) => {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
};

const fmtAmt = (val) =>
  cleanNum(val).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatINR = (val) => `₹${fmtAmt(val)}`;

const escapeHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const getStatusBadgeStyle = (statusVal, isCancelled) => {
  if (isCancelled || String(statusVal || "").toLowerCase() === "cancelled") {
    return { bg: "#fee2e2", color: "#b91c1c", border: "#fca5a5" };
  }
  const s = String(statusVal || "").toLowerCase();
  if (s === "paid" || s === "completed") {
    return { bg: "#dcfce7", color: "#15803d", border: "#86efac" };
  }
  if (s === "credit pending") {
    return { bg: "#dbeafe", color: "#1d4ed8", border: "#93c5fd" };
  }
  if (s.includes("pending")) {
    return { bg: "#fef3c7", color: "#b45309", border: "#fcd34d" };
  }
  if (s.includes("refund") || s.includes("return")) {
    return { bg: "#f3e8ff", color: "#7e22ce", border: "#d8b4fe" };
  }
  return { bg: "#f1f5f9", color: "#334155", border: "#cbd5e1" };
};

// ─── Styled Components ────────────────────────────────────────────────────────
const PageContainer = styled.div`
  min-height: 100vh;
  background: #f1f5f9;
  padding: 16px 20px 48px;
  font-family: Arial, Helvetica, "Segoe UI", sans-serif;
  color: #0f172a;

  @media (max-width: 768px) {
    padding: 8px 8px 32px;
  }
`;

const ControlCard = styled.div`
  max-width: 860px;
  margin: 0 auto 14px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 14px 18px;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.06);
`;

const TopBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding-bottom: 12px;
  margin-bottom: 12px;
  border-bottom: 1px solid #e2e8f0;

  .title-wrap {
    h1 {
      margin: 0;
      font-size: 1.15rem;
      font-weight: 800;
      color: #0f172a;
    }
    p {
      margin: 2px 0 0;
      font-size: 0.78rem;
      color: #64748b;
    }
  }

  .btn-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
`;

const Btn = styled.button`
  height: 36px;
  padding: 0 14px;
  border-radius: 7px;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.15s ease;

  ${(p) =>
    p.$variant === "print"
      ? `
    background: #0f766e;
    color: #ffffff;
    border: none;
    &:hover:not(:disabled) { background: #115e59; }
  `
      : p.$variant === "primary"
        ? `
    background: #0284c7;
    color: #ffffff;
    border: none;
    &:hover:not(:disabled) { background: #0369a1; }
  `
        : `
    background: #ffffff;
    color: #334155;
    border: 1px solid #cbd5e1;
    &:hover:not(:disabled) { background: #f8fafc; border-color: #94a3b8; }
  `}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const SearchRow = styled.form`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

const IpInputBox = styled.div`
  position: relative;
  flex: 1;
  min-width: 220px;
  display: flex;
  align-items: center;

  svg.lead {
    position: absolute;
    left: 10px;
    color: #0f766e;
    pointer-events: none;
  }

  input {
    width: 100%;
    height: 36px;
    padding: 0 32px 0 34px;
    border: 1.5px solid #cbd5e1;
    border-radius: 7px;
    font-size: 0.86rem;
    font-weight: 700;
    color: #0f172a;
    outline: none;

    &:focus {
      border-color: #0f766e;
      box-shadow: 0 0 0 2px rgba(15, 118, 110, 0.12);
    }
    &::placeholder {
      color: #94a3b8;
      font-weight: 400;
    }
  }

  button.clear-btn {
    position: absolute;
    right: 8px;
    background: transparent;
    border: none;
    color: #94a3b8;
    cursor: pointer;
    display: flex;
    padding: 2px;
    &:hover {
      color: #334155;
    }
  }
`;

const FiltersStrip = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed #e2e8f0;

  select,
  input.quick-q {
    height: 32px;
    padding: 0 10px;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    font-size: 0.78rem;
    font-weight: 600;
    color: #0f172a;
    background: #ffffff;
    outline: none;

    &:focus {
      border-color: #0f766e;
    }
  }

  input.quick-q {
    flex: 1;
    min-width: 170px;
  }
`;

const SummaryStrip = styled.div`
  max-width: 860px;
  margin: 0 auto 14px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 8px;

  .sum-pill {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-left: 3px solid #0f766e;
    border-radius: 7px;
    padding: 8px 10px;

    .lbl {
      font-size: 0.68rem;
      font-weight: 700;
      text-transform: uppercase;
      color: #64748b;
    }
    .val {
      font-size: 0.96rem;
      font-weight: 800;
      color: #0f172a;
      margin-top: 2px;
    }
    .sub {
      font-size: 0.7rem;
      color: #475569;
      margin-top: 2px;
    }
  }
`;

// ─── Portrait A4 Document Sheet (On-Screen Preview matches Print) ─────────────
const PortraitSheet = styled.div`
  max-width: 860px;
  margin: 0 auto;
  background: #ffffff;
  border: 1px solid #94a3b8;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.08);
  padding: 22px 26px 28px;
  color: #000000;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 12px;

  @media (max-width: 768px) {
    padding: 12px;
  }

  .hosp-header {
    text-align: center;
    border-bottom: 2px solid #000000;
    padding-bottom: 6px;
    margin-bottom: 8px;

    .hosp-name {
      font-size: 17px;
      font-weight: 900;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }
    .hosp-sub {
      font-size: 11px;
      color: #222222;
      margin-top: 2px;
    }
    .stmt-title {
      margin-top: 6px;
      padding: 4px 0;
      border-top: 1px solid #000000;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.6px;
      text-transform: uppercase;
    }
  }

  .patient-box {
    border: 1.5px solid #000000;
    padding: 8px 10px;
    margin-bottom: 12px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px 20px;
    font-size: 11.5px;
    background: #fafafa;

    .p-row {
      display: flex;
      line-height: 1.4;

      .p-lbl {
        width: 105px;
        font-weight: 700;
        flex-shrink: 0;
      }
      .p-sep {
        width: 10px;
        font-weight: 700;
        flex-shrink: 0;
      }
      .p-val {
        font-weight: 700;
        word-break: break-word;
      }
    }
  }

  table.bill-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11.5px;

    thead th {
      background: #f1f5f9;
      border-top: 1.5px solid #000000;
      border-bottom: 1.5px solid #000000;
      border-left: 1px solid #94a3b8;
      border-right: 1px solid #94a3b8;
      padding: 6px 6px;
      font-weight: 800;
      text-align: left;
      font-size: 11px;
      text-transform: uppercase;
    }

    tbody td {
      padding: 5px 6px;
      border-bottom: 1px solid #e2e8f0;
      border-left: 1px solid #e2e8f0;
      border-right: 1px solid #e2e8f0;
      vertical-align: top;
    }

    .num {
      text-align: right;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .center {
      text-align: center;
    }

    tr.date-banner td {
      background: #e2e8f0;
      border-top: 1.5px solid #000000;
      border-bottom: 1.5px solid #000000;
      border-left: 1px solid #000000;
      border-right: 1px solid #000000;
      font-weight: 800;
      font-size: 11.5px;
      padding: 6px 8px;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }

    tr.bill-header td {
      background: #f8fafc;
      border-top: 1.5px solid #334155;
      border-bottom: 1px dashed #64748b;
      border-left: 1px solid #94a3b8;
      border-right: 1px solid #94a3b8;
      padding: 6px 8px;
      font-size: 11.5px;
    }

    tr.cancelled-item td {
      color: #991b1b;
      text-decoration: line-through;
      background: #fff5f5;
    }

    tr.return-row td {
      color: #6b21a8;
      background: #faf5ff;
      font-weight: 600;
    }

    tr.bill-footer td {
      background: #ffffff;
      border-top: 1px solid #64748b;
      border-bottom: 1.5px solid #334155;
      border-left: 1px solid #94a3b8;
      border-right: 1px solid #94a3b8;
      padding: 5px 8px;
      font-size: 11px;
    }

    tr.date-subtotal td {
      background: #f1f5f9;
      border-top: 1px solid #000000;
      border-bottom: 1.5px solid #000000;
      border-left: 1px solid #000000;
      border-right: 1px solid #000000;
      font-weight: 800;
      padding: 6px 8px;
      font-size: 11.5px;
    }
  }

  .status-pill {
    display: inline-block;
    padding: 1px 7px;
    border-radius: 3px;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    border: 1px solid;
  }

  .grand-summary {
    margin-top: 14px;
    border: 1.5px solid #000000;
    padding: 10px 12px;
    background: #f8fafc;

    .gs-title {
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      border-bottom: 1px solid #000000;
      padding-bottom: 4px;
      margin-bottom: 8px;
    }

    .gs-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px 24px;
      font-size: 11.5px;

      .gs-row {
        display: flex;
        justify-content: space-between;
        padding: 2px 0;
        border-bottom: 1px dotted #cbd5e1;
      }

      .gs-total {
        font-weight: 900;
        font-size: 12.5px;
        border-top: 1.5px solid #000000;
        border-bottom: 1.5px solid #000000;
        padding: 4px 0;
        margin-top: 2px;
      }
    }
  }

  .sig-row {
    margin-top: 28px;
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    font-weight: 700;

    .sig-box {
      width: 170px;
      text-align: center;
      border-top: 1px solid #000000;
      padding-top: 4px;
    }
  }
`;

const EmptyBox = styled.div`
  max-width: 860px;
  margin: 0 auto;
  text-align: center;
  padding: 52px 24px;
  background: #ffffff;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  color: #64748b;

  h3 {
    margin: 10px 0 6px;
    color: #0f172a;
    font-size: 1rem;
    font-weight: 700;
  }
  p {
    margin: 0;
    font-size: 0.84rem;
  }
`;

// ─── Component ────────────────────────────────────────────────────────────────
export default function ConsolidatedBillAnalysis() {
  const location = useLocation();
  const [ipInput, setIpInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [data, setData] = useState(null);

  // Filters
  const [moduleFilter, setModuleFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all"); // all | Cash | Credit
  const [statusFilter, setStatusFilter] = useState("all");
  const [quickSearch, setQuickSearch] = useState("");
  const [showIpModal, setShowIpModal] = useState(false);

  const fetchConsolidatedBills = useCallback(async (ipVal) => {
    const cleanIp = String(ipVal || "").trim();
    if (!cleanIp) {
      toast.warning("Please enter an IP Number.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    try {
      const res = await apiRequest(
        `${HmsBaseUrl}consolidated-bill-analysis/?ip_number=${encodeURIComponent(cleanIp)}`,
        "GET"
      );
      if (res.success && res.data?.success) {
        setData(res.data);
        setIpInput(res.data.ip_number || cleanIp);
      } else {
        const msg = res.data?.error || res.error || "No records found for this IP Number.";
        setData(null);
        setErrorMsg(msg);
      }
    } catch (err) {
      console.error("Consolidated bill analysis fetch error:", err);
      setData(null);
      setErrorMsg("Network error while fetching consolidated bills.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const urlIp = params.get("ip") || params.get("ipNumber") || params.get("ip_number");
    if (urlIp && urlIp.trim()) {
      setIpInput(urlIp.trim());
      fetchConsolidatedBills(urlIp.trim());
    }
  }, [location.search, fetchConsolidatedBills]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchConsolidatedBills(ipInput);
  };

  const handleIpSelect = (patientObj) => {
    const pickedIp = patientObj?.ipNumber || patientObj?.ip_number || "";
    setShowIpModal(false);
    if (pickedIp) {
      setIpInput(pickedIp);
      fetchConsolidatedBills(pickedIp);
    }
  };

  const allBills = useMemo(() => data?.bills || [], [data]);
  const patient = data?.patient || null;
  const summary = data?.summary || null;

  const statusOptions = useMemo(() => {
    const s = new Set();
    allBills.forEach((b) => {
      if (b.bill_status) s.add(b.bill_status);
    });
    return Array.from(s).sort();
  }, [allBills]);

  const filteredBills = useMemo(() => {
    let list = allBills;
    if (moduleFilter !== "all") {
      list = list.filter((b) => b.module === moduleFilter);
    }
    if (categoryFilter !== "all") {
      list = list.filter((b) => b.bill_category === categoryFilter);
    }
    if (statusFilter !== "all") {
      list = list.filter((b) => String(b.bill_status || "").toLowerCase() === statusFilter.toLowerCase());
    }
    if (quickSearch.trim()) {
      const q = quickSearch.trim().toLowerCase();
      list = list.filter((b) => {
        const itemText = (b.items || []).map((it) => it.name || "").join(" ").toLowerCase();
        return (
          String(b.bill_no || "").toLowerCase().includes(q) ||
          String(b.module || "").toLowerCase().includes(q) ||
          String(b.bill_type || "").toLowerCase().includes(q) ||
          String(b.payment_mode || "").toLowerCase().includes(q) ||
          itemText.includes(q)
        );
      });
    }
    return list;
  }, [allBills, moduleFilter, categoryFilter, statusFilter, quickSearch]);

  // Group filtered bills chronologically by Date (DD/MM/YYYY)
  const dateGroupedBills = useMemo(() => {
    const map = {};
    filteredBills.forEach((b) => {
      const dStr = b.bill_date_str || (b.date_time ? String(b.date_time).split(" ")[0] : "Undated");
      const dKey =
        b.bill_date_key ||
        (() => {
          const m = String(dStr).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
          return m ? `${m[3]}-${m[2]}-${m[1]}` : dStr;
        })();

      if (!map[dStr]) {
        map[dStr] = {
          dateStr: dStr,
          dateKey: dKey,
          bills: [],
          cashTotal: 0,
          creditTotal: 0,
          netTotal: 0,
        };
      }
      map[dStr].bills.push(b);
      if (!b.is_cancelled) {
        const eff = cleanNum(b.effective_amount);
        map[dStr].netTotal += eff;
        if (b.bill_category === "Credit") {
          map[dStr].creditTotal += eff;
        } else {
          map[dStr].cashTotal += eff;
        }
      }
    });

    const groups = Object.values(map).sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    groups.forEach((g) => {
      g.bills.sort((a, b) => String(a.bill_no || "").localeCompare(String(b.bill_no || "")));
    });
    return groups;
  }, [filteredBills]);

  const filteredTotals = useMemo(() => {
    const active = filteredBills.filter((b) => !b.is_cancelled);
    const advActive = active.filter((b) => b.module === "Advance");
    const pharmActive = active.filter((b) => b.module === "Pharmacy Billing");
    const invActive = active.filter((b) => b.module === "Investigation Billing");

    const sumEff = (arr) => arr.reduce((s, r) => s + cleanNum(r.effective_amount), 0);
    const cashActive = active.filter((b) => b.bill_category === "Cash");
    const creditActive = active.filter((b) => b.bill_category === "Credit");
    const advPaid = advActive.filter((b) => b.bill_status === "Paid");
    const serviceCredit = active.filter((b) => b.module !== "Advance" && b.bill_category === "Credit");

    return {
      totalBills: filteredBills.length,
      activeBills: active.length,
      cancelledBills: filteredBills.length - active.length,
      advanceNet: sumEff(advActive),
      advancePaid: sumEff(advPaid),
      pharmacyNet: sumEff(pharmActive),
      pharmacyCash: sumEff(pharmActive.filter((b) => b.bill_category === "Cash")),
      pharmacyCredit: sumEff(pharmActive.filter((b) => b.bill_category === "Credit")),
      investNet: sumEff(invActive),
      investCash: sumEff(invActive.filter((b) => b.bill_category === "Cash")),
      investCredit: sumEff(invActive.filter((b) => b.bill_category === "Credit")),
      totalCash: sumEff(cashActive),
      totalCredit: sumEff(creditActive),
      totalServices: sumEff(pharmActive) + sumEff(invActive),
      netCreditAfterAdvance: sumEff(serviceCredit) - sumEff(advPaid),
    };
  }, [filteredBills]);

  // ─── One-Click Portrait A4 Print (Repeating Header + Patient Info on Every Page) ───
  const handleOneClickPrint = () => {
    if (!data || !patient) {
      toast.info("Search an IP number first to print.");
      return;
    }

    const oldFrame = document.getElementById("consolidated-portrait-print-frame");
    if (oldFrame) oldFrame.remove();

    const preparedBy =
      localStorage.getItem("name") ||
      localStorage.getItem("userName") ||
      localStorage.getItem("employeeId") ||
      "Staff";

    const ageGender = `${patient.age ? `${patient.age} ${patient.age_type || "Y"}` : "—"} / ${patient.gender || "—"}`;
    const roomBed = `${patient.room_no || "—"}${patient.bed_no && patient.bed_no !== "—" ? ` / ${patient.bed_no}` : ""}`;
    const ptType = `${patient.customer_type || "GENERAL"}${patient.insurance_company ? ` (${patient.insurance_company})` : ""}`;
    const admStatus = patient.is_cancelled
      ? "Cancelled"
      : patient.is_discharged
        ? `Discharged${patient.discharge_bill_no ? ` (${patient.discharge_bill_no})` : ""}`
        : "Admitted";

    const filterLabelParts = [];
    if (moduleFilter !== "all") filterLabelParts.push(`Module: ${moduleFilter}`);
    if (categoryFilter !== "all") filterLabelParts.push(`Type: ${categoryFilter} Bills`);
    if (statusFilter !== "all") filterLabelParts.push(`Status: ${statusFilter}`);
    const filterSubline = filterLabelParts.length
      ? `Filtered View — ${filterLabelParts.join(" | ")}`
      : "Consolidated IP Statement (Advance • Pharmacy Billing • Investigation Billing)";

    const bodyRowsHtml =
      dateGroupedBills.length === 0
        ? `<tr><td colspan="6" style="text-align:center;padding:24px;">No bills match the selected filters.</td></tr>`
        : dateGroupedBills
            .map((grp) => {
              const dateBanner = `
                <tr class="date-banner">
                  <td colspan="6">
                    DATE : ${escapeHtml(grp.dateStr)}
                    <span style="float:right;font-weight:700;">
                      ${grp.bills.length} ${grp.bills.length === 1 ? "Bill" : "Bills"} &nbsp;|&nbsp;
                      Cash: ₹${fmtAmt(grp.cashTotal)} &nbsp;|&nbsp;
                      Credit: ₹${fmtAmt(grp.creditTotal)}
                    </span>
                  </td>
                </tr>`;

              const billsHtml = grp.bills
                .map((b) => {
                  const stStyle = getStatusBadgeStyle(b.bill_status, b.is_cancelled);
                  const catLabel = b.bill_category === "Credit" ? "CREDIT BILL" : "CASH BILL";
                  const catBg = b.bill_category === "Credit" ? "#dbeafe" : "#dcfce7";
                  const catCol = b.bill_category === "Credit" ? "#1d4ed8" : "#15803d";

                  const billHeader = `
                    <tr class="bill-header">
                      <td colspan="6">
                        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
                          <div>
                            <strong>Bill No: ${escapeHtml(b.bill_no)}</strong>
                            &nbsp;|&nbsp; <strong>${escapeHtml(b.module)}</strong>
                            ${b.bill_time_str ? `&nbsp;|&nbsp; Time: ${escapeHtml(b.bill_time_str)}` : ""}
                            ${b.bill_type ? `&nbsp;|&nbsp; <span style="color:#334155;">${escapeHtml(b.bill_type)}</span>` : ""}
                          </div>
                          <div>
                            <span class="badge" style="background:${catBg};color:${catCol};border-color:${catCol};">${catLabel} (${escapeHtml(b.payment_mode)})</span>
                            &nbsp;
                            <span class="badge" style="background:${stStyle.bg};color:${stStyle.color};border-color:${stStyle.border};">${escapeHtml(b.bill_status)}</span>
                          </div>
                        </div>
                      </td>
                    </tr>`;

                  const items = Array.isArray(b.items) ? b.items : [];
                  const itemsHtml =
                    items.length > 0
                      ? items
                          .map(
                            (it, i) => `
                        <tr class="${b.is_cancelled ? "cancelled-item" : ""}">
                          <td class="center">${i + 1}</td>
                          <td>
                            <strong>${escapeHtml(it.name)}</strong>
                            ${it.batch_number && it.batch_number !== "—" ? `<span style="font-size:8.5pt;color:#475569;"> (Batch: ${escapeHtml(it.batch_number)})</span>` : ""}
                          </td>
                          <td class="center">${cleanNum(it.qty)}</td>
                          <td class="num">${fmtAmt(it.rate)}</td>
                          <td class="num">${fmtAmt(it.discount)}</td>
                          <td class="num"><strong>${fmtAmt(it.amount)}</strong></td>
                        </tr>`
                          )
                          .join("")
                      : `<tr><td colspan="6" style="text-align:center;color:#64748b;">No itemized particulars</td></tr>`;

                  const refunds = Array.isArray(b.refunds_returns) ? b.refunds_returns : [];
                  const returnsHtml = refunds
                    .map(
                      (rf) => `
                      <tr class="return-row">
                        <td class="center">—</td>
                        <td colspan="4">
                          Less: ${escapeHtml(rf.type || "Return / Refund")} (#${escapeHtml(rf.refund_bill_no)} • ${escapeHtml(rf.refund_date)} • ${escapeHtml(rf.status || "")})
                        </td>
                        <td class="num">-${fmtAmt(rf.refund_amount)}</td>
                      </tr>`
                    )
                    .join("");

                  const billFooter = `
                    <tr class="bill-footer">
                      <td colspan="6">
                        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                          <span>
                            Payment Status: <strong>${escapeHtml(b.bill_status)}</strong>
                            ${b.remarks ? ` &nbsp;|&nbsp; Remarks: ${escapeHtml(b.remarks)}` : ""}
                          </span>
                          <span>
                            Gross: <strong>₹${fmtAmt(b.gross_amount)}</strong>
                            &nbsp;|&nbsp; Disc: <strong>₹${fmtAmt(b.discount_amount)}</strong>
                            ${cleanNum(b.return_refund_amount) > 0 ? `&nbsp;|&nbsp; Ret/Ref: <strong>-₹${fmtAmt(b.return_refund_amount)}</strong>` : ""}
                            &nbsp;|&nbsp; Net Bill: <strong style="font-size:10pt;">₹${fmtAmt(b.effective_amount)}</strong>
                          </span>
                        </div>
                      </td>
                    </tr>`;

                  return billHeader + itemsHtml + returnsHtml + billFooter;
                })
                .join("");

              const dateSubtotal = `
                <tr class="date-subtotal">
                  <td colspan="6">
                    <div style="display:flex;justify-content:space-between;">
                      <span>SUBTOTAL FOR DATE ${escapeHtml(grp.dateStr)} (${grp.bills.length} ${grp.bills.length === 1 ? "Bill" : "Bills"})</span>
                      <span>Cash: ₹${fmtAmt(grp.cashTotal)} &nbsp;|&nbsp; Credit: ₹${fmtAmt(grp.creditTotal)} &nbsp;|&nbsp; Net: ₹${fmtAmt(grp.netTotal)}</span>
                    </div>
                  </td>
                </tr>`;

              return dateBanner + billsHtml + dateSubtotal;
            })
            .join("");

    const printHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Consolidated Bill Analysis - ${escapeHtml(patient.ip_number)}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 7mm 8mm 11mm 8mm;
      @bottom-right {
        content: "Page " counter(page) " of " counter(pages);
        font-family: Arial, Helvetica, sans-serif;
        font-size: 8.5pt;
        color: #333;
      }
      @bottom-left {
        content: "IP: ${escapeHtml(patient.ip_number)} | Printed: ${escapeHtml(new Date().toLocaleString("en-IN"))}";
        font-family: Arial, Helvetica, sans-serif;
        font-size: 8pt;
        color: #555;
      }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: Arial, Helvetica, sans-serif; font-size: 9pt; color: #000; background: #fff; }
    table.master-table { width: 100%; border-collapse: collapse; }
    thead { display: table-header-group; }
    tbody { display: table-row-group; }
    tr { page-break-inside: avoid; }
    tr.date-banner, tr.bill-header { page-break-after: avoid; }

    th.page-repeat-hdr {
      background: #fff !important;
      border: none !important;
      padding: 0 0 6px 0 !important;
      text-align: left;
      font-weight: normal;
      text-transform: none;
    }
    .hosp-header {
      text-align: center;
      border-bottom: 2px solid #000;
      padding-bottom: 4px;
      margin-bottom: 5px;
    }
    .hosp-name { font-size: 13.5pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; }
    .hosp-sub { font-size: 8.5pt; color: #222; margin-top: 1px; }
    .stmt-title {
      margin-top: 4px; padding-top: 3px; border-top: 1px solid #000;
      font-size: 10.5pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.4px;
    }
    .stmt-sub { font-size: 8pt; font-weight: 600; color: #333; margin-top: 1px; }

    .patient-box {
      border: 1.5px solid #000;
      padding: 5px 8px;
      margin-bottom: 4px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2px 16px;
      font-size: 8.5pt;
      background: #fafafa;
    }
    .p-row { display: flex; line-height: 1.35; }
    .p-lbl { width: 88px; font-weight: 700; flex-shrink: 0; }
    .p-sep { width: 8px; font-weight: 700; flex-shrink: 0; }
    .p-val { font-weight: 700; }

    tr.col-headers th {
      background: #f1f5f9 !important;
      border: 1px solid #000 !important;
      padding: 4px 5px;
      font-size: 8.5pt;
      font-weight: 800;
      text-transform: uppercase;
      text-align: left;
    }
    tbody td {
      padding: 3.5px 5px;
      border: 1px solid #cbd5e1;
      font-size: 8.5pt;
      vertical-align: top;
    }
    .num { text-align: right !important; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .center { text-align: center !important; }

    tr.date-banner td {
      background: #e2e8f0 !important;
      border: 1.5px solid #000 !important;
      font-weight: 800;
      font-size: 9pt;
      padding: 4.5px 7px;
      text-transform: uppercase;
    }
    tr.bill-header td {
      background: #f8fafc !important;
      border-top: 1.5px solid #334155 !important;
      border-bottom: 1px dashed #64748b !important;
      border-left: 1px solid #64748b !important;
      border-right: 1px solid #64748b !important;
      padding: 4.5px 7px;
      font-size: 8.5pt;
    }
    tr.cancelled-item td { color: #991b1b; text-decoration: line-through; background: #fff5f5 !important; }
    tr.return-row td { color: #6b21a8; background: #faf5ff !important; font-weight: 600; }
    tr.bill-footer td {
      background: #fff !important;
      border-top: 1px solid #64748b !important;
      border-bottom: 1.5px solid #334155 !important;
      border-left: 1px solid #64748b !important;
      border-right: 1px solid #64748b !important;
      padding: 4px 7px;
      font-size: 8.5pt;
    }
    tr.date-subtotal td {
      background: #f1f5f9 !important;
      border: 1.5px solid #000 !important;
      font-weight: 800;
      padding: 4.5px 7px;
      font-size: 8.5pt;
    }
    .badge {
      display: inline-block;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 7.5pt;
      font-weight: 800;
      border: 1px solid;
      text-transform: uppercase;
    }
    .grand-summary {
      margin-top: 10px;
      border: 1.5px solid #000;
      padding: 7px 10px;
      background: #f8fafc;
      page-break-inside: avoid;
    }
    .gs-title { font-size: 9.5pt; font-weight: 800; text-transform: uppercase; border-bottom: 1px solid #000; padding-bottom: 3px; margin-bottom: 5px; }
    .gs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3px 20px; font-size: 8.5pt; }
    .gs-row { display: flex; justify-content: space-between; padding: 1.5px 0; border-bottom: 1px dotted #cbd5e1; }
    .gs-total { font-weight: 900; font-size: 9.5pt; border-top: 1.5px solid #000; border-bottom: 1.5px solid #000; padding: 3px 0; margin-top: 2px; }
    .sig-row { margin-top: 26px; display: flex; justify-content: space-between; font-size: 8.5pt; font-weight: 700; page-break-inside: avoid; }
    .sig-box { width: 155px; text-align: center; border-top: 1px solid #000; padding-top: 3px; }
  </style>
</head>
<body>
  <table class="master-table">
    <thead>
      <tr>
        <th colspan="6" class="page-repeat-hdr">
          <div class="hosp-header">
            <div class="hosp-name">SHANMUGA HOSPITAL LIMITED</div>
            <div class="hosp-sub">51/24, Saradha College Road, Salem - 636007 &nbsp;|&nbsp; CIN: L85110TZ2020PLC033974 &nbsp;|&nbsp; GST: 33ABDCS8326A1ZP</div>
            <div class="stmt-title">CONSOLIDATED IP BILL STATEMENT</div>
            <div class="stmt-sub">${escapeHtml(filterSubline)}</div>
          </div>
          <div class="patient-box">
            <div class="p-row"><span class="p-lbl">Patient Name</span><span class="p-sep">:</span><span class="p-val">${escapeHtml(patient.patient_name)}</span></div>
            <div class="p-row"><span class="p-lbl">IP Number</span><span class="p-sep">:</span><span class="p-val">${escapeHtml(patient.ip_number)}</span></div>
            <div class="p-row"><span class="p-lbl">UHID / OP No</span><span class="p-sep">:</span><span class="p-val">${escapeHtml(patient.uhid)}</span></div>
            <div class="p-row"><span class="p-lbl">Admission Date</span><span class="p-sep">:</span><span class="p-val">${escapeHtml(patient.admission_date)}</span></div>
            <div class="p-row"><span class="p-lbl">Age / Gender</span><span class="p-sep">:</span><span class="p-val">${escapeHtml(ageGender)}</span></div>
            <div class="p-row"><span class="p-lbl">Discharge Date</span><span class="p-sep">:</span><span class="p-val">${escapeHtml(patient.discharge_date)}</span></div>
            <div class="p-row"><span class="p-lbl">Doctor</span><span class="p-sep">:</span><span class="p-val">${escapeHtml(patient.doctor || "—")}</span></div>
            <div class="p-row"><span class="p-lbl">Room / Bed</span><span class="p-sep">:</span><span class="p-val">${escapeHtml(roomBed)}</span></div>
            <div class="p-row"><span class="p-lbl">Patient Type</span><span class="p-sep">:</span><span class="p-val">${escapeHtml(ptType)}</span></div>
            <div class="p-row"><span class="p-lbl">Status</span><span class="p-sep">:</span><span class="p-val">${escapeHtml(admStatus)}</span></div>
          </div>
        </th>
      </tr>
      <tr class="col-headers">
        <th class="center" style="width:32px;">#</th>
        <th>Item Name / Particulars</th>
        <th class="center" style="width:48px;">Qty</th>
        <th class="num" style="width:76px;">Rate (₹)</th>
        <th class="num" style="width:68px;">Disc (₹)</th>
        <th class="num" style="width:86px;">Amount (₹)</th>
      </tr>
    </thead>
    <tbody>
      ${bodyRowsHtml}
    </tbody>
  </table>

  <div class="grand-summary">
    <div class="gs-title">Consolidated Summary (${filteredTotals.activeBills} Active Bills${filteredTotals.cancelledBills > 0 ? `, ${filteredTotals.cancelledBills} Cancelled Excluded` : ""})</div>
    <div class="gs-grid">
      <div>
        <div class="gs-row"><span>IP Advance (Net Active):</span><strong>₹${fmtAmt(filteredTotals.advanceNet)}</strong></div>
        <div class="gs-row"><span>Pharmacy (Cash: ₹${fmtAmt(filteredTotals.pharmacyCash)} | Credit: ₹${fmtAmt(filteredTotals.pharmacyCredit)}):</span><strong>₹${fmtAmt(filteredTotals.pharmacyNet)}</strong></div>
        <div class="gs-row"><span>Investigation (Cash: ₹${fmtAmt(filteredTotals.investCash)} | Credit: ₹${fmtAmt(filteredTotals.investCredit)}):</span><strong>₹${fmtAmt(filteredTotals.investNet)}</strong></div>
      </div>
      <div>
        <div class="gs-row"><span>Total Cash Bills (All Modules):</span><strong>₹${fmtAmt(filteredTotals.totalCash)}</strong></div>
        <div class="gs-row"><span>Total Credit Bills (All Modules):</span><strong>₹${fmtAmt(filteredTotals.totalCredit)}</strong></div>
        <div class="gs-row gs-total"><span>Net Credit Balance (After Paid Advance):</span><span>₹${fmtAmt(filteredTotals.netCreditAfterAdvance)}</span></div>
      </div>
    </div>
  </div>

  <div class="sig-row">
    <div class="sig-box">Prepared By: ${escapeHtml(preparedBy)}</div>
    <div class="sig-box">Authorized Signature</div>
  </div>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.id = "consolidated-portrait-print-frame";
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.style.visibility = "hidden";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(printHtml);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    }, 250);
  };

  // ─── Itemized Excel Export ──────────────────────────────────────────────────
  const handleExportExcel = () => {
    if (!data || !filteredBills.length) {
      toast.info("No bills to export.");
      return;
    }

    const itemRows = [];
    dateGroupedBills.forEach((grp) => {
      grp.bills.forEach((b) => {
        const items = Array.isArray(b.items) && b.items.length > 0 ? b.items : [{ name: b.bill_type, qty: 1, rate: b.gross_amount, discount: b.discount_amount, amount: b.net_amount }];
        items.forEach((it, idx) => {
          itemRows.push({
            Date: grp.dateStr,
            Time: b.bill_time_str || "",
            "IP Number": patient?.ip_number || "",
            UHID: patient?.uhid || "",
            "Patient Name": patient?.patient_name || "",
            Module: b.module,
            "Bill No": b.bill_no,
            "Cash / Credit": b.bill_category,
            "Payment Mode": b.payment_mode,
            "Payment Status": b.bill_status,
            "Item #": idx + 1,
            "Item Name": it.name || "",
            Batch: it.batch_number && it.batch_number !== "—" ? it.batch_number : "",
            Qty: cleanNum(it.qty),
            "Rate (₹)": cleanNum(it.rate),
            "Item Disc (₹)": cleanNum(it.discount),
            "Item Amount (₹)": cleanNum(it.amount),
            "Bill Net Effective (₹)": idx === 0 ? cleanNum(b.effective_amount) : "",
          });
        });
      });
    });

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(itemRows);
    XLSX.utils.book_append_sheet(wb, ws, "Consolidated Datewise Bills");
    const safeIp = String(patient?.ip_number || ipInput).replace(/[^a-zA-Z0-9_-]/g, "_");
    XLSX.writeFile(wb, `Consolidated_IP_Bills_${safeIp}.xlsx`);
  };

  return (
    <PageContainer>
      {/* Controls & Search (Not Printed) */}
      <ControlCard className="no-print">
        <TopBar>
          <div className="title-wrap">
            <h1>Consolidated IP Bill Analysis</h1>
            <p>
              Date-wise itemized Cash &amp; Credit statement for IP Advance, Pharmacy Billing, and Investigation Billing
            </p>
          </div>
          <div className="btn-row">
            <Btn
              type="button"
              onClick={() => fetchConsolidatedBills(patient?.ip_number || ipInput)}
              disabled={loading || !(patient?.ip_number || ipInput.trim())}
            >
              <RefreshCw size={14} /> Refresh
            </Btn>
            <Btn
              type="button"
              onClick={handleExportExcel}
              disabled={!data || !filteredBills.length}
            >
              <Download size={14} /> Export Excel
            </Btn>
            <Btn
              type="button"
              $variant="print"
              onClick={handleOneClickPrint}
              disabled={!data}
            >
              <Printer size={15} /> Print (A4 Portrait)
            </Btn>
          </div>
        </TopBar>

        <SearchRow onSubmit={handleSearchSubmit}>
          <IpInputBox>
            <Search size={16} className="lead" />
            <input
              type="text"
              placeholder="Enter IP Number (e.g. IP26/00123 or 123)"
              value={ipInput}
              onChange={(e) => setIpInput(e.target.value)}
              autoFocus
            />
            {ipInput && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => {
                  setIpInput("");
                  setData(null);
                  setErrorMsg("");
                }}
                title="Clear"
              >
                <X size={15} />
              </button>
            )}
          </IpInputBox>

          <Btn type="submit" $variant="primary" disabled={loading || !ipInput.trim()}>
            <Search size={15} /> {loading ? "Loading..." : "Get Bills"}
          </Btn>

          <Btn type="button" onClick={() => setShowIpModal(true)}>
            <Users size={15} /> Search IP Patient
          </Btn>
        </SearchRow>

        {data && (
          <FiltersStrip>
            <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
              <option value="all">All Modules ({allBills.length})</option>
              <option value="Advance">IP Advance ({(data?.advances || []).length})</option>
              <option value="Pharmacy Billing">Pharmacy Billing ({(data?.pharmacy_bills || []).length})</option>
              <option value="Investigation Billing">Investigation Billing ({(data?.investigation_bills || []).length})</option>
            </select>

            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="all">Cash &amp; Credit (All)</option>
              <option value="Cash">Cash Bills Only</option>
              <option value="Credit">Credit Bills Only</option>
            </select>

            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Payment Statuses</option>
              {statusOptions.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>

            <input
              type="text"
              className="quick-q"
              placeholder="Filter by Bill No or Item Name..."
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
            />
          </FiltersStrip>
        )}
      </ControlCard>

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <Spin size="large" />
          <div style={{ marginTop: 12, color: "#475569", fontWeight: 600 }}>
            Loading consolidated bills for IP {ipInput}...
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && errorMsg && (
        <EmptyBox>
          <AlertCircle size={32} color="#dc2626" />
          <h3>No Records Found</h3>
          <p>{errorMsg}</p>
        </EmptyBox>
      )}

      {/* Initial Empty */}
      {!loading && !errorMsg && !data && (
        <EmptyBox>
          <FileText size={32} color="#0f766e" />
          <h3>Enter an IP Number</h3>
          <p>
            Enter an IP number above (or click <strong>Search IP Patient</strong>) to view date-wise
            itemized Advance, Pharmacy, and Investigation Cash &amp; Credit bills ready for one-click portrait print.
          </p>
        </EmptyBox>
      )}

      {/* Compact Totals Strip + Neat Portrait Sheet */}
      {!loading && data && (
        <>
          <SummaryStrip className="no-print">
            <div className="sum-pill" style={{ borderLeftColor: "#0f766e" }}>
              <div className="lbl">IP Advance (Net)</div>
              <div className="val">{formatINR(summary?.advance?.total_effective)}</div>
              <div className="sub">Paid: {formatINR(summary?.advance?.paid_amount)}</div>
            </div>
            <div className="sum-pill" style={{ borderLeftColor: "#0284c7" }}>
              <div className="lbl">Pharmacy (Net)</div>
              <div className="val">{formatINR(summary?.pharmacy?.total_effective)}</div>
              <div className="sub">Cash: {formatINR(summary?.pharmacy?.cash_effective)} | Cr: {formatINR(summary?.pharmacy?.credit_effective)}</div>
            </div>
            <div className="sum-pill" style={{ borderLeftColor: "#7c3aed" }}>
              <div className="lbl">Investigation (Net)</div>
              <div className="val">{formatINR(summary?.investigation?.total_effective)}</div>
              <div className="sub">Cash: {formatINR(summary?.investigation?.cash_effective)} | Cr: {formatINR(summary?.investigation?.credit_effective)}</div>
            </div>
            <div className="sum-pill" style={{ borderLeftColor: "#059669" }}>
              <div className="lbl">Total Cash Bills</div>
              <div className="val" style={{ color: "#059669" }}>{formatINR(summary?.overall?.cash_bills_amount)}</div>
              <div className="sub">{summary?.overall?.cash_bills_count || 0} bills</div>
            </div>
            <div className="sum-pill" style={{ borderLeftColor: "#2563eb" }}>
              <div className="lbl">Total Credit Bills</div>
              <div className="val" style={{ color: "#2563eb" }}>{formatINR(summary?.overall?.credit_bills_amount)}</div>
              <div className="sub">After Adv: {formatINR(summary?.overall?.net_credit_after_advance)}</div>
            </div>
          </SummaryStrip>

          <PortraitSheet>
            {/* Hospital Header */}
            <div className="hosp-header">
              <div className="hosp-name">SHANMUGA HOSPITAL LIMITED</div>
              <div className="hosp-sub">
                51/24, Saradha College Road, Salem - 636007 &nbsp;|&nbsp; CIN: L85110TZ2020PLC033974 &nbsp;|&nbsp; GST: 33ABDCS8326A1ZP
              </div>
              <div className="stmt-title">CONSOLIDATED IP BILL STATEMENT</div>
            </div>

            {/* Patient Information Box */}
            <div className="patient-box">
              <div className="p-row">
                <span className="p-lbl">Patient Name</span>
                <span className="p-sep">:</span>
                <span className="p-val">{patient?.patient_name}</span>
              </div>
              <div className="p-row">
                <span className="p-lbl">IP Number</span>
                <span className="p-sep">:</span>
                <span className="p-val">{patient?.ip_number}</span>
              </div>
              <div className="p-row">
                <span className="p-lbl">UHID / OP No</span>
                <span className="p-sep">:</span>
                <span className="p-val">{patient?.uhid}</span>
              </div>
              <div className="p-row">
                <span className="p-lbl">Admission Date</span>
                <span className="p-sep">:</span>
                <span className="p-val">{patient?.admission_date}</span>
              </div>
              <div className="p-row">
                <span className="p-lbl">Age / Gender</span>
                <span className="p-sep">:</span>
                <span className="p-val">
                  {patient?.age ? `${patient.age} ${patient.age_type || "Y"}` : "—"} / {patient?.gender || "—"}
                </span>
              </div>
              <div className="p-row">
                <span className="p-lbl">Discharge Date</span>
                <span className="p-sep">:</span>
                <span className="p-val">{patient?.discharge_date}</span>
              </div>
              <div className="p-row">
                <span className="p-lbl">Doctor</span>
                <span className="p-sep">:</span>
                <span className="p-val">{patient?.doctor || "—"}</span>
              </div>
              <div className="p-row">
                <span className="p-lbl">Room / Bed</span>
                <span className="p-sep">:</span>
                <span className="p-val">
                  {patient?.room_no || "—"}
                  {patient?.bed_no && patient.bed_no !== "—" ? ` / ${patient.bed_no}` : ""}
                </span>
              </div>
              <div className="p-row">
                <span className="p-lbl">Patient Type</span>
                <span className="p-sep">:</span>
                <span className="p-val">
                  {patient?.customer_type || "GENERAL"}
                  {patient?.insurance_company ? ` (${patient.insurance_company})` : ""}
                </span>
              </div>
              <div className="p-row">
                <span className="p-lbl">Status</span>
                <span className="p-sep">:</span>
                <span className="p-val">
                  {patient?.is_cancelled
                    ? "Admission Cancelled"
                    : patient?.is_discharged
                      ? `Discharged${patient.discharge_bill_no ? ` (${patient.discharge_bill_no})` : ""}`
                      : "Admitted"}
                </span>
              </div>
            </div>

            {/* Date-wise Neat Portrait Table */}
            <table className="bill-table">
              <thead>
                <tr>
                  <th className="center" style={{ width: 34 }}>#</th>
                  <th>Item Name / Particulars</th>
                  <th className="center" style={{ width: 48 }}>Qty</th>
                  <th className="num" style={{ width: 82 }}>Rate (₹)</th>
                  <th className="num" style={{ width: 72 }}>Disc (₹)</th>
                  <th className="num" style={{ width: 92 }}>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {dateGroupedBills.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", padding: "28px", color: "#64748b" }}>
                      No bills match the selected filters for IP {patient?.ip_number}.
                    </td>
                  </tr>
                ) : (
                  dateGroupedBills.map((grp) => (
                    <React.Fragment key={grp.dateStr}>
                      {/* Date Banner */}
                      <tr className="date-banner">
                        <td colSpan={6}>
                          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
                            <span>DATE : {grp.dateStr}</span>
                            <span>
                              {grp.bills.length} {grp.bills.length === 1 ? "Bill" : "Bills"} &nbsp;|&nbsp; Cash: ₹{fmtAmt(grp.cashTotal)} &nbsp;|&nbsp; Credit: ₹{fmtAmt(grp.creditTotal)}
                            </span>
                          </div>
                        </td>
                      </tr>

                      {/* Bills on that Date */}
                      {grp.bills.map((b) => {
                        const stStyle = getStatusBadgeStyle(b.bill_status, b.is_cancelled);
                        const isCredit = b.bill_category === "Credit";
                        const items = Array.isArray(b.items) ? b.items : [];
                        const refunds = Array.isArray(b.refunds_returns) ? b.refunds_returns : [];

                        return (
                          <React.Fragment key={b.id || `${b.module}-${b.bill_no}`}>
                            {/* Bill Header Row */}
                            <tr className="bill-header">
                              <td colSpan={6}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                                  <div>
                                    <strong>Bill No: {b.bill_no}</strong>
                                    &nbsp;|&nbsp; <strong>{b.module}</strong>
                                    {b.bill_time_str && <> &nbsp;|&nbsp; Time: {b.bill_time_str}</>}
                                    {b.bill_type && <> &nbsp;|&nbsp; <span style={{ color: "#334155" }}>{b.bill_type}</span></>}
                                  </div>
                                  <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                                    <span
                                      className="status-pill"
                                      style={{
                                        background: isCredit ? "#dbeafe" : "#dcfce7",
                                        color: isCredit ? "#1d4ed8" : "#15803d",
                                        borderColor: isCredit ? "#93c5fd" : "#86efac",
                                      }}
                                    >
                                      {isCredit ? "CREDIT BILL" : "CASH BILL"} ({b.payment_mode})
                                    </span>
                                    <span
                                      className="status-pill"
                                      style={{
                                        background: stStyle.bg,
                                        color: stStyle.color,
                                        borderColor: stStyle.border,
                                      }}
                                    >
                                      {b.bill_status}
                                    </span>
                                  </div>
                                </div>
                              </td>
                            </tr>

                            {/* Itemized Particulars */}
                            {items.length > 0 ? (
                              items.map((it, idx) => (
                                <tr key={idx} className={b.is_cancelled ? "cancelled-item" : ""}>
                                  <td className="center">{idx + 1}</td>
                                  <td>
                                    <strong>{it.name}</strong>
                                    {it.batch_number && it.batch_number !== "—" && (
                                      <span style={{ fontSize: "10.5px", color: "#475569" }}>
                                        {" "}(Batch: {it.batch_number})
                                      </span>
                                    )}
                                  </td>
                                  <td className="center">{cleanNum(it.qty)}</td>
                                  <td className="num">{fmtAmt(it.rate)}</td>
                                  <td className="num">{fmtAmt(it.discount)}</td>
                                  <td className="num"><strong>{fmtAmt(it.amount)}</strong></td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan={6} style={{ textAlign: "center", color: "#64748b" }}>
                                  No itemized particulars
                                </td>
                              </tr>
                            )}

                            {/* Returns / Refunds */}
                            {refunds.map((rf, rIdx) => (
                              <tr key={`ret-${rIdx}`} className="return-row">
                                <td className="center">—</td>
                                <td colSpan={4}>
                                  Less: {rf.type || "Return / Refund"} (#{rf.refund_bill_no} • {rf.refund_date} • {rf.status || ""})
                                </td>
                                <td className="num">-{fmtAmt(rf.refund_amount)}</td>
                              </tr>
                            ))}

                            {/* Bill Subtotal Footer */}
                            <tr className="bill-footer">
                              <td colSpan={6}>
                                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                                  <span>
                                    Payment Status: <strong>{b.bill_status}</strong>
                                    {b.remarks && <> &nbsp;|&nbsp; Remarks: {b.remarks}</>}
                                  </span>
                                  <span>
                                    Gross: <strong>₹{fmtAmt(b.gross_amount)}</strong>
                                    &nbsp;|&nbsp; Disc: <strong>₹{fmtAmt(b.discount_amount)}</strong>
                                    {cleanNum(b.return_refund_amount) > 0 && (
                                      <> &nbsp;|&nbsp; Ret/Ref: <strong>-₹{fmtAmt(b.return_refund_amount)}</strong></>
                                    )}
                                    &nbsp;|&nbsp; Net Bill: <strong style={{ fontSize: "12px" }}>₹{fmtAmt(b.effective_amount)}</strong>
                                  </span>
                                </div>
                              </td>
                            </tr>
                          </React.Fragment>
                        );
                      })}

                      {/* Date Subtotal */}
                      <tr className="date-subtotal">
                        <td colSpan={6}>
                          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
                            <span>
                              SUBTOTAL FOR DATE {grp.dateStr} ({grp.bills.length} {grp.bills.length === 1 ? "Bill" : "Bills"})
                            </span>
                            <span>
                              Cash: ₹{fmtAmt(grp.cashTotal)} &nbsp;|&nbsp; Credit: ₹{fmtAmt(grp.creditTotal)} &nbsp;|&nbsp; Net: ₹{fmtAmt(grp.netTotal)}
                            </span>
                          </div>
                        </td>
                      </tr>
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </table>

            {/* Grand Consolidated Summary */}
            <div className="grand-summary">
              <div className="gs-title">
                Consolidated Summary ({filteredTotals.activeBills} Active Bills
                {filteredTotals.cancelledBills > 0 ? `, ${filteredTotals.cancelledBills} Cancelled Excluded` : ""})
              </div>
              <div className="gs-grid">
                <div>
                  <div className="gs-row">
                    <span>IP Advance (Net Active):</span>
                    <strong>₹{fmtAmt(filteredTotals.advanceNet)}</strong>
                  </div>
                  <div className="gs-row">
                    <span>Pharmacy (Cash: ₹{fmtAmt(filteredTotals.pharmacyCash)} | Credit: ₹{fmtAmt(filteredTotals.pharmacyCredit)}):</span>
                    <strong>₹{fmtAmt(filteredTotals.pharmacyNet)}</strong>
                  </div>
                  <div className="gs-row">
                    <span>Investigation (Cash: ₹{fmtAmt(filteredTotals.investCash)} | Credit: ₹{fmtAmt(filteredTotals.investCredit)}):</span>
                    <strong>₹{fmtAmt(filteredTotals.investNet)}</strong>
                  </div>
                </div>
                <div>
                  <div className="gs-row">
                    <span>Total Cash Bills (All Modules):</span>
                    <strong>₹{fmtAmt(filteredTotals.totalCash)}</strong>
                  </div>
                  <div className="gs-row">
                    <span>Total Credit Bills (All Modules):</span>
                    <strong>₹{fmtAmt(filteredTotals.totalCredit)}</strong>
                  </div>
                  <div className="gs-row gs-total">
                    <span>Net Credit Balance (After Paid Advance):</span>
                    <span>₹{fmtAmt(filteredTotals.netCreditAfterAdvance)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="sig-row">
              <div className="sig-box">
                Prepared By: {localStorage.getItem("name") || localStorage.getItem("userName") || "Staff"}
              </div>
              <div className="sig-box">Authorized Signature</div>
            </div>
          </PortraitSheet>
        </>
      )}

      {/* IP Patient Search Modal */}
      <PatientSearchModal
        isOpen={showIpModal}
        onClose={() => setShowIpModal(false)}
        onSelect={handleIpSelect}
        initialQuery={ipInput}
        mode="ip"
        title="Select IP Number for Consolidated Bill Analysis"
      />
    </PageContainer>
  );
}
