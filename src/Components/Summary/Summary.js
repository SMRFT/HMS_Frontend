import React, { useState, useRef, useEffect, useMemo } from "react";
import ReactSelect from "react-select";
import "bootstrap/dist/css/bootstrap.min.css";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  Printer,
  Calendar,
  FileText,
  Activity,
  User,
  Stethoscope,
  X,
  Pill,
  Bold,
  Mic,
  MicOff,
  Sparkles,
  RotateCcw,
  Globe,
  Volume2,
  ArrowUp,
  ArrowDown,
  Eye,
  Type,
  ChevronDown,
} from "lucide-react";
import apiRequest from "../../Auth/apiRequest";
import ICD11SearchComponent from "./ICD11SearchComponent";
import { PageWrapper, colors } from "../GlobalStyles";
import HighRiskBadge from "../Common/HighRiskBadge";
import PatientSearchModal from "../Common/PatientSearchModal";

/* ─── Modern Design tokens ───────────────────────────────────────────────── */
const T = {
  teal: colors.primary || "#0d9488",
  tealDk: "#0f766e",
  tealLt: "#f0fdfa",
  tealGlow: "rgba(13, 148, 136, 0.16)",
  sky: "#0284c7",
  skyLt: "#f0f9ff",
  indigo: "#4f46e5",
  indigoLt: "#eef2ff",
  slate: "#0f172a",
  slateMuted: "#334155",
  muted: "#64748b",
  border: "#cbd5e1",
  borderLt: "#e2e8f0",
  bg: "#f8fafc",
  bgAlt: "#f1f5f9",
  white: "#ffffff",
  text: "#0f172a",
  textSm: "#334155",
  green: "#16a34a",
  greenLt: "#f0fdf4",
  amber: "#d97706",
  amberLt: "#fffbeb",
  red: "#dc2626",
  redLt: "#fef2f2",
};

/* ─── Global & Scoped CSS Enhancements ───────────────────────────────────── */
const SUMMARY_CUSTOM_STYLES = `
  .sum-card-lift {
    transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .sum-card-lift:hover {
    box-shadow: 0 10px 25px -4px rgba(15, 23, 42, 0.08), 0 4px 10px -2px rgba(15, 23, 42, 0.04);
  }
  .sum-sidebar-scroll::-webkit-scrollbar,
  .sum-custom-scroll::-webkit-scrollbar {
    width: 5px;
    height: 5px;
  }
  .sum-sidebar-scroll::-webkit-scrollbar-track,
  .sum-custom-scroll::-webkit-scrollbar-track {
    background: transparent;
  }
  .sum-sidebar-scroll::-webkit-scrollbar-thumb,
  .sum-custom-scroll::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 999px;
  }
  .sum-sidebar-scroll::-webkit-scrollbar-thumb:hover,
  .sum-custom-scroll::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
  .sum-btn-hover {
    transition: all 0.16s ease;
  }
  .sum-btn-hover:hover:not(:disabled) {
    transform: translateY(-1px);
    filter: brightness(1.04);
  }
  .sum-btn-hover:active:not(:disabled) {
    transform: translateY(0);
    filter: brightness(0.96);
  }
  .sum-table-row {
    transition: background-color 0.15s ease;
  }
  .sum-table-row:hover {
    background-color: #f1f5f9 !important;
  }
  .sum-sidebar-item {
    transition: background 0.15s ease, border-color 0.15s ease;
  }
  .sum-sidebar-item:hover {
    filter: brightness(0.97);
  }
  @keyframes sumPulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.2); opacity: 0.75; }
  }
  .sum-pulse-dot {
    animation: sumPulse 1.4s infinite ease-in-out;
  }
  @media (max-width: 1200px) {
    .sum-notes-layout {
      grid-template-columns: 240px minmax(0, 1fr) !important;
    }
  }
  @media (max-width: 900px) {
    .sum-notes-layout {
      grid-template-columns: 1fr !important;
      gap: 16px !important;
    }
    .sum-sidebar {
      position: static !important;
      max-height: 250px !important;
    }
    .sum-sidebar-scroll {
      max-height: 190px !important;
    }
    .sum-notes-card-responsive {
      padding: 14px 12px !important;
    }
  }

  /* Responsive TopBar */
  @media (max-width: 640px) {
    .sum-top-bar {
      flex-direction: column !important;
      align-items: flex-start !important;
      gap: 12px !important;
      padding: 12px 14px !important;
    }
    .sum-top-bar > div:first-child {
      width: 100% !important;
    }
    .sum-top-bar > div:last-child {
      width: 100% !important;
      display: flex !important;
      justify-content: space-between !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      gap: 8px !important;
    }
    .sum-page-title {
      font-size: 18px !important;
    }
    .sum-card-body-responsive {
      padding: 14px 12px !important;
    }
    .sum-card-head-responsive {
      padding: 10px 14px !important;
      font-size: 11.5px !important;
    }
  }

  /* Responsive Patient & Admission Grid */
  .sum-patient-grid {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 14px 16px;
  }
  .sum-col-ip { grid-column: span 3; }
  .sum-col-uhid { grid-column: span 2; }
  .sum-col-name { grid-column: span 4; }
  .sum-col-age { grid-column: span 1; }
  .sum-col-gender { grid-column: span 1; }
  .sum-col-room { grid-column: span 1; }
  .sum-col-date { grid-column: span 2; }
  .sum-col-doa { grid-column: span 2; }
  .sum-col-doatime { grid-column: span 1; }
  .sum-col-dod { grid-column: span 2; }
  .sum-col-dodtime { grid-column: span 1; }
  .sum-col-surg { grid-column: span 2; }
  .sum-col-review { grid-column: span 2; }
  .sum-col-doc { grid-column: span 4; }
  .sum-col-type { grid-column: span 4; }
  .sum-col-heading { grid-column: span 2; }
  .sum-col-address { grid-column: span 2; }

  @media (max-width: 1024px) and (min-width: 641px) {
    .sum-patient-grid {
      grid-template-columns: repeat(6, 1fr) !important;
      gap: 12px 14px !important;
    }
    .sum-col-ip { grid-column: span 3 !important; }
    .sum-col-uhid { grid-column: span 3 !important; }
    .sum-col-name { grid-column: span 4 !important; }
    .sum-col-age { grid-column: span 1 !important; }
    .sum-col-gender { grid-column: span 1 !important; }
    .sum-col-room { grid-column: span 2 !important; }
    .sum-col-date { grid-column: span 2 !important; }
    .sum-col-doa { grid-column: span 2 !important; }
    .sum-col-doatime { grid-column: span 1 !important; }
    .sum-col-dod { grid-column: span 2 !important; }
    .sum-col-dodtime { grid-column: span 1 !important; }
    .sum-col-surg { grid-column: span 2 !important; }
    .sum-col-review { grid-column: span 2 !important; }
    .sum-col-doc { grid-column: span 3 !important; }
    .sum-col-type { grid-column: span 3 !important; }
    .sum-col-heading { grid-column: span 3 !important; }
    .sum-col-address { grid-column: span 3 !important; }
  }

  @media (max-width: 640px) {
    .sum-patient-grid {
      grid-template-columns: repeat(2, 1fr) !important;
      gap: 12px 10px !important;
    }
    .sum-col-ip { grid-column: span 2 !important; }
    .sum-col-uhid { grid-column: span 2 !important; }
    .sum-col-name { grid-column: span 2 !important; }
    .sum-col-age { grid-column: span 1 !important; }
    .sum-col-gender { grid-column: span 1 !important; }
    .sum-col-room { grid-column: span 1 !important; }
    .sum-col-date { grid-column: span 1 !important; }
    .sum-col-doa { grid-column: span 1 !important; }
    .sum-col-doatime { grid-column: span 1 !important; }
    .sum-col-dod { grid-column: span 1 !important; }
    .sum-col-dodtime { grid-column: span 1 !important; }
    .sum-col-surg { grid-column: span 1 !important; }
    .sum-col-review { grid-column: span 1 !important; }
    .sum-col-doc { grid-column: span 2 !important; }
    .sum-col-type { grid-column: span 2 !important; }
    .sum-col-heading { grid-column: span 2 !important; }
    .sum-col-address { grid-column: span 2 !important; }
  }

  /* Responsive Actions & Buttons */
  @media (max-width: 640px) {
    .sum-submit-actions {
      width: 100% !important;
      display: flex !important;
      gap: 8px !important;
    }
    .sum-submit-actions button {
      flex: 1 !important;
      justify-content: center !important;
    }
  }

  /* Responsive Archive Filters */
  .sum-filter-grid-1 {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 12px 14px;
    margin-bottom: 12px;
  }
  .sum-filter-grid-2 {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 12px 14px;
  }
  .sum-fg1-from { grid-column: span 2; }
  .sum-fg1-to { grid-column: span 2; }
  .sum-fg1-type { grid-column: span 3; }
  .sum-fg1-status { grid-column: span 2; }
  .sum-fg1-actions { grid-column: span 3; display: flex; align-items: flex-end; gap: 8px; }

  .sum-fg2-patient { grid-column: span 3; }
  .sum-fg2-doc { grid-column: span 3; }
  .sum-fg2-uhid { grid-column: span 3; }
  .sum-fg2-ip { grid-column: span 3; }

  @media (max-width: 1024px) and (min-width: 641px) {
    .sum-filter-grid-1 {
      grid-template-columns: repeat(6, 1fr) !important;
    }
    .sum-fg1-from { grid-column: span 3 !important; }
    .sum-fg1-to { grid-column: span 3 !important; }
    .sum-fg1-type { grid-column: span 3 !important; }
    .sum-fg1-status { grid-column: span 3 !important; }
    .sum-fg1-actions { grid-column: span 6 !important; }

    .sum-filter-grid-2 {
      grid-template-columns: repeat(6, 1fr) !important;
    }
    .sum-fg2-patient { grid-column: span 3 !important; }
    .sum-fg2-doc { grid-column: span 3 !important; }
    .sum-fg2-uhid { grid-column: span 3 !important; }
    .sum-fg2-ip { grid-column: span 3 !important; }
  }

  @media (max-width: 640px) {
    .sum-filter-grid-1 {
      grid-template-columns: 1fr !important;
      gap: 10px !important;
    }
    .sum-fg1-from, .sum-fg1-to, .sum-fg1-type, .sum-fg1-status, .sum-fg1-actions {
      grid-column: span 1 !important;
      width: 100% !important;
    }
    .sum-fg1-actions {
      display: flex !important;
      flex-direction: row !important;
      gap: 8px !important;
    }
    .sum-fg1-actions button {
      flex: 1 !important;
    }
    .sum-filter-grid-2 {
      grid-template-columns: 1fr !important;
      gap: 10px !important;
    }
    .sum-fg2-patient, .sum-fg2-uhid, .sum-fg2-ip, .sum-fg2-doc {
      grid-column: span 1 !important;
      width: 100% !important;
    }
  }
`;

/* ─── Utility styles ─────────────────────────────────────────────────────── */
const S = {
  inner: {
    maxWidth: 1440,
    width: "100%",
    boxSizing: "border-box",
    margin: "0 auto",
    paddingBottom: 50,
    paddingLeft: 8,
    paddingRight: 8,
  },

  /* Header */
  topBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    padding: "16px 24px",
    background: "#ffffff",
    borderRadius: 14,
    border: "1px solid #e2e8f0",
    boxShadow: "0 4px 20px -2px rgba(15, 23, 42, 0.05)",
  },
  pageTitle: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    fontSize: 22,
    fontWeight: 800,
    color: "#0f172a",
    letterSpacing: "-0.4px",
    margin: 0,
  },
  titleIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    background: "linear-gradient(135deg, #0d9488 0%, #0284c7 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    boxShadow: "0 6px 16px -2px rgba(13, 148, 136, 0.35)",
  },
  datePill: {
    display: "flex",
    alignItems: "center",
    gap: 7,
    background: "#f8fafc",
    color: "#334155",
    border: "1.5px solid #e2e8f0",
    borderRadius: 30,
    padding: "7px 16px",
    fontSize: 13,
    fontWeight: 700,
    boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
  },

  /* Edit banner */
  editBanner: {
    background: "linear-gradient(90deg, #eff6ff 0%, #f0fdfa 100%)",
    border: "1.5px solid #93c5fd",
    borderRadius: 12,
    padding: "12px 20px",
    marginBottom: 20,
    display: "flex",
    alignItems: "center",
    gap: 12,
    fontSize: 13.5,
    color: "#1e3a8a",
    fontWeight: 600,
    boxShadow: "0 2px 8px rgba(37, 99, 235, 0.08)",
  },

  /* Card */
  card: {
    background: "#ffffff",
    borderRadius: 14,
    border: "1px solid #e2e8f0",
    boxShadow: "0 4px 20px -4px rgba(15, 23, 42, 0.05)",
    marginBottom: 22,
    overflow: "hidden",
  },
  cardHead: {
    padding: "13px 22px",
    background: "linear-gradient(90deg, #f8fafc 0%, #ffffff 100%)",
    borderBottom: "1px solid #e2e8f0",
    display: "flex",
    alignItems: "center",
    gap: 10,
    fontSize: 12.5,
    fontWeight: 800,
    textTransform: "uppercase",
    letterSpacing: "0.8px",
    color: "#0f766e",
  },
  cardHeadBar: {
    width: 4,
    height: 16,
    borderRadius: 2,
    background: "linear-gradient(#0d9488, #0284c7)",
  },
  cardBody: { padding: "20px 22px" },

  /* Compact grid */
  grid: (cols) => ({
    display: "grid",
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    gap: "14px 16px",
    marginBottom: 16,
  }),

  /* Inputs & Selects */
  inp: {
    height: 38,
    padding: "0 12px",
    fontSize: 13,
    fontWeight: 500,
    color: "#0f172a",
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: 8,
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    fontFamily: "inherit",
    transition: "all 0.18s ease",
  },
  sel: {
    height: 38,
    padding: "0 30px 0 12px",
    fontSize: 13,
    fontWeight: 500,
    color: "#0f172a",
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: 8,
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    fontFamily: "inherit",
    cursor: "pointer",
    appearance: "none",
    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%230f766e' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
    backgroundPosition: "right 10px center",
    backgroundRepeat: "no-repeat",
    backgroundSize: "1.1em",
    transition: "all 0.18s ease",
  },
  lbl: {
    fontSize: 11,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    color: "#475569",
    marginBottom: 5,
    display: "flex",
    alignItems: "center",
    gap: 5,
  },
  fld: { display: "flex", flexDirection: "column", minWidth: 0 },

  /* Search button inside input block */
  searchMicroBtn: {
    height: 32,
    padding: "0 12px",
    fontSize: 12,
    fontWeight: 700,
    background: "linear-gradient(135deg, #0d9488 0%, #0284c7 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    boxShadow: "0 2px 6px rgba(13, 148, 136, 0.25)",
    transition: "all 0.15s ease",
  },

  /* Notes layout */
  notesLayout: {
    display: "grid",
    gridTemplateColumns: "280px minmax(0, 1fr)",
    gap: 22,
    marginBottom: 24,
    alignItems: "start",
    maxWidth: "100%",
    boxSizing: "border-box",
  },

  /* Sidebar */
  sidebar: {
    background: "#ffffff",
    borderRadius: 14,
    border: "1px solid #e2e8f0",
    boxShadow: "0 4px 20px -4px rgba(15, 23, 42, 0.05)",
    overflow: "hidden",
    position: "sticky",
    top: 16,
    maxHeight: "calc(100vh - 40px)",
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
  },
  sidebarHead: {
    padding: "14px 18px",
    background: "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)",
    fontSize: 12,
    fontWeight: 800,
    textTransform: "uppercase",
    letterSpacing: "0.8px",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    boxShadow: "0 2px 6px rgba(13, 148, 136, 0.2)",
  },
  sidebarItem: (active, isFilled = true) => ({
    padding: "10px 14px",
    cursor: "pointer",
    fontSize: 12,
    fontWeight: active ? 700 : 600,
    color: active ? "#0f766e" : "#334155",
    background: active
      ? isFilled
        ? "linear-gradient(90deg, rgba(13, 148, 136, 0.12) 0%, rgba(13, 148, 136, 0.04) 100%)"
        : "linear-gradient(90deg, #fee2e2 0%, #fef2f2 100%)"
      : !isFilled
        ? "#fee2e2"
        : "transparent",
    borderLeft: `4px solid ${active ? "#0d9488" : "transparent"}`,
    borderBottom: `1px solid ${!isFilled ? "#fecaca" : "#f1f5f9"}`,
    transition: "all 0.15s ease",
    lineHeight: 1.4,
    display: "flex",
    alignItems: "center",
    gap: 8,
  }),

  /* Notes main area */
  notesCard: {
    background: "#ffffff",
    borderRadius: 14,
    border: "1px solid #e2e8f0",
    boxShadow: "0 4px 20px -4px rgba(15, 23, 42, 0.05)",
    padding: 22,
    display: "flex",
    flexDirection: "column",
    gap: 16,
    width: "100%",
    minWidth: 0,
    boxSizing: "border-box",
  },
  notesActiveLabel: {
    fontSize: 15,
    fontWeight: 800,
    color: "#0f766e",
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  textarea: {
    width: "100%",
    boxSizing: "border-box",
    minHeight: 540,
    resize: "vertical",
    padding: "16px 18px",
    fontSize: 14,
    color: "#0f172a",
    background: "#ffffff",
    border: "1.5px solid #cbd5e1",
    borderRadius: 10,
    outline: "none",
    fontFamily: "inherit",
    lineHeight: 1.7,
    transition: "all 0.18s ease",
  },
  notesToolbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "8px 12px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    gap: 10,
    flexWrap: "wrap",
  },
  boldBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 12px",
    fontSize: 12,
    fontWeight: 700,
    color: "#0f172a",
    background: "#ffffff",
    border: "1.5px solid #cbd5e1",
    borderRadius: 7,
    cursor: "pointer",
    boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
    transition: "all 0.15s ease",
  },
  caseMenuItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    padding: "7px 12px",
    borderRadius: 6,
    border: "none",
    background: "transparent",
    cursor: "pointer",
    textAlign: "left",
    transition: "background 0.15s ease",
  },
  micBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 13px",
    fontSize: 12,
    fontWeight: 700,
    color: "#0f766e",
    background: "#f0fdf4",
    border: "1.5px solid #86efac",
    borderRadius: 7,
    cursor: "pointer",
    boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
    transition: "all 0.15s ease",
  },
  micBtnActive: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 13px",
    fontSize: 12,
    fontWeight: 700,
    color: "#b91c1c",
    background: "#fef2f2",
    border: "1.5px solid #f87171",
    borderRadius: 7,
    cursor: "pointer",
    boxShadow: "0 0 0 3px rgba(239,68,68,0.25)",
    transition: "all 0.15s ease",
  },
  aiBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 13px",
    fontSize: 12,
    fontWeight: 700,
    color: "#4338ca",
    background: "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)",
    border: "1.5px solid #a5b4fc",
    borderRadius: 7,
    cursor: "pointer",
    boxShadow: "0 1px 3px rgba(79, 70, 229, 0.12)",
    transition: "all 0.15s ease",
  },
  undoBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 5,
    padding: "6px 11px",
    fontSize: 12,
    fontWeight: 600,
    color: "#475569",
    background: "#ffffff",
    border: "1.5px solid #cbd5e1",
    borderRadius: 7,
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  listeningBanner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "8px 14px",
    background: "#fef2f2",
    border: "1.5px solid #fca5a5",
    borderRadius: 8,
    fontSize: 12,
    color: "#991b1b",
    fontWeight: 600,
    boxShadow: "0 2px 6px rgba(239, 68, 68, 0.08)",
  },
  pulsingDot: {
    width: 9,
    height: 9,
    borderRadius: "50%",
    backgroundColor: "#ef4444",
    display: "inline-block",
    boxShadow: "0 0 0 2px rgba(239,68,68,0.4)",
  },
  toolbarHint: {
    fontSize: 11.5,
    color: "#64748b",
  },
  tabGroup: {
    display: "flex",
    alignItems: "center",
    background: "#e2e8f0",
    padding: 3,
    borderRadius: 8,
    gap: 2,
  },
  tabBtn: {
    padding: "5px 14px",
    fontSize: 12,
    fontWeight: 600,
    color: "#64748b",
    background: "transparent",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  tabBtnActive: {
    padding: "5px 14px",
    fontSize: 12,
    fontWeight: 700,
    color: "#0f766e",
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: 6,
    cursor: "pointer",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  previewBox: {
    width: "100%",
    boxSizing: "border-box",
    minHeight: 540,
    padding: "18px 20px",
    fontSize: 14,
    color: "#0f172a",
    background: "#ffffff",
    border: "1.5px solid #e2e8f0",
    borderRadius: 10,
    lineHeight: 1.7,
    overflowY: "auto",
    whiteSpace: "pre-wrap",
    boxShadow: "inset 0 1px 3px rgba(0,0,0,0.03)",
  },

  /* Action row */
  actionRow: { display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" },
  outBtn: (color) => ({
    padding: "7px 15px",
    fontSize: 12,
    fontWeight: 700,
    border: `1.5px solid ${color}`,
    color: color,
    background: "#ffffff",
    borderRadius: 8,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
    transition: "all 0.15s ease",
  }),

  /* Primary/variant buttons */
  btn: (v = "primary") => {
    const map = {
      primary: {
        bg: "linear-gradient(135deg, #0d9488 0%, #0284c7 100%)",
        color: "#ffffff",
        shadow: "0 4px 14px rgba(13, 148, 136, 0.3)",
      },
      danger: {
        bg: "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)",
        color: "#ffffff",
        shadow: "0 4px 14px rgba(220, 38, 38, 0.3)",
      },
      success: {
        bg: "linear-gradient(135deg, #16a34a 0%, #22c55e 100%)",
        color: "#ffffff",
        shadow: "0 4px 14px rgba(22, 163, 74, 0.3)",
      },
      ghost: {
        bg: "#0f172a",
        color: "#ffffff",
        shadow: "0 2px 8px rgba(15, 23, 42, 0.15)",
      },
    };
    const s = map[v] || map.primary;
    return {
      padding: "9px 22px",
      fontSize: 13,
      fontWeight: 700,
      background: s.bg,
      color: s.color,
      border: "none",
      borderRadius: 8,
      cursor: "pointer",
      boxShadow: s.shadow,
      display: "inline-flex",
      alignItems: "center",
      gap: 7,
      transition: "all 0.15s ease",
    };
  },

  /* Table */
  tableWrap: {
    background: "#ffffff",
    borderRadius: 14,
    border: "1px solid #e2e8f0",
    boxShadow: "0 4px 20px -4px rgba(15, 23, 42, 0.05)",
    overflow: "hidden",
    marginTop: 28,
  },
  tableHead: {
    padding: "16px 22px",
    background: "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    boxShadow: "0 2px 6px rgba(13, 148, 136, 0.2)",
  },
  tableTitle: { fontSize: 15, fontWeight: 800, color: "#ffffff", display: "flex", alignItems: "center", gap: 10, letterSpacing: "-0.2px" },
  tableCount: { fontSize: 12, color: "#ffffff", fontWeight: 700, background: "rgba(255,255,255,0.22)", padding: "3px 12px", borderRadius: 20 },
  filterBar: {
    padding: "16px 20px",
    background: "#f8fafc",
    borderBottom: "1px solid #e2e8f0",
  },
  filterGrid: {
    display: "grid",
    gridTemplateColumns: "1.2fr 1.2fr 1.8fr 1.6fr 1.2fr auto auto",
    gap: "12px 14px",
    alignItems: "end",
    marginBottom: 12,
  },
  filterGrid2: {
    display: "grid",
    gridTemplateColumns: "1.5fr 1.5fr 1fr",
    gap: "12px 14px",
    alignItems: "end",
  },
  th: {
    padding: "12px 16px",
    fontSize: 11,
    fontWeight: 800,
    textTransform: "uppercase",
    letterSpacing: "0.8px",
    color: "#475569",
    background: "#f1f5f9",
    borderBottom: "2px solid #cbd5e1",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "12px 16px",
    fontSize: 13,
    color: "#0f172a",
    borderBottom: "1px solid #e2e8f0",
    verticalAlign: "middle",
  },

  /* Status badge */
  badge: (ok, deleted) => ({
    display: "inline-flex",
    alignItems: "center",
    gap: 5,
    padding: "4px 11px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 700,
    background: deleted ? "#fef2f2" : ok ? "#f0fdf4" : "#fffbeb",
    color: deleted ? "#dc2626" : ok ? "#15803d" : "#b45309",
    border: `1.5px solid ${deleted ? "#fecaca" : ok ? "#86efac" : "#fde68a"}`,
    letterSpacing: "0.2px",
  }),
  dot: (ok, deleted) => ({
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: deleted ? "#dc2626" : ok ? "#16a34a" : "#d97706",
  }),

  /* Modals */
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(6px)",
    zIndex: 1050,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  modalBox: {
    background: "#ffffff",
    borderRadius: 16,
    width: "min(720px, 94vw)",
    maxHeight: "86vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 25px 60px -15px rgba(15, 23, 42, 0.35)",
    overflow: "hidden",
    border: "1px solid #e2e8f0",
  },
  modalHead: {
    padding: "16px 22px",
    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexShrink: 0,
  },
  modalTitle: { fontSize: 15, fontWeight: 800, color: "#ffffff", display: "flex", alignItems: "center", gap: 10, letterSpacing: "-0.2px" },
  modalClose: {
    width: 30,
    height: 30,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.12)",
    border: "none",
    color: "#ffffff",
    cursor: "pointer",
    fontSize: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background 0.15s ease",
  },
  modalBody: { padding: 22, overflowY: "auto", flexGrow: 1 },
  modalFoot: {
    padding: "16px 22px",
    borderTop: "1px solid #e2e8f0",
    background: "#f8fafc",
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 12,
    flexShrink: 0,
  },
  invCard: (sel, warn) => ({
    borderRadius: 10,
    padding: "13px 16px",
    marginBottom: 10,
    cursor: "pointer",
    border: sel
      ? "2px solid #0d9488"
      : warn
        ? "2px solid #d97706"
        : "1.5px solid #e2e8f0",
    background: sel ? "#f0fdfa" : warn ? "#fffbeb" : "#ffffff",
    boxShadow: sel ? "0 2px 8px rgba(13, 148, 136, 0.12)" : "0 1px 3px rgba(0,0,0,0.02)",
    transition: "all 0.16s ease",
  }),

  /* Table action button icon */
  actionBtn: (color = "#0d9488") => ({
    background: "#ffffff",
    border: "1.5px solid #cbd5e1",
    color: color,
    width: 34,
    height: 34,
    borderRadius: 8,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
    transition: "all 0.15s ease",
  }),
};

/* ─── Tiny helpers ───────────────────────────────────────────────────────── */
const Fld = ({ label, children, style, className }) => (
  <div style={{ ...S.fld, ...style }} className={className || ""}>
    <span style={S.lbl}>{label}</span>
    {children}
  </div>
);

const CInp = ({ style, ...props }) => (
  <input
    style={{ ...S.inp, ...style }}
    onFocus={(e) => {
      e.target.style.borderColor = T.teal;
      e.target.style.boxShadow = `0 0 0 3px ${T.tealGlow || "rgba(13, 148, 136, 0.16)"}`;
    }}
    onBlur={(e) => {
      e.target.style.borderColor = "#cbd5e1";
      e.target.style.boxShadow = "none";
    }}
    {...props}
  />
);

/* ─── fieldsData array helpers ───────────────────────────────────────────── */
const getFieldValue = (fieldsData, key) => {
  if (!Array.isArray(fieldsData)) return "";
  const entry = fieldsData.find((f) => f.key === key);
  return entry ? entry.value : "";
};
const setFieldValue = (fieldsData, key, value) => {
  const arr = Array.isArray(fieldsData) ? fieldsData : [];
  const idx = arr.findIndex((f) => f.key === key);
  if (idx === -1) return [...arr, { key, value }];
  const next = [...arr];
  next[idx] = { ...next[idx], value };
  return next;
};
const normalizeFieldsData = (fd) => {
  if (Array.isArray(fd)) return fd;
  if (fd && typeof fd === "object")
    return Object.entries(fd).map(([key, value]) => ({ key, value }));
  return [];
};
const sortFieldsDataByUiOrder = (fieldsArr, orderArr) => {
  if (!Array.isArray(fieldsArr) || fieldsArr.length <= 1) return fieldsArr || [];
  const orderList = Array.isArray(orderArr) && orderArr.length > 0 ? orderArr : [];
  if (orderList.length === 0) return fieldsArr;

  const orderMap = new Map();
  orderList.forEach((name, idx) => {
    if (name) {
      orderMap.set(String(name).trim().toUpperCase(), idx);
    }
  });

  return [...fieldsArr].sort((a, b) => {
    const keyA = String(a?.key || "").trim().toUpperCase();
    const keyB = String(b?.key || "").trim().toUpperCase();
    const idxA = orderMap.has(keyA) ? orderMap.get(keyA) : 99999;
    const idxB = orderMap.has(keyB) ? orderMap.get(keyB) : 99999;
    return idxA - idxB;
  });
};

const formatDisplayDate = (d) => {
  if (!d) return "—";
  if (typeof d === "string") {
    const s = d.trim();
    if (!s) return "—";
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) return s;
    if (/^\d{2}-\d{2}-\d{4}$/.test(s)) return s.replace(/-/g, "/");
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
      const [y, m, day] = s.slice(0, 10).split("-");
      return `${day}/${m}/${y}`;
    }
  }
  try {
    const dt = new Date(d);
    if (!isNaN(dt.getTime())) {
      return dt.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    }
  } catch { }
  return String(d);
};

const buildDoaDodText = (doa, doaTime, dod, dodTime) => {
  const dStr = formatDisplayDate(doa);
  const tStr = doaTime ? String(doaTime).trim() : "";
  const dodStr = formatDisplayDate(dod);
  const dodTStr = dodTime ? String(dodTime).trim() : "";
  const doaLine = `DOA : ${dStr} ${tStr}`.trim();
  const dodLine = `DOD : ${dodStr} ${dodTStr}`.trim();
  return `${doaLine}\n${dodLine}`;
};

const formatDoaDodWithExtras = (existingVal, doa, doaTime, dod, dodTime, defVal = "") => {
  const autoText = buildDoaDodText(doa, doaTime, dod, dodTime);
  const text = (existingVal || defVal || "").trim();
  if (!text) return autoText;
  const lines = text.split("\n");
  const extraLines = lines.filter(
    (l) => !/^DOA\s*:/i.test(l.trim()) && !/^DOD\s*:/i.test(l.trim())
  );
  if (extraLines.length > 0) {
    return `${autoText}\n${extraLines.join("\n")}`.trim();
  }
  return autoText;
};

const calculateNextReviewDate = (dodValue, interval) => {
  if (!dodValue || !interval) return "";
  const raw = String(dodValue).trim();
  let year;
  let monthIdx;
  let day;

  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const dmyMatch = raw.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);

  if (isoMatch) {
    year = Number(isoMatch[1]);
    monthIdx = Number(isoMatch[2]) - 1;
    day = Number(isoMatch[3]);
  } else if (dmyMatch) {
    day = Number(dmyMatch[1]);
    monthIdx = Number(dmyMatch[2]) - 1;
    year = Number(dmyMatch[3]);
  } else {
    const parsed = new Date(raw);
    if (isNaN(parsed.getTime())) return "";
    year = parsed.getFullYear();
    monthIdx = parsed.getMonth();
    day = parsed.getDate();
  }

  const dt = new Date(year, monthIdx, day);
  if (isNaN(dt.getTime())) return "";

  if (interval === "1W") {
    dt.setDate(dt.getDate() + 7);
  } else if (interval === "2W") {
    dt.setDate(dt.getDate() + 14);
  } else if (interval === "1M") {
    const origDay = dt.getDate();
    dt.setDate(1);
    dt.setMonth(dt.getMonth() + 1);
    const maxDay = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
    dt.setDate(Math.min(origDay, maxDay));
  } else {
    return "";
  }

  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

/* ─── Doctor Name / ID Normalization Helpers ─────────────────────────────── */
const stripDrPrefix = (val) =>
  String(val || "").trim().replace(/^(?:DR\.\s*|DR\s+)+/i, "").trim();

const hasDuplicateDrPrefix = (val) =>
  /^(?:DR\.\s*|DR\s+){2,}/i.test(String(val || "").trim());

const isLikelyEmpId = (val) => {
  const clean = stripDrPrefix(val);
  if (!clean) return false;
  return /\d/.test(clean) && !/\s/.test(clean);
};

const formatExplainedByName = (name) => {
  const upper = String(name || "").trim().toUpperCase();
  if (!upper) return "";
  const stripped = upper.replace(/^(?:DR\.\s*|DR\s+)+/i, "").trim();
  return stripped ? `DR. ${stripped}` : upper;
};

