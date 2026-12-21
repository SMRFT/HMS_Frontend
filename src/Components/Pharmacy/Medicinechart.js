import React, { useEffect, useState, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import styled, { keyframes, createGlobalStyle, css } from "styled-components";
import { toast } from "react-toastify";
import apiRequest from "../../Auth/apiRequest";
import {
  Search,
  Calendar,
  RefreshCw,
  Printer,
  Receipt,
  Pill,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Shield,
  User,
  AlertCircle,
  CheckCircle2,
  Clock,
  X,
  Repeat,
  Bed,
  Phone,
  DollarSign,
  Layers,
  Building2,
  Activity,
  AlertTriangle,
  Eye,
  Table,
  LayoutGrid,
  Trash2,
  Lock,
  ArrowRightLeft
} from "lucide-react";
import SummaryHead from "../Images/SummaryHead.png";
import HospitalHeader from "../Images/Header.png";

const getBaseUrl = () => {
  const envUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;
  if (envUrl && envUrl.startsWith("http")) return envUrl;
  if (typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
    return "http://127.0.0.1:2609/_b_a_c_k_e_n_d/HMS/";
  }
  return envUrl || "/_b_a_c_k_e_n_d/HMS/";
};
const Hmsbaseurl = getBaseUrl();

// --------- Global Font ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const GlobalStyle = createGlobalStyle`
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600;700&display=swap');
  .Toastify__toast-container {
    z-index: 99999 !important;
  }
`;

// --------- Keyframe Animations ------------------------------------------------------------------------------------------------------------------------------------------------------------------
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const slideDown = keyframes`
  from { opacity: 0; transform: translateY(-8px); max-height: 0; }
  to   { opacity: 1; transform: translateY(0); max-height: 2500px; }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const pulseDot = keyframes`
  0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(13, 148, 136, 0.5); }
  70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(13, 148, 136, 0); }
  100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(13, 148, 136, 0); }
`;

const pulseRingOrange = keyframes`
  0% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(230, 138, 0, 0.7);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 0 0 8px rgba(230, 138, 0, 0.25);
  }
  70% {
    transform: scale(1.08);
    box-shadow: 0 0 0 12px rgba(230, 138, 0, 0);
  }
  100% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(230, 138, 0, 0);
  }
`;

const softGlowHalo = keyframes`
  0%, 100% {
    opacity: 0.45;
    transform: scale(0.92);
  }
  50% {
    opacity: 0.95;
    transform: scale(1.3);
  }
`;

const HeaderBlinkBadgeWrapper = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &::before {
    content: '';
    position: absolute;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(245, 158, 11, 0.45) 0%, rgba(245, 158, 11, 0) 70%);
    animation: ${softGlowHalo} 1.8s ease-in-out infinite;
    pointer-events: none;
  }
`;

const HeaderBlinkBadge = styled.div`
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #e68a00;
  color: #1a1a1a;
  font-size: 0.88rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(230, 138, 0, 0.5);
  animation: ${pulseRingOrange} 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  position: relative;
  z-index: 2;
  font-family: 'JetBrains Mono', monospace;
  line-height: 1;
`;

// --------- Design Tokens ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const T = {
  primary:     "#0f766e",
  primaryHover:"#115e59",
  primaryLight:"#ccfbf1",
  primaryBg:   "#f0fdfa",
  accent:      "#0d9488",
  slateDark:   "#0f172a",
  slateMid:    "#334155",
  slateMuted:  "#64748b",
  slateLight:  "#94a3b8",
  border:      "#e2e8f0",
  borderLight: "#f1f5f9",
  surface:     "#ffffff",
  surfaceAlt:  "#f8fafc",
  bg:          "#f4f7fa",
};

// --------- Outer Layout ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const PageContainer = styled.div`
  min-height: 100vh;
  background: ${T.bg};
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  padding: 24px 28px 48px;
  color: ${T.slateDark};

  @media (max-width: 768px) {
    padding: 16px 12px;
  }
`;

// --------- Hero Header ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const HeaderContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const HeaderIconBox = styled.div`
  width: 52px;
  height: 52px;
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 8px 18px -4px rgba(13, 148, 136, 0.4);
`;

const HeaderTitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const HeaderTitle = styled.h1`
  font-size: 1.45rem;
  font-weight: 800;
  color: ${T.slateDark};
  margin: 0;
  letter-spacing: -0.02em;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const HeaderBadge = styled.span`
  background: #ccfbf1;
  color: #0f766e;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 20px;
  border: 1px solid #99f6e4;
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

const HeaderSubtitle = styled.p`
  margin: 0;
  font-size: 0.82rem;
  color: ${T.slateMuted};
  font-weight: 500;
`;

// --------- Search & Segment Filter Bar (matching Screenshot 2) ------------------------------------------------------------------
const FilterBarCard = styled.div`
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 6px 12px;
  margin-bottom: 12px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;

const SearchInputWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 280px;
`;

const CleanSearchInput = styled.input`
  width: 100%;
  border: none;
  outline: none;
  font-size: 0.82rem;
  color: #0f172a;
  background: transparent;
  font-family: inherit;

  &::placeholder {
    color: #94a3b8;
    font-size: 0.82rem;
  }
`;

const ModeFilterButtonGroup = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: #f8fafc;
  padding: 3px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
`;

const ModeFilterBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.74rem;
  font-weight: ${({ $active }) => ($active ? "700" : "600")};
  border: none;
  cursor: pointer;
  transition: all 0.15s ease;
  background: ${({ $active }) => ($active ? "#0f766e" : "transparent")};
  color: ${({ $active }) => ($active ? "#ffffff" : "#475569")};

  &:hover {
    background: ${({ $active }) => ($active ? "#0d655e" : "#e2e8f0")};
    color: ${({ $active }) => ($active ? "#ffffff" : "#0f172a")};
  }

  .mode-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 16px;
    height: 16px;
    padding: 0 5px;
    border-radius: 9999px;
    font-size: 0.68rem;
    font-weight: 700;
    background: ${({ $active }) => ($active ? "rgba(255,255,255,0.25)" : "#e2e8f0")};
    color: ${({ $active }) => ($active ? "#ffffff" : "#475569")};
  }
`;

const SegmentPillsWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  background: #f8fafc;
  padding: 3px 4px;
  border-radius: 8px;
  border: 1px solid #f1f5f9;
`;

const SegmentPillBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: ${({ $active }) => ($active ? "700" : "600")};
  border: none;
  cursor: pointer;
  transition: all 0.15s ease;
  background: ${({ $active }) => ($active ? "#0f172a" : "transparent")};
  color: ${({ $active }) => ($active ? "#ffffff" : "#475569")};

  &:hover {
    color: ${({ $active }) => ($active ? "#ffffff" : "#0f172a")};
    background: ${({ $active }) => ($active ? "#0f172a" : "#e2e8f0")};
  }

  .badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 16px;
    height: 16px;
    padding: 0 5px;
    border-radius: 9999px;
    font-size: 0.68rem;
    font-weight: 700;
    background: ${({ $active }) => ($active ? "#334155" : "#e2e8f0")};
    color: ${({ $active }) => ($active ? "#ffffff" : "#475569")};
  }
`;

const PrescriptionMetaRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding: 0 4px;
  font-size: 0.74rem;
  color: #64748b;
  font-weight: 500;
`;

// --------- Prescription Cards List (matching Screenshot 2) ------------------------------------------------------------------------------

const ViewToggleGroup = styled.div`
  display: inline-flex;
  background: #f1f5f9;
  padding: 2px;
  border-radius: 8px;
  gap: 2px;
  border: 1px solid #e2e8f0;
`;

const ViewToggleBtn = styled.button`
  border: none;
  background: ${({ $active }) => ($active ? "#ffffff" : "transparent")};
  color: ${({ $active }) => ($active ? "#0f172a" : "#64748b")};
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  box-shadow: ${({ $active }) => ($active ? "0 1px 3px rgba(0,0,0,0.08)" : "none")};
  transition: all 0.15s ease;

  &:hover {
    color: #0f172a;
  }
`;

const TableCardWrapper = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
  margin-bottom: 24px;
`;

const PaginationBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
  flex-wrap: wrap;
  gap: 8px;
`;

const PaginationInfo = styled.span`
  font-size: 0.78rem;
  color: #64748b;
  strong {
    color: #1e293b;
    font-weight: 700;
  }
`;

const PaginationBtns = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const PageBtn = styled.button`
  min-width: 30px;
  height: 30px;
  padding: 0 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border-radius: 6px;
  border: 1px solid ${({ $active }) => ($active ? "#0f766e" : "#e2e8f0")};
  background: ${({ $active }) => ($active ? "#0f766e" : "#ffffff")};
  color: ${({ $active }) => ($active ? "#ffffff" : "#475569")};
  font-size: 0.76rem;
  font-weight: ${({ $active }) => ($active ? "700" : "500")};
  cursor: pointer;
  transition: all 0.15s ease;
  &:hover:not(:disabled) {
    background: ${({ $active }) => ($active ? "#0d655e" : "#f1f5f9")};
    border-color: ${({ $active }) => ($active ? "#0d655e" : "#cbd5e1")};
  }
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const getPageNums = (current, total) => {
  const pages = [];
  const delta = 2;
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || Math.abs(i - current) <= delta) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }
  return pages;
};

const TableScrollContainer = styled.div`
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
`;

const StyledPrescriptionTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.76rem;
  text-align: left;

  thead {
    background: #f8fafc;
    border-bottom: 1.5px solid #e2e8f0;

    th {
      padding: 9px 12px;
      font-size: 0.69rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #475569;
      white-space: nowrap;
    }
  }

  tbody {
    tr {
      border-bottom: 1px solid #f1f5f9;
      cursor: pointer;
      transition: all 0.15s ease;

      &:last-child {
        border-bottom: none;
      }

      &:hover {
        background: #f8fafc;
      }

      td {
        padding: 9px 12px;
        vertical-align: middle;
        color: #1e293b;
      }
    }
  }
`;

const UhidTableBadge = styled.span`
  display: inline-block;
  color: #1d4ed8;
  font-weight: 700;
  font-family: "JetBrains Mono", monospace, -apple-system;
  font-size: 0.72rem;
  background: #eff6ff;
  padding: 2px 7px;
  border-radius: 5px;
  border: 1px solid #dbeafe;
  white-space: nowrap;
`;

const IpTableBadge = styled.span`
  display: inline-block;
  color: #b45309;
  font-weight: 700;
  font-family: "JetBrains Mono", monospace, -apple-system;
  font-size: 0.72rem;
  background: #fef3c7;
  padding: 2px 7px;
  border-radius: 5px;
  border: 1px solid #fde68a;
  white-space: nowrap;
`;

const InsuranceTableBadge = styled.span`
  display: inline-block;
  background: #ecfdf5;
  color: #047857;
  padding: 2px 7px;
  border-radius: 5px;
  border: 1px solid #a7f3d0;
  font-weight: 600;
  font-size: 0.69rem;
  white-space: nowrap;
  max-width: 170px;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
`;

const GeneralTableBadge = styled.span`
  display: inline-block;
  background: #f1f5f9;
  color: #475569;
  padding: 2px 7px;
  border-radius: 5px;
  font-size: 0.69rem;
  font-weight: 600;
  white-space: nowrap;
`;

const PrescriptionCardsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 24px;
`;

const PrescriptionCard = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 14px 20px;
  display: grid;
  grid-template-columns: minmax(210px, 1.2fr) minmax(190px, 1.1fr) minmax(220px, 1.4fr) 96px 34px 116px 20px;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: all 0.15s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);

  &:hover {
    border-color: #cbd5e1;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    transform: translateY(-1px);
  }

  @media (max-width: 1100px) {
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
`;

const AvatarInitialsBox = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #ccfbf1;
  color: #0f766e;
  font-size: 0.85rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const CardPatientName = styled.div`
  font-size: 0.86rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.01em;
`;

const CardPatientSubtext = styled.div`
  font-size: 0.73rem;
  color: #64748b;
  margin-top: 3px;
  font-weight: 500;
  letter-spacing: 0.01em;
`;

const CardRoomTitle = styled.div`
  font-size: 0.82rem;
  font-weight: 700;
  color: #0f172a;
`;

const CardDateSubtext = styled.div`
  font-size: 0.73rem;
  color: #64748b;
  margin-top: 3px;
`;

const CardItemsTitle = styled.div`
  font-size: 0.82rem;
  font-weight: 700;
  color: #0f172a;
`;

const CardAdvanceSubtext = styled.div`
  font-size: 0.73rem;
  color: #64748b;
  margin-top: 3px;
`;

const StatusPill = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-size: 0.70rem;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 9999px;
  width: 86px;
  box-sizing: border-box;
  text-align: center;
  white-space: nowrap;
  background: ${({ $status }) => {
    const s = String($status || "").toLowerCase();
    if (s === "processing") return "#f5f3ff";
    if (s === "billed" || s === "paid" || s === "completed") return "#ecfdf5";
    return "#fff7ed";
  }};
  color: ${({ $status }) => {
    const s = String($status || "").toLowerCase();
    if (s === "processing") return "#7c3aed";
    if (s === "billed" || s === "paid" || s === "completed") return "#059669";
    return "#c2410c";
  }};
  border: 1px solid ${({ $status }) => {
    const s = String($status || "").toLowerCase();
    if (s === "processing") return "#ede9fe";
    if (s === "billed" || s === "paid" || s === "completed") return "#a7f3d0";
    return "#ffedd5";
  }};

  .dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: ${({ $status }) => {
      const s = String($status || "").toLowerCase();
      if (s === "processing") return "#8b5cf6";
      if (s === "billed" || s === "paid" || s === "completed") return "#10b981";
      return "#f97316";
    }};
  }
`;

const CardPrintBtn = styled.button`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #475569;
  cursor: pointer;
  transition: all 0.15s ease;
  box-sizing: border-box;

  &:hover {
    background: #f8fafc;
    color: #0f172a;
    border-color: #cbd5e1;
  }
`;

const CardViewBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  background: #0f766e;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  height: 30px;
  padding: 0 11px;
  font-size: 0.73rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
  box-sizing: border-box;

  &:hover {
    background: #115e59;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(15, 118, 110, 0.2);
  }
`;

const CardConvertBtn = CardViewBtn;

// --------- Bottom Legend ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const BottomLegendWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 12px 6px;
  flex-wrap: wrap;
`;

const LegendEntry = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 0.72rem;
  color: #64748b;
  font-weight: 500;

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }
`;

// --------- Detail Modal (matching Screenshot 1) ---------------------------------------------------------------------------------------------------------------
const DetailModalBox = styled.div`
  background: #ffffff;
  border-radius: 16px;
  width: 1160px;
  max-width: 96vw;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  animation: ${fadeIn} 0.2s ease;
`;

const DetailModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 20px 24px 14px;
`;

const PatientSummaryStrip = styled.div`
  margin: 0 24px 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px 20px;
  display: flex;
  align-items: stretch;
  gap: 0;

  @media (max-width: 900px) {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
`;

const StripCell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 0 16px;
  border-right: 1px solid #e2e8f0;
  flex: 1 1 0;
  min-width: 120px;

  &:first-child {
    padding-left: 0;
  }

  &:last-child {
    border-right: none;
    padding-right: 0;
  }

  @media (max-width: 900px) {
    border-right: none;
    padding: 0;
  }
`;

const StripLabel = styled.span`
  font-size: 0.7rem;
  color: #64748b;
  font-weight: 500;
`;

const StripVal = styled.span`
  font-size: 0.85rem;
  font-weight: 700;
  color: ${({ $color }) => $color || "#0f172a"};
  letter-spacing: -0.01em;
`;

const ModalTableContainer = styled.div`
  margin: 0 24px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  max-height: 50vh;
  overflow-y: auto;
`;

const DetailTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;

  thead {
    background: #f8fafc;
    position: sticky;
    top: 0;
    z-index: 2;

    th {
      padding: 10px 14px;
      text-align: left;
      font-size: 0.72rem;
      font-weight: 600;
      color: #64748b;
      border-bottom: 1px solid #e2e8f0;
      white-space: nowrap;
    }
  }

  tbody {
    tr {
      border-bottom: 1px solid #f1f5f9;
      &:hover {
        background: #f8fafc;
      }

      td {
        padding: 10px 14px;
        color: #1e293b;
        vertical-align: middle;
      }
    }
  }
`;

const DetailModalFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 24px;
  border-top: 1px solid #f1f5f9;
  background: #ffffff;
`;



// --------- Filter & Search Bar ------------------------------------------------------------------------------------------------------------------------------------------------------------------
const FilterToolbar = styled.div`
  background: ${T.surface};
  border-radius: 16px;
  border: 1px solid ${T.border};
  padding: 16px 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02), 0 6px 16px rgba(0, 0, 0, 0.03);
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const FilterTopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
`;

const SearchBox = styled.div`
  position: relative;
  flex: 1;
  min-width: 280px;
`;

const SearchIcon = styled.div`
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: ${T.slateMuted};
  display: flex;
  align-items: center;
  pointer-events: none;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 10px 38px 10px 42px;
  background: ${T.surfaceAlt};
  border: 1.5px solid ${T.border};
  border-radius: 10px;
  font-size: 0.85rem;
  font-family: inherit;
  color: ${T.slateDark};
  outline: none;
  transition: all 0.15s ease;
  box-sizing: border-box;

  &:focus {
    background: #fff;
    border-color: ${T.accent};
    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.12);
  }

  &::placeholder {
    color: ${T.slateLight};
  }
`;

const ClearSearchBtn = styled.button`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: ${T.slateMuted};
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 2px;
  &:hover { color: ${T.slateDark}; }
`;

const ControlsRight = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`;

const DatePresetGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  background: ${T.surfaceAlt};
  padding: 3px 4px;
  border-radius: 10px;
  border: 1.5px solid ${T.border};
  height: 36px;
  box-sizing: border-box;
`;

const DatePresetBtn = styled.button`
  background: ${({ $active }) => ($active ? "#0f766e" : "transparent")};
  color: ${({ $active }) => ($active ? "#ffffff" : T.slateMid)};
  border: none;
  padding: 4px 9px;
  border-radius: 6px;
  font-family: inherit;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: ${({ $active }) => ($active ? "#0f766e" : "#e2e8f0")};
    color: ${({ $active }) => ($active ? "#ffffff" : T.slateDark)};
  }
`;

const DateRangePill = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  background: ${T.surfaceAlt};
  border: 1.5px solid ${T.border};
  border-radius: 10px;
  padding: 0 12px;
  height: 36px;
  box-sizing: border-box;
`;

const DateInput = styled.input`
  border: none;
  background: transparent;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.78rem;
  color: ${T.slateDark};
  font-weight: 600;
  cursor: pointer;
  outline: none;
  padding: 2px 0;
`;

const DateSep = styled.span`
  color: ${T.slateLight};
  font-size: 0.8rem;
  font-weight: 600;
`;

const RefreshButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 16px;
  height: 36px;
  box-sizing: border-box;
  background: linear-gradient(135deg, ${T.primary} 0%, ${T.accent} 100%);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(13, 148, 136, 0.25);

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(13, 148, 136, 0.35);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const SpinIcon = styled(RefreshCw)`
  animation: ${spin} 0.8s linear infinite;
`;

const FilterPillsRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  border-top: 1px solid ${T.borderLight};
  padding-top: 12px;
`;

const FilterPillsGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

const FilterPill = styled.button`
  padding: 6px 13px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.15s ease;
  border: 1px solid ${({ $active }) => ($active ? T.accent : T.border)};
  background: ${({ $active }) => ($active ? T.primaryBg : T.surfaceAlt)};
  color: ${({ $active }) => ($active ? T.primary : T.slateMid)};

  &:hover {
    border-color: ${T.accent};
    color: ${T.primary};
  }
`;

const PillCount = styled.span`
  background: ${({ $active }) => ($active ? T.primary : "#e2e8f0")};
  color: ${({ $active }) => ($active ? "#fff" : T.slateMid)};
  font-size: 0.68rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 10px;
  font-family: 'JetBrains Mono', monospace;
`;

// --------- Table Card Container ---------------------------------------------------------------------------------------------------------------------------------------------------------------
const TableCard = styled.div`
  background: ${T.surface};
  border-radius: 18px;
  border: 1px solid ${T.border};
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02), 0 12px 30px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  animation: ${fadeIn} 0.25s ease;
`;

const TableWrapper = styled.div`
  width: 100%;
  overflow-x: auto;
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.83rem;
`;

const Thead = styled.thead`
  background: #0f172a;
  color: #f8fafc;

  th {
    padding: 14px 16px;
    text-align: left;
    font-weight: 700;
    font-size: 0.72rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    white-space: nowrap;
    border-bottom: 1px solid #1e293b;
  }
`;

const PatientRow = styled.tr`
  cursor: pointer;
  background: ${({ $active }) => ($active ? "#f0fdfa" : T.surface)};
  border-bottom: 1px solid ${({ $active }) => ($active ? "#99f6e4" : T.borderLight)};
  transition: all 0.15s ease;

  &:hover {
    background: ${({ $active }) => ($active ? "#e6fffa" : "#f8fafc")};
  }

  td {
    padding: 13px 16px;
    color: ${T.slateDark};
    vertical-align: middle;
    border-bottom: 1px solid ${T.borderLight};
  }
`;

const UHIDBadge = styled.span`
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.76rem;
  font-weight: 700;
  color: ${T.primary};
  background: #ccfbf1;
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid #99f6e4;
  display: inline-block;
  white-space: nowrap;
`;

const IPNumberBadge = styled.span`
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.76rem;
  font-weight: 700;
  color: #1e40af;
  background: #dbeafe;
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid #bfdbfe;
  display: inline-block;
  white-space: nowrap;
`;

const PatientInfoCell = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const PatientAvatar = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: ${({ $isInsurance }) => ($isInsurance ? "#ecfdf5" : "#f1f5f9")};
  color: ${({ $isInsurance }) => ($isInsurance ? "#059669" : "#475569")};
  border: 1.5px solid ${({ $isInsurance }) => ($isInsurance ? "#a7f3d0" : "#cbd5e1")};
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.8rem;
  flex-shrink: 0;
`;

const PatientMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

const PatientName = styled.span`
  font-weight: 700;
  color: ${T.slateDark};
  font-size: 0.86rem;
`;

const PatientSubPills = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
`;

const TypeTag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 6px;
  letter-spacing: 0.02em;
  background: ${({ $isInsurance }) => ($isInsurance ? "#ecfdf5" : "#f1f5f9")};
  color: ${({ $isInsurance }) => ($isInsurance ? "#047857" : "#475569")};
  border: 1px solid ${({ $isInsurance }) => ($isInsurance ? "#a7f3d0" : "#cbd5e1")};
`;

const AdvanceTag = styled.span`
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.7rem;
  font-weight: 700;
  color: #0d9488;
  background: #f0fdfa;
  border: 1px solid #99f6e4;
  padding: 1px 7px;
  border-radius: 6px;
`;



const StatusDotAnim = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  display: inline-block;
  animation: ${pulseDot} 2s infinite;
`;

const ActionBtnToBill = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(13, 148, 136, 0.25);

  &:hover {
    opacity: 0.92;
    transform: translateY(-1px);
    box-shadow: 0 4px 10px rgba(13, 148, 136, 0.35);
  }

  &:active {
    transform: translateY(0);
  }
`;

const ActionBtnMedicines = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 13px;
  background: ${({ $active }) => ($active ? "#0f766e" : "#f0fdfa")};
  color: ${({ $active }) => ($active ? "#fff" : "#0f766e")};
  border: 1.5px solid ${({ $active }) => ($active ? "#0f766e" : "#99f6e4")};
  border-radius: 20px;
  font-family: inherit;
  font-size: 0.77rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;

  &:hover {
    background: #0f766e;
    color: #fff;
    border-color: #0f766e;
  }
`;

const PrintBtnIcon = styled.button`
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1.5px solid ${T.border};
  background: ${T.surface};
  color: ${T.slateMid};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: #f0fdfa;
    border-color: #99f6e4;
    color: #0f766e;
    transform: scale(1.05);
  }
`;

// --------- Expandable Medicine Detail Drawer ------------------------------------------------------------------------------------------------------------------------
const DetailDrawerRow = styled.tr`
  background: #f8fafc;
`;

const DetailDrawerCell = styled.td`
  padding: 0 !important;
  border-bottom: 2px solid #99f6e4 !important;
`;

const DetailDrawerInner = styled.div`
  animation: ${slideDown} 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;
  padding: 16px 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

// Patient Context Card Strip
const ContextStrip = styled.div`
  background: #ffffff;
  border: 1px solid ${T.border};
  border-radius: 14px;
  padding: 14px 18px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
`;

const ContextItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
`;

const ContextIconBox = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #f0fdfa;
  color: #0f766e;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const ContextText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
`;

const ContextKey = styled.span`
  font-size: 0.68rem;
  font-weight: 700;
  color: ${T.slateMuted};
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const ContextVal = styled.span`
  font-size: 0.84rem;
  font-weight: 700;
  color: ${T.slateDark};
`;

// Advance Financial Card
const FinancialSummaryCard = styled.div`
  background: linear-gradient(135deg, #ffffff 0%, #f0fdfa 100%);
  border: 1.5px solid #99f6e4;
  border-radius: 14px;
  padding: 16px 20px;
  box-shadow: 0 4px 14px rgba(13, 148, 136, 0.06);
`;

const FinCardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  padding-bottom: 8px;
  border-bottom: 1px dashed #99f6e4;
`;

const FinCardTitle = styled.div`
  font-size: 0.8rem;
  font-weight: 800;
  color: #0f766e;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const FinGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 14px;
`;

const FinStat = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const FinLabel = styled.span`
  font-size: 0.67rem;
  font-weight: 700;
  color: ${T.slateMuted};
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

const FinValue = styled.span`
  font-size: 1.05rem;
  font-weight: 800;
  color: ${({ $color }) => $color || T.slateDark};
  font-family: 'JetBrains Mono', monospace;
`;

// Medicine Items Table inside Drawer
const MedicineTableCard = styled.div`
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid ${T.border};
  overflow: hidden;
`;

const SubThead = styled.thead`
  background: #f8fafc;
  th {
    padding: 10px 14px;
    font-size: 0.7rem;
    font-weight: 700;
    color: ${T.slateMuted};
    letter-spacing: 0.05em;
    text-transform: uppercase;
    border-bottom: 1px solid ${T.border};
  }
`;

const SubRow = styled.tr`
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.1s;
  &:last-child { border-bottom: none; }
  &:hover { background: #f0fdfa; }

  td {
    padding: 10px 14px;
    font-size: 0.81rem;
    vertical-align: middle;
  }
`;

const ItemDot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  background: ${({ $type }) =>
    $type === "substitute" ? "#3b82f6" :
    $type === "emergency"  ? "#ef4444" :
    $type === "insurance"  ? "#10b981" :
    "#94a3b8"};
`;

const ConsumableTag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #fff7ed;
  color: #c2410c;
  border: 1px solid #fed7aa;
  border-radius: 6px;
  padding: 2px 7px;
  font-size: 0.68rem;
  font-weight: 700;
  white-space: nowrap;
`;

const CoveredTag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #f0fdf4;
  color: #15803d;
  border: 1px solid #bbf7d0;
  border-radius: 6px;
  padding: 2px 7px;
  font-size: 0.68rem;
  font-weight: 700;
  white-space: nowrap;
`;

const StockIndicator = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 700;
  font-family: 'JetBrains Mono', monospace;
  background: ${({ $low }) => ($low ? "#fef2f2" : "#f0fdf4")};
  color: ${({ $low }) => ($low ? "#dc2626" : "#16a34a")};
  border: 1px solid ${({ $low }) => ($low ? "#fecaca" : "#bbf7d0")};
`;

const SubstituteActionBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  background: #f0fdfa;
  color: #0f766e;
  border: 1.5px solid #99f6e4;
  border-radius: 7px;
  font-family: inherit;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;

  &:hover {
    background: #0f766e;
    color: #fff;
    border-color: #0f766e;
  }
`;

// --------- Modals (Substitute & Print) ---------------------------------------------------------------------------------------------------------------------------------------
const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(4px);
  z-index: 9000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`;

const ModalBox = styled.div`
  background: #ffffff;
  border-radius: 18px;
  box-shadow: 0 25px 60px -10px rgba(15, 23, 42, 0.3);
  width: 540px;
  max-width: 100%;
  animation: ${fadeIn} 0.2s ease;
  overflow: visible;
  border: 1px solid ${T.border};
`;

const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 22px;
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%);
  color: #fff;
  border-radius: 17px 17px 0 0;
