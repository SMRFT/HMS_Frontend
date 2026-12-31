import React, { useState, useEffect, useMemo, useCallback } from "react";
import styled, { keyframes, css, createGlobalStyle } from "styled-components";
import apiRequest from "../../Auth/apiRequest";
import DietOrderModal from "./DietOrderModal";
import { PageWrapper } from "../GlobalStyles";
import {
    FiSearch, FiRefreshCcw, FiFilter, FiClock,
    FiPrinter, FiFileText, FiX, FiCheckSquare,
    FiChevronDown, FiAlertCircle, FiInbox, FiEdit2
} from "react-icons/fi";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

// ─── Design Tokens ────────────────────────────────────────────────────────────
const C = {
    bg: "#f8fafc",
    surface: "#ffffff",
    surface2: "#f1f5f9",
    surfaceOffset: "#e2e8f0",
    border: "rgba(15, 23, 42, 0.08)",
    borderStrong: "#e2e8f0",
    text: "#0f172a",
    textMuted: "#475569",
    textFaint: "#94a3b8",
    primary: "#0d9488",
    primaryDark: "#0f766e",
    primaryHover: "#0f766e",
    primaryTint: "#f0fdfa",
    primaryBorder: "#99f6e4",
    indigo: "#4f46e5",
    indigoBg: "#eef2ff",
    indigoBorder: "#c7d2fe",
    // status
    delivered: { bg: "#dcfce7", text: "#166534", border: "#86efac" },
    received: { bg: "#fef9c3", text: "#713f12", border: "#fde047" },
    cancelled: { bg: "#fee2e2", text: "#991b1b", border: "#fca5a5" },
    ordered: { bg: "#f0f9ff", text: "#0369a1", border: "#7dd3fc" },
};

// ─── Animations ───────────────────────────────────────────────────────────────
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0);   }
`;

const shimmer = keyframes`
  0%   { background-position: -600px 0; }
  100% { background-position:  600px 0; }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

// ─── Global Font & Scroll Lock ────────────────────────────────────────────────
const GlobalStyle = createGlobalStyle`
  @import url('https://api.fontshare.com/v2/css?f[]=satoshi@400,500,600,700&display=swap');
  
  /* Lock the body scroll when on this report page */
  body.diet-report-active {
    overflow: hidden !important;
  }
`;

// ─── Page Shell ──────────────────────────────────────────────────────────────
const Shell = styled.div`
  height: calc(100vh - 96px);
  background: ${C.bg};
  padding: 10px 14px;
  font-family: 'Satoshi', -apple-system, BlinkMacSystemFont, sans-serif;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
  box-sizing: border-box;

  @media (max-width: 1024px) {
    height: auto;
    min-height: calc(100vh - 80px);
    overflow: visible;
    padding: 8px 10px;
  }
`;