const resolveDoctorNameFromSources = (val, doctorsList = [], empMap = {}) => {
  const str = String(val || "").trim();
  if (!str) return "";
  const clean = stripDrPrefix(str);
  const cleanUpper = clean.toUpperCase();
  const strUpper = str.toUpperCase();
  const docMatch = (doctorsList || []).find((d) => {
    const empId = String(d.employeeId || "").trim().toUpperCase();
    const empName = (d.employeeName || "").trim().toUpperCase();
    return (
      (empId && (empId === strUpper || empId === cleanUpper)) ||
      (empName && (empName === strUpper || stripDrPrefix(empName).toUpperCase() === cleanUpper))
    );
  });
  if (docMatch && docMatch.employeeName) {
    return docMatch.employeeName.trim().toUpperCase();
  }
  const mapHit = empMap[clean] || empMap[cleanUpper] || empMap[str];
  if (mapHit && mapHit !== "Unknown") {
    return String(mapHit).trim().toUpperCase();
  }
  return "";
};

/* ─── Radiology / Investigation HTML-to-Text Formatter ───────────────────── */
const formatRadiologyText = (raw) => {
  if (raw == null) return "";
  const input = String(raw);
  if (!input.trim()) return "";

  const hasHtml = /<\/?[a-z][\s\S]*?>/i.test(input);
  let text = "";

  if (!hasHtml) {
    const tmp = document.createElement("textarea");
    tmp.innerHTML = input;
    text = tmp.value;
  } else {
    const container = document.createElement("div");
    container.innerHTML = input;

    const BLOCK_TAGS = new Set([
      "DIV", "P", "H1", "H2", "H3", "H4", "H5", "H6",
      "SECTION", "ARTICLE", "HEADER", "FOOTER", "BLOCKQUOTE",
      "UL", "OL", "TR", "PRE",
    ]);

    const parts = [];
    const ensureNewline = () => {
      const joined = parts.join("");
      if (joined && !joined.endsWith("\n")) {
        parts.push("\n");
      }
    };

    const walk = (node, listContext = null) => {
      if (node.nodeType === 3) {
        const inPre = listContext?.inPre;
        const val = inPre
          ? node.nodeValue.replace(/\u00A0/g, " ")
          : node.nodeValue.replace(/[\r\n\t\u00A0 ]+/g, " ");
        if (val) {
          const joined = parts.join("");
          if ((!joined || joined.endsWith("\n")) && val.trim() === "") return;
          parts.push(!joined || joined.endsWith("\n") ? val.replace(/^ +/, "") : val);
        }
        return;
      }

      if (node.nodeType !== 1) return;
      const tag = node.tagName.toUpperCase();

      if (tag === "BR") {
        parts.push("\n");
        return;
      }

      if (tag === "LI") {
        ensureNewline();
        const prefix =
          listContext?.type === "OL"
            ? `${listContext.nextIndex()}. `
            : "• ";
        const childPartsStart = parts.length;
        Array.from(node.childNodes).forEach((child) => walk(child, listContext));
        const liContent = parts.slice(childPartsStart).join("").trim();
        parts.length = childPartsStart;
        if (liContent) {
          const alreadyBulleted = /^[•*-]\s/.test(liContent) && prefix === "• ";
          parts.push(alreadyBulleted ? liContent : `${prefix}${liContent}`);
          parts.push("\n");
        }
        return;
      }

      if (tag === "TD" || tag === "TH") {
        const prevEl = node.previousElementSibling;
        if (prevEl && (prevEl.tagName === "TD" || prevEl.tagName === "TH")) {
          parts.push(" | ");
        }
        Array.from(node.childNodes).forEach((child) => walk(child, listContext));
        return;
      }

      const isBlock = BLOCK_TAGS.has(tag);
      if (isBlock) ensureNewline();

      let nextCtx = listContext;
      if (tag === "OL") {
        let idx = 0;
        nextCtx = { ...listContext, type: "OL", nextIndex: () => ++idx };
      } else if (tag === "UL") {
        nextCtx = { ...listContext, type: "UL" };
      } else if (tag === "PRE") {
        nextCtx = { ...listContext, inPre: true };
      }

      Array.from(node.childNodes).forEach((child) => walk(child, nextCtx));

      if (isBlock) ensureNewline();
    };

    Array.from(container.childNodes).forEach((child) => walk(child, null));
    text = parts.join("");
  }

  return text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) =>
      line
        .replace(/[\t\u00A0 ]+/g, " ")
        .replace(/^ +| +$/g, "")
        .replace(/^[•\u2022]\s*/, "• ")
    )
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};

/* ─── Dynamic Heading Options & Review Date Helpers ─────────────────────── */
const ADVICE_REVIEW_PREFIX = "மறு பரிசோதனைக்கு வரும் தேதி :";
const ADVICE_REVIEW_REGEX = /^மறு பரிசோதனைக்கு வரும் தேதி\s*:/;

const isAdviceOnDischargeField = (fieldName) =>
  String(fieldName || "").trim().toUpperCase() === "ADVICE ON DISCHARGE";

const normalizeDefaultOptions = (rawOpts) => {
  if (!Array.isArray(rawOpts)) return [];
  return rawOpts
    .map((item, idx) => {
      if (typeof item === "string") {
        const val = item.trim();
        return val ? { id: `opt_${idx + 1}`, label: val, text: val } : null;
      }
      if (item && typeof item === "object") {
        const label = String(item.label || "").trim();
        const text = String(item.text || item.value || "").trim();
        if (!label && !text) return null;
        return {
          id: String(item.id || `opt_${idx + 1}`).trim(),
          label: label || text,
          text: text || label,
        };
      }
      return null;
    })
    .filter(Boolean);
};

const formatAdviceReviewLine = (nextReviewDate) => {
  const dateStr = nextReviewDate ? formatDisplayDate(nextReviewDate) : "";
  return dateStr && dateStr !== "—"
    ? `${ADVICE_REVIEW_PREFIX} ${dateStr}`
    : ADVICE_REVIEW_PREFIX;
};

const extractNonOptionText = (text, optionsList = []) => {
  if (!text) return "";
  const optionTexts = new Set(
    (optionsList || []).map((o) => String(o.text || "").trim()).filter(Boolean)
  );
  const lines = String(text).split("\n");
  const kept = lines.filter((rawLine) => {
    const line = rawLine.trim();
    const withoutBullet = line.replace(/^[•*-]\s*/, "").trim();
    if (optionTexts.has(line) || optionTexts.has(withoutBullet)) return false;
    return true;
  });
  // Trim only leading/trailing empty lines so internal spacing is preserved
  while (kept.length && !kept[0].trim()) kept.shift();
  while (kept.length && !kept[kept.length - 1].trim()) kept.pop();
  return kept.join("\n");
};

const updateAdviceReviewDate = (existingText, nextReviewDate, onlyIfEmptyValue = false) => {
  const reviewLine = formatAdviceReviewLine(nextReviewDate);
  const text = String(existingText || "");
  if (!text.trim()) {
    return reviewLine;
  }
  const lines = text.split("\n");
  const idx = lines.findIndex((l) => ADVICE_REVIEW_REGEX.test(l.trim()));
  if (idx !== -1) {
    if (onlyIfEmptyValue) {
      const afterColon = lines[idx].replace(ADVICE_REVIEW_REGEX, "").trim();
      if (afterColon) return text;
    }
    lines[idx] = reviewLine;
    return lines.join("\n");
  }
  return `${text.trimEnd()}\n\n${reviewLine}`;
};

const buildTextWithSelectedOptions = ({
  selectedIds = [],
  optionsList = [],
  remainingText = "",
  nextReviewDate = "",
  ensureReviewDate = false,
}) => {
  const selectedOpts = (optionsList || []).filter((o) => selectedIds.includes(o.id));
  let optionBlock = "";
  if (selectedOpts.length === 1) {
    optionBlock = selectedOpts[0].text;
  } else if (selectedOpts.length > 1) {
    optionBlock = selectedOpts.map((o) => `• ${o.text}`).join("\n");
  }

  const trimmedRemaining = String(remainingText || "").trim();
  let combined = "";
  if (optionBlock && trimmedRemaining) {
    const needsBlankGap =
      ADVICE_REVIEW_REGEX.test(trimmedRemaining) ||
      /^DISCHARGE MEDICINES:/i.test(trimmedRemaining);
    combined = `${optionBlock}${needsBlankGap ? "\n\n" : "\n"}${trimmedRemaining}`;
  } else {
    combined = optionBlock || trimmedRemaining;
  }

  if (ensureReviewDate || ADVICE_REVIEW_REGEX.test(combined) || combined.split("\n").some((l) => ADVICE_REVIEW_REGEX.test(l.trim()))) {
    return updateAdviceReviewDate(combined, nextReviewDate);
  }
  return combined;
};

/* ─── Render Formatted/Bold Text Helper ──────────────────────────────────── */
const renderFormattedText = (text) => {
  if (text == null || text === "" || !String(text).trim()) return "\u00A0";
  const regex = /(\*\*[\s\S]+?\*\*|<b>[\s\S]*?<\/b>|<strong>[\s\S]*?<\/strong>)/gi;
  const parts = String(text).split(regex);

  return parts.map((part, index) => {
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={index} style={{ fontWeight: 700 }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    const bMatch = part.match(/^<b>([\s\S]*?)<\/b>$/i);
    if (bMatch) {
      return (
        <strong key={index} style={{ fontWeight: 700 }}>
          {bMatch[1]}
        </strong>
      );
    }
    const strongMatch = part.match(/^<strong>([\s\S]*?)<\/strong>$/i);
    if (strongMatch) {
      return (
        <strong key={index} style={{ fontWeight: 700 }}>
          {strongMatch[1]}
        </strong>
      );
    }
    return <span key={index}>{part}</span>;
  });
};

/* ─── Package.js style UI tokens & styling for Type Management ───────────── */
const pkgCss = {
  editBanner: {
    background: "linear-gradient(90deg, #0ea5e918, #0d948818)",
    border: "1px solid #0ea5e940",
    borderRadius: 10,
    padding: "10px 18px",
    marginBottom: 16,
    display: "flex",
    alignItems: "center",
    gap: 10,
    fontSize: 13.5,
    color: "#1E2D45",
    fontWeight: 500,
  },
  editBannerDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "#0ea5e9",
    flexShrink: 0,
  },
  card: {
    background: "#ffffff",
    borderRadius: 14,
    border: "1px solid #E2E8F0",
    boxShadow: "0 4px 18px rgba(10,22,40,.05)",
    marginBottom: 18,
    padding: "18px 22px",
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.8px",
    color: "#0d9488",
    marginBottom: 14,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  sectionLine: {
    width: 20,
    height: 3,
    borderRadius: 2,
    background: "linear-gradient(90deg, #0d9488, #0ea5e9)",
  },
  pickerPanel: {
    background: "#F8FAFC",
    border: "1.5px solid #E2E8F0",
    borderRadius: 12,
    padding: "16px",
    marginBottom: 18,
  },
  pickerTitle: {
    fontSize: 12,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.7px",
    color: "#0d9488",
    marginBottom: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  addSelectedBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "8px 18px",
    fontSize: 13,
    fontWeight: 600,
    background: "linear-gradient(135deg, #10B981, #34D399)",
    color: "#ffffff",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(0,0,0,.12)",
    whiteSpace: "nowrap",
  },
  itemsTable: {
    width: "100%",
    borderCollapse: "collapse",
    border: "1px solid #E2E8F0",
    borderRadius: 8,
    overflow: "hidden",
    marginTop: 8,
  },
  itemsTh: {
    padding: "9px 12px",
    fontSize: 11,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.7px",
    color: "#64748B",
    background: "#F1F5F9",
    borderBottom: "2px solid #E2E8F0",
    textAlign: "left",
  },
  itemsTd: {
    padding: "8px 12px",
    fontSize: 13,
    color: "#0F172A",
    borderBottom: "1px solid #E2E8F0",
    verticalAlign: "middle",
  },
  countBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    padding: "2px 10px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 700,
    background: "#0ea5e918",
    color: "#0284c7",
    border: "1px solid #0ea5e940",
  },
  statusBadge: (active = true) => ({
    display: "inline-flex",
    alignItems: "center",
    gap: 5,
    padding: "3px 10px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 700,
    background: active ? "#10B98118" : "#EF444418",
    color: active ? "#10B981" : "#EF4444",
    border: `1px solid ${active ? "#10B98140" : "#EF444440"}`,
  }),
  statusDot: (active = true) => ({
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: active ? "#10B981" : "#EF4444",
  }),
  btn: (variant = "primary") => {
    const map = {
      primary: {
        bg: "linear-gradient(135deg, #0d9488, #0ea5e9)",
        color: "#ffffff",
      },
      danger: {
        bg: "linear-gradient(135deg, #EF4444, #F87171)",
        color: "#ffffff",
      },
      success: {
        bg: "linear-gradient(135deg, #10B981, #34D399)",
        color: "#ffffff",
      },
      ghost: { bg: "#1E2D45", color: "#ffffff" },
    };
    const v = map[variant] || map.primary;
    return {
      padding: "8px 18px",
      fontSize: 13,
      fontWeight: 600,
      background: v.bg,
      color: v.color,
      border: "none",
      borderRadius: 9,
      cursor: "pointer",
      boxShadow: "0 2px 8px rgba(0,0,0,.12)",
      letterSpacing: "0.2px",
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
    };
  },
  smallBtn: (variant = "primary") => {
    const map = {
      primary: {
        bg: "linear-gradient(135deg, #0d9488, #0ea5e9)",
        color: "#ffffff",
      },
      danger: {
        bg: "linear-gradient(135deg, #EF4444, #F87171)",
        color: "#ffffff",
      },
      success: {
        bg: "linear-gradient(135deg, #10B981, #34D399)",
        color: "#ffffff",
      },
      ghost: { bg: "#1E2D45", color: "#ffffff" },
      outline: {
        bg: "#ffffff",
        color: "#64748B",
        border: "1px solid #CBD5E1",
      },
    };
    const v = map[variant] || map.primary;
    return {
      padding: "5px 12px",
      fontSize: 12,
      fontWeight: 600,
      background: v.bg,
      color: v.color,
      border: v.border || "none",
      borderRadius: 7,
      cursor: "pointer",
      boxShadow: v.border ? "none" : "0 2px 6px rgba(0,0,0,.10)",
      display: "inline-flex",
      alignItems: "center",
      gap: 4,
    };
  },
};

/* ─── Component ──────────────────────────────────────────────────────────── */
const Summary = () => {
  const currentDate = new Date().toLocaleDateString("en-GB");
  const [selectedField, setSelectedField] = useState("");
  const [summaries, setSummaries] = useState([]);
  const [summariesLoading, setSummariesLoading] = useState(false);
  const summariesReqIdRef = useRef(0);
  const navigate = useNavigate();
  const location = useLocation();
  const [showInvestigations, setShowInvestigations] = useState(false);
  const [investigations, setInvestigations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedInvestigations, setSelectedInvestigations] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingIpNo, setEditingIpNo] = useState(null);
  const [selectedDiseases, setSelectedDiseases] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [summaryTypeOptions, setSummaryTypeOptions] = useState([]);
  const [headingOptions, setHeadingOptions] = useState([]);
  const [empNameMap, setEmpNameMap] = useState({});
  const [actionsModalSummary, setActionsModalSummary] = useState(null);

  const resolveDoctorName = (val) =>
    resolveDoctorNameFromSources(val, doctors, empNameMap);

  const resolveEmpName = (id, serverName) => {
    if (serverName && serverName !== "Unknown") return serverName;
    if (!id) return "";
    const strId = String(id).trim();
    if (!strId) return "";
    // If strId contains numbers, lookup employee name
    if (/\d/.test(strId)) {
      const clean = stripDrPrefix(strId);
      const docMatch = doctors.find(
        (d) =>
          String(d.employeeId || "").trim().toUpperCase() === strId.toUpperCase() ||
          String(d.employeeId || "").trim().toUpperCase() === clean.toUpperCase() ||
          (d.employeeName && d.employeeName.trim().toUpperCase() === strId.toUpperCase())
      );
      if (docMatch && docMatch.employeeName) return docMatch.employeeName;
      return empNameMap[clean] || empNameMap[strId] || strId;
    }
    // If alphabets, display as it is
    return strId;
  };

  // Summary Type Management state (same UI like Package.js)
  const [showManageSummaryTypeModal, setShowManageSummaryTypeModal] = useState(false);
  const [typeSearchFilter, setTypeSearchFilter] = useState("");
  const [showTypeFormModal, setShowTypeFormModal] = useState(false);
  const [isEditTypeMode, setIsEditTypeMode] = useState(false);
  const [editingTypeNo, setEditingTypeNo] = useState(null);
  const [typeFormData, setTypeFormData] = useState({
    summaryType: "",
    headings: [],
  });
  const [savingType, setSavingType] = useState(false);
  const [selectedHeadingToPick, setSelectedHeadingToPick] = useState("");
  const [headingPickerSearch, setHeadingPickerSearch] = useState("");
  const [viewTypeObj, setViewTypeObj] = useState(null);
  const [editingHeadingDefaultIndex, setEditingHeadingDefaultIndex] = useState(null);
  const [tempDefaultValue, setTempDefaultValue] = useState("");
  const [tempDefaultOptions, setTempDefaultOptions] = useState([]);
  const [newOptLabel, setNewOptLabel] = useState("");
  const [newOptText, setNewOptText] = useState("");
  const [editingOptIdx, setEditingOptIdx] = useState(null);

  // Heading Master Management state (Add, Edit, Delete)
  const [showManageHeadingModal, setShowManageHeadingModal] = useState(false);
  const [headingInput, setHeadingInput] = useState("");
  const [editingHeading, setEditingHeading] = useState(null);
  const [headingSearchFilter, setHeadingSearchFilter] = useState("");
  const [savingHeading, setSavingHeading] = useState(false);

  // Consultant section doctors picker state
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [doctorSearchQuery, setDoctorSearchQuery] = useState("");

  const [showMedicines, setShowMedicines] = useState(false);
  const [medicines, setMedicines] = useState([]);
  const [selectedMedicines, setSelectedMedicines] = useState([]);
  const [medicinesLoading, setMedicinesLoading] = useState(false);
  const [medicineModalType, setMedicineModalType] = useState("");
  const HMSURL = process.env.REACT_APP_BACKEND_HMS_BASE_URL;
  let allowedActions = [];
  try {
    const rawActions = localStorage.getItem("allowedActions");
    allowedActions = rawActions ? JSON.parse(rawActions) : [];
    if (!Array.isArray(allowedActions)) allowedActions = [];
  } catch (e) {
    allowedActions = [];
  }
  const canEdit = allowedActions.includes("HMS-P-SUME-RW");
  const canDelete = allowedActions.includes("HMS-P-SUMD-RW");
  const canPrelimApprove = allowedActions.includes("HMS-P-SUMPA-RW");
  const canApprove = allowedActions.includes("HMS-P-SUMA-RW");
  const canRevertApproval = allowedActions.includes("HMS-P-SUMRA-RW");

  const [revertApprovalTarget, setRevertApprovalTarget] = useState(null);
  const [revertFinalChecked, setRevertFinalChecked] = useState(false);
  const [revertPrelimChecked, setRevertPrelimChecked] = useState(false);
  const [revertingApproval, setRevertingApproval] = useState(false);

  const [noteFields, setNoteFields] = useState([]);
  const [sidebarSearch, setSidebarSearch] = useState("");

  const emptyForm = {
    date: "",
    ipNo: "",
    uhid: "",
    patient: "",
    is_high_risk: false,
    high_risk_reason: "",
    doa: "",
    doaTime: "",
    dod: "",
    dodTime: "17:00",
    roomNo: "",
    age: "",
    surgeryDate: "",
    nextReviewDate: "",
    doctor: "",
    explainedBy: "",
    explainedTo: "",
    gender: "",
    summaryNo: "",
    summaryType: "",
    headingNo: "",
    heading: "",
    address: "",
    diseaseCode: "",
    disease: "",
    specialNeeds: "",
    vaccinationHistory: "",
    dischargeType: "",
    admissionDiagnosis: "",
    dischargeDiagnosis: "",
    consultant: "",
    briefHistory: "",
    pastMedicalHistory: "",
    generalExamination: "",
    vitals: "",
    hospitalCourse: "",
    investigations: "",
    proceduresPerformed: "",
    specificMedications: "",
    conditionOnDischarge: "",
    adviceOnDischarge: "",
    notes: "",
    fieldsData: [],
    currentField: "",
    approve: false,
    approve_time: null,
  };

  const [formData, setFormData] = useState(emptyForm);
  const [reviewInterval, setReviewInterval] = useState("");
  const [notesTab, setNotesTab] = useState("edit");
  const notesRef = useRef(null);
  const attemptedEmpLookupsRef = useRef(new Set());
  const [isListening, setIsListening] = useState(false);
  const isListeningRef = useRef(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [previousNotes, setPreviousNotes] = useState(null);
  const [speechLang, setSpeechLang] = useState("en-IN");
  const [micBoost, setMicBoost] = useState(true);
  const gainNodeRef = useRef(null);
  const [speechStatus, setSpeechStatus] = useState("Listening… Speak into your microphone");
  const [audioLevel, setAudioLevel] = useState(0);

  // Case Conversion Toolbar dropdown state
  const [showCaseMenu, setShowCaseMenu] = useState(false);
  const caseMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (caseMenuRef.current && !caseMenuRef.current.contains(e.target)) {
        setShowCaseMenu(false);
      }
    };
    if (showCaseMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showCaseMenu]);

  const toggleMicBoost = () => {
    setMicBoost((prev) => {
      const next = !prev;
      if (gainNodeRef.current) {
        gainNodeRef.current.gain.value = next ? 3.0 : 1.0;
      }
      return next;
    });
  };

  // AI Summarize Review & Edit Modal state
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiModalOriginalText, setAiModalOriginalText] = useState("");
  const [aiModalSummarizedText, setAiModalSummarizedText] = useState("");
  const [aiModalRawSummary, setAiModalRawSummary] = useState("");
  const [aiModalField, setAiModalField] = useState("");
  const [aiModalTab, setAiModalTab] = useState("edit");
  const recognitionRef = useRef(null);
  const speechBaseTextRef = useRef("");
  const audioContextRef = useRef(null);
  const audioStreamRef = useRef(null);
  const audioAnimRef = useRef(null);

  useEffect(() => {
    return () => {
      stopAllSpeech();
    };
  }, []);

  const fetchDoctors = async () => {
    const r = await apiRequest(`${HMSURL}doctor_list_diagnostics/`, "GET");
    if (r.success) {
      setDoctors(
        (r.data || []).map((doc) => ({
          ...doc,
          employeeName: (doc.employeeName || "").trim(),
        }))
      );
    }
  };

  const fetchSummaryTypes = async () => {
    const r = await apiRequest(`${HMSURL}summary-type/`, "GET");
    if (r.success) setSummaryTypeOptions(r.data);
  };

  const fetchSummaryHeadings = async () => {
    const r = await apiRequest(`${HMSURL}summary-heading/`, "GET");
    if (r.success) setHeadingOptions(r.data);
  };

  useEffect(() => {
    fetchDoctors();
    fetchSummaryTypes();
    fetchSummaryHeadings();
  }, [HMSURL]);

  // Ensure formData.doctor and formData.explainedBy resolve employee IDs (e.g. VC001) to Doctor Names
  useEffect(() => {
    const unresolvedIds = new Set();

    const docResolved = resolveDoctorNameFromSources(formData.doctor, doctors, empNameMap);
    const expResolved = isLikelyEmpId(formData.explainedBy)
      ? resolveDoctorNameFromSources(formData.explainedBy, doctors, empNameMap)
      : "";

    if (
      (docResolved && docResolved !== String(formData.doctor || "").trim().toUpperCase()) ||
      (expResolved && formatExplainedByName(expResolved) !== String(formData.explainedBy || "").trim().toUpperCase()) ||
      hasDuplicateDrPrefix(formData.explainedBy)
    ) {
      setFormData((prev) => {
        const nextDoc = resolveDoctorNameFromSources(prev.doctor, doctors, empNameMap) || prev.doctor;
        const expLookup = isLikelyEmpId(prev.explainedBy)
          ? resolveDoctorNameFromSources(prev.explainedBy, doctors, empNameMap)
          : "";
        let nextExp = expLookup ? formatExplainedByName(expLookup) : prev.explainedBy;
        if (hasDuplicateDrPrefix(nextExp)) {
          nextExp = formatExplainedByName(nextExp);
        }
        if (nextDoc === prev.doctor && nextExp === prev.explainedBy) return prev;
        return { ...prev, doctor: nextDoc, explainedBy: nextExp };
      });
    }

    if (isLikelyEmpId(formData.doctor) && !docResolved) {
      unresolvedIds.add(stripDrPrefix(formData.doctor));
    }
    if (isLikelyEmpId(formData.explainedBy) && !expResolved) {
      unresolvedIds.add(stripDrPrefix(formData.explainedBy));
    }

    unresolvedIds.forEach(async (id) => {
      if (!id || attemptedEmpLookupsRef.current.has(id)) return;
      attemptedEmpLookupsRef.current.add(id);
      try {
        const res = await apiRequest(`${HMSURL}get_employee_name/?employee_id=${encodeURIComponent(id)}`, "GET");
        const resolvedName = res?.name || res?.data?.name;
        if (res?.success && resolvedName && resolvedName !== "Unknown") {
          const cleanUpper = resolvedName.trim().toUpperCase();
          setEmpNameMap((prev) => ({ ...prev, [id]: cleanUpper }));
        }
      } catch {
        // ignore
      }
    });
  }, [doctors, empNameMap, formData.doctor, formData.explainedBy, HMSURL]);

  // Derive Clinical Notes fields strictly from the selected Summary Type's headings
  useEffect(() => {
    if (!formData.summaryNo && !formData.summaryType) {
      setNoteFields([]);
      return;
    }
    const found = summaryTypeOptions.find(
      (t) =>
        (formData.summaryNo && String(t.summaryNo) === String(formData.summaryNo)) ||
        (formData.summaryType &&
          t.summaryType &&
          t.summaryType.trim().toUpperCase() === formData.summaryType.trim().toUpperCase())
    );
    if (found && Array.isArray(found.headings) && found.headings.length > 0) {
      const sorted = [...found.headings].sort(
        (a, b) => (Number(a.order_id) || 0) - (Number(b.order_id) || 0)
      );
      const fields = sorted
        .map((h) => (typeof h === "string" ? h : h.heading))
        .filter(Boolean);
      setNoteFields(fields);
      // Auto-select first field if no field currently selected or not in list
      if (fields.length > 0 && (!selectedField || !fields.includes(selectedField))) {
        handleButtonClick(fields[0]);
      }
    } else {
      setNoteFields([]);
      setSelectedField("");
    }
  }, [formData.summaryNo, formData.summaryType, summaryTypeOptions]);

  const getPredefinedHeadingConfig = (fieldName) => {
    if (!fieldName) return { defaultValue: "", defaultOptions: [] };
    const activeType = summaryTypeOptions.find(
      (t) =>
        (formData.summaryNo && String(t.summaryNo) === String(formData.summaryNo)) ||
        (formData.summaryType &&
          t.summaryType &&
          t.summaryType.trim().toUpperCase() === formData.summaryType.trim().toUpperCase())
    );
    if (!activeType || !Array.isArray(activeType.headings)) {
      return { defaultValue: "", defaultOptions: [] };
    }
    const headingObj = activeType.headings.find(
      (h) => (typeof h === "object" ? h.heading : h)?.trim().toLowerCase() === fieldName.trim().toLowerCase()
    );
    if (!headingObj || typeof headingObj !== "object") {
      return { defaultValue: "", defaultOptions: [] };
    }
    return {
      defaultValue: headingObj.defaultValue || headingObj.default_value || "",
      defaultOptions: normalizeDefaultOptions(headingObj.defaultOptions || headingObj.options),
    };
  };

  const getPredefinedValueForField = (fieldName) =>
    getPredefinedHeadingConfig(fieldName).defaultValue;

  const handleSummaryTypeSelect = (e) => {
    const sNo = e.target.value;
    const found = summaryTypeOptions.find(
      (t) => String(t.summaryNo) === String(sNo)
    );
    let firstHeading = "";
    let firstVal = "";

    setFormData((prev) => {
      let updatedFd = [];
      let orderedHeadings = [];
      if (found && Array.isArray(found.headings)) {
        const sortedHeadings = [...found.headings].sort(
          (a, b) => (Number(a.order_id) || 0) - (Number(b.order_id) || 0)
        );
        orderedHeadings = sortedHeadings
          .map((h) => (typeof h === "string" ? h : h.heading))
          .filter(Boolean);

        sortedHeadings.forEach((h) => {
          const hName = typeof h === "string" ? h : h.heading;
          const defVal = typeof h === "object" ? (h.defaultValue || h.default_value || "") : "";
          if (hName === "DOA AND DOD") {
            const formatted = formatDoaDodWithExtras("", prev.doa, prev.doaTime, prev.dod, prev.dodTime, defVal);
            updatedFd = setFieldValue(updatedFd, hName, formatted);
          } else if (
            isAdviceOnDischargeField(hName) ||
            String(defVal || "").split("\n").some((l) => ADVICE_REVIEW_REGEX.test(l.trim()))
          ) {
            const initialAdvice = updateAdviceReviewDate(defVal || "", prev.nextReviewDate, Boolean(defVal && defVal.trim()));
            updatedFd = setFieldValue(updatedFd, hName, initialAdvice);
          } else {
            updatedFd = setFieldValue(updatedFd, hName, defVal || "");
          }
        });
      }

      firstHeading = orderedHeadings[0] || "";
      firstVal = firstHeading ? getFieldValue(updatedFd, firstHeading) : "";

      return {
        ...prev,
        summaryNo: sNo,
        summaryType: found ? found.summaryType : "",
        fieldsData: sortFieldsDataByUiOrder(updatedFd, orderedHeadings),
        currentField: firstHeading,
        notes: firstVal || "",
      };
    });

    setSelectedField(firstHeading);
  };

  // ── Package.js style Type Management actions ──
  const openCreateType = () => {
    setTypeFormData({
      summaryType: "",
      headings: [],
    });
    setEditingHeadingDefaultIndex(null);
    setTempDefaultValue("");
    setTempDefaultOptions([]);
    setNewOptLabel("");
    setNewOptText("");
    setEditingOptIdx(null);
    setIsEditTypeMode(false);
    setEditingTypeNo(null);
    setSelectedHeadingToPick("");
    setHeadingPickerSearch("");
    setShowTypeFormModal(true);
  };

  const openEditType = (t) => {
    const sortedHeadings = Array.isArray(t.headings)
      ? [...t.headings]
        .sort((a, b) => (Number(a.order_id) || 0) - (Number(b.order_id) || 0))
        .map((h, i) => ({
          order_id: i + 1,
          headingNo: h.headingNo || "",
          heading: h.heading || "",
          defaultValue: h.defaultValue || h.default_value || "",
          defaultOptions: normalizeDefaultOptions(h.defaultOptions || h.options),
        }))
      : [];
    setTypeFormData({
      summaryType: t.summaryType || "",
      headings: sortedHeadings,
    });
    setEditingHeadingDefaultIndex(null);
    setTempDefaultValue("");
    setTempDefaultOptions([]);
    setNewOptLabel("");
    setNewOptText("");
    setEditingOptIdx(null);
    setIsEditTypeMode(true);
    setEditingTypeNo(t.summaryNo);
    setSelectedHeadingToPick("");
    setHeadingPickerSearch("");
    setShowTypeFormModal(true);
  };

  const openEditHeadingDefault = (index) => {
    const current = typeFormData.headings[index];
    if (!current) return;
    setEditingHeadingDefaultIndex(index);
    setTempDefaultValue(current.defaultValue || "");
    setTempDefaultOptions(normalizeDefaultOptions(current.defaultOptions));
    setNewOptLabel("");
    setNewOptText("");
    setEditingOptIdx(null);
  };

  const handleAddOrUpdateTempOption = () => {
    const label = newOptLabel.trim();
    const text = newOptText.trim();
    if (!label && !text) {
      Swal.fire("Validation", "Please enter an option title or text.", "warning");
      return;
    }
    const finalText = text || label;
    const finalLabel = label || finalText;

    if (editingOptIdx !== null) {
      setTempDefaultOptions((prev) =>
        prev.map((opt, idx) =>
          idx === editingOptIdx
            ? { ...opt, label: finalLabel, text: finalText }
            : opt
        )
      );
      setEditingOptIdx(null);
    } else {
      const nextId = `opt_${Date.now()}_${tempDefaultOptions.length + 1}`;
      setTempDefaultOptions((prev) => [
        ...prev,
        { id: nextId, label: finalLabel, text: finalText },
      ]);
    }
    setNewOptLabel("");
    setNewOptText("");
  };

  const handleMoveTempOption = (idx, dir) => {
    setTempDefaultOptions((prev) => {
      const target = dir === "up" ? idx - 1 : idx + 1;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const tmp = next[idx];
      next[idx] = next[target];
      next[target] = tmp;
      return next;
    });
  };

  const handleSaveHeadingDefault = () => {
    if (editingHeadingDefaultIndex === null) return;
    let finalOpts = normalizeDefaultOptions(tempDefaultOptions);
    if (newOptLabel.trim() || newOptText.trim()) {
      const pendingText = newOptText.trim() || newOptLabel.trim();
      const pendingLabel = newOptLabel.trim() || pendingText;
      if (editingOptIdx !== null && finalOpts[editingOptIdx]) {
        finalOpts[editingOptIdx] = {
          ...finalOpts[editingOptIdx],
          label: pendingLabel,
          text: pendingText,
        };
      } else {
        finalOpts = [
          ...finalOpts,
          { id: `opt_${Date.now()}_${finalOpts.length + 1}`, label: pendingLabel, text: pendingText },
        ];
      }
    }
    setTypeFormData((prev) => {
      const nextHeadings = [...prev.headings];
      if (nextHeadings[editingHeadingDefaultIndex]) {
        nextHeadings[editingHeadingDefaultIndex] = {
          ...nextHeadings[editingHeadingDefaultIndex],
          defaultValue: tempDefaultValue.trim(),
          defaultOptions: finalOpts,
        };
      }
      return { ...prev, headings: nextHeadings };
    });
    setEditingHeadingDefaultIndex(null);
    setTempDefaultValue("");
    setTempDefaultOptions([]);
    setNewOptLabel("");
    setNewOptText("");
    setEditingOptIdx(null);
  };

  const renderStatusToggle = ({ checked, onChange, disabled = false, title = "" }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        width: 38,
        height: 20,
        borderRadius: 10,
        background: checked ? "#10b981" : "#cbd5e1",
        border: "none",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "background-color 0.2s ease",
        padding: 2,
        outline: "none",
        flexShrink: 0,
      }}
      title={title || (checked ? "Click to Deactivate" : "Click to Activate")}
    >
      <span
        style={{
          display: "inline-block",
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: "#ffffff",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.25)",
          transform: checked ? "translateX(18px)" : "translateX(0px)",
          transition: "transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      />
    </button>
  );

  const handleAddHeadingToType = (headingToAdd) => {
    const val = typeof headingToAdd === "string" ? headingToAdd : "";
    if (!val || !val.trim()) {
      Swal.fire("Validation", "Please select a heading to add.", "warning");
      return;
    }
    const cleanVal = val.trim();
    const matched = headingOptions.find(
      (h) => h.heading && h.heading.trim().toLowerCase() === cleanVal.toLowerCase()
    );
    if (matched && matched.is_active === false) {
      Swal.fire("Deactivated Heading", `"${cleanVal}" is deactivated and cannot be added to a type.`, "warning");
      return;
    }
    const alreadyExists = typeFormData.headings.some(
      (h) => h.heading && h.heading.trim().toLowerCase() === cleanVal.toLowerCase()
    );
    if (alreadyExists) {
      Swal.fire("Already Added", `"${cleanVal}" is already in this type.`, "info");
      return;
    }
    const newEntry = {
      order_id: typeFormData.headings.length + 1,
      headingNo: matched ? matched.headingNo : "",
      heading: cleanVal,
      defaultValue: "",
      defaultOptions: [],
    };
    setTypeFormData((prev) => ({
      ...prev,
      headings: [...prev.headings, newEntry],
    }));
  };

  const handleRemoveHeadingFromType = (idxToRemove) => {
    setTypeFormData((prev) => {
      const remaining = prev.headings.filter((_, idx) => idx !== idxToRemove);
      const renumbered = remaining.map((h, idx) => ({
        ...h,
        order_id: idx + 1,
      }));
      return { ...prev, headings: renumbered };
    });
  };

  const handleMoveHeadingOrder = (index, direction) => {
    setTypeFormData((prev) => {
      const items = [...prev.headings];
      const targetIdx = direction === "up" ? index - 1 : index + 1;
      if (targetIdx < 0 || targetIdx >= items.length) return prev;
      const temp = items[index];
      items[index] = items[targetIdx];
      items[targetIdx] = temp;
      const renumbered = items.map((h, idx) => ({
        ...h,
        order_id: idx + 1,
      }));
      return { ...prev, headings: renumbered };
    });
  };

  const handleSaveTypeSubmit = async (e) => {
    if (e) e.preventDefault();
    const typeName = typeFormData.summaryType.trim();
    if (!typeName) {
      Swal.fire("Validation", "Please enter a Summary Type name", "warning");
      return;
    }
    setSavingType(true);
    if (isEditTypeMode) {
      const r = await apiRequest(
        `${HMSURL}summary-type/update/${encodeURIComponent(editingTypeNo)}/`,
        "POST",
        {
          summaryType: typeName,
          headings: typeFormData.headings,
        }
      );
      setSavingType(false);
      if (r.success) {
        Swal.fire({
          icon: "success",
          title: "Updated",
          text: "Summary Type updated successfully!",
          timer: 1500,
          showConfirmButton: false,
        });
        if (
          String(formData.summaryNo) === String(editingTypeNo) ||
          formData.summaryType === typeName
        ) {
          setFormData((prev) => ({
            ...prev,
            summaryNo: editingTypeNo,
            summaryType: typeName,
          }));
        }
        setShowTypeFormModal(false);
        await fetchSummaryTypes();
      } else {
        Swal.fire("Error", r.error || "Failed to update summary type", "error");
      }
    } else {
      const r = await apiRequest(`${HMSURL}summary-type/`, "POST", {
        summaryType: typeName,
        headings: typeFormData.headings,
      });
      setSavingType(false);
      if (r.success) {
        Swal.fire({
          icon: "success",
          title: "Created",
          text: "Summary Type created successfully!",
          timer: 1500,
          showConfirmButton: false,
        });
        const created = r.data?.data;
        if (created) {
          setFormData((prev) => ({
            ...prev,
            summaryNo: created.summaryNo,
            summaryType: created.summaryType,
          }));
        }
        setShowTypeFormModal(false);
        await fetchSummaryTypes();
      } else {
        Swal.fire("Error", r.error || "Failed to create summary type", "error");
      }
    }
  };

  const handleToggleSummaryTypeStatus = async (t) => {
    const currentActive = t.is_active !== false;
    const newStatus = !currentActive;
    const r = await apiRequest(
      `${HMSURL}summary-type/update/${encodeURIComponent(t.summaryNo)}/`,
      "POST",
      { is_active: newStatus }
    );
    if (r.success) {
      setSummaryTypeOptions((prev) =>
        prev.map((item) =>
          String(item.summaryNo) === String(t.summaryNo)
            ? { ...item, is_active: newStatus }
            : item
        )
      );
      if (String(formData.summaryNo) === String(t.summaryNo) && !newStatus) {
        setFormData((prev) => ({ ...prev, summaryNo: "", summaryType: "" }));
      }
    } else {
      Swal.fire("Error", r.error || "Failed to update summary type status", "error");
    }
  };

  // ── Headings Master (Add, Edit, Delete) Actions ──
  const handleOpenHeadingModule = () => {
    setHeadingInput("");
    setEditingHeading(null);
    setHeadingSearchFilter("");
    setShowManageHeadingModal(true);
  };

  const handleEditHeadingClick = (h) => {
    setEditingHeading(h);
    setHeadingInput(h.heading);
  };

  const handleCancelEditHeading = () => {
    setEditingHeading(null);
    setHeadingInput("");
  };

  const handleSaveHeading = async (e) => {
    if (e) e.preventDefault();
    const val = headingInput.trim();
    if (!val) {
      Swal.fire("Validation", "Please enter a heading name", "warning");
      return;
    }
    setSavingHeading(true);

    if (editingHeading) {
      // Update
      const r = await apiRequest(
        `${HMSURL}summary-heading/update/${encodeURIComponent(editingHeading.headingNo)}/`,
        "POST",
        { heading: val }
      );
      setSavingHeading(false);
      if (r.success) {
        Swal.fire({
          icon: "success",
          title: "Updated",
          text: `Heading updated to "${val}"`,
          timer: 1500,
          showConfirmButton: false,
        });

        // Update in typeFormData.headings if present
        setTypeFormData((prev) => ({
          ...prev,
          headings: (prev.headings || []).map((h) =>
            String(h.headingNo) === String(editingHeading.headingNo) ||
              h.heading === editingHeading.heading
              ? { ...h, heading: val }
              : h
          ),
        }));

        // Update in main form if currently selected
        if (
          String(formData.headingNo) === String(editingHeading.headingNo) ||
          formData.heading === editingHeading.heading
        ) {
          setFormData((prev) => ({ ...prev, heading: val }));
        }

        setEditingHeading(null);
        setHeadingInput("");
        await fetchSummaryHeadings();
        await fetchSummaryTypes();
      } else {
        Swal.fire("Error", r.error || "Failed to update heading", "error");
      }
    } else {
      // Add
      const r = await apiRequest(`${HMSURL}summary-heading/`, "POST", {
        heading: val,
      });
      setSavingHeading(false);
      if (r.success) {
        const created = r.data?.data;
        Swal.fire({
          icon: "success",
          title: "Created",
          text: `Heading "${val}" added to Headings table!`,
          timer: 1500,
          showConfirmButton: false,
        });
        setHeadingInput("");
        await fetchSummaryHeadings();
        // If Type Form modal is open, auto-add to the Type
        if (showTypeFormModal && created) {
          handleAddHeadingToType(created.heading);
        }
      } else {
        Swal.fire("Error", r.error || "Failed to add heading", "error");
      }
    }
  };

  const handleToggleHeadingStatus = async (h) => {
    const currentActive = h.is_active !== false;
    const newStatus = !currentActive;
    const r = await apiRequest(
      `${HMSURL}summary-heading/update/${encodeURIComponent(h.headingNo)}/`,
      "POST",
      { is_active: newStatus }
    );
    if (r.success) {
      setHeadingOptions((prev) =>
        prev.map((item) =>
          String(item.headingNo) === String(h.headingNo)
            ? { ...item, is_active: newStatus }
            : item
        )
      );
    } else {
      Swal.fire("Error", r.error || "Failed to update heading status", "error");
    }
  };



  const fetchSummaries = async (params = {}) => {
    const reqId = ++summariesReqIdRef.current;
    setSummariesLoading(true);
    try {
      const q = new URLSearchParams();
      if (params.fromDate) q.append("fromDate", params.fromDate);
      if (params.toDate) q.append("toDate", params.toDate);
      if (params.summaryType) q.append("summaryType", params.summaryType);
      const url = `${HMSURL}summaries/${q.toString() ? "?" + q.toString() : ""}`;
      const r = await apiRequest(url, "GET");
      if (reqId === summariesReqIdRef.current && r.success) {
        setSummaries(r.data);
      }
    } finally {
      if (reqId === summariesReqIdRef.current) {
        setSummariesLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!location.state?.archiveFilter) {
      fetchSummaries({
        fromDate: new Date().toISOString().split("T")[0],
        toDate: new Date().toISOString().split("T")[0],
      });
    }
  }, []);

  // Dynamically resolve any missing employee names from Global.backend_diagnostics_profile
  useEffect(() => {
    if (!summaries || !summaries.length) return;
    const unresolved = new Set();
    summaries.forEach((s) => {
      [s.created_by, s.approved_by, s.doctor, s.consultant].forEach((id) => {
        if (!id) return;
        const strId = String(id).trim();
        // If strId has numbers, look up employee name if not already resolved
        if (/\d/.test(strId)) {
          const isServerResolved =
            (s.created_by === id && s.created_by_name && s.created_by_name !== strId && s.created_by_name !== "Unknown") ||
            (s.approved_by === id && s.approved_by_name && s.approved_by_name !== strId && s.approved_by_name !== "Unknown");
          const inDoctors = doctors.some(
            (d) =>
              String(d.employeeId || "").trim().toUpperCase() === strId.toUpperCase() ||
              (d.employeeName && d.employeeName.trim().toUpperCase() === strId.toUpperCase())
          );
          if (!isServerResolved && !inDoctors && !empNameMap[strId]) {
            unresolved.add(strId);
          }
        }
      });
    });

    if (unresolved.size > 0) {
      unresolved.forEach(async (id) => {
        try {
          const res = await apiRequest(`${HMSURL}get_employee_name/?employee_id=${encodeURIComponent(id)}`, "GET");
          const resolvedName = res?.name || res?.data?.name;
          if (res?.success && resolvedName && resolvedName !== "Unknown") {
            setEmpNameMap((prev) => ({ ...prev, [id]: resolvedName }));
          }
        } catch (e) {
          // ignore
        }
      });
    }
  }, [summaries, doctors, HMSURL]);

  const [showPatientModal, setShowPatientModal] = useState(false);
  const [patientSearchQuery, setPatientSearchQuery] = useState("");

  const openIpSearchModal = () => {
    setPatientSearchQuery(formData.ipNo || "");
    setShowPatientModal(true);
  };

  const checkSummaryExists = async (ip) => {
    if (!ip?.trim()) return false;
    try {
      const checkRes = await apiRequest(
        `${HMSURL}check-summary-exists/${encodeURIComponent(ip.trim())}/`,
        "GET"
      );
      if (checkRes.success && checkRes.data?.exists) {
        Swal.fire({
          icon: "warning",
          title: "Discharge Summary already exist with this IP number",
          confirmButtonColor: "#0d9488",
        });
        return true;
      }
      return false;
    } catch (err) {
      console.error("Error checking summary existence:", err);
      return false;
    }
  };

  const handlePatientSelect = async (item) => {
    const selectedIp =
      item.ipNumber ||
      item.ip_number ||
      item.ip_no ||
      item.ipNo ||
      item.inpatient_number ||
      "";
    if (selectedIp) {
      if (!isEditMode) {
        const exists = await checkSummaryExists(selectedIp);
        if (exists) {
          return;
        }
      }
      setFormData((prev) => ({ ...prev, ipNo: selectedIp }));
      fetchIpPatient(selectedIp, true);
    }
  };

  const fetchIpPatient = async (overrideIp, skipExistCheck = false) => {
    const ip = typeof overrideIp === "string" ? overrideIp : formData.ipNo;
    if (!ip?.trim()) {
      Swal.fire("Validation Error", "Please enter IP Number", "warning");
      return;
    }
    const cleanIp = ip.trim();

    if (!isEditMode && !skipExistCheck) {
      const exists = await checkSummaryExists(cleanIp);
      if (exists) {
        setFormData((prev) => ({
          ...prev,
          ipNo: "",
          uhid: "",
          patient: "",
          age: "",
          gender: "",
          roomNo: "",
          doa: "",
          doaTime: "",
          doctor: "",
          address: "",
        }));
        return;
      }
    }

    const r = await apiRequest(
      `${HMSURL}ip-patient/${encodeURIComponent(cleanIp)}/`,
      "GET"
    );
    if (r.success) {
      const d = r.data;
      const fullName =
        `${d.salutation || ""} ${d.firstName || ""} ${d.lastName || ""}`
          .trim()
          .replace(/\s+/g, " ");
      const fullAddress = (d.address || [d.area, d.city, d.state, d.zipcode].filter(Boolean).join(", ")).trim();
      const newDoa = d.admissionDate || "";
      const newDoaTime = d.admissionTime || "";
      const rawAdmDoc = (d.admittingDoctorName || d.admittingDoctor || "").trim();
      const resolvedAdmDoc = resolveDoctorName(rawAdmDoc) || rawAdmDoc.toUpperCase();
      setFormData((prev) => {
        const nextDod = prev.dod || "";
        const nextDodTime = prev.dodTime || "17:00";
        const curDoaDod = getFieldValue(prev.fieldsData, "DOA AND DOD");
        const defVal = getPredefinedValueForField("DOA AND DOD");
        const autoDoaDodText = formatDoaDodWithExtras(curDoaDod, newDoa, newDoaTime, nextDod, nextDodTime, defVal);
        let updatedFd = setFieldValue(prev.fieldsData, "DOA AND DOD", autoDoaDodText);
        const activeDoaDod = getFieldValue(updatedFd, "DOA AND DOD");
        const isViewingDoaDod =
          (selectedField || prev.currentField || "").trim().toUpperCase() === "DOA AND DOD" ||
          (!prev.currentField && !selectedField);
        return {
          ...prev,
          uhid: d.uhid || "",
          patient: fullName,
          age: d.age || "",
          gender: d.gender || "",
          roomNo: d.roomNo || "",
          doa: newDoa,
          doaTime: newDoaTime,
          doctor: resolvedAdmDoc,
          address: fullAddress,
          is_high_risk: Boolean(d.is_high_risk),
          high_risk_reason: d.high_risk_reason || "",
          explainedBy: prev.explainedBy || (resolvedAdmDoc ? formatExplainedByName(resolvedAdmDoc) : ""),
          explainedTo: prev.explainedTo || fullName,
          fieldsData: updatedFd,
          notes: isViewingDoaDod && activeDoaDod ? activeDoaDod : prev.notes,
        };
      });
    } else {
      Swal.fire("Error", "Patient not found for the entered IP Number", "error");
    }
  };

  useEffect(() => {
    if (location.state?.ipNo && !location.state?.archiveFilter) {
      setFormData((prev) => ({ ...prev, ipNo: location.state.ipNo }));
      fetchIpPatient(location.state.ipNo);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state]);

  const fetchInvestigations = async () => {
    if (!formData.ipNo?.trim()) {
      Swal.fire("Validation Error", "Please enter a valid IP Number first", "warning");
      return;
    }
    setLoading(true);
    setInvestigations([]);
    setSelectedInvestigations([]);
    const r = await apiRequest(
      `${HMSURL}patient-investigations/${encodeURIComponent(formData.ipNo)}/`,
      "GET"
    );
    setLoading(false);
    if (r.success && Array.isArray(r.data) && r.data.length > 0) {
      setInvestigations(r.data);
      setShowInvestigations(true);
    } else {
      Swal.fire("Info", "No investigations found for this patient", "info");
    }
  };

  const toggleInvestigationSelection = (inv) => {
    setSelectedInvestigations((prev) => {
      const exists = prev.some(
        (i) =>
          i.reportType === inv.reportType &&
          i.investigation === inv.investigation
      );
      return exists
        ? prev.filter(
          (i) =>
            !(
              i.reportType === inv.reportType &&
              i.investigation === inv.investigation
            )
        )
        : [...prev, inv];
    });
  };

  const addInvestigationsToNotes = () => {
    if (!selectedInvestigations.length) {
      Swal.fire("Warning", "Please select at least one investigation", "warning");
      return;
    }
    const itemsText = selectedInvestigations
      .map((inv) => {
        const dateLabel = inv.date ? ` (Date: ${formatDisplayDate(inv.date)})` : "";
        const cleanInv = (formatRadiologyText(inv.investigation) || "No details available").replace(/\s*\n+\s*/g, " ").trim();
        let cleanImp = formatRadiologyText(inv.impression) || "No impression available";
        cleanImp = cleanImp.replace(/^IMPRESSION\s*:?\s*(?:\n+|$)/i, "").trim() || cleanImp;
        return `**${inv.reportType}${dateLabel}: ${cleanInv}**\n**Impression:**\n${cleanImp}`;
      })
      .join("\n\n---------------------\n\n");

    setFormData((prev) => {
      const fd = setFieldValue(prev.fieldsData, prev.currentField, prev.notes);
      const existing = (
        prev.currentField === "INVESTIGATIONS"
          ? prev.notes || ""
          : getFieldValue(fd, "INVESTIGATIONS") || ""
      ).trim();

      const merged = existing
        ? `${existing}\n\n---------------------\n\n${itemsText}`
        : `INVESTIGATIONS:\n${itemsText}`;
      const fdWith = setFieldValue(fd, "INVESTIGATIONS", merged);
      return {
        ...prev,
        fieldsData: fdWith,
        currentField: "INVESTIGATIONS",
        notes: merged,
      };
    });
    setSelectedField("INVESTIGATIONS");
    setShowInvestigations(false);
    setSelectedInvestigations([]);
  };

  const fetchMedicines = async () => {
    if (!formData.ipNo?.trim()) {
      Swal.fire("Validation Error", "Please enter a valid IP Number first", "warning");
      return;
    }
    setMedicinesLoading(true);
    setMedicines([]);
    setSelectedMedicines([]);
    const r = await apiRequest(
      `${HMSURL}patient-medicines/${encodeURIComponent(formData.ipNo)}/`,
      "GET"
    );
    setMedicinesLoading(false);
    if (r.success && Array.isArray(r.data) && r.data.length > 0) {
      setMedicines(r.data);
      setMedicineModalType("admission");
      setShowMedicines(true);
    } else {
      Swal.fire("Info", "No medicines found for this patient", "info");
    }
  };

  const fetchDischargeMedicines = async () => {
    if (!formData.ipNo?.trim()) {
      Swal.fire("Validation Error", "Please enter a valid IP Number first", "warning");
      return;
    }
    setMedicinesLoading(true);
    setMedicines([]);
    setSelectedMedicines([]);
    const r = await apiRequest(
      `${HMSURL}patient-discharge-medicines/${encodeURIComponent(formData.ipNo)}/`,
      "GET"
    );
    setMedicinesLoading(false);
    if (r.success && Array.isArray(r.data) && r.data.length > 0) {
      setMedicines(r.data);
      setMedicineModalType("discharge");
      setShowMedicines(true);
    } else {
      Swal.fire("Info", "No medicines found for this patient", "info");
    }
  };

  const toggleMedicineSelection = (med, idx) => {
    setSelectedMedicines((prev) => {
      const exists = prev.some((m) => m._idx === idx);
      return exists
        ? prev.filter((m) => m._idx !== idx)
        : [...prev, { ...med, _idx: idx }];
    });
  };

  const addMedicinesToNotes = () => {
    if (!selectedMedicines.length) {
      Swal.fire("Warning", "Please select at least one medicine", "warning");
      return;
    }
    const isDischarge = medicineModalType === "discharge";
    const header = isDischarge
      ? "DISCHARGE MEDICINES:"
      : "MEDICINES USED ON ADMISSION:";
    const targetField = isDischarge
      ? "ADVICE ON DISCHARGE"
      : "SPECIFIC MEDICATION GIVEN DURING HOSPITAL STAY";
    const rows = selectedMedicines
      .map(
        (m) =>
          `• ${m.itemName}${m.chemicalComposition ? ` - **${m.chemicalComposition}**` : ""}  |  Dosage: ${m.dosage || "—"}  |  Days: ${m.noOfDays || "—"}  |  Unit: ${m.doseUnit || "—"}${m.route ? "  |  Route: " + m.route : ""}${m.remark && m.remark !== "Nil" ? "  |  Remark: " + m.remark : ""}`
      )
      .join("\n");
    const newBlock = `${header}\n${rows}`;
    setFormData((prev) => {
      const fd = setFieldValue(prev.fieldsData, prev.currentField, prev.notes);
      const existing = getFieldValue(fd, targetField);
      let merged = existing ? `${existing}\n${newBlock}` : newBlock;
      if (isAdviceOnDischargeField(targetField)) {
        const lines = String(existing || "").split("\n");
        const revIdx = lines.findIndex((l) => ADVICE_REVIEW_REGEX.test(l.trim()));
        if (revIdx !== -1) {
          const beforeRev = lines.slice(0, revIdx).join("\n").trimEnd();
          const revAndAfter = lines.slice(revIdx).join("\n").trim();
          merged = [beforeRev, newBlock, revAndAfter].filter(Boolean).join("\n\n");
        } else if (prev.nextReviewDate) {
          merged = updateAdviceReviewDate(merged, prev.nextReviewDate);
        }
      }
      const fdWith = setFieldValue(fd, targetField, merged);
      return {
        ...prev,
        fieldsData: fdWith,
        currentField: targetField,
        notes: merged,
      };
    });
    setSelectedField(targetField);
    setShowMedicines(false);
    setSelectedMedicines([]);
  };

  const handleAddDoctorToConsultant = (docName) => {
    const rawName = (docName || "").trim().toUpperCase();
    if (!rawName) return;

    setFormData((prev) => {
      const curNotes = (prev.notes || "").trim();
      let newNotes = "";
      if (!curNotes) {
        newNotes = rawName;
      } else {
        const lines = curNotes.split("\n").map((l) => l.trim().toUpperCase());
        if (lines.includes(rawName)) {
          return prev;
        }
        newNotes = `${curNotes}\n${rawName}`;
      }
      const targetField = prev.currentField || "CONSULTANT";
      const updatedFD = setFieldValue(prev.fieldsData, targetField, newNotes);
      return {
        ...prev,
        notes: newNotes,
        fieldsData: updatedFD,
      };
    });
  };

  const handleToggleDoctorInConsultant = (docName) => {
    const rawName = (docName || "").trim().toUpperCase();
    if (!rawName) return;

    setFormData((prev) => {
      const curNotes = (prev.notes || "").trim();
      let newNotes = "";
      if (!curNotes) {
        newNotes = rawName;
      } else {
        const lines = curNotes.split("\n");
        const matchIdx = lines.findIndex(
          (l) => l.trim().toUpperCase() === rawName
        );
        if (matchIdx !== -1) {
          lines.splice(matchIdx, 1);
          newNotes = lines.join("\n").trim();
        } else {
          newNotes = `${curNotes}\n${rawName}`;
        }
      }
      const targetField = prev.currentField || "CONSULTANT";
      const updatedFD = setFieldValue(prev.fieldsData, targetField, newNotes);
      return {
        ...prev,
        notes: newNotes,
        fieldsData: updatedFD,
      };
    });
  };

  const isDoctorIncludedInNotes = (docName) => {
    const raw = (docName || "").trim().toUpperCase();
    if (!raw) return false;
    const lines = (formData.notes || "")
      .split("\n")
      .map((l) => l.trim().toUpperCase());
    return lines.includes(raw);
  };

  const syncAdviceReviewDateInForm = (prev, nextRevDate) => {
    const activeFieldKey = selectedField || prev.currentField;
    const candidateKeys = new Set();

    noteFields.forEach((f) => {
      if (isAdviceOnDischargeField(f)) candidateKeys.add(f);
      else {
        const curText = f === activeFieldKey ? (prev.notes || "") : getFieldValue(prev.fieldsData, f);
        if (String(curText || "").split("\n").some((l) => ADVICE_REVIEW_REGEX.test(l.trim()))) {
          candidateKeys.add(f);
        }
      }
    });
    (prev.fieldsData || []).forEach((f) => {
      if (!f?.key) return;
      if (
        isAdviceOnDischargeField(f.key) ||
        String(f.value || "").split("\n").some((l) => ADVICE_REVIEW_REGEX.test(l.trim()))
      ) {
        candidateKeys.add(f.key);
      }
    });

    if (candidateKeys.size === 0) return null;

    let nextFd = prev.fieldsData;
    let nextNotes = prev.notes;
    candidateKeys.forEach((key) => {
      const isViewing =
        String(key).trim().toUpperCase() === String(activeFieldKey || "").trim().toUpperCase();
      const curText = isViewing ? (prev.notes || "") : getFieldValue(nextFd, key);
      const updated = updateAdviceReviewDate(curText, nextRevDate);
      nextFd = setFieldValue(nextFd, key, updated);
      if (isViewing) nextNotes = updated;
    });

    return {
      fieldsData: nextFd,
      notes: nextNotes,
    };
  };

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    const finalVal = type === "file" ? files[0] : type === "checkbox" ? checked : value;

    setFormData((prev) => {
      let nextForm = {
        ...prev,
        [name]: finalVal,
      };

      if (["doa", "doaTime", "dod", "dodTime"].includes(name)) {
        const nextDoa = name === "doa" ? finalVal : prev.doa;
        const nextDoaTime = name === "doaTime" ? finalVal : prev.doaTime;
        const nextDod = name === "dod" ? finalVal : prev.dod;
        const nextDodTime = name === "dodTime" ? finalVal : prev.dodTime;

        if (name === "dod" && reviewInterval) {
          nextForm.nextReviewDate = calculateNextReviewDate(finalVal, reviewInterval);
          const advSync = syncAdviceReviewDateInForm(nextForm, nextForm.nextReviewDate);
          if (advSync) {
            nextForm.fieldsData = advSync.fieldsData;
            nextForm.notes = advSync.notes;
          }
        }

        const curDoaDod = getFieldValue(nextForm.fieldsData, "DOA AND DOD");
        const defVal = getPredefinedValueForField("DOA AND DOD");
        const autoText = formatDoaDodWithExtras(curDoaDod, nextDoa, nextDoaTime, nextDod, nextDodTime, defVal);
        const updatedFd = setFieldValue(nextForm.fieldsData, "DOA AND DOD", autoText);
        nextForm.fieldsData = updatedFd;
        const isViewingDoaDod =
          (selectedField || prev.currentField || "").trim().toUpperCase() === "DOA AND DOD" ||
          (!prev.currentField && !selectedField);
        if (isViewingDoaDod) {
          nextForm.notes = autoText;
        }
      }

      if (name === "nextReviewDate") {
        const advSync = syncAdviceReviewDateInForm(nextForm, finalVal);
        if (advSync) {
          nextForm.fieldsData = advSync.fieldsData;
          nextForm.notes = advSync.notes;
        }
      }

      return nextForm;
    });

    if (name === "nextReviewDate") {
      const matched =
        ["1W", "2W", "1M"].find(
          (opt) => calculateNextReviewDate(formData.dod, opt) === finalVal
        ) || "";
      setReviewInterval(matched);
    }
  };

  const handleReviewIntervalChange = (interval) => {
    if (!formData.dod || !String(formData.dod).trim()) {
      Swal.fire(
        "Validation Error",
        "Please select Date of Discharge (D.O.D) before selecting a review interval.",
        "warning"
      );
      return;
    }
    const computedDate = calculateNextReviewDate(formData.dod, interval);
    if (!computedDate) {
      Swal.fire("Validation Error", "Invalid D.O.D date value.", "warning");
      return;
    }
    setReviewInterval(interval);
    setFormData((prev) => {
      const nextForm = {
        ...prev,
        nextReviewDate: computedDate,
      };
      const advSync = syncAdviceReviewDateInForm(nextForm, computedDate);
      if (advSync) {
        nextForm.fieldsData = advSync.fieldsData;
        nextForm.notes = advSync.notes;
      }
      return nextForm;
    });
  };

  const handleToggleBold = () => {
    if (notesTab !== "edit") {
      setNotesTab("edit");
    }
    const textarea = notesRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = formData.notes || "";
    const selected = text.substring(start, end);

    // 1. If selection itself is wrapped in **...**
    if (
      selected.startsWith("**") &&
      selected.endsWith("**") &&
      selected.length >= 4
    ) {
      const unwrapped = selected.slice(2, -2);
      const newText = text.substring(0, start) + unwrapped + text.substring(end);
      setFormData((prev) => ({
        ...prev,
        notes: newText,
        fieldsData: setFieldValue(prev.fieldsData, prev.currentField, newText),
      }));
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start, start + unwrapped.length);
      }, 0);
      return;
    }

    // 2. If outer characters are **
    const before = text.substring(Math.max(0, start - 2), start);
    const after = text.substring(end, Math.min(text.length, end + 2));
    if (before === "**" && after === "**") {
      const newText =
        text.substring(0, start - 2) + selected + text.substring(end + 2);
      setFormData((prev) => ({
        ...prev,
        notes: newText,
        fieldsData: setFieldValue(prev.fieldsData, prev.currentField, newText),
      }));
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start - 2, end - 2);
      }, 0);
      return;
    }

    // 3. Wrap selection in **
    if (selected.length > 0) {
      const wrapped = `**${selected}**`;
      const newText = text.substring(0, start) + wrapped + text.substring(end);
      setFormData((prev) => ({
        ...prev,
        notes: newText,
        fieldsData: setFieldValue(prev.fieldsData, prev.currentField, newText),
      }));
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + 2, end + 2);
      }, 0);
    } else {
      // 4. No selection: insert **bold text** with 'bold text' selected
      const placeholder = "bold text";
      const insertion = `**${placeholder}**`;
      const newText = text.substring(0, start) + insertion + text.substring(end);
      setFormData((prev) => ({
        ...prev,
        notes: newText,
        fieldsData: setFieldValue(prev.fieldsData, prev.currentField, newText),
      }));
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + 2, start + 2 + placeholder.length);
      }, 0);
    }
  };

  /* ─── Case Conversion Helpers & Handlers ─── */
  const toSentenceCase = (str) => {
    if (!str) return "";
    return str
      .toLowerCase()
      .replace(/(^[\s\W_]*|[.!?\n]\s*[\W_]*)([a-z])/g, (_, prefix, char) => prefix + char.toUpperCase());
  };

  const toTitleCase = (str) => {
    if (!str) return "";
    return str
      .toLowerCase()
      .replace(/\b([a-z])/g, (char) => char.toUpperCase());
  };

  const handleTransformCase = (mode) => {
    if (notesTab !== "edit") {
      setNotesTab("edit");
    }
    const textarea = notesRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = formData.notes || "";
    const hasSelection = end > start;

    const targetText = hasSelection ? text.substring(start, end) : text;
    if (!targetText) return;

    let converted = targetText;
    if (mode === "upper") {
      converted = targetText.toUpperCase();
    } else if (mode === "lower") {
      converted = targetText.toLowerCase();
    } else if (mode === "sentence") {
      converted = toSentenceCase(targetText);
    } else if (mode === "title" || mode === "capitalize") {
      converted = toTitleCase(targetText);
    }

    const newText = hasSelection
      ? text.substring(0, start) + converted + text.substring(end)
      : converted;

    setFormData((prev) => ({
      ...prev,
      notes: newText,
      fieldsData: setFieldValue(prev.fieldsData, prev.currentField, newText),
    }));

    setTimeout(() => {
      textarea.focus();
      if (hasSelection) {
        textarea.setSelectionRange(start, start + converted.length);
      } else {
        textarea.setSelectionRange(newText.length, newText.length);
      }
    }, 0);
  };

  const handleCycleCase = () => {
    const textarea = notesRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = formData.notes || "";
    const hasSelection = end > start;
    const targetText = hasSelection ? text.substring(start, end) : text;
    if (!targetText) return;

    if (targetText === targetText.toUpperCase()) {
      handleTransformCase("sentence");
    } else if (targetText === targetText.toLowerCase()) {
      handleTransformCase("upper");
    } else {
      handleTransformCase("lower");
    }
  };

  const handleNotesKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
      e.preventDefault();
      handleToggleBold();
    } else if (e.shiftKey && e.key === "F3") {
      e.preventDefault();
      handleCycleCase();
    }
  };


  /* ─── Voice-to-Text Microphone Dictation ─── */
  const stopAllSpeech = () => {
    isListeningRef.current = false;
    setIsListening(false);
    setAudioLevel(0);
    setSpeechStatus("Stopped");

    if (audioAnimRef.current) {
      cancelAnimationFrame(audioAnimRef.current);
      audioAnimRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((t) => t.stop());
      audioStreamRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch { }
      audioContextRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      } catch { }
      recognitionRef.current = null;
    }
  };

  const startAudioMeter = (stream, boost = true) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);

      // Web Audio Gain Node for low-voice sensitivity boost
      const gainNode = ctx.createGain();
      gainNode.gain.value = boost ? 3.0 : 1.0;
      gainNodeRef.current = gainNode;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.2;

      source.connect(gainNode);
      gainNode.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateMeter = () => {
        if (!isListeningRef.current) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        const normalized = Math.min(100, Math.round((avg / 128) * 100));
        setAudioLevel(normalized);
        audioAnimRef.current = requestAnimationFrame(updateMeter);
      };
      updateMeter();
    } catch (e) {
      console.warn("Could not start audio meter:", e);
    }
  };

  const initRecognition = (lang) => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang;

    recognition.onstart = () => {
      setSpeechStatus("Microphone ready. Dictate your notes now…");
    };

    recognition.onaudiostart = () => {
      setSpeechStatus("Microphone active. Waiting for voice…");
    };

    recognition.onsoundstart = () => {
      setSpeechStatus("Sound detected…");
    };

    recognition.onspeechstart = () => {
      setSpeechStatus("Speech detected! Transcribing…");
    };

    recognition.onspeechend = () => {
      setSpeechStatus("Processing speech…");
    };

    recognition.onresult = (event) => {
      let finalTranscript = "";
      let interimTranscript = "";

      for (let i = 0; i < event.results.length; i++) {
        const item = event.results[i];
        if (item.isFinal) {
          finalTranscript += item[0].transcript + " ";
        } else {
          interimTranscript += item[0].transcript;
        }
      }

      let combined = (finalTranscript + interimTranscript);
      combined = combined
        .replace(/\b(full stop|period)\b/gi, ".")
        .replace(/\b(comma)\b/gi, ",")
        .replace(/\b(colon)\b/gi, ":")
        .replace(/\b(semicolon)\b/gi, ";")
        .replace(/\b(next line|new line)\b/gi, "\n")
        .replace(/\b(hyphen|dash)\b/gi, "-");

      const base = speechBaseTextRef.current;
      const separator =
        base && !base.endsWith("\n") && !base.endsWith(" ") ? " " : "";
      const fullText = base ? base + separator + combined : combined;

      setFormData((prev) => ({
        ...prev,
        notes: fullText,
        fieldsData: setFieldValue(prev.fieldsData, prev.currentField, fullText),
      }));

      setSpeechStatus(
        interimTranscript
          ? `Transcribing: "${interimTranscript.slice(-30)}"`
          : "Listening… Speak clearly"
      );

      if (notesRef.current) {
        notesRef.current.scrollTop = notesRef.current.scrollHeight;
      }
    };

    recognition.onerror = (event) => {
      console.warn("Speech recognition error:", event.error);
      if (event.error === "no-speech") {
        setSpeechStatus("No voice heard. Keep speaking into the microphone…");
        return;
      }
      if (event.error === "network") {
        setSpeechStatus("Network error: Chrome cannot contact Google Speech Services. Please check internet connection.");
        Swal.fire({
          icon: "error",
          title: "Speech Recognition Network Error",
          text: "Chrome speech recognition requires an active internet connection to contact Google Speech Services. Please check your network connection.",
        });
        stopAllSpeech();
        return;
      }
      if (event.error === "not-allowed") {
        Swal.fire({
          icon: "error",
          title: "Microphone Access Denied",
          text: "Please click the microphone icon in your browser address bar and allow microphone permissions.",
        });
        stopAllSpeech();
        return;
      }
      if (event.error === "audio-capture") {
        Swal.fire({
          icon: "error",
          title: "Audio Capture Error",
          text: "Could not capture audio from your microphone. Please check your Windows default microphone settings.",
        });
        stopAllSpeech();
        return;
      }
    };

    recognition.onend = () => {
      if (isListeningRef.current) {
        try {
          recognition.start();
        } catch { }
      } else {
        stopAllSpeech();
      }
    };

    return recognition;
  };

  const toggleSpeechRecognition = async () => {
    if (!selectedField) {
      Swal.fire({
        icon: "info",
        title: "Select Field First",
        text: "Please select a clinical field from the sidebar before dictating notes.",
      });
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      Swal.fire({
        icon: "warning",
        title: "Speech Recognition Unavailable",
        text: "Your browser does not support Web Speech Recognition. Please use Google Chrome or Microsoft Edge to dictate clinical notes.",
      });
      return;
    }

    if (isListening) {
      stopAllSpeech();
      return;
    }

    try {
      let stream = null;
      const audioConstraints = {
        audio: {
          autoGainControl: true,       // Boost soft/low-volume voices via hardware/OS AGC
          noiseSuppression: false,     // Disable aggressive noise gating that cuts off whispers/soft speech
          echoCancellation: true,
          channelCount: 1,
        },
      };

      try {
        stream = await navigator.mediaDevices.getUserMedia(audioConstraints);
        audioStreamRef.current = stream;
      } catch (constraintErr) {
        console.warn("Audio constraints not supported, fallback to basic audio: true", constraintErr);
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          audioStreamRef.current = stream;
        } catch (permErr) {
          console.error("Microphone permission error:", permErr);
          Swal.fire({
            icon: "error",
            title: "Microphone Blocked",
            text: "Microphone access was denied or not found. Please click the lock/settings icon in the browser URL bar to allow microphone access.",
          });
          return;
        }
      }

      isListeningRef.current = true;
      setIsListening(true);
      speechBaseTextRef.current = formData.notes || "";
      setSpeechStatus("Initializing microphone…");

      if (stream) {
        startAudioMeter(stream, micBoost);
      }

      const recognition = initRecognition(speechLang);
      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      stopAllSpeech();
      Swal.fire({
        icon: "error",
        title: "Microphone Error",
        text: "Could not activate microphone: " + (err.message || err),
      });
    }
  };

  const handleLanguageChange = (newLang) => {
    setSpeechLang(newLang);
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch { }
      const rec = initRecognition(newLang);
      recognitionRef.current = rec;
      rec.start();
    }
  };

  /* ─── AI Summarize / Refine Notes ─── */
  const handleAiSummarize = async () => {
    if (!formData.notes || !formData.notes.trim()) {
      Swal.fire({
        icon: "info",
        title: "No Notes to Summarize",
        text: "Please enter or dictate some clinical notes first.",
      });
      return;
    }

    if (isListening) {
      stopAllSpeech();
    }

    setIsSummarizing(true);
    const activeField = selectedField || formData.currentField || "CLINICAL NOTES";

    try {
      const response = await apiRequest(`${HMSURL}ai-summarize-notes/`, "POST", {
        text: formData.notes,
        field: activeField,
        patient_name: formData.patient || "",
        ip_no: formData.ipNo || "",
      });

      const summarized = response?.data?.summarized || response?.summarized;
      if (response && response.success && summarized) {
        // Open review modal with original and AI-improvised text (do NOT overwrite actual sentence yet)
        setAiModalOriginalText(formData.notes);
        setAiModalSummarizedText(summarized);
        setAiModalRawSummary(summarized);
        setAiModalField(activeField);
        setAiModalTab("edit");
        setShowAiModal(true);
      } else {
        Swal.fire({
          icon: "error",
          title: "AI Improvisation Failed",
          text: response?.error || response?.data?.error || "The AI model could not improvise the notes. Please try again.",
        });
      }
    } catch (err) {
      console.error("Backend AI summarize failed:", err);
      Swal.fire({
        icon: "error",
        title: "AI Service Error",
        text: (err && err.message) || "Unable to reach the AI service. Please ensure the backend server and Gemini API key are active.",
      });
    } finally {
      setIsSummarizing(false);
    }
  };

  /* ─── Proceed button inside AI Modal: applies summary to actual notes ─── */
  const handleProceedAiSummary = () => {
    if (!aiModalSummarizedText || !aiModalSummarizedText.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Empty Notes",
        text: "The summarized text is empty. Please enter or keep some text before proceeding.",
      });
      return;
    }

    // Save previous notes so user can revert via Undo button if needed
    setPreviousNotes(formData.notes);

    // Apply the edited AI summary to the actual clinical notes and fieldsData
    setFormData((prev) => ({
      ...prev,
      notes: aiModalSummarizedText,
      fieldsData: setFieldValue(
        prev.fieldsData,
        prev.currentField,
        aiModalSummarizedText
      ),
    }));

    setShowAiModal(false);

    Swal.fire({
      icon: "success",
      title: "Notes Updated",
      text: "Clinical notes have been updated with the AI summary.",
      timer: 1600,
      showConfirmButton: false,
    });
  };

  const handleUndoAi = () => {
    if (previousNotes == null) return;
    const restored = previousNotes;
    setPreviousNotes(null);
    setFormData((prev) => ({
      ...prev,
      notes: restored,
      fieldsData: setFieldValue(prev.fieldsData, prev.currentField, restored),
    }));
    Swal.fire({
      icon: "info",
      title: "Reverted",
      text: "Restored previous notes text.",
      timer: 1400,
      showConfirmButton: false,
    });
  };

  const handleButtonClick = (fieldName) => {
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch { }
      setIsListening(false);
    }
    setPreviousNotes(null);
    setSelectedField(fieldName);
    setFormData((prev) => {
      let fd = setFieldValue(prev.fieldsData, prev.currentField, prev.notes);
      let val = getFieldValue(fd, fieldName);
      if (fieldName === "DOA AND DOD") {
        const defVal = getPredefinedValueForField(fieldName);
        val = formatDoaDodWithExtras(val, prev.doa, prev.doaTime, prev.dod, prev.dodTime, defVal);
        fd = setFieldValue(fd, fieldName, val);
      } else {
        if (!val || !val.trim()) {
          const defVal = getPredefinedValueForField(fieldName);
          if (defVal) {
            val = defVal;
            fd = setFieldValue(fd, fieldName, val);
          }
        }
        if (
          isAdviceOnDischargeField(fieldName) ||
          String(val || "").split("\n").some((l) => ADVICE_REVIEW_REGEX.test(l.trim()))
        ) {
          val = updateAdviceReviewDate(val, prev.nextReviewDate, Boolean(val && val.trim()));
          fd = setFieldValue(fd, fieldName, val);
        }
      }
      return {
        ...prev,
        fieldsData: sortFieldsDataByUiOrder(fd, noteFields),
        currentField: fieldName,
        notes: val || "",
      };
    });
    notesRef.current?.focus();
  };

  const prepareDiseasesPayload = () => {
    if (!selectedDiseases.length) return { diseaseCode: "", disease: "" };
    return {
      diseaseCode: selectedDiseases.map((d) => d.code).join(", "),
      disease: selectedDiseases.map((d) => d.name).join("; "),
    };
  };

  const validateSummaryForm = () => {
    if (!formData.ipNo || !String(formData.ipNo).trim()) {
      Swal.fire("Validation Error", "IP Number is mandatory.", "warning");
      return false;
    }
    if (!formData.uhid || !String(formData.uhid).trim()) {
      Swal.fire("Validation Error", "UHID is mandatory.", "warning");
      return false;
    }
    if (!formData.doa || !String(formData.doa).trim()) {
      Swal.fire("Validation Error", "Date of Admission (D.O.A) is mandatory.", "warning");
      return false;
    }
    if (!formData.dod || !String(formData.dod).trim()) {
      Swal.fire("Validation Error", "Date of Discharge (D.O.D) is mandatory.", "warning");
      return false;
    }
    if (!formData.nextReviewDate || !String(formData.nextReviewDate).trim()) {
      Swal.fire("Validation Error", "Next Review Date is mandatory.", "warning");
      return false;
    }
    const isValidDoctor = doctors.some(
      (d) => (d.employeeName || "").trim().toUpperCase() === String(formData.doctor || "").trim().toUpperCase()
    );
    if (!formData.doctor || !isValidDoctor) {
      Swal.fire(
        "Validation Error",
        "Please select a valid Consultant Doctor from the dropdown list.",
        "warning"
      );
      return false;
    }
    if (!formData.summaryNo && !(formData.summaryType && String(formData.summaryType).trim())) {
      Swal.fire("Validation Error", "Summary Type is mandatory.", "warning");
      return false;
    }
    if (!Array.isArray(selectedDiseases) || selectedDiseases.length === 0) {
      Swal.fire(
        "Validation Error",
        "ICD-11 Diagnoses is mandatory. Please select at least one diagnosis.",
        "warning"
      );
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateSummaryForm()) return;

    let fds = formData.fieldsData || [];
    if (formData.currentField && formData.notes) {
      fds = setFieldValue(
        formData.fieldsData,
        formData.currentField,
        formData.notes
      );
      setFormData((prev) => ({ ...prev, fieldsData: sortFieldsDataByUiOrder(fds, noteFields) }));
    }
    const dp = prepareDiseasesPayload();
    const sortedFields = sortFieldsDataByUiOrder(
      fds.filter((f) => f.key !== "undefined" && f.value !== ""),
      noteFields
    );
    const payload = {
      ...formData,
      surgeryDate: formData.surgeryDate || null,
      nextReviewDate: formData.nextReviewDate || null,
      doa: formData.doa || null,
      dod: formData.dod || null,
      doaTime: formData.doaTime || null,
      dodTime: formData.dodTime || null,
      summaryType: undefined,
      heading: (formData.heading || "").trim(),
      headingNo: undefined,
      date: new Date().toISOString(),
      diseaseCode: dp.diseaseCode,
      disease: dp.disease,
      selectedDiseases,
      fieldsData: sortedFields,
    };
    const r = await apiRequest(`${HMSURL}summaries/create/`, "POST", payload);
    if (r.success) {
      Swal.fire("Success", "Summary successfully created!", "success");
      resetForm();
      await fetchSummaries({
        fromDate: filters.fromDate,
        toDate: filters.toDate,
        summaryType: filters.summaryType,
      });
    } else {
      Swal.fire("Error", r.error || "Failed to submit summary.", "error");
    }
  };

  const handleUpdate = async () => {
    if (!validateSummaryForm()) return;

    const fd = setFieldValue(
      formData.fieldsData,
      formData.currentField,
      formData.notes
    );
    const filtered = fd.filter(
      (f) => f.value !== undefined && f.value !== "" && f.key !== "undefined"
    );
    if (!filtered.length) {
      Swal.fire("Validation Error", "Please fill in the required fields.", "warning");
      return;
    }
    const sortedFields = sortFieldsDataByUiOrder(filtered, noteFields);
    const dp = prepareDiseasesPayload();
    const r = await apiRequest(
      `${HMSURL}update-summary/${editingIpNo}/`,
      "PATCH",
      {
        ...formData,
        surgeryDate: formData.surgeryDate || null,
        nextReviewDate: formData.nextReviewDate || null,
        doa: formData.doa || null,
        dod: formData.dod || null,
        doaTime: formData.doaTime || null,
        dodTime: formData.dodTime || null,
        summaryType: undefined,
        heading: (formData.heading || "").trim(),
        headingNo: undefined,
        diseaseCode: dp.diseaseCode,
        disease: dp.disease,
        selectedDiseases,
        fieldsData: sortedFields,
      }
    );
    if (r.success) {
      Swal.fire("Success", "Summary updated successfully!", "success");
      resetForm();
      await fetchSummaries({
        fromDate: filters.fromDate,
        toDate: filters.toDate,
        summaryType: filters.summaryType,
      });
    } else {
      Swal.fire("Error", `Failed to update summary: ${r.error || "Unknown error"}`, "error");
    }
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setReviewInterval("");
    setSelectedField("");
    setIsEditMode(false);
    setEditingIpNo(null);
    setSelectedDiseases([]);
  };

  const handleEdit = async (ipNo) => {
    const r = await apiRequest(
      `${HMSURL}get-editsummary/${encodeURIComponent(ipNo)}/`,
      "GET"
    );
    if (r.success) {
      const d = r.data;
      let parsedFD = [];
      try {
        const raw =
          typeof d.fieldsData === "string"
            ? JSON.parse(d.fieldsData)
            : d.fieldsData || [];
        parsedFD = normalizeFieldsData(raw);
      } catch { }
      let parsedDiseases = [];
      try {
        const raw =
          typeof d.selectedDiseases === "string"
            ? JSON.parse(d.selectedDiseases)
            : d.selectedDiseases;
        if (Array.isArray(raw) && raw.length > 0) parsedDiseases = raw;
      } catch { }
      if (parsedDiseases.length === 0 && d.diseaseCode && d.disease) {
        const codes = d.diseaseCode.split(", "),
          names = d.disease.split("; ");
        parsedDiseases = codes.map((code, i) => ({
          id: `${code}-${Date.now()}-${i}`,
          code: code.trim(),
          name: (names[i] || "").trim(),
        }));
      }

      const sType = summaryTypeOptions.find(
        (t) =>
          (d.summaryNo && String(t.summaryNo) === String(d.summaryNo)) ||
          (d.summaryType &&
            t.summaryType &&
            t.summaryType.trim().toUpperCase() === d.summaryType.trim().toUpperCase())
      );
      let orderedHeadings = [];
      if (sType && Array.isArray(sType.headings)) {
        orderedHeadings = [...sType.headings]
          .sort((a, b) => (Number(a.order_id) || 0) - (Number(b.order_id) || 0))
          .map((h) => (typeof h === "string" ? h : h.heading))
          .filter(Boolean);
      }
      const sortedFD = sortFieldsDataByUiOrder(parsedFD, orderedHeadings);
      let updatedSortedFD = sortedFD;
      const doaDodVal = getFieldValue(sortedFD, "DOA AND DOD");
      if (doaDodVal !== undefined) {
        let defVal = "";
        if (sType && Array.isArray(sType.headings)) {
          const hObj = sType.headings.find(
            (h) => (typeof h === "object" ? h.heading : h)?.trim().toLowerCase() === "doa and dod"
          );
          if (typeof hObj === "object") {
            defVal = hObj.defaultValue || hObj.default_value || "";
          }
        }
        const formatted = formatDoaDodWithExtras(doaDodVal, d.doa, d.doaTime, d.dod, d.dodTime || "17:00", defVal);
        updatedSortedFD = setFieldValue(sortedFD, "DOA AND DOD", formatted);
      }

      const savedReviewDate = d.nextReviewDate ? String(d.nextReviewDate).slice(0, 10) : "";
      const adviceEntry = updatedSortedFD.find((f) => isAdviceOnDischargeField(f?.key));
      if (adviceEntry && savedReviewDate) {
        const syncedAdvice = updateAdviceReviewDate(adviceEntry.value, savedReviewDate, true);
        updatedSortedFD = setFieldValue(updatedSortedFD, adviceEntry.key, syncedAdvice);
      }

      const resolvedEditDoc = resolveDoctorName(d.doctor) || (d.doctor || "").toUpperCase();
      const rawEditExplained = (d.explainedBy || "").trim();
      let resolvedEditExplained = rawEditExplained
        ? (isLikelyEmpId(rawEditExplained) && resolveDoctorName(rawEditExplained)
          ? formatExplainedByName(resolveDoctorName(rawEditExplained))
          : rawEditExplained)
        : "";
      if (hasDuplicateDrPrefix(resolvedEditExplained)) {
        resolvedEditExplained = formatExplainedByName(resolvedEditExplained);
      }

      setFormData({
        ...d,
        doctor: resolvedEditDoc,
        explainedBy: resolvedEditExplained,
        explainedTo: d.explainedTo || "",
        summaryNo: d.summaryNo || "",
        summaryType: d.summaryType || "",
        headingNo: d.headingNo || "",
        heading: d.heading || "",
        dodTime: d.dodTime || "17:00",
        notes: "",
        fieldsData: updatedSortedFD,
        currentField: "",
      });
      setSelectedDiseases(parsedDiseases);
      const matchedInterval =
        ["1W", "2W", "1M"].find(
          (opt) => calculateNextReviewDate(d.dod, opt) === savedReviewDate
        ) || "";
      setReviewInterval(matchedInterval);
      setIsEditMode(true);
      setEditingIpNo(ipNo);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      Swal.fire("Error", "Summary not found", "error");
    }
  };

  const handlePrint = (ipNo, date = null) =>
    navigate(`/SummaryPrint/${encodeURIComponent(ipNo)}`, {
      state: { ipNo, date },
    });

  const refreshSummaries = () =>
    fetchSummaries({
      fromDate: filters.fromDate,
      toDate: filters.toDate,
      summaryType: filters.summaryType,
    });

  const handleDelete = async (ipNo) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This summary will be marked as Deleted. You can revert it later.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, delete it!",
    });
    if (!result.isConfirmed) return;

    const r = await apiRequest(`${HMSURL}delete-summary/${encodeURIComponent(ipNo)}/`, "PATCH");
    if (r.success) {
      Swal.fire("Deleted!", "Summary marked as deleted.", "success");
      await refreshSummaries(); // row now shows immediately with "Deleted" status
    } else {
      Swal.fire("Error", "Error deleting summary: " + (r.error || "Unknown error"), "error");
    }
  };

  const handleRevert = async (ipNo) => {
    const result = await Swal.fire({
      title: "Revert delete?",
      text: "This will restore the discharge summary to its previous state.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#0d9488",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, revert",
    });
    if (!result.isConfirmed) return;

    const r = await apiRequest(`${HMSURL}revert-summary/${encodeURIComponent(ipNo)}/`, "PATCH");
    if (r.success) {
      Swal.fire("Restored!", "Summary restored successfully.", "success");
      await refreshSummaries();
    } else {
      Swal.fire("Error", "Error reverting summary: " + (r.error || "Unknown error"), "error");
    }
  };

  const handlePreliminaryApprove = async (ipNo) => {
    const result = await Swal.fire({
      title: "Preliminary approve?",
      text: "This marks the summary as prepared and ready for final approval.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#0284c7",
      confirmButtonText: "Yes, preliminary approve",
    });
    if (!result.isConfirmed) return;

    const r = await apiRequest(
      `${HMSURL}preliminary-approve-summary/${encodeURIComponent(ipNo)}/`,
      "PATCH",
      { preliminary_approve: true }
    );
    if (r.success) {
      Swal.fire("Done", "Summary preliminarily approved!", "success");
      await fetchSummaries({
        fromDate: filters.fromDate,
        toDate: filters.toDate,
        summaryType: filters.summaryType,
      });
    } else {
      Swal.fire("Error", r.error || "Failed to preliminary approve", "error");
    }
  };

  const handleApprove = async (ipNo) => {
    const r = await apiRequest(`${HMSURL}approve-summary/${ipNo}/`, "PATCH", {
      approve: true,
    });
    if (r.success) {
      Swal.fire("Approved!", "Summary approved successfully!", "success");
      await fetchSummaries({
        fromDate: filters.fromDate,
        toDate: filters.toDate,
        summaryType: filters.summaryType,
      });
    } else {
      Swal.fire("Error", "Error approving summary: " + (r.error || "Unknown error"), "error");
    }
  };

  const openRevertApprovalModal = (summary) => {
    if (!summary) return;
    const hasFinal = Boolean(summary.approve);
    const hasPrelim = Boolean(summary.preliminary_approve);
    setRevertApprovalTarget(summary);
    if (hasFinal && hasPrelim) {
      setRevertFinalChecked(false);
      setRevertPrelimChecked(false);
    } else {
      setRevertFinalChecked(hasFinal);
      setRevertPrelimChecked(!hasFinal && hasPrelim);
    }
  };

  const handleRevertApprovalSubmit = async () => {
    if (!revertApprovalTarget) return;
    const ipNo = revertApprovalTarget.ipNo;
    const hasFinal = Boolean(revertApprovalTarget.approve);

    if (!revertFinalChecked && !revertPrelimChecked) {
      Swal.fire("Selection Required", "Please select at least one approval to revert.", "warning");
      return;
    }
    if (revertPrelimChecked && hasFinal && !revertFinalChecked) {
      Swal.fire(
        "Validation Error",
        "Please revert Final Approval before or together with Preliminary Approval.",
        "warning"
      );
      return;
    }

    setRevertingApproval(true);
    const r = await apiRequest(
      `${HMSURL}revert-approval-summary/${encodeURIComponent(ipNo)}/`,
      "PATCH",
      {
        revert_final: revertFinalChecked,
        revert_preliminary: revertPrelimChecked,
      }
    );
    setRevertingApproval(false);

    if (r.success) {
      setRevertApprovalTarget(null);
      setRevertFinalChecked(false);
      setRevertPrelimChecked(false);
      Swal.fire("Reverted!", r.data?.message || "Approval reverted successfully!", "success");
      await refreshSummaries();
    } else {
      Swal.fire("Error", r.error || "Failed to revert approval", "error");
    }
  };

  const handleCancelEdit = async () => {
    const result = await Swal.fire({
      title: "Cancel editing?",
      text: "Unsaved changes will be lost.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, cancel"
    });

    if (result.isConfirmed) {
      resetForm();
    }
  };

  const fmtDate = (d) => formatDisplayDate(d);

  const fmtDateTime = (d) => {
    if (!d) return "—";
    try {
      let dateObj;
      if (typeof d === "string") {
        if (!d.endsWith("Z") && !/[+-]\d{2}:\d{2}$/.test(d)) {
          dateObj = new Date(d + "Z");
        } else {
          dateObj = new Date(d);
        }
      } else {
        dateObj = new Date(d);
      }
      if (isNaN(dateObj.getTime())) return String(d);
      return dateObj.toLocaleString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return String(d);
    }
  };

  const todayStr = new Date().toISOString().split("T")[0];
  const [filters, setFilters] = useState({
    fromDate: todayStr,
    toDate: todayStr,
    patient: "",
    doctor: "",
    status: "",
    summaryType: "",
    uhid: "",
    ipNo: "",
  });
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };
  const handleSummaryTypeFilterChange = (e) => {
    const value = e.target.value;
    setFilters((prev) => ({ ...prev, summaryType: value }));
    fetchSummaries({
      fromDate: filters.fromDate,
      toDate: filters.toDate,
      summaryType: value,
    });
  };
  const clearFilters = () => {
    const empty = {
      fromDate: todayStr,
      toDate: todayStr,
      patient: "",
      doctor: "",
      status: "",
      summaryType: "",
      uhid: "",
      ipNo: "",
    };
    setFilters(empty);
    fetchSummaries({ fromDate: empty.fromDate, toDate: empty.toDate });
  };
  const applyServerFilters = () =>
    fetchSummaries({
      fromDate: filters.fromDate,
      toDate: filters.toDate,
      summaryType: filters.summaryType,
    });

  const doctorOptions = useMemo(
    () =>
      (doctors || [])
        .map((d) => {
          const name = (d.employeeName || "").trim();
          return { label: name, value: name };
        })
        .filter((o) => o.value),
    [doctors]
  );

  const selectedDoctorOption = useMemo(() => {
    if (!formData.doctor) return null;
    const current = String(formData.doctor).trim();
    const cur = current.toLowerCase();
    const found = doctors.find(
      (d) =>
        String(d.employeeId || "").trim().toLowerCase() === cur ||
        (d.employeeName || "").trim().toLowerCase() === cur
    );
    const name = found ? (found.employeeName || "").trim() : current;
    return { label: name, value: name };
  }, [formData.doctor, doctors]);


  // Handle returning from SummaryPrint with archiveFilter (ipNo + date)
  useEffect(() => {
    if (location.state?.archiveFilter) {
      const { ipNo: archIp, date: archDate } = location.state.archiveFilter;
      const targetDate = archDate || todayStr;

      setFilters((prev) => ({
        ...prev,
        ipNo: archIp || prev.ipNo,
        fromDate: targetDate,
        toDate: targetDate,
      }));

      fetchSummaries({
        fromDate: targetDate,
        toDate: targetDate,
      });

      // Clear the state to avoid reapplying on page refresh
      navigate(location.pathname, { replace: true, state: {} });

      // Smooth scroll to the Discharge Summaries Archive section
      setTimeout(() => {
        const archiveEl = document.getElementById("discharge-summaries-archive");
        if (archiveEl) {
          archiveEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 350);
    }
  }, [location.state]);
  /* Normalise doctor text: uppercase, drop "DR." prefix and punctuation, collapse spaces */
  /* Consultant Doctor name exactly as returned by the API (no case change) */
  const getConsultantName = (s) =>
    String(
      resolveEmpName(
        s.doctor || s.consultant,
        s.doctor_name || s.consultant_name
      ) || ""
    ).trim();

  /* Filter options come from the rows themselves, so they always match */
  const summaryDoctorOptions = useMemo(() => {
    const names = new Set();
    summaries.forEach((s) => {
      const n = getConsultantName(s);
      if (n) names.add(n);
    });
    return [...names]
      .sort((a, b) => a.localeCompare(b))
      .map((n) => ({ label: n, value: n }));
  }, [summaries, doctors, empNameMap]);

  /* Exact match on the Consultant Doctor column (ignores only case and spacing) */
  const matchesDoctorFilter = (s, docFilter) => {
    const target = String(docFilter || "").trim().toLowerCase();
    if (!target) return true;
    return getConsultantName(s).toLowerCase() === target;
  };

  const filteredSummaries = summaries.filter(
    (s) =>
      (!filters.patient ||
        (s.patient || "").toLowerCase().includes(filters.patient.toLowerCase().trim())) &&
      matchesDoctorFilter(s, filters.doctor) &&
      (!filters.status ||
        (filters.status === "approved" ? s.approve :
          filters.status === "deleted" ? s.is_active === false :
            (s.is_active !== false && !s.approve))) &&
      (!filters.uhid ||
        (s.uhid || "").toLowerCase().includes(filters.uhid.toLowerCase().trim())) &&
      (!filters.ipNo ||
        (s.ipNo || "").toLowerCase().includes(filters.ipNo.toLowerCase().trim())) &&
      (!filters.summaryType ||
        (s.summaryType || "").trim().toLowerCase() === filters.summaryType.trim().toLowerCase())
  );

  /* ─── Filter input style (compact) ───────────────────────────────────── */
  const fi = { ...S.inp, height: 38, fontSize: 13 };
  const fs = { ...S.sel, height: 38, fontSize: 13 };

  const currentActiveField = (selectedField || formData.currentField || "").trim().toUpperCase();
  const isConsultantSection = currentActiveField.includes("CONSULTANT") || currentActiveField.includes("CONSULTING");
  const activeFieldKey = selectedField || formData.currentField;
  const activeHeadingConfig = getPredefinedHeadingConfig(activeFieldKey);
  const activeHeadingOptions = activeHeadingConfig.defaultOptions;

  const selectedDynamicOptionIds = useMemo(() => {
    if (!activeHeadingOptions.length) return [];
    const currentText = formData.notes || "";
    if (!currentText) return [];
    return activeHeadingOptions
      .filter((opt) => currentText.includes(opt.text))
      .map((opt) => opt.id);
  }, [activeHeadingOptions, formData.notes]);

  const handleToggleDynamicOption = (optId) => {
    if (!activeFieldKey || !activeHeadingOptions.length) return;
    const isSelected = selectedDynamicOptionIds.includes(optId);
    const nextIds = isSelected
      ? selectedDynamicOptionIds.filter((id) => id !== optId)
      : [...selectedDynamicOptionIds, optId];

    setFormData((prev) => {
      const currentText = prev.notes || "";
      const nonOptionText = extractNonOptionText(currentText, activeHeadingOptions);
      const baseRemaining = nonOptionText || activeHeadingConfig.defaultValue || "";
      const nextText = buildTextWithSelectedOptions({
        selectedIds: nextIds,
        optionsList: activeHeadingOptions,
        remainingText: baseRemaining,
        nextReviewDate: prev.nextReviewDate,
        ensureReviewDate: isAdviceOnDischargeField(activeFieldKey),
      });
      return {
        ...prev,
        notes: nextText,
        fieldsData: setFieldValue(prev.fieldsData, activeFieldKey, nextText),
      };
    });
  };

  const handleClearDynamicOptions = () => {
    if (!activeFieldKey || !activeHeadingOptions.length) return;
    setFormData((prev) => {
      const currentText = prev.notes || "";
      const nonOptionText = extractNonOptionText(currentText, activeHeadingOptions);
      const nextText = buildTextWithSelectedOptions({
        selectedIds: [],
        optionsList: activeHeadingOptions,
        remainingText: nonOptionText,
        nextReviewDate: prev.nextReviewDate,
        ensureReviewDate: isAdviceOnDischargeField(activeFieldKey),
      });
      return {
        ...prev,
        notes: nextText,
        fieldsData: setFieldValue(prev.fieldsData, activeFieldKey, nextText),
      };
    });
  };
  const filteredModalDoctors = doctors.filter((doc) => {
    if (!doctorSearchQuery.trim()) return true;
    const q = doctorSearchQuery.trim().toLowerCase();
    const name = (doc.employeeName || "").toLowerCase();
    const dept = (doc.department || "").toLowerCase();
    return name.includes(q) || dept.includes(q);
  });

  const visibleNoteFields = noteFields.filter((f) =>
    f.toLowerCase().includes((sidebarSearch || "").trim().toLowerCase())
  );
  const filledFieldsCount = noteFields.filter((f) => {
    const val =
      f === selectedField && formData.notes !== undefined && formData.notes !== null
        ? formData.notes
        : getFieldValue(formData.fieldsData, f);
    return Boolean(val?.trim());
  }).length;

  /* ─── Render ──────────────────────────────────────────────────────────── */
  return (
    <PageWrapper>
      <style>{SUMMARY_CUSTOM_STYLES}</style>
      <div style={S.inner}>
        {/* Top bar */}
        <div style={S.topBar} className="sum-top-bar">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={S.titleIcon}>
              <FileText size={22} />
            </span>
            <div>
              <h1 style={S.pageTitle} className="sum-page-title">
                {isEditMode ? "Edit Discharge Summary" : "Discharge Summary"}
              </h1>
              <span style={{ fontSize: 12, color: "#64748b", fontWeight: 500 }}>
                Clinical Inpatient Documentation & Discharge Protocol
              </span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {isEditMode && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  background: "#eff6ff",
                  border: "1.5px solid #93c5fd",
                  color: "#1d4ed8",
                  padding: "5px 12px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                <Edit size={13} /> Editing IP: {editingIpNo}
              </span>
            )}
            <div style={S.datePill}>
              <Calendar size={15} color="#0d9488" />
              <span>{currentDate}</span>
            </div>
          </div>
        </div>

        {/* Edit banner */}
        {isEditMode && (
          <div style={S.editBanner}>
            <Edit size={18} color={T.sky} />
            <div style={{ flex: 1 }}>
              <span>
                Currently editing active discharge record for IP No:&nbsp;
                <strong style={{ color: T.teal }}>{editingIpNo}</strong>
                {formData.patient && (
                  <span> &bull; Patient: <strong style={{ color: "#0f172a" }}>{formData.patient}</strong></span>
                )}
                &nbsp;— Review and update clinical fields below, then click Update Summary.
              </span>
            </div>
            <button
              type="button"
              onClick={handleCancelEdit}
              style={{
                background: "transparent",
                border: "1px solid #93c5fd",
                color: "#1e40af",
                padding: "4px 10px",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Cancel Edit
            </button>
          </div>
        )}

        {/* ── Patient Info Card (Clean 12-Column Balanced Grid) ── */}
        <div style={S.card} className="sum-card-lift">
          <div style={S.cardHead} className="sum-card-head-responsive">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={S.cardHeadBar} />
              <User size={16} />
              <span>Patient & Admission Details</span>
            </div>
            {formData.ipNo && (
              <span
                style={{
                  fontSize: 12,
                  color: T.teal,
                  fontWeight: 700,
                  textTransform: "none",
                  background: T.tealLt,
                  padding: "3px 12px",
                  borderRadius: 20,
                  border: `1px solid ${T.tealGlow}`,
                }}
              >
                IP: {formData.ipNo}
              </span>
            )}
          </div>
          <div style={S.cardBody} className="sum-card-body-responsive">
            <div className="sum-patient-grid">
              {/* Row 1: Identification */}
              <Fld label={<>IP Number <span style={{ color: "#ef4444" }}>*</span></>} className="sum-col-ip">
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <CInp
                    name="ipNo"
                    value={formData.ipNo}
                    onChange={handleChange}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        openIpSearchModal();
                      }
                    }}
                    readOnly={isEditMode}
                    placeholder="Enter IP No…"
                    style={{ flex: 1 }}
                  />
                  {!isEditMode && (
                    <button
                      type="button"
                      style={{ ...S.searchMicroBtn, height: 38, padding: "0 13px", flexShrink: 0 }}
                      onClick={openIpSearchModal}
                      title="Search IP Number"
                    >
                      <Search size={13} /> Search
                    </button>
                  )}
                </div>
              </Fld>

              <Fld label={<>UHID <span style={{ color: "#ef4444" }}>*</span></>} className="sum-col-uhid">
                <CInp
                  name="uhid"
                  value={formData.uhid}
                  onChange={handleChange}
                  placeholder="UHID"
                />
              </Fld>

              <Fld
                label={
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <span>Patient Name</span>
                    {formData.is_high_risk && (
                      <HighRiskBadge reason={formData.high_risk_reason} size="sm" />
                    )}
                  </span>
                }
                className="sum-col-name"
              >
                <CInp
                  name="patient"
                  value={formData.patient}
                  onChange={handleChange}
                  placeholder="Patient Full Name"
                />
              </Fld>

              <Fld label="Age" className="sum-col-age">
                <CInp
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="Age"
                />
              </Fld>

              <Fld label="Gender" className="sum-col-gender">
                <CInp
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  placeholder="Gender"
                />
              </Fld>

              <Fld label="Room No" className="sum-col-room">
                <CInp
                  name="roomNo"
                  value={formData.roomNo}
                  onChange={handleChange}
                  placeholder="Room"
                />
              </Fld>

              {/* Row 2: Timeline & Dates */}
              <Fld label="Summary Date" className="sum-col-date">
                <CInp
                  value={isEditMode ? fmtDate(formData.date) : currentDate}
                  readOnly
                  style={{ background: T.bgAlt, color: "#334155", fontWeight: 600 }}
                />
              </Fld>

              <Fld label={<>D.O.A <span style={{ color: "#ef4444" }}>*</span></>} className="sum-col-doa">
                <CInp
                  name="doa"
                  value={formData.doa}
                  onChange={handleChange}
                  placeholder="DD/MM/YYYY"
                />
              </Fld>

              <Fld label="DOA Time" className="sum-col-doatime">
                <CInp
                  name="doaTime"
                  value={formData.doaTime}
                  onChange={handleChange}
                  placeholder="HH:MM"
                />
              </Fld>

              <Fld label={<>D.O.D <span style={{ color: "#ef4444" }}>*</span></>} className="sum-col-dod">
                <CInp
                  type="date"
                  name="dod"
                  value={formData.dod}
                  onChange={handleChange}
                  required
                />
              </Fld>

              <Fld label="DOD Time" className="sum-col-dodtime">
                <CInp
                  type="time"
                  name="dodTime"
                  value={formData.dodTime}
                  onChange={handleChange}
                />
              </Fld>

              <Fld label="Surgery Date" className="sum-col-surg">
                <CInp
                  type="date"
                  name="surgeryDate"
                  value={formData.surgeryDate || ""}
                  onChange={handleChange}
                />
              </Fld>

              <Fld label={<>Next Review Date <span style={{ color: "#ef4444" }}>*</span></>} className="sum-col-review">
                <CInp
                  type="date"
                  name="nextReviewDate"
                  value={formData.nextReviewDate || ""}
                  onChange={handleChange}
                  required
                />
                <div
                  role="radiogroup"
                  aria-label="Next Review Date Quick Interval"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    marginTop: 6,
                    flexWrap: "wrap",
                  }}
                >
                  {[
                    { value: "1W", label: "1W" },
                    { value: "2W", label: "2W" },
                    { value: "1M", label: "1M" },
                  ].map((opt) => {
                    const active = reviewInterval === opt.value;
                    return (
                      <label
                        key={opt.value}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          padding: "3px 8px",
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: "pointer",
                          border: `1px solid ${active ? T.teal : "#cbd5e1"}`,
                          background: active ? T.tealLt : "#f8fafc",
                          color: active ? T.tealDk : "#475569",
                          userSelect: "none",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <input
                          type="radio"
                          name="nextReviewInterval"
                          value={opt.value}
                          checked={active}
                          onChange={() => handleReviewIntervalChange(opt.value)}
                          style={{
                            accentColor: T.teal,
                            margin: 0,
                            cursor: "pointer",
                          }}
                        />
                        {opt.label}
                      </label>
                    );
                  })}
                </div>
              </Fld>

              {/* Row 3: Assignment & Metadata */}
              <Fld label={<>Consultant Doctor <span style={{ color: "#ef4444" }}>*</span></>} className="sum-col-doc">
                <ReactSelect
                  value={selectedDoctorOption}
                  onChange={(selected) => {
                    const val = selected ? (selected.value || "").trim() : "";
                    setFormData((prev) => ({
                      ...prev,
                      doctor: val,
                      explainedBy: prev.explainedBy,
                    }));
                  }}
                  options={doctorOptions}
                  placeholder="— SEARCH & SELECT DOCTOR —"
                  isClearable
                  isSearchable
                  styles={{
                    control: (provided, state) => ({
                      ...provided,
                      minHeight: 38,
                      height: 38,
                      borderRadius: 8,
                      borderColor: state.isFocused ? "#0d9488" : "#cbd5e1",
                      boxShadow: state.isFocused ? "0 0 0 3px rgba(13, 148, 136, 0.16)" : "none",
                      fontSize: 13,
                      fontWeight: 500,
                      backgroundColor: "#ffffff",
                      "&:hover": {
                        borderColor: "#0d9488",
                      },
                    }),
                    valueContainer: (provided) => ({
                      ...provided,
                      padding: "0 8px",
                      height: 38,
                    }),
                    input: (provided) => ({
                      ...provided,
                      margin: 0,
                      padding: 0,
                      fontSize: 13,
                    }),
                    menu: (provided) => ({
                      ...provided,
                      zIndex: 9999,
                      fontSize: 12.5,
                    }),
                    menuPortal: (provided) => ({ ...provided, zIndex: 9999 }),
                    option: (provided, state) => ({
                      ...provided,
                      backgroundColor: state.isSelected
                        ? "#0d9488"
                        : state.isFocused
                          ? "rgba(13, 148, 136, 0.1)"
                          : "white",
                      color: state.isSelected ? "white" : "#0f172a",
                      cursor: "pointer",
                      padding: "8px 12px",
                    }),
                    singleValue: (provided) => ({
                      ...provided,
                      color: "#0f172a",
                      fontWeight: 600,
                      fontSize: 13,
                    }),
                    placeholder: (provided) => ({
                      ...provided,
                      color: "#94a3b8",
                      fontSize: 12.5,
                      textTransform: "none",
                    }),
                  }}
                  menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                />
              </Fld>

              <Fld label={<>Summary Type <span style={{ color: "#ef4444" }}>*</span></>} className="sum-col-type">
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <select
                    id="summaryTypeSelect"
                    name="summaryNo"
                    value={formData.summaryNo}
                    onChange={handleSummaryTypeSelect}
                    style={{ ...S.sel, flex: 1 }}
                  >
                    <option value="">— SELECT SUMMARY TYPE —</option>
                    {formData.summaryNo &&
                      !summaryTypeOptions.some(
                        (t) =>
                          String(t.summaryNo) === String(formData.summaryNo)
                      ) && (
                        <option value={formData.summaryNo}>
                          {formData.summaryType || formData.summaryNo}
                        </option>
                      )}
                    {summaryTypeOptions
                      .filter(
                        (t) =>
                          t.is_active !== false ||
                          String(t.summaryNo) === String(formData.summaryNo)
                      )
                      .map((t, i) => (
                        <option key={t.summaryNo || i} value={t.summaryNo}>
                          {t.summaryType}
                        </option>
                      ))}
                  </select>
                  {canApprove && (
                    <button
                      id="manageSummaryTypesBtn"
                      type="button"
                      onClick={() => setShowManageSummaryTypeModal(true)}
                      title="Manage Summary Types"
                      style={{
                        ...S.actionBtn(T.teal),
                        flexShrink: 0,
                        height: 38,
                        width: 38,
                        borderRadius: 8,
                        border: `1.5px solid ${T.teal}`,
                        background: `${T.teal}12`,
                      }}
                    >
                      <Plus size={18} color={T.teal} />
                    </button>
                  )}
                </div>
              </Fld>

              <Fld label="Heading / Subtitle" className="sum-col-heading">
                <CInp
                  name="heading"
                  value={formData.heading || ""}
                  onChange={handleChange}
                  placeholder="Optional Heading"
                />
              </Fld>

              <Fld label="Patient Address" className="sum-col-address">
                <CInp
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Area, City, State"
                />
              </Fld>
            </div>

            {/* Row 4: ICD-11 Diagnosis Coding (Integrated & Compact) */}
            <div
              style={{
                marginTop: 18,
                paddingTop: 14,
                borderTop: "1px solid #e2e8f0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, flexWrap: "wrap" }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 11.5,
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.6px",
                    color: "#0f766e",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Stethoscope size={15} color="#0d9488" />
                  ICD‑11 Diagnoses: <span style={{ color: "#ef4444" }}>*</span>
                </span>
                <div style={{ flex: 1, minWidth: 260 }}>
                  <ICD11SearchComponent
                    key={editingIpNo || "new"}
                    onDiseasesChange={(d) => setSelectedDiseases(d)}
                    initialDiseases={selectedDiseases}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Notes Layout ── */}
        <div style={S.notesLayout} className="sum-notes-layout">
          {/* Sidebar */}
          <div style={S.sidebar} className="sum-card-lift sum-sidebar">
            <div style={S.sidebarHead}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Activity size={14} />
                <span>Clinical Fields</span>
              </div>
              {noteFields.length > 0 && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    background: "rgba(255, 255, 255, 0.18)",
                    padding: "2px 8px",
                    borderRadius: 12,
                  }}
                  title={`${filledFieldsCount} of ${noteFields.length} fields filled`}
                >
                  {filledFieldsCount}/{noteFields.length}
                </span>
              )}
            </div>

            {noteFields.length > 0 && (
              <div style={{ padding: "8px 10px", borderBottom: "1px solid #e2e8f0", background: "#f8fafc" }}>
                <div style={{ position: "relative" }}>
                  <Search size={13} style={{ position: "absolute", left: 9, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                  <input
                    type="text"
                    value={sidebarSearch}
                    onChange={(e) => setSidebarSearch(e.target.value)}
                    placeholder="Filter headings…"
                    style={{
                      width: "100%",
                      height: 30,
                      padding: "0 24px 0 28px",
                      fontSize: 11.5,
                      borderRadius: 6,
                      border: "1px solid #cbd5e1",
                      outline: "none",
                      background: "#ffffff",
                      color: "#0f172a",
                    }}
                  />
                  {sidebarSearch && (
                    <X
                      size={13}
                      onClick={() => setSidebarSearch("")}
                      style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", cursor: "pointer", color: "#94a3b8" }}
                    />
                  )}
                </div>
              </div>
            )}

            <div style={{ overflowY: "auto", flex: 1, maxHeight: "calc(100vh - 220px)" }} className="sum-sidebar-scroll">
              {noteFields.length === 0 ? (
                <div style={{ padding: "24px 16px", textAlign: "center", color: T.muted, fontSize: 12.5, lineHeight: 1.5 }}>
                  {formData.summaryNo ? (
                    <>
                      <div style={{ marginBottom: 10, fontWeight: 500 }}>
                        No headings configured for <strong>{formData.summaryType || "this Type"}</strong>.
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const found = summaryTypeOptions.find(
                            (t) => String(t.summaryNo) === String(formData.summaryNo)
                          );
                          if (found) openEditType(found);
                          else openCreateType();
                        }}
                        style={{
                          padding: "7px 14px",
                          fontSize: 12,
                          fontWeight: 600,
                          background: "linear-gradient(135deg, #0d9488 0%, #0284c7 100%)",
                          color: "white",
                          border: "none",
                          borderRadius: 7,
                          cursor: "pointer",
                          boxShadow: "0 2px 6px rgba(13, 148, 136, 0.2)",
                        }}
                      >
                        + Configure Headings
                      </button>
                    </>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "10px 0" }}>
                      <FileText size={24} color="#94a3b8" />
                      <span>Select a <strong>Summary Type</strong> in the form above to view clinical headings.</span>
                    </div>
                  )}
                </div>
              ) : visibleNoteFields.length === 0 ? (
                <div style={{ padding: "20px 14px", textAlign: "center", color: T.muted, fontSize: 12 }}>
                  No headings matching "{sidebarSearch}"
                </div>
              ) : (
                visibleNoteFields.map((field) => {
                  const originalIdx = noteFields.indexOf(field);
                  const fieldValue =
                    field === selectedField && formData.notes !== undefined && formData.notes !== null
                      ? formData.notes
                      : getFieldValue(formData.fieldsData, field);
                  const isFilled = Boolean(fieldValue?.trim());
                  const isSelected = selectedField === field;
                  return (
                    <div
                      key={field}
                      id={`field-btn-${field.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase()}`}
                      className={`sum-sidebar-item ${isFilled ? "sum-filled" : "sum-unfilled"}`}
                      style={S.sidebarItem(isSelected, isFilled)}
                      onClick={() => handleButtonClick(field)}
                      title={field}
                    >
                      <span
                        style={{
                          display: "inline-block",
                          minWidth: 22,
                          fontSize: 11,
                          fontWeight: 700,
                          color: isSelected ? "#0d9488" : "#64748b",
                        }}
                      >
                        {String(originalIdx + 1).padStart(2, "0")}.
                      </span>
                      <span style={{ flex: 1, wordBreak: "break-word", lineHeight: 1.35 }}>{field}</span>
                      {isFilled && (
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: "50%",
                            background: "#16a34a",
                            flexShrink: 0,
                            boxShadow: "0 0 0 2px rgba(22, 163, 74, 0.2)",
                          }}
                          title="Section has notes entered"
                        />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Notes area */}
          <div style={S.notesCard} className="sum-card-lift sum-notes-card-responsive">
            {/* Notes Header with section title & Edit/Preview tab switcher */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingBottom: 14,
                borderBottom: "1px solid #e2e8f0",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              <div>
                <div style={S.notesActiveLabel}>
                  {selectedField ? (
                    <>
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: "50%",
                          background: "#0d9488",
                          display: "inline-block",
                          boxShadow: "0 0 0 3px rgba(13, 148, 136, 0.2)",
                        }}
                      />
                      <span>{selectedField}</span>
                    </>
                  ) : (
                    <span style={{ color: T.muted, fontSize: 13.5, fontWeight: 600 }}>
                      ← Select a clinical field from the sidebar to start writing
                    </span>
                  )}
                </div>
                {selectedField && (
                  <span style={{ fontSize: 11.5, color: "#64748b", fontWeight: 600, marginTop: 3, display: "block" }}>
                    Section {noteFields.indexOf(selectedField) + 1} of {noteFields.length}
                  </span>
                )}
              </div>

              {/* Tab toggle */}
              <div style={S.tabGroup}>
                <button
                  type="button"
                  style={notesTab === "edit" ? S.tabBtnActive : S.tabBtn}
                  onClick={() => setNotesTab("edit")}
                >
                  <Edit size={13} style={{ marginRight: 4 }} />
                  Edit Mode
                </button>
                <button
                  type="button"
                  style={notesTab === "preview" ? S.tabBtnActive : S.tabBtn}
                  onClick={() => setNotesTab("preview")}
                >
                  <Eye size={13} style={{ marginRight: 4 }} />
                  Document Preview
                </button>
              </div>
            </div>

            {/* Formatting Toolbar */}
            <div style={S.notesToolbar}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {/* Bold */}
                <button
                  type="button"
                  style={S.boldBtn}
                  onClick={handleToggleBold}
                  title="Make selected text bold (Ctrl+B)"
                >
                  <Bold size={14} strokeWidth={3} />
                  <span>Bold</span>
                </button>

                {/* Case Menu */}
                <div ref={caseMenuRef} style={{ position: "relative", display: "inline-block" }}>
                  <button
                    id="caseOptionToolbarBtn"
                    type="button"
                    style={{
                      ...S.boldBtn,
                      background: showCaseMenu ? "#f1f5f9" : "#ffffff",
                      borderColor: showCaseMenu ? T.teal : "#cbd5e1",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                    onClick={() => setShowCaseMenu((prev) => !prev)}
                    title="Change text case (Upper Case / Lower Case / Sentence Case)"
                  >
                    <Type size={14} strokeWidth={2.4} color={showCaseMenu ? T.teal : "#0f172a"} />
                    <span>Case</span>
                    <ChevronDown size={12} color={showCaseMenu ? T.teal : "#64748b"} />
                  </button>

                  {showCaseMenu && (
                    <div
                      style={{
                        position: "absolute",
                        top: "calc(100% + 4px)",
                        left: 0,
                        background: "#ffffff",
                        border: "1.5px solid #cbd5e1",
                        borderRadius: 8,
                        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.08)",
                        zIndex: 100,
                        minWidth: 170,
                        padding: "5px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                      }}
                    >
                      <button
                        id="caseOptionUpper"
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          handleTransformCase("upper");
                          setShowCaseMenu(false);
                        }}
                        style={S.caseMenuItem}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "#f1f5f9")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                        title="UPPER CASE: Converts selected text or entire section to capital letters"
                      >
                        <span style={{ fontWeight: 700, color: "#1e293b", fontSize: 12 }}>UPPER CASE</span>
                        <span style={{ fontSize: 10, color: "#94a3b8", fontWeight: 700 }}>ABC</span>
                      </button>

                      <button
                        id="caseOptionLower"
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          handleTransformCase("lower");
                          setShowCaseMenu(false);
                        }}
                        style={S.caseMenuItem}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "#f1f5f9")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                        title="lower case: Converts selected text or entire section to lowercase"
                      >
                        <span style={{ fontWeight: 500, color: "#1e293b", fontSize: 12 }}>lower case</span>
                        <span style={{ fontSize: 10, color: "#94a3b8", fontWeight: 700 }}>abc</span>
                      </button>

                      <button
                        id="caseOptionSentence"
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          handleTransformCase("sentence");
                          setShowCaseMenu(false);
                        }}
                        style={S.caseMenuItem}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "#f1f5f9")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                        title="Sentence case: Capitalizes the first letter of each sentence"
                      >
                        <span style={{ fontWeight: 600, color: "#1e293b", fontSize: 12 }}>Sentence case</span>
                        <span style={{ fontSize: 10, color: "#94a3b8", fontWeight: 700 }}>Abc</span>
                      </button>

                      <div style={{ height: 1, background: "#f1f5f9", margin: "2px 0" }} />

                      <button
                        id="caseOptionTitle"
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          handleTransformCase("title");
                          setShowCaseMenu(false);
                        }}
                        style={S.caseMenuItem}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "#f1f5f9")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                        title="Capitalize Each Word (Title Case)"
                      >
                        <span style={{ fontWeight: 600, color: "#1e293b", fontSize: 12 }}>Capitalize Words</span>
                        <span style={{ fontSize: 10, color: "#94a3b8", fontWeight: 700 }}>Abc Def</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Predefined Default Template */}
                {getPredefinedValueForField(selectedField || formData.currentField) && (
                  <button
                    id="defaultTemplateToolbarBtn"
                    type="button"
                    onClick={() => {
                      const curField = selectedField || formData.currentField;
                      const defVal = getPredefinedValueForField(curField);
                      if (!defVal) return;
                      const applyVal = () => {
                        let finalVal = defVal;
                        if (curField === "DOA AND DOD") {
                          finalVal = formatDoaDodWithExtras("", formData.doa, formData.doaTime, formData.dod, formData.dodTime, defVal);
                        } else if (
                          isAdviceOnDischargeField(curField) ||
                          String(finalVal || "").split("\n").some((l) => ADVICE_REVIEW_REGEX.test(l.trim()))
                        ) {
                          finalVal = updateAdviceReviewDate(finalVal, formData.nextReviewDate);
                        }
                        setFormData((prev) => ({
                          ...prev,
                          notes: finalVal,
                          fieldsData: setFieldValue(prev.fieldsData, curField, finalVal),
                        }));
                        notesRef.current?.focus();
                      };
                      if (formData.notes && formData.notes.trim() && formData.notes.trim() !== defVal.trim()) {
                        Swal.fire({
                          title: "Reset to Default Template?",
                          text: "This will replace current notes in this section with the predefined default template.",
                          icon: "question",
                          showCancelButton: true,
                          confirmButtonText: "Yes, Reset",
                          cancelButtonText: "Cancel",
                          confirmButtonColor: T.teal,
                        }).then((res) => {
                          if (res.isConfirmed) applyVal();
                        });
                      } else {
                        applyVal();
                      }
                    }}
                    style={{
                      ...S.boldBtn,
                      background: "#f0fdf4",
                      borderColor: "#16a34a",
                      color: "#15803d",
                    }}
                    title="Insert or reset to predefined default template configured for this heading"
                  >
                    <FileText size={14} color="#16a34a" />
                    <span>Default Template</span>
                  </button>
                )}

                <div style={{ width: 1, height: 22, background: "#cbd5e1" }} />

                {/* Voice Dictation Language Dropdown */}
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    background: "#ffffff",
                    border: `1.5px solid #cbd5e1`,
                    borderRadius: 7,
                    padding: "3px 8px",
                    height: 32,
                  }}
                  title="Select voice recognition dictation language"
                >
                  <Globe size={13} style={{ color: "#0d9488" }} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b" }}>Lang:</span>
                  <select
                    value={speechLang}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    style={{
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#1e293b",
                      cursor: "pointer",
                      paddingRight: 4,
                    }}
                  >
                    <option value="en-IN">English (India / Medical)</option>
                    <option value="ta-IN">Tamil (தமிழ்)</option>
                    <option value="hi-IN">Hindi (हिन्दी)</option>
                  </select>
                </div>

                {/* Low-Voice Sensitivity Boost Toggle */}
                <button
                  type="button"
                  onClick={toggleMicBoost}
                  style={{
                    ...S.boldBtn,
                    height: 32,
                    padding: "0 10px",
                    background: micBoost ? "#f0fdf4" : "#ffffff",
                    borderColor: micBoost ? "#16a34a" : "#cbd5e1",
                    color: micBoost ? "#15803d" : "#64748b",
                    boxShadow: micBoost ? "0 0 8px rgba(22, 163, 74, 0.25)" : "none",
                  }}
                  title="Toggle Microphone Sensitivity Boost: Amplifies low, soft, or whispered voices"
                >
                  <Volume2 size={13} color={micBoost ? "#16a34a" : "#64748b"} />
                  <span>{micBoost ? "Boost: ON (3×)" : "Boost: OFF"}</span>
                </button>

                {/* Voice Dictation button */}
                <button
                  type="button"
                  style={isListening ? S.micBtnActive : S.micBtn}
                  onClick={toggleSpeechRecognition}
                  title={
                    isListening
                      ? "Click to stop microphone voice recording"
                      : "Click to speak & dictate clinical notes via microphone"
                  }
                >
                  {isListening ? (
                    <>
                      <span style={S.pulsingDot} className="sum-pulse-dot" />
                      <MicOff size={14} />
                      <span>Stop Voice</span>
                    </>
                  ) : (
                    <>
                      <Mic size={14} />
                      <span>Voice Dictation</span>
                    </>
                  )}
                </button>

                <div style={{ width: 1, height: 22, background: "#cbd5e1" }} />

                {/* AI Summarize */}
                <button
                  type="button"
                  style={S.aiBtn}
                  onClick={handleAiSummarize}
                  disabled={isSummarizing || !formData.notes || !formData.notes.trim()}
                  title="AI-format and summarize notes into proper clinical structure"
                >
                  <Sparkles size={14} />
                  <span>{isSummarizing ? "Summarizing…" : "AI Summarize"}</span>
                </button>

                {previousNotes != null && (
                  <button
                    type="button"
                    style={S.undoBtn}
                    onClick={handleUndoAi}
                    title="Undo AI changes and revert to previous notes"
                  >
                    <RotateCcw size={13} />
                    <span>Undo</span>
                  </button>
                )}
              </div>
            </div>

            {/* Live listening banner */}
            {isListening && (
              <div style={S.listeningBanner}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={S.pulsingDot} className="sum-pulse-dot" />
                    <span style={{ fontSize: 12, fontWeight: 700 }}>{speechStatus}</span>
                  </div>

                  {/* Live Mic Volume Level Indicator */}
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      background: "rgba(0, 0, 0, 0.25)",
                      padding: "3px 8px",
                      borderRadius: 12,
                    }}
                    title="Live audio input volume detected from your microphone"
                  >
                    <span style={{ fontSize: 11, color: "#fef08a", fontWeight: 600 }}>🎙️ Mic Input:</span>
                    <div
                      style={{
                        width: 50,
                        height: 7,
                        background: "rgba(255, 255, 255, 0.25)",
                        borderRadius: 4,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.max(4, Math.min(100, audioLevel))}%`,
                          height: "100%",
                          background: audioLevel > 5 ? "#22c55e" : "#ef4444",
                          transition: "width 0.1s ease-out",
                        }}
                      />
                    </div>
                    <span style={{ fontSize: 10, opacity: 0.85 }}>{audioLevel}%</span>
                  </div>

                  {/* Low Voice Sensitivity Boost Toggle Button in Banner */}
                  <button
                    type="button"
                    onClick={toggleMicBoost}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      border: "none",
                      background: micBoost ? "#15803d" : "rgba(0, 0, 0, 0.3)",
                      color: "white",
                      padding: "2px 8px",
                      borderRadius: 10,
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: "pointer",
                      boxShadow: micBoost ? "0 0 6px rgba(34, 197, 94, 0.6)" : "none",
                      transition: "all 0.15s",
                    }}
                    title="Click to toggle Low-Voice Sensitivity Boost (3x amplification for quiet speaking)"
                  >
                    <Volume2 size={11} />
                    <span>{micBoost ? "⚡ Low Voice Boost: ON" : "Boost: OFF"}</span>
                  </button>

                  {/* Language Selector */}
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 4, marginLeft: "auto", flexWrap: "wrap" }}>
                    <span style={{ fontSize: 11, opacity: 0.9 }}>Lang:</span>
                    {[
                      { code: "en-IN", label: "English" },
                      { code: "ta-IN", label: "Tamil (தமிழ்)" },
                      { code: "hi-IN", label: "Hindi (हिन्दी)" },
                    ].map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => handleLanguageChange(l.code)}
                        style={{
                          border: "none",
                          background: speechLang === l.code ? "white" : "rgba(255, 255, 255, 0.2)",
                          color: speechLang === l.code ? "#b91c1c" : "white",
                          padding: "2px 8px",
                          borderRadius: 4,
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleSpeechRecognition}
                  style={{
                    border: "none",
                    background: "#991b1b",
                    color: "white",
                    padding: "4px 14px",
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                    marginLeft: 10,
                    whiteSpace: "nowrap",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                  }}
                >
                  Stop Mic
                </button>
              </div>
            )}

            {notesTab === "edit" ? (
              <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
                {activeHeadingOptions.length > 0 && (
                  <div
                    style={{
                      marginBottom: 12,
                      padding: "12px 14px",
                      background: "#f8fafc",
                      border: "1.5px solid #cbd5e1",
                      borderRadius: 10,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 8,
                        marginBottom: 10,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 800,
                            color: "#0f766e",
                            textTransform: "uppercase",
                            letterSpacing: "0.4px",
                          }}
                        >
                          {activeFieldKey || "Section"} Options
                        </span>
                        <span style={{ fontSize: 11, color: "#64748b", fontWeight: 500 }}>
                          Select one or more options configured in Summary Type
                        </span>
                      </div>
                      {selectedDynamicOptionIds.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearDynamicOptions}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            padding: "3px 10px",
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#dc2626",
                            background: "#fef2f2",
                            border: "1px solid #fecaca",
                            borderRadius: 6,
                            cursor: "pointer",
                          }}
                        >
                          <X size={12} /> Clear ({selectedDynamicOptionIds.length})
                        </button>
                      )}
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                        gap: 8,
                      }}
                    >
                      {activeHeadingOptions.map((opt) => {
                        const checked = selectedDynamicOptionIds.includes(opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleToggleDynamicOption(opt.id)}
                            style={{
                              textAlign: "left",
                              padding: "8px 11px",
                              borderRadius: 8,
                              border: `1.5px solid ${checked ? "#0d9488" : "#cbd5e1"}`,
                              background: checked ? "#f0fdfa" : "#ffffff",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 8,
                              transition: "all 0.15s ease",
                              boxShadow: checked ? "0 0 0 2px rgba(13, 148, 136, 0.14)" : "none",
                            }}
                          >
                            <span
                              style={{
                                width: 16,
                                height: 16,
                                marginTop: 1,
                                borderRadius: 4,
                                border: `1.5px solid ${checked ? "#0d9488" : "#94a3b8"}`,
                                background: checked ? "#0d9488" : "#ffffff",
                                color: "#ffffff",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: 11,
                                fontWeight: 800,
                                flexShrink: 0,
                              }}
                            >
                              {checked ? "✓" : ""}
                            </span>
                            <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                              <span
                                style={{
                                  fontSize: 12,
                                  fontWeight: 700,
                                  color: checked ? "#0f766e" : "#0f172a",
                                }}
                              >
                                {opt.label}
                              </span>
                              {opt.text && opt.text !== opt.label && (
                                <span
                                  style={{
                                    fontSize: 11,
                                    lineHeight: 1.35,
                                    color: "#475569",
                                  }}
                                >
                                  {opt.text}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <textarea
                  id="notesTextarea"
                  ref={notesRef}
                  style={S.textarea}
                  name="notes"
                  placeholder="Type clinical notes here… (Select text and click Bold or press Ctrl+B)"
                  value={formData.notes}
                  onChange={handleChange}
                  onKeyDown={handleNotesKeyDown}
                  onFocus={(e) => {
                    e.target.style.borderColor = T.teal;
                    e.target.style.boxShadow = `0 0 0 3px ${T.tealGlow}`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#cbd5e1";
                    e.target.style.boxShadow = "none";
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "6px 8px",
                    fontSize: 11.5,
                    color: "#64748b",
                    fontWeight: 500,
                  }}
                >
                  <span>
                    Tip: Press{" "}
                    <kbd
                      style={{
                        padding: "2px 7px",
                        background: "#f1f5f9",
                        color: "#0f172a",
                        border: "1.5px solid #cbd5e1",
                        borderRadius: 4,
                        fontSize: 11,
                        fontWeight: 700,
                        fontFamily: "monospace",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
                      }}
                    >
                      Ctrl+B
                    </kbd>{" "}
                    to toggle bold formatting
                  </span>
                  <span>
                    {formData.notes?.trim() ? formData.notes.trim().split(/\s+/).length : 0} words &bull; {formData.notes?.length || 0} characters
                  </span>
                </div>
              </div>
            ) : (
              <div style={S.previewBox}>
                {formData.notes && formData.notes.trim() ? (
                  formData.notes.split("\n").map((line, idx) => (
                    <div
                      key={idx}
                      style={{ minHeight: "1.4em", marginBottom: 3 }}
                    >
                      {renderFormattedText(line)}
                    </div>
                  ))
                ) : (
                  <span style={{ color: T.muted, fontStyle: "italic" }}>
                    No notes entered yet. Switch to Edit mode above to type clinical observations.
                  </span>
                )}
              </div>
            )}

            {/* Discharge Sign-off & Explanation Details (Directly above Quick Insert & Save) */}
            <div
              style={{
                width: "100%",
                boxSizing: "border-box",
                marginTop: 16,
                marginBottom: 14,
                padding: "16px 20px",
                background: "#f8fafc",
                borderRadius: 12,
                border: "1.5px solid #cbd5e1",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                gap: "16px 20px",
              }}
            >
              <div style={{ minWidth: 0, width: "100%" }}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: "#0f766e",
                    marginBottom: 6,
                    textTransform: "uppercase",
                    letterSpacing: "0.4px",
                  }}
                >
                  <Stethoscope size={14} color="#0d9488" />
                  Explained By (Doctor Name)
                </label>
                <div style={{ position: "relative", width: "100%" }}>
                  <input
                    type="text"
                    name="explainedBy"
                    value={formData.explainedBy || ""}
                    onChange={handleChange}
                    placeholder="Doctor Name (e.g. Dr. Rajesh Kumar)"
                    list="explained-by-doctors-list"
                    style={{
                      width: "100%",
                      height: 40,
                      padding: "0 14px",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#0f172a",
                      background: "#ffffff",
                      border: "1.5px solid #cbd5e1",
                      borderRadius: 8,
                      outline: "none",
                      boxSizing: "border-box",
                      minWidth: 0,
                      transition: "all 0.15s ease",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#0d9488";
                      e.target.style.boxShadow = "0 0 0 3px rgba(13, 148, 136, 0.12)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#cbd5e1";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                  <datalist id="explained-by-doctors-list">
                    {doctors.map((doc, i) => (
                      <option key={doc.employeeId || i} value={(doc.employeeName || "").toUpperCase()} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div style={{ minWidth: 0, width: "100%" }}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: "#0f766e",
                    marginBottom: 6,
                    textTransform: "uppercase",
                    letterSpacing: "0.4px",
                  }}
                >
                  <Activity size={14} color="#0d9488" />
                  Explained To Patient / Attender
                </label>
                <input
                  type="text"
                  name="explainedTo"
                  value={formData.explainedTo || ""}
                  onChange={handleChange}
                  placeholder="Patient or Attender Name (e.g. Patient Name or Attender Name / Relation)"
                  style={{
                    width: "100%",
                    height: 40,
                    padding: "0 14px",
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#0f172a",
                    background: "#ffffff",
                    border: "1.5px solid #cbd5e1",
                    borderRadius: 8,
                    outline: "none",
                    boxSizing: "border-box",
                    minWidth: 0,
                    transition: "all 0.15s ease",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#0d9488";
                    e.target.style.boxShadow = "0 0 0 3px rgba(13, 148, 136, 0.12)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#cbd5e1";
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>
            </div>

            {/* Quick-add & Actions */}
            <div
              style={{
                width: "100%",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 12,
                paddingTop: 12,
                borderTop: "1px solid #e2e8f0",
              }}
            >
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Quick Insert:
                </span>
                {isConsultantSection && (
                  <button
                    type="button"
                    style={{ ...S.outBtn(T.teal), fontWeight: 700 }}
                    onClick={() => setShowDoctorModal(true)}
                    title="Choose and include doctors into Consultant section"
                  >
                    <Stethoscope size={14} /> + Doctors
                  </button>
                )}
                <button style={S.outBtn(T.teal)} onClick={fetchInvestigations}>
                  <Plus size={14} /> + Add Radiology Investigation
                </button>
                <button style={S.outBtn(T.sky)} onClick={fetchMedicines}>
                  <Pill size={14} /> + Admission Meds
                </button>
                <button
                  style={S.outBtn(T.green)}
                  onClick={fetchDischargeMedicines}
                >
                  <Pill size={14} /> + Discharge Meds
                </button>
              </div>

              {/* Submit Actions */}
              <div className="sum-submit-actions" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {isEditMode && (
                  <button style={S.btn("danger")} onClick={handleCancelEdit}>
                    <X size={15} /> Cancel Edit
                  </button>
                )}
                {isEditMode ? (
                  canEdit && (
                    <button
                      style={S.btn("primary")}
                      onClick={handleUpdate}
                    >
                      <Edit size={15} /> Update Summary
                    </button>
                  )
                ) : (
                  <button
                    style={S.btn("primary")}
                    onClick={handleSubmit}
                  >
                    <Plus size={15} /> Save Summary
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ══ INVESTIGATIONS MODAL ══ */}
        {showInvestigations && (
          <div style={S.overlay}>
            <div style={S.modalBox}>
              <div style={S.modalHead}>
                <span style={S.modalTitle}>
                  <Activity size={18} /> Patient Investigations
                </span>
                <button
                  style={S.modalClose}
                  onClick={() => setShowInvestigations(false)}
                >
                  <X size={16} />
                </button>
              </div>
              <div style={S.modalBody}>
                {loading ? (
                  <div style={{ textAlign: "center", padding: 36 }}>
                    <div className="spinner-border text-primary" />
                    <p style={{ marginTop: 12, color: T.muted, fontSize: 13 }}>
                      Loading investigations…
                    </p>
                  </div>
                ) : investigations.length === 0 ? (
                  <p
                    style={{ textAlign: "center", color: T.muted, padding: 36 }}
                  >
                    No investigations found.
                  </p>
                ) : (
                  <>
                    <p
                      style={{ color: T.muted, fontSize: 12, marginBottom: 12 }}
                    >
                      Click to select.{" "}
                      <span style={{ color: T.amber, fontWeight: 600 }}>
                        ⚠ Yellow border = Pending Approval.
                      </span>
                    </p>
                    {investigations.map((inv, i) => {
                      const sel = selectedInvestigations.some(
                        (si) =>
                          si.reportType === inv.reportType &&
                          si.investigation === inv.investigation
                      );
                      const cleanInvPreview = formatRadiologyText(inv.investigation);
                      const cleanImpPreview = formatRadiologyText(inv.impression)
                        .replace(/^IMPRESSION\s*:?\s*(?:\n+|$)/i, "")
                        .trim();
                      return (
                        <div
                          key={i}
                          style={S.invCard(sel, !inv.is_approved)}
                          onClick={() => toggleInvestigationSelection(inv)}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginBottom: 4,
                            }}
                          >
                            <strong style={{ fontSize: 13, color: T.teal }}>
                              {inv.reportType}
                              {inv.date && (
                                <span style={{ color: T.muted, fontWeight: 600, marginLeft: 8 }}>
                                  · {formatDisplayDate(inv.date)}
                                </span>
                              )}
                            </strong>
                            {!inv.is_approved && (
                              <span
                                style={{
                                  fontSize: 10,
                                  fontWeight: 700,
                                  color: T.amber,
                                  background: `${T.amber}18`,
                                  padding: "2px 8px",
                                  borderRadius: 20,
                                }}
                              >
                                Pending
                              </span>
                            )}
                          </div>
                          <p
                            style={{
                              fontSize: 12.5,
                              color: T.textSm,
                              marginBottom: 4,
                              whiteSpace: "pre-wrap",
                            }}
                          >
                            {cleanInvPreview.length > 120
                              ? `${cleanInvPreview.substring(0, 120)}…`
                              : cleanInvPreview}
                          </p>
                          <small style={{ color: T.muted, fontSize: 11, whiteSpace: "pre-wrap" }}>
                            Impression:{" "}
                            {cleanImpPreview.length > 80
                              ? `${cleanImpPreview.substring(0, 80)}…`
                              : cleanImpPreview}
                          </small>
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
              <div style={S.modalFoot}>
                {selectedInvestigations.length > 0 && (
                  <span
                    style={{
                      marginRight: "auto",
                      fontSize: 13,
                      color: T.teal,
                      fontWeight: 600,
                    }}
                  >
                    {selectedInvestigations.length} selected
                  </span>
                )}
                <button
                  style={S.btn("ghost")}
                  onClick={() => setShowInvestigations(false)}
                >
                  Cancel
                </button>
                <button
                  style={{
                    ...S.btn("primary"),
                    opacity: selectedInvestigations.length ? 1 : 0.5,
                  }}
                  onClick={addInvestigationsToNotes}
                  disabled={!selectedInvestigations.length}
                >
                  Add to Summary
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══ MEDICINES MODAL ══ */}
        {showMedicines && (
          <div style={S.overlay}>
            <div style={S.modalBox}>
              <div style={S.modalHead}>
                <span style={S.modalTitle}>
                  <Pill size={18} />{" "}
                  {medicineModalType === "discharge"
                    ? "Discharge Medicines"
                    : "Admission Medicines"}
                </span>
                <button
                  style={S.modalClose}
                  onClick={() => setShowMedicines(false)}
                >
                  <X size={16} />
                </button>
              </div>
              <div style={S.modalBody}>
                {medicinesLoading ? (
                  <div style={{ textAlign: "center", padding: 36 }}>
                    <div className="spinner-border text-primary" />
                    <p style={{ marginTop: 12, color: T.muted, fontSize: 13 }}>
                      Loading medicines…
                    </p>
                  </div>
                ) : medicines.length === 0 ? (
                  <p
                    style={{ textAlign: "center", color: T.muted, padding: 36 }}
                  >
                    No medicines found.
                  </p>
                ) : (
                  <>
                    <p
                      style={{ color: T.muted, fontSize: 12, marginBottom: 12 }}
                    >
                      Click to select medicines to add to the summary.
                    </p>
                    {medicines.map((med, i) => {
                      const sel = selectedMedicines.some((m) => m._idx === i);
                      return (
                        <div
                          key={i}
                          style={S.invCard(sel, false)}
                          onClick={() => toggleMedicineSelection(med, i)}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginBottom: 6,
                            }}
                          >
                            <strong style={{ fontSize: 13.5, color: T.teal }}>
                              {med.itemName}
                              {med.chemicalComposition && (
                                <span style={{ color: T.slate, fontWeight: 700 }}> - {med.chemicalComposition}</span>
                              )}
                            </strong>
                            <div style={{ display: "flex", gap: 6 }}>
                              {med.is_discharge_medicine && (
                                <span
                                  style={{
                                    fontSize: 10,
                                    fontWeight: 700,
                                    color: T.green,
                                    background: `${T.green}18`,
                                    padding: "2px 8px",
                                    borderRadius: 20,
                                  }}
                                >
                                  Discharge
                                </span>
                              )}
                              {med.is_regular_medicine && (
                                <span
                                  style={{
                                    fontSize: 10,
                                    fontWeight: 700,
                                    color: T.sky,
                                    background: `${T.sky}18`,
                                    padding: "2px 8px",
                                    borderRadius: 20,
                                  }}
                                >
                                  Regular
                                </span>
                              )}
                            </div>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              gap: 14,
                              flexWrap: "wrap",
                            }}
                          >
                            {med.dosage && (
                              <small style={{ color: T.textSm, fontSize: 12 }}>
                                <b>Dosage:</b> {med.dosage}
                              </small>
                            )}
                            {med.noOfDays && (
                              <small style={{ color: T.textSm, fontSize: 12 }}>
                                <b>Days:</b> {med.noOfDays}
                              </small>
                            )}
                            {med.qty && (
                              <small style={{ color: T.textSm, fontSize: 12 }}>
                                <b>Qty:</b> {med.qty} {med.doseUnit}
                              </small>
                            )}
                            {med.route && (
                              <small style={{ color: T.textSm, fontSize: 12 }}>
                                <b>Route:</b> {med.route}
                              </small>
                            )}
                            {med.remark && med.remark !== "Nil" && (
                              <small style={{ color: T.muted, fontSize: 12 }}>
                                <b>Remark:</b> {med.remark}
                              </small>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
              <div style={S.modalFoot}>
                {selectedMedicines.length > 0 && (
                  <span
                    style={{
                      marginRight: "auto",
                      fontSize: 13,
                      color: T.teal,
                      fontWeight: 600,
                    }}
                  >
                    {selectedMedicines.length} selected
                  </span>
                )}
                <button
                  style={S.btn("ghost")}
                  onClick={() => setShowMedicines(false)}
                >
                  Cancel
                </button>
                <button
                  style={{
                    ...S.btn("primary"),
                    opacity: selectedMedicines.length ? 1 : 0.5,
                  }}
                  onClick={addMedicinesToNotes}
                  disabled={!selectedMedicines.length}
                >
                  Add to Summary
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══ SUMMARY TABLE ══ */}
        <div id="discharge-summaries-archive" style={S.tableWrap} className="sum-card-lift">
          <div style={S.tableHead}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={S.tableTitle}>
                <Activity size={18} />
                <span>Discharge Summaries Archive</span>
              </span>
            </div>
            <span style={S.tableCount}>
              {summariesLoading
                ? "Loading…"
                : `${filteredSummaries.length} of ${summaries.length} records`}
            </span>
          </div>

          {/* Filter bar */}
          <div style={S.filterBar}>
            <div className="sum-filter-grid-1">
              <div style={S.fld} className="sum-fg1-from">
                <span style={{ ...S.lbl, color: T.teal }}>From Date</span>
                <input
                  type="date"
                  name="fromDate"
                  value={filters.fromDate}
                  onChange={handleFilterChange}
                  style={fi}
                />
              </div>
              <div style={S.fld} className="sum-fg1-to">
                <span style={{ ...S.lbl, color: T.teal }}>To Date</span>
                <input
                  type="date"
                  name="toDate"
                  value={filters.toDate}
                  onChange={handleFilterChange}
                  style={fi}
                />
              </div>
              <div style={S.fld} className="sum-fg1-type">
                <span style={{ ...S.lbl, color: T.teal }}>Summary Type</span>
                <select
                  name="summaryType"
                  value={filters.summaryType}
                  onChange={handleSummaryTypeFilterChange}
                  style={fs}
                >
                  <option value="">All Summary Types</option>
                  {summaryTypeOptions.map((t, i) => (
                    <option key={t.summaryNo || i} value={t.summaryType}>
                      {t.summaryType}
                    </option>
                  ))}
                </select>
              </div>
              <div style={S.fld} className="sum-fg1-status">
                <span style={{ ...S.lbl, color: T.teal }}>Status</span>
                <select
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                  style={fs}
                >
                  <option value="">All Statuses</option>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="deleted">Deleted</option>
                </select>
              </div>
              <div className="sum-fg1-actions">
                <button
                  onClick={applyServerFilters}
                  disabled={summariesLoading}
                  style={{
                    ...S.btn("primary"),
                    height: 38,
                    padding: "0 16px",
                    fontSize: 12.5,
                    flex: 1,
                    justifyContent: "center",
                    opacity: summariesLoading ? 0.7 : 1,
                    cursor: summariesLoading ? "wait" : "pointer",
                  }}
                >
                  <Search size={14} /> {summariesLoading ? "Loading…" : "Search"}
                </button>
                <button
                  onClick={clearFilters}
                  style={{
                    height: 38,
                    padding: "0 14px",
                    fontSize: 12.5,
                    fontWeight: 600,
                    border: `1.5px solid ${T.border}`,
                    borderRadius: 8,
                    background: T.white,
                    color: T.muted,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = T.red;
                    e.currentTarget.style.color = T.red;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = T.border;
                    e.currentTarget.style.color = T.muted;
                  }}
                  title="Reset filter values"
                >
                  <X size={14} /> Clear
                </button>
              </div>
            </div>

            {/* Filter row 2: Search by Name, Doctor, UHID, IP No */}
            <div className="sum-filter-grid-2">
              <div style={S.fld} className="sum-fg2-patient">
                <span style={{ ...S.lbl, color: T.teal }}>Patient Name</span>
                <input
                  name="patient"
                  value={filters.patient}
                  onChange={handleFilterChange}
                  placeholder="Filter by patient name…"
                  style={fi}
                />
              </div>
              <div style={S.fld} className="sum-fg2-doc">
                <span style={{ ...S.lbl, color: T.teal }}>Doctor Name</span>
                <ReactSelect
                  value={filters.doctor ? { label: filters.doctor, value: filters.doctor } : null}
                  onChange={(selected) => {
                    setFilters((prev) => ({ ...prev, doctor: selected ? selected.value : "" }));
                  }}
                  options={summaryDoctorOptions}
                  placeholder="Filter by Doctor…"
                  isClearable
                  isSearchable
                  styles={{
                    control: (provided, state) => ({
                      ...provided,
                      minHeight: 38,
                      height: 38,
                      borderRadius: 8,
                      borderColor: state.isFocused ? T.teal : "#cbd5e1",
                      boxShadow: state.isFocused ? `0 0 0 3px ${T.tealGlow}` : "none",
                      fontSize: 13,
                      backgroundColor: "#ffffff",
                      "&:hover": { borderColor: T.teal },
                    }),
                    valueContainer: (provided) => ({
                      ...provided,
                      padding: "0 8px",
                      height: 38,
                    }),
                    input: (provided) => ({
                      ...provided,
                      margin: 0,
                      padding: 0,
                      fontSize: 13,
                    }),
                    menu: (provided) => ({
                      ...provided,
                      zIndex: 9999,
                      fontSize: 12.5,
                    }),
                    menuPortal: (provided) => ({ ...provided, zIndex: 9999 }),
                    option: (provided, state) => ({
                      ...provided,
                      backgroundColor: state.isSelected
                        ? T.teal
                        : state.isFocused
                          ? "rgba(13, 148, 136, 0.1)"
                          : "white",
                      color: state.isSelected ? "white" : "#0f172a",
                      cursor: "pointer",
                      padding: "8px 12px",
                    }),
                    singleValue: (provided) => ({
                      ...provided,
                      fontSize: 13,
                      color: "#0f172a",
                    }),
                    placeholder: (provided) => ({
                      ...provided,
                      color: "#94a3b8",
                      fontSize: 12.5,
                    }),
                  }}
                  menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                />
              </div>
              <div style={S.fld} className="sum-fg2-uhid">
                <span style={{ ...S.lbl, color: T.teal }}>UHID</span>
                <input
                  name="uhid"
                  value={filters.uhid}
                  onChange={handleFilterChange}
                  placeholder="Filter by UHID…"
                  style={fi}
                />
              </div>
              <div style={S.fld} className="sum-fg2-ip">
                <span style={{ ...S.lbl, color: T.teal }}>IP Number</span>
                <input
                  name="ipNo"
                  value={filters.ipNo}
                  onChange={handleFilterChange}
                  placeholder="Filter by IP No…"
                  style={fi}
                />
              </div>
            </div>
          </div>

          {/* Table */}
          {summariesLoading ? (
            <div style={{ textAlign: "center", padding: "52px 20px", color: T.muted }}>
              <div className="spinner-border" style={{ color: T.teal }} role="status" />
              <p style={{ marginTop: 12, fontSize: 13.5, fontWeight: 600, color: T.tealDk }}>
                Loading discharge summaries…
              </p>
            </div>
          ) : summaries.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 20px", color: T.muted }}>
              <FileText size={32} style={{ marginBottom: 10, opacity: 0.5 }} />
              <p style={{ fontSize: 13.5, fontWeight: 500 }}>No summary reports found in database.</p>
            </div>
          ) : filteredSummaries.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 20px", color: T.muted }}>
              <Search size={32} style={{ marginBottom: 10, opacity: 0.5 }} />
              <p style={{ fontSize: 13.5, fontWeight: 500 }}>No records match your filter criteria.</p>
              <button
                onClick={clearFilters}
                style={{
                  background: "none",
                  border: "none",
                  color: T.teal,
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: 13,
                  marginTop: 6,
                }}
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }} className="sum-custom-scroll">
              <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
                <thead>
                  <tr>
                    {[
                      "Date",
                      "Patient Name",
                      "Status",
                      "Summary Type",
                      "Consultant Doctor",
                      "UHID",
                      "IP No",
                      "Prepared By",
                      "Prelim. Approved By",
                      "Approved By",
                      "Approved On",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        style={{
                          ...S.th,
                          ...(h === "Actions"
                            ? {
                              textAlign: "center",
                              width: 80,
                              position: "sticky",
                              right: 0,
                              zIndex: 3,
                              background: "#f1f5f9",
                              boxShadow: "-4px 0 8px -4px rgba(15, 23, 42, 0.18)",
                            }
                            : {}),
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredSummaries.map((s, i) => (
                    <tr
                      key={s.id || i}
                      className="sum-table-row"
                      style={{ background: s.is_active === false ? "#fef2f2" : i % 2 === 0 ? T.white : "#f8fafc", opacity: s.is_active === false ? 0.7 : 1 }}
                    >
                      <td style={S.td}>{fmtDate(s.date)}</td>
                      <td style={{ ...S.td, fontWeight: 700, color: "#0f766e" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          <span>{s.patient}</span>
                          {s.is_high_risk && (
                            <HighRiskBadge reason={s.high_risk_reason} size="sm" />
                          )}
                        </div>
                      </td>
                      <td style={S.td}>
                        <span style={S.badge(s.approve, s.is_active === false)}>
                          <span style={S.dot(s.approve, s.is_active === false)} />
                          {s.is_active === false ? "Deleted" : s.approve ? "Approved" : "Pending"}
                        </span>
                      </td>
                      <td style={{ ...S.td, fontSize: 12.5, fontWeight: 600 }}>{s.summaryType}</td>
                      <td style={{ ...S.td, fontSize: 12.5, fontWeight: 600, color: "#0f766e" }}>
                        {getConsultantName(s) || "—"}
                      </td>
                      <td style={{ ...S.td, color: "#475569" }}>{s.uhid}</td>
                      <td style={{ ...S.td, fontWeight: 700, color: "#0f172a" }}>{s.ipNo}</td>
                      <td style={{ ...S.td, fontSize: 12.5, fontWeight: 600, color: "#334155" }}>
                        {resolveEmpName(s.created_by, s.created_by_name) || "—"}
                      </td>
                      <td style={{ ...S.td, fontSize: 12.5, fontWeight: 600, color: s.preliminary_approved_by ? "#4338ca" : "#64748b" }}>
                        {s.preliminary_approved_by ? (
                          <>
                            <div>{resolveEmpName(s.preliminary_approved_by, s.preliminary_approved_by_name)}</div>
                            {s.preliminary_approve_time && (
                              <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 500 }}>
                                {fmtDateTime(s.preliminary_approve_time)}
                              </div>
                            )}
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td style={{ ...S.td, fontSize: 12.5, fontWeight: (s.approved_by_name || s.approved_by) ? 600 : 500, color: (s.approved_by_name || s.approved_by) ? "#0f766e" : "#64748b" }}>
                        {resolveEmpName(s.approved_by, s.approved_by_name) || (s.approve ? "System" : "—")}
                      </td>
                      <td style={{ ...S.td, fontSize: 12, color: "#64748b" }}>
                        {fmtDateTime(s.approve_time)}
                      </td>
                      <td
                        style={{
                          ...S.td,
                          textAlign: "center",
                          width: 80,
                          position: "sticky",
                          right: 0,
                          zIndex: 2,
                          background: "inherit", // follows the row's zebra / hover colour
                          boxShadow: "-4px 0 8px -4px rgba(15, 23, 42, 0.18)",
                        }}
                      >
                        <button
                          className="sum-btn-hover"
                          style={{
                            ...S.actionBtn(T.teal),
                            background: "rgba(13, 148, 136, 0.08)",
                            border: "1.5px solid #99f6e4",
                            color: "#0f766e",
                          }}
                          title="View Actions"
                          onClick={() => setActionsModalSummary(s)}
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── ACTIONS MODAL (Eye Icon Click) ── */}
        {actionsModalSummary && (
          <div
            style={S.overlay}
            onClick={(e) => {
              if (e.target === e.currentTarget) setActionsModalSummary(null);
            }}
          >
            <div style={{ ...S.modalBox, width: "min(560px, 95vw)" }}>
              {/* Header */}
              <div style={S.modalHead}>
                <span style={S.modalTitle}>
                  <Eye size={17} color="#2dd4bf" />
                  <span>Summary Actions</span>
                </span>
                <button
                  type="button"
                  style={S.modalClose}
                  onClick={() => setActionsModalSummary(null)}
                  title="Close"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Body */}
              <div style={S.modalBody}>
                {/* Patient & Summary Details Card */}
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1.5px solid #e2e8f0",
                    borderRadius: 12,
                    padding: "14px 18px",
                    marginBottom: 20,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>
                        {actionsModalSummary.patient || "Patient"}
                      </span>
                      {actionsModalSummary.is_high_risk && (
                        <HighRiskBadge reason={actionsModalSummary.high_risk_reason} size="sm" />
                      )}
                    </div>
                    <span style={S.badge(actionsModalSummary.approve, actionsModalSummary.is_active === false)}>
                      <span style={S.dot(actionsModalSummary.approve, actionsModalSummary.is_active === false)} />
                      {actionsModalSummary.is_active === false ? "Deleted" : actionsModalSummary.approve ? "Approved" : "Pending Approval"}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                      gap: "10px 14px",
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <span style={{ color: "#64748b", display: "block", fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>IP Number</span>
                      <strong style={{ color: "#0f172a", fontSize: 13 }}>{actionsModalSummary.ipNo}</strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748b", display: "block", fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>UHID</span>
                      <strong style={{ color: "#334155" }}>{actionsModalSummary.uhid || "—"}</strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748b", display: "block", fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>Summary Type</span>
                      <strong style={{ color: "#0f766e" }}>{actionsModalSummary.summaryType}</strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748b", display: "block", fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>Date</span>
                      <strong style={{ color: "#334155" }}>{fmtDate(actionsModalSummary.date)}</strong>
                    </div>
                    {actionsModalSummary.created_by && (
                      <div>
                        <span style={{ color: "#64748b", display: "block", fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>Prepared By</span>
                        <span style={{ color: "#334155", fontWeight: 600 }}>{resolveEmpName(actionsModalSummary.created_by, actionsModalSummary.created_by_name) || "—"}</span>
                      </div>
                    )}
                    {actionsModalSummary.preliminary_approve && (
                      <div>
                        <span style={{ color: "#64748b", display: "block", fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>Prelim. Approved By</span>
                        <span style={{ color: "#4338ca", fontWeight: 600 }}>
                          {resolveEmpName(actionsModalSummary.preliminary_approved_by, actionsModalSummary.preliminary_approved_by_name) || "—"}
                        </span>
                      </div>
                    )}
                    {actionsModalSummary.approve && (
                      <div>
                        <span style={{ color: "#64748b", display: "block", fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>Approved By</span>
                        <span style={{ color: "#16a34a", fontWeight: 600 }}>{resolveEmpName(actionsModalSummary.approved_by, actionsModalSummary.approved_by_name) || "System"}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Available Actions */}
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>
                    Available Actions
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                    {/* 1. Edit */}
                    {canEdit && (
                      <button
                        type="button"
                        disabled={actionsModalSummary.approve || actionsModalSummary.is_active === false}
                        onClick={() => {
                          const ip = actionsModalSummary.ipNo;
                          setActionsModalSummary(null);
                          handleEdit(ip);
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: "14px 16px",
                          borderRadius: 10,
                          border: `1.5px solid ${(actionsModalSummary.approve || actionsModalSummary.is_active === false) ? "#e2e8f0" : "#99f6e4"}`,
                          background: (actionsModalSummary.approve || actionsModalSummary.is_active === false) ? "#f8fafc" : "#f0fdfa",
                          color: (actionsModalSummary.approve || actionsModalSummary.is_active === false) ? "#94a3b8" : "#0f766e",
                          cursor: (actionsModalSummary.approve || actionsModalSummary.is_active === false) ? "not-allowed" : "pointer",
                          opacity: (actionsModalSummary.approve || actionsModalSummary.is_active === false) ? 0.6 : 1,
                          transition: "all 0.15s ease",
                          textAlign: "left",
                        }}
                        title={actionsModalSummary.is_active === false ? "Deleted summaries cannot be edited" : actionsModalSummary.approve ? "Approved summaries cannot be edited" : "Edit Summary"}
                      >
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 8,
                            background: (actionsModalSummary.approve || actionsModalSummary.is_active === false) ? "#e2e8f0" : "rgba(13, 148, 136, 0.15)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: (actionsModalSummary.approve || actionsModalSummary.is_active === false) ? "#94a3b8" : "#0d9488",
                            flexShrink: 0,
                          }}
                        >
                          <Edit size={18} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13.5 }}>Edit Summary</div>
                          <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                            {actionsModalSummary.is_active === false ? "Locked (Deleted)" : actionsModalSummary.approve ? "Locked (Approved)" : "Modify headings & notes"}
                          </div>
                        </div>
                      </button>
                    )}

                    {/* 2. Print */}
                    <button
                      type="button"
                      disabled={actionsModalSummary.is_active === false}
                      onClick={() => {
                        const { ipNo, date } = actionsModalSummary;
                        setActionsModalSummary(null);
                        handlePrint(ipNo, date);
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: "14px 16px",
                        borderRadius: 10,
                        border: `1.5px solid ${actionsModalSummary.is_active === false ? "#e2e8f0" : "#bae6fd"}`,
                        background: actionsModalSummary.is_active === false ? "#f8fafc" : "#f0f9ff",
                        color: actionsModalSummary.is_active === false ? "#94a3b8" : "#0369a1",
                        cursor: actionsModalSummary.is_active === false ? "not-allowed" : "pointer",
                        opacity: actionsModalSummary.is_active === false ? 0.6 : 1,
                        transition: "all 0.15s ease",
                        textAlign: "left",
                      }}
                      title={actionsModalSummary.is_active === false ? "Deleted summaries cannot be printed" : "Print Summary"}
                    >
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 8,
                          background: actionsModalSummary.is_active === false ? "#e2e8f0" : "rgba(2, 132, 199, 0.15)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: actionsModalSummary.is_active === false ? "#94a3b8" : "#0284c7",
                          flexShrink: 0,
                        }}
                      >
                        <Printer size={18} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13.5 }}>Print Summary</div>
                        <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                          {actionsModalSummary.is_active === false ? "Locked (Deleted)" : "Print or export PDF"}
                        </div>
                      </div>
                    </button>
                    {/* 2b. Preliminary Approve */}
                    {canPrelimApprove && (() => {
                      const s = actionsModalSummary;
                      const isDeleted = s.is_active === false;
                      const locked = s.approve || s.preliminary_approve || isDeleted;
                      return (
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => {
                            const ip = s.ipNo;
                            setActionsModalSummary(null);
                            handlePreliminaryApprove(ip);
                          }}
                          style={{
                            display: "flex", alignItems: "center", gap: 12, padding: "14px 16px",
                            borderRadius: 10,
                            border: `1.5px solid ${locked ? "#e2e8f0" : "#c7d2fe"}`,
                            background: locked ? "#f8fafc" : "#eef2ff",
                            color: locked ? "#94a3b8" : "#4338ca",
                            cursor: locked ? "not-allowed" : "pointer",
                            opacity: locked ? 0.6 : 1,
                            transition: "all 0.15s ease", textAlign: "left",
                          }}
                          title={locked ? "Already preliminarily approved" : "Preliminary Approve"}
                        >
                          <div style={{
                            width: 36, height: 36, borderRadius: 8,
                            background: locked ? "#e2e8f0" : "rgba(79,70,229,0.15)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            color: locked ? "#94a3b8" : "#4f46e5", flexShrink: 0,
                          }}>
                            <CheckCircle size={18} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                              {s.preliminary_approve || s.approve ? "Preliminary Approved" : "Preliminary Approve"}
                            </div>
                            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                              {s.preliminary_approve || s.approve ? "Prepared by signed off" : "Prepared by sign-off"}
                            </div>
                          </div>
                        </button>
                      );
                    })()}

                    {/* 3. Approve */}
                    {/* 3. Approve */}
                    {canApprove && (() => {
                      const s = actionsModalSummary;
                      const awaitingPrelim = !s.preliminary_approve && !s.approve;
                      const locked = s.approve || awaitingPrelim;
                      return (
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => {
                            const ip = s.ipNo;
                            setActionsModalSummary(null);
                            handleApprove(ip);
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            padding: "14px 16px",
                            borderRadius: 10,
                            border: `1.5px solid ${locked ? "#e2e8f0" : "#bbf7d0"}`,
                            background: locked ? "#f8fafc" : "#f0fdf4",
                            color: locked ? "#94a3b8" : "#15803d",
                            cursor: locked ? "not-allowed" : "pointer",
                            opacity: locked ? 0.6 : 1,
                            transition: "all 0.15s ease",
                            textAlign: "left",
                          }}
                          title={
                            s.approve
                              ? "Already Approved"
                              : awaitingPrelim
                                ? "Preliminary approval is required first"
                                : "Approve Summary"
                          }
                        >
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 8,
                              background: locked ? "#e2e8f0" : "rgba(22, 163, 74, 0.15)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: locked ? "#94a3b8" : "#16a34a",
                              flexShrink: 0,
                            }}
                          >
                            <CheckCircle size={18} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                              {s.approve ? "Already Approved" : "Approve Summary"}
                            </div>
                            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                              {s.approve
                                ? "Summary is finalized"
                                : awaitingPrelim
                                  ? "Needs preliminary approval first"
                                  : "Finalize & sign off"}
                            </div>
                          </div>
                        </button>
                      );
                    })()}

                    {/* 3b. Revert Approval */}
                    {canRevertApproval && (() => {
                      const s = actionsModalSummary;
                      const isDeleted = s.is_active === false;
                      const hasFinal = Boolean(s.approve);
                      const hasPrelim = Boolean(s.preliminary_approve);
                      const hasAnyApproval = hasFinal || hasPrelim;
                      const locked = isDeleted || !hasAnyApproval;
                      return (
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => {
                            setActionsModalSummary(null);
                            openRevertApprovalModal(s);
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            padding: "14px 16px",
                            borderRadius: 10,
                            border: `1.5px solid ${locked ? "#e2e8f0" : "#fed7aa"}`,
                            background: locked ? "#f8fafc" : "#fff7ed",
                            color: locked ? "#94a3b8" : "#c2410c",
                            cursor: locked ? "not-allowed" : "pointer",
                            opacity: locked ? 0.6 : 1,
                            transition: "all 0.15s ease",
                            textAlign: "left",
                          }}
                          title={
                            isDeleted
                              ? "Deleted summaries cannot revert approval"
                              : !hasAnyApproval
                                ? "No approvals to revert"
                                : "Revert Final and/or Preliminary Approval"
                          }
                        >
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 8,
                              background: locked ? "#e2e8f0" : "rgba(234, 88, 12, 0.15)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: locked ? "#94a3b8" : "#ea580c",
                              flexShrink: 0,
                            }}
                          >
                            <RotateCcw size={18} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13.5 }}>Revert Approval</div>
                            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                              {isDeleted
                                ? "Locked (Deleted)"
                                : !hasAnyApproval
                                  ? "Not approved yet"
                                  : hasFinal && hasPrelim
                                    ? "Revert final / prelim approval"
                                    : hasFinal
                                      ? "Revert final approval"
                                      : "Revert preliminary approval"}
                            </div>
                          </div>
                        </button>
                      );
                    })()}

                    {/* 4. Delete / Revert */}
                    {canDelete && (
                      actionsModalSummary.is_active === false ? (
                        <button
                          type="button"
                          onClick={() => {
                            const ip = actionsModalSummary.ipNo;
                            setActionsModalSummary(null);
                            handleRevert(ip);
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            padding: "14px 16px",
                            borderRadius: 10,
                            border: "1.5px solid #fde68a",
                            background: "#fffbeb",
                            color: "#b45309",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                            textAlign: "left",
                          }}
                          title="Revert delete and restore this summary"
                        >
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 8,
                              background: "rgba(217, 119, 6, 0.15)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#d97706",
                              flexShrink: 0,
                            }}
                          >
                            <RotateCcw size={18} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13.5 }}>Revert Delete</div>
                            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                              Restore this summary
                            </div>
                          </div>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={actionsModalSummary.approve}
                          onClick={() => {
                            const ip = actionsModalSummary.ipNo;
                            setActionsModalSummary(null);
                            handleDelete(ip);
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            padding: "14px 16px",
                            borderRadius: 10,
                            border: `1.5px solid ${actionsModalSummary.approve ? "#e2e8f0" : "#fecaca"}`,
                            background: actionsModalSummary.approve ? "#f8fafc" : "#fef2f2",
                            color: actionsModalSummary.approve ? "#94a3b8" : "#b91c1c",
                            cursor: actionsModalSummary.approve ? "not-allowed" : "pointer",
                            opacity: actionsModalSummary.approve ? 0.6 : 1,
                            transition: "all 0.15s ease",
                            textAlign: "left",
                          }}
                          title={actionsModalSummary.approve ? "Approved summaries cannot be deleted" : "Delete Summary"}
                        >
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 8,
                              background: actionsModalSummary.approve ? "#e2e8f0" : "rgba(220, 38, 38, 0.15)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: actionsModalSummary.approve ? "#94a3b8" : "#dc2626",
                              flexShrink: 0,
                            }}
                          >
                            <Trash2 size={18} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13.5 }}>Delete Summary</div>
                            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                              {actionsModalSummary.approve ? "Locked (Approved)" : "Can be reverted later"}
                            </div>
                          </div>
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div style={S.modalFoot}>
                <button
                  type="button"
                  style={S.btn("secondary")}
                  onClick={() => setActionsModalSummary(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── REVERT APPROVAL MODAL (Multiselect Final & Preliminary Approval) ── */}
        {revertApprovalTarget && (
          <div
            style={S.overlay}
            onClick={(e) => {
              if (e.target === e.currentTarget && !revertingApproval) {
                setRevertApprovalTarget(null);
              }
            }}
          >
            <div style={{ ...S.modalBox, width: "min(540px, 94vw)", borderRadius: 14 }}>
              <div style={S.modalHead}>
                <span style={S.modalTitle}>
                  <RotateCcw size={17} /> Revert Approval
                </span>
                <button
                  type="button"
                  style={S.modalClose}
                  disabled={revertingApproval}
                  onClick={() => setRevertApprovalTarget(null)}
                >
                  <X size={15} />
                </button>
              </div>

              <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
                {/* Summary Info */}
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: 10,
                    padding: "12px 14px",
                    fontSize: 12.5,
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 8,
                  }}
                >
                  <div>
                    <span style={{ color: "#64748b", fontWeight: 600 }}>Patient: </span>
                    <strong style={{ color: "#0f172a" }}>{revertApprovalTarget.patient || "—"}</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", fontWeight: 600 }}>IP No: </span>
                    <strong style={{ color: "#0f766e" }}>{revertApprovalTarget.ipNo}</strong>
                  </div>
                </div>

                <div style={{ fontSize: 12.5, color: "#475569", lineHeight: 1.45 }}>
                  {revertApprovalTarget.approve && revertApprovalTarget.preliminary_approve
                    ? "Both Final Approval and Preliminary Approval are active. Select Final Approval alone, or select both to revert together. Once Final Approval is reverted, Preliminary Approval can also be reverted separately."
                    : "Select the approval to revert for this summary:"}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {revertApprovalTarget.approve && (() => {
                    const approverName =
                      resolveEmpName(revertApprovalTarget.approved_by, revertApprovalTarget.approved_by_name) ||
                      "System";
                    return (
                      <label
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 12,
                          padding: "12px 14px",
                          borderRadius: 10,
                          border: `1.5px solid ${revertFinalChecked ? "#ea580c" : "#cbd5e1"}`,
                          background: revertFinalChecked ? "#fff7ed" : "#ffffff",
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={revertFinalChecked}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setRevertFinalChecked(checked);
                            if (!checked && revertApprovalTarget.approve) {
                              setRevertPrelimChecked(false);
                            }
                          }}
                          style={{
                            marginTop: 3,
                            width: 16,
                            height: 16,
                            accentColor: "#ea580c",
                            cursor: "pointer",
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                            <span style={{ fontWeight: 700, fontSize: 13.5, color: "#0f172a" }}>
                              Final Approval
                            </span>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                color: "#15803d",
                                background: "#dcfce7",
                                padding: "2px 8px",
                                borderRadius: 12,
                              }}
                            >
                              Approved
                            </span>
                          </div>
                          <div style={{ fontSize: 12.5, color: "#334155", marginTop: 4 }}>
                            Approved By: <strong style={{ color: "#0f766e" }}>{approverName}</strong>
                          </div>
                          {revertApprovalTarget.approve_time && (
                            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                              {fmtDateTime(revertApprovalTarget.approve_time)}
                            </div>
                          )}
                        </div>
                      </label>
                    );
                  })()}

                  {revertApprovalTarget.preliminary_approve && (() => {
                    const prelimName =
                      resolveEmpName(
                        revertApprovalTarget.preliminary_approved_by,
                        revertApprovalTarget.preliminary_approved_by_name
                      ) || "—";
                    const prelimBlocked = Boolean(revertApprovalTarget.approve) && !revertFinalChecked;
                    return (
                      <label
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 12,
                          padding: "12px 14px",
                          borderRadius: 10,
                          border: `1.5px solid ${revertPrelimChecked ? "#4f46e5" : "#cbd5e1"}`,
                          background: prelimBlocked
                            ? "#f8fafc"
                            : revertPrelimChecked
                              ? "#eef2ff"
                              : "#ffffff",
                          opacity: prelimBlocked ? 0.65 : 1,
                          cursor: prelimBlocked ? "not-allowed" : "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={revertPrelimChecked}
                          disabled={prelimBlocked}
                          onChange={(e) => setRevertPrelimChecked(e.target.checked)}
                          style={{
                            marginTop: 3,
                            width: 16,
                            height: 16,
                            accentColor: "#4f46e5",
                            cursor: prelimBlocked ? "not-allowed" : "pointer",
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                            <span style={{ fontWeight: 700, fontSize: 13.5, color: "#0f172a" }}>
                              Preliminary Approval
                            </span>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                color: "#4338ca",
                                background: "#e0e7ff",
                                padding: "2px 8px",
                                borderRadius: 12,
                              }}
                            >
                              Prelim. Approved
                            </span>
                          </div>
                          <div style={{ fontSize: 12.5, color: "#334155", marginTop: 4 }}>
                            Prelim. Approved By: <strong style={{ color: "#4338ca" }}>{prelimName}</strong>
                          </div>
                          {revertApprovalTarget.preliminary_approve_time && (
                            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                              {fmtDateTime(revertApprovalTarget.preliminary_approve_time)}
                            </div>
                          )}
                          {prelimBlocked && (
                            <div style={{ fontSize: 11, color: "#c2410c", fontWeight: 600, marginTop: 4 }}>
                              Select Final Approval above to revert first or together
                            </div>
                          )}
                        </div>
                      </label>
                    );
                  })()}
                </div>
              </div>

              <div style={S.modalFoot}>
                <button
                  type="button"
                  style={S.btn("secondary")}
                  disabled={revertingApproval}
                  onClick={() => setRevertApprovalTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={revertingApproval || (!revertFinalChecked && !revertPrelimChecked)}
                  onClick={handleRevertApprovalSubmit}
                  style={{
                    ...S.btn("danger"),
                    background: "#ea580c",
                    borderColor: "#ea580c",
                    opacity: revertingApproval || (!revertFinalChecked && !revertPrelimChecked) ? 0.55 : 1,
                    cursor: revertingApproval || (!revertFinalChecked && !revertPrelimChecked) ? "not-allowed" : "pointer",
                  }}
                >
                  <RotateCcw size={14} />
                  {revertingApproval ? "Reverting..." : "Revert Selected"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── MANAGE SUMMARY TYPES MODAL (Package.js UI Style) ── */}
        {canApprove && showManageSummaryTypeModal && (
          <div
            style={S.overlay}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowManageSummaryTypeModal(false);
                setTypeSearchFilter("");
              }
            }}
          >
            <div style={{ ...S.modalBox, width: "min(960px, 96vw)", maxHeight: "90vh" }}>
              <div style={S.modalHead}>
                <span style={S.modalTitle}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: `linear-gradient(135deg, ${T.teal}, ${T.sky})`,
                      display: "inline-block",
                    }}
                  />
                  Summary Type Management
                </span>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <button
                    type="button"
                    onClick={handleOpenHeadingModule}
                    style={{
                      ...pkgCss.btn("ghost"),
                      background: "#ffffff",
                      color: T.slate,
                      border: `1px solid ${T.border}`,
                      fontSize: 12.5,
                      padding: "7px 14px",
                    }}
                    title="Add, edit, or delete headings in Headings Master table"
                  >
                    <FileText size={15} color={T.teal} /> Manage Headings ({headingOptions.length})
                  </button>
                  <button
                    type="button"
                    onClick={openCreateType}
                    style={pkgCss.btn("primary")}
                  >
                    <Plus size={16} /> Add Type
                  </button>
                  <button
                    style={S.modalClose}
                    onClick={() => {
                      setShowManageSummaryTypeModal(false);
                      setTypeSearchFilter("");
                    }}
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              <div style={{ padding: "16px 22px", display: "flex", flexDirection: "column", gap: 14, overflowY: "auto", flexGrow: 1 }}>
                {/* Search / Filter bar */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: "#F8FAFC",
                    border: `1px solid ${T.border}`,
                    borderRadius: 10,
                    padding: "10px 14px",
                  }}
                >
                  <Search size={16} color={T.muted} />
                  <input
                    type="text"
                    value={typeSearchFilter}
                    onChange={(e) => setTypeSearchFilter(e.target.value)}
                    placeholder="Search by summary type or section heading..."
                    style={{
                      flex: 1,
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: 13,
                      color: T.slate,
                    }}
                  />
                  {typeSearchFilter && (
                    <button
                      type="button"
                      onClick={() => setTypeSearchFilter("")}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: T.muted,
                        cursor: "pointer",
                        fontSize: 12,
                        padding: "2px 6px",
                      }}
                    >
                      ✕ Clear
                    </button>
                  )}
                </div>

                {/* Summary Types Table */}
                <div
                  style={{
                    border: `1px solid ${T.border}`,
                    borderRadius: 10,
                    overflow: "hidden",
                    background: T.white,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                  }}
                >
                  <div
                    style={{
                      padding: "12px 18px",
                      background: `linear-gradient(135deg, ${T.slate}, #334155)`,
                      color: T.white,
                      fontSize: 13,
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <span>🏷️ Configured Summary Types</span>
                    <span style={{ fontSize: 12, fontWeight: 500, opacity: 0.85 }}>
                      {summaryTypeOptions.filter((t) => {
                        if (!typeSearchFilter) return true;
                        const q = typeSearchFilter.toLowerCase();
                        const matchType = (t.summaryType || "").toLowerCase().includes(q);
                        const matchHeadings = Array.isArray(t.headings) && t.headings.some((h) => (h.heading || "").toLowerCase().includes(q));
                        return matchType || matchHeadings;
                      }).length} record(s)
                    </span>
                  </div>

                  <div style={{ overflowX: "auto", maxHeight: 380 }}>
                    {summaryTypeOptions.length === 0 ? (
                      <p style={{ textAlign: "center", padding: 32, color: T.muted, fontSize: 13 }}>
                        No summary types available. Click <strong>+ Add Type</strong> to create one.
                      </p>
                    ) : (
                      <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                          <tr>
                            <th style={{ ...pkgCss.itemsTh, width: 60 }}>#</th>
                            <th style={{ ...pkgCss.itemsTh, width: 220 }}>Summary Type</th>
                            <th style={{ ...pkgCss.itemsTh, width: 140 }}>Headings Count</th>
                            <th style={pkgCss.itemsTh}>Configured Headings Preview</th>
                            <th style={{ ...pkgCss.itemsTh, width: 120, textAlign: "center" }}>Status</th>
                            <th style={{ ...pkgCss.itemsTh, width: 140, textAlign: "center" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {summaryTypeOptions
                            .filter((t) => {
                              if (!typeSearchFilter) return true;
                              const q = typeSearchFilter.toLowerCase();
                              const matchType = (t.summaryType || "").toLowerCase().includes(q);
                              const matchHeadings = Array.isArray(t.headings) && t.headings.some((h) => (h.heading || "").toLowerCase().includes(q));
                              return matchType || matchHeadings;
                            })
                            .map((t, i) => {
                              const isActive = t.is_active !== false;
                              const headingsArr = Array.isArray(t.headings) ? t.headings : [];
                              const previewStr = headingsArr.length > 0
                                ? headingsArr
                                  .slice(0, 3)
                                  .map((h, idx) => `${idx + 1}. ${h.heading || ""}`)
                                  .join(", ") + (headingsArr.length > 3 ? ` ... (+${headingsArr.length - 3} more)` : "")
                                : "— No headings configured —";

                              return (
                                <tr
                                  key={t.summaryNo || i}
                                  style={{
                                    background: i % 2 === 0 ? T.white : "#F8FAFC",
                                    borderBottom: `1px solid ${T.border}`,
                                    opacity: isActive ? 1 : 0.7,
                                  }}
                                >
                                  <td style={{ ...pkgCss.itemsTd, fontWeight: 700, color: T.muted }}>
                                    {t.summaryNo || i + 1}
                                  </td>
                                  <td style={{ ...pkgCss.itemsTd, fontWeight: 700, color: isActive ? T.teal : "#64748b" }}>
                                    {t.summaryType}
                                    {!isActive && (
                                      <span style={{ marginLeft: 6, fontSize: 11, fontWeight: 500, color: "#94a3b8" }}>
                                        (deactivated)
                                      </span>
                                    )}
                                  </td>
                                  <td style={pkgCss.itemsTd}>
                                    <span style={pkgCss.countBadge}>
                                      {headingsArr.length} heading{headingsArr.length !== 1 ? "s" : ""}
                                    </span>
                                  </td>
                                  <td style={{ ...pkgCss.itemsTd, fontSize: 12, color: headingsArr.length > 0 ? T.slate : T.muted }}>
                                    {previewStr}
                                  </td>
                                  <td style={{ ...pkgCss.itemsTd, textAlign: "center" }}>
                                    <div
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 8,
                                        justifyContent: "center",
                                      }}
                                    >
                                      {renderStatusToggle({
                                        checked: isActive,
                                        onChange: () => handleToggleSummaryTypeStatus(t),
                                        title: isActive
                                          ? "Click to Deactivate Summary Type"
                                          : "Click to Activate Summary Type",
                                      })}
                                      <span
                                        style={{
                                          fontSize: 11.5,
                                          fontWeight: 600,
                                          color: isActive ? "#059669" : "#64748b",
                                        }}
                                      >
                                        {isActive ? "Active" : "Inactive"}
                                      </span>
                                    </div>
                                  </td>
                                  <td style={{ ...pkgCss.itemsTd, textAlign: "center" }}>
                                    <div style={{ display: "inline-flex", gap: 6, justifyContent: "center" }}>
                                      <button
                                        type="button"
                                        onClick={() => setViewTypeObj(t)}
                                        style={pkgCss.smallBtn("primary")}
                                        title="View headings list"
                                      >
                                        <Eye size={12} /> View
                                      </button>
                                      <button
                                        id={`edit-type-btn-${t.summaryNo}`}
                                        type="button"
                                        onClick={() => openEditType(t)}
                                        style={pkgCss.smallBtn("ghost")}
                                        title="Edit summary type & headings"
                                      >
                                        <Edit size={12} /> Edit
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </div>

              <div style={S.modalFoot}>
                <button
                  type="button"
                  onClick={() => {
                    setShowManageSummaryTypeModal(false);
                    setTypeSearchFilter("");
                  }}
                  style={{
                    padding: "8px 18px",
                    fontSize: 13,
                    fontWeight: 600,
                    border: `1px solid ${T.border}`,
                    borderRadius: 7,
                    background: "white",
                    color: T.muted,
                    cursor: "pointer",
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── CREATE / EDIT SUMMARY TYPE MODAL (Same UI like Package.js) ── */}
        {showTypeFormModal && (
          <div
            style={S.overlay}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                if (window.confirm("Discard unsaved changes?")) {
                  setShowTypeFormModal(false);
                }
              }
            }}
          >
            <div style={{ ...S.modalBox, width: "min(880px, 95vw)", maxHeight: "90vh" }}>
              <div style={S.modalHead}>
                <span style={S.modalTitle}>
                  {isEditTypeMode
                    ? `✏️ Edit Summary Type — #${editingTypeNo}`
                    : "📑 New Summary Type"}
                </span>
                <button
                  style={S.modalClose}
                  onClick={() => {
                    if (window.confirm("Discard unsaved changes?")) {
                      setShowTypeFormModal(false);
                    }
                  }}
                >
                  <X size={15} />
                </button>
              </div>

              <div style={{ padding: "20px 24px", overflowY: "auto", flexGrow: 1 }}>
                {isEditTypeMode && (
                  <div style={pkgCss.editBanner}>
                    <div style={pkgCss.editBannerDot} />
                    Editing Summary Type:{" "}
                    <strong style={{ color: T.teal }}>
                      {typeFormData.summaryType}
                    </strong>
                  </div>
                )}

                {/* Card 1: Type Details */}
                <div style={pkgCss.card}>
                  <div style={pkgCss.cardTitle}>
                    <div style={pkgCss.sectionLine} /> Type Details
                  </div>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.7px", color: T.muted, display: "block", marginBottom: 6 }}>
                      Summary Type Name *
                    </span>
                    <CInp
                      value={typeFormData.summaryType}
                      onChange={(e) =>
                        setTypeFormData((prev) => ({
                          ...prev,
                          summaryType: e.target.value,
                        }))
                      }
                      placeholder="e.g. Summary, DISCHARGE SUMMARY, DAY CARE SUMMARY"
                      autoFocus
                    />
                  </div>
                </div>

                {/* Configured Headings Table with Order IDs */}
                <div style={pkgCss.card}>
                  <div style={{ ...pkgCss.cardTitle, justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={pkgCss.sectionLine} /> Configured Headings ({typeFormData.headings.length})
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 11, fontWeight: 500, color: T.muted, textTransform: "none", letterSpacing: "normal" }}>
                        Use ▲ / ▼ to reorder
                      </span>
                      <button
                        type="button"
                        onClick={handleOpenHeadingModule}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "6px 14px",
                          fontSize: 12.5,
                          fontWeight: 600,
                          background: `linear-gradient(135deg, ${T.teal}, #0ea5e9)`,
                          color: "white",
                          border: "none",
                          borderRadius: 7,
                          cursor: "pointer",
                          boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                        }}
                        title="Add or select headings from Headings Master"
                      >
                        <Plus size={14} /> Add & Manage Headings
                      </button>
                    </div>
                  </div>

                  {typeFormData.headings.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "36px 20px" }}>
                      <p style={{ color: T.muted, fontSize: 13, margin: 0 }}>
                        No headings added to this type yet. Click <strong>+ Add & Manage Headings</strong> above to select or create headings.
                      </p>
                    </div>
                  ) : (
                    <table style={pkgCss.itemsTable}>
                      <thead>
                        <tr>
                          <th style={{ ...pkgCss.itemsTh, width: 75, textAlign: "center" }}>Order ID</th>
                          <th style={pkgCss.itemsTh}>Heading / Section Name</th>
                          <th style={{ ...pkgCss.itemsTh, width: 90 }}>Heading No</th>
                          <th style={{ ...pkgCss.itemsTh, minWidth: 210 }}>Predefined Value</th>
                          <th style={{ ...pkgCss.itemsTh, width: 85, textAlign: "center" }}>Reorder</th>
                          <th style={{ ...pkgCss.itemsTh, width: 75, textAlign: "center" }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {typeFormData.headings.map((h, index) => (
                          <tr
                            key={index}
                            style={{
                              background: index % 2 === 0 ? T.white : "#F8FAFC",
                            }}
                          >
                            <td style={{ ...pkgCss.itemsTd, textAlign: "center" }}>
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  width: 26,
                                  height: 26,
                                  borderRadius: "50%",
                                  background: "#e0f2fe",
                                  color: "#0284c7",
                                  fontWeight: 700,
                                  fontSize: 12.5,
                                }}
                              >
                                {index + 1}
                              </span>
                            </td>
                            <td style={pkgCss.itemsTd}>
                              <strong style={{ color: T.slate, fontSize: 13 }}>
                                {h.heading}
                              </strong>
                            </td>
                            <td style={{ ...pkgCss.itemsTd, color: T.muted, fontSize: 12 }}>
                              {h.headingNo || "—"}
                            </td>
                            <td style={{ ...pkgCss.itemsTd, minWidth: 210 }}>
                              {(h.defaultValue && h.defaultValue.trim()) || (Array.isArray(h.defaultOptions) && h.defaultOptions.length > 0) ? (
                                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                                  {h.defaultValue && h.defaultValue.trim() && (
                                    <span
                                      style={{
                                        display: "inline-block",
                                        maxWidth: 130,
                                        whiteSpace: "nowrap",
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        fontSize: 11.5,
                                        background: "#ecfdf5",
                                        color: "#065f46",
                                        border: "1px solid #a7f3d0",
                                        padding: "2px 7px",
                                        borderRadius: 4,
                                        fontFamily: "monospace",
                                      }}
                                      title={h.defaultValue}
                                    >
                                      {h.defaultValue.replace(/\n/g, " ↵ ")}
                                    </span>
                                  )}
                                  {Array.isArray(h.defaultOptions) && h.defaultOptions.length > 0 && (
                                    <span
                                      style={{
                                        display: "inline-block",
                                        fontSize: 11,
                                        fontWeight: 700,
                                        background: "#e0f2fe",
                                        color: "#0369a1",
                                        border: "1px solid #bae6fd",
                                        padding: "2px 7px",
                                        borderRadius: 4,
                                      }}
                                      title={h.defaultOptions.map((o, oi) => `${oi + 1}. ${o.label}`).join("\n")}
                                    >
                                      {h.defaultOptions.length} option{h.defaultOptions.length !== 1 ? "s" : ""}
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => openEditHeadingDefault(index)}
                                    style={{
                                      ...pkgCss.smallBtn("outline"),
                                      padding: "2px 6px",
                                      fontSize: 11,
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 3,
                                    }}
                                    title="Edit predefined default value & options"
                                  >
                                    <Edit size={10} /> Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setTypeFormData((prev) => {
                                        const next = [...prev.headings];
                                        next[index] = { ...next[index], defaultValue: "", defaultOptions: [] };
                                        return { ...prev, headings: next };
                                      });
                                    }}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      color: "#ef4444",
                                      cursor: "pointer",
                                      padding: 2,
                                    }}
                                    title="Clear predefined value & options"
                                  >
                                    <X size={12} />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => openEditHeadingDefault(index)}
                                  style={{
                                    background: "#f8fafc",
                                    border: "1px dashed #cbd5e1",
                                    color: "#64748b",
                                    borderRadius: 6,
                                    padding: "3px 8px",
                                    fontSize: 11.5,
                                    fontWeight: 600,
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 4,
                                  }}
                                  title="Set predefined template / default value for this heading"
                                >
                                  <Plus size={11} />
                                  <span>Set Default</span>
                                </button>
                              )}
                            </td>
                            <td style={{ ...pkgCss.itemsTd, textAlign: "center" }}>
                              <div style={{ display: "inline-flex", gap: 4, justifyContent: "center" }}>
                                <button
                                  type="button"
                                  disabled={index === 0}
                                  onClick={() => handleMoveHeadingOrder(index, "up")}
                                  style={{
                                    ...pkgCss.smallBtn("outline"),
                                    padding: "3px 7px",
                                    opacity: index === 0 ? 0.35 : 1,
                                    cursor: index === 0 ? "not-allowed" : "pointer",
                                  }}
                                  title="Move Up"
                                >
                                  <ArrowUp size={12} />
                                </button>
                                <button
                                  type="button"
                                  disabled={index === typeFormData.headings.length - 1}
                                  onClick={() => handleMoveHeadingOrder(index, "down")}
                                  style={{
                                    ...pkgCss.smallBtn("outline"),
                                    padding: "3px 7px",
                                    opacity: index === typeFormData.headings.length - 1 ? 0.35 : 1,
                                    cursor: index === typeFormData.headings.length - 1 ? "not-allowed" : "pointer",
                                  }}
                                  title="Move Down"
                                >
                                  <ArrowDown size={12} />
                                </button>
                              </div>
                            </td>
                            <td style={{ ...pkgCss.itemsTd, textAlign: "center" }}>
                              <button
                                type="button"
                                onClick={() => handleRemoveHeadingFromType(index)}
                                style={{
                                  ...pkgCss.smallBtn("danger"),
                                  padding: "4px 8px",
                                }}
                                title="Remove heading from this type"
                              >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              <div style={S.modalFoot}>
                <button
                  type="button"
                  onClick={() => setShowTypeFormModal(false)}
                  style={{
                    padding: "8px 18px",
                    fontSize: 13,
                    fontWeight: 600,
                    border: `1px solid ${T.border}`,
                    borderRadius: 7,
                    background: "white",
                    color: T.muted,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveTypeSubmit}
                  disabled={savingType}
                  style={{
                    ...pkgCss.btn("primary"),
                    opacity: savingType ? 0.7 : 1,
                    cursor: savingType ? "not-allowed" : "pointer",
                  }}
                >
                  {savingType ? "Saving..." : isEditTypeMode ? "Update Summary Type" : "Save Summary Type"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── EDIT PREDEFINED HEADING VALUE MODAL ── */}
        {editingHeadingDefaultIndex !== null && typeFormData.headings[editingHeadingDefaultIndex] && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(15, 23, 42, 0.65)",
              backdropFilter: "blur(4px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1150,
              padding: 20,
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditingHeadingDefaultIndex(null);
            }}
          >
            <div
              style={{
                background: "white",
                borderRadius: 12,
                width: "min(720px, 95vw)",
                maxHeight: "90vh",
                boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2), 0 10px 10px -5px rgba(0,0,0,0.1)",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
                border: "1px solid #e2e8f0",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "16px 20px",
                  borderBottom: "1px solid #e2e8f0",
                  background: "#f8fafc",
                }}
              >
                <div>
                  <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#1e293b", display: "flex", alignItems: "center", gap: 8 }}>
                    <FileText size={16} color="#0d9488" />
                    <span>Predefined Default Value &amp; Options</span>
                  </h4>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                    Section: <strong style={{ color: "#0f172a" }}>{typeFormData.headings[editingHeadingDefaultIndex].heading}</strong> &bull; Type: <span style={{ color: "#0d9488", fontWeight: 600 }}>{typeFormData.summaryType || "Summary Type"}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingHeadingDefaultIndex(null)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#94a3b8",
                    padding: 4,
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ padding: "18px 20px", overflowY: "auto", flexGrow: 1, display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <p style={{ fontSize: 12.5, color: "#475569", margin: "0 0 8px 0" }}>
                    Enter the default template / text for this heading in this summary type. When this summary type is selected on the discharge form, this section will automatically populate with this value.
                  </p>
                  <textarea
                    rows={6}
                    value={tempDefaultValue}
                    onChange={(e) => setTempDefaultValue(e.target.value)}
                    placeholder={"Enter predefined default value / template here...\n\ne.g. for VITALS:\nBP: 120/80 mm hg\nPR:65/min\nRR: 18/min\nT: 98.6'F\nGCS: 15/15"}
                    style={{
                      width: "100%",
                      fontFamily: "monospace",
                      fontSize: 13,
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1.5px solid #cbd5e1",
                      outline: "none",
                      boxSizing: "border-box",
                      lineHeight: 1.5,
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#0d9488")}
                    onBlur={(e) => (e.target.style.borderColor = "#cbd5e1")}
                    autoFocus
                  />
                </div>

                {/* Dynamic Selectable Options Builder */}
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1.5px solid #cbd5e1",
                    borderRadius: 10,
                    padding: "14px 16px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#0f766e" }}>
                        Selectable Options List ({tempDefaultOptions.length})
                      </div>
                      <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 2 }}>
                        Options added here will appear as clickable selection items when editing this section in the Discharge Summary.
                      </div>
                    </div>
                    {tempDefaultOptions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setTempDefaultOptions([]);
                          setEditingOptIdx(null);
                          setNewOptLabel("");
                          setNewOptText("");
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#ef4444",
                          fontSize: 11.5,
                          fontWeight: 700,
                          cursor: "pointer",
                          padding: "3px 6px",
                        }}
                      >
                        Clear All Options
                      </button>
                    )}
                  </div>

                  {/* Add / Edit Option Row */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(140px, 1fr) minmax(220px, 2fr) auto",
                      gap: 8,
                      alignItems: "start",
                    }}
                  >
                    <input
                      type="text"
                      value={newOptLabel}
                      onChange={(e) => setNewOptLabel(e.target.value)}
                      placeholder="Title (e.g. Fever)"
                      style={{
                        height: 36,
                        padding: "0 10px",
                        fontSize: 12.5,
                        fontWeight: 600,
                        borderRadius: 7,
                        border: "1.5px solid #cbd5e1",
                        outline: "none",
                        background: "#ffffff",
                        boxSizing: "border-box",
                        width: "100%",
                      }}
                    />
                    <input
                      type="text"
                      value={newOptText}
                      onChange={(e) => setNewOptText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddOrUpdateTempOption();
                        }
                      }}
                      placeholder="Option text (e.g. In case of fever not reducing with paracetamol...)"
                      style={{
                        height: 36,
                        padding: "0 10px",
                        fontSize: 12.5,
                        borderRadius: 7,
                        border: "1.5px solid #cbd5e1",
                        outline: "none",
                        background: "#ffffff",
                        boxSizing: "border-box",
                        width: "100%",
                      }}
                    />
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        onClick={handleAddOrUpdateTempOption}
                        style={{
                          height: 36,
                          padding: "0 12px",
                          borderRadius: 7,
                          border: "none",
                          background: editingOptIdx !== null ? "#0284c7" : "#0d9488",
                          color: "#ffffff",
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <Plus size={13} />
                        {editingOptIdx !== null ? "Update" : "Add Option"}
                      </button>
                      {editingOptIdx !== null && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingOptIdx(null);
                            setNewOptLabel("");
                            setNewOptText("");
                          }}
                          style={{
                            height: 36,
                            padding: "0 10px",
                            borderRadius: 7,
                            border: "1px solid #cbd5e1",
                            background: "#ffffff",
                            color: "#475569",
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Configured Options List */}
                  {tempDefaultOptions.length === 0 ? (
                    <div
                      style={{
                        textAlign: "center",
                        padding: "14px 10px",
                        fontSize: 12,
                        color: "#94a3b8",
                        background: "#ffffff",
                        borderRadius: 7,
                        border: "1px dashed #cbd5e1",
                      }}
                    >
                      No options added yet. Add options above to display them as selectable choices.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 210, overflowY: "auto" }}>
                      {tempDefaultOptions.map((opt, oIdx) => (
                        <div
                          key={opt.id || oIdx}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            padding: "8px 10px",
                            borderRadius: 7,
                            background: editingOptIdx === oIdx ? "#eff6ff" : "#ffffff",
                            border: `1px solid ${editingOptIdx === oIdx ? "#60a5fa" : "#e2e8f0"}`,
                          }}
                        >
                          <span
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: "50%",
                              background: "#f1f5f9",
                              color: "#475569",
                              fontSize: 11,
                              fontWeight: 700,
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            {oIdx + 1}
                          </span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: "#0f172a" }}>
                              {opt.label}
                            </div>
                            {opt.text && opt.text !== opt.label && (
                              <div style={{ fontSize: 11.5, color: "#475569", wordBreak: "break-word" }}>
                                {opt.text}
                              </div>
                            )}
                          </div>
                          <div style={{ display: "inline-flex", gap: 4, alignItems: "center", flexShrink: 0 }}>
                            <button
                              type="button"
                              disabled={oIdx === 0}
                              onClick={() => handleMoveTempOption(oIdx, "up")}
                              style={{
                                ...pkgCss.smallBtn("outline"),
                                padding: "2px 6px",
                                opacity: oIdx === 0 ? 0.35 : 1,
                                cursor: oIdx === 0 ? "not-allowed" : "pointer",
                              }}
                              title="Move Up"
                            >
                              <ArrowUp size={11} />
                            </button>
                            <button
                              type="button"
                              disabled={oIdx === tempDefaultOptions.length - 1}
                              onClick={() => handleMoveTempOption(oIdx, "down")}
                              style={{
                                ...pkgCss.smallBtn("outline"),
                                padding: "2px 6px",
                                opacity: oIdx === tempDefaultOptions.length - 1 ? 0.35 : 1,
                                cursor: oIdx === tempDefaultOptions.length - 1 ? "not-allowed" : "pointer",
                              }}
                              title="Move Down"
                            >
                              <ArrowDown size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingOptIdx(oIdx);
                                setNewOptLabel(opt.label || "");
                                setNewOptText(opt.text || "");
                              }}
                              style={{ ...pkgCss.smallBtn("outline"), padding: "2px 6px" }}
                              title="Edit Option"
                            >
                              <Edit size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setTempDefaultOptions((prev) => prev.filter((_, idx) => idx !== oIdx));
                                if (editingOptIdx === oIdx) {
                                  setEditingOptIdx(null);
                                  setNewOptLabel("");
                                  setNewOptText("");
                                }
                              }}
                              style={{ ...pkgCss.smallBtn("danger"), padding: "2px 6px" }}
                              title="Remove Option"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 20px",
                  background: "#f8fafc",
                  borderTop: "1px solid #e2e8f0",
                }}
              >
                <button
                  type="button"
                  onClick={() => setTempDefaultValue("")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#ef4444",
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                    padding: "4px 8px",
                  }}
                >
                  Clear Text
                </button>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => setEditingHeadingDefaultIndex(null)}
                    style={{
                      padding: "7px 14px",
                      borderRadius: 6,
                      border: "1px solid #cbd5e1",
                      background: "white",
                      color: "#475569",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveHeadingDefault}
                    style={{
                      padding: "7px 16px",
                      borderRadius: 6,
                      border: "none",
                      background: "#0d9488",
                      color: "white",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      boxShadow: "0 2px 4px rgba(13, 148, 136, 0.2)",
                    }}
                  >
                    Save Default Value
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── MANAGE HEADINGS MODAL (Add, Edit, Delete Headings Master) ── */}
        {showManageHeadingModal && (
          <div
            style={{ ...S.overlay, zIndex: 1100 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowManageHeadingModal(false);
                setHeadingInput("");
                setEditingHeading(null);
                setHeadingSearchFilter("");
              }
            }}
          >
            <div
              style={{
                ...S.modalBox,
                width: "min(740px, 95vw)",
                maxHeight: "88vh",
              }}
            >
              {/* Header */}
              <div style={S.modalHead}>
                <span style={S.modalTitle}>
                  <FileText size={18} /> Manage Headings Master
                </span>
                <button
                  style={S.modalClose}
                  onClick={() => {
                    setShowManageHeadingModal(false);
                    setHeadingInput("");
                    setEditingHeading(null);
                    setHeadingSearchFilter("");
                  }}
                >
                  <X size={15} />
                </button>
              </div>

              {/* Body */}
              <div
                style={{
                  padding: "18px 22px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                  overflowY: "auto",
                  flexGrow: 1,
                }}
              >
                {/* 1. Add / Edit Heading Form Card */}
                <div
                  style={{
                    background: editingHeading ? "#fffbeb" : "#f8fafc",
                    border: `1px solid ${editingHeading ? "#fde68a" : T.border}`,
                    borderRadius: 10,
                    padding: "16px 18px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 10,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        fontSize: 13,
                        fontWeight: 700,
                        color: editingHeading ? "#b45309" : T.teal,
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                      }}
                    >
                      {editingHeading ? (
                        <>
                          <Edit size={15} /> Edit Heading (No: {editingHeading.headingNo})
                        </>
                      ) : (
                        <>
                          <Plus size={15} /> Add New Heading
                        </>
                      )}
                    </div>

                    {editingHeading && (
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          padding: "2px 8px",
                          borderRadius: 12,
                          background: "#fef3c7",
                          color: "#92400e",
                          border: "1px solid #fde68a",
                        }}
                      >
                        Editing Mode
                      </span>
                    )}
                  </div>

                  <form onSubmit={handleSaveHeading}>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <div style={{ flex: 1 }}>
                        <CInp
                          value={headingInput}
                          onChange={(e) => setHeadingInput(e.target.value)}
                          placeholder="e.g. COURSE IN HOSPITAL, TREATMENT GIVEN, SURGICAL NOTES..."
                          autoFocus
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={savingHeading}
                        style={{
                          ...pkgCss.btn("primary"),
                          padding: "8px 18px",
                          fontSize: 13,
                          whiteSpace: "nowrap",
                          background: editingHeading
                            ? "linear-gradient(135deg, #0d9488, #10b981)"
                            : `linear-gradient(135deg, ${T.teal}, #0ea5e9)`,
                          opacity: savingHeading ? 0.7 : 1,
                          cursor: savingHeading ? "not-allowed" : "pointer",
                        }}
                      >
                        {savingHeading
                          ? "Saving..."
                          : editingHeading
                            ? "Save Update"
                            : "+ Add Heading"}
                      </button>
                      {editingHeading && (
                        <button
                          type="button"
                          onClick={handleCancelEditHeading}
                          style={{
                            ...pkgCss.btn("outline"),
                            padding: "8px 14px",
                            fontSize: 13,
                            whiteSpace: "nowrap",
                          }}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {/* 2. Headings Search Bar */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: "#ffffff",
                    border: `1px solid ${T.border}`,
                    borderRadius: 8,
                    padding: "8px 12px",
                  }}
                >
                  <Search size={15} color={T.muted} />
                  <input
                    type="text"
                    value={headingSearchFilter}
                    onChange={(e) => setHeadingSearchFilter(e.target.value)}
                    placeholder="Search headings by title or heading number..."
                    style={{
                      flex: 1,
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: 13,
                      color: T.slate,
                    }}
                  />
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: T.muted,
                      background: "#f1f5f9",
                      padding: "2px 8px",
                      borderRadius: 12,
                    }}
                  >
                    {
                      headingOptions.filter((h) => {
                        if (!headingSearchFilter) return true;
                        const q = headingSearchFilter.toLowerCase();
                        return (
                          (h.heading || "").toLowerCase().includes(q) ||
                          String(h.headingNo || "").includes(q)
                        );
                      }).length
                    }{" "}
                    of {headingOptions.length}
                  </span>
                </div>

                {/* 3. Master Headings Table */}
                <div
                  style={{
                    border: `1px solid ${T.border}`,
                    borderRadius: 9,
                    overflow: "hidden",
                    background: T.white,
                  }}
                >
                  <div style={{ overflowX: "auto", maxHeight: 320 }}>
                    {headingOptions.length === 0 ? (
                      <p style={{ textAlign: "center", padding: 28, color: T.muted, fontSize: 13 }}>
                        No headings in master table. Use the form above to add one.
                      </p>
                    ) : (
                      <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                          <tr>
                            <th style={{ ...pkgCss.itemsTh, width: 70, textAlign: "center" }}>#</th>
                            <th style={pkgCss.itemsTh}>Heading Title</th>
                            <th style={{ ...pkgCss.itemsTh, width: 125, textAlign: "center" }}>Status</th>
                            <th style={{ ...pkgCss.itemsTh, width: 180, textAlign: "center" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {headingOptions
                            .filter((h) => {
                              if (!headingSearchFilter) return true;
                              const q = headingSearchFilter.toLowerCase();
                              return (
                                (h.heading || "").toLowerCase().includes(q) ||
                                String(h.headingNo || "").includes(q)
                              );
                            })
                            .map((h, i) => {
                              const isActive = h.is_active !== false;
                              const isBeingEdited =
                                editingHeading &&
                                String(editingHeading.headingNo) === String(h.headingNo);
                              const alreadyInType =
                                showTypeFormModal &&
                                Array.isArray(typeFormData.headings) &&
                                typeFormData.headings.some(
                                  (item) =>
                                    String(item.headingNo) === String(h.headingNo) ||
                                    item.heading === h.heading
                                );

                              return (
                                <tr
                                  key={h.headingNo || i}
                                  style={{
                                    background: isBeingEdited
                                      ? "#fef9c3"
                                      : i % 2 === 0
                                        ? T.white
                                        : "#F8FAFC",
                                    borderBottom: `1px solid ${T.border}`,
                                    opacity: isActive ? 1 : 0.72,
                                  }}
                                >
                                  <td
                                    style={{
                                      ...pkgCss.itemsTd,
                                      textAlign: "center",
                                      fontWeight: 600,
                                      color: T.muted,
                                      fontSize: 12,
                                    }}
                                  >
                                    {h.headingNo || i + 1}
                                  </td>
                                  <td style={pkgCss.itemsTd}>
                                    <strong
                                      style={{
                                        color: isBeingEdited ? "#854d0e" : isActive ? T.slate : "#64748b",
                                        fontSize: 13,
                                      }}
                                    >
                                      {h.heading}
                                    </strong>
                                    {!isActive && (
                                      <span
                                        style={{
                                          marginLeft: 6,
                                          fontSize: 11,
                                          fontWeight: 500,
                                          color: "#94a3b8",
                                        }}
                                      >
                                        (deactivated)
                                      </span>
                                    )}
                                    {isBeingEdited && (
                                      <span
                                        style={{
                                          marginLeft: 8,
                                          fontSize: 11,
                                          color: "#b45309",
                                          fontWeight: 600,
                                        }}
                                      >
                                        (editing)
                                      </span>
                                    )}
                                  </td>
                                  <td style={{ ...pkgCss.itemsTd, textAlign: "center" }}>
                                    <div
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 8,
                                        justifyContent: "center",
                                      }}
                                    >
                                      {renderStatusToggle({
                                        checked: isActive,
                                        onChange: () => handleToggleHeadingStatus(h),
                                        title: isActive
                                          ? "Click to Deactivate Heading"
                                          : "Click to Activate Heading",
                                      })}
                                      <span
                                        style={{
                                          fontSize: 11.5,
                                          fontWeight: 600,
                                          color: isActive ? "#059669" : "#64748b",
                                        }}
                                      >
                                        {isActive ? "Active" : "Inactive"}
                                      </span>
                                    </div>
                                  </td>
                                  <td style={{ ...pkgCss.itemsTd, textAlign: "center" }}>
                                    <div
                                      style={{
                                        display: "inline-flex",
                                        gap: 6,
                                        alignItems: "center",
                                        justifyContent: "center",
                                      }}
                                    >
                                      {showTypeFormModal && (
                                        <button
                                          type="button"
                                          disabled={alreadyInType || !isActive}
                                          onClick={() => {
                                            if (!isActive) return;
                                            handleAddHeadingToType(h.heading);
                                          }}
                                          style={{
                                            ...pkgCss.smallBtn(
                                              alreadyInType
                                                ? "outline"
                                                : !isActive
                                                  ? "ghost"
                                                  : "primary"
                                            ),
                                            padding: "3px 10px",
                                            fontSize: 11.5,
                                            background: alreadyInType
                                              ? "#ecfdf5"
                                              : !isActive
                                                ? "#f1f5f9"
                                                : "linear-gradient(135deg, #0d9488, #0ea5e9)",
                                            color: alreadyInType
                                              ? "#047857"
                                              : !isActive
                                                ? "#94a3b8"
                                                : "#ffffff",
                                            border: alreadyInType
                                              ? "1px solid #a7f3d0"
                                              : !isActive
                                                ? "1px dashed #cbd5e1"
                                                : "none",
                                            cursor: alreadyInType
                                              ? "default"
                                              : !isActive
                                                ? "not-allowed"
                                                : "pointer",
                                          }}
                                          title={
                                            alreadyInType
                                              ? "Already added to this type"
                                              : !isActive
                                                ? "Deactivated heading cannot be added to a type"
                                                : "Add to current summary type"
                                          }
                                        >
                                          {alreadyInType
                                            ? "✓ Added"
                                            : "+ Add to Type"}
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => handleEditHeadingClick(h)}
                                        style={pkgCss.smallBtn("outline")}
                                        title="Edit this heading"
                                      >
                                        <Edit size={12} color={T.teal} />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div
                style={{
                  ...S.modalFoot,
                  justifyContent: "space-between",
                  background: "#f8fafc",
                }}
              >
                <div style={{ fontSize: 12, color: T.muted }}>
                  {showTypeFormModal ? (
                    <span>
                      <strong style={{ color: T.teal }}>{typeFormData.headings.length}</strong> heading(s) currently configured for this type.
                    </span>
                  ) : (
                    <span>Total {headingOptions.length} headings in master table</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowManageHeadingModal(false);
                    setHeadingInput("");
                    setEditingHeading(null);
                    setHeadingSearchFilter("");
                  }}
                  style={{
                    padding: "7px 18px",
                    fontSize: 13,
                    fontWeight: 600,
                    borderRadius: 7,
                    border: `1px solid ${T.border}`,
                    background: "white",
                    color: T.slate,
                    cursor: "pointer",
                  }}
                >
                  {showTypeFormModal ? "Done (Return to Type)" : "Done"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── VIEW SUMMARY TYPE MODAL ── */}
        {viewTypeObj && (
          <div
            style={S.overlay}
            onClick={(e) => {
              if (e.target === e.currentTarget) setViewTypeObj(null);
            }}
          >
            <div style={{ ...S.modalBox, width: "min(620px, 92vw)", maxHeight: "85vh" }}>
              <div style={S.modalHead}>
                <span style={S.modalTitle}>
                  <Eye size={16} /> Summary Type — {viewTypeObj.summaryType}
                </span>
                <button style={S.modalClose} onClick={() => setViewTypeObj(null)}>
                  <X size={15} />
                </button>
              </div>

              <div style={{ padding: "20px 24px", overflowY: "auto", flexGrow: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: `1px solid ${T.border}`, paddingBottom: 10 }}>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: T.muted, textTransform: "uppercase" }}>Type No: </span>
                    <strong style={{ color: T.teal }}>#{viewTypeObj.summaryNo}</strong>
                  </div>
                  <div>
                    <span style={pkgCss.countBadge}>
                      {viewTypeObj.headings?.length || 0} Headings
                    </span>
                  </div>
                </div>

                <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: T.muted, marginBottom: 10 }}>
                  Ordered Headings / Sections
                </div>

                {!viewTypeObj.headings || viewTypeObj.headings.length === 0 ? (
                  <p style={{ color: T.muted, textAlign: "center", padding: 24, fontSize: 13 }}>
                    No headings configured for this Summary Type.
                  </p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {viewTypeObj.headings.map((h, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: "10px 14px",
                          borderRadius: 8,
                          background: "#F8FAFC",
                          border: `1px solid ${T.border}`,
                          fontSize: 13,
                        }}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: 26,
                            height: 26,
                            borderRadius: "50%",
                            background: "#e0f2fe",
                            color: "#0284c7",
                            fontWeight: 700,
                            fontSize: 12,
                            flexShrink: 0,
                          }}
                        >
                          {i + 1}
                        </span>
                        <span style={{ fontWeight: 600, color: T.slate, flex: 1 }}>
                          {h.heading}
                        </span>
                        {h.defaultValue && h.defaultValue.trim() && (
                          <span
                            style={{
                              fontSize: 11,
                              color: "#047857",
                              background: "#ecfdf5",
                              border: "1px solid #a7f3d0",
                              borderRadius: 4,
                              padding: "2px 8px",
                              maxWidth: 180,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              fontFamily: "monospace",
                            }}
                            title={`Predefined Default:\n${h.defaultValue}`}
                          >
                            Default: {h.defaultValue.replace(/\n/g, " ↵ ")}
                          </span>
                        )}
                        {Array.isArray(h.defaultOptions) && h.defaultOptions.length > 0 && (
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#0369a1",
                              background: "#e0f2fe",
                              border: "1px solid #bae6fd",
                              borderRadius: 4,
                              padding: "2px 8px",
                            }}
                            title={h.defaultOptions.map((o, oi) => `${oi + 1}. ${o.label}`).join("\n")}
                          >
                            {h.defaultOptions.length} option{h.defaultOptions.length !== 1 ? "s" : ""}
                          </span>
                        )}
                        {h.headingNo && (
                          <span style={{ fontSize: 11, color: T.muted }}>
                            Code: {h.headingNo}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={S.modalFoot}>
                <button
                  type="button"
                  onClick={() => {
                    const toEdit = viewTypeObj;
                    setViewTypeObj(null);
                    openEditType(toEdit);
                  }}
                  style={pkgCss.btn("primary")}
                >
                  <Edit size={13} /> Edit Headings
                </button>
                <button
                  type="button"
                  onClick={() => setViewTypeObj(null)}
                  style={{
                    padding: "8px 18px",
                    fontSize: 13,
                    fontWeight: 600,
                    border: `1px solid ${T.border}`,
                    borderRadius: 7,
                    background: "white",
                    color: T.muted,
                    cursor: "pointer",
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Patient Search Modal ── */}
        <PatientSearchModal
          isOpen={showPatientModal}
          onClose={() => setShowPatientModal(false)}
          onSelect={handlePatientSelect}
          initialQuery={patientSearchQuery}
          mode="ip"
        />

        {/* ── CONSULTANT DOCTORS MODAL ── */}
        {showDoctorModal && (
          <div
            style={S.overlay}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowDoctorModal(false);
                setDoctorSearchQuery("");
              }
            }}
          >
            <div
              style={{
                ...S.modalBox,
                width: "min(680px, 95vw)",
                maxHeight: "85vh",
              }}
            >
              <div style={S.modalHead}>
                <span style={S.modalTitle}>
                  <Stethoscope size={17} color={T.teal} /> Select Doctors for Consultant Section
                </span>
                <button
                  style={S.modalClose}
                  onClick={() => {
                    setShowDoctorModal(false);
                    setDoctorSearchQuery("");
                  }}
                >
                  <X size={15} />
                </button>
              </div>

              <div style={{ padding: "16px 22px", flexGrow: 1, overflowY: "auto" }}>
                {/* Search & Help */}
                <div style={{ display: "flex", gap: 10, marginBottom: 14, alignItems: "center" }}>
                  <div style={{ position: "relative", flex: 1 }}>
                    <Search
                      size={15}
                      style={{
                        position: "absolute",
                        left: 10,
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: T.muted,
                      }}
                    />
                    <input
                      type="text"
                      autoFocus
                      value={doctorSearchQuery}
                      onChange={(e) => setDoctorSearchQuery(e.target.value)}
                      placeholder="Search Doctors..."
                      style={{
                        ...S.inp,
                        paddingLeft: 34,
                        width: "100%",
                        fontSize: 13,
                        borderColor: T.teal,
                      }}
                    />
                  </div>
                  {doctorSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setDoctorSearchQuery("")}
                      style={{
                        border: "none",
                        background: "#f1f5f9",
                        color: T.slate,
                        padding: "6px 12px",
                        borderRadius: 6,
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div
                  style={{
                    fontSize: 12,
                    color: T.muted,
                    marginBottom: 12,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>Click any doctor to include or remove from the Consultant section notes.</span>
                  <span style={{ fontWeight: 600, color: T.teal }}>
                    {doctors.length} doctors available
                  </span>
                </div>

                {/* Primary doctor quick add if available */}
                {formData.doctor && (
                  <div
                    style={{
                      background: "#f0fdfa",
                      border: "1.5px dashed #0d9488",
                      borderRadius: 8,
                      padding: "10px 14px",
                      marginBottom: 14,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#0f766e", textTransform: "uppercase" }}>
                        Primary Admitting Doctor
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#134e4a" }}>
                        {(selectedDoctorOption?.label || formData.doctor).toUpperCase()}
                      </div>
                    </div>
                    {isDoctorIncludedInNotes(selectedDoctorOption?.value || formData.doctor) ? (
                      <button
                        type="button"
                        onClick={() => handleToggleDoctorInConsultant(selectedDoctorOption?.value || formData.doctor)}
                        style={{
                          background: "#fee2e2",
                          border: "1px solid #f87171",
                          color: "#b91c1c",
                          padding: "5px 12px",
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        ✓ Included (Click to Remove)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleToggleDoctorInConsultant(selectedDoctorOption?.value || formData.doctor)}
                        style={{
                          background: "#0d9488",
                          border: "none",
                          color: "#ffffff",
                          padding: "6px 14px",
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        + Include Primary Doctor
                      </button>
                    )}
                  </div>
                )}

                {/* Doctors Grid / List */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 10 }}>
                  {filteredModalDoctors.map((doc, idx) => {
                    const upperName = (doc.employeeName || "").toUpperCase();
                    const included = isDoctorIncludedInNotes(upperName);
                    return (
                      <div
                        key={doc.employeeId || idx}
                        onClick={() => handleToggleDoctorInConsultant(upperName)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "10px 12px",
                          borderRadius: 8,
                          border: included ? "1.5px solid #0d9488" : `1px solid ${T.border}`,
                          background: included ? "#f0fdfa" : "#ffffff",
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                          boxShadow: included ? "0 2px 6px rgba(13, 148, 136, 0.15)" : "none",
                        }}
                      >
                        <div style={{ flex: 1, paddingRight: 8 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: included ? "#0f766e" : T.slate }}>
                            {upperName}
                          </div>
                          {doc.department && doc.department !== "N/A" && (
                            <div style={{ fontSize: 11, color: T.muted }}>
                              {doc.department}
                            </div>
                          )}
                        </div>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: "3px 8px",
                            borderRadius: 6,
                            background: included ? "#0d9488" : "#f1f5f9",
                            color: included ? "#ffffff" : "#64748b",
                            flexShrink: 0,
                          }}
                        >
                          {included ? "✓ Included" : "+ Add"}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {filteredModalDoctors.length === 0 && (
                  <div style={{ textAlign: "center", padding: "30px 20px", color: T.muted }}>
                    No doctors found matching "{doctorSearchQuery}".
                  </div>
                )}
              </div>

              <div style={{ ...S.modalFoot, justifyContent: "space-between", background: "#f8fafc" }}>
                <span style={{ fontSize: 12, color: T.muted }}>
                  Current Notes: <strong>{formData.notes ? formData.notes.split("\n").filter(Boolean).length : 0} line(s)</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowDoctorModal(false);
                    setDoctorSearchQuery("");
                  }}
                  style={{
                    background: T.teal,
                    color: "white",
                    border: "none",
                    borderRadius: 7,
                    padding: "7px 20px",
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── AI Summarize Review & Edit Modal ── */}
        {showAiModal && (
          <div
            style={S.overlay}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowAiModal(false);
              }
            }}
          >
            <div
              style={{
                ...S.modalBox,
                width: "min(960px, 95vw)",
                maxHeight: "92vh",
              }}
            >
              <div style={S.modalHead}>
                <span style={S.modalTitle}>
                  <Sparkles size={17} color="#fde047" /> AI Clinical Notes Summary & Review
                  {aiModalField && (
                    <span
                      style={{
                        background: "rgba(255,255,255,0.18)",
                        padding: "2px 10px",
                        borderRadius: 12,
                        fontSize: 11,
                        fontWeight: 600,
                        marginLeft: 8,
                        letterSpacing: "0.5px",
                      }}
                    >
                      {aiModalField}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  style={S.modalClose}
                  onClick={() => setShowAiModal(false)}
                  title="Close without changes (Keeps actual sentence)"
                >
                  <X size={15} />
                </button>
              </div>

              <div style={{ ...S.modalBody, padding: "16px 20px" }}>
                {/* Notice banner */}
                <div
                  style={{
                    background: "#f0fdf4",
                    border: "1px solid #bbf7d0",
                    borderRadius: 8,
                    padding: "10px 14px",
                    marginBottom: 16,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 12.5,
                    color: "#166534",
                  }}
                >
                  <Sparkles size={16} color="#15803d" style={{ flexShrink: 0 }} />
                  <div>
                    Review and edit the AI summarized text on the right. Your actual clinical notes will <strong>only</strong> change after you click the <strong>Proceed</strong> button.
                  </div>
                </div>

                {/* 2-Column Comparison Layout */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
                    gap: 16,
                  }}
                >
                  {/* Left Column: Actual / Original sentence */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      background: "#f8fafc",
                      border: `1px solid ${T.border}`,
                      borderRadius: 10,
                      padding: 14,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 10,
                        paddingBottom: 8,
                        borderBottom: `1px solid ${T.border}`,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: T.slate,
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <FileText size={15} color={T.muted} /> Actual / Original Sentence
                      </span>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          padding: "2px 8px",
                          borderRadius: 10,
                          background: "#e2e8f0",
                          color: "#475569",
                        }}
                      >
                        Read-Only
                      </span>
                    </div>

                    <div
                      style={{
                        flex: 1,
                        minHeight: 300,
                        maxHeight: 380,
                        overflowY: "auto",
                        fontSize: 13,
                        lineHeight: 1.65,
                        color: T.text,
                        whiteSpace: "pre-wrap",
                        background: T.white,
                        border: `1px solid ${T.border}`,
                        borderRadius: 8,
                        padding: 12,
                      }}
                    >
                      {aiModalOriginalText || (
                        <span style={{ color: T.muted, fontStyle: "italic" }}>
                          No original text recorded.
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Column: AI Summarized text (Editable) */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      background: "#f0fdfa",
                      border: `1px solid #99f6e4`,
                      borderRadius: 10,
                      padding: 14,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 10,
                        paddingBottom: 8,
                        borderBottom: `1px solid #ccfbf1`,
                        flexWrap: "wrap",
                        gap: 8,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: T.tealDk,
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <Sparkles size={15} color={T.teal} /> AI Summarized Text
                        </span>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: "2px 8px",
                            borderRadius: 10,
                            background: "#ccfbf1",
                            color: T.tealDk,
                          }}
                        >
                          Editable
                        </span>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        {aiModalSummarizedText !== aiModalRawSummary && (
                          <button
                            type="button"
                            onClick={() => setAiModalSummarizedText(aiModalRawSummary)}
                            style={{
                              border: `1px solid ${T.border}`,
                              background: "white",
                              borderRadius: 5,
                              padding: "3px 8px",
                              fontSize: 11,
                              fontWeight: 600,
                              color: T.muted,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              cursor: "pointer",
                            }}
                            title="Reset back to unmodified AI output"
                          >
                            <RotateCcw size={11} /> Reset
                          </button>
                        )}

                        <div style={S.tabGroup}>
                          <button
                            type="button"
                            style={aiModalTab === "edit" ? S.tabBtnActive : S.tabBtn}
                            onClick={() => setAiModalTab("edit")}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            style={aiModalTab === "preview" ? S.tabBtnActive : S.tabBtn}
                            onClick={() => setAiModalTab("preview")}
                          >
                            Preview
                          </button>
                        </div>
                      </div>
                    </div>

                    {aiModalTab === "edit" ? (
                      <textarea
                        style={{
                          flex: 1,
                          minHeight: 300,
                          maxHeight: 380,
                          resize: "none",
                          fontSize: 13,
                          lineHeight: 1.65,
                          fontFamily: "inherit",
                          color: T.text,
                          background: T.white,
                          border: `1.5px solid ${T.teal}`,
                          borderRadius: 8,
                          padding: 12,
                          outline: "none",
                          boxShadow: `0 0 0 3px ${T.teal}14`,
                        }}
                        value={aiModalSummarizedText}
                        onChange={(e) => setAiModalSummarizedText(e.target.value)}
                        placeholder="Edit AI summarized text before proceeding..."
                        autoFocus
                      />
                    ) : (
                      <div
                        style={{
                          flex: 1,
                          minHeight: 300,
                          maxHeight: 380,
                          overflowY: "auto",
                          fontSize: 13,
                          lineHeight: 1.65,
                          color: T.text,
                          background: T.white,
                          border: `1px solid ${T.border}`,
                          borderRadius: 8,
                          padding: 12,
                        }}
                      >
                        {aiModalSummarizedText && aiModalSummarizedText.trim() ? (
                          aiModalSummarizedText.split("\n").map((line, idx) => (
                            <div key={idx} style={{ minHeight: "1.4em", marginBottom: 3 }}>
                              {renderFormattedText(line)}
                            </div>
                          ))
                        ) : (
                          <span style={{ color: T.muted, fontStyle: "italic" }}>
                            No text to preview.
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div
                style={{
                  ...S.modalFoot,
                  justifyContent: "space-between",
                  background: "#f8fafc",
                }}
              >
                <div style={{ fontSize: 12, color: T.muted, display: "flex", alignItems: "center", gap: 5 }}>
                  <RotateCcw size={13} color={T.muted} />
                  <span>Click Cancel to discard. Your actual note will remain unchanged.</span>
                </div>

                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => setShowAiModal(false)}
                    style={{
                      padding: "8px 18px",
                      fontSize: 13,
                      fontWeight: 600,
                      border: `1px solid ${T.border}`,
                      borderRadius: 8,
                      background: "white",
                      color: T.textSm,
                      cursor: "pointer",
                      transition: "all 0.15s",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleProceedAiSummary}
                    style={{
                      padding: "8px 22px",
                      fontSize: 13,
                      fontWeight: 700,
                      border: "none",
                      borderRadius: 8,
                      background: `linear-gradient(135deg, ${T.teal}, ${T.tealDk})`,
                      color: "white",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 7,
                      boxShadow: "0 4px 12px rgba(13, 148, 136, 0.25)",
                      transition: "all 0.15s",
                    }}
                  >
                    <CheckCircle size={15} />
                    Proceed
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default Summary;