`;

const ModalTitle = styled.div`
  font-weight: 800;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ModalCloseBtn = styled.button`
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;

  &:hover {
    background: rgba(255, 255, 255, 0.35);
  }
`;

const ModalBody = styled.div`
  padding: 22px 24px;
`;

const ModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 24px;
  border-top: 1px solid ${T.border};
  background: ${T.surfaceAlt};
  border-radius: 0 0 17px 17px;
`;

const PrimaryBtn = styled.button`
  padding: 9px 20px;
  background: linear-gradient(135deg, ${T.primary} 0%, ${T.accent} 100%);
  color: #fff;
  border: none;
  border-radius: 9px;
  font-family: inherit;
  font-size: 0.83rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.15s;

  &:hover { opacity: 0.92; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const SecondaryBtn = styled.button`
  padding: 9px 18px;
  background: ${T.surface};
  color: ${T.slateMid};
  border: 1.5px solid ${T.border};
  border-radius: 9px;
  font-family: inherit;
  font-size: 0.83rem;
  font-weight: 700;
  cursor: pointer;
  &:hover { background: #f1f5f9; }
`;

// Autocomplete Dropdown in Substitute Modal
const DropdownList = styled.ul`
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: #fff;
  border: 1.5px solid #99f6e4;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(13, 148, 136, 0.18);
  max-height: min(360px, 52vh);
  overflow-y: auto;
  z-index: 1000;
  margin: 0;
  padding: 6px 0;
  list-style: none;
`;

const DropdownItem = styled.li`
  padding: 10px 14px;
  font-size: 0.83rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: background 0.1s;

  &:hover {
    background: #f0fdfa;
    color: #0f766e;
    font-weight: 600;
  }
`;

// --------- Utility Helpers ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const getBillKey = (patient) =>
  `bill-${patient?.Bill_id ?? patient?.bill_id ?? patient?.uhid}`;

const ensureUtcIso = (iso) => {
  if (!iso) return iso;
  let s = String(iso).trim();
  if (s.includes(' ') && !s.includes('T')) s = s.replace(' ', 'T');
  if (s && s.includes("T") && !s.endsWith("Z") && !s.includes("+") && !/-\d{2}:\d{2}$/.test(s)) {
    return s + "Z";
  }
  return s;
};

// Safely extracts YYYY-MM-DD from ISO datetime or local string (in Asia/Kolkata timezone)
const extractWardDate = (dateVal) => {
  if (!dateVal) return "";
  try {
    const d = new Date(ensureUtcIso(dateVal));
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    }
  } catch {
    // fallback
  }
  return String(dateVal).split("T")[0];
};

// Currency formatter
const formatBillCurrency = (val) => {
  const num = parseFloat(val);
  return isNaN(num) ? "0.00" : num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatExpiryForBill = (val) => {
  if (!val) return "—";
  const s = String(val).trim();
  if (/^\d{4}[-/]\d{2}/.test(s)) {
    const parts = s.split(/[-/]/);
    return `${parts[0]}/${parts[1]}`;
  }
  if (/^\d{2}[-/]\d{4}/.test(s)) {
    const parts = s.split(/[-/]/);
    return `${parts[1]}/${parts[0]}`;
  }
  try {
    const d = new Date(s);
    if (!isNaN(d.getTime())) {
      const yr = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, "0");
      return `${yr}/${mo}`;
    }
  } catch (e) {}
  return s;
};

const numberToWords = (num) => {
  const n = Math.floor(Math.abs(Number(num) || 0));
  if (n === 0) return "Rupees Zero Only";

  const a = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen"
  ];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const inWords = (val) => {
    let str = "";
    if (val > 9999999) {
      str += inWords(Math.floor(val / 10000000)) + " Crore ";
      val %= 10000000;
    }
    if (val > 99999) {
      str += inWords(Math.floor(val / 100000)) + " Lakh ";
      val %= 100000;
    }
    if (val > 999) {
      str += inWords(Math.floor(val / 1000)) + " Thousand ";
      val %= 1000;
    }
    if (val > 99) {
      str += inWords(Math.floor(val / 100)) + " Hundred ";
      val %= 100;
    }
    if (val > 0) {
      if (str !== "") str += "and ";
      if (val < 20) {
        str += a[val] + " ";
      } else {
        str += b[Math.floor(val / 10)] + (val % 10 !== 0 ? " " + a[val % 10] : "") + " ";
      }
    }
    return str;
  };

  return "Rupees " + inWords(n).trim() + " Only";
};

// Reverse GST Pharmacy Pricing Calculation Helper
const calculateMedicinePricing = (item, customQty = null, customDiscVal = null) => {
  const qty = customQty !== null ? (parseFloat(customQty) || 0) : (parseFloat(item?.qty ?? item?.quantity ?? 0) || 0);
  const mrp = parseFloat(item?.mrp || item?.rate || 0);
  const gross = parseFloat((qty * mrp).toFixed(2));

  const cgstRate = parseFloat(item?.cgst_rate ?? item?.CGST_Percentage ?? item?.cgst_percentage ?? item?.cgst_pct ?? 2.5);
  const sgstRate = parseFloat(item?.sgst_rate ?? item?.SGST_Percentage ?? item?.sgst_percentage ?? item?.sgst_pct ?? 2.5);
  const totalGstRate = cgstRate + sgstRate;

  // Product Value = undiscounted base value without GST (Gross MRP / (1 + GST% / 100))
  const productValue = totalGstRate > 0 ? (gross / (1 + totalGstRate / 100)) : gross;

  const discVal = customDiscVal !== null
    ? (parseFloat(customDiscVal) || 0)
    : parseFloat(item?.discount_value ?? item?.discount_percent ?? item?.discount ?? 0);
  const discType = item?.discount_type || "percent";

  // Discount is calculated on Product Value (without GST amount)
  let discAmtOnBase = 0;
  if (discType === "amount") {
    discAmtOnBase = totalGstRate > 0 ? (discVal / (1 + totalGstRate / 100)) : discVal;
  } else {
    discAmtOnBase = productValue * (discVal / 100);
  }
  discAmtOnBase = Math.min(productValue, Math.max(0, discAmtOnBase));

  const taxableValue = productValue - discAmtOnBase;

  // GST calculated on discounted taxable value
  const calcCgstAmt = (taxableValue * cgstRate) / 100;
  const calcSgstAmt = (taxableValue * sgstRate) / 100;

  const unitCgstAmtRaw = parseFloat(item?.unit_cgst_amt ?? item?.unit_cgst ?? 0);
  const unitSgstAmtRaw = parseFloat(item?.unit_sgst_amt ?? item?.unit_sgst ?? 0);

  let unitCgstAmt = unitCgstAmtRaw;
  let unitSgstAmt = unitSgstAmtRaw;

  if (!unitCgstAmt && item?.CGST_Amt !== undefined && item?.CGST_Amt !== null) {
    const rawVal = parseFloat(item.CGST_Amt) || 0;
    const itemQty = parseFloat(item?.quantity ?? item?.qty ?? 1) || 1;
    if (item?.is_saved_bill) {
      unitCgstAmt = itemQty > 0 ? rawVal / itemQty : rawVal;
    } else if (itemQty > 1 && Math.abs(rawVal - ((productValue * cgstRate) / 100)) < 0.05) {
      unitCgstAmt = rawVal / itemQty;
    } else {
      unitCgstAmt = rawVal;
    }
  }

  if (!unitSgstAmt && item?.SGST_Amt !== undefined && item?.SGST_Amt !== null) {
    const rawVal = parseFloat(item.SGST_Amt) || 0;
    const itemQty = parseFloat(item?.quantity ?? item?.qty ?? 1) || 1;
    if (item?.is_saved_bill) {
      unitSgstAmt = itemQty > 0 ? rawVal / itemQty : rawVal;
    } else if (itemQty > 1 && Math.abs(rawVal - ((productValue * sgstRate) / 100)) < 0.05) {
      unitSgstAmt = rawVal / itemQty;
    } else {
      unitSgstAmt = rawVal;
    }
  }

  let cgstAmt = parseFloat(calcCgstAmt.toFixed(2));
  let sgstAmt = parseFloat(calcSgstAmt.toFixed(2));

  if (item?.is_saved_bill && item?.CGST_Amt !== undefined && item?.CGST_Amt !== null) {
    cgstAmt = parseFloat(Number(item.CGST_Amt).toFixed(2));
  } else if (unitCgstAmt > 0 && discAmtOnBase === 0) {
    cgstAmt = parseFloat((unitCgstAmt * qty).toFixed(2));
  }

  if (item?.is_saved_bill && item?.SGST_Amt !== undefined && item?.SGST_Amt !== null) {
    sgstAmt = parseFloat(Number(item.SGST_Amt).toFixed(2));
  } else if (unitSgstAmt > 0 && discAmtOnBase === 0) {
    sgstAmt = parseFloat((unitSgstAmt * qty).toFixed(2));
  }

  const totalGstAmt = parseFloat((cgstAmt + sgstAmt).toFixed(2));

  // Total bill value = Taxable Value + GST Amount
  const lineTotal = parseFloat((taxableValue + totalGstAmt).toFixed(2));

  // Total discount on MRP (including GST savings)
  const totalDiscountOnMrp = parseFloat(Math.max(0, gross - lineTotal).toFixed(2));

  return {
    qty,
    mrp,
    gross,
    cgstRate,
    sgstRate,
    totalGstRate,
    productValue: parseFloat(productValue.toFixed(4)),
    discVal,
    discType,
    discAmtOnBase: parseFloat(discAmtOnBase.toFixed(4)),
    taxableValue: parseFloat(taxableValue.toFixed(4)),
    cgstAmt: parseFloat(cgstAmt.toFixed(2)),
    sgstAmt: parseFloat(sgstAmt.toFixed(2)),
    totalGstAmt: parseFloat(totalGstAmt.toFixed(2)),
    lineTotal,
    totalDiscountOnMrp,
  };
};

const formatBillDateTime = (val) => {
  if (!val || val === "—" || val === "N/A") return "—";
  try {
    const d = new Date(ensureUtcIso(val));
    if (isNaN(d.getTime())) return String(val);
    const datePart = d.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" });
    const timePart = d.toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true }).toUpperCase();
    return `${datePart} ${timePart}`;
  } catch (e) {
    return String(val);
  }
};

const getUnitPrice = (item) => {
  if (!item) return 0;
  if (item.mrp !== undefined && item.mrp !== null && item.mrp !== "") {
    const num = Number(item.mrp);
    if (!isNaN(num) && num > 0) return num;
  }
  return 0;
};