// ─── Top Bar ─────────────────────────────────────────────────────────────────
const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
`;

const PageTitle = styled.h1`
  margin: 0;
  font-size: 1.2rem;
  font-weight: 700;
  color: ${C.text};
  letter-spacing: -0.3px;
  display: flex;
  align-items: center;
  gap: 8px;

  .icon {
    width: 30px;
    height: 30px;
    background: ${C.primaryTint};
    border: 1px solid ${C.primaryBorder};
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: ${C.primary};
    flex-shrink: 0;
    font-size: 0.95rem;
  }

  @media (max-width: 640px) {
    font-size: 1.05rem;
  }
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  align-items: center;
`;

// ─── Primary / Outline Buttons ────────────────────────────────────────────────
const Btn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: 8px;
  font-size: 0.76rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.18s ease;
  white-space: nowrap;
  border: 1px solid transparent;

  ${({ variant }) => variant === "primary" && css`
    background: ${C.primary};
    color: #fff;
    border-color: ${C.primaryDark};
    box-shadow: 0 1px 3px rgba(13,148,136,0.25);
    &:hover:not(:disabled) { background: ${C.primaryDark}; box-shadow: 0 4px 10px rgba(13,148,136,0.3); transform: translateY(-1px); }
  `}

  ${({ variant }) => variant === "success" && css`
    background: #059669;
    color: #fff;
    border-color: #047857;
    box-shadow: 0 1px 3px rgba(5,150,105,0.25);
    &:hover:not(:disabled) { background: #047857; box-shadow: 0 4px 10px rgba(5,150,105,0.3); transform: translateY(-1px); }
  `}

  ${({ variant }) => variant === "outline" && css`
    background: ${C.surface};
    color: ${C.textMuted};
    border-color: ${C.borderStrong};
    &:hover:not(:disabled) { background: ${C.surface2}; color: ${C.text}; border-color: #cbd5e1; }
  `}

  &:disabled { opacity: 0.5; cursor: not-allowed; transform: none !important; }
  &:active:not(:disabled) { transform: scale(0.97); }
`;

const IconBtn = styled.button`
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid ${C.borderStrong};
  background: ${C.surface};
  color: ${C.textMuted};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
  &:hover { background: ${C.surface2}; color: ${C.primary}; border-color: #cbd5e1; }
  &:active { transform: scale(0.95); }
`;

// ─── Filter Bar ───────────────────────────────────────────────────────────────
const FilterCard = styled.div`
  background: ${C.surface};
  border: 1px solid ${C.borderStrong};
  border-radius: 12px;
  padding: 9px 12px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 8px;
  align-items: end;
  box-shadow: 0 1px 3px rgba(0,0,0,0.03);

  @media (max-width: 640px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

const Label = styled.label`
  font-size: 0.65rem;
  font-weight: 700;
  color: ${C.textFaint};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const inputBase = css`
  background: ${C.surface};
  border: 1px solid ${C.borderStrong};
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 500;
  font-family: inherit;
  color: ${C.text};
  width: 100%;
  box-sizing: border-box;
  outline: none;
  height: 33px;
  transition: border-color 0.15s, box-shadow 0.15s;
  &:focus { border-color: ${C.primary}; box-shadow: 0 0 0 3px rgba(13,148,136,0.1); }
  &::placeholder { color: ${C.textFaint}; font-weight: 400; }
`;

const StyledInput = styled.input`${inputBase}`;
const StyledSelect = styled.select`
  ${inputBase}
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%2394a3b8' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 34px;
`;

const SearchWrapper = styled.div`
  position: relative;
  svg.search-icon {
    position: absolute;
    left: 12px; top: 50%;
    transform: translateY(-50%);
    color: ${C.textFaint};
    pointer-events: none;
  }
  svg.clear-icon {
    position: absolute;
    right: 11px; top: 50%;
    transform: translateY(-50%);
    color: ${C.textFaint};
    cursor: pointer;
    &:hover { color: ${C.text}; }
  }
  input { padding-left: 36px; padding-right: 34px; }
`;

const RefreshBtn = styled.button`
  ${inputBase}
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: ${C.primary};
  border-color: ${C.primaryDark};
  color: #fff;
  gap: 6px;
  font-weight: 600;
  font-size: 0.82rem;
  transition: all 0.18s;
  &:hover { background: ${C.primaryDark}; transform: translateY(-1px); }
  &:active { transform: scale(0.97); }
`;

// ─── Stats Bar ────────────────────────────────────────────────────────────────
const StatsRow = styled.div`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
`;

const StatChip = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 14px;
  border-radius: 50px;
  font-size: 0.78rem;
  font-weight: 600;
  border: 1px solid ${({ color }) => color.border};
  background: ${({ color }) => color.bg};
  color: ${({ color }) => color.text};
`;

// ─── Table Container ──────────────────────────────────────────────────────────
const TableCard = styled.div`
  background: ${C.surface};
  border: 1px solid ${C.borderStrong};
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  flex: 1;
  display: flex;
  flex-direction: column;
  ${css`animation: ${fadeUp} 0.35s ease-out;`}
`;

const TableScrollArea = styled.div`
  overflow: auto;
  flex: 1;
  &::-webkit-scrollbar { width: 5px; height: 5px; }
  &::-webkit-scrollbar-track { background: transparent; }
  &::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 860px;
`;

const Thead = styled.thead`
  position: sticky;
  top: 0;
  z-index: 5;
  background: ${C.surface2};
`;

const Th = styled.th`
  padding: 9px 12px;
  text-align: left;
  font-size: 0.68rem;
  font-weight: 800;
  color: ${C.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.7px;
  border-bottom: 1px solid ${C.borderStrong};
  white-space: nowrap;
`;

const Tr = styled.tr`
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.12s;
  &:hover td { background: #f8fafc; }
  &:last-child { border-bottom: none; }
`;

const Td = styled.td`
  padding: 9px 12px;
  font-size: 0.8rem;
  color: ${C.textMuted};
  vertical-align: middle;
  background: ${C.surface};
`;

const DesktopOnly = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  @media (max-width: 768px) {
    display: none;
  }
`;

const MobileCardList = styled.div`
  display: none;
  @media (max-width: 768px) {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
`;

const MobileCard = styled.div`
  background: ${C.surface};
  border: 1px solid ${C.borderStrong};
  border-radius: 12px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.03);
`;

// ─── Status Badge ─────────────────────────────────────────────────────────────
const statusMap = {
    Delivered: C.delivered,
    Received: C.received,
    Cancelled: C.cancelled,
    Ordered: C.ordered,
};

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 11px;
  border-radius: 50px;
  font-size: 0.72rem;
  font-weight: 700;
  white-space: nowrap;
  background:  ${({ status }) => (statusMap[status] || statusMap.Ordered).bg};
  color:       ${({ status }) => (statusMap[status] || statusMap.Ordered).text};
  border: 1px solid ${({ status }) => (statusMap[status] || statusMap.Ordered).border};
`;

const Dot = styled.span`
  width: 6px; height: 6px; border-radius: 50%;
  background: currentColor; display: inline-block;
`;

// ─── Pill Tags ────────────────────────────────────────────────────────────────
const Tag = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 600;
  background: ${C.surface2};
  color: ${C.textMuted};
  border: 1px solid ${C.borderStrong};
  white-space: nowrap;
`;

const ExtraTag = styled(Tag)`
  background: #ecfdf5;
  color: #065f46;
  border-color: #a7f3d0;
`;

// ─── Inline Select (status update) ────────────────────────────────────────────
const InlineSelect = styled.select`
  ${inputBase}
  font-size: 0.78rem;
  padding: 6px 28px 6px 9px;
  width: 120px;
  border-radius: 8px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%2394a3b8' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 9px center;
  appearance: none;
`;

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const SkeletonPulse = styled.div`
  height: ${({ h }) => h || "14px"};
  width: ${({ w }) => w || "100%"};
  border-radius: 6px;
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
  background-size: 600px 100%;
  ${css`animation: ${shimmer} 1.6s ease-in-out infinite;`}
`;

const SkeletonRow = () => (
    <Tr>
        <Td><SkeletonPulse w="70%" /><SkeletonPulse w="50%" h="10px" style={{ marginTop: 6 }} /></Td>
        <Td><SkeletonPulse w="55%" /></Td>
        <Td><SkeletonPulse w="80%" /><SkeletonPulse w="90%" h="10px" style={{ marginTop: 6 }} /></Td>
        <Td><SkeletonPulse w="70px" /></Td>
        <Td><SkeletonPulse w="120px" /></Td>
    </Tr>
);

// ─── Empty State ──────────────────────────────────────────────────────────────
const EmptyWrap = styled.div`
  padding: 80px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: ${C.textFaint};

  .icon-box {
    width: 56px; height: 56px;
    border-radius: 14px;
    background: ${C.surface2};
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 4px;
  }

  h4 { margin: 0; font-size: 1rem; color: ${C.textMuted}; font-weight: 600; }
  p  { margin: 0; font-size: 0.85rem; max-width: 28ch; line-height: 1.5; }
`;

// ─── Table Footer ─────────────────────────────────────────────────────────────
const TableFooter = styled.div`
  padding: 12px 20px;
  border-top: 1px solid ${C.borderStrong};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: ${C.surface2};
  font-size: 0.78rem;
  color: ${C.textFaint};
  font-weight: 500;
  flex-wrap: wrap;
  gap: 8px;
`;

// ─── Spinner (for buttons) ────────────────────────────────────────────────────
const Spinner = styled.span`
  display: inline-block;
  width: 13px; height: 13px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: #fff;
  border-radius: 50%;
  ${css`animation: ${spin} 0.7s linear infinite;`}
`;

const RotatingIcon = styled(FiRefreshCcw)`
  ${({ $refreshing }) => $refreshing && css`
    animation: ${spin} 0.7s linear infinite;
  `}
`;

const getCurrentDefaultSession = () => {
    const h = new Date().getHours();
    if (h < 7) return "Morning";
    if (h < 10) return "Breakfast";
    if (h < 12) return "Mid morning";
    if (h < 16) return "Lunch";
    if (h < 19) return "Evening";
    return "Dinner";
};

// ─── Component ────────────────────────────────────────────────────────────────
const DietOrderReport = () => {
    const today = new Date().toISOString().split("T")[0];

    const [fromDate, setFromDate] = useState(today);
    const [toDate, setToDate] = useState(today);
    const [statusFilter, setStatusFilter] = useState("");
    const [sessionFilter, setSessionFilter] = useState(getCurrentDefaultSession);
    const [dietTypeFilter, setDietTypeFilter] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingOrder, setEditingOrder] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [dietMasters, setDietMasters] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState("issue"); // "issue" | "prep" | "plans"
    const [prepData, setPrepData] = useState({ items: [], diet_type_counts: {}, total_orders: 0, weekday: "" });
    const [activePlans, setActivePlans] = useState([]);
    const [tabLoading, setTabLoading] = useState(false);

    // ── Fetch masters once ─────────────────────────────────────────────────────
    const fetchMasters = useCallback(async () => {
        try {
            const [dm] = await Promise.all([
                apiRequest(`${HmsBaseUrl}get_diet_master/`, "GET"),
            ]);
            if (dm.success) {
                setDietMasters(Array.isArray(dm.data) ? dm.data : dm.data?.data || []);
            }
        } catch (e) { console.error(e); }
    }, []);

    // ── Fetch orders ───────────────────────────────────────────────────────────
    const fetchOrders = useCallback(async (opts = {}) => {
        const isRefresh = opts.refresh;
        isRefresh ? setRefreshing(true) : setLoading(true);
        try {
            const q = [
                `from_date=${fromDate}`,
                `to_date=${toDate}`,
                statusFilter ? `status=${statusFilter}` : "",
                (sessionFilter && sessionFilter !== "Liquids") ? `meal_time=${sessionFilter}` : "",
                dietTypeFilter ? `diet_type=${dietTypeFilter}` : "",
            ].filter(Boolean).join("&");
            const res = await apiRequest(`${HmsBaseUrl}get_all_diet_orders/?${q}`, "GET");
            setOrders(res.success && res.data
                ? (Array.isArray(res.data) ? res.data : res.data.data || [])
                : []);
        } catch (e) { console.error(e); setOrders([]); }
        finally { setLoading(false); setRefreshing(false); }
    }, [fromDate, toDate, statusFilter, sessionFilter, dietTypeFilter]);

    useEffect(() => { fetchMasters(); }, [fetchMasters]);
    useEffect(() => { fetchOrders(); }, [fetchOrders]);

    const fetchPrepSummary = useCallback(async () => {
        setTabLoading(true);
        try {
            const q = `date=${fromDate}&session=${encodeURIComponent(sessionFilter || "ALL")}`;
            const res = await apiRequest(`${HmsBaseUrl}get_diet_preparation_summary/?${q}`, "GET");
            if (res.success && res.data) {
                setPrepData({
                    items: res.data.items || [],
                    diet_type_counts: res.data.diet_type_counts || {},
                    total_orders: res.data.total_orders || 0,
                    weekday: res.data.weekday || "",
                });
            }
        } catch (e) { console.error(e); }
        finally { setTabLoading(false); }
    }, [fromDate, sessionFilter]);

    const fetchActivePlans = useCallback(async () => {
        setTabLoading(true);
        try {
            const res = await apiRequest(`${HmsBaseUrl}get_active_diet_plans/`, "GET");
            if (res.success && res.data) {
                setActivePlans(Array.isArray(res.data) ? res.data : (res.data.data || []));
            }
        } catch (e) { console.error(e); }
        finally { setTabLoading(false); }
    }, []);

    useEffect(() => {
        if (activeTab === "prep") fetchPrepSummary();
        else if (activeTab === "plans") fetchActivePlans();
    }, [activeTab, fetchPrepSummary, fetchActivePlans]);

    const handleBulkStatus = async (fromStatus, toStatus) => {
        const ids = filteredOrders.filter(o => o.status === fromStatus).map(o => o.diet_id);
        if (!ids.length) return;
        const idSet = new Set(ids);
        const snapshot = orders;
        setOrders(prev => prev.map(o => (idSet.has(o.diet_id) ? { ...o, status: toStatus } : o)));
        const res = await apiRequest(`${HmsBaseUrl}bulk_update_diet_status/`, "POST", { diet_ids: ids, status: toStatus });
        if (!res.success) {
            setOrders(snapshot);
            alert(res.error || "Failed to update statuses");
        }
    };

    // ── Body Scroll Lock ───────────────────────────────────────────────────────
    useEffect(() => {
        document.body.classList.add("diet-report-active");
        return () => document.body.classList.remove("diet-report-active");
    }, []);

    // ── Client-side search ─────────────────────────────────────────────────────
    const filteredOrders = useMemo(() => {
        if (!searchTerm) return orders;
        const t = searchTerm.toLowerCase();
        return orders.filter(o => {
            if (sessionFilter === "Liquids") {
                const isLiq = o.schedule_type === "liquid" || /\b\d{1,2}\.\d{2}(am|pm)\b/i.test(o.meal_time || "");
                if (!isLiq) return false;
            }
            if (!t) return true;
            return (
                (o.patient_name || "").toLowerCase().includes(t) ||
                (o.uhid || "").toLowerCase().includes(t) ||
                (o.inpatient_number || "").toLowerCase().includes(t) ||
                (o.room_no || "").toLowerCase().includes(t)
            );
        });
    }, [orders, searchTerm, sessionFilter]);

    // ── Stats counters ─────────────────────────────────────────────────────────
    const stats = useMemo(() => {
        const count = (s) => filteredOrders.filter(o => o.status === s).length;
        return {
            total: filteredOrders.length,
            ordered: count("Ordered"),
            received: count("Received"),
            delivered: count("Delivered"),
            cancelled: count("Cancelled"),
        };
    }, [filteredOrders]);

    // ── Status update (optimistic, zero-refresh) ───────────────────────────────
    const updateStatus = async (id, s) => {
        const prevOrder = orders.find(o => o.diet_id === id);
        const prevStatus = prevOrder?.status;
        setOrders(prev => prev.map(o => (o.diet_id === id ? { ...o, status: s } : o)));
        const res = await apiRequest(`${HmsBaseUrl}update_diet_status/`, "PATCH", { diet_id: id, status: s });
        if (!res.success && prevStatus !== undefined) {
            setOrders(prev => prev.map(o => (o.diet_id === id ? { ...o, status: prevStatus } : o)));
            alert(res.error || "Failed to update diet status");
        }
    };

    const formatDietRemarks = (o) =>
        [o?.remarks, o?.special_diet_note, o?.special_instructions].filter(Boolean).join(" | ");

    // ── Export PDF (Dietician Report) ─────────────────────────────────────────
    const handleExportDieticianPDF = () => {
        const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
        doc.setFontSize(14);
        doc.setTextColor(15, 118, 110);
        doc.text("SHANMUGA HOSPITAL - DIETICIAN DAILY DIET REPORT", 14, 14);

        doc.setFontSize(9.5);
        doc.setTextColor(71, 85, 105);
        const dateLabel = fromDate === toDate ? fromDate : `${fromDate} to ${toDate}`;
        doc.text(`Date: ${dateLabel}   |   Session: ${sessionFilter || "All"}   |   Diet Type: ${dietTypeFilter || "All"}   |   Total Requests: ${filteredOrders.length}`, 14, 20);

        const dietSummary = Object.entries(
            filteredOrders.reduce((acc, o) => {
                if (o.status === "Cancelled") return acc;
                const k = o.diet_type || "Unknown";
                acc[k] = (acc[k] || 0) + 1;
                return acc;
            }, {})
        ).map(([k, v]) => `${k}: ${v}`).join("  |  ");

        if (dietSummary) {
            doc.setFontSize(8.5);
            doc.text(`Summary: ${dietSummary}`, 14, 25.5, { maxWidth: 268 });
        }

        const rows = filteredOrders.map((o, idx) => {
            const extrasTxt = Array.isArray(o.extra_items) && o.extra_items.length > 0
                ? `\n+ Extras: ${o.extra_items.map(e => `${e.item || e.item_name} x${e.qty}`).join(", ")}`
                : "";
            return [
                idx + 1,
                `${o.meal_time || "-"}\n${o.order_date || ""} ${o.order_time || ""}`,
                `${o.ward_name || "-"}\nRoom ${o.room_no || "-"}`,
                `${o.inpatient_number || "-"}\n${o.uhid || "-"}`,
                o.patient_name || "-",
                o.diet_type || "-",
                `${o.food_items || "-"}${extrasTxt}`,
                o.status || "-",
                formatDietRemarks(o),
            ];
        });

        autoTable(doc, {
            startY: dietSummary ? 31 : 24,
            head: [["#", "Time / Session", "Ward / Room", "IP No / UHID", "Patient Name", "Diet Type", "Menu / Extras", "Status", "Remarks"]],
            body: rows,
            styles: { fontSize: 8, cellPadding: 2.2, overflow: "linebreak", valign: "top" },
            headStyles: { fillColor: [13, 148, 136], textColor: 255, fontStyle: "bold" },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            columnStyles: {
                0: { cellWidth: 8 },
                1: { cellWidth: 28 },
                2: { cellWidth: 28 },
                3: { cellWidth: 28 },
                4: { cellWidth: 35 },
                5: { cellWidth: 28 },
                6: { cellWidth: 66 },
                7: { cellWidth: 18 },
                8: { cellWidth: 30 },
            },
        });

        doc.save(`Dietician_Diet_Report_${fromDate}_to_${toDate}.pdf`);
    };

    // ── Export XLS ─────────────────────────────────────────────────────────────
    const handleExportXLS = () => {
        const data = filteredOrders.map(o => ({
            "Order Date": o.order_date,
            "Order Time": o.order_time,
            "Patient": o.patient_name,
            "UHID": o.uhid,
            "IP Number": o.inpatient_number,
            "Ward / Room": `${o.ward_name} / ${o.room_no}`,
            "Session": o.meal_time,
            "Diet Type": o.diet_type,
            "Food Items": o.food_items,
            "Extras": (o.extra_items || []).map(e => `${e.item || e.item_name} (x${e.qty})`).join(", "),
            "Remarks / Notes": formatDietRemarks(o),
            "Attenders": o.attender_count,
            "Status": o.status,
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "DietOrders");
        XLSX.writeFile(wb, `DietReport_${fromDate}_to_${toDate}.xlsx`);
    };

    // ── Print single slip ──────────────────────────────────────────────────────
    const handlePrintSingleSlip = (o) => {
        const w = window.open("", "_blank", "width=360,height=520");
        w.document.write(`
      <html><head><style>
        body{font-family:monospace;width:80mm;padding:12px;margin:0}
        .center{text-align:center;font-weight:800;font-size:16px;margin-bottom:10px}
        .row{margin:5px 0;font-size:13px}
        hr{border:1px dashed #000;margin:8px 0}
        .box{background:#f5f5f5;padding:8px;font-size:12px;margin-top:6px;border-radius:3px}
        .delivery{margin-top:15px; border:1px solid #000; padding:10px; font-weight:800; text-align:center; font-size:14px}
        .footer{text-align:center;font-size:10px;margin-top:12px;color:#666}
      </style></head><body>
        <div class="center">DIET ORDER SLIP</div><hr/>
        <div class="row"><b>NAME:</b> ${o.patient_name}</div>
        <div class="row"><b>UHID:</b> ${o.uhid} &nbsp; <b>IP:</b> ${o.inpatient_number}</div>
        <div class="row"><b>ROOM:</b> ${o.ward_name} / ${o.room_no}</div>
        <hr/>
        <div class="row"><b>MEAL:</b> ${o.meal_time}</div>
        <div class="row"><b>DIET:</b> ${o.diet_type}</div>
        <div class="box"><b>Base:</b> ${o.food_items || "Normal Diet"}
          ${o.extra_items?.length ? `<hr style="border:1px solid #ccc;margin:5px 0"><b>Extras:</b> ${o.extra_items.map(e => `${e.item || e.item_name} x${e.qty}`).join(", ")}` : ""}
          ${formatDietRemarks(o) ? `<hr style="border:1px solid #ccc;margin:5px 0"><b>Remarks:</b> ${formatDietRemarks(o)}` : ""}
        </div>
        <div class="delivery">DELIVERY: [ ] RECEIVED</div>
        <div class="footer">Printed: ${new Date().toLocaleString()}</div>
        <script>window.onload=()=>{window.print();window.close();}</script>
      </body></html>`);
        w.document.close();
    };

    // ── Print all slips ────────────────────────────────────────────────────────
    const handlePrintAllSlips = () => {
        const w = window.open("", "_blank");
        const slips = filteredOrders.map(o => `
      <div class="slip">
        <div class="header">DIET ORDER SLIP</div>
        <div class="row"><b>Patient:</b> ${o.patient_name}</div>
        <div class="row"><b>UHID:</b> ${o.uhid} | <b>IP:</b> ${o.inpatient_number}</div>
        <div class="row"><b>Location:</b> ${o.ward_name} / ${o.room_no}</div>
        <div class="row"><b>Session:</b> ${o.meal_time} | <b>Diet:</b> ${o.diet_type}</div>
        <div class="items"><b>Base:</b> ${o.food_items || "-"}
          ${o.extra_items?.length ? `<div style="margin-top:4px;border-top:1px solid #ddd;padding-top:4px"><b>Extras:</b> ${o.extra_items.map(e => `${e.item || e.item_name} x${e.qty}`).join(", ")}</div>` : ""}
          ${formatDietRemarks(o) ? `<div style="margin-top:4px;border-top:1px solid #ddd;padding-top:4px"><b>Remarks:</b> ${formatDietRemarks(o)}</div>` : ""}
        </div>
        <div class="footer">${new Date().toLocaleTimeString()}</div>
      </div><div class="pb"></div>
    `).join("");
        w.document.write(`
      <html><head><title>Batch Slips</title>
      <style>
        body{font-family:sans-serif;width:80mm;margin:0;padding:0}
        .slip{padding:10px;border-bottom:1px dashed #000;break-inside:avoid}
        .header{text-align:center;font-weight:800;border-bottom:2px solid #000;margin-bottom:6px;font-size:14px}
        .row{font-size:12px;margin:3px 0}
        .items{font-size:11px;background:#f0f0f0;padding:6px;margin-top:5px;border-radius:3px}
        .footer{font-size:10px;text-align:center;margin-top:5px;color:#666}
        .pb{page-break-after:always}
      </style></head>
      <body>${slips}
        <script>window.onload=()=>{window.print();window.close();}</script>
      </body></html>`);
        w.document.close();
    };

    // ── Delivery checklist ─────────────────────────────────────────────────────
    const handlePrintDeliveryChecklist = () => {
        const w = window.open("", "_blank");
        const sorted = [...filteredOrders].sort((a, b) =>
            a.ward_name !== b.ward_name
                ? a.ward_name.localeCompare(b.ward_name)
                : (a.room_no || "").localeCompare(b.room_no || "")
        );
        const rows = sorted.map((o, i) => `
      <tr>
        <td style="text-align: center;">${i + 1}</td>
        <td><b>${o.ward_name}</b> / ${o.room_no}</td>
        <td>
            <div style="font-weight: 700;">${o.patient_name}</div>
            <div style="font-size: 10px; color: #666;">${o.uhid} | ${o.inpatient_number}</div>
        </td>
        <td>${o.meal_time}<br/><small>${o.diet_type}</small></td>
        <td><div style="max-width: 200px;">${(o.extra_items || []).map(e => `${e.item || e.item_name} x${e.qty}`).join(", ") || "—"}</div></td>
        <td style="text-align:center;"><div style="width: 25px; height: 25px; border: 2px solid #000; margin: 0 auto;"></div></td>
      </tr>`).join("");
        w.document.write(`
      <html><head><title>Delivery Checklist</title>
      <style>
        @page { size: A4; margin: 15mm; }
        body{font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding:0; margin:0; color: #111; }
        .container { padding: 20px; }
        .header-box { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 20px; }
        h2{ margin: 0; font-size: 22px; text-transform: uppercase; }
        .meta-info { font-size: 12px; color: #444; }
        table{width:100%; border-collapse:collapse; }
        th,td{ border: 1px solid #999; padding: 10px; text-align: left; font-size: 11px; }
        th{ background: #f0f0f0; font-weight: 700; text-transform: uppercase; font-size: 10px; }
        .signature-area { margin-top: 50px; display: flex; justify-content: space-between; }
        .sig-line { border-top: 1px solid #000; width: 220px; padding-top: 5px; text-align: center; font-size: 11px; font-weight: 600; }
        @media print {
            .container { padding: 0; }
            th { background-color: #f0f0f0 !important; -webkit-print-color-adjust: exact; }
        }
      </style></head>
      <body>
        <div class="container">
            <div class="header-box">
                <div>
                    <h2>Diet Delivery Checklist</h2>
                    <div class="meta-info">Date: <b>${new Date().toLocaleDateString()}</b> | Session: <b>${sessionFilter || "All Sessions"}</b></div>
                </div>
                <div class="meta-info">Total Orders: <b>${sorted.length}</b></div>
            </div>
            <table>
              <thead><tr><th style="width:30px">#</th><th style="width:120px">Location</th><th>Patient Details</th><th style="width:100px">Meal & Diet</th><th>Extras</th><th style="width:50px; text-align:center">✓</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
            <div class="signature-area">
              <div class="sig-line">Kitchen In-charge</div>
              <div class="sig-line">Ward Nurse / Supervisor</div>
            </div>
        </div>
        <script>window.onload=()=>{window.print();window.close();}</script>
      </body></html>`);
        w.document.close();
    };

    // ─── Render ────────────────────────────────────────────────────────────────
    return (
        <>
            <GlobalStyle />
            <Shell>
                {/* ── Top Bar ─────────────────────────────────────────────────────── */}
                <TopBar>
                    <PageTitle>
                        <span className="icon">🍱</span>
                        Diet Fulfillment Hub
                    </PageTitle>
                    <HeaderActions>
                        <Btn
                            variant="success"
                            onClick={handlePrintDeliveryChecklist}
                            disabled={filteredOrders.length === 0}
                        >
                            <FiCheckSquare size={14} /> Delivery Checklist
                        </Btn>
                        <Btn
                            variant="primary"
                            onClick={handlePrintAllSlips}
                            disabled={filteredOrders.length === 0}
                        >
                            <FiPrinter size={14} /> Print All Slips
                        </Btn>
                        <Btn
                            variant="outline"
                            onClick={handleExportXLS}
                            disabled={filteredOrders.length === 0}
                        >
                            <FiFileText size={14} /> Export XLSX
                        </Btn>
                        <Btn
                            variant="primary"
                            onClick={handleExportDieticianPDF}
                            disabled={filteredOrders.length === 0}
                        >
                            <FiFileText size={14} /> Export PDF
                        </Btn>
                    </HeaderActions>
                </TopBar>

                {/* ── Workflow Tabs (Segmented Bar) ── */}
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{
                        display: "inline-flex",
                        gap: "4px",
                        flexWrap: "wrap",
                        background: "#e2e8f0",
                        padding: "4px",
                        borderRadius: "12px",
                    }}>
                        {[
                            { id: "issue", label: "🍽️ Canteen Issue", count: filteredOrders.length },
                            { id: "prep", label: "👨‍🍳 Diet Preparation", count: prepData.items.length },
                            { id: "plans", label: "🔄 Active Diet Requests", count: activePlans.length },
                            { id: "dietician", label: "📋 Dietician Report", count: filteredOrders.length },
                        ].map(t => {
                            const isAct = activeTab === t.id;
                            return (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setActiveTab(t.id)}
                                    style={{
                                        padding: "7px 14px",
                                        borderRadius: "9px",
                                        border: "none",
                                        background: isAct ? "#ffffff" : "transparent",
                                        color: isAct ? C.primaryDark : C.textMuted,
                                        fontWeight: isAct ? 800 : 600,
                                        fontSize: "0.82rem",
                                        cursor: "pointer",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "7px",
                                        boxShadow: isAct ? "0 1px 3px rgba(15,23,42,0.1)" : "none",
                                        transition: "all 0.15s ease",
                                    }}
                                >
                                    <span>{t.label}</span>
                                    {t.count > 0 && (
                                        <span style={{
                                            fontSize: "0.7rem",
                                            padding: "1px 7px",
                                            borderRadius: "999px",
                                            background: isAct ? C.primaryTint : "rgba(255,255,255,0.65)",
                                            color: isAct ? C.primaryDark : C.textMuted,
                                            fontWeight: 800,
                                        }}>
                                            {t.count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                    {activeTab === "issue" && stats.ordered > 0 && (
                        <div style={{ display: "flex", gap: "8px" }}>
                            <Btn variant="outline" onClick={() => handleBulkStatus("Ordered", "Delivered")}>
                                <FiCheckSquare size={14} /> Mark {stats.ordered} Ordered → Delivered
                            </Btn>
                        </div>
                    )}
                </div>

                {/* ── Quick Session Pills ── */}
                <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", alignItems: "center" }}>
                    {[
                        { value: "", label: "All Sessions" },
                        { value: "Morning", label: "🌅 Morning" },
                        { value: "Breakfast", label: "🍳 Breakfast" },
                        { value: "Mid morning", label: "🍎 Mid morning" },
                        { value: "Lunch", label: "🍛 Lunch" },
                        { value: "Evening", label: "☕ Evening" },
                        { value: "Dinner", label: "🌙 Dinner" },
                        { value: "Liquids", label: "🥤 Liquids (2-hr)" },
                    ].map(pill => {
                        const active = sessionFilter === pill.value;
                        return (
                            <button
                                key={pill.value || "ALL"}
                                type="button"
                                onClick={() => setSessionFilter(pill.value)}
                                style={{
                                    padding: "4px 10px",
                                    borderRadius: "999px",
                                    border: `1px solid ${active ? C.primary : C.border}`,
                                    background: active ? C.primary : "#ffffff",
                                    color: active ? "#ffffff" : C.textMuted,
                                    fontWeight: active ? 700 : 600,
                                    fontSize: "0.73rem",
                                    cursor: "pointer",
                                    transition: "all 0.15s ease",
                                }}
                            >
                                {pill.label}
                            </button>
                        );
                    })}
                </div>

                {/* ── Filters ──────────────────────────────────────────────────────── */}
                <FilterCard>
                    <FormGroup>
                        <Label>From Date</Label>
                        <StyledInput type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
                    </FormGroup>
                    <FormGroup>
                        <Label>To Date</Label>
                        <StyledInput type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
                    </FormGroup>
                    <FormGroup>
                        <Label>Meal Session</Label>
                        <StyledSelect value={sessionFilter} onChange={e => setSessionFilter(e.target.value)}>
                            <option value="">All Meals</option>
                            <option>Morning</option>
                            <option>Breakfast</option>
                            <option>Mid morning</option>
                            <option>Lunch</option>
                            <option>Snacks</option>
                            <option>Evening</option>
                            <option>Dinner</option>
                            <option>Liquids</option>
                            <option>6.00am</option>
                            <option>8.00am</option>
                            <option>10.00am</option>
                            <option>12.00pm</option>
                            <option>2.00pm</option>
                            <option>4.00pm</option>
                            <option>6.00pm</option>
                            <option>8.00pm</option>
                            <option>10.00pm</option>
                        </StyledSelect>
                    </FormGroup>
                    <FormGroup>
                        <Label>Diet Type</Label>
                        <StyledSelect value={dietTypeFilter} onChange={e => setDietTypeFilter(e.target.value)}>
                            <option value="">All Types</option>
                            {dietMasters.map(d => (
                                <option key={d.diet_id} value={d.diet_name}>{d.diet_name}</option>
                            ))}
                        </StyledSelect>
                    </FormGroup>
                    <FormGroup>
                        <Label>Status</Label>
                        <StyledSelect value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                            <option value="">All Statuses</option>
                            <option>Ordered</option>
                            <option>Received</option>
                            <option>Delivered</option>
                            <option>Cancelled</option>
                        </StyledSelect>
                    </FormGroup>
                    <FormGroup>
                        <Label>Search</Label>
                        <SearchWrapper>
                            <FiSearch size={14} className="search-icon" />
                            <StyledInput
                                placeholder="Name, UHID, IP, Room…"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                            {searchTerm && (
                                <FiX size={14} className="clear-icon" onClick={() => setSearchTerm("")} />
                            )}
                        </SearchWrapper>
                    </FormGroup>
                    <FormGroup>
                        <Label>&nbsp;</Label>
                        <RefreshBtn onClick={() => fetchOrders({ refresh: true })} title="Refresh">
                            <RotatingIcon size={14} $refreshing={refreshing} />
                            Refresh
                        </RefreshBtn>
                    </FormGroup>
                </FilterCard>

                {/* ── Stats Row ────────────────────────────────────────────────────── */}
                {!loading && filteredOrders.length > 0 && (
                    <StatsRow>
                        <StatChip color={{ bg: "#f1f5f9", text: "#334155", border: "#cbd5e1" }}>
                            <Dot style={{ background: "#64748b" }} />
                            Total: <strong>{stats.total}</strong>
                        </StatChip>
                        {stats.ordered > 0 && (
                            <StatChip color={C.ordered}>
                                <Dot /> Ordered: <strong>{stats.ordered}</strong>
                            </StatChip>
                        )}
                        {stats.received > 0 && (
                            <StatChip color={C.received}>
                                <Dot /> Received: <strong>{stats.received}</strong>
                            </StatChip>
                        )}
                        {stats.delivered > 0 && (
                            <StatChip color={C.delivered}>
                                <Dot /> Delivered: <strong>{stats.delivered}</strong>
                            </StatChip>
                        )}
                        {stats.cancelled > 0 && (
                            <StatChip color={C.cancelled}>
                                <Dot /> Cancelled: <strong>{stats.cancelled}</strong>
                            </StatChip>
                        )}
                    </StatsRow>
                )}

                {/* ── Table ────────────────────────────────────────────────────────── */}
                {activeTab === "prep" ? (
                    <TableCard>
                        <div style={{ padding: "12px 18px", borderBottom: `1px solid ${C.borderStrong}`, display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", background: "#f8fafc" }}>
                            <div style={{ fontWeight: 700, fontSize: "0.9rem", color: C.text }}>
                                Kitchen Preparation — {fromDate} ({prepData.weekday || "Today"}) · {prepData.total_orders} Meal Orders
                            </div>
                            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                {Object.entries(prepData.diet_type_counts || {}).map(([dt, cnt]) => (
                                    <Tag key={dt} style={{ background: C.primaryTint, color: C.primaryDark, border: `1px solid ${C.primaryBorder}` }}>
                                        {dt}: <strong>{cnt}</strong>
                                    </Tag>
                                ))}
                            </div>
                        </div>
                        <TableScrollArea>
                            <Table>
                                <Thead>
                                    <tr>
                                        <Th>Session</Th>
                                        <Th>Food Item</Th>
                                        <Th>Portion / Qty</Th>
                                        <Th>Total Patients</Th>
                                        <Th>Diet Types</Th>
                                    </tr>
                                </Thead>
                                <tbody>
                                    {tabLoading ? (
                                        Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                                    ) : prepData.items.length === 0 ? (
                                        <tr>
                                            <Td colSpan="5" style={{ padding: 0, border: "none" }}>
                                                <EmptyWrap>
                                                    <div className="icon-box"><FiInbox size={22} color={C.textFaint} /></div>
                                                    <h4>No items to prepare</h4>
                                                    <p>Assign standing diets to admitted patients or select a different date/session.</p>
                                                </EmptyWrap>
                                            </Td>
                                        </tr>
                                    ) : (
                                        prepData.items.map((row, idx) => (
                                            <Tr key={idx}>
                                                <Td><Tag>{row.session}</Tag></Td>
                                                <Td style={{ fontWeight: 700, color: C.text }}>{row.item}</Td>
                                                <Td style={{ color: C.textMuted }}>{row.qty || "Standard"}</Td>
                                                <Td>
                                                    <span style={{ background: C.primaryTint, color: C.primaryDark, padding: "3px 10px", borderRadius: "999px", fontWeight: 800, fontSize: "0.85rem" }}>
                                                        {row.patient_count}
                                                    </span>
                                                </Td>
                                                <Td style={{ fontSize: "0.78rem", color: C.textMuted }}>{(row.diet_types || []).join(", ")}</Td>
                                            </Tr>
                                        ))
                                    )}
                                </tbody>
                            </Table>
                        </TableScrollArea>
                    </TableCard>
                ) : activeTab === "plans" ? (
                    <TableCard>
                        <TableScrollArea>
                            <Table>
                                <Thead>
                                    <tr>
                                        <Th>Patient</Th>
                                        <Th>Ward / Room</Th>
                                        <Th>Active Standing Diet</Th>
                                        <Th>Started</Th>
                                        <Th style={{ textAlign: "right" }}>Edit Diet</Th>
                                    </tr>
                                </Thead>
                                <tbody>
                                    {tabLoading ? (
                                        Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                                    ) : activePlans.length === 0 ? (
                                        <tr>
                                            <Td colSpan="5" style={{ padding: 0, border: "none" }}>
                                                <EmptyWrap>
                                                    <div className="icon-box"><FiInbox size={22} color={C.textFaint} /></div>
                                                    <h4>No active standing diet plans</h4>
                                                    <p>Assign a standing diet from Ward Management → Diet Request.</p>
                                                </EmptyWrap>
                                            </Td>
                                        </tr>
                                    ) : (
                                        activePlans
                                            .filter(p => !searchTerm || (p.patient_name || "").toLowerCase().includes(searchTerm.toLowerCase()) || (p.inpatient_number || "").toLowerCase().includes(searchTerm.toLowerCase()) || (p.uhid || "").toLowerCase().includes(searchTerm.toLowerCase()))
                                            .map(p => (
                                                <Tr key={p.plan_id}>
                                                    <Td>
                                                        <div style={{ fontWeight: 700, color: C.text }}>{p.patient_name}</div>
                                                        <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                                                            <Tag>{p.uhid}</Tag>
                                                            <Tag>{p.inpatient_number}</Tag>
                                                        </div>
                                                    </Td>
                                                    <Td>
                                                        <div style={{ fontWeight: 700, color: C.textMuted, fontSize: "0.82rem" }}>{p.ward_name}</div>
                                                        <Tag>Room {p.room_no || "—"}</Tag>
                                                    </Td>
                                                    <Td>
                                                        <span style={{ background: C.primaryTint, color: C.primaryDark, border: `1px solid ${C.primaryBorder}`, padding: "4px 10px", borderRadius: 8, fontWeight: 800, fontSize: "0.82rem" }}>
                                                            🔄 {p.diet_type}
                                                        </span>
                                                        {(p.special_diet_note || p.special_instructions) && (
                                                            <div style={{ fontSize: "0.74rem", color: "#b45309", marginTop: 4, fontWeight: 600 }}>
                                                                📝 {[p.special_diet_note, p.special_instructions].filter(Boolean).join(" | ")}
                                                            </div>
                                                        )}
                                                    </Td>
                                                    <Td style={{ fontSize: "0.8rem", color: C.textMuted }}>{p.started_at}</Td>
                                                    <Td style={{ textAlign: "right" }}>
                                                        <IconBtn
                                                            onClick={() => {
                                                                setEditingOrder({
                                                                    uhid: p.uhid,
                                                                    ipNumber: p.inpatient_number,
                                                                    firstName: p.patient_name,
                                                                    wardName: p.ward_name,
                                                                    roomNo: p.room_no,
                                                                });
                                                                setShowEditModal(true);
                                                            }}
                                                            title="Change Standing Diet"
                                                        >
                                                            <FiEdit2 size={14} />
                                                        </IconBtn>
                                                    </Td>
                                                </Tr>
                                            ))
                                    )}
                                </tbody>
                            </Table>
                        </TableScrollArea>
                    </TableCard>
                ) : activeTab === "dietician" ? (
                    <TableCard>
                        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.borderStrong}`, display: "flex", flexDirection: "column", gap: "8px", background: "#f8fafc" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                                <div style={{ fontWeight: 800, fontSize: "0.92rem", color: C.text }}>
                                    📋 Dietician Daily Report — {fromDate}{toDate !== fromDate ? ` to ${toDate}` : ""} ({filteredOrders.length} Requests)
                                </div>
                                {dietTypeFilter && (
                                    <button
                                        type="button"
                                        onClick={() => setDietTypeFilter("")}
                                        style={{ fontSize: "0.74rem", fontWeight: 700, border: `1px solid ${C.borderStrong}`, background: "#fff", borderRadius: "6px", padding: "3px 8px", cursor: "pointer", color: C.textMuted }}
                                    >
                                        Clear Diet Filter ✕
                                    </button>
                                )}
                            </div>
                            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                {Object.entries(
                                    filteredOrders.reduce((acc, o) => {
                                        if (o.status === "Cancelled") return acc;
                                        const k = o.diet_type || "Unknown";
                                        acc[k] = (acc[k] || 0) + 1;
                                        return acc;
                                    }, {})
                                ).map(([dt, cnt]) => {
                                    const activeChip = dietTypeFilter.toUpperCase() === dt.toUpperCase();
                                    return (
                                        <button
                                            key={dt}
                                            type="button"
                                            onClick={() => setDietTypeFilter(activeChip ? "" : dt)}
                                            style={{
                                                background: activeChip ? C.primary : "#ffffff",
                                                color: activeChip ? "#ffffff" : C.primaryDark,
                                                border: `1px solid ${activeChip ? C.primary : C.primaryBorder}`,
                                                padding: "3px 10px",
                                                borderRadius: "999px",
                                                fontSize: "0.74rem",
                                                fontWeight: 700,
                                                cursor: "pointer",
                                                transition: "all 0.15s",
                                            }}
                                        >
                                            {dt}: <strong>{cnt}</strong>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        <TableScrollArea>
                            <Table>
                                <Thead>
                                    <tr>
                                        <Th>Time / Session</Th>
                                        <Th>Ward / Room</Th>
                                        <Th>IP No & UHID</Th>
                                        <Th>Patient Name</Th>
                                        <Th>Diet Type</Th>
                                        <Th>Menu / Extras</Th>
                                        <Th>Remarks</Th>
                                        <Th>Status</Th>
                                    </tr>
                                </Thead>
                                <tbody>
                                    {loading ? (
                                        Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
                                    ) : filteredOrders.length === 0 ? (
                                        <tr>
                                            <Td colSpan="8" style={{ padding: 0, border: "none" }}>
                                                <EmptyWrap>
                                                    <div className="icon-box"><FiInbox size={22} color={C.textFaint} /></div>
                                                    <h4>No diet requests found</h4>
                                                    <p>Try adjusting date, session, or diet filters.</p>
                                                </EmptyWrap>
                                            </Td>
                                        </tr>
                                    ) : (
                                        filteredOrders.map(o => {
                                            const sameWardRoom = String(o.ward_name || "").trim().toUpperCase() === String(o.room_no || "").trim().toUpperCase();
                                            return (
                                            <Tr key={o.diet_id}>
                                                <Td>
                                                    <div style={{ fontWeight: 800, color: C.primaryDark }}>{o.meal_time}</div>
                                                    <div style={{ fontSize: "0.73rem", color: C.textFaint }}>{o.order_date} · {o.order_time}</div>
                                                </Td>
                                                <Td>
                                                    <div style={{ fontWeight: 700, color: C.text, fontSize: "0.82rem" }}>{o.ward_name || o.room_no || "-"}</div>
                                                    {!sameWardRoom && o.room_no && <Tag>Room {o.room_no}</Tag>}
                                                </Td>
                                                <Td>
                                                    <div style={{ fontWeight: 700, color: C.text }}>{o.inpatient_number || "-"}</div>
                                                    <div style={{ fontSize: "0.73rem", color: C.textFaint }}>{o.uhid}</div>
                                                </Td>
                                                <Td style={{ fontWeight: 700, color: C.text }}>{o.patient_name}</Td>
                                                <Td>
                                                    <span style={{ background: C.primaryTint, color: C.primaryDark, border: `1px solid ${C.primaryBorder}`, padding: "3px 9px", borderRadius: 7, fontWeight: 800, fontSize: "0.78rem", whiteSpace: "nowrap" }}>
                                                        {o.diet_type}
                                                    </span>
                                                </Td>
                                                <Td style={{ maxWidth: "250px" }}>
                                                    {o.food_items ? (
                                                        <div style={{ fontSize: "0.78rem", color: C.textMuted }}>{o.food_items}</div>
                                                    ) : (
                                                        <span style={{ fontSize: "0.74rem", color: C.textFaint }}>Standard diet</span>
                                                    )}
                                                    {Array.isArray(o.extra_items) && o.extra_items.length > 0 && (
                                                        <div style={{ fontSize: "0.74rem", color: C.indigo, fontWeight: 700, marginTop: "2px" }}>
                                                            + {o.extra_items.map(e => `${e.item || e.item_name} x${e.qty}`).join(", ")}
                                                        </div>
                                                    )}
                                                </Td>
                                                <Td style={{ maxWidth: "180px" }}>
                                                    {formatDietRemarks(o) ? (
                                                        <span style={{
                                                            fontSize: "0.73rem",
                                                            color: "#b45309",
                                                            background: "#fffbeb",
                                                            border: "1px solid #fde68a",
                                                            padding: "2px 7px",
                                                            borderRadius: 5,
                                                            fontWeight: 600,
                                                            display: "inline-block",
                                                        }}>
                                                            {formatDietRemarks(o)}
                                                        </span>
                                                    ) : (
                                                        <span style={{ color: C.textFaint }}>—</span>
                                                    )}
                                                </Td>
                                                <Td>
                                                    <StatusBadge status={o.status}>
                                                        <Dot /> {o.status}
                                                    </StatusBadge>
                                                </Td>
                                            </Tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </Table>
                        </TableScrollArea>
                    </TableCard>
                ) : (
                <TableCard>
                    <MobileCardList style={{ padding: "8px" }}>
                        {loading ? (
                            <div style={{ textAlign: "center", padding: 24, color: C.textFaint }}>Loading orders...</div>
                        ) : filteredOrders.length === 0 ? (
                            <EmptyWrap>
                                <div className="icon-box"><FiInbox size={20} color={C.textFaint} /></div>
                                <h4>No orders found</h4>
                                <p>Try adjusting your filters or date range.</p>
                            </EmptyWrap>
                        ) : (
                            filteredOrders.map(o => {
                                const remarks = formatDietRemarks(o);
                                return (
                                    <MobileCard key={o.diet_id}>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                                            <div>
                                                <div style={{ fontWeight: 700, color: C.text, fontSize: "0.86rem" }}>{o.patient_name}</div>
                                                <div style={{ fontSize: "0.72rem", color: C.textFaint }}>
                                                    {o.uhid} · {o.inpatient_number} · {o.ward_name}{o.room_no && o.room_no !== o.ward_name ? ` (${o.room_no})` : ""}
                                                </div>
                                            </div>
                                            <StatusBadge status={o.status}><Dot /> {o.status}</StatusBadge>
                                        </div>
                                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", fontSize: "0.76rem" }}>
                                            <Tag>{o.meal_time}</Tag>
                                            <strong style={{ color: C.primaryDark }}>{o.diet_type}</strong>
                                            <span style={{ color: C.textFaint, marginLeft: "auto", fontSize: "0.7rem" }}>{o.order_time}</span>
                                        </div>
                                        {o.food_items && (
                                            <div style={{ fontSize: "0.75rem", color: C.textMuted, background: C.surface2, padding: "4px 8px", borderRadius: 6 }}>
                                                {o.food_items}
                                            </div>
                                        )}
                                        {remarks && (
                                            <div style={{ fontSize: "0.72rem", color: "#b45309", background: "#fffbeb", border: "1px solid #fde68a", padding: "3px 8px", borderRadius: 6, fontWeight: 600 }}>
                                                📝 {remarks}
                                            </div>
                                        )}
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, paddingTop: 4, borderTop: "1px solid #f1f5f9" }}>
                                            <InlineSelect
                                                value={o.status}
                                                onChange={e => updateStatus(o.diet_id, e.target.value)}
                                                style={{ flex: 1, width: "auto" }}
                                            >
                                                <option>Ordered</option>
                                                <option>Received</option>
                                                <option>Delivered</option>
                                                <option>Cancelled</option>
                                            </InlineSelect>
                                            {o.status !== "Delivered" && o.status !== "Cancelled" && (
                                                <Btn variant="success" onClick={() => updateStatus(o.diet_id, "Delivered")} style={{ padding: "5px 10px", fontSize: "0.72rem" }}>
                                                    ✓ Deliver
                                                </Btn>
                                            )}
                                            <IconBtn onClick={() => handlePrintSingleSlip(o)} title="Print slip" style={{ width: 30, height: 30 }}>
                                                <FiPrinter size={13} />
                                            </IconBtn>
                                        </div>
                                    </MobileCard>
                                );
                            })
                        )}
                    </MobileCardList>

                    <DesktopOnly>
                    <TableScrollArea>
                        <Table>
                            <Thead>
                                <tr>
                                    <Th>Patient</Th>
                                    <Th>Location</Th>
                                    <Th>Meal & Diet</Th>
                                    <Th>Remarks</Th>
                                    <Th>Status</Th>
                                    <Th style={{ textAlign: "right" }}>Actions</Th>
                                </tr>
                            </Thead>
                            <tbody>
                                {loading ? (
                                    Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
                                ) : filteredOrders.length === 0 ? (
                                    <tr>
                                        <Td colSpan="6" style={{ padding: 0, border: "none" }}>
                                            <EmptyWrap>
                                                <div className="icon-box">
                                                    <FiInbox size={22} color={C.textFaint} />
                                                </div>
                                                <h4>No orders found</h4>
                                                <p>Try adjusting your filters or date range.</p>
                                            </EmptyWrap>
                                        </Td>
                                    </tr>
                                ) : (
                                    filteredOrders.map(o => {
                                        const sameWardRoom = String(o.ward_name || "").trim().toUpperCase() === String(o.room_no || "").trim().toUpperCase();
                                        const remarks = formatDietRemarks(o);
                                        return (
                                        <Tr key={o.diet_id}>
                                            {/* ── Patient ─────────────────────────────────────── */}
                                            <Td>
                                                <div style={{ fontWeight: 700, color: C.text, fontSize: "0.84rem", marginBottom: 2 }}>
                                                    {o.patient_name}
                                                </div>
                                                <div style={{ display: "flex", gap: 5, flexWrap: "wrap", alignItems: "center", fontSize: "0.7rem", color: C.textFaint }}>
                                                    <Tag>{o.uhid}</Tag>
                                                    <Tag>{o.inpatient_number}</Tag>
                                                    <span>· {o.order_time}</span>
                                                </div>
                                            </Td>

                                            {/* ── Location ─────────────────────────────────────── */}
                                            <Td>
                                                <div style={{ fontWeight: 700, color: C.text, fontSize: "0.78rem" }}>
                                                    {o.ward_name || o.room_no || "—"}
                                                </div>
                                                {!sameWardRoom && o.room_no && (
                                                    <span style={{
                                                        display: "inline-block",
                                                        background: C.indigoBg,
                                                        color: C.indigo,
                                                        border: `1px solid ${C.indigoBorder}`,
                                                        padding: "1px 7px",
                                                        borderRadius: 6,
                                                        fontSize: "0.7rem",
                                                        fontWeight: 700,
                                                        marginTop: 2,
                                                    }}>
                                                        Room {o.room_no}
                                                    </span>
                                                )}
                                            </Td>

                                            {/* ── Meal & Diet ───────────────────────────────────── */}
                                            <Td style={{ maxWidth: "340px" }}>
                                                {(() => {
                                                    const mealStyles = {
                                                        Breakfast: { icon: "☀️", bg: "#fef3c7", color: "#92400e", border: "#fcd34d" },
                                                        Lunch: { icon: "🌤️", bg: "#d1fae5", color: "#065f46", border: "#6ee7b7" },
                                                        Snacks: { icon: "🥨", bg: "#e0e7ff", color: "#3730a3", border: "#a5b4fc" },
                                                        Dinner: { icon: "🌙", bg: "#e2e8f0", color: "#1e293b", border: "#94a3b8" },
                                                        Liquids: { icon: "🥤", bg: "#e0f2fe", color: "#0369a1", border: "#7dd3fc" },
                                                    };
                                                    const ms = mealStyles[o.meal_time] || { icon: "🍽️", bg: "#f1f5f9", color: "#475569", border: "#cbd5e1" };
                                                    return (
                                                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: o.food_items || remarks ? 4 : 0 }}>
                                                            <span style={{
                                                                display: "inline-flex",
                                                                alignItems: "center",
                                                                gap: 4,
                                                                padding: "1px 7px",
                                                                borderRadius: 6,
                                                                fontSize: "0.7rem",
                                                                fontWeight: 800,
                                                                background: ms.bg,
                                                                color: ms.color,
                                                                border: `1px solid ${ms.border}`,
                                                            }}>
                                                                {ms.icon} {o.meal_time}
                                                            </span>
                                                            <span style={{ color: C.text, fontWeight: 700, fontSize: "0.8rem" }}>{o.diet_type}</span>
                                                        </div>
                                                    );
                                                })()}
                                                {o.food_items && (
                                                    <div style={{ fontSize: "0.74rem", color: C.textMuted, lineHeight: 1.3 }}>
                                                        {o.food_items}
                                                    </div>
                                                )}
                                                {Array.isArray(o.extra_items) && o.extra_items.length > 0 && (
                                                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 3 }}>
                                                        {o.extra_items.map((ex, idx) => (
                                                            <ExtraTag key={idx}>
                                                                +{ex.item || ex.item_name} ×{ex.qty}
                                                            </ExtraTag>
                                                        ))}
                                                    </div>
                                                )}
                                            </Td>

                                            {/* ── Remarks ──────────────────────────────────────── */}
                                            <Td style={{ maxWidth: "180px" }}>
                                                {remarks ? (
                                                    <span style={{
                                                        fontSize: "0.72rem",
                                                        color: "#b45309",
                                                        background: "#fffbeb",
                                                        border: "1px solid #fde68a",
                                                        padding: "2px 7px",
                                                        borderRadius: 5,
                                                        fontWeight: 600,
                                                        display: "inline-block",
                                                    }}>
                                                        {remarks}
                                                    </span>
                                                ) : (
                                                    <span style={{ color: C.textFaint }}>—</span>
                                                )}
                                            </Td>

                                            {/* ── Status ───────────────────────────────────────── */}
                                            <Td>
                                                <StatusBadge status={o.status}>
                                                    <Dot /> {o.status}
                                                </StatusBadge>
                                            </Td>

                                            {/* ── Actions ──────────────────────────────────────── */}
                                            <Td style={{ textAlign: "right" }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end" }}>
                                                    <InlineSelect
                                                        value={o.status}
                                                        onChange={e => updateStatus(o.diet_id, e.target.value)}
                                                        style={{ width: 108, height: 30, fontSize: "0.75rem" }}
                                                    >
                                                        <option>Ordered</option>
                                                        <option>Received</option>
                                                        <option>Delivered</option>
                                                        <option>Cancelled</option>
                                                    </InlineSelect>

                                                    {o.status !== "Delivered" && o.status !== "Cancelled" && (
                                                        <IconBtn
                                                            onClick={() => updateStatus(o.diet_id, "Delivered")}
                                                            title="Mark Delivered"
                                                            style={{ width: 30, height: 30, color: "#059669", borderColor: "#86efac", background: "#ecfdf5" }}
                                                        >
                                                            <FiCheckSquare size={13} />
                                                        </IconBtn>
                                                    )}

                                                    {o.status === "Ordered" && (
                                                        <IconBtn
                                                            onClick={() => {
                                                                setEditingOrder({
                                                                    uhid: o.uhid,
                                                                    ipNumber: o.inpatient_number,
                                                                    firstName: o.patient_name,
                                                                    roomNo: o.room_no,
                                                                    ward_name: o.ward_name
                                                                });
                                                                setShowEditModal(true);
                                                            }}
                                                            title="Edit Order"
                                                            style={{ width: 30, height: 30, color: C.primary }}
                                                        >
                                                            <FiEdit2 size={13} />
                                                        </IconBtn>
                                                    )}

                                                    <IconBtn
                                                        onClick={() => handlePrintSingleSlip(o)}
                                                        title="Print slip"
                                                        style={{ width: 30, height: 30 }}
                                                    >
                                                        <FiPrinter size={13} />
                                                    </IconBtn>
                                                </div>
                                            </Td>
                                        </Tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </Table>
                    </TableScrollArea>
                    </DesktopOnly>

                    {/* ── Footer ──────────────────────────────────────────────────── */}
                    {!loading && filteredOrders.length > 0 && (
                        <TableFooter>
                            <span>Showing <strong>{filteredOrders.length}</strong> of <strong>{orders.length}</strong> orders</span>
                            <span>{fromDate} → {toDate}</span>
                        </TableFooter>
                    )}
                </TableCard>
                )}
            </Shell>

            {showEditModal && editingOrder && (
                <DietOrderModal
                    patient={editingOrder}
                    HmsBaseUrl={HmsBaseUrl}
                    onClose={() => setShowEditModal(false)}
                    onSaved={() => {
                        setShowEditModal(false);
                        fetchOrders();
                        if (activeTab === "prep") fetchPrepSummary();
                        if (activeTab === "plans") fetchActivePlans();
                    }}
                />
            )}
        </>
    );
};

export default DietOrderReport;