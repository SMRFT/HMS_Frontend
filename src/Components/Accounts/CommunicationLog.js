import React, { useState, useEffect, useCallback, useMemo } from "react";
import styled, { keyframes } from "styled-components";
import { toast } from "react-toastify";
import {
  Mail,
  MessageCircle,
  Calendar,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Layers,
  Send,
  Filter,
  Download,
  Eye,
  X,
  Activity,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import apiRequest from "../../Auth/apiRequest";

const BASE = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

// ─── Design Tokens ────────────────────────────────────────────────────────────
const theme = {
  primary: "#0d9488",
  primaryDark: "#0f766e",
  primaryLight: "rgba(13, 148, 136, 0.08)",
  primaryBorder: "rgba(13, 148, 136, 0.25)",
  emerald: "#059669",
  emeraldLight: "#d1fae5",
  emeraldBorder: "#a7f3d0",
  sky: "#0284c7",
  skyLight: "#e0f2fe",
  skyBorder: "#bae6fd",
  indigo: "#4f46e5",
  indigoLight: "#eef2ff",
  indigoBorder: "#c7d2fe",
  danger: "#e11d48",
  dangerLight: "#ffe4e6",
  dangerBorder: "#fecdd3",
  amber: "#d97706",
  amberLight: "#fef3c7",
  bg: "#f8fafc",
  surface: "#ffffff",
  border: "#e2e8f0",
  textMain: "#0f172a",
  textMid: "#475569",
  textMuted: "#64748b",
  radius: "12px",
  radiusSm: "8px",
  shadow: "0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04)",
  shadowMd: "0 4px 16px -2px rgba(0, 0, 0, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04)",
};

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

// ─── Styled Components ────────────────────────────────────────────────────────
const PageWrapper = styled.div`
  padding: 22px 24px;
  background-color: ${theme.bg};
  min-height: calc(100vh - 70px);
  animation: ${fadeIn} 0.25s ease-out;

  @media (max-width: 768px) {
    padding: 14px;
  }
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 14px;
`;

const HeaderTitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;

  .icon-wrap {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: linear-gradient(135deg, ${theme.primary} 0%, ${theme.primaryDark} 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    box-shadow: 0 4px 12px rgba(13, 148, 136, 0.25);
    flex-shrink: 0;
  }

  h1 {
    font-size: 1.4rem;
    font-weight: 700;
    color: ${theme.textMain};
    margin: 0;
    letter-spacing: -0.02em;
  }

  p {
    font-size: 0.83rem;
    color: ${theme.textMid};
    margin: 2px 0 0 0;
  }
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`;

const ActionBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 15px;
  border-radius: ${theme.radiusSm};
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid ${({ $variant }) => ($variant === "primary" ? theme.primaryDark : theme.border)};
  background: ${({ $variant }) => ($variant === "primary" ? theme.primary : theme.surface)};
  color: ${({ $variant }) => ($variant === "primary" ? "#ffffff" : theme.textMain)};
  box-shadow: ${theme.shadow};

  &:hover:not(:disabled) {
    background: ${({ $variant }) => ($variant === "primary" ? theme.primaryDark : "#f1f5f9")};
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .spinning {
    animation: ${spin} 0.9s linear infinite;
  }
`;

const FilterCard = styled.div`
  background: ${theme.surface};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  padding: 16px 18px;
  box-shadow: ${theme.shadow};
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const FilterRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
`;

const PresetGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

const PresetBtn = styled.button`
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  border: 1px solid ${({ $active }) => ($active ? theme.primary : theme.border)};
  background: ${({ $active }) => ($active ? theme.primary : "#f8fafc")};
  color: ${({ $active }) => ($active ? "#ffffff" : theme.textMid)};

  &:hover {
    border-color: ${theme.primary};
    color: ${({ $active }) => ($active ? "#ffffff" : theme.primaryDark)};
  }
`;

const InputsRow = styled.div`
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 12px;
  flex: 1;
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: ${({ $minW }) => $minW || "150px"};
  flex: ${({ $flex }) => $flex || "0 1 auto"};

  label {
    font-size: 0.74rem;
    font-weight: 600;
    color: ${theme.textMid};
    text-transform: uppercase;
    letter-spacing: 0.04em;
    display: flex;
    align-items: center;
    gap: 5px;
  }
`;

const InputBox = styled.div`
  position: relative;
  display: flex;
  align-items: center;

  svg {
    position: absolute;
    left: 10px;
    color: ${theme.textMuted};
    pointer-events: none;
  }

  input,
  select {
    width: 100%;
    height: 36px;
    padding: ${({ $hasIcon }) => ($hasIcon ? "6px 10px 6px 32px" : "6px 10px")};
    border: 1px solid ${theme.border};
    border-radius: ${theme.radiusSm};
    font-size: 0.85rem;
    color: ${theme.textMain};
    background: #fff;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;

    &:focus {
      border-color: ${theme.primary};
      box-shadow: 0 0 0 3px ${theme.primaryLight};
    }
  }
`;

const ClearBtn = styled.button`
  height: 36px;
  padding: 0 12px;
  border-radius: ${theme.radiusSm};
  border: 1px solid ${theme.border};
  background: #f8fafc;
  color: ${theme.textMid};
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: all 0.15s;

  &:hover {
    background: #e2e8f0;
    color: ${theme.textMain};
  }
`;

// ─── Summary Strip ────────────────────────────────────────────────────────────
const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  @media (max-width: 540px) {
    grid-template-columns: 1fr;
  }
`;

const StatCard = styled.div`
  background: ${theme.surface};
  border: 1px solid ${theme.border};
  border-left: 4px solid ${({ $accent }) => $accent || theme.primary};
  border-radius: ${theme.radius};
  padding: 15px 18px;
  box-shadow: ${theme.shadow};
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
`;

const StatContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  .label {
    font-size: 0.76rem;
    font-weight: 700;
    color: ${theme.textMuted};
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .value {
    font-size: 1.65rem;
    font-weight: 800;
    color: ${theme.textMain};
    line-height: 1.15;
  }

  .sub {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.76rem;
    font-weight: 600;
    margin-top: 2px;
  }

  .ok {
    color: ${theme.emerald};
  }

  .fail {
    color: ${theme.danger};
  }
`;

const StatIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: ${({ $bg }) => $bg || theme.primaryLight};
  color: ${({ $color }) => $color || theme.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

// ─── Template Breakdown Section ───────────────────────────────────────────────
const SectionCard = styled.div`
  background: ${theme.surface};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  box-shadow: ${theme.shadow};
  margin-bottom: 20px;
  overflow: hidden;
`;

const SectionHeader = styled.div`
  padding: 14px 18px;
  border-bottom: 1px solid ${theme.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  background: #f8fafc;

  .title-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.95rem;
    font-weight: 700;
    color: ${theme.textMain};
  }

  .meta {
    font-size: 0.8rem;
    color: ${theme.textMuted};
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
`;

const ActiveFilterChip = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid ${theme.primaryBorder};
  background: ${theme.primaryLight};
  color: ${theme.primaryDark};
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: rgba(13, 148, 136, 0.16);
  }
`;

const TemplateGrid = styled.div`
  padding: 16px 18px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
`;

const TemplateCard = styled.div`
  border: 1.5px solid ${({ $active }) => ($active ? theme.primary : theme.border)};
  background: ${({ $active }) => ($active ? "rgba(13, 148, 136, 0.04)" : "#ffffff")};
  border-radius: 10px;
  padding: 14px;
  cursor: pointer;
  transition: all 0.18s ease;
  box-shadow: ${({ $active }) => ($active ? "0 4px 12px rgba(13, 148, 136, 0.14)" : "none")};

  &:hover {
    border-color: ${theme.primary};
    transform: translateY(-2px);
    box-shadow: ${theme.shadowMd};
  }
`;

const TemplateCardTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 12px;

  .tpl-title {
    font-size: 0.88rem;
    font-weight: 700;
    color: ${theme.textMain};
    word-break: break-word;
    line-height: 1.3;
  }

  .tpl-raw {
    font-size: 0.72rem;
    color: ${theme.textMuted};
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    margin-top: 2px;
    word-break: break-all;
  }

  .tpl-total {
    background: ${theme.primaryLight};
    color: ${theme.primaryDark};
    border: 1px solid ${theme.primaryBorder};
    border-radius: 999px;
    padding: 3px 10px;
    font-size: 0.78rem;
    font-weight: 700;
    white-space: nowrap;
  }
`;

const ChannelBreakdown = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
`;

const ChannelBox = styled.div`
  background: ${({ $bg }) => $bg || "#f8fafc"};
  border: 1px solid ${({ $border }) => $border || theme.border};
  border-radius: 8px;
  padding: 8px 10px;

  .ch-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.75rem;
    font-weight: 700;
    color: ${({ $color }) => $color || theme.textMid};
    margin-bottom: 4px;

    span.left {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    span.count {
      font-size: 0.9rem;
      font-weight: 800;
      color: ${theme.textMain};
    }
  }

  .ch-stats {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.71rem;
    font-weight: 600;

    .s-ok {
      color: ${theme.emerald};
    }
    .s-fail {
      color: ${theme.danger};
    }
  }
`;

// ─── Table ────────────────────────────────────────────────────────────────────
const TableScroll = styled.div`
  width: 100%;
  overflow-x: auto;
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;

  thead th {
    background: #f1f5f9;
    color: ${theme.textMid};
    font-size: 0.74rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    padding: 11px 14px;
    text-align: left;
    border-bottom: 1px solid ${theme.border};
    white-space: nowrap;
  }

  tbody tr {
    border-bottom: 1px solid #f1f5f9;
    transition: background-color 0.15s;

    &:hover {
      background-color: #f8fafc;
    }
  }

  tbody td {
    padding: 11px 14px;
    color: ${theme.textMain};
    vertical-align: middle;
  }
`;

const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  white-space: nowrap;
  background: ${({ $bg }) => $bg || "#f1f5f9"};
  color: ${({ $color }) => $color || theme.textMid};
  border: 1px solid ${({ $border }) => $border || theme.border};
`;

const TemplatePill = styled.span`
  display: inline-block;
  padding: 3px 9px;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  background: #f1f5f9;
  color: ${theme.textMain};
  border: 1px solid ${theme.border};
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const DetailsBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid ${theme.border};
  background: #fff;
  color: ${theme.textMid};
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    border-color: ${theme.primary};
    color: ${theme.primaryDark};
    background: ${theme.primaryLight};
  }
`;

const EmptyBox = styled.div`
  padding: 48px 20px;
  text-align: center;
  color: ${theme.textMuted};
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;

  .spinning {
    animation: ${spin} 0.9s linear infinite;
  }

  h4 {
    margin: 4px 0 0 0;
    color: ${theme.textMain};
    font-size: 1rem;
  }

  p {
    margin: 0;
    font-size: 0.85rem;
  }
`;

const PaginationBar = styled.div`
  padding: 12px 18px;
  border-top: 1px solid ${theme.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  background: #f8fafc;
  font-size: 0.82rem;
  color: ${theme.textMid};

  .controls {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  button {
    padding: 5px 10px;
    border-radius: 6px;
    border: 1px solid ${theme.border};
    background: #fff;
    color: ${theme.textMain};
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    &:hover:not(:disabled) {
      border-color: ${theme.primary};
      color: ${theme.primaryDark};
    }
  }
`;

// ─── Details Modal ────────────────────────────────────────────────────────────
const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(2px);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
`;

const ModalCard = styled.div`
  background: #fff;
  border-radius: 14px;
  width: 100%;
  max-width: 620px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
  overflow: hidden;
`;

const ModalHead = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid ${theme.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f8fafc;

  h3 {
    margin: 0;
    font-size: 1rem;
    font-weight: 700;
    color: ${theme.textMain};
  }

  button {
    border: none;
    background: transparent;
    color: ${theme.textMuted};
    cursor: pointer;
    padding: 4px;
    border-radius: 6px;

    &:hover {
      background: #e2e8f0;
      color: ${theme.textMain};
    }
  }
`;

const ModalBody = styled.div`
  padding: 18px 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-size: 0.86rem;

  .kv-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 14px;

    @media (max-width: 520px) {
      grid-template-columns: 1fr;
    }
  }

  .kv {
    display: flex;
    flex-direction: column;
    gap: 2px;

    span.k {
      font-size: 0.72rem;
      font-weight: 700;
      color: ${theme.textMuted};
      text-transform: uppercase;
    }

    span.v {
      color: ${theme.textMain};
      font-weight: 600;
      word-break: break-word;
    }
  }

  .details-pre {
    background: #0f172a;
    color: #e2e8f0;
    padding: 12px 14px;
    border-radius: 8px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.78rem;
    white-space: pre-wrap;
    word-break: break-word;
    max-height: 260px;
    overflow-y: auto;
  }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const toISTDateStr = (d = new Date()) => {
  const istMs = d.getTime() + 5.5 * 60 * 60 * 1000;
  return new Date(istMs).toISOString().slice(0, 10);
};

const formatDisplayDateTime = (val) => {
  if (!val) return "—";
  const dt = new Date(val);
  if (Number.isNaN(dt.getTime())) return String(val);
  return dt.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatTemplateLabel = (tpl) => {
  if (!tpl || tpl === "Unspecified") return "Unspecified Template";
  return tpl
    .replace(/^sh_hr_/i, "HR ")
    .replace(/^sh_/i, "")
    .replace(/_final$/i, "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const formatDetailsText = (details) => {
  if (!details) return "No additional details recorded.";
  try {
    const parsed = JSON.parse(details);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return String(details);
  }
};

// ─── Component ────────────────────────────────────────────────────────────────
const CommunicationLog = () => {
  const todayStr = toISTDateStr();

  const [fromDate, setFromDate] = useState(todayStr);
  const [toDate, setToDate] = useState(todayStr);
  const [activePreset, setActivePreset] = useState("today");

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  // Client-side filters
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedTemplate, setSelectedTemplate] = useState("All");

  // Pagination & modal
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [detailModal, setDetailModal] = useState(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (fromDate) params.append("from_date", fromDate);
      if (toDate) params.append("to_date", toDate);

      const queryStr = params.toString();
      const url = `${BASE}communication-logs/${queryStr ? `?${queryStr}` : ""}`;
      const res = await apiRequest(url, "GET");

      if (res && res.success && res.data?.success !== false) {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        setLogs(list);
      } else {
        toast.error(res?.error || res?.data?.error || "Failed to load communication logs.");
        setLogs([]);
      }
    } catch (err) {
      console.error("Error fetching communication logs:", err);
      toast.error("Error loading communication logs.");
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1);
  }, [fromDate, toDate, searchQuery, typeFilter, statusFilter, selectedTemplate, pageSize]);

  const applyPreset = (preset) => {
    const now = new Date();
    const tStr = toISTDateStr(now);
    setActivePreset(preset);

    if (preset === "today") {
      setFromDate(tStr);
      setToDate(tStr);
    } else if (preset === "yesterday") {
      const y = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const yStr = toISTDateStr(y);
      setFromDate(yStr);
      setToDate(yStr);
    } else if (preset === "last7") {
      const past = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
      setFromDate(toISTDateStr(past));
      setToDate(tStr);
    } else if (preset === "thisMonth") {
      setFromDate(`${tStr.slice(0, 7)}-01`);
      setToDate(tStr);
    } else if (preset === "all") {
      setFromDate("");
      setToDate("");
    }
  };

  // Compute overall summary and template breakdown from the fetched logs
  const { summary, templateCounts } = useMemo(() => {
    const sum = {
      total: 0,
      emailTotal: 0,
      emailSuccess: 0,
      emailFailed: 0,
      whatsappTotal: 0,
      whatsappSuccess: 0,
      whatsappFailed: 0,
      success: 0,
      failed: 0,
    };
    const map = {};

    for (const row of logs) {
      const tpl = (row.template_name || row.templateName || "").trim() || "Unspecified";
      const typeVal = (row.type || "").trim();
      const statusVal = (row.status || "").trim();
      const typeL = typeVal.toLowerCase();
      const statusL = statusVal.toLowerCase();
      const isOk = statusL === "success";
      const isFail = statusL === "failed";

      sum.total += 1;
      if (isOk) sum.success += 1;
      else if (isFail) sum.failed += 1;

      if (!map[tpl]) {
        map[tpl] = {
          template_name: tpl,
          total: 0,
          email: { total: 0, success: 0, failed: 0 },
          whatsapp: { total: 0, success: 0, failed: 0 },
          success: 0,
          failed: 0,
        };
      }

      const entry = map[tpl];
      entry.total += 1;
      if (isOk) entry.success += 1;
      else if (isFail) entry.failed += 1;

      if (typeL === "email") {
        sum.emailTotal += 1;
        entry.email.total += 1;
        if (isOk) {
          sum.emailSuccess += 1;
          entry.email.success += 1;
        } else if (isFail) {
          sum.emailFailed += 1;
          entry.email.failed += 1;
        }
      } else if (typeL === "whatsapp") {
        sum.whatsappTotal += 1;
        entry.whatsapp.total += 1;
        if (isOk) {
          sum.whatsappSuccess += 1;
          entry.whatsapp.success += 1;
        } else if (isFail) {
          sum.whatsappFailed += 1;
          entry.whatsapp.failed += 1;
        }
      }
    }

    const sortedTemplates = Object.values(map).sort(
      (a, b) => b.total - a.total || a.template_name.localeCompare(b.template_name)
    );

    return { summary: sum, templateCounts: sortedTemplates };
  }, [logs]);

  // Ensure selectedTemplate remains valid when date range changes
  useEffect(() => {
    if (
      selectedTemplate !== "All" &&
      !templateCounts.some((t) => t.template_name === selectedTemplate)
    ) {
      setSelectedTemplate("All");
    }
  }, [templateCounts, selectedTemplate]);

  // Filtered rows for table
  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((row) => {
      const tpl = (row.template_name || row.templateName || "").trim() || "Unspecified";
      const typeL = (row.type || "").trim().toLowerCase();
      const statusL = (row.status || "").trim().toLowerCase();

      if (selectedTemplate !== "All" && tpl !== selectedTemplate) return false;
      if (typeFilter !== "All" && typeL !== typeFilter.toLowerCase()) return false;
      if (statusFilter !== "All" && statusL !== statusFilter.toLowerCase()) return false;

      if (q) {
        const haystack = [
          tpl,
          row.patientName,
          row.patientId,
          row.type,
          row.sender,
          row.recipient,
          row.status,
          row.details,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [logs, searchQuery, typeFilter, statusFilter, selectedTemplate]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const paginatedLogs = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredLogs.slice(start, start + pageSize);
  }, [filteredLogs, page, pageSize]);

  const clearAllFilters = () => {
    setSearchQuery("");
    setTypeFilter("All");
    setStatusFilter("All");
    setSelectedTemplate("All");
    applyPreset("today");
  };

  const exportCSV = () => {
    if (!filteredLogs.length) {
      toast.info("No records to export.");
      return;
    }
    const headers = [
      "Date & Time",
      "Template",
      "Name",
      "Patient/Ref ID",
      "Type",
      "Sender",
      "Recipient",
      "Status",
      "Details",
    ];
    const escapeCsv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = filteredLogs.map((r) => [
      formatDisplayDateTime(r.date),
      (r.template_name || r.templateName || "").trim() || "Unspecified",
      r.patientName || "",
      r.patientId || "",
      r.type || "",
      r.sender || "",
      r.recipient || "",
      r.status || "",
      r.details || "",
    ]);
    const csv = [headers.map(escapeCsv).join(","), ...rows.map((r) => r.map(escapeCsv).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `communication_logs_${fromDate || "all"}_to_${toDate || "all"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderTypeBadge = (type) => {
    const isEmail = (type || "").toLowerCase() === "email";
    const isWa = (type || "").toLowerCase() === "whatsapp";
    if (isEmail) {
      return (
        <Badge $bg={theme.indigoLight} $color={theme.indigo} $border={theme.indigoBorder}>
          <Mail size={12} /> Email
        </Badge>
      );
    }
    if (isWa) {
      return (
        <Badge $bg={theme.emeraldLight} $color={theme.emerald} $border={theme.emeraldBorder}>
          <MessageCircle size={12} /> WhatsApp
        </Badge>
      );
    }
    return <Badge>{type || "—"}</Badge>;
  };

  const renderStatusBadge = (statusVal) => {
    const s = (statusVal || "").toLowerCase();
    if (s === "success") {
      return (
        <Badge $bg={theme.emeraldLight} $color={theme.emerald} $border={theme.emeraldBorder}>
          <CheckCircle2 size={12} /> Success
        </Badge>
      );
    }
    if (s === "failed") {
      return (
        <Badge $bg={theme.dangerLight} $color={theme.danger} $border={theme.dangerBorder}>
          <XCircle size={12} /> Failed
        </Badge>
      );
    }
    return <Badge>{statusVal || "—"}</Badge>;
  };

  return (
    <PageWrapper>
      {/* Header */}
      <PageHeader>
        <HeaderTitleGroup>
          <div className="icon-wrap">
            <Send size={22} />
          </div>
          <div>
            <h1>Communication Log</h1>
            <p>Monitor Email &amp; WhatsApp dispatches, template-wise counts, and delivery status</p>
          </div>
        </HeaderTitleGroup>

        <HeaderActions>
          <ActionBtn onClick={exportCSV} disabled={loading || filteredLogs.length === 0}>
            <Download size={15} />
            Export CSV
          </ActionBtn>
          <ActionBtn $variant="primary" onClick={fetchLogs} disabled={loading}>
            <RefreshCw size={15} className={loading ? "spinning" : ""} />
            {loading ? "Loading..." : "Refresh"}
          </ActionBtn>
        </HeaderActions>
      </PageHeader>

      {/* Date & Search Filters */}
      <FilterCard>
        <FilterRow>
          <PresetGroup>
            {[
              { key: "today", label: "Today" },
              { key: "yesterday", label: "Yesterday" },
              { key: "last7", label: "Last 7 Days" },
              { key: "thisMonth", label: "This Month" },
              { key: "all", label: "All Dates" },
            ].map((p) => (
              <PresetBtn
                key={p.key}
                type="button"
                $active={activePreset === p.key}
                onClick={() => applyPreset(p.key)}
              >
                {p.label}
              </PresetBtn>
            ))}
          </PresetGroup>
        </FilterRow>

        <InputsRow>
          <FieldGroup $minW="155px">
            <label>
              <Calendar size={12} /> From Date
            </label>
            <InputBox>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setActivePreset("custom");
                  setFromDate(e.target.value);
                }}
              />
            </InputBox>
          </FieldGroup>

          <FieldGroup $minW="155px">
            <label>
              <Calendar size={12} /> To Date
            </label>
            <InputBox>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setActivePreset("custom");
                  setToDate(e.target.value);
                }}
              />
            </InputBox>
          </FieldGroup>

          <FieldGroup $minW="220px" $flex="1 1 240px">
            <label>
              <Search size={12} /> Search
            </label>
            <InputBox $hasIcon>
              <Search size={14} />
              <input
                type="text"
                placeholder="Search template, name, sender, recipient..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </InputBox>
          </FieldGroup>

          <FieldGroup $minW="140px">
            <label>
              <Filter size={12} /> Type
            </label>
            <InputBox>
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="All">All Types</option>
                <option value="Email">Email</option>
                <option value="WhatsApp">WhatsApp</option>
              </select>
            </InputBox>
          </FieldGroup>

          <FieldGroup $minW="140px">
            <label>
              <Activity size={12} /> Status
            </label>
            <InputBox>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                <option value="Success">Success</option>
                <option value="Failed">Failed</option>
              </select>
            </InputBox>
          </FieldGroup>

          <ClearBtn type="button" onClick={clearAllFilters} title="Reset filters to Today">
            <X size={14} /> Reset
          </ClearBtn>
        </InputsRow>
      </FilterCard>

      {/* Overall Summary KPIs */}
      <StatsGrid>
        <StatCard $accent={theme.primary}>
          <StatContent>
            <span className="label">Total Logs</span>
            <span className="value">{summary.total}</span>
            <div className="sub">
              <span className="ok">{summary.success} Success</span>
              <span className="fail">{summary.failed} Failed</span>
            </div>
          </StatContent>
          <StatIcon $bg={theme.primaryLight} $color={theme.primary}>
            <Send size={20} />
          </StatIcon>
        </StatCard>

        <StatCard $accent={theme.indigo}>
          <StatContent>
            <span className="label">Email</span>
            <span className="value">{summary.emailTotal}</span>
            <div className="sub">
              <span className="ok">{summary.emailSuccess} Success</span>
              <span className="fail">{summary.emailFailed} Failed</span>
            </div>
          </StatContent>
          <StatIcon $bg={theme.indigoLight} $color={theme.indigo}>
            <Mail size={20} />
          </StatIcon>
        </StatCard>

        <StatCard $accent={theme.emerald}>
          <StatContent>
            <span className="label">WhatsApp</span>
            <span className="value">{summary.whatsappTotal}</span>
            <div className="sub">
              <span className="ok">{summary.whatsappSuccess} Success</span>
              <span className="fail">{summary.whatsappFailed} Failed</span>
            </div>
          </StatContent>
          <StatIcon $bg={theme.emeraldLight} $color={theme.emerald}>
            <MessageCircle size={20} />
          </StatIcon>
        </StatCard>

        <StatCard $accent={theme.sky}>
          <StatContent>
            <span className="label">Templates Used</span>
            <span className="value">{templateCounts.length}</span>
            <div className="sub">
              <span style={{ color: theme.textMuted }}>
                {fromDate && toDate
                  ? fromDate === toDate
                    ? fromDate
                    : `${fromDate} → ${toDate}`
                  : "All Dates"}
              </span>
            </div>
          </StatContent>
          <StatIcon $bg={theme.skyLight} $color={theme.sky}>
            <Layers size={20} />
          </StatIcon>
        </StatCard>
      </StatsGrid>

      {/* Template-wise Counts with Email / WhatsApp Details */}
      <SectionCard>
        <SectionHeader>
          <div className="title-wrap">
            <Layers size={17} color={theme.primary} />
            Template-wise Counts (Email &amp; WhatsApp Details)
          </div>
          <div className="meta">
            {selectedTemplate !== "All" && (
              <ActiveFilterChip type="button" onClick={() => setSelectedTemplate("All")}>
                Filtered: {selectedTemplate} <X size={13} />
              </ActiveFilterChip>
            )}
            <span>Click a template card to filter the table</span>
          </div>
        </SectionHeader>

        {templateCounts.length === 0 ? (
          <EmptyBox style={{ padding: "28px 20px" }}>
            <Layers size={28} color={theme.textMuted} />
            <p>
              {loading
                ? "Loading template counts..."
                : "No template activity found for the selected date range."}
            </p>
          </EmptyBox>
        ) : (
          <TemplateGrid>
            {templateCounts.map((tpl) => {
              const isSelected = selectedTemplate === tpl.template_name;
              const friendly = formatTemplateLabel(tpl.template_name);
              return (
                <TemplateCard
                  key={tpl.template_name}
                  $active={isSelected}
                  onClick={() =>
                    setSelectedTemplate((prev) =>
                      prev === tpl.template_name ? "All" : tpl.template_name
                    )
                  }
                >
                  <TemplateCardTop>
                    <div>
                      <div className="tpl-title">{friendly}</div>
                      {friendly !== tpl.template_name && (
                        <div className="tpl-raw">{tpl.template_name}</div>
                      )}
                    </div>
                    <span className="tpl-total">{tpl.total} Total</span>
                  </TemplateCardTop>

                  <ChannelBreakdown>
                    <ChannelBox
                      $bg="#f5f3ff"
                      $border="#ddd6fe"
                      $color={theme.indigo}
                    >
                      <div className="ch-head">
                        <span className="left">
                          <Mail size={13} /> Email
                        </span>
                        <span className="count">{tpl.email.total}</span>
                      </div>
                      <div className="ch-stats">
                        <span className="s-ok">✓ {tpl.email.success}</span>
                        <span className="s-fail">✕ {tpl.email.failed}</span>
                      </div>
                    </ChannelBox>

                    <ChannelBox
                      $bg="#ecfdf5"
                      $border="#a7f3d0"
                      $color={theme.emerald}
                    >
                      <div className="ch-head">
                        <span className="left">
                          <MessageCircle size={13} /> WhatsApp
                        </span>
                        <span className="count">{tpl.whatsapp.total}</span>
                      </div>
                      <div className="ch-stats">
                        <span className="s-ok">✓ {tpl.whatsapp.success}</span>
                        <span className="s-fail">✕ {tpl.whatsapp.failed}</span>
                      </div>
                    </ChannelBox>
                  </ChannelBreakdown>
                </TemplateCard>
              );
            })}
          </TemplateGrid>
        )}
      </SectionCard>

      {/* Communication Log Table */}
      <SectionCard>
        <SectionHeader>
          <div className="title-wrap">
            <Send size={17} color={theme.primary} />
            Communication Logs
          </div>
          <div className="meta">
            <span>
              Showing <strong>{filteredLogs.length}</strong>{" "}
              {filteredLogs.length === 1 ? "record" : "records"}
              {logs.length !== filteredLogs.length ? ` (of ${logs.length})` : ""}
            </span>
          </div>
        </SectionHeader>

        <TableScroll>
          <StyledTable>
            <thead>
              <tr>
                <th>#</th>
                <th>Date &amp; Time</th>
                <th>Template</th>
                <th>Name</th>
                <th>Type</th>
                <th>Sender</th>
                <th>Recipient</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9}>
                    <EmptyBox>
                      <RefreshCw
                        size={26}
                        color={theme.primary}
                        className="spinning"
                      />
                      <p>Fetching communication logs...</p>
                    </EmptyBox>
                  </td>
                </tr>
              ) : paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <EmptyBox>
                      <Mail size={32} color={theme.textMuted} />
                      <h4>No communication logs found</h4>
                      <p>
                        Try adjusting the date filter or clearing search/status filters.
                      </p>
                    </EmptyBox>
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((row, idx) => {
                  const tpl = (row.template_name || row.templateName || "").trim() || "Unspecified";
                  const rowNum = (page - 1) * pageSize + idx + 1;
                  return (
                    <tr key={row.id || `${rowNum}-${row.recipient}`}>
                      <td style={{ color: theme.textMuted, fontWeight: 600 }}>{rowNum}</td>
                      <td style={{ whiteSpace: "nowrap", fontSize: "0.8rem", color: theme.textMid }}>
                        {formatDisplayDateTime(row.date)}
                      </td>
                      <td>
                        <TemplatePill title={tpl}>{tpl}</TemplatePill>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: theme.textMain }}>
                          {row.patientName || "—"}
                        </div>
                        {row.patientId && (
                          <div style={{ fontSize: "0.74rem", color: theme.textMuted }}>
                            ID: {row.patientId}
                          </div>
                        )}
                      </td>
                      <td>{renderTypeBadge(row.type)}</td>
                      <td style={{ maxWidth: "200px", wordBreak: "break-word" }}>
                        {row.sender || "—"}
                      </td>
                      <td style={{ maxWidth: "220px", wordBreak: "break-word", fontWeight: 500 }}>
                        {row.recipient || "—"}
                      </td>
                      <td>{renderStatusBadge(row.status)}</td>
                      <td>
                        <DetailsBtn type="button" onClick={() => setDetailModal(row)}>
                          <Eye size={13} /> View
                        </DetailsBtn>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </StyledTable>
        </TableScroll>

        {filteredLogs.length > 0 && (
          <PaginationBar>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span>
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
              </span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                style={{
                  padding: "4px 8px",
                  borderRadius: "6px",
                  border: `1px solid ${theme.border}`,
                  fontSize: "0.8rem",
                }}
              >
                {[25, 50, 100, 200].map((sz) => (
                  <option key={sz} value={sz}>
                    {sz} / page
                  </option>
                ))}
              </select>
            </div>

            <div className="controls">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </PaginationBar>
        )}
      </SectionCard>

      {/* Details Modal */}
      {detailModal && (
        <ModalBackdrop onClick={() => setDetailModal(null)}>
          <ModalCard onClick={(e) => e.stopPropagation()}>
            <ModalHead>
              <h3>Communication Log Details</h3>
              <button type="button" onClick={() => setDetailModal(null)}>
                <X size={18} />
              </button>
            </ModalHead>
            <ModalBody>
              <div className="kv-grid">
                <div className="kv">
                  <span className="k">Template</span>
                  <span className="v">
                    {(detailModal.template_name || detailModal.templateName || "").trim() ||
                      "Unspecified"}
                  </span>
                </div>
                <div className="kv">
                  <span className="k">Date &amp; Time</span>
                  <span className="v">{formatDisplayDateTime(detailModal.date)}</span>
                </div>
                <div className="kv">
                  <span className="k">Name</span>
                  <span className="v">
                    {detailModal.patientName || "—"}
                    {detailModal.patientId ? ` (${detailModal.patientId})` : ""}
                  </span>
                </div>
                <div className="kv">
                  <span className="k">Type / Status</span>
                  <span className="v" style={{ display: "flex", gap: "8px", marginTop: "2px" }}>
                    {renderTypeBadge(detailModal.type)}
                    {renderStatusBadge(detailModal.status)}
                  </span>
                </div>
                <div className="kv">
                  <span className="k">Sender</span>
                  <span className="v">{detailModal.sender || "—"}</span>
                </div>
                <div className="kv">
                  <span className="k">Recipient</span>
                  <span className="v">{detailModal.recipient || "—"}</span>
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    color: theme.textMuted,
                    textTransform: "uppercase",
                    marginBottom: "6px",
                  }}
                >
                  Response / Details
                </div>
                <div className="details-pre">{formatDetailsText(detailModal.details)}</div>
              </div>
            </ModalBody>
          </ModalCard>
        </ModalBackdrop>
      )}
    </PageWrapper>
  );
};

export default CommunicationLog;