// --------- MAIN COMPONENT ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const MedicineChart = ({ onConvertToBill, onCountChange, refreshTrigger, activeTab, selectedOutlet }) => {
  const todayStr = useMemo(() => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }), []);
  const yesterdayStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  }, []);
  const last7Str = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  }, []);

  const [medicineData, setMedicineData]       = useState([]);
  const [loading, setLoading]                 = useState(false);
  const [error, setError]                     = useState(null);
  const [expandedKey, setExpandedKey]         = useState(null);
  // Initially set to current date (today)
  const [fromDate, setFromDate]               = useState(todayStr);
  const [toDate, setToDate]                   = useState(todayStr);
  const [searchQuery, setSearchQuery]         = useState("");
  const [billingModeFilter, setBillingModeFilter] = useState("ALL"); // "ALL", "OT REQUEST", "WARD REQUEST"
  const [activeFilter, setActiveFilter]       = useState("All"); // All, Pending, Processing, Insurance, General
  const [viewMode, setViewMode]               = useState("table"); // "table" or "cards"
  const [printPatient, setPrintPatient]       = useState(null);
  const [selectedPatientModal, setSelectedPatientModal] = useState(null);
  const [stockNoticeModal, setStockNoticeModal] = useState(null);
  const [deleteItemModal, setDeleteItemModal] = useState(null);
  const [deleteReason, setDeleteReason] = useState("");
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [chartToast, setChartToast] = useState(null);

  const showChartToast = useCallback((type, message) => {
    const id = Date.now();
    setChartToast({ id, type, message });
    setTimeout(() => {
      setChartToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3500);
  }, []);
  const [transferModal, setTransferModal] = useState(null);
  const [transferSubmitting, setTransferSubmitting] = useState(false);
  const [currentPage, setCurrentPage]         = useState(1);
  const itemsPerPage                          = 10;

  // Reset page to 1 when filters or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, searchQuery, fromDate, toDate, billingModeFilter]);

  // ------ Format & Calculation Helpers (matching screenshots) ------
  const formatDateTime = (dateVal) => {
    if (!dateVal) return "—";
    try {
      const d = new Date(ensureUtcIso(dateVal));
      if (isNaN(d.getTime())) return String(dateVal);
      const datePart = d.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" });
      const timePart = d.toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true }).toLowerCase();
      return `${datePart} • ${timePart}`;
    } catch {
      return String(dateVal);
    }
  };

  const formatDateOnly = (dateVal) => {
    if (!dateVal) return "—";
    try {
      const d = new Date(ensureUtcIso(dateVal));
      if (isNaN(d.getTime())) return String(dateVal);
      return d.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" });
    } catch {
      return String(dateVal);
    }
  };

  const formatTimeOnly = (dateVal) => {
    if (!dateVal) return "";
    try {
      const d = new Date(ensureUtcIso(dateVal));
      if (isNaN(d.getTime())) return "";
      return d.toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true }).toLowerCase();
    } catch {
      return "";
    }
  };

  const formatCurrency = (val) => {
    const num = Number(val || 0);
    return num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const getRequestNo = (patient) => {
    if (!patient) return "";
    const rNo = patient.request_no || patient.requestNo;
    if (
      rNo &&
      String(rNo).trim() &&
      String(rNo).trim().toLowerCase() !== "null" &&
      String(rNo).trim().toLowerCase() !== "undefined"
    ) {
      return String(rNo).trim();
    }
    return "";
  };

  const getCleanOtWard = (w) => {
    if (!w || w === "—" || w === "-") return "";
    const cleaned = String(w).replace(/^OT Request\s*\(?/i, "").replace(/\)$/, "").trim();
    return cleaned && cleaned.toLowerCase() !== "ot request" ? cleaned : "";
  };

  const cleanRoomDisplay = (val) => {
    if (!val || val === "-" || val === "—") return "—";
    const s = String(val).trim();
    if (s.toLowerCase().startsWith("ot")) return s;
    if (s.includes("|")) {
      const [r, b] = s.split("|").map(x => x.trim());
      return `Room ${r.replace(/^Room\s*/i, "")}${b && b !== "-" && b !== "—" ? ` | Bed ${b.replace(/^Bed\s*/i, "")}` : ""}`;
    }
    if (s.includes("/")) {
      return s.toLowerCase().startsWith("room") ? s : `Room ${s}`;
    }
    if (!s.toLowerCase().startsWith("room")) {
      return `Room ${s}`;
    }
    return s;
  };

  const getPatientInitials = (patient) => {
    const name = patient?.patient_details?.patient_name || patient?.patient_name || "";
    const parts = name.trim().split(" ").filter(Boolean);
    if (parts.length === 0) return "PT";
    const titles = ["mr", "mr.", "mrs", "mrs.", "ms", "ms.", "dr", "dr.", "master", "baby"];
    const nonTitleParts = titles.includes(parts[0].toLowerCase()) ? parts.slice(1) : parts;
    if (nonTitleParts.length === 0) return parts[0].slice(0, 2).toUpperCase();
    if (nonTitleParts.length === 1) return nonTitleParts[0][0].toUpperCase();
    return (nonTitleParts[0][0] + nonTitleParts[nonTitleParts.length - 1][0]).toUpperCase();
  };

  const isConsumableItem = (item) => Boolean(
    item?.is_consumable_items === true ||
    item?.is_consumable_items === "true" ||
    item?.is_consumable_items === 1 ||
    item?.consumable ||
    String(item?.item_type || item?.type || "").toLowerCase().includes("consumable") ||
    String(item?.item_name || item?.medicine_name || "").toUpperCase().includes("CONSUMABLE")
  );

  const isFullyDispatchedOrBilled = (patient) => {
    if (!patient) return false;
    const rawItems = Array.isArray(patient.medicine_items)
      ? patient.medicine_items
      : (Array.isArray(patient.medicine_particulars) ? patient.medicine_particulars : []);
    if (rawItems.length === 0) return true;
    const validItems = rawItems.filter((it) => it && !it.deleted_is && !it.is_deleted);
    if (validItems.length === 0) return true;

    // Check if there are any remaining pending or save-later items
    const isTrDoc = Boolean(patient?.is_transferred);
    const hasPendingItems = validItems.some((it) => {
      const pend = getItemPendingQty(it, isTrDoc);
      const disp = Number(it.dispatched_qty ?? 0);
      const subQ = Number(it.substituted_qty ?? 0);
      return pend > 0 || (Boolean(it.is_out_of_stock || it.save_later || it.is_save_later) && disp <= 0 && subQ <= 0);
    });

    // If ANY item is still pending or saved later, it is NEVER fully dispatched/billed!
    if (hasPendingItems) return false;

    if (patient.is_dispatched) return true;
    const bStatus = String(patient.billing_status || "").trim().toLowerCase();
    return bStatus === "billed" || bStatus === "paid" || bStatus === "completed";
  };

  const getItemPendingQty = (it, isTransferredDoc = false) => {
    if (!it || it.deleted_is || it.is_deleted || String(it.dispatch_status || "").toLowerCase() === "deleted") return 0;
    const reqQ = Number(it.requested_qty ?? it.qty ?? it.quantity ?? 0);
    const dispQ = Number(it.dispatched_qty ?? 0);
    const subQ = Number(it.substituted_qty ?? 0);
    const delQ = Number(it.deleted_qty ?? 0);
    if (isTransferredDoc) {
      return Math.max(0, Number((reqQ - dispQ - subQ - delQ).toFixed(3)));
    }
    const transQ = Number(it.transferred_qty ?? 0);
    return Math.max(0, Number((reqQ - subQ - delQ - Math.max(dispQ, transQ)).toFixed(3)));
  };

  const getPatientFinancials = (patient) => {
    const rawItems = Array.isArray(patient?.medicine_items)
      ? patient.medicine_items
      : (Array.isArray(patient?.medicine_particulars) ? patient.medicine_particulars : []);
    let prescriptionTotal = 0;
    let consumableTotal = 0;

    const isBilled = isFullyDispatchedOrBilled(patient);

    const isTrDocFin = Boolean(patient?.is_transferred);
    const pendingItems = rawItems.filter((it) => {
      if (it.deleted_is || it.is_deleted) return false;
      return getItemPendingQty(it, isTrDocFin) > 0;
    });

    const activeItems = isBilled || pendingItems.length === 0
      ? rawItems.filter((it) => !it.deleted_is && !it.is_deleted)
      : pendingItems;

    activeItems.forEach((it) => {
      const rate = getUnitPrice(it);
      const orig = Number(it.requested_qty ?? it.qty ?? it.quantity ?? 1) || 1;
      const disp = Number(it.dispatched_qty ?? 0);
      const pend = it.pending_qty != null ? Number(it.pending_qty) : (orig - disp);
      const q = isBilled ? orig : (pend > 0 ? pend : (Number(it.qty ?? it.quantity ?? 1) || 1));
      const amount = rate * q;
      prescriptionTotal += amount;
      if (isConsumableItem(it)) {
        consumableTotal += amount;
      }
    });

    const custType = String(
      patient?.customer_type ||
      patient?.patient_details?.customer_type ||
      ""
    ).trim().toUpperCase();

    // ✅ IP advance check & deduction is ONLY applicable for customer_type: "GENERAL IP"
    // Other customer types (General, Insurance, etc.) are NOT applicable for this concept.
    const isGeneralIp = custType === "GENERAL IP";
    const rawAdvance = Number(patient?.total_ip_advance || 0);
    const advance = isGeneralIp ? rawAdvance : 0;

    const isInsurance = Boolean(
      patient?.is_insurance ||
      custType.includes("INSURANCE") ||
      patient?.insurance_company ||
      patient?.patient_details?.is_insurance ||
      patient?.patient_details?.insurance_company
    );

    const remaining = isGeneralIp ? Math.max(0, advance - prescriptionTotal) : 0;

    return {
      itemsCount: activeItems.length,
      prescriptionTotal,
      consumableTotal,
      advance,
      remaining,
      isInsurance,
      isGeneralIp,
    };
  };

  const getItemDotColor = (item) => {
    if (item?.is_substitute) return "#2563eb";
    if (item?.is_emergency) return "#dc2626";
    if (isConsumableItem(item)) return "#ea580c";
    if (item?.is_insurance_covered) return "#16a34a";
    return "#6b7280";
  };

  const getItemTypeName = (item) => {
    if (item?.is_substitute) return "Substitute";
    if (item?.is_emergency) return "Emergency";
    if (isConsumableItem(item)) return "Consumable";
    return "Regular";
  };

  // Substitute modal
  const [substituteModal, setSubstituteModal] = useState(null);
  const [substSearch, setSubstSearch]         = useState("");
  const [substSelected, setSubstSelected]     = useState(null);
  const [substItems, setSubstItems]           = useState([]);
  const [substDropOpen, setSubstDropOpen]     = useState(false);
  const [medicines, setMedicines]             = useState([]);
  const [substLoading, setSubstLoading]       = useState(false);
  const [substShowNilStock, setSubstShowNilStock] = useState(false);
  const [substShowExpired, setSubstShowExpired] = useState(false);
  const [modalItemStockMap, setModalItemStockMap] = useState({});
  const [modalStockLoading, setModalStockLoading] = useState(false);

  const HmsBaseUrl = Hmsbaseurl;

  useEffect(() => {
    let cancelled = false;
    if (!selectedPatientModal || !HmsBaseUrl) {
      setModalItemStockMap({});
      setModalStockLoading(false);
      return;
    }
    const rawItems = [
      ...(Array.isArray(selectedPatientModal.medicine_items) ? selectedPatientModal.medicine_items : []),
      ...(Array.isArray(selectedPatientModal.medicine_particulars) ? selectedPatientModal.medicine_particulars : []),
      ...(Array.isArray(selectedPatientModal.items) ? selectedPatientModal.items : []),
    ];
    const itemIds = Array.from(
      new Set(rawItems.map((it) => it?.item_id).filter((id) => id != null && id !== ""))
    );
    if (itemIds.length === 0) {
      setModalItemStockMap({});
      setModalStockLoading(false);
      return;
    }
    setModalStockLoading(true);
    apiRequest(`${HmsBaseUrl}get_pharmacy_stock/`, "POST", {
      item_ids: itemIds,
      include_zero_stock: false,
    })
      .then((res) => {
        if (cancelled) return;
        const map = {};
        const itemsList = Array.isArray(res?.data?.items) ? res.data.items : [];
        for (const it of itemsList) {
          if (it?.item_id != null) {
            map[String(it.item_id)] = Number(it.overall_available_stock ?? it.available_stock ?? 0);
          }
        }
        setModalItemStockMap((prev) => ({ ...prev, ...map }));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setModalStockLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedPatientModal, HmsBaseUrl]);

  // --------- Patient details fetcher ------------------------------------------------------------------------------------------------------------------------------------------
  const fetchPatientDetails = async (uhid) => {
    try {
      const res = await apiRequest(
        `${Hmsbaseurl}patient_details/?uhid=${encodeURIComponent(uhid)}`,
        "GET"
      );
      const resBody = res.data ?? res;
      const list = res.success
        ? Array.isArray(resBody?.data) ? resBody.data
          : Array.isArray(resBody) ? resBody : []
        : [];
      return list.length > 0 ? list[0] : null;
    } catch { return null; }
  };

  // --------- Admission details fetcher ------------------------------------------------------------------------------------------------------------------------------------
  const fetchAdmissionDetails = async (uhid) => {
    try {
      const res = await apiRequest(
        `${Hmsbaseurl}admissionstatus/?uhid=${encodeURIComponent(uhid)}`,
        "GET"
      );
      if (!res.success) return null;
      const admitted = res.data?.admitted ?? res.admitted ?? false;
      if (!admitted) return { admitted: false };

      const admData         = res.data?.data ?? res.data ?? {};
      const roomDetails     = admData?.room_details;
      const shiftingDetails = admData?.roomShitingDetails;
      const activeFromRoom  = Array.isArray(roomDetails)
        ? roomDetails.find(r => r.is_roomActive === true) : null;
      const activeFromShift = Array.isArray(shiftingDetails)
        ? shiftingDetails.find(r => r.is_roomActive === true) : null;

      let roomLabel = "";
      if (activeFromRoom) {
        roomLabel = `${activeFromRoom.roomNo} / Bed ${activeFromRoom.bedNo}`;
      } else if (activeFromShift) {
        roomLabel = `${activeFromShift.newRoomNo} / Bed ${activeFromShift.newBedNo}`;
      }

      const rawCustType = admData?.customer_type || "General";
      const is_insurance = String(rawCustType).trim().toLowerCase() === "insurance";
      const advance_payments = Array.isArray(admData?.advance_payments) ? admData.advance_payments : [];
      const total_ip_advance = advance_payments.reduce((sum, ap) => {
        if (
          ap &&
          ap.is_advanceActive !== false &&
          String(ap.status || "").toLowerCase() !== "cancelled" &&
          !ap.is_refund
        ) {
          return sum + (Number(ap.ip_advance) || 0);
        }
        return sum;
      }, 0);

      return {
        admitted:          true,
        ipNumber:          admData?.ipNumber         || "",
        admissionDateTime: admData?.admissionDateTime || "",
        admittingDoctor:   admData?.admittingDoctor   || "",
        consultingDoctor:  admData?.consultingDoctor  || "",
        customer_type:     rawCustType,
        is_insurance,
        insurance_company: admData?.insurance_company || "",
        advance_payments,
        total_ip_advance,
        roomLabel,
      };
    } catch { return null; }
  };

  const calcAge = (dob) => {
    if (!dob) return "";
    const d = new Date(dob);
    const today = new Date();
    let years  = today.getFullYear() - d.getFullYear();
    let months = today.getMonth()    - d.getMonth();
    let days   = today.getDate()     - d.getDate();
    if (days   < 0) { months -= 1; days  += new Date(today.getFullYear(), today.getMonth(), 0).getDate(); }
    if (months < 0) { years  -= 1; months += 12; }
    return `${years}Y ${months}M ${days}D`;
  };

  // --------- Fetch main chart data (new separate API — no batch numbers) -----
  // --------- Fetch main chart data (instantly loaded from pre-enriched backend API) ---
  const fetchMedicineChart = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError(null);

      const activeOutlet =
        selectedOutlet ||
        localStorage.getItem("selected_outlet") ||
        localStorage.getItem("outlet_code") ||
        "";

      const payload = {};
      if (activeOutlet) payload.outlet_code = activeOutlet;
      if (fromDate) payload.from_date = fromDate;
      if (toDate) payload.to_date = toDate;

      // ── Use new separate medicine chart API (no batch numbers returned) ──
      console.log("fetchMedicineChart calling:", `${Hmsbaseurl}get_medicine_chart/`, payload);
      const response = await apiRequest(
        `${Hmsbaseurl}get_medicine_chart/`,
        "POST",
        payload
      );
      console.log("fetchMedicineChart received response:", response);

      if (!response.success) {
        console.error("fetchMedicineChart failed:", response.error);
        if (!silent) setError(response.error || "Failed to load data.");
        return;
      }

      const resBody = response.data;
      const rawList = Array.isArray(resBody)
        ? resBody
        : Array.isArray(resBody?.data)
          ? resBody.data
          : Array.isArray(resBody?.data?.data)
            ? resBody.data.data
            : [];
      console.log("fetchMedicineChart rawList count:", rawList.length, rawList);

      // Extra safeguard: filter by active outlet so other outlet requests are not mixed
      // Filter by active outlet and ensure billed / fully-dispatched prescriptions are never shown in Medicine Chart
      const filteredList = rawList.filter((bill) => {
        // Outlet filter
        if (activeOutlet) {
          const billOutlet = bill.outlet_code || bill.outletCode;
          if (billOutlet && String(billOutlet).trim().toUpperCase() !== String(activeOutlet).trim().toUpperCase()) {
            return false;
          }
        }
        // Status filter: Cancelled bills must never display in Medicine Chart
        const bStatus = String(bill.billing_status || "").trim().toLowerCase();
        if (bStatus === "cancelled" || bill.is_cancelled || bill.is_deleted) {
          return false;
        }

        return true;
      });

      setMedicineData(filteredList);
    } catch (err) {
      console.error("Error fetching medicine chart:", err);
      if (!silent) setError("Failed to load data. Please try again.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, [Hmsbaseurl, fromDate, toDate, selectedOutlet]);

  // Initial load
  useEffect(() => {
    fetchMedicineChart();
  }, [fetchMedicineChart]);

  // Auto re-fetch whenever user switches to the Medicine Chart tab or a refreshTrigger fires
  useEffect(() => {
    if (activeTab === "medichart" || activeTab === undefined) {
      fetchMedicineChart(true);
    }
  }, [activeTab, refreshTrigger, fetchMedicineChart]);

  // Real-time synchronization via BroadcastChannel & localStorage when billing completes
  useEffect(() => {
    let bc;
    try {
      if (typeof BroadcastChannel !== "undefined") {
        bc = new BroadcastChannel("hms_billing_channel");
        bc.onmessage = (event) => {
          if (event?.data?.type === "BILL_SAVED") {
            const billedId = event.data?.billId;
            if (billedId) {
              // 0ms instant removal of billed item from view
              setMedicineData((prev) =>
                prev.filter((p) => String(p.Bill_id ?? p.bill_id) !== String(billedId))
              );
            }
            fetchMedicineChart(true);
          }
        };
      }
    } catch (e) {}

    const handleStorage = (e) => {
      if (e.key === "hms_last_billing_update" || e.key === "hms_last_medichart_update") {
        fetchMedicineChart(true);
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      if (bc) bc.close();
      window.removeEventListener("storage", handleStorage);
    };
  }, [fetchMedicineChart]);

  // Sync on window focus / tab visibility return
  useEffect(() => {
    const handleFocus = () => {
      if (!document.hidden && (activeTab === "medichart" || activeTab === undefined)) {
        fetchMedicineChart(true);
      }
    };
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, [activeTab, fetchMedicineChart]);

  // Periodic silent auto-sync every 10 seconds when tab is active
  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden && (activeTab === "medichart" || activeTab === undefined)) {
        fetchMedicineChart(true);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [activeTab, fetchMedicineChart]);

  // --------- Fast search-as-you-type batch-wise stock lookup for substitute modal (>= 2 chars, or when nil/expired filter ticked) ------
  const fetchMedicines = useCallback(async (query, forceFetch = false) => {
    const q = (query || "").trim();
    if (!HmsBaseUrl || (!forceFetch && q.length < 2)) {
      setMedicines([]);
      setSubstLoading(false);
      return;
    }
    try {
      setSubstLoading(true);
      const response = await apiRequest(`${HmsBaseUrl}get_pharmacy_stock/`, "POST", {
        search: q,
        include_zero_stock: true,
        include_expired: true,
      });

      const backendItems = Array.isArray(response.data?.items) ? response.data.items : null;
      let batchRows = [];
      if (backendItems) {
        for (const item of backendItems) {
          const itemBatches = Array.isArray(item.batches) ? item.batches : [];
          for (const b of itemBatches) {
            const stock = b.available_stock != null ? Number(b.available_stock) : Number(b.total_stock ?? 0);
            const mrpVal = parseFloat(b.mrp ?? item.mrp ?? 0);
            const batchNum = b.batch_number || b.batch_name || "N/A";
            batchRows.push({
              name: item.item_name || b.item_name || "",
              item_id: item.item_id ?? b.item_id,
              batch_id: b.batch_id ?? b.stock_id ?? null,
              stock_id: b.stock_id ?? b.batch_id ?? null,
              batch_number: batchNum,
              batch_name: batchNum,
              expiry_date: b.expiry_date || "N/A",
              mrp: mrpVal,
              price: mrpVal,
              available_stock: stock,
              overall_available_stock: item.available_stock != null ? Number(item.available_stock) : stock,
              category: item.category || b.category || "",
              is_expired: Boolean(b.is_expired),
            });
          }
        }
      } else {
        const medicineArray = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.data) ? response.data.data : [];
        batchRows = medicineArray
          .filter((item) => item && item.item_id)
          .map((item) => {
            const stock = item.available_stock != null ? Number(item.available_stock) : Number(item.total_stock ?? 0);
            const mrpVal = parseFloat(item.mrp ?? 0);
            const batchNum = item.batch_number || item.batch_name || "N/A";
            return {
              name: item.item_name || `${item.item_first_name || ""} ${item.item_last_name || ""}`.trim(),
              item_id: item.item_id,
              batch_id: item.batch_id ?? item.stock_id ?? null,
              stock_id: item.stock_id ?? item.batch_id ?? null,
              batch_number: batchNum,
              batch_name: batchNum,
              expiry_date: item.expiry_date || "N/A",
              mrp: mrpVal,
              price: mrpVal,
              available_stock: stock,
              overall_available_stock: item.overall_available_stock != null ? Number(item.overall_available_stock) : stock,
              category: item.category || "",
              is_expired: Boolean(item.is_expired),
            };
          });
      }

      if (response.success && batchRows.length > 0) {
        // Keep each batch as an individual entry (never combine batch stocks into one value)
        batchRows.sort((a, b) => {
          if (a.available_stock > 0 && b.available_stock <= 0) return -1;
          if (a.available_stock <= 0 && b.available_stock > 0) return 1;
          const cmp = a.name.localeCompare(b.name);
          if (cmp !== 0) return cmp;
          return String(a.batch_number || "").localeCompare(String(b.batch_number || ""));
        });
        setMedicines(batchRows);
      } else {
        setMedicines([]);
      }
    } catch (err) {
      console.error("Error fetching medicines for substitute:", err);
      setMedicines([]);
    } finally {
      setSubstLoading(false);
    }
  }, [HmsBaseUrl]);

  // Debounced search when typing at least 2 characters OR when List the Nil Stock / List the Expired is ticked
  useEffect(() => {
    if (!substituteModal) return;
    const q = substSearch.trim();
    if (q.length >= 2 || substShowNilStock || substShowExpired) {
      const timer = setTimeout(() => {
        fetchMedicines(q, substShowNilStock || substShowExpired);
      }, q.length >= 2 ? 250 : 0);
      return () => clearTimeout(timer);
    } else {
      setMedicines([]);
    }
  }, [substituteModal, substSearch, substShowNilStock, substShowExpired, fetchMedicines]);

  // --------- Filter based strictly on ward_request_date ----------------
  const dateFilteredData = useMemo(() => {
    return medicineData.filter((patient) => {
      if (!fromDate && !toDate) return true;
      const rawCreated = extractWardDate(patient.ward_request_date || patient.bill_date || patient.created_date);
      if (fromDate && (!rawCreated || rawCreated < fromDate)) return false;
      if (toDate   && (!rawCreated || rawCreated > toDate))   return false;
      return true;
    });
  }, [medicineData, fromDate, toDate]);

  // Helper to determine if a prescription is a CATH Request
  const isCathPatient = (p) => {
    const bm = String(p.billing_mode || p.billingMode || "").toUpperCase();
    const reqNo = String(p.request_no || "").toUpperCase();
    return bm.includes("CATH") || reqNo.startsWith("CATH");
  };

  // Helper to determine if a prescription is an OT Request
  const isOtPatient = (p) => {
    if (isCathPatient(p)) return false;
    const bm = String(p.billing_mode || p.billingMode || "").toUpperCase();
    const reqNo = String(p.request_no || "").toUpperCase();
    const rNo = String(p.room_no || "").toUpperCase();
    const wName = String(p.ward_name || "").toUpperCase();
    return bm.includes("OT") || reqNo.startsWith("OT") || rNo.includes("OT") || wName.includes("OT");
  };

  const matchesStatusFilter = (patient, statusFilter) => {
    const bStatus = String(patient.billing_status || "").trim().toLowerCase();
    const isBilled = isFullyDispatchedOrBilled(patient);

    if (statusFilter === "All") {
      if (isBilled) return false;
      return bStatus === "pending" || bStatus === "processing" || bStatus === "estimate" || !bStatus;
    } else if (statusFilter === "Pending") {
      return !isBilled && (bStatus === "pending" || bStatus === "estimate");
    } else if (statusFilter === "Processing") {
      return !isBilled && bStatus === "processing";
    } else if (statusFilter === "Billed") {
      return isBilled;
    } else if (statusFilter === "Insurance") {
      return !isBilled && Boolean(patient.is_insurance);
    } else if (statusFilter === "General") {
      return !isBilled && !patient.is_insurance;
    }
    return true;
  };

  // Pre-calculate counts of OT, CATH, and Ward matching the active status filter within dateFilteredData
  const modeCounts = useMemo(() => {
    let ot = 0;
    let cath = 0;
    let ward = 0;
    let all = 0;
    dateFilteredData.forEach((p) => {
      if (!matchesStatusFilter(p, activeFilter)) return;
      all += 1;
      if (isCathPatient(p)) cath += 1;
      else if (isOtPatient(p)) ot += 1;
      else ward += 1;
    });
    return { ot, cath, ward, all };
  }, [dateFilteredData, activeFilter]);

  // --------- Filter based on billing_mode ("ALL", "OT REQUEST", "CATH REQUEST", "WARD REQUEST") ----------
  const modeFilteredData = useMemo(() => {
    return dateFilteredData.filter((p) => {
      if (billingModeFilter === "ALL") return true;
      if (billingModeFilter === "CATH REQUEST") return isCathPatient(p);
      if (billingModeFilter === "OT REQUEST") return isOtPatient(p);
      if (billingModeFilter === "WARD REQUEST") return !isCathPatient(p) && !isOtPatient(p);
      return true;
    });
  }, [dateFilteredData, billingModeFilter]);

  // --------- Computed Statistics for KPI cards (reflecting active date range & billing mode) ------------------
  const stats = useMemo(() => {
    let pending = 0;
    let processing = 0;
    let billed = 0;
    let insuranceCount = 0;
    let generalCount = 0;
    let totalAdvance = 0;

    modeFilteredData.forEach((p) => {
      const bStatus = String(p.billing_status || "").trim().toLowerCase();
      const isB = isFullyDispatchedOrBilled(p);
      if (isB) billed += 1;
      else if (bStatus === "processing") processing += 1;
      else if (bStatus === "pending" || bStatus === "estimate" || !bStatus) pending += 1;

      // Active pending/processing counts for Insurance and General
      if (!isB) {
        if (p.is_insurance) insuranceCount += 1;
        else generalCount += 1;
      }
      totalAdvance += Number(p.total_ip_advance || 0);
    });

    // "All" reflects pending + processing prescriptions under the selected billing mode (excluding Billed)
    const total = pending + processing;

    return { total, pending, processing, billed, insuranceCount, generalCount, totalAdvance };
  }, [modeFilteredData]);

  // Sync pending count with parent tab badge so pharmacists know how many orders need action
  useEffect(() => {
    if (typeof onCountChange === "function") {
      onCountChange(stats.pending);
    }
  }, [stats.pending, onCountChange]);

  // --------- Filtered Data (by status tabs and search query) ------------------------------------------------------------------
  const filteredData = useMemo(() => {
    return modeFilteredData.filter((patient) => {
      // 1. Active Tab Filter: "All" displays Pending and Processing prescriptions; "Billed" displays billed alone
      if (!matchesStatusFilter(patient, activeFilter)) return false;

      // 2. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const pName   = (patient.patient_details?.patient_name || patient.patient_name || "").toLowerCase();
        const uhid    = String(patient.uhid || "").toLowerCase();
        const ipNo    = String(patient.inpatient_number || patient.ip_number || "").toLowerCase();
        const ward    = String(patient.ward_name || patient.room_no || "").toLowerCase();
        const doc     = String(patient.doctor_name || "").toLowerCase();
        const reqBy   = String(patient.created_by_name || patient.prepared_by || patient.created_by || patient.patient_details?.created_by_name || "").toLowerCase();
        const mobile  = String(patient.patient_details?.mobile || patient.mobile || "").toLowerCase();
        const company = String(patient.insurance_company || "").toLowerCase();
        const reqNo   = String(getRequestNo(patient)).toLowerCase();

        return (
          pName.includes(q) ||
          uhid.includes(q) ||
          ipNo.includes(q) ||
          ward.includes(q) ||
          doc.includes(q) ||
          reqBy.includes(q) ||
          mobile.includes(q) ||
          company.includes(q) ||
          reqNo.includes(q)
        );
      }

      return true;
    });
  }, [modeFilteredData, activeFilter, searchQuery]);

  // --------- Pagination (10 per page) ----------------------------------------------------------------------------------------------------------------------
  const totalPages = Math.max(1, Math.ceil(filteredData.length / itemsPerPage));
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage, itemsPerPage]);

  // Date range presets helper
  const handleSetDatePreset = (preset) => {
    if (preset === "today") {
      setFromDate(todayStr);
      setToDate(todayStr);
    } else if (preset === "yesterday") {
      setFromDate(yesterdayStr);
      setToDate(yesterdayStr);
    } else if (preset === "last7") {
      setFromDate(last7Str);
      setToDate(todayStr);
    } else if (preset === "all") {
      setFromDate("");
      setToDate("");
    }
  };

  const handleToggleMedicines = (key) => {
    setExpandedKey(prev => (prev === key ? null : key));
  };

  const openPrintModalSafe = useCallback((patient) => {
    if (!patient) return;
    const isEstChart = String(patient?.billing_status || "").toLowerCase() === "estimate" || Boolean(patient?.estimate_no);
    const rawItems = Array.isArray(patient?.medicine_items) ? patient.medicine_items : [];
    const printableItems = rawItems.filter((it) => {
      if (!it || it.deleted_is || it.is_deleted) return false;
      if (!isEstChart) {
        const bq = (it.billed_qty !== undefined && it.billed_qty !== null) ? Number(it.billed_qty) : null;
        const dq = (it.dispatched_qty !== undefined && it.dispatched_qty !== null) ? Number(it.dispatched_qty) : null;
        if (Boolean(it.is_out_of_stock || it.save_later || it.is_save_later) && (bq === null || bq <= 0) && (dq === null || dq <= 0)) return false;
        const effQ = bq !== null ? bq : dq;
        if (effQ !== null && effQ <= 0) return false;
      }
      return Number(it.qty ?? it.quantity ?? 0) > 0 || Number(it.billed_qty ?? 0) > 0 || Number(it.dispatched_qty ?? 0) > 0;
    });
    if (printableItems.length === 0) {
      alert("No items to print.");
      return;
    }
    setPrintPatient(patient);
  }, []);

  // --------- Convert to Bill action — allocates FEFO batches then opens Billing page ----
  const handleConvertToBillSafe = useCallback(async (patient, e) => {
    if (e) e.stopPropagation();
    if (typeof onConvertToBill !== "function") return;

    const items = Array.isArray(patient?.medicine_items) ? patient.medicine_items : [];
    if (items.length === 0) {
      alert(`No medicine items found for ${patient?.patient_details?.patient_name || patient?.uhid || "this patient"}.`);
      return;
    }

    const billId = patient.Bill_id ?? patient.bill_id ?? patient.ward_request_id ?? null;

    try {
      // ── Call convert_ward_to_bill API — allocates FEFO batches without generating bill ──
      const res = await apiRequest(`${HmsBaseUrl}convert_ward_to_bill/`, "POST", {
        ward_request_id: patient.ward_request_id ?? billId,
        Bill_id: billId,
        ...(patient?.transfer_id ? { transfer_id: patient.transfer_id } : {}),
      });

      const body = res?.data ?? {};
      if (!res.success || body.success === false) {
        // pending = true means stock unavailable — keep record pending, do NOT open billing screen
        if (body.pending || res?.pending) {
          const issuesList = body.issues || res?.issues || [];
          setStockNoticeModal({
            isAllOutOfStock: true,
            issues: issuesList,
            onConfirm: () => setStockNoticeModal(null),
          });
          return;
        }
        const errTxt = res.error || body.error || "Failed to convert to bill";
        console.error("convert_ward_to_bill API error:", errTxt);
        showChartToast("error", errTxt);
        toast.error(errTxt, { autoClose: 4500 });
        return;
      }

      // Build normalized available items BEFORE deciding whether to show notice modal
      const serverMeds = Array.isArray(body.medicine_particulars)
        ? body.medicine_particulars
        : items;

      const normalizedItems = serverMeds
        .filter(it => !it?.is_deleted && !it?.deleted_is)
        .map(it => {
          const up = getUnitPrice(it);
          const resName =
            (it.item_name && !String(it.item_name).startsWith("Item #") ? it.item_name : null) ||
            (it.medicine_name && !String(it.medicine_name).startsWith("Item #") ? it.medicine_name : null) ||
            (it.name && !String(it.name).startsWith("Item #") ? it.name : null) ||
            it.item_name || it.medicine_name || it.name || "";
          const origQ = Number(it.requested_qty ?? it.qty ?? it.quantity ?? 0);
          const dispQ = Number(it.dispatched_qty ?? 0);
          const lineQty = Number(it.pending_qty ?? it.qty ?? it.quantity ?? 0);
          const unitC = Number(it.unit_cgst_amt ?? it.unit_cgst ?? it.CGST_Amt ?? it.cgst_amount ?? 0);
          const unitS = Number(it.unit_sgst_amt ?? it.unit_sgst ?? it.SGST_Amt ?? it.sgst_amount ?? 0);
          return {
            ...it,
            item_name:     resName,
            medicine_name: resName,
            mrp:           up > 0 ? up : (Number(it.mrp) || 0),
            qty:           lineQty,
            requested_qty: origQ > 0 ? origQ : lineQty,
            dispatched_qty: dispQ,
            pending_qty:   lineQty,
            unit_cgst_amt: unitC,
            unit_sgst_amt: unitS,
            CGST_Amt:      parseFloat((unitC * lineQty).toFixed(2)),
            SGST_Amt:      parseFloat((unitS * lineQty).toFixed(2)),
          };
        })
        .filter(it => Number(it.qty || 0) > 0);

      if (normalizedItems.length === 0) {
        const infoTxt = "All items in this prescription have already been fully dispatched and billed.";
        showChartToast("info", infoTxt);
        toast.info(infoTxt, { autoClose: 4000 });
        return;
      }

      const proceedToBillingPage = () => {
        try {
          localStorage.setItem("hms_last_billing_update", Date.now().toString());
          if (typeof BroadcastChannel !== "undefined") {
            new BroadcastChannel("hms_billing_channel").postMessage({
              type:          "BILL_PROCESSING",
              billId,
              isWardRequest: true,
            });
          }
        } catch (err) {}

        setMedicineData(prev =>
          prev.map(p =>
            (p.Bill_id ?? p.bill_id) === billId
              ? { ...p, billing_status: "Processing" }
              : p
          )
        );
        onConvertToBill({
          ...patient,
          medicine_items: normalizedItems,
          ...(body.transfer_id || patient?.transfer_id
            ? { transfer_id: body.transfer_id || patient.transfer_id }
            : {}),
        });
      };

      // If some items are out of stock or partially stocked, show message box with OK button first
      if (body.partial_stock && Array.isArray(body.issues) && body.issues.length > 0) {
        setStockNoticeModal({
          isAllOutOfStock: false,
          issues: body.issues,
          onConfirm: () => {
            setStockNoticeModal(null);
            proceedToBillingPage();
          },
        });
        return;
      }

      proceedToBillingPage();

    } catch (err) {
      console.error("convert_ward_to_bill API failed:", err);
      toast.error("Network error. Please try again.", { autoClose: 4000 });
    }
  }, [onConvertToBill, HmsBaseUrl]);

  // --------- Substitute Medicine Modal Handlers ------------------------------------------------------------------------------------------------------------
  const openSubstituteModal = (patient, item, e) => {
    if (e) e.stopPropagation();
    const origReqQty = Number(item.requested_qty ?? item.qty ?? item.quantity ?? 0);
    const origDispQty = Number(item.dispatched_qty ?? 0);
    const origSubQty = Number(item.substituted_qty ?? 0);
    const origDelQty = Number(item.deleted_qty ?? 0);
    const origTransQty = Number(item.transferred_qty ?? 0);
    const maxPending = item.pending_qty != null
      ? Number(item.pending_qty)
      : Math.max(0, origReqQty - origDispQty - origSubQty - origDelQty - origTransQty);
    setSubstituteModal({
      billId:           patient.Bill_id ?? patient.bill_id,
      originalItemId:   item.item_id,
      originalItemName: item.item_name || item.medicine_name || "",
      originalItem:     item,
      maxPending,
    });
    setSubstSearch("");
    setSubstSelected(null);
    setSubstItems([]);
    setSubstDropOpen(false);
    setSubstShowNilStock(false);
    setSubstShowExpired(false);
    setMedicines([]);
  };

  const handleSubstituteConfirm = async () => {
    const selectedList = substItems.length > 0 ? substItems : (substSelected ? [{ ...substSelected, qty: substituteModal?.maxPending || 1 }] : []);
    if (selectedList.length === 0 || !substituteModal) return;

    const { billId, originalItemId, originalItem, maxPending } = substituteModal;
    if (!originalItem) {
      setSubstituteModal(null);
      return;
    }

    const origReqQty = Number(originalItem.requested_qty ?? originalItem.qty ?? originalItem.quantity ?? 0);
    const allowedMax = Number.isFinite(Number(maxPending)) && Number(maxPending) > 0 ? Number(maxPending) : (origReqQty || 1);

    let totalSubQty = 0;
    for (const sub of selectedList) {
      const q = Number(sub.qty);
      if (!Number.isFinite(q) || q <= 0) {
        toast.error(`Enter a valid substitute quantity for ${sub.name}.`, { autoClose: 3500 });
        return;
      }
      if (sub.available_stock != null && q > Number(sub.available_stock)) {
        toast.error(
          `Quantity (${q}) for ${sub.name} (Batch: ${sub.batch_number || "N/A"}) exceeds batch available stock (${sub.available_stock}).`,
          { autoClose: 4000 }
        );
        return;
      }
      totalSubQty += q;
    }
    if (totalSubQty > allowedMax) {
      toast.error(`Total substitute quantity (${totalSubQty}) exceeds pending quantity (${allowedMax}).`, { autoClose: 4000 });
      return;
    }

    const substitutePayloads = selectedList.map((sub) => {
      const q = Number(sub.qty);
      return {
        item_id:         sub.item_id,
        item_name:       sub.name,
        medicine_name:   sub.name,
        batch_id:        sub.batch_id ?? sub.stock_id ?? null,
        batch_number:    sub.batch_number || "",
        expiry_date:     sub.expiry_date || "",
        mrp:             sub.mrp ?? 0,
        substitute_for:  originalItemId,
        qty:             q,
        requested_qty:   q,
        pending_qty:     q,
        dispatched_qty:  0,
        noOfDays:        originalItem.noOfDays  || "",
        dosage:          originalItem.dosage    || "",
        dose:            originalItem.dose      || "",
        doseUnit:        originalItem.doseUnit  || "",
        route:           originalItem.route     || "",
        remark:          originalItem.remark    || "",
        is_substitute:   true,
        available_stock: Number(sub.overall_available_stock ?? sub.available_stock ?? 0),
        overall_available_stock: Number(sub.overall_available_stock ?? sub.available_stock ?? 0),
      };
    });

    try {
      let res = await apiRequest(`${HmsBaseUrl}update_ward_request_dispatch/`, "POST", {
        ward_request_id: billId,
        items: substitutePayloads.map((p) => ({
          item_id:        p.item_id,
          batch_id:       p.batch_id,
          batch_number:   p.batch_number,
          substitute_for: originalItemId,
          requested_qty:  p.requested_qty,
        })),
      });
      if (!res.success && res.status === 404) {
        res = await apiRequest(`${HmsBaseUrl}substitute_medicine/`, "POST", {
          Bill_id:         billId,
          item_id:         originalItemId,
          batch_number:    originalItem.batch_number || "",
          substitute_item: substitutePayloads[0],
        });
      }
      if (!res.success || res.data?.success === false) {
        const errMsg = res.data?.error || res.error || res.data?.message || "Failed to save substitute mapping";
        showChartToast("error", errMsg);
        toast.error(errMsg, { autoClose: 3000, pauseOnFocusLoss: false, pauseOnHover: false });
        return;
      }

      const applyLocalSubstitute = (itemsList) => {
        const list = Array.isArray(itemsList) ? [...itemsList] : [];
        const updated = list.map((item) => {
          if (String(item.item_id) === String(originalItemId) && !item.substitute_for) {
            const nextPending = Math.max(0, allowedMax - totalSubQty);
            return {
              ...item,
              substituted_qty: Number(item.substituted_qty ?? 0) + totalSubQty,
              pending_qty: nextPending,
              dispatch_status: nextPending <= 0 ? "substituted" : "partial",
            };
          }
          return item;
        });
        for (const subP of substitutePayloads) {
          const alreadyIdx = updated.findIndex(
            (it) =>
              String(it.item_id) === String(subP.item_id) &&
              String(it.substitute_for || "") === String(originalItemId)
          );
          if (alreadyIdx === -1) {
            updated.push(subP);
          }
        }
        return updated;
      };

      setModalItemStockMap((prev) => {
        const next = { ...prev };
        for (const sub of selectedList) {
          if (sub?.item_id != null) {
            const st = sub.overall_available_stock ?? sub.available_stock;
            if (st != null) next[String(sub.item_id)] = Number(st);
          }
        }
        return next;
      });
      setMedicineData((prev) =>
        prev.map((patient) =>
          (patient.Bill_id ?? patient.bill_id) === billId
            ? {
                ...patient,
                medicine_items: applyLocalSubstitute(patient.medicine_items),
                ...(Array.isArray(patient.medicine_particulars) ? { medicine_particulars: applyLocalSubstitute(patient.medicine_particulars) } : {}),
                ...(Array.isArray(patient.items) ? { items: applyLocalSubstitute(patient.items) } : {}),
              }
            : patient
        )
      );
      setSelectedPatientModal((prev) =>
        prev && (prev.Bill_id ?? prev.bill_id) === billId
          ? {
              ...prev,
              medicine_items: applyLocalSubstitute(prev.medicine_items),
              ...(Array.isArray(prev.medicine_particulars) ? { medicine_particulars: applyLocalSubstitute(prev.medicine_particulars) } : {}),
              ...(Array.isArray(prev.items) ? { items: applyLocalSubstitute(prev.items) } : {}),
            }
          : prev
      );
      const subSuccessMsg =
        res.data?.message ||
        (selectedList.length > 1
          ? `Substituted with ${selectedList.length} items`
          : `Substituted with ${selectedList[0].name}`);
      showChartToast("success", subSuccessMsg);
      toast.success(subSuccessMsg, { autoClose: 3000, pauseOnFocusLoss: false, pauseOnHover: false });
    } catch (err) {
      console.error("Substitute API failed:", err);
      showChartToast("error", "Failed to substitute medicine");
      toast.error("Failed to substitute medicine", { autoClose: 3000, pauseOnFocusLoss: false, pauseOnHover: false });
    }

    setSubstituteModal(null);
  };

  // --------- 48-Hour Delete Lock & Delete Ward Request Item Handlers ---------
  const getDeleteLockState = (rawDate) => {
    if (!rawDate) return { locked: true, remainingHours: 48 };
    const dt = new Date(ensureUtcIso(rawDate));
    if (isNaN(dt.getTime())) return { locked: true, remainingHours: 48 };
    const elapsedHrs = (Date.now() - dt.getTime()) / (1000 * 60 * 60);
    if (elapsedHrs < 48) {
      return { locked: true, remainingHours: Math.max(0.1, Number((48 - elapsedHrs).toFixed(1))) };
    }
    return { locked: false, remainingHours: 0 };
  };

  const openDeleteItemModal = (patient, item, pendingQty, e) => {
    if (e) e.stopPropagation();
    const lock = getDeleteLockState(item.ward_request_date || patient.ward_request_date || patient.created_date);
    if (lock.locked) {
      const lockMsg = `Delete is locked for 48 hours (${lock.remainingHours}h remaining). Please use Substitute instead.`;
      showChartToast("error", lockMsg);
      toast.warning(lockMsg, { autoClose: 3500 });
      return;
    }
    setDeleteReason("");
    setDeleteError("");
    setDeleteItemModal({
      wardRequestId: patient.ward_request_id ?? patient.Bill_id ?? patient.bill_id,
      requestNo: patient.request_no || patient.requestNo || "",
      transferId: patient.is_transferred ? (patient.transfer_id || null) : null,
      item,
      itemName: item.item_name || item.medicine_name || `Item #${item.item_id}`,
      deletedQty: pendingQty,
    });
  };

  const handleDeleteItemConfirm = async () => {
    if (!deleteItemModal) return;
    const reason = deleteReason.trim();
    if (!reason) {
      setDeleteError("Please enter a reason for deleting this item.");
      toast.warning("Please enter a reason for deleting this item.", { autoClose: 2500 });
      return;
    }
    setDeleteError("");
    setDeleteSubmitting(true);
    try {
      const payload = {
        ward_request_id: deleteItemModal.wardRequestId,
        deleted_remarks: reason,
        ...(deleteItemModal.transferId ? { transfer_id: deleteItemModal.transferId } : {}),
        items: [
          {
            item_id: deleteItemModal.item.item_id,
            deleted_qty: deleteItemModal.deletedQty,
          },
        ],
      };
      const res = await apiRequest(`${HmsBaseUrl}delete_ward_request_item/`, "POST", payload);
      if (!res.success || res.data?.success === false) {
        const errMsg = res.data?.error || res.error || res.data?.message || "Failed to delete ward request item";
        setDeleteError(errMsg);
        showChartToast("error", errMsg);
        toast.error(errMsg, { autoClose: 4000 });
        setDeleteSubmitting(false);
        return;
      }

      const applyLocalDelete = (itemsList) =>
        (Array.isArray(itemsList) ? itemsList : []).map((it) => {
          if (
            String(it.item_id) === String(deleteItemModal.item.item_id) &&
            String(it.substitute_for || "") === String(deleteItemModal.item.substitute_for || "")
          ) {
            return {
              ...it,
              deleted_qty: Number(it.deleted_qty ?? 0) + Number(deleteItemModal.deletedQty ?? 0),
              deleted_remarks: reason,
              pending_qty: 0,
              dispatch_status: "deleted",
            };
          }
          return it;
        });

      const newWrStatus = res.data?.data?.ward_request_status;
      setMedicineData((prev) =>
        prev.map((p) => {
          const pId = p.ward_request_id ?? p.Bill_id ?? p.bill_id;
          if (String(pId) !== String(deleteItemModal.wardRequestId)) return p;
          return {
            ...p,
            ...(newWrStatus ? { billing_status: newWrStatus, ward_request_status: newWrStatus } : {}),
            medicine_items: applyLocalDelete(p.medicine_items),
          };
        })
      );
      if (String(newWrStatus || "").toLowerCase() === "cancelled") {
        setSelectedPatientModal(null);
      } else {
        setSelectedPatientModal((prev) => {
          if (!prev) return prev;
          const pId = prev.ward_request_id ?? prev.Bill_id ?? prev.bill_id;
          if (String(pId) !== String(deleteItemModal.wardRequestId)) return prev;
          return {
            ...prev,
            ...(newWrStatus ? { billing_status: newWrStatus, ward_request_status: newWrStatus } : {}),
            medicine_items: applyLocalDelete(prev.medicine_items),
          };
        });
      }
      const successMsg = res.data?.message || `Deleted ${deleteItemModal.itemName}`;
      showChartToast("success", successMsg);
      toast.success(successMsg, { autoClose: 3000 });
      setDeleteItemModal(null);
      setDeleteReason("");
      fetchMedicineChart(true);
    } catch (err) {
      console.error("delete_ward_request_item failed:", err);
      showChartToast("error", "Failed to delete item");
      toast.error("Failed to delete item", { autoClose: 3500 });
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const substMatchedAll = useMemo(() => {
    const q = substSearch.trim().toLowerCase();
    if (q.length < 2) {
      if (!substShowNilStock && !substShowExpired) return [];
      return [...medicines].sort((a, b) => {
        const aStock = Number(a.available_stock || 0);
        const bStock = Number(b.available_stock || 0);
        if (aStock > 0 && bStock <= 0) return -1;
        if (aStock <= 0 && bStock > 0) return 1;
        return 0;
      });
    }
    const startsWith = [];
    const others = [];
    for (const med of medicines) {
      const name = (med.name || "").toLowerCase();
      if (name.startsWith(q)) {
        startsWith.push(med);
      } else if (name.includes(` ${q}`) || name.includes(`-${q}`) || name.includes(q)) {
        others.push(med);
      }
    }
    return [...startsWith, ...others].sort((a, b) => {
      const aStock = Number(a.available_stock || 0);
      const bStock = Number(b.available_stock || 0);
      if (aStock > 0 && bStock <= 0) return -1;
      if (aStock <= 0 && bStock > 0) return 1;
      return 0;
    });
  }, [substSearch, medicines, substShowNilStock, substShowExpired]);

  const substExpiredCount = useMemo(
    () => substMatchedAll.filter((m) => Boolean(m.is_expired)).length,
    [substMatchedAll]
  );

  const substNilCount = useMemo(
    () => substMatchedAll.filter((m) => !m.is_expired && Number(m.available_stock || 0) <= 0).length,
    [substMatchedAll]
  );

  const substSuggestions = useMemo(() => {
    if (substShowExpired) {
      return substMatchedAll.filter((m) => Boolean(m.is_expired));
    }
    return substShowNilStock
      ? substMatchedAll.filter((m) => !m.is_expired && Number(m.available_stock || 0) <= 0)
      : substMatchedAll.filter((m) => !m.is_expired && Number(m.available_stock || 0) > 0);
  }, [substMatchedAll, substShowNilStock, substShowExpired]);

  return (
    <>
      <GlobalStyle />
      <PageContainer>
        {/* ------ Top Header (matching Screenshot 2) ------ */}
        <HeaderContainer>
          <HeaderLeft>
            <HeaderTitleGroup>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <HeaderTitle style={{ fontSize: "1.35rem" }}>Medicine Chart</HeaderTitle>
                <HeaderBadge style={{ background: "#dcfce7", color: "#0f766e", border: "1px solid #bbf7d0", textTransform: "none", fontSize: "0.74rem", padding: "3px 10px", borderRadius: 9999 }}>
                  Ward prescriptions
                </HeaderBadge>
              </div>
              <HeaderSubtitle style={{ marginTop: 3, fontSize: "0.82rem", color: "#64748b" }}>
                Review ward requests, check IP advance and convert to bill.
              </HeaderSubtitle>
            </HeaderTitleGroup>
          </HeaderLeft>

          <ControlsRight>
            <DatePresetGroup>
              <DatePresetBtn
                type="button"
                $active={fromDate === todayStr && toDate === todayStr}
                onClick={() => handleSetDatePreset("today")}
                title="Show only today's ward requests"
              >
                Today
              </DatePresetBtn>
              <DatePresetBtn
                type="button"
                $active={fromDate === yesterdayStr && toDate === yesterdayStr}
                onClick={() => handleSetDatePreset("yesterday")}
                title="Show yesterday's ward requests"
              >
                Yesterday
              </DatePresetBtn>
              <DatePresetBtn
                type="button"
                $active={fromDate === last7Str && toDate === todayStr}
                onClick={() => handleSetDatePreset("last7")}
                title="Show last 7 days ward requests"
              >
                Last 7 days
              </DatePresetBtn>
              <DatePresetBtn
                type="button"
                $active={!fromDate && !toDate}
                onClick={() => handleSetDatePreset("all")}
                title="Show all requests across all dates"
              >
                All dates
              </DatePresetBtn>
            </DatePresetGroup>

            <DateRangePill>
              <Calendar size={15} color={T.slateMuted} />
              <DateInput
                type="date"
                value={fromDate}
                onChange={e => setFromDate(e.target.value)}
                placeholder="From"
                title="From Ward Request Date"
              />
              <DateSep>to</DateSep>
              <DateInput
                type="date"
                value={toDate}
                onChange={e => setToDate(e.target.value)}
                placeholder="To"
                title="To Ward Request Date"
              />
              <Calendar size={15} color={T.slateMuted} />
              {(fromDate || toDate) && (
                <button
                  type="button"
                  onClick={() => { setFromDate(""); setToDate(""); }}
                  title="Clear date filter (show all dates)"
                  style={{ background: "none", border: "none", color: T.slateMuted, cursor: "pointer", padding: "0 2px", display: "flex", alignItems: "center" }}
                >
                  <X size={14} />
                </button>
              )}
            </DateRangePill>

            <RefreshButton onClick={fetchMedicineChart} disabled={loading}>
              {loading ? <SpinIcon size={15} /> : <RefreshCw size={15} />}
              Refresh
            </RefreshButton>
          </ControlsRight>
        </HeaderContainer>

        {/* ------ Search & Segment Filter Bar (matching Screenshot 2) ------ */}
        <FilterBarCard>
          <SearchInputWrap>
            <Search size={16} color="#94a3b8" />
            <CleanSearchInput
              type="text"
              placeholder="Search patient, UHID, IP number, room or doctor"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", display: "flex", alignItems: "center", padding: "0 4px" }}
              >
                <X size={14} />
              </button>
            )}
          </SearchInputWrap>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {/* Billing Mode Filter (OT REQUEST / WARD REQUEST / ALL) placed directly before All */}
            <ModeFilterButtonGroup>
              <ModeFilterBtn
                type="button"
                $active={billingModeFilter === "ALL"}
                onClick={() => { setBillingModeFilter("ALL"); setCurrentPage(1); }}
                title="Show all requests (both OT & Ward)"
              >
                All Modes
              </ModeFilterBtn>
              <ModeFilterBtn
                type="button"
                $active={billingModeFilter === "OT REQUEST"}
                onClick={() => { setBillingModeFilter("OT REQUEST"); setCurrentPage(1); }}
                title="Filter by OT Request"
              >
                🏥 OT Request <span className="mode-badge">{modeCounts.ot}</span>
              </ModeFilterBtn>
              <ModeFilterBtn
                type="button"
                $active={billingModeFilter === "CATH REQUEST"}
                onClick={() => { setBillingModeFilter("CATH REQUEST"); setCurrentPage(1); }}
                title="Filter by CATH Request"
              >
                🫀 CATH Request <span className="mode-badge">{modeCounts.cath}</span>
              </ModeFilterBtn>
              <ModeFilterBtn
                type="button"
                $active={billingModeFilter === "WARD REQUEST"}
                onClick={() => { setBillingModeFilter("WARD REQUEST"); setCurrentPage(1); }}
                title="Filter by Ward Request"
              >
                🏥 Ward Request <span className="mode-badge">{modeCounts.ward}</span>
              </ModeFilterBtn>
            </ModeFilterButtonGroup>

            <SegmentPillsWrap>
              {[
                { id: "All", label: "All", count: stats.total },
                { id: "Pending", label: "Pending", count: stats.pending },
                { id: "Processing", label: "Processing", count: stats.processing },
                { id: "Billed", label: "Billed", count: stats.billed },
              ].map(tab => (
                <SegmentPillBtn
                  key={tab.id}
                  type="button"
                  $active={activeFilter === tab.id}
                  onClick={() => setActiveFilter(tab.id)}
                >
                  <span>{tab.label}</span>
                  <span className="badge">{tab.count}</span>
                </SegmentPillBtn>
              ))}
            </SegmentPillsWrap>
          </div>
        </FilterBarCard>

        {/* ------ Prescription Meta Row ------ */}
        <PrescriptionMetaRow>
          <span>
            Showing <strong>{filteredData.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}–{Math.min(currentPage * itemsPerPage, filteredData.length)}</strong> of {filteredData.length} prescriptions
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ color: "#64748b", fontSize: "0.72rem" }}>
              Click any patient row to view & dispense medicines
            </span>
            <ViewToggleGroup>
              <ViewToggleBtn
                type="button"
                $active={viewMode === "table"}
                onClick={() => setViewMode("table")}
                title="Table View (with headings)"
              >
                <Table size={13} /> Table View
              </ViewToggleBtn>
              <ViewToggleBtn
                type="button"
                $active={viewMode === "cards"}
                onClick={() => setViewMode("cards")}
                title="Card View"
              >
                <LayoutGrid size={13} /> Cards View
              </ViewToggleBtn>
            </ViewToggleGroup>
          </div>
        </PrescriptionMetaRow>

        {/* ------ Error Banner ------ */}
        {error && (
          <div style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: 12, padding: "12px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10, fontSize: "0.85rem" }}>
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

                {/* ------ Prescription List: Table Pattern or Cards View ------ */}
        {viewMode === "table" ? (
          <TableCardWrapper>
            {loading ? (
              <div style={{ padding: "48px 20px", textAlign: "center", color: "#0f766e" }}>
                <SpinIcon size={24} />
                <div style={{ marginTop: 8, fontWeight: 600, fontSize: "0.85rem" }}>Loading medicine charts...</div>
              </div>
            ) : filteredData.length === 0 ? (
              <div style={{ padding: "48px 20px", textAlign: "center", color: "#64748b" }}>
                <Pill size={36} color="#94a3b8" style={{ margin: "0 auto 8px" }} />
                <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "#0f172a" }}>No prescriptions found</div>
                <div style={{ fontSize: "0.78rem", color: "#94a3b8", marginTop: 4 }}>
                  {medicineData.length > 0 ? "Try adjusting your search or filters" : "No ward prescriptions awaiting dispense"}
                </div>
              </div>
            ) : (
              <TableScrollContainer>
                <StyledPrescriptionTable>
                  <thead>
                    <tr>
                      <th>UHID</th>
                      <th>IP Number</th>
                      <th>Patient Name</th>
                      <th>Customer Type</th>
                      <th>Ward & Room Number</th>
                      <th>Request Date & Time</th>
                      <th style={{ textAlign: "center" }}>Status</th>
                      <th style={{ textAlign: "center" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.map(patient => {
                      const billKey = getBillKey(patient);
                      const pName = patient.patient_details?.patient_name || patient.patient_name || "—";
                      const uhid = patient.uhid || "—";
                      const ipNo = patient.inpatient_number || patient.ip_number || "—";
                      const ward = patient.ward_name || patient.room_no || "—";
                      const roomNo = patient.room_no || "";
                      const wardName = patient.ward_name && patient.ward_name !== "-" && patient.ward_name !== "—" ? patient.ward_name : "";
                      const rawBillingMode = String(patient.billing_mode || patient.billingMode || "").trim();
                      const isCathRequest = rawBillingMode.toUpperCase().includes("CATH") || String(patient.request_no || "").toUpperCase().startsWith("CATH");
                      const isOtRequest = !isCathRequest && (rawBillingMode.toUpperCase().includes("OT") || String(patient.request_no || "").toUpperCase().startsWith("OT") || String(ward || "").toUpperCase().includes("OT"));
                      const isWardRequest = !isOtRequest && !isCathRequest;
                      const dateFormatted = formatDateTime(patient.ward_request_date || patient.created_date || patient.bill_date);
                      const reqNo = getRequestNo(patient);
                      const isInsurance = Boolean(
                        patient.is_insurance ||
                        String(patient.customer_type || "").toLowerCase() === "insurance" ||
                        patient.insurance_company
                      );
                      const insCompany = patient.insurance_company || patient.patient_details?.insurance_company || "";
                      const custType = isInsurance
                        ? (insCompany ? `Insurance (${insCompany})` : "Insurance")
                        : (patient.customer_type || "General");
                      const roomCat = patient.room_category || patient.patient_details?.room_category || patient.room_details?.room_category || "";
                      const block = patient.block || patient.patient_details?.block || patient.room_details?.block || "";
                      const nursingStation = patient.nursing_station || patient.patient_details?.nursing_station || patient.room_details?.nursing_station || "";
                      const requestedBy = patient.created_by_name || patient.prepared_by || patient.patient_details?.created_by_name || patient.patient_details?.prepared_by || patient.created_by || "";

                      return (
                        <tr
                          key={billKey}
                          onClick={() => setSelectedPatientModal(patient)}
                          title="Click to view & dispense medicines"
                        >
                          {/* 1. UHID */}
                          <td>
                            <UhidTableBadge>{uhid}</UhidTableBadge>
                          </td>

                          {/* 2. IP Number */}
                          <td>
                            {ipNo && ipNo !== "—" ? (
                              <IpTableBadge>{ipNo}</IpTableBadge>
                            ) : (
                              <span style={{ color: "#94a3b8", fontSize: "0.72rem" }}>—</span>
                            )}
                          </td>

                          {/* 3. Patient Name */}
                          <td>
                            <strong style={{ color: "#0f172a", fontSize: "0.80rem", display: "block", whiteSpace: "nowrap" }}>
                              {pName}
                            </strong>
                            {(patient.patient_details?.age || patient.patient_details?.gender) && (
                              <span style={{ fontSize: "0.68rem", color: "#64748b", display: "block", marginTop: 2 }}>
                                {[
                                  patient.patient_details?.age && `${patient.patient_details.age} yrs`,
                                  patient.patient_details?.gender,
                                ]
                                  .filter(Boolean)
                                  .join(" / ")}
                              </span>
                            )}
                          </td>

                          {/* 4. Customer Type */}
                          <td>
                            {isInsurance ? (
                              <InsuranceTableBadge title={insCompany ? `Insurance: ${insCompany}` : (patient.customer_type || "Insurance")}>
                                {patient.customer_type || "Insurance"}
                              </InsuranceTableBadge>
                            ) : (
                              <GeneralTableBadge>{patient.customer_type || "General"}</GeneralTableBadge>
                            )}
                          </td>

                          {/* 5. Ward & Room Number */}
                          <td>
                            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                              {/* Billing Mode Badge */}
                              <div>
                                {isCathRequest ? (
                                  <span style={{
                                    background: "#fce7f3",
                                    color: "#9d174d",
                                    border: "1px solid #fbcfe8",
                                    padding: "2px 8px",
                                    borderRadius: 4,
                                    fontWeight: 800,
                                    fontSize: "0.72rem",
                                    display: "inline-block",
                                    width: "fit-content"
                                  }}>
                                    🏥 CATH Request
                                  </span>
                                ) : isOtRequest ? (
                                  <span style={{
                                    background: "#fef3c7",
                                    color: "#92400e",
                                    border: "1px solid #fde68a",
                                    padding: "2px 8px",
                                    borderRadius: 4,
                                    fontWeight: 800,
                                    fontSize: "0.72rem",
                                    display: "inline-block",
                                    width: "fit-content"
                                  }}>
                                    🏥 OT Request
                                  </span>
                                ) : (
                                  <span style={{
                                    background: "#e0f2fe",
                                    color: "#0369a1",
                                    border: "1px solid #bae6fd",
                                    padding: "2px 8px",
                                    borderRadius: 4,
                                    fontWeight: 800,
                                    fontSize: "0.72rem",
                                    display: "inline-block",
                                    width: "fit-content"
                                  }}>
                                    🏥 Ward Request
                                  </span>
                                )}
                              </div>

                              {/* Room Number / Theater */}
                              <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "0.76rem" }}>
                                {isOtRequest ? (
                                  getCleanOtWard(ward) || "OT Room"
                                ) : (
                                  cleanRoomDisplay(roomNo || ward)
                                )}
                              </div>

                              {/* Ward Name (if distinct from Room Number and OT Request) */}
                              {wardName && !wardName.toLowerCase().includes("ot request") && wardName !== roomNo && wardName !== ward && (
                                <div style={{ fontSize: "0.68rem", color: "#475569", fontWeight: 600 }}>
                                  {wardName}
                                </div>
                              )}

                              {(roomCat || block || nursingStation) && !isOtRequest && (
                                <div style={{ fontSize: "0.65rem", color: "#0f766e", marginTop: 1, display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center", lineHeight: 1.2 }}>
                                  {roomCat && (
                                    <span style={{ background: "#ccfbf1", color: "#0f766e", padding: "1px 4px", borderRadius: 3, fontWeight: 700, fontSize: "0.62rem", textTransform: "uppercase" }}>
                                      {roomCat}
                                    </span>
                                  )}
                                  {block && (
                                    <span style={{ color: "#475569", fontWeight: 600 }}>{block}</span>
                                  )}
                                  {nursingStation && (
                                    <span style={{ color: "#64748b" }}>• {nursingStation}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </td>

                          {/* 6. Request Date & Time */}
                          <td>
                            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "nowrap" }}>
                                <span style={{ fontWeight: 700, fontSize: "0.76rem", color: "#0f172a", whiteSpace: "nowrap" }}>
                                  {formatDateOnly(patient.ward_request_date || patient.bill_date || patient.created_date)}
                                </span>
                                <span style={{ fontSize: "0.72rem", color: "#64748b", whiteSpace: "nowrap" }}>
                                  {formatTimeOnly(patient.ward_request_date || patient.bill_date || patient.created_date)}
                                </span>
                              </div>
                              {reqNo ? (
                                <div>
                                  <span style={{
                                    display: "inline-block",
                                    fontSize: "0.7rem",
                                    fontWeight: 700,
                                    color: "#0f766e",
                                    background: "#f0fdfa",
                                    border: "1px solid #99f6e4",
                                    borderRadius: 4,
                                    padding: "1px 6px",
                                    letterSpacing: "0.2px",
                                    whiteSpace: "nowrap"
                                  }}>
                                    {reqNo}
                                  </span>
                                </div>
                              ) : null}
                            </div>
                          </td>

                          {/* 7. Status */}
                          <td style={{ textAlign: "center" }}>
                            <StatusPill $status={patient.billing_status || "Pending"}>
                              <span className="dot" />
                              {patient.billing_status || "Pending"}
                            </StatusPill>
                          </td>

                          {/* 8. Actions */}
                          <td style={{ textAlign: "center" }}>
                            <div
                              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <CardViewBtn
                                type="button"
                                title="View Items"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedPatientModal(patient);
                                }}
                              >
                                <Eye size={13} />
                                View Items
                              </CardViewBtn>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </StyledPrescriptionTable>
              </TableScrollContainer>
            )}
            {!loading && filteredData.length > 0 && (
              <PaginationBar>
                <PaginationInfo>
                  Showing <strong>{(currentPage - 1) * itemsPerPage + 1}</strong> to{" "}
                  <strong>{Math.min(currentPage * itemsPerPage, filteredData.length)}</strong> of{" "}
                  <strong>{filteredData.length}</strong> prescriptions
                </PaginationInfo>
                <PaginationBtns>
                  <PageBtn
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft size={13} /> Previous
                  </PageBtn>
                  {getPageNums(currentPage, totalPages).map((p, i) =>
                    p === "..." ? (
                      <PageBtn key={`ellipsis-${i}`} type="button" disabled style={{ border: "none", background: "transparent" }}>
                        …
                      </PageBtn>
                    ) : (
                      <PageBtn
                        key={p}
                        type="button"
                        $active={p === currentPage}
                        onClick={() => setCurrentPage(p)}
                      >
                        {p}
                      </PageBtn>
                    )
                  )}
                  <PageBtn
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next <ChevronRight size={13} />
                  </PageBtn>
                </PaginationBtns>
              </PaginationBar>
            )}
          </TableCardWrapper>
        ) : (
          <PrescriptionCardsList>
          {loading ? (
            <div style={{ background: "#ffffff", borderRadius: 12, border: "1px solid #e2e8f0", padding: "48px 20px", textAlign: "center", color: "#0f766e" }}>
              <SpinIcon size={24} />
              <div style={{ marginTop: 8, fontWeight: 600, fontSize: "0.85rem" }}>Loading medicine charts...</div>
            </div>
          ) : filteredData.length === 0 ? (
            <div style={{ background: "#ffffff", borderRadius: 12, border: "1px solid #e2e8f0", padding: "48px 20px", textAlign: "center", color: "#64748b" }}>
              <Pill size={36} color="#94a3b8" style={{ margin: "0 auto 8px" }} />
              <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "#0f172a" }}>No prescriptions found</div>
              <div style={{ fontSize: "0.78rem", color: "#94a3b8", marginTop: 4 }}>
                {medicineData.length > 0 ? "Try adjusting your search or filters" : "No ward prescriptions awaiting dispense"}
              </div>
            </div>
          ) : (
            paginatedData.map(patient => {
              const billKey = getBillKey(patient);
              const { itemsCount, prescriptionTotal, consumableTotal, advance, isGeneralIp } = getPatientFinancials(patient);
              const initials = getPatientInitials(patient);
              const pName = patient.patient_details?.patient_name || patient.patient_name || "—";
              const uhid = patient.uhid || "—";
              const ipNo = patient.inpatient_number || patient.ip_number || "—";
              const ward = patient.ward_name || patient.room_no || "—";
              const roomNo = patient.room_no || "";
              const wardName = patient.ward_name && patient.ward_name !== "-" && patient.ward_name !== "—" ? patient.ward_name : "";
              const rawBillingMode = String(patient.billing_mode || patient.billingMode || "").trim();
              const isCathRequest = rawBillingMode.toUpperCase().includes("CATH") || String(patient.request_no || "").toUpperCase().startsWith("CATH");
              const isOtRequest = !isCathRequest && (rawBillingMode.toUpperCase().includes("OT") || String(patient.request_no || "").toUpperCase().startsWith("OT") || String(ward || "").toUpperCase().includes("OT"));
              const isWardRequest = !isOtRequest && !isCathRequest;
              const dateFormatted = formatDateTime(patient.ward_request_date || patient.created_date);
              const isInsurance = Boolean(
                patient.is_insurance ||
                String(patient.customer_type || "").toLowerCase() === "insurance" ||
                patient.insurance_company
              );
              const insCompany = patient.insurance_company || patient.patient_details?.insurance_company || "";
              const custType = isInsurance
                ? (insCompany ? `Insurance (${insCompany})` : "Insurance")
                : (patient.customer_type || "General");
              const roomCat = patient.room_category || patient.patient_details?.room_category || patient.room_details?.room_category || "";
              const block = patient.block || patient.patient_details?.block || patient.room_details?.block || "";
              const nursingStation = patient.nursing_station || patient.patient_details?.nursing_station || patient.room_details?.nursing_station || "";
              const requestedBy = patient.created_by_name || patient.prepared_by || patient.patient_details?.created_by_name || patient.patient_details?.prepared_by || patient.created_by || "";

              return (
                <PrescriptionCard
                  key={billKey}
                  onClick={() => setSelectedPatientModal(patient)}
                >
                  <div style={{ minWidth: 0 }}>
                    <CardPatientName>{pName}</CardPatientName>
                    <CardPatientSubtext>
                      UHID {uhid} &nbsp; IP {ipNo}
                    </CardPatientSubtext>
                  </div>

                  <div style={{ minWidth: 0 }}>
                    {isCathRequest ? (
                      <CardRoomTitle style={{ color: "#9d174d" }}>
                        🏥 CATH Request {getCleanOtWard(ward) ? `• ${getCleanOtWard(ward)}` : ""}
                      </CardRoomTitle>
                    ) : isOtRequest ? (
                      <CardRoomTitle style={{ color: "#b45309" }}>
                        🏥 OT Request {getCleanOtWard(ward) ? `• ${getCleanOtWard(ward)}` : ""}
                      </CardRoomTitle>
                    ) : (
                      <CardRoomTitle style={{ color: "#0369a1" }}>
                        🏥 Ward Request • {cleanRoomDisplay(roomNo || ward)}
                      </CardRoomTitle>
                    )}
                    {wardName && !wardName.toLowerCase().includes("ot request") && wardName !== roomNo && wardName !== ward && (
                      <div style={{ fontSize: "0.68rem", color: "#475569", fontWeight: 600, marginTop: 1 }}>
                        {wardName}
                      </div>
                    )}
                    {(roomCat || block || nursingStation) && !isOtRequest && (
                      <div style={{ fontSize: "0.68rem", color: "#0f766e", marginTop: 2, display: "flex", gap: 5, flexWrap: "wrap", alignItems: "center", lineHeight: 1.2 }}>
                        {roomCat && (
                          <span style={{ background: "#ccfbf1", color: "#0f766e", padding: "1px 5px", borderRadius: 4, fontWeight: 700, fontSize: "0.65rem", textTransform: "uppercase" }}>
                            {roomCat}
                          </span>
                        )}
                        {block && (
                          <span style={{ color: "#475569", fontWeight: 600 }}>
                            {block}
                          </span>
                        )}
                        {nursingStation && (
                          <span style={{ color: "#64748b" }}>
                            • {nursingStation}
                          </span>
                        )}
                      </div>
                    )}
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginTop: 2 }}>
                      <CardDateSubtext>{dateFormatted}</CardDateSubtext>
                      {getRequestNo(patient) && (
                        <span style={{
                          fontSize: "0.68rem",
                          fontWeight: 700,
                          color: "#0f766e",
                          background: "#f0fdfa",
                          border: "1px solid #99f6e4",
                          borderRadius: 4,
                          padding: "1px 5px",
                          letterSpacing: "0.2px"
                        }}>
                          {getRequestNo(patient)}
                        </span>
                      )}
                    </div>
                    {requestedBy && (
                      <div
                        style={{
                          fontSize: "0.72rem",
                          color: "#475569",
                          marginTop: 3,
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                        title={`Requested by: ${requestedBy}`}
                      >
                        <span style={{ color: "#0f766e", fontWeight: 700, fontSize: "0.68rem" }}>
                          Requested by:
                        </span>
                        <span style={{ fontWeight: 600, color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {requestedBy}
                        </span>
                      </div>
                    )}
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <CardItemsTitle>
                      {itemsCount} {itemsCount === 1 ? "item" : "items"} • ₹{formatCurrency(prescriptionTotal)}
                    </CardItemsTitle>
                    <CardAdvanceSubtext style={{ display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap", marginTop: 2 }}>
                      <span>{custType}{isGeneralIp ? ` • Adv ₹${formatCurrency(advance)}` : ""}</span>
                      {consumableTotal > 0 && (
                        <span style={{
                          background: "#ffedd5",
                          color: "#c2410c",
                          padding: "1px 5px",
                          borderRadius: 3,
                          fontSize: "0.62rem",
                          fontWeight: 700,
                          border: "1px solid #fed7aa"
                        }}>
                          CONSUMABLES ₹{formatCurrency(consumableTotal)}
                        </span>
                      )}
                    </CardAdvanceSubtext>
                  </div>

                  <StatusPill $status={patient.billing_status || "Pending"}>
                    <span className="dot" />
                    {patient.billing_status || "Pending"}
                  </StatusPill>

                  <CardViewBtn
                    type="button"
                    title="View Items"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPatientModal(patient);
                    }}
                  >
                    <Eye size={14} />
                    View Items
                  </CardViewBtn>

                  <div style={{ color: "#94a3b8", display: "flex", alignItems: "center" }}>
                    <ChevronDown size={16} />
                  </div>
                </PrescriptionCard>
              );
            })
          )}
        </PrescriptionCardsList>
        )}
        {viewMode === "cards" && !loading && filteredData.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <PaginationBar style={{ borderRadius: 12, border: "1px solid #e2e8f0" }}>
              <PaginationInfo>
                Showing <strong>{(currentPage - 1) * itemsPerPage + 1}</strong> to{" "}
                <strong>{Math.min(currentPage * itemsPerPage, filteredData.length)}</strong> of{" "}
                <strong>{filteredData.length}</strong> prescriptions
              </PaginationInfo>
              <PaginationBtns>
                <PageBtn
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft size={13} /> Previous
                </PageBtn>
                {getPageNums(currentPage, totalPages).map((p, i) =>
                  p === "..." ? (
                    <PageBtn key={`ellipsis-c-${i}`} type="button" disabled style={{ border: "none", background: "transparent" }}>
                      …
                    </PageBtn>
                  ) : (
                    <PageBtn
                      key={p}
                      type="button"
                      $active={p === currentPage}
                      onClick={() => setCurrentPage(p)}
                    >
                      {p}
                    </PageBtn>
                  )
                )}
                <PageBtn
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next <ChevronRight size={13} />
                </PageBtn>
              </PaginationBtns>
            </PaginationBar>
          </div>
        )}

        {/* ------ Bottom Legend (matching Screenshot 2) ------ */}
        <BottomLegendWrap>
          <LegendEntry>
            <span className="dot" style={{ background: "#6b7280" }} /> Regular
          </LegendEntry>
          <LegendEntry>
            <span className="dot" style={{ background: "#2563eb" }} /> Substitute given
          </LegendEntry>
          <LegendEntry>
            <span className="dot" style={{ background: "#dc2626" }} /> Emergency
          </LegendEntry>
          <LegendEntry>
            <span className="dot" style={{ background: "#16a34a" }} /> Insurance covered
          </LegendEntry>
          <LegendEntry>
            <span className="dot" style={{ background: "#ea580c" }} /> Consumable Item
          </LegendEntry>
        </BottomLegendWrap>
      </PageContainer>

      
      {/* ------ Patient Detail Modal (matching Screenshot 1) ------ */}
      {selectedPatientModal && createPortal(
        <ModalOverlay onClick={() => setSelectedPatientModal(null)}>
          <DetailModalBox onClick={e => e.stopPropagation()}>
            {(() => {
              const patient = selectedPatientModal;
              const { itemsCount, prescriptionTotal, advance, remaining, isGeneralIp } = getPatientFinancials(patient);
              const initials = getPatientInitials(patient);
              const pName = patient.patient_details?.patient_name || patient.patient_name || "—";
              const uhid = patient.uhid || "—";
              const ipNo = patient.inpatient_number || patient.ip_number || "—";
              const ward = patient.ward_name || patient.room_no || "—";
              const roomNo = patient.room_no || "";
              const wardName = patient.ward_name && patient.ward_name !== "-" && patient.ward_name !== "—" ? patient.ward_name : "";
              const rawBillingMode = String(patient.billing_mode || patient.billingMode || "").trim();
              const isCathRequest = rawBillingMode.toUpperCase().includes("CATH") || String(patient.request_no || "").toUpperCase().startsWith("CATH");
              const isOtRequest = !isCathRequest && (rawBillingMode.toUpperCase().includes("OT") || String(patient.request_no || "").toUpperCase().startsWith("OT") || String(ward || "").toUpperCase().includes("OT"));
              const isWardRequest = !isOtRequest && !isCathRequest;
              const dateFormatted = formatDateTime(patient.ward_request_date || patient.created_date);
              const doctorName = patient.doctor_name
                ? (patient.doctor_name.toLowerCase().startsWith("dr") ? patient.doctor_name : `Dr. ${patient.doctor_name}`)
                : "Dr. Murugavel R";
              const contact = patient.patient_details?.mobile || patient.mobile || patient.contact || "—";
              const rawStatus = String(patient.billing_status || "").trim().toLowerCase();
              const isBilled = isFullyDispatchedOrBilled(patient);
              const rawItems = Array.isArray(patient.medicine_items)
                ? patient.medicine_items
                : (Array.isArray(patient.medicine_particulars) ? patient.medicine_particulars : []);
              const activeRawItems = rawItems.filter((it) => !it.deleted_is && !it.is_deleted);
              const subsByOrigId = {};
              const usedSubIndices = new Set();
              activeRawItems.forEach((it, idx) => {
                if (it.substitute_for != null && it.substitute_for !== "") {
                  const key = String(it.substitute_for);
                  if (!subsByOrigId[key]) subsByOrigId[key] = [];
                  subsByOrigId[key].push({ item: it, idx });
                }
              });
              const isItemSubstitutedOut = (it) => {
                const subQ = Number(it.substituted_qty || 0);
                if (subQ <= 0 && String(it.dispatch_status || "").toLowerCase() !== "substituted") return false;
                const reqQ = Number(it.requested_qty ?? it.qty ?? it.quantity ?? 0);
                const dispQ = Number(it.dispatched_qty ?? 0);
                const delQ = Number(it.deleted_qty ?? 0);
                const transQ = Number(it.transferred_qty ?? 0);
                const rem = Math.max(0, reqQ - dispQ - subQ - delQ - transQ);
                return rem <= 0;
              };
              const resolveSubstituted = (it, visited = new Set()) => {
                const idKey = String(it.item_id ?? "");
                if (!idKey || visited.has(idKey) || !isItemSubstitutedOut(it)) return [it];
                const matches = (subsByOrigId[idKey] || []).filter((entry) => !usedSubIndices.has(entry.idx));
                if (matches.length === 0) return [it];
                const nextVisited = new Set(visited);
                nextVisited.add(idKey);
                const out = [];
                matches.forEach((entry) => {
                  usedSubIndices.add(entry.idx);
                  out.push(...resolveSubstituted(entry.item, nextVisited));
                });
                return out;
              };
              const displayRawItems = [];
              activeRawItems.forEach((it, idx) => {
                if (it.substitute_for != null && it.substitute_for !== "") return;
                displayRawItems.push(...resolveSubstituted(it));
              });
              activeRawItems.forEach((it, idx) => {
                if (it.substitute_for != null && it.substitute_for !== "" && !usedSubIndices.has(idx)) {
                  displayRawItems.push(it);
                }
              });
              const pendingItems = displayRawItems.filter((it) => {
                const reqQ = Number(it.qty ?? it.requested_qty ?? it.quantity ?? 0);
                const dispQ = Number(it.dispatched_qty ?? 0);
                const pendQ = Math.max(0, reqQ - dispQ);
                return pendQ > 0;
              });
              const items = isBilled || pendingItems.length === 0
                ? displayRawItems
                : pendingItems;

              let modalPrescriptionTotal = 0;
              let modalConsumableTotal = 0;
              items.forEach((it) => {
                const reqQ = Number(it.qty ?? it.requested_qty ?? it.quantity ?? 0);
                const dispQ = Number(it.dispatched_qty ?? 0);
                const pendQ = Math.max(0, reqQ - dispQ);
                const q = isBilled ? reqQ : (pendQ > 0 ? pendQ : reqQ);
                const unitPrice = getUnitPrice(it);
                const amount = q * unitPrice;
                modalPrescriptionTotal += amount;
                if (isConsumableItem(it)) {
                  modalConsumableTotal += amount;
                }
              });
              const isModalInsurance = Boolean(
                patient.is_insurance ||
                String(patient.customer_type || "").toLowerCase() === "insurance" ||
                patient.insurance_company
              );
              const modalInsCompany = patient.insurance_company || patient.patient_details?.insurance_company || "";
              const modalRoomCat = patient.room_category || patient.patient_details?.room_category || patient.room_details?.room_category || "";
              const modalBlock = patient.block || patient.patient_details?.block || patient.room_details?.block || "";
              const modalNursingStation = patient.nursing_station || patient.patient_details?.nursing_station || patient.room_details?.nursing_station || "";
              const modalRequestedBy = patient.created_by_name || patient.prepared_by || patient.patient_details?.created_by_name || patient.patient_details?.prepared_by || patient.created_by || "";
              const modalCustType = isModalInsurance
                ? (modalInsCompany ? `Insurance (${modalInsCompany})` : "Insurance")
                : (patient.customer_type || "General");

              return (
                <>
                  <DetailModalHeader>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: "1rem", fontWeight: 800, color: "#0f172a" }}>
                          {pName}
                        </span>
                        <StatusPill $status={patient.billing_status || "Pending"}>
                          <span className="dot" />
                          {patient.billing_status || "Pending"}
                        </StatusPill>
                      </div>
                      <div style={{ fontSize: "0.73rem", color: "#64748b", marginTop: 4, display: "flex", gap: 12, flexWrap: "wrap", letterSpacing: "0.01em", alignItems: "center" }}>
                        <span>UHID {uhid}</span>
                        <span>IP {ipNo}</span>
                        {isCathRequest ? (
                          <>
                            <span style={{ background: "#fce7f3", color: "#9d174d", border: "1px solid #fbcfe8", padding: "1px 7px", borderRadius: 4, fontWeight: 800, fontSize: "0.7rem" }}>
                              🏥 CATH Request
                            </span>
                            {getCleanOtWard(ward) && (
                              <span style={{ fontWeight: 700, color: "#0f172a" }}>
                                {getCleanOtWard(ward)}
                              </span>
                            )}
                          </>
                        ) : isOtRequest ? (
                          <>
                            <span style={{ background: "#fef3c7", color: "#b45309", border: "1px solid #fde68a", padding: "1px 7px", borderRadius: 4, fontWeight: 800, fontSize: "0.7rem" }}>
                              🏥 OT Request
                            </span>
                            {getCleanOtWard(ward) && (
                              <span style={{ fontWeight: 700, color: "#0f172a" }}>
                                {getCleanOtWard(ward)}
                              </span>
                            )}
                          </>
                        ) : (
                          <>
                            <span style={{ background: "#e0f2fe", color: "#0369a1", border: "1px solid #bae6fd", padding: "1px 7px", borderRadius: 4, fontWeight: 800, fontSize: "0.7rem" }}>
                              🏥 Ward Request
                            </span>
                            <span style={{ fontWeight: 700, color: "#0f172a" }}>
                              {cleanRoomDisplay(roomNo || ward)}
                            </span>
                          </>
                        )}
                        {wardName && !wardName.toLowerCase().includes("ot request") && wardName !== roomNo && wardName !== ward && (
                          <span style={{ color: "#475569", fontWeight: 600 }}>
                            {wardName}
                          </span>
                        )}
                        {modalRoomCat && (
                          <span style={{ background: "#ccfbf1", color: "#0f766e", padding: "1px 6px", borderRadius: 4, fontWeight: 700, fontSize: "0.68rem", textTransform: "uppercase" }}>
                            {modalRoomCat}
                          </span>
                        )}
                        {modalBlock && (
                          <span style={{ color: "#334155", fontWeight: 600 }}>
                            Block: {modalBlock}
                          </span>
                        )}
                        {modalNursingStation && (
                          <span style={{ color: "#334155", fontWeight: 600 }}>
                            NS: {modalNursingStation}
                          </span>
                        )}
                        <span>{dateFormatted}</span>
                        {getRequestNo(patient) && (
                          <span style={{
                            background: "#f0fdfa",
                            color: "#0f766e",
                            border: "1px solid #99f6e4",
                            padding: "1px 6px",
                            borderRadius: 4,
                            fontWeight: 700,
                            fontSize: "0.72rem"
                          }}>
                            Req No: {getRequestNo(patient)}
                          </span>
                        )}
                        {modalRequestedBy && (
                          <span style={{ color: "#0f766e", fontWeight: 700 }}>
                            Requested by: {modalRequestedBy}
                          </span>
                        )}
                        {(modalInsCompany || isModalInsurance) && (
                          <span style={{ background: "#ecfdf5", color: "#047857", border: "1px solid #a7f3d0", padding: "2px 8px", borderRadius: 4, fontWeight: 700, fontSize: "0.72rem" }}>
                            Insurance: {modalInsCompany || "Insurance"}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedPatientModal(null)}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        border: "1px solid #e2e8f0",
                        background: "#ffffff",
                        color: "#64748b",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <X size={16} />
                    </button>
                  </DetailModalHeader>

                  <PatientSummaryStrip>
                    {(isOtRequest || isCathRequest) && (
                      <StripCell>
                        <StripLabel>Request Type</StripLabel>
                        <StripVal style={{ color: isCathRequest ? "#9d174d" : "#b45309", fontWeight: 800 }}>
                          {isCathRequest ? "CATH Request" : "OT Request"}
                        </StripVal>
                      </StripCell>
                    )}
                    <StripCell>
                      <StripLabel>Admitting doctor</StripLabel>
                      <StripVal>{doctorName}</StripVal>
                    </StripCell>
                    <StripCell>
                      <StripLabel>Requested by</StripLabel>
                      <StripVal title={modalRequestedBy}>{modalRequestedBy || "—"}</StripVal>
                    </StripCell>
                    <StripCell>
                      <StripLabel>Customer Type</StripLabel>
                      <StripVal>{patient.customer_type || (isModalInsurance ? "Insurance" : "General")}</StripVal>
                    </StripCell>
                    {(isModalInsurance || modalInsCompany) && (
                      <StripCell>
                        <StripLabel>Insurance Name</StripLabel>
                        <StripVal style={{ color: "#047857", fontWeight: 700 }}>
                          {modalInsCompany || "Insurance"}
                        </StripVal>
                      </StripCell>
                    )}
                    {isGeneralIp && (
                      <>
                        <StripCell>
                          <StripLabel>Available IP advance</StripLabel>
                          <StripVal>₹{formatCurrency(advance)}</StripVal>
                        </StripCell>
                        <StripCell>
                          <StripLabel style={{ color: remaining <= 0 && advance > 0 ? "#ef4444" : "#0f766e" }}>Remaining after deduction</StripLabel>
                          <StripVal $color={remaining <= 0 && advance > 0 ? "#ef4444" : "#0f766e"}>₹{formatCurrency(remaining)}</StripVal>
                        </StripCell>
                      </>
                    )}
                  </PatientSummaryStrip>

                  <ModalTableContainer>
                    <DetailTable>
                      <thead>
                        <tr>
                          <th>Medicine</th>
                          <th>Type</th>
                          <th style={{ textAlign: "center" }}>Avail Stock</th>
                          <th style={{ textAlign: "center" }}>Qty</th>
                          <th>Requested</th>
                          <th style={{ textAlign: "center" }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.length === 0 ? (
                          <tr>
                            <td colSpan="6" style={{ textAlign: "center", padding: "28px", color: "#94a3b8" }}>
                              No medicine items in this prescription.
                            </td>
                          </tr>
                        ) : (
                          items.map((item, idx) => {
                            const reqQty = Number(item.requested_qty ?? item.qty ?? item.quantity ?? 0);
                            const dispQty = Number(item.dispatched_qty || 0);
                            const pendingQty = getItemPendingQty(item, Boolean(patient?.is_transferred));
                            const q = isBilled ? reqQty : (pendingQty > 0 ? pendingQty : reqQty);
                            const unitPrice = getUnitPrice(item);
                            const amount = q * unitPrice;
                            const stock = item.available_stock;
                            const isOutOfStock = stock !== undefined && stock !== null && Number(stock) <= 0;
                            const dotColor = getItemDotColor(item);
                            const typeName = getItemTypeName(item);
                            const requestedTime = formatDateTime(item.ward_request_date || patient.ward_request_date || patient.created_date);
                            const batchNum = item.batch_number || item.batch || item.batch_no || "—";
                            const expDateRaw = item.expiry_date || item.expiry || item.expiryDate;
                            const expDate = expDateRaw ? formatExpiryForBill(expDateRaw) : "—";

                            return (
                              <tr key={item.item_id || idx}>
                                <td>
                                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                    <span style={{ fontWeight: 700, color: "#64748b", fontSize: "0.78rem", minWidth: 16 }}>
                                      {idx + 1}.
                                    </span>
                                    <span style={{ fontWeight: 700, color: "#0f172a", textTransform: "uppercase" }}>
                                      {item.item_name || item.medicine_name || `Item #${idx + 1}`}
                                    </span>
                                    {isConsumableItem(item) && (
                                      <span style={{
                                        background: "#ffedd5",
                                        color: "#c2410c",
                                        padding: "1px 6px",
                                        borderRadius: 4,
                                        fontSize: "0.68rem",
                                        fontWeight: 700,
                                        border: "1px solid #fed7aa",
                                        letterSpacing: "0.02em"
                                      }}>
                                        CONSUMABLE
                                      </span>
                                    )}
                                    {item.substitute_for && (
                                      <span style={{
                                        background: "#f3e8ff",
                                        color: "#7c3aed",
                                        padding: "1px 6px",
                                        borderRadius: 4,
                                        fontSize: "0.68rem",
                                        fontWeight: 700,
                                        border: "1px solid #ddd6fe",
                                        letterSpacing: "0.02em"
                                      }}>
                                        SUBSTITUTE
                                      </span>
                                    )}
                                    {!patient.is_transferred && Number(item.transferred_qty || 0) > 0 && (
                                      <span style={{
                                        background: "#e0f2fe",
                                        color: "#0369a1",
                                        padding: "1px 6px",
                                        borderRadius: 4,
                                        fontSize: "0.68rem",
                                        fontWeight: 700,
                                        border: "1px solid #bae6fd",
                                        letterSpacing: "0.02em"
                                      }}>
                                        TRANSFERRED{item.transferred_to ? ` → ${item.transferred_to}` : ""}
                                      </span>
                                    )}
                                    {(Number(item.deleted_qty || 0) > 0 || String(item.dispatch_status || "").toLowerCase() === "deleted") && (
                                      <span
                                        title={item.deleted_remarks ? `Reason: ${item.deleted_remarks}` : "Deleted"}
                                        style={{
                                          background: "#fef2f2",
                                          color: "#dc2626",
                                          padding: "1px 6px",
                                          borderRadius: 4,
                                          fontSize: "0.68rem",
                                          fontWeight: 700,
                                          border: "1px solid #fecaca",
                                          letterSpacing: "0.02em"
                                        }}
                                      >
                                        DELETED
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td style={{ color: "#475569" }}>{typeName}</td>
                                <td style={{ textAlign: "center", fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", fontSize: "0.82rem" }}>
                                  {modalStockLoading ? (
                                    <span style={{ color: "#94a3b8" }}>...</span>
                                  ) : (() => {
                                    const avail = modalItemStockMap[String(item.item_id)] ?? item.overall_available_stock ?? item.available_stock ?? 0;
                                    const isNil = avail <= 0;
                                    return (
                                      <span
                                        style={{
                                          display: "inline-block",
                                          padding: "2px 8px",
                                          borderRadius: 9999,
                                          background: isNil ? "#fef2f2" : "#f0fdfa",
                                          color: isNil ? "#dc2626" : "#0f766e",
                                          border: `1px solid ${isNil ? "#fecaca" : "#99f6e4"}`,
                                        }}
                                      >
                                        {isNil ? "0 (Nil)" : avail}
                                      </span>
                                    );
                                  })()}
                                </td>
                                <td style={{ textAlign: "center", fontWeight: 600 }}>
                                  {isBilled ? (
                                    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
                                      <span style={{ fontWeight: 700, color: "#0f766e", fontSize: "0.86rem" }}>
                                        Req: {reqQty}
                                      </span>
                                      <span style={{ fontSize: "0.68rem", color: "#64748b", whiteSpace: "nowrap" }}>
                                        (Disp: {dispQty})
                                      </span>
                                    </div>
                                  ) : (() => {
                                    const subQty = Number(item.substituted_qty || 0);
                                    const transQty = Number(item.transferred_qty || 0);
                                    const delQty = Number(item.deleted_qty || 0);
                                    const isDeletedOnly = pendingQty <= 0 && (delQty > 0 || String(item.dispatch_status || "").toLowerCase() === "deleted") && dispQty <= 0 && subQty <= 0 && transQty <= 0;
                                    const isSubstitutedOnly = pendingQty <= 0 && subQty > 0 && dispQty <= 0 && transQty <= 0;
                                    const isTransferredOnly = !patient.is_transferred && pendingQty <= 0 && transQty > 0 && dispQty <= 0;
                                    return (
                                      <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
                                        <span style={{ fontWeight: 700, color: pendingQty > 0 ? "#0f172a" : (isDeletedOnly ? "#dc2626" : (isTransferredOnly ? "#0284c7" : (isSubstitutedOnly ? "#7c3aed" : "#0f766e"))), fontSize: "0.86rem" }}>
                                          Req: {reqQty}
                                        </span>
                                        <span style={{ fontSize: "0.68rem", color: pendingQty > 0 ? "#d97706" : "#64748b", whiteSpace: "nowrap", fontWeight: pendingQty > 0 ? 600 : 500 }}>
                                          {isDeletedOnly
                                            ? `(${delQty || reqQty} Deleted)`
                                            : isTransferredOnly
                                              ? `(${transQty} Transferred)`
                                              : isSubstitutedOnly
                                                ? `(${subQty} Substituted)`
                                                : `(${pendingQty > 0 ? `${pendingQty} Pending | ` : ""}Disp: ${dispQty}${subQty > 0 ? ` | Sub: ${subQty}` : ""}${delQty > 0 ? ` | Del: ${delQty}` : ""}${!patient.is_transferred && transQty > 0 ? ` | Trans: ${transQty}` : ""})`}
                                        </span>
                                      </div>
                                    );
                                  })()}
                                </td>
                                <td style={{ fontSize: "0.73rem", color: "#64748b" }}>{requestedTime}</td>
                                <td style={{ textAlign: "center" }}>
                                  {!isBilled && pendingQty > 0 && String(item.dispatch_status || "").toLowerCase() !== "deleted" && !item.is_deleted && !item.deleted_is && (() => {
                                    const lockState = getDeleteLockState(item.ward_request_date || patient.ward_request_date || patient.created_date);
                                    return (
                                      <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                                        <button
                                          type="button"
                                          onClick={(e) => openSubstituteModal(patient, item, e)}
                                          style={{
                                            background: "#ffffff",
                                            border: "1px solid #e2e8f0",
                                            color: "#334155",
                                            borderRadius: 6,
                                            padding: "4px 10px",
                                            fontSize: "0.72rem",
                                            fontWeight: 600,
                                            cursor: "pointer"
                                          }}
                                        >
                                          Substitute
                                        </button>
                                        <button
                                          type="button"
                                          disabled={lockState.locked}
                                          onClick={(e) => openDeleteItemModal(patient, item, pendingQty, e)}
                                          title={
                                            lockState.locked
                                              ? `Delete locked for 48 hrs (${lockState.remainingHours}h remaining) — use Substitute instead`
                                              : "Delete item"
                                          }
                                          style={{
                                            background: lockState.locked ? "#f1f5f9" : "#fef2f2",
                                            border: `1px solid ${lockState.locked ? "#cbd5e1" : "#fecaca"}`,
                                            color: lockState.locked ? "#94a3b8" : "#dc2626",
                                            borderRadius: 6,
                                            padding: "4px 8px",
                                            fontSize: "0.72rem",
                                            fontWeight: 600,
                                            cursor: lockState.locked ? "not-allowed" : "pointer",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 3,
                                          }}
                                        >
                                          {lockState.locked ? <Lock size={12} /> : <Trash2 size={13} />}
                                        </button>
                                      </div>
                                    );
                                  })()}
                                  {!isBilled && !patient.is_transferred && pendingQty <= 0 && Number(item.transferred_qty || 0) > 0 && (
                                    <button
                                      type="button"
                                      disabled
                                      title={`Transferred to ${item.transferred_to || "other outlet"}`}
                                      style={{
                                        background: "#f1f5f9",
                                        border: "1px solid #cbd5e1",
                                        color: "#64748b",
                                        borderRadius: 6,
                                        padding: "4px 10px",
                                        fontSize: "0.72rem",
                                        fontWeight: 700,
                                        cursor: "not-allowed",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 4,
                                      }}
                                    >
                                      <Lock size={12} />
                                      Transferred
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </DetailTable>
                  </ModalTableContainer>

                  <DetailModalFooter>
                    <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0f172a", display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span>{items.length} {items.length === 1 ? "item" : "items"}</span>
                      {modalConsumableTotal > 0 && (
                        <span style={{ color: "#ea580c" }}>• Consumables ₹{formatCurrency(modalConsumableTotal)}</span>
                      )}
                      <span>• Total ₹{formatCurrency(modalPrescriptionTotal)}</span>
                    </div>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      {!isBilled && !patient.is_transferred && items.some((it) => {
                        if (!it || it.is_deleted || it.deleted_is || !isConsumableItem(it)) return false;
                        return getItemPendingQty(it, false) > 0;
                      }) && (
                        <button
                          type="button"
                          onClick={() => {
                            const consumableItems = items
                              .map((it) => {
                                if (!it || it.is_deleted || it.deleted_is || !isConsumableItem(it)) return null;
                                const maxPending = getItemPendingQty(it, false);
                                if (maxPending <= 0) return null;
                                return {
                                  ...it,
                                  selected: true,
                                  maxPending,
                                  transferQty: maxPending,
                                };
                              })
                              .filter(Boolean);
                            const srcOutlet = String(patient.outlet_code || "OLET001").toUpperCase();
                            const defaultTarget = srcOutlet === "OLET002" ? "OLET001" : "OLET002";
                            setSelectedPatientModal(null);
                            setTransferModal({
                              patient,
                              items: consumableItems,
                              targetOutlet: defaultTarget,
                            });
                          }}
                          style={{
                            background: "#f59e0b",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: 8,
                            padding: "8px 16px",
                            fontSize: "0.8rem",
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6
                          }}
                        >
                          <ArrowRightLeft size={14} />
                          Transfer
                        </button>
                      )}
                      {isBilled ? (
                        <span
                          style={{
                            background: "#ecfdf5",
                            color: "#059669",
                            border: "1px solid #a7f3d0",
                            borderRadius: 8,
                            padding: "8px 18px",
                            fontSize: "0.8rem",
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6
                          }}
                        >
                          ✓ Billed {patient.bill_no ? `(#${patient.bill_no})` : ""}
                        </span>
                      ) : String(patient.ward_request_status || patient.billing_status || "").toLowerCase() === "cancelled" ? null : (
                        <button
                          type="button"
                          onClick={(e) => {
                            setSelectedPatientModal(null);
                            handleConvertToBillSafe(patient, e);
                          }}
                          style={{
                            background: "#0f766e",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: 8,
                            padding: "8px 20px",
                            fontSize: "0.8rem",
                            fontWeight: 700,
                            cursor: "pointer"
                          }}
                        >
                          Convert to bill
                        </button>
                      )}
                    </div>
                  </DetailModalFooter>
                </>
              );
            })()}
          </DetailModalBox>
        </ModalOverlay>,
        document.body
      )}

      {/* ------ Transfer Consumable Items Modal ------ */}
      {transferModal && createPortal(
        <ModalOverlay onClick={() => !transferSubmitting && setTransferModal(null)}>
          <ModalBox onClick={e => e.stopPropagation()} style={{ maxWidth: 620 }}>
            <ModalHeader>
              <ModalTitle>
                <ArrowRightLeft size={18} />
                Transfer Consumable Items
              </ModalTitle>
              <ModalCloseBtn onClick={() => !transferSubmitting && setTransferModal(null)}>X</ModalCloseBtn>
            </ModalHeader>
            <ModalBody>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: T.slateMid, marginBottom: 6 }}>
                  Destination Outlet
                </label>
                <select
                  value={transferModal.targetOutlet}
                  onChange={e => setTransferModal(prev => ({ ...prev, targetOutlet: e.target.value }))}
                  disabled={transferSubmitting}
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: 8,
                    border: `1.5px solid ${T.border}`,
                    fontSize: "0.85rem",
                    background: "#fff",
                  }}
                >
                  {String(transferModal.patient?.outlet_code || "OLET001").toUpperCase() !== "OLET001" && (
                    <option value="OLET001">OLET001</option>
                  )}
                  {String(transferModal.patient?.outlet_code || "OLET001").toUpperCase() !== "OLET002" && (
                    <option value="OLET002">OLET002</option>
                  )}
                </select>
              </div>
              <div style={{ fontSize: "0.78rem", fontWeight: 700, color: T.slateMid, marginBottom: 8 }}>
                Select Consumable Items to Transfer
              </div>
              <div style={{ maxHeight: 260, overflowY: "auto", border: `1px solid ${T.border}`, borderRadius: 8 }}>
                {transferModal.items.map((it, idx) => (
                  <div
                    key={`${it.item_id}-${idx}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "10px 12px",
                      borderBottom: idx < transferModal.items.length - 1 ? `1px solid ${T.border}` : "none",
                      background: it.selected ? "#fffbeb" : "#fff",
                    }}
                  >
                    <label style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, cursor: "pointer", fontSize: "0.84rem", fontWeight: 600 }}>
                      <input
                        type="checkbox"
                        checked={Boolean(it.selected)}
                        disabled={transferSubmitting}
                        onChange={e => {
                          const checked = e.target.checked;
                          setTransferModal(prev => ({
                            ...prev,
                            items: prev.items.map((row, rIdx) => rIdx === idx ? { ...row, selected: checked } : row),
                          }));
                        }}
                      />
                      <span>{it.item_name || it.medicine_name || `Item #${it.item_id}`}</span>
                    </label>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: "0.74rem", color: T.slateMuted }}>Max: {it.maxPending}</span>
                      <input
                        type="number"
                        min={1}
                        max={it.maxPending}
                        step="any"
                        disabled={!it.selected || transferSubmitting}
                        value={it.transferQty}
                        onChange={e => {
                          const val = e.target.value;
                          setTransferModal(prev => ({
                            ...prev,
                            items: prev.items.map((row, rIdx) => rIdx === idx ? { ...row, transferQty: val } : row),
                          }));
                        }}
                        style={{
                          width: 72,
                          padding: "5px 8px",
                          borderRadius: 6,
                          border: `1.5px solid ${T.border}`,
                          fontSize: "0.82rem",
                          textAlign: "right",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  disabled={transferSubmitting}
                  onClick={() => setTransferModal(null)}
                  style={{
                    background: "#fff",
                    color: T.slateMid,
                    border: `1.5px solid ${T.border}`,
                    borderRadius: 8,
                    padding: "8px 16px",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={transferSubmitting}
                  onClick={async () => {
                    const selected = (transferModal.items || []).filter(it => it.selected);
                    if (selected.length === 0) {
                      showChartToast("error", "Please select at least one consumable item to transfer.");
                      toast.error("Please select at least one consumable item to transfer.");
                      return;
                    }
                    for (const it of selected) {
                      const q = Number(it.transferQty);
                      if (!Number.isFinite(q) || q <= 0 || q > it.maxPending) {
                        const invMsg = `Invalid transfer quantity for ${it.item_name || it.item_id} (max ${it.maxPending}).`;
                        showChartToast("error", invMsg);
                        toast.error(invMsg);
                        return;
                      }
                    }
                    if (!transferModal.targetOutlet) {
                      showChartToast("error", "Please select a destination outlet.");
                      toast.error("Please select a destination outlet.");
                      return;
                    }
                    setTransferSubmitting(true);
                    try {
                      const wrId = transferModal.patient?.ward_request_id ?? transferModal.patient?.Bill_id;
                      const res = await apiRequest(`${HmsBaseUrl}transfer_ward_request_items/`, "POST", {
                        ward_request_id: wrId,
                        items: selected.map(it => ({
                          item_id: it.item_id,
                          transferred_qty: Number(it.transferQty),
                        })),
                      });
                      const body = res?.data ?? {};
                      if (!res.success || body.success === false) {
                        const trErr = body.error || res.error || body.message || "Failed to transfer items.";
                        showChartToast("error", trErr);
                        toast.error(trErr, { autoClose: 3000, pauseOnFocusLoss: false, pauseOnHover: false });
                        return;
                      }
                      const trOk = body.message || "Consumable items transferred successfully.";
                      showChartToast("success", trOk);
                      toast.success(trOk, { autoClose: 3000, pauseOnFocusLoss: false, pauseOnHover: false });
                      setTransferModal(null);
                      fetchMedicineChart(true);
                    } catch (err) {
                      console.error("transfer_ward_request_items failed:", err);
                      showChartToast("error", "Failed to transfer consumable items.");
                      toast.error("Failed to transfer consumable items.");
                    } finally {
                      setTransferSubmitting(false);
                    }
                  }}
                  style={{
                    background: "#f59e0b",
                    color: "#fff",
                    border: "none",
                    borderRadius: 8,
                    padding: "8px 18px",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    cursor: transferSubmitting ? "not-allowed" : "pointer",
                    opacity: transferSubmitting ? 0.7 : 1,
                  }}
                >
                  {transferSubmitting ? "Transferring..." : "Confirm Transfer"}
                </button>
              </div>
            </ModalBody>
          </ModalBox>
        </ModalOverlay>,
        document.body
      )}

      {/* ------ Substitute Medicine Modal ------ */}
      {substituteModal && createPortal(
        <ModalOverlay onClick={() => setSubstituteModal(null)}>
          <ModalBox onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>
                <Repeat size={18} />
                Substitute Medicine
              </ModalTitle>
              <ModalCloseBtn onClick={() => setSubstituteModal(null)}>X</ModalCloseBtn>
            </ModalHeader>
            <ModalBody>
              <div style={{ background: "#f8fafc", border: `1.5px solid ${T.border}`, borderRadius: 10, padding: "12px 16px", marginBottom: 18, fontSize: "0.83rem", color: T.slateMid, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                <div>
                  <span style={{ color: T.slateMuted, fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700, display: "block", marginBottom: 3 }}>
                    Replacing Prescription Item
                  </span>
                  <span style={{ fontWeight: 800, color: T.slateDark, fontSize: "0.95rem" }}>
                    {substituteModal.originalItemName || `Item ID ${substituteModal.originalItemId}`}
                  </span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ color: T.slateMuted, fontSize: "0.72rem", textTransform: "uppercase", fontWeight: 700, display: "block", marginBottom: 2 }}>
                    Pending Qty
                  </span>
                  <span style={{ fontWeight: 800, color: "#0f766e", fontSize: "0.95rem" }}>
                    {substituteModal.maxPending ?? 0}
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 8, flexWrap: "wrap" }}>
                <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: T.slateMid, textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>
                  Search Available Replacement
                  {substLoading && (
                    <span style={{ marginLeft: 8, fontSize: "0.72rem", color: T.primary, textTransform: "none", fontWeight: 600 }}>
                      (Searching pharmacy stock...)
                    </span>
                  )}
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "4px 10px",
                      borderRadius: 9999,
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      userSelect: "none",
                      backgroundColor: substShowNilStock ? "#fef2f2" : "#f1f5f9",
                      border: `1px solid ${substShowNilStock ? "#fca5a5" : "#cbd5e1"}`,
                      color: substShowNilStock ? "#dc2626" : "#475569",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={substShowNilStock}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setSubstShowNilStock(checked);
                        if (checked) {
                          setSubstShowExpired(false);
                          setSubstDropOpen(true);
                        } else if (substSearch.trim().length < 2) {
                          setSubstDropOpen(false);
                        }
                      }}
                      style={{ width: 13, height: 13, accentColor: "#dc2626", cursor: "pointer", margin: 0 }}
                    />
                    <span>List the Nil Stock</span>
                    {(substSearch.trim().length >= 2 || substShowNilStock || substShowExpired) && (
                      <span
                        style={{
                          background: substShowNilStock ? "#dc2626" : "#94a3b8",
                          color: "#fff",
                          borderRadius: 9999,
                          padding: "0 6px",
                          fontSize: "0.66rem",
                          fontWeight: 800,
                        }}
                      >
                        {substNilCount}
                      </span>
                    )}
                  </label>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "4px 10px",
                      borderRadius: 9999,
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      userSelect: "none",
                      backgroundColor: substShowExpired ? "#fffbeb" : "#f1f5f9",
                      border: `1px solid ${substShowExpired ? "#fcd34d" : "#cbd5e1"}`,
                      color: substShowExpired ? "#b45309" : "#475569",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={substShowExpired}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setSubstShowExpired(checked);
                        if (checked) {
                          setSubstShowNilStock(false);
                          setSubstDropOpen(true);
                        } else if (substSearch.trim().length < 2) {
                          setSubstDropOpen(false);
                        }
                      }}
                      style={{ width: 13, height: 13, accentColor: "#d97706", cursor: "pointer", margin: 0 }}
                    />
                    <span>List the Expired</span>
                    {(substSearch.trim().length >= 2 || substShowNilStock || substShowExpired) && (
                      <span
                        style={{
                          background: substShowExpired ? "#d97706" : "#94a3b8",
                          color: "#fff",
                          borderRadius: 9999,
                          padding: "0 6px",
                          fontSize: "0.66rem",
                          fontWeight: 800,
                        }}
                      >
                        {substExpiredCount}
                      </span>
                    )}
                  </label>
                </div>
              </div>
              <div style={{ position: "relative" }}>
                <SearchInput
                  type="text"
                  autoComplete="off"
                  placeholder="Type at least 2 letters to search pharmacy stock..."
                  value={substSearch}
                  onChange={e => {
                    const val = e.target.value;
                    setSubstSearch(val);
                    setSubstDropOpen(true);
                    if (!val) setSubstSelected(null);
                  }}
                  onFocus={() => (substSearch.trim().length >= 2 || substShowNilStock || substShowExpired) && setSubstDropOpen(true)}
                  style={{ background: "#fff", paddingLeft: 14 }}
                />
                {substDropOpen && (substSearch.trim().length >= 2 || substShowNilStock || substShowExpired) && (
                  <DropdownList>
                    {substLoading ? (
                      <div style={{ padding: "12px 14px", fontSize: "0.82rem", color: T.slateMuted, display: "flex", alignItems: "center", gap: 8 }}>
                        <span className="spinner-border spinner-border-sm text-primary" role="status" aria-hidden="true" style={{ width: 14, height: 14 }}></span>
                        <span>Searching available stock...</span>
                      </div>
                    ) : substSuggestions.length > 0 ? (
                      substSuggestions.map((med, idx) => {
                        const isNil = Number(med.available_stock || 0) <= 0;
                        const isExp = Boolean(med.is_expired);
                        const isBlocked = isNil || isExp;
                        return (
                        <DropdownItem
                          key={`${med.item_id}-${med.batch_number || idx}-${idx}`}
                          onMouseDown={e => e.preventDefault()}
                          style={isBlocked ? { cursor: "not-allowed", opacity: 0.72, background: isExp ? "#fffbeb" : "#fff5f5" } : undefined}
                          onClick={() => {
                            if (isExp) {
                              toast.error(`${med.name} (Batch: ${med.batch_number || "N/A"}) is expired and cannot be substituted.`, { autoClose: 3000 });
                              return;
                            }
                            const batchStock = Number(med.available_stock || 0);
                            if (batchStock <= 0) {
                              toast.error(`${med.name} (Batch: ${med.batch_number || "N/A"}) has 0 available stock.`, { autoClose: 3000 });
                              return;
                            }
                            setSubstItems((prev) => {
                              if (prev.some((x) => String(x.item_id) === String(med.item_id) && String(x.batch_number || "") === String(med.batch_number || ""))) {
                                toast.info(`${med.name} (Batch: ${med.batch_number || "N/A"}) is already added.`);
                                return prev;
                              }
                              const used = prev.reduce((s, x) => s + (Number(x.qty) || 0), 0);
                              const maxP = Number(substituteModal.maxPending || 1);
                              const remNeed = Math.max(1, maxP - used);
                              const defaultQ = Math.min(remNeed, batchStock);
                              return [...prev, { ...med, qty: defaultQ }];
                            });
                            setSubstSelected(med);
                            setSubstSearch("");
                            setSubstDropOpen(false);
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                            <span style={{ fontWeight: 600 }}>{med.name}</span>
                            <span style={{
                              fontFamily: "'JetBrains Mono', monospace",
                              fontSize: "0.72rem",
                              background: "#f1f5f9",
                              color: "#334155",
                              padding: "1px 6px",
                              borderRadius: 4,
                              fontWeight: 600,
                            }}>
                              Batch: {med.batch_number || "N/A"}
                            </span>
                          </div>
                          <span style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            color: isExp ? "#b45309" : isNil ? "#dc2626" : T.primary
                          }}>
                            {isExp
                              ? `Expired (${med.expiry_date && med.expiry_date !== "N/A" ? String(med.expiry_date).slice(0, 10) : "N/A"}) • Stock: ${med.available_stock}`
                              : isNil
                                ? "Stock: 0 (Nil)"
                                : `Stock: ${med.available_stock}`}
                          </span>
                        </DropdownItem>
                        );
                      })
                    ) : (
                      <div style={{ padding: "12px 14px", fontSize: "0.82rem", color: T.slateMuted }}>
                        {substShowExpired
                          ? (substSearch.trim() ? `No expired medicines matching "${substSearch.trim()}"` : "No expired medicines found")
                          : substShowNilStock
                            ? (substSearch.trim() ? `No nil-stock medicines matching "${substSearch.trim()}"` : "No nil-stock medicines found")
                            : substNilCount > 0 || substExpiredCount > 0
                              ? `No available stock matching "${substSearch.trim()}" (${substNilCount} nil-stock, ${substExpiredCount} expired hidden)`
                              : `No medicines in stock matching "${substSearch.trim()}"`}
                      </div>
                    )}
                  </DropdownList>
                )}
              </div>

              {substItems.length > 0 && (() => {
                const maxP = Number(substituteModal.maxPending || 0);
                const totalSel = substItems.reduce((s, x) => s + (Number(x.qty) || 0), 0);
                const rem = Math.max(0, maxP - totalSel);
                return (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", fontWeight: 700, color: T.slateMid, marginBottom: 6 }}>
                      <span>Selected Substitutes ({substItems.length})</span>
                      <span style={{ color: totalSel > maxP ? "#dc2626" : "#0f766e" }}>
                        Allocated: {totalSel} / {maxP} (Remaining: {rem})
                      </span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 190, overflowY: "auto" }}>
                      {substItems.map((sub, idx) => (
                        <div
                          key={`${sub.item_id}-${idx}`}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 10,
                            padding: "8px 12px",
                            background: "#f0fdfa",
                            border: "1.5px solid #99f6e4",
                            borderRadius: 10,
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            color: "#0f766e",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
                            <Pill size={15} />
                            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sub.name}</span>
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "0.73rem", color: T.slateMuted, whiteSpace: "nowrap" }}>
                              (Batch {sub.batch_number || "N/A"} • ₹{sub.mrp} • Stock {sub.available_stock})
                            </span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <span style={{ fontSize: "0.72rem", color: T.slateMuted }}>Qty</span>
                            <input
                              type="number"
                              min={1}
                              max={sub.available_stock != null && Number(sub.available_stock) > 0 ? Math.min(maxP, Number(sub.available_stock)) : maxP}
                              step="any"
                              value={sub.qty}
                              onChange={(e) => {
                                const val = e.target.value;
                                setSubstItems((prev) => prev.map((row, rIdx) => (rIdx === idx ? { ...row, qty: val } : row)));
                              }}
                              style={{
                                width: 64,
                                padding: "4px 6px",
                                borderRadius: 6,
                                border: `1.5px solid ${T.border}`,
                                fontSize: "0.82rem",
                                textAlign: "right",
                                background: "#fff",
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => setSubstItems((prev) => prev.filter((_, rIdx) => rIdx !== idx))}
                              style={{ background: "none", border: "none", color: "#dc2626", cursor: "pointer", display: "flex", alignItems: "center" }}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </ModalBody>
            <ModalFooter>
              <SecondaryBtn onClick={() => setSubstituteModal(null)}>Cancel</SecondaryBtn>
              <PrimaryBtn disabled={substItems.length === 0} onClick={handleSubstituteConfirm}>
                <Repeat size={15} />
                Confirm Substitute
              </PrimaryBtn>
            </ModalFooter>
          </ModalBox>
        </ModalOverlay>,
        document.body
      )}

      {/* ------ Print Pharmacy IP GST Invoice Modal (Matching Attachment) ------ */}
      {printPatient && (() => {
        const p = printPatient;
        const isEstChart = String(p?.billing_status || "").toLowerCase() === "estimate" || Boolean(p?.estimate_no);
        const rawItems = Array.isArray(p?.medicine_items) ? p.medicine_items : [];
        const items = rawItems.filter((it) => {
          if (it.deleted_is || it.is_deleted) return false;
          if (!isEstChart) {
            const bq = (it.billed_qty !== undefined && it.billed_qty !== null) ? Number(it.billed_qty) : null;
            const dq = (it.dispatched_qty !== undefined && it.dispatched_qty !== null) ? Number(it.dispatched_qty) : null;
            // Skip out-of-stock / save_later items that have never been dispatched/billed
            if (Boolean(it.is_out_of_stock || it.save_later || it.is_save_later) && (bq === null || bq <= 0) && (dq === null || dq <= 0)) return false;
            // Skip items with no billed or dispatched quantity
            const effQ = bq !== null ? bq : dq;
            if (effQ !== null && effQ <= 0) return false;
          }
          return true;
        });

        // Patient details
        const patientName = p.patient_details?.patient_name || p.patient_name || "—";
        const uhid = p.uhid || "—";
        const ipNumber = p.inpatient_number || p.ip_number || p.ipNumber || "—";
        const doctorName = p.doctor_name || p.admittingDoctor || p.consultingDoctor || p.patient_details?.doctor_name || "DR.P.ARUNRAJ M.S MCH (SURG GASTRO)";
        const insuranceDisplay = p.insurance_company || p.company_code || p.insurance || p.patient_details?.insurance_company || "";
        const billNo = p.bill_number || p.bill_no || p.Bill_id || "2627/007336";
        const rawDate = p.bill_date || p.ward_request_date || p.created_date;
        const billDateStr = formatBillDateTime(rawDate);
        const bmChart = String(p.billing_mode || p.billingMode || "").toUpperCase();
        const isWardOrOt = Boolean(
          p.is_ward_request ||
          p.is_ot_request ||
          bmChart === "WARD REQUEST" ||
          bmChart === "OT REQUEST" ||
          bmChart.includes("WARD REQUEST") ||
          bmChart.includes("OT REQUEST") ||
          bmChart.includes("WARD") ||
          bmChart.includes("OT") ||
          true
        );
        const isOt = bmChart.includes("OT");
        const roomLabel = isOt
          ? "OT Request"
          : (p.ward_name && p.ward_name !== "-" && p.ward_name !== "—" ? p.ward_name : (p.room_no && p.room_no !== "-" && p.room_no !== "—" ? p.room_no : (p.room || "—")));
        const preparedBy = p.prepared_by || p.created_by_name || p.created_by || localStorage.getItem("userName") || localStorage.getItem("user_name") || "BALAM";

        const isInsurance = Boolean(p.is_insurance || String(p.customer_type || '').toLowerCase() === 'insurance');
        const isCredit = (p.billing_mode || p.payment_mode || p.payment_method || "credit").toLowerCase().includes("credit") || isInsurance || true;
        const billTypeLabel = isCredit ? "CREDIT BILL" : "CASH BILL";
        const paymentModeStr = (p.payment_method || p.payment_mode || (isCredit ? "IP CREDITS" : "CASH")).toUpperCase();

        // Calculate Totals matching GST invoice
        let calcTotal = 0;
        let totalCgstAmt = 0;
        let totalSgstAmt = 0;
        items.forEach((it) => {
          const pricing = calculateMedicinePricing(it);
          const bQty = Number(it.billed_qty);
          const dQty = Number(it.dispatched_qty);
          const q = (isWardOrOt && it.billed_qty !== undefined && it.billed_qty !== null && it.billed_qty !== "" && !isNaN(bQty) && bQty > 0)
            ? bQty
            : (isWardOrOt && it.dispatched_qty !== undefined && it.dispatched_qty !== null && it.dispatched_qty !== "" && !isNaN(dQty) && dQty > 0)
              ? dQty
              : Number(it.qty !== undefined ? it.qty : (it.quantity ?? pricing.qty));
          const lineAmt = Number(it.total !== undefined && Number(it.total) > 0 ? it.total : pricing.lineTotal);
          const rawC = Number(it.CGST_Amt !== undefined ? it.CGST_Amt : (it.cgst_amount ?? pricing.cgstAmt));
          const rawS = Number(it.SGST_Amt !== undefined ? it.SGST_Amt : (it.sgst_amount ?? pricing.sgstAmt));
          const cgst = (q > 1 && rawC > 0 && Math.abs(rawC * q - pricing.cgstAmt) < Math.abs(rawC - pricing.cgstAmt) - 0.05)
            ? (rawC * q)
            : rawC;
          const sgst = (q > 1 && rawS > 0 && Math.abs(rawS * q - pricing.sgstAmt) < Math.abs(rawS - pricing.sgstAmt) - 0.05)
            ? (rawS * q)
            : rawS;
          calcTotal += lineAmt;
          totalCgstAmt += (isNaN(cgst) ? 0 : cgst);
          totalSgstAmt += (isNaN(sgst) ? 0 : sgst);
        });

        const totalTaxAmt = totalCgstAmt + totalSgstAmt;
        const totalAmount = calcTotal > 0 ? calcTotal : (p.total_amount != null ? Number(p.total_amount) : 0);
        const discountAmt = parseFloat(p.overall_discount_amount || p.discount || 0);
        const expectedNet = Math.max(0, totalAmount - discountAmt);
        const rawNet = p.net_amount != null ? Number(p.net_amount) : NaN;
        const netAmount = (!isNaN(rawNet) && rawNet > 0 && Math.abs(rawNet - expectedNet) <= 1.05)
          ? rawNet
          : Math.round(expectedNet);

        const handlePrintNow = () => {
          if (items.length === 0) {
            alert("No items to print.");
            return;
          }
          const printArea = document.getElementById("medicinechart-print-area");
          if (!printArea) return;
          const content = printArea.innerHTML;
          const win = window.open("", "", "width=960,height=700");
          win.document.write(`
            <html>
              <head>
                <title>Pharmacy IP GST Invoice</title>
                <style>
                  @page {
                    size: A5 landscape;
                    margin: 4mm 6mm;
                  }
                  * { box-sizing: border-box; margin: 0; padding: 0; }
                  html, body {
                    width: 210mm;
                    margin: 0;
                    padding: 0;
                    font-family: Arial, Helvetica, sans-serif;
                    font-size: 11px;
                    color: #111;
                    line-height: 1.35;
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                  }
                  .bill-wrapper {
                    width: 100%;
                    max-width: 198mm;
                    margin: 0 auto;
                    padding: 3mm 4mm;
                    background: #fff;
                  }
                  .bill-table tr {
                    page-break-inside: avoid;
                    break-inside: avoid;
                  }
                  @media print {
                    body { padding: 0; background: #fff; }
                    .bill-wrapper { border: none; padding: 0; margin: 0 auto; width: 100%; }
                  }
                </style>
              </head>
              <body><div class="bill-wrapper">${content}</div></body>
            </html>
          `);
          win.document.close();
          win.focus();
          setTimeout(() => {
            win.print();
          }, 250);
        };

        return createPortal(
          <ModalOverlay onClick={() => setPrintPatient(null)}>
            <ModalBox style={{ width: 880, maxWidth: "95vw" }} onClick={e => e.stopPropagation()}>
              <ModalHeader>
                <ModalTitle>
                  <Printer size={18} />
                  Pharmacy IP GST Invoice - Print Preview
                </ModalTitle>
                <ModalCloseBtn onClick={() => setPrintPatient(null)}>✕</ModalCloseBtn>
              </ModalHeader>
              <ModalBody style={{ maxHeight: "82vh", overflowY: "auto", background: "#f8fafc", padding: "16px" }}>
                {/* ------ Exact A5 Pharmacy IP GST Invoice Preview ------ */}
                <div
                  id="medicinechart-print-area"
                  style={{
                    fontFamily: "Arial, Helvetica, sans-serif",
                    fontSize: 11,
                    color: "#111",
                    lineHeight: 1.35,
                    background: "#fff",
                    padding: "16px 20px",
                    borderRadius: 4,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    maxWidth: 820,
                    margin: "0 auto"
                  }}
                >
                  {/* Top Header: Logo banner matching SummaryHead / HospitalHeader */}
                  <div style={{ textAlign: "center", paddingBottom: 2 }}>
                    <img
                      src={SummaryHead}
                      alt="Shanmuga Hospital Limited"
                      style={{ maxHeight: 52, maxWidth: "100%", objectFit: "contain", display: "inline-block" }}
                      onError={(e) => {
                        e.target.style.display = "none";
                        const fb = document.getElementById("medichart-header-fallback");
                        if (fb) fb.style.display = "flex";
                      }}
                    />
                    <div id="medichart-header-fallback" style={{ display: "none", alignItems: "center", gap: 14, paddingBottom: 3, textAlign: "left" }}>
                      <img
                        src={HospitalHeader}
                        alt="Shanmuga Hospital Limited"
                        style={{ maxHeight: 48, objectFit: "contain" }}
                      />
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: "#005b8e", letterSpacing: 0.5, textTransform: "uppercase" }}>
                          SHANMUGA HOSPITAL LIMITED
                        </div>
                        <div style={{ fontSize: 11, color: "#222", marginTop: 1 }}>
                          51/24.Saradha College Road, Salem - 636007
                        </div>
                        <div style={{ fontSize: 11, color: "#222" }}>
                          Ph No: 04272706666
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Divider Line */}
                  <div style={{ borderTop: "1px solid #111", margin: "3px 0" }} />

                  {/* DL NO, CIN on left | Duplicate & Bill Type in Center | GST NO, Invoice Type on Right */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 11, fontWeight: 600, lineHeight: 1.35, padding: "2px 0" }}>
                    <div>
                      <div>
                        {(() => {
                          const rawOut = String(printPatient?.outlet_code || printPatient?.outletCode || selectedOutlet || localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code") || "").trim().toUpperCase();
                          const bNo = String(printPatient?.bill_number || printPatient?.bill_no || printPatient?.Bill_id || "").trim();
                          const codePart = bNo.length >= 6 ? bNo.slice(4, 6) : "";
                          const isOut2 = rawOut === "OLET002" || rawOut === "2" || rawOut.includes("OLET002") || rawOut.includes("OP PHARMACY") || codePart === "02";
                          return isOut2 ? "DL NO : TN/SLE/20/01109" : "DL NO : TN/SLE/20/01107";
                        })()}
                      </div>
                      <div>CIN : L85110TZ2020PLC033974</div>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 11, fontStyle: "italic", color: "#333", fontWeight: 700 }}>*** Duplicate ***</div>
                      <div style={{ fontWeight: 800, fontSize: 11.5, letterSpacing: 0.5 }}>{billTypeLabel}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 800, fontSize: 12.5, color: "#111" }}>
                        {(() => {
                          const rawOut = String(printPatient?.outlet_code || printPatient?.outletCode || selectedOutlet || localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code") || "").trim().toUpperCase();
                          const bNo = String(printPatient?.bill_number || printPatient?.bill_no || printPatient?.Bill_id || "").trim();
                          const codePart = bNo.length >= 6 ? bNo.slice(4, 6) : "";
                          const isOut2 = rawOut === "OLET002" || rawOut === "2" || rawOut.includes("OLET002") || rawOut.includes("OP PHARMACY") || codePart === "02";
                          return isOut2 ? "PHARMACY OP GST INVOICE" : "PHARMACY IP GST INVOICE";
                        })()}
                      </div>
                      <div>GST NO : 33ABDCS8326A1ZP</div>
                    </div>
                  </div>

                  {/* Divider Line */}
                  <div style={{ borderTop: "1px solid #111", margin: "3px 0" }} />

                  {/* Patient & Bill Details Grid with Dedicated Colons */}
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 20, fontSize: 11.5, padding: "2px 0 3px 0" }}>
                    <div style={{ flex: 1.15, display: "grid", gridTemplateColumns: "105px 12px 1fr", rowGap: 2, alignItems: "baseline" }}>
                      <span style={{ color: "#222" }}>Patient</span><span>:</span><span style={{ fontWeight: 700 }}>{patientName}</span>
                      <span style={{ color: "#222" }}>UHID No</span><span>:</span><span>{uhid}</span>
                      <span style={{ color: "#222" }}>IN Patient NO</span><span>:</span><span>{ipNumber}</span>
                      <span style={{ color: "#222" }}>Doctor</span><span>:</span><span>{doctorName}</span>
                      {insuranceDisplay ? (
                        <>
                          <span style={{ color: "#222" }}>Insurance</span><span>:</span><span style={{ fontWeight: 600 }}>{insuranceDisplay}</span>
                        </>
                      ) : null}
                    </div>
                    <div style={{ flex: 0.85, display: "grid", gridTemplateColumns: "70px 12px 1fr", rowGap: 2, alignItems: "baseline" }}>
                      <span style={{ color: "#222" }}>Bill No</span><span>:</span><span style={{ fontWeight: 700 }}>{billNo}</span>
                      <span style={{ color: "#222" }}>Date</span><span>:</span><span>{billDateStr}</span>
                      <span style={{ color: "#222" }}>Room</span><span>:</span><span>{roomLabel}</span>
                    </div>
                  </div>

                  {/* Divider Line */}
                  <div style={{ borderTop: "1px solid #111", margin: "3px 0 2px 0" }} />

                  {/* Medicines Table (Exact Sheet Style) */}
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, margin: "2px 0" }}>
                    <thead>
                      <tr style={{ borderTop: "1px solid #111" }}>
                        <th rowSpan={2} style={{ textAlign: "left", padding: "3px 4px", color: "#111", fontWeight: 700, fontSize: 10.5, width: 160 }}>Particulars</th>
                        <th rowSpan={2} style={{ width: 64, textAlign: "center", padding: 3, color: "#111", fontWeight: 700, fontSize: 10.5 }}>HSN Code</th>
                        <th rowSpan={2} style={{ width: 68, textAlign: "center", padding: 3, color: "#111", fontWeight: 700, fontSize: 10.5 }}>Batch</th>
                        <th rowSpan={2} style={{ width: 56, textAlign: "center", padding: 3, color: "#111", fontWeight: 700, fontSize: 10.5 }}>Expiry</th>
                        <th rowSpan={2} style={{ width: 34, textAlign: "center", padding: 3, color: "#111", fontWeight: 700, fontSize: 10.5 }}>Qty</th>
                        <th rowSpan={2} style={{ width: 52, textAlign: "right", padding: "3px 4px", color: "#111", fontWeight: 700, fontSize: 10.5 }}>MRP</th>
                        <th rowSpan={2} style={{ width: 52, textAlign: "right", padding: "3px 4px", color: "#111", fontWeight: 700, fontSize: 10.5 }}>Rate</th>
                        <th colSpan={2} style={{ textAlign: "center", padding: "2px 3px", borderBottom: "1px solid #888", color: "#111", fontWeight: 700, fontSize: 10.5 }}>CGST</th>
                        <th colSpan={2} style={{ textAlign: "center", padding: "2px 3px", borderBottom: "1px solid #888", color: "#111", fontWeight: 700, fontSize: 10.5 }}>SGST</th>
                        <th rowSpan={2} style={{ width: 64, textAlign: "right", padding: "3px 4px", color: "#111", fontWeight: 700, fontSize: 10.5 }}>Amount</th>
                      </tr>
                      <tr style={{ borderBottom: "1px solid #111" }}>
                        <th style={{ width: 32, textAlign: "center", padding: "2px 3px", color: "#111", fontWeight: 700, fontSize: 10 }}>%</th>
                        <th style={{ width: 48, textAlign: "right", padding: "2px 3px", color: "#111", fontWeight: 700, fontSize: 10 }}>Amt</th>
                        <th style={{ width: 32, textAlign: "center", padding: "2px 3px", color: "#111", fontWeight: 700, fontSize: 10 }}>%</th>
                        <th style={{ width: 48, textAlign: "right", padding: "2px 3px", color: "#111", fontWeight: 700, fontSize: 10 }}>Amt</th>
                      </tr>
                    </thead>
                    <tbody style={{ borderBottom: "1px solid #111" }}>
                      {items.length > 0 ? (
                        items.map((item, i) => {
                          const pricing = calculateMedicinePricing(item);
                          const q = Number(item.qty !== undefined ? item.qty : (item.quantity ?? pricing.qty));
                          const bQty = Number(item.billed_qty);
                          const dQty = Number(item.dispatched_qty);
                          const displayQty = (item.billed_qty !== undefined && item.billed_qty !== null && item.billed_qty !== "" && !isNaN(bQty) && bQty > 0)
                            ? bQty
                            : (item.dispatched_qty !== undefined && item.dispatched_qty !== null && item.dispatched_qty !== "" && !isNaN(dQty) && dQty > 0)
                              ? dQty
                              : q;
                          const rate = Number(item.mrp !== undefined && Number(item.mrp) > 0 ? item.mrp : pricing.mrp);
                          const cgstPct = Number(item.CGST_Percentage !== undefined ? item.CGST_Percentage : pricing.cgstRate);
                          const sgstPct = Number(item.SGST_Percentage !== undefined ? item.SGST_Percentage : pricing.sgstRate);
                          const totalGstPct = cgstPct + sgstPct;
                          const baseRate = totalGstPct > 0 ? (rate / (1 + totalGstPct / 100)) : rate;
                          const rawC = Number(item.CGST_Amt !== undefined ? item.CGST_Amt : (item.cgst_amount ?? pricing.cgstAmt));
                          const rawS = Number(item.SGST_Amt !== undefined ? item.SGST_Amt : (item.sgst_amount ?? pricing.sgstAmt));
                          const cgstAmt = (displayQty > 1 && rawC > 0 && Math.abs(rawC * displayQty - pricing.cgstAmt) < Math.abs(rawC - pricing.cgstAmt) - 0.05)
                            ? (rawC * displayQty)
                            : rawC;
                          const sgstAmt = (displayQty > 1 && rawS > 0 && Math.abs(rawS * displayQty - pricing.sgstAmt) < Math.abs(rawS - pricing.sgstAmt) - 0.05)
                            ? (rawS * displayQty)
                            : rawS;
                          const lineAmt = Number(item.total !== undefined && Number(item.total) > 0 ? item.total : pricing.lineTotal);
                          return (
                            <tr key={i}>
                              <td style={{ padding: "2.5px 4px", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 160 }}>
                                <div>{item.item_name || item.medicine_name || item.name || `Item #${item.item_id || i + 1}`}</div>
                              </td>
                              <td style={{ padding: "2.5px 3px", textAlign: "center", whiteSpace: "nowrap" }}>{item.hsn_code || item.hsn || item.HSNCode || "—"}</td>
                              <td style={{ padding: "2.5px 3px", textAlign: "center", whiteSpace: "nowrap" }}>{item.batch_number || item.batch || "—"}</td>
                              <td style={{ padding: "2.5px 3px", textAlign: "center", whiteSpace: "nowrap" }}>{formatExpiryForBill(item.expiry_date || item.expiry || item.expiryDate)}</td>
                              <td style={{ padding: "2.5px 3px", textAlign: "center", fontWeight: 700 }}>{displayQty}</td>
                              <td style={{ padding: "2.5px 4px", textAlign: "right", whiteSpace: "nowrap" }}>{rate.toFixed(2)}</td>
                              <td style={{ padding: "2.5px 4px", textAlign: "right", whiteSpace: "nowrap" }}>{baseRate.toFixed(2)}</td>
                              <td style={{ padding: "2.5px 3px", textAlign: "center" }}>{cgstPct}</td>
                              <td style={{ padding: "2.5px 3px", textAlign: "right", whiteSpace: "nowrap" }}>{cgstAmt.toFixed(2)}</td>
                              <td style={{ padding: "2.5px 3px", textAlign: "center" }}>{sgstPct}</td>
                              <td style={{ padding: "2.5px 3px", textAlign: "right", whiteSpace: "nowrap" }}>{sgstAmt.toFixed(2)}</td>
                              <td style={{ padding: "2.5px 4px", textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>{lineAmt.toFixed(2)}</td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={12} style={{ textAlign: "center", color: "#999", padding: "6px" }}>No medicine details available</td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  {/* Totals & Tax Breakdown Section */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginTop: 4 }}>
                    <div style={{ flex: 1, paddingRight: 16 }}>
                      <div style={{ fontSize: 11, fontStyle: "italic", color: "#222" }}>
                        <span style={{ fontWeight: 700 }}>Rupees in Words:</span>{" "}
                        {numberToWords(netAmount)}
                      </div>
                    </div>
                    <table style={{ borderCollapse: "collapse", marginLeft: "auto", fontSize: 11.5 }}>
                      <tbody>
                        <tr>
                          <td style={{ padding: "1.5px 12px 1.5px 0", textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>Total CGST Amt :</td>
                          <td style={{ padding: "1.5px 0", textAlign: "right", fontWeight: 700, minWidth: 72 }}>
                            {formatBillCurrency(totalCgstAmt)}
                          </td>
                        </tr>
                        <tr>
                          <td style={{ padding: "1.5px 12px 1.5px 0", textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>Total SGST Amt :</td>
                          <td style={{ padding: "1.5px 0", textAlign: "right", fontWeight: 700, minWidth: 72 }}>
                            {formatBillCurrency(totalSgstAmt)}
                          </td>
                        </tr>
                        <tr>
                          <td style={{ padding: "1.5px 12px 1.5px 0", textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>Total :</td>
                          <td style={{ padding: "1.5px 0", textAlign: "right", fontWeight: 700, minWidth: 72 }}>
                            {formatBillCurrency(totalAmount)}
                          </td>
                        </tr>
                        <tr>
                          <td style={{ padding: "1.5px 12px 1.5px 0", textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>Discount :</td>
                          <td style={{ padding: "1.5px 0", textAlign: "right", fontWeight: 700, minWidth: 72 }}>
                            {formatBillCurrency(discountAmt)}
                          </td>
                        </tr>
                        <tr>
                          <td style={{ padding: "2.5px 12px 2.5px 0", textAlign: "right", fontWeight: 800, fontSize: 12.5, whiteSpace: "nowrap" }}>Net Amount (Payable) :</td>
                          <td style={{ padding: "2.5px 0", textAlign: "right", fontWeight: 800, fontSize: 12.5, minWidth: 72 }}>
                            {formatBillCurrency(netAmount)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Divider Line Above Footer */}
                  <div style={{ borderTop: "1px solid #111", margin: "4px 0 3px 0" }} />

                  {/* Footer */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", fontSize: 11, padding: "2px 0" }}>
                    <div style={{ fontWeight: 700, width: 75 }}>E &amp; OE</div>
                    <div style={{ textAlign: "left", width: 180 }}>Prepared by : {preparedBy}</div>
                    <div style={{ textAlign: "center", flex: 1, fontStyle: "italic", color: "#222" }}>"Goods once sold will not taken back"</div>
                    <div style={{ textAlign: "right", width: 140 }}>(Sign-pharmacist)</div>
                  </div>
                </div>
              </ModalBody>
              <ModalFooter>
                <SecondaryBtn onClick={() => setPrintPatient(null)}>✕ Close</SecondaryBtn>
                <PrimaryBtn onClick={handlePrintNow}>
                  <Printer size={15} />
                  Print Now
                </PrimaryBtn>
              </ModalFooter>
            </ModalBox>
          </ModalOverlay>,
          document.body
        );
      })()}
      {stockNoticeModal && createPortal(
        <ModalOverlay onClick={() => setStockNoticeModal(null)}>
          <ModalBox style={{ width: 620, maxWidth: "95vw" }} onClick={e => e.stopPropagation()}>
            <ModalHeader style={{ background: stockNoticeModal.isAllOutOfStock ? "linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)" : "linear-gradient(135deg, #b45309 0%, #d97706 100%)" }}>
              <ModalTitle>
                <AlertCircle size={18} />
                {stockNoticeModal.isAllOutOfStock
                  ? "Out of Stock — Kept Pending"
                  : "Out-of-Stock / Partial Stock Notice"}
              </ModalTitle>
              <ModalCloseBtn onClick={() => setStockNoticeModal(null)}>✕</ModalCloseBtn>
            </ModalHeader>
            <ModalBody style={{ maxHeight: "65vh", overflowY: "auto" }}>
              <div style={{ fontSize: "0.875rem", color: "#334155", marginBottom: 12 }}>
                {stockNoticeModal.isAllOutOfStock
                  ? "All requested items are currently out of stock in this outlet. This request will remain Pending until stock is available."
                  : "The following items have no stock or partial stock. Out-of-stock / remaining quantities will stay Pending so a new bill can be generated when stock arrives:"}
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "8px 10px", textAlign: "left" }}>Item Name</th>
                    <th style={{ padding: "8px 10px", textAlign: "center" }}>Requested</th>
                    <th style={{ padding: "8px 10px", textAlign: "center" }}>Available</th>
                    <th style={{ padding: "8px 10px", textAlign: "center" }}>Pending</th>
                    <th style={{ padding: "8px 10px", textAlign: "left" }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(stockNoticeModal.issues || []).map((it, idx) => {
                    const req = Number(it.needed_qty ?? 0);
                    const avail = Number(it.available_qty ?? 0);
                    const pend = Math.max(0, req - avail);
                    return (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "8px 10px", fontWeight: 600, color: "#0f172a" }}>
                          {it.item_name || `Item #${it.item_id}`}
                        </td>
                        <td style={{ padding: "8px 10px", textAlign: "center" }}>{req}</td>
                        <td style={{ padding: "8px 10px", textAlign: "center", color: avail > 0 ? "#b45309" : "#dc2626", fontWeight: 700 }}>
                          {avail}
                        </td>
                        <td style={{ padding: "8px 10px", textAlign: "center", fontWeight: 600 }}>{pend}</td>
                        <td style={{ padding: "8px 10px", color: avail > 0 ? "#b45309" : "#dc2626" }}>
                          {avail > 0 ? "Partial (billing available qty)" : "Out of stock (Pending)"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </ModalBody>
            <ModalFooter>
              {!stockNoticeModal.isAllOutOfStock && (
                <SecondaryBtn onClick={() => setStockNoticeModal(null)}>Cancel</SecondaryBtn>
              )}
              <PrimaryBtn onClick={stockNoticeModal.onConfirm}>
                OK{!stockNoticeModal.isAllOutOfStock ? " — Proceed to Bill Available Items" : ""}
              </PrimaryBtn>
            </ModalFooter>
          </ModalBox>
        </ModalOverlay>,
        document.body
      )}
      {chartToast && createPortal(
        <div
          style={{
            position: "fixed",
            top: 20,
            right: 24,
            zIndex: 99999,
            minWidth: 280,
            maxWidth: 440,
            padding: "12px 16px",
            borderRadius: 10,
            background: chartToast.type === "error" ? "#dc2626" : "#0f766e",
            color: "#ffffff",
            fontWeight: 600,
            fontSize: "0.86rem",
            boxShadow: "0 10px 25px rgba(0,0,0,0.22)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <span>{chartToast.message}</span>
          <button
            type="button"
            onClick={() => setChartToast(null)}
            style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: "0.95rem" }}
          >
            ✕
          </button>
        </div>,
        document.body
      )}
      {deleteItemModal && createPortal(
        <ModalOverlay onClick={() => !deleteSubmitting && setDeleteItemModal(null)}>
          <ModalBox style={{ width: 460, maxWidth: "95vw" }} onClick={e => e.stopPropagation()}>
            <ModalHeader style={{ background: "linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)" }}>
              <ModalTitle>
                <Trash2 size={18} />
                Delete Medicine Chart Item
              </ModalTitle>
              <ModalCloseBtn onClick={() => !deleteSubmitting && setDeleteItemModal(null)}>✕</ModalCloseBtn>
            </ModalHeader>
            <ModalBody>
              <div style={{ fontSize: "0.86rem", color: "#334155", marginBottom: 10 }}>
                Item: <strong>{deleteItemModal.itemName}</strong> (Qty: <strong>{deleteItemModal.deletedQty}</strong>)
              </div>
              {deleteError && (
                <div style={{
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#b91c1c",
                  borderRadius: 8,
                  padding: "8px 10px",
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  marginBottom: 10,
                }}>
                  {deleteError}
                </div>
              )}
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                Reason for Delete <span style={{ color: "#dc2626" }}>*</span>
              </label>
              <textarea
                rows={3}
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="Enter reason (e.g. Doctor stopped remaining)..."
                style={{
                  width: "100%",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  padding: "8px 10px",
                  fontSize: "0.85rem",
                  outline: "none",
                  resize: "vertical",
                }}
              />
            </ModalBody>
            <ModalFooter>
              <SecondaryBtn disabled={deleteSubmitting} onClick={() => setDeleteItemModal(null)}>
                Cancel
              </SecondaryBtn>
              <PrimaryBtn
                disabled={deleteSubmitting}
                onClick={handleDeleteItemConfirm}
                style={{ background: "#dc2626" }}
              >
                {deleteSubmitting ? "Deleting..." : "Confirm Delete"}
              </PrimaryBtn>
            </ModalFooter>
          </ModalBox>
        </ModalOverlay>,
        document.body
      )}
    </>
  );
};

export default MedicineChart;
