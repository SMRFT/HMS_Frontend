import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import styled, { keyframes } from "styled-components";
import { toast } from "react-toastify";
import apiRequest from "../../Auth/apiRequest";
import { PageWrapper } from "../GlobalStyles";

/* ─────────────────────────────────────────────────────────────
   DESIGN TOKENS — Hospital Modern Palette
   ───────────────────────────────────────────────────────────── */
const T = {
  primary:    "#0d9488",
  primaryDk:  "#0f766e",
  primaryLt:  "#f0fdfa",
  primaryMd:  "#ccfbf1",
  teal:       "#0d9488",
  green:      "#16a34a",
  greenLt:    "#dcfce7",
  greenDk:    "#15803d",
  blue:       "#2563eb",
  blueLt:     "#eff6ff",
  blueDk:     "#1d4ed8",
  red:        "#dc2626",
  redLt:      "#fee2e2",
  redDk:      "#b91c1c",
  amber:      "#d97706",
  amberLt:    "#fef3c7",
  amberDk:    "#b45309",
  purple:     "#7c3aed",
  purpleLt:   "#ede9fe",
  purpleDk:   "#6d28d9",
  gray:       "#64748b",
  grayLt:     "#f8fafc",
  grayBorder: "#e2e8f0",
  textMain:   "#0f172a",
  textMid:    "#334155",
  textMuted:  "#64748b",
  white:      "#ffffff",
  shadowSm:   "0 1px 3px rgba(0,0,0,0.06)",
  shadowMd:   "0 4px 14px rgba(0,0,0,0.08)",
  shadowLg:   "0 12px 30px rgba(0,0,0,0.12)",
  font:       "'DM Sans', 'Inter', system-ui, sans-serif",
};

const fadeIn = keyframes`from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); }`;
const spin = keyframes`from { transform: rotate(0deg); } to { transform: rotate(360deg); }`;
const pulse = keyframes`0%, 100% { opacity: 1; } 50% { opacity: 0.4; }`;

/* ─────────────────────────────────────────────────────────────
   HELPERS — Date Formatting & Relative Time
   ───────────────────────────────────────────────────────────── */
const formatDateStr = (dateInput) => {
  if (!dateInput) return "—";
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput).slice(0, 10);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return String(dateInput).slice(0, 10);
  }
};

const formatTimeStr = (dateInput) => {
  if (!dateInput) return "";
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "";
  }
};

const getRelativeTime = (dateInput) => {
  if (!dateInput) return "";
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return "";
    const now = new Date();
    const diffMs = now - d;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 30) return `${diffDays} days ago`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12) return `${diffMonths} mo ago`;
    const diffYears = Math.floor(diffDays / 365);
    return `${diffYears} yr ago`;
  } catch {
    return "";
  }
};

const extractDateOnly = (dateInput) => {
  if (!dateInput) return "Unknown Date";
  if (typeof dateInput === "string") {
    return dateInput.slice(0, 10);
  }
  try {
    return new Date(dateInput).toISOString().slice(0, 10);
  } catch {
    return "Unknown Date";
  }
};

const getTodayIsoDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/* ─────────────────────────────────────────────────────────────
   STYLED COMPONENTS
   ───────────────────────────────────────────────────────────── */
const InquiryContainer = styled.div`
  padding: clamp(12px, 1.4vw, 24px);
  background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%);
  min-height: 100vh;
  font-family: ${T.font};
  box-sizing: border-box;
  width: 100%;
`;

/* ── Top Header ── */
const HeaderBar = styled.div`
  background: linear-gradient(135deg, #115e59 0%, #0f766e 45%, #0d9488 100%);
  border-radius: 14px;
  padding: clamp(14px, 1.5vw, 22px) clamp(16px, 1.8vw, 24px);
  color: #fff;
  margin-bottom: 16px;
  box-shadow: 0 8px 24px -4px rgba(13, 148, 136, 0.28);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  position: relative;
  overflow: hidden;
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at top right, rgba(255, 255, 255, 0.14), transparent 55%);
    pointer-events: none;
  }
`;

const HeaderTitle = styled.div`
  h1 {
    margin: 0;
    font-size: clamp(1.1rem, 1.4vw, 1.45rem);
    font-weight: 800;
    letter-spacing: -0.02em;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  p {
    margin: 3px 0 0;
    font-size: clamp(0.72rem, 0.85vw, 0.84rem);
    opacity: 0.9;
  }
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const BackToSummaryBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
  backdrop-filter: blur(4px);
  &:hover {
    background: rgba(255, 255, 255, 0.35);
    transform: translateY(-1px);
  }
`;

/* ── Search Toolbar ── */
const SearchCard = styled.div`
  background: ${T.white};
  border: 1px solid ${T.grayBorder};
  border-radius: 14px;
  padding: clamp(12px, 1.4vw, 18px);
  margin-bottom: 16px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
`;

const SearchForm = styled.form`
  display: flex;
  gap: 10px;
  align-items: flex-end;
  flex-wrap: wrap;
`;

const FieldCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: ${p => p.$flex || "1 1 180px"};
  min-width: 140px;
`;

const FieldLabel = styled.label`
  font-size: clamp(0.68rem, 0.78vw, 0.76rem);
  font-weight: 700;
  color: ${T.textMid};
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

const SearchInput = styled.input`
  height: 38px;
  padding: 0 12px;
  font-size: clamp(0.82rem, 0.9vw, 0.88rem);
  font-family: ${T.font};
  border: 1.5px solid ${T.grayBorder};
  border-radius: 6px;
  background: #fff;
  color: ${T.textMain};
  outline: none;
  box-sizing: border-box;
  transition: all 0.15s;
  &:focus {
    border-color: ${T.primary};
    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.14);
  }
  &::placeholder { color: ${T.textMuted}; }
`;

const SearchButton = styled.button`
  height: 38px;
  padding: 0 22px;
  font-size: clamp(0.82rem, 0.9vw, 0.88rem);
  font-weight: 700;
  font-family: ${T.font};
  border-radius: 6px;
  border: none;
  background: ${T.primary};
  color: #fff;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.14s;
  box-shadow: 0 2px 8px rgba(13, 148, 136, 0.25);
  &:hover {
    background: ${T.primaryDk};
    transform: translateY(-1px);
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const ClearButton = styled.button`
  height: 38px;
  padding: 0 16px;
  font-size: 0.84rem;
  font-weight: 600;
  font-family: ${T.font};
  border-radius: 6px;
  border: 1px solid ${T.grayBorder};
  background: #f1f5f9;
  color: ${T.textMid};
  cursor: pointer;
  transition: all 0.12s;
  &:hover { background: #e2e8f0; }
`;

const SearchTypeToggle = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  background: #f1f5f9;
  border-radius: 10px;
  margin-bottom: 12px;
`;

const TypePill = styled.button`
  padding: 6px 13px;
  font-size: 0.74rem;
  font-weight: 700;
  border-radius: 7px;
  border: none;
  background: ${p => p.$active ? "#fff" : "transparent"};
  color: ${p => p.$active ? T.primaryDk : T.textMuted};
  box-shadow: ${p => p.$active ? "0 1px 4px rgba(15, 23, 42, 0.1)" : "none"};
  cursor: pointer;
  transition: all 0.15s ease;
  &:hover { color: ${T.primaryDk}; }
`;

const SpinIcon = styled.span`
  display: inline-block;
  animation: ${spin} 0.8s linear infinite;
`;

/* ── DAILY SUMMARY SECTION STYLES ── */
const SummaryHeroCard = styled.div`
  background: ${T.white};
  border: 1.5px solid ${T.grayBorder};
  border-radius: 10px;
  padding: clamp(14px, 1.5vw, 20px);
  margin-bottom: 14px;
  box-shadow: ${T.shadowSm};
  animation: ${fadeIn} 0.25s ease both;
`;

const DailyCardsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px;
  margin-bottom: 16px;
`;

const DailyMetricCard = styled.div`
  background: ${p => p.$bg || "#fff"};
  border: 1.5px solid ${p => p.$active ? p.$activeBorder : p.$border || T.grayBorder};
  border-top: 4px solid ${p => p.$activeBorder || T.primary};
  border-radius: 12px;
  padding: 16px 18px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1);
  box-shadow: ${p => p.$active ? "0 10px 24px -6px rgba(15, 23, 42, 0.12)" : T.shadowSm};
  transform: ${p => p.$active ? "translateY(-2px)" : "none"};

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 26px -6px rgba(15, 23, 42, 0.12);
    border-color: ${p => p.$activeBorder || T.primary};
  }
`;

const MetricCardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
`;

const MetricTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.88rem;
  font-weight: 800;
  color: ${p => p.$color || T.textMain};
`;

const MetricBadge = styled.span`
  font-size: 0.7rem;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 12px;
  background: ${p => p.$bg || "#e2e8f0"};
  color: ${p => p.$color || T.textMid};
`;

const MetricValue = styled.div`
  font-size: clamp(1.8rem, 2.4vw, 2.3rem);
  font-weight: 900;
  color: ${p => p.$color || T.textMain};
  line-height: 1.1;
`;

const MetricFooter = styled.div`
  margin-top: 8px;
  font-size: 0.74rem;
  font-weight: 600;
  color: ${T.textMuted};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

/* ── Activity Table Controls ── */
const DailyControlBar = styled.div`
  background: #f8fafc;
  border: 1px solid ${T.grayBorder};
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
`;

const TabSwitcher = styled.div`
  display: flex;
  background: #e2e8f0;
  padding: 3px;
  border-radius: 8px;
  gap: 4px;
  flex-wrap: wrap;
`;

const TabBtn = styled.button`
  padding: 6px 14px;
  font-size: 0.78rem;
  font-weight: 800;
  font-family: ${T.font};
  border-radius: 6px;
  border: none;
  cursor: pointer;
  transition: all 0.12s;
  background: ${p => p.$active ? (p.$color || T.primary) : "transparent"};
  color: ${p => p.$active ? "#fff" : T.textMid};
  box-shadow: ${p => p.$active ? "0 2px 6px rgba(0,0,0,0.12)" : "none"};
`;

const DateSelectorWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

const DateInput = styled.input`
  height: 34px;
  padding: 0 10px;
  font-size: 0.8rem;
  font-weight: 700;
  font-family: ${T.font};
  border: 1.5px solid ${T.grayBorder};
  border-radius: 6px;
  background: #fff;
  color: ${T.textMain};
  outline: none;
  &:focus {
    border-color: ${T.primary};
  }
`;

const QuickDateBtn = styled.button`
  height: 34px;
  padding: 0 12px;
  font-size: 0.74rem;
  font-weight: 700;
  font-family: ${T.font};
  border-radius: 6px;
  border: 1px solid ${p => p.$active ? T.primary : T.grayBorder};
  background: ${p => p.$active ? T.primaryLt : "#fff"};
  color: ${p => p.$active ? T.primaryDk : T.textMid};
  cursor: pointer;
  transition: all 0.12s;
  &:hover { border-color: ${T.primary}; }
`;

/* ── Activity Tables ── */
const TableContainer = styled.div`
  background: #fff;
  border: 1px solid ${T.grayBorder};
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
`;

const TableScrollWrap = styled.div`
  width: 100%;
  overflow: auto;
  max-height: min(560px, 68vh);
`;

const TableHeaderSummary = styled.div`
  padding: 13px 18px;
  background: ${p => p.$bg || "#f8fafc"};
  border-bottom: 1px solid ${T.grayBorder};
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;

  h3 {
    margin: 0;
    font-size: 0.94rem;
    font-weight: 800;
    color: ${p => p.$color || T.textMain};
    display: flex;
    align-items: center;
    gap: 8px;
  }
`;

const ModernTable = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.82rem;
  background: #fff;
`;

const MTh = styled.th`
  position: sticky;
  top: 0;
  z-index: 2;
  background: #f8fafc;
  padding: 11px 14px;
  font-size: 0.69rem;
  font-weight: 800;
  color: ${T.textMid};
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1.5px solid ${T.grayBorder};
  text-align: ${p => p.$align || "left"};
  white-space: nowrap;
`;

const MTd = styled.td`
  padding: 10px 14px;
  color: ${T.textMain};
  border-bottom: 1px solid #f1f5f9;
  text-align: ${p => p.$align || "left"};
  vertical-align: middle;
  font-variant-numeric: tabular-nums;
`;

const MTr = styled.tr`
  transition: background 0.12s ease;
  &:nth-child(even) {
    background: #fcfcfd;
  }
  &:hover {
    background: #f0fdfa;
  }
`;

const ActionEnquiryBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  background: ${T.primaryLt};
  color: ${T.primaryDk};
  border: 1px solid #99f6e4;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.14s;

  &:hover {
    background: ${T.primary};
    color: #fff;
    border-color: ${T.primary};
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(13, 148, 136, 0.25);
  }
`;

/* ── Hero Patient Profile Card (Single Patient View) ── */
const PatientHero = styled.div`
  background: ${T.white};
  border: 1px solid ${T.grayBorder};
  border-top: 4px solid ${T.primary};
  border-radius: 14px;
  padding: clamp(14px, 1.5vw, 22px);
  margin-bottom: 16px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
  animation: ${fadeIn} 0.25s ease both;
`;

const MiniAvatar = styled.span`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: ${p => p.$isIp ? T.greenLt : T.primaryLt};
  color: ${p => p.$isIp ? T.greenDk : T.primaryDk};
  border: 1px solid ${p => p.$isIp ? "#86efac" : "#99f6e4"};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.72rem;
  font-weight: 800;
  flex-shrink: 0;
`;

const InlineClearBtn = styled.button`
  position: absolute;
  right: 10px;
  bottom: 8px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: none;
  background: #e2e8f0;
  color: ${T.textMid};
  font-size: 0.72rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.12s;
  &:hover {
    background: #cbd5e1;
    color: ${T.textMain};
  }
`;

const HeroTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid ${T.grayBorder};
`;

const PatientIdentity = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
`;

const Avatar = styled.div`
  width: clamp(44px, 4vw, 56px);
  height: clamp(44px, 4vw, 56px);
  border-radius: 50%;
  background: ${p => p.$isIp ? "linear-gradient(135deg, #16a34a, #15803d)" : "linear-gradient(135deg, #2563eb, #1d4ed8)"};
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: clamp(1.1rem, 1.4vw, 1.4rem);
  font-weight: 800;
  box-shadow: 0 4px 10px rgba(0,0,0,0.12);
  flex-shrink: 0;
`;

const NameMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const PatientFullName = styled.h2`
  margin: 0;
  font-size: clamp(1.05rem, 1.3vw, 1.35rem);
  font-weight: 800;
  color: ${T.textMain};
  line-height: 1.2;
`;

const SubBadgeRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 4px;
`;

const InfoTag = styled.span`
  font-size: clamp(0.66rem, 0.76vw, 0.74rem);
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
  background: #f1f5f9;
  color: ${T.textMid};
  border: 1px solid ${T.grayBorder};
  display: inline-flex;
  align-items: center;
  gap: 4px;
`;

const StatusBadge = styled.span`
  font-size: clamp(0.68rem, 0.78vw, 0.76rem);
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 20px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: ${p => p.$bg || T.greenLt};
  color: ${p => p.$color || T.greenDk};
  border: 1px solid ${p => p.$border || "#86efac"};
`;

const PulseIndicator = styled.span`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  animation: ${pulse} 1.4s ease-in-out infinite;
`;

/* ── KPI Metrics Bar ── */
const KPIStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(clamp(130px, 11vw, 180px), 1fr));
  gap: clamp(8px, 1vw, 12px);
  margin-top: 14px;
`;

const KPICard = styled.div`
  background: ${p => p.$bg || "#f8fafc"};
  border: 1px solid ${p => p.$border || T.grayBorder};
  border-radius: 8px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  cursor: ${p => p.$clickable ? "pointer" : "default"};
  transition: transform 0.12s;
  &:hover {
    ${p => p.$clickable ? "transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.06);" : ""}
  }
`;

const KPILabel = styled.span`
  font-size: clamp(0.64rem, 0.72vw, 0.7rem);
  font-weight: 700;
  color: ${T.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

const KPIValue = styled.span`
  font-size: clamp(1.05rem, 1.25vw, 1.35rem);
  font-weight: 800;
  color: ${p => p.$color || T.textMain};
`;

const KPISub = styled.span`
  font-size: 0.68rem;
  font-weight: 600;
  color: ${T.textMuted};
`;

/* ── View Mode & Filter Bar ── */
const ControlBar = styled.div`
  background: ${T.white};
  border: 1.5px solid ${T.grayBorder};
  border-radius: 8px;
  padding: 8px 12px;
  margin-bottom: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  box-shadow: ${T.shadowSm};
`;

const ModeToggle = styled.div`
  display: flex;
  background: #f1f5f9;
  padding: 3px;
  border-radius: 8px;
  gap: 4px;
`;

const ModeBtn = styled.button`
  padding: 6px 14px;
  font-size: 0.78rem;
  font-weight: 800;
  font-family: ${T.font};
  border-radius: 6px;
  border: none;
  cursor: pointer;
  transition: all 0.12s;
  background: ${p => p.$active ? T.primary : "transparent"};
  color: ${p => p.$active ? "#fff" : T.textMid};
  box-shadow: ${p => p.$active ? "0 2px 6px rgba(13,148,136,0.25)" : "none"};
`;

const DateRangePills = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
`;

const DatePill = styled.button`
  padding: 4px 10px;
  font-size: 0.72rem;
  font-weight: 700;
  font-family: ${T.font};
  border-radius: 15px;
  border: 1px solid ${p => p.$active ? T.primary : T.grayBorder};
  background: ${p => p.$active ? T.primaryLt : "#fff"};
  color: ${p => p.$active ? T.primaryDk : T.textMuted};
  cursor: pointer;
  transition: all 0.12s;
  &:hover { border-color: ${T.primary}; }
`;

/* ── Timeline ── */
const TimelineWrap = styled.div`
  position: relative;
  margin-top: 10px;
  padding-left: 24px;

  &::before {
    content: "";
    position: absolute;
    top: 12px;
    bottom: 12px;
    left: 8px;
    width: 2.5px;
    background: #cbd5e1;
    border-radius: 2px;
  }
`;

const VisitNode = styled.div`
  position: relative;
  margin-bottom: 20px;
  animation: ${fadeIn} 0.25s ease both;
`;

const TimelineDot = styled.div`
  position: absolute;
  left: -24px;
  top: 14px;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  background: ${p => p.$isIp ? T.green : T.blue};
  border: 3px solid #fff;
  box-shadow: 0 0 0 2px ${p => p.$isIp ? "#86efac" : "#93c5fd"};
  z-index: 2;
`;

const VisitCard = styled.div`
  background: ${T.white};
  border: 1.5px solid ${p => p.$isIp ? "#86efac" : T.grayBorder};
  border-radius: 10px;
  box-shadow: ${T.shadowSm};
  overflow: hidden;
  transition: all 0.14s ease;

  &:hover {
    border-color: ${p => p.$isIp ? T.green : T.primary};
    box-shadow: 0 4px 16px rgba(0,0,0,0.08);
  }
`;

const VisitHeader = styled.div`
  padding: 12px 16px;
  background: ${p => p.$isIp ? "#f0fdf4" : "#f8fafc"};
  border-bottom: 1px solid ${p => p.$isIp ? "#dcfce7" : T.grayBorder};
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  cursor: pointer;
  user-select: none;
`;

const VisitTitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`;

const VisitDateBadge = styled.div`
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid ${T.grayBorder};
  border-radius: 6px;
  padding: 4px 10px;
  text-align: center;
  min-width: 80px;

  strong {
    font-size: 0.88rem;
    font-weight: 800;
    color: ${T.textMain};
    line-height: 1.1;
  }
  span {
    font-size: 0.65rem;
    font-weight: 700;
    color: ${T.primaryDk};
  }
`;

const VisitTypeBadge = styled.span`
  font-size: 0.72rem;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 20px;
  background: ${p => p.$isIp ? T.greenLt : T.blueLt};
  color: ${p => p.$isIp ? T.greenDk : T.blueDk};
  border: 1px solid ${p => p.$isIp ? "#86efac" : "#bfdbfe"};
`;

const VisitMetaSummary = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
`;

const VisitCost = styled.div`
  font-size: 0.95rem;
  font-weight: 800;
  color: ${T.primaryDk};
  background: #fff;
  border: 1px solid ${T.grayBorder};
  padding: 4px 10px;
  border-radius: 6px;
`;

const ExpandChevron = styled.span`
  font-size: 0.8rem;
  color: ${T.textMuted};
  transition: transform 0.2s;
  transform: ${p => p.$expanded ? "rotate(180deg)" : "rotate(0deg)"};
`;

const VisitBody = styled.div`
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: #fff;
`;

const VisitSection = styled.div`
  background: #f8fafc;
  border: 1px solid ${T.grayBorder};
  border-radius: 8px;
  padding: 12px 14px;
`;

const SectionHeader = styled.div`
  font-size: 0.76rem;
  font-weight: 800;
  color: ${p => p.$color || T.primaryDk};
  text-transform: uppercase;
  letter-spacing: 0.04em;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
`;

const ItemGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 8px;
  margin-top: 8px;
`;

const ItemCard = styled.div`
  background: #fff;
  border: 1px solid ${p => p.$border || T.grayBorder};
  border-radius: 6px;
  padding: 8px 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.03);

  .main-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    strong {
      color: ${T.textMain};
      font-size: 0.82rem;
    }
    span {
      font-size: 0.7rem;
      color: ${T.textMuted};
    }
  }

  .price-info {
    text-align: right;
    strong {
      color: ${T.primaryDk};
      font-size: 0.85rem;
    }
  }
`;

const DetailsTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
  background: #fff;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid ${T.grayBorder};
`;

const DTh = styled.th`
  background: #f1f5f9;
  padding: 8px 10px;
  font-size: 0.68rem;
  font-weight: 800;
  color: ${T.textMid};
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 1px solid ${T.grayBorder};
  text-align: ${p => p.$align || "left"};
  white-space: nowrap;
`;

const DTd = styled.td`
  padding: 8px 10px;
  color: ${T.textMain};
  border-bottom: 1px solid #f1f5f9;
  text-align: ${p => p.$align || "left"};
  vertical-align: middle;
`;

const EmptyNotice = styled.div`
  text-align: center;
  padding: 35px 20px;
  color: ${T.textMuted};
  font-size: 0.88rem;
  background: #fff;
  border: 1px solid ${T.grayBorder};
  border-radius: 8px;
`;

/* ─────────────────────────────────────────────────────────────
   MAIN PATIENT ENQUIRY COMPONENT
   ───────────────────────────────────────────────────────────── */
const Enquiry = () => {
  const [searchParam,    setSearchParam]    = useState("");
  const [searchMode,     setSearchMode]     = useState("ALL"); // ALL, UHID, IP, MOBILE
  const [loading,        setLoading]        = useState(false);
  const [inquiryData,    setInquiryData]    = useState(null);
  const [matchedPatients, setMatchedPatients] = useState(null);

  // Daily Summary States (Initial Dashboard)
  const [summaryData,    setSummaryData]    = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [fromDate,       setFromDate]       = useState(getTodayIsoDate());
  const [toDate,         setToDate]         = useState(getTodayIsoDate());
  const [dailyTab,       setDailyTab]       = useState("REGISTERED"); // REGISTERED, ADMISSIONS, DISCHARGES
  const [dailyFilter,    setDailyFilter]    = useState("");

  // Single Patient Detail View States
  const [viewMode,       setViewMode]       = useState("TIMELINE"); // TIMELINE vs CATEGORIZED
  const [dateRange,      setDateRange]      = useState("ALL"); // ALL, 30DAYS, 6MONTHS, 1YEAR
  const [expandedVisits, setExpandedVisits] = useState({});
  const [activeTab,      setActiveTab]      = useState("admission");
  const [filterText,     setFilterText]     = useState("");

  const [showSug, setShowSug] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const searchInputRef = useRef(null);
  const sugDropRef = useRef(null);
  const sugItemRefs = useRef([]);
  const isKeyboardNav = useRef(false);
  const lastMousePos = useRef({ x: -1, y: -1 });

  const patientSuggestions = useMemo(() => {
    const q = (searchParam || "").trim().toLowerCase();
    if (!q) return [];
    const pool = [
      ...(summaryData?.recent_registered || []),
      ...(summaryData?.registered || []),
      ...(summaryData?.admissions || []),
      ...(summaryData?.discharges || [])
    ];
    const seen = new Set();
    const matches = [];
    for (const p of pool) {
      const uhid = (p.uhid || "").toLowerCase();
      const name = (p.name || p.patient_name || "").toLowerCase();
      const mob = (p.mobile || p.phone || "").toLowerCase();
      const ip = (p.ipNumber || p.ip_number || "").toLowerCase();
      const key = `${uhid}_${ip}_${mob}`;
      if (seen.has(key)) continue;

      if (uhid.includes(q) || name.includes(q) || mob.includes(q) || ip.includes(q)) {
        seen.add(key);
        matches.push({
          uhid: p.uhid || "",
          name: p.name || p.patient_name || "Patient",
          mobile: p.mobile || p.phone || "",
          ipNumber: p.ipNumber || p.ip_number || "",
        });
        if (matches.length >= 10) break;
      }
    }
    return matches;
  }, [searchParam, summaryData]);

  useEffect(() => {
    sugItemRefs.current = [];
    if (showSug && patientSuggestions.length > 0) {
      setHighlightedIndex(0);
    } else {
      setHighlightedIndex(-1);
    }
  }, [patientSuggestions, showSug]);

  useEffect(() => {
    if (showSug && highlightedIndex >= 0 && sugDropRef.current && sugItemRefs.current[highlightedIndex]) {
      const container = sugDropRef.current;
      const el = sugItemRefs.current[highlightedIndex];
      try {
        el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "auto" });
      } catch (e) {}
      const elTop = el.offsetTop;
      const elBottom = elTop + el.offsetHeight;
      const cTop = container.scrollTop;
      const cBottom = cTop + container.clientHeight;
      if (elTop < cTop) {
        container.scrollTop = elTop;
      } else if (elBottom > cBottom) {
        container.scrollTop = elBottom - container.clientHeight;
      }
    }
  }, [highlightedIndex, showSug]);

  useEffect(() => {
    const onMouseDown = e => {
      const inInput = searchInputRef.current?.contains(e.target);
      const inDrop = sugDropRef.current?.contains(e.target);
      if (!inInput && !inDrop) setShowSug(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  const handleSearchKeyDown = (e) => {
    if (!showSug && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      if (patientSuggestions.length > 0) {
        e.preventDefault();
        setShowSug(true);
        setHighlightedIndex(0);
        return;
      }
    }
    if (showSug && patientSuggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        isKeyboardNav.current = true;
        setHighlightedIndex(p => (p < 0 ? 0 : Math.min(patientSuggestions.length - 1, p + 1)));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        isKeyboardNav.current = true;
        setHighlightedIndex(p => (p <= 0 ? 0 : p - 1));
      } else if (e.key === "Enter") {
        if (highlightedIndex >= 0 && highlightedIndex < patientSuggestions.length) {
          e.preventDefault();
          const chosen = patientSuggestions[highlightedIndex];
          const queryVal = chosen.uhid || chosen.ipNumber || chosen.mobile;
          setShowSug(false);
          handleSelectPatient(queryVal);
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        setShowSug(false);
      }
    }
  };

  const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

  /* ── 1. Fetch Today's / Date Range Summary ── */
  const fetchDailySummary = useCallback(async (fDate, tDate) => {
    setSummaryLoading(true);
    try {
      const fromD = fDate || fromDate;
      const toD   = tDate || toDate;
      const response = await apiRequest(`${HmsBaseUrl}patient-inquiry/?from_date=${fromD}&to_date=${toD}`, "GET");
      const res = response?.data || response;
      if (res && res.success && res.is_summary) {
        setSummaryData(res);
      } else {
        setSummaryData(null);
      }
    } catch (err) {
      console.error("Failed to fetch daily enquiry summary:", err);
      toast.error("Failed to load registration & admission summary");
    } finally {
      setSummaryLoading(false);
    }
  }, [HmsBaseUrl, fromDate, toDate]);

  useEffect(() => {
    fetchDailySummary(fromDate, toDate);
  }, [fetchDailySummary, fromDate, toDate]);

  /* ── 2. Search Specific Patient ── */
  const handleSearch = useCallback(async (customQuery, forceExact = false) => {
    const q = (customQuery !== undefined ? customQuery : searchParam).trim();
    if (!q) {
      toast.warning("Please enter a UHID, IP Number, or Mobile number");
      return;
    }

    setLoading(true);
    try {
      let queryParams = new URLSearchParams();

      if (forceExact) {
        if (searchMode === "IP" && !q.includes("/")) {
          queryParams.set("ip_number", q);
        } else {
          queryParams.set("search", q);
        }
        queryParams.set("exact", "1");
      } else if (searchMode === "UHID") {
        queryParams.set("uhid", q);
      } else if (searchMode === "IP") {
        queryParams.set("ip_number", q);
      } else if (searchMode === "MOBILE") {
        queryParams.set("mobile", q);
      } else {
        queryParams.set("search", q);
      }

      const response = await apiRequest(`${HmsBaseUrl}patient-inquiry/?${queryParams.toString()}`, "GET");
      const res = response?.data || response;

      if (res && res.success && res.is_match_list) {
        setMatchedPatients(res.patients || []);
        setInquiryData(null);
        setSearchParam(q);
        toast.info(`Found ${res.count || (res.patients || []).length} patient(s) for "${q}". Click View Enquiry to load details.`);
      } else if (res && res.success && res.patient) {
        setInquiryData(res);
        setSearchParam(q);
        setExpandedVisits({});
        toast.success(`Loaded clinical history for ${res.patient.name || res.patient.uhid}`);
      } else {
        const errorMsg = res?.message || response?.error || "No records found for this patient";
        toast.error(errorMsg);
        setInquiryData(null);
        setMatchedPatients(null);
      }
    } catch (err) {
      console.error("Patient inquiry error:", err);
      toast.error(err?.response?.data?.message || err?.message || "Failed to fetch patient history");
      setInquiryData(null);
      setMatchedPatients(null);
    } finally {
      setLoading(false);
    }
  }, [HmsBaseUrl, searchParam, searchMode]);

  const handleClear = () => {
    setSearchParam("");
    setInquiryData(null);
    setMatchedPatients(null);
    setFilterText("");
    fetchDailySummary(fromDate, toDate);
  };

  const handleSelectPatient = (patientIdentifier) => {
    if (!patientIdentifier) return;
    setSearchParam(patientIdentifier);
    handleSearch(patientIdentifier, true);
  };

  const patient    = inquiryData?.patient || {};
  const stats      = inquiryData?.summary_stats || {};
  const admissions = useMemo(() => inquiryData?.admissions || [], [inquiryData]);
  const regVisits  = useMemo(() => inquiryData?.registration_visits || [], [inquiryData]);
  const investBills= useMemo(() => inquiryData?.investigation_bills || [], [inquiryData]);
  const pharmBills = useMemo(() => inquiryData?.pharmacy_bills || [], [inquiryData]);

  const isAdmitted = inquiryData?.is_currently_admitted === true;
  const isIpPatient= inquiryData?.patient_type === "IP";

  /* ── Chronological History Aggregator for Single Patient ── */
  const chronologicalVisits = useMemo(() => {
    if (!inquiryData) return [];

    const dateMap = {};

    const getOrCreate = (dateStr) => {
      const cleanDate = extractDateOnly(dateStr);
      if (!dateMap[cleanDate]) {
        dateMap[cleanDate] = {
          dateStr: cleanDate,
          formattedDate: formatDateStr(cleanDate),
          relativeTime: getRelativeTime(cleanDate),
          admissions: [],
          regVisits: [],
          investigations: [],
          testsList: [],
          pharmacy: [],
          medicinesList: [],
          doctors: new Set(),
          isIp: false,
          totalSpend: 0,
        };
      }
      return dateMap[cleanDate];
    };

    // 1. Map Admissions
    admissions.forEach(adm => {
      const entry = getOrCreate(adm.admissionDateTime);
      entry.admissions.push(adm);
      entry.isIp = true;
      if (adm.admittingDoctorName) entry.doctors.add(adm.admittingDoctorName);
      if (adm.consultingDoctorName) entry.doctors.add(adm.consultingDoctorName);
      (adm.advance_payments || []).forEach(adv => {
        entry.totalSpend += Number(adv.amount || adv.advance_amount || 0);
      });
    });

    // 2. Map OP Registration Visits
    regVisits.forEach(rv => {
      const entry = getOrCreate(rv.billed_date);
      entry.regVisits.push(rv);
      if (rv.doctor_name) entry.doctors.add(rv.doctor_name);
      entry.totalSpend += Number(rv.total_fees || 0);
    });

    // 3. Map Investigation Bills & Flatten Tests
    investBills.forEach(inv => {
      const entry = getOrCreate(inv.investBillDate);
      entry.investigations.push(inv);
      if (inv.patientType === "IP") entry.isIp = true;
      if (inv.doctor_name) entry.doctors.add(inv.doctor_name);
      entry.totalSpend += Number(inv.net_amount || 0);

      (inv.tests || []).forEach(t => {
        entry.testsList.push({
          ...t,
          billNo: inv.investBillNo,
          doctor: inv.doctor_name,
        });
      });
    });

    // 4. Map Pharmacy Bills & Flatten Medicines
    pharmBills.forEach(pb => {
      const entry = getOrCreate(pb.bill_date);
      entry.pharmacy.push(pb);
      if (pb.patientType === "IP") entry.isIp = true;
      if (pb.doctor_name) entry.doctors.add(pb.doctor_name);
      entry.totalSpend += Number(pb.net_amount || 0);

      (pb.medicines || []).forEach(m => {
        entry.medicinesList.push({
          ...m,
          billNo: pb.bill_no || pb.estimate_no || `BILL-${pb.Bill_id}`,
          doctor: pb.doctor_name,
        });
      });
    });

    // Convert to sorted array (Newest first)
    const sorted = Object.values(dateMap).sort((a, b) => {
      return new Date(b.dateStr) - new Date(a.dateStr);
    });

    // Filter by Date Range if selected
    const now = new Date();
    return sorted.filter(v => {
      if (dateRange === "ALL") return true;
      const vDate = new Date(v.dateStr);
      if (isNaN(vDate.getTime())) return false;
      const diffDays = (now - vDate) / (1000 * 60 * 60 * 24);
      if (dateRange === "30DAYS") return diffDays <= 30;
      if (dateRange === "6MONTHS") return diffDays <= 180;
      if (dateRange === "1YEAR") return diffDays <= 365;
      return true;
    });
  }, [inquiryData, admissions, regVisits, investBills, pharmBills, dateRange]);

  const toggleVisitExpand = (dateStr) => {
    setExpandedVisits(prev => ({
      ...prev,
      [dateStr]: prev[dateStr] === false ? true : false,
    }));
  };

  const expandAll = () => {
    const all = {};
    chronologicalVisits.forEach(v => { all[v.dateStr] = true; });
    setExpandedVisits(all);
  };

  const collapseAll = () => {
    const all = {};
    chronologicalVisits.forEach(v => { all[v.dateStr] = false; });
    setExpandedVisits(all);
  };

  /* ── Filtered Daily Activity Lists ── */
  const filteredDailyRegistered = useMemo(() => {
    const list = summaryData?.today_registered || [];
    const q = dailyFilter.toLowerCase().trim();
    if (!q) return list;
    return list.filter(p =>
      String(p.uhid || "").toLowerCase().includes(q) ||
      String(p.name || "").toLowerCase().includes(q) ||
      String(p.mobilePhone || "").toLowerCase().includes(q) ||
      String(p.doctorName || "").toLowerCase().includes(q) ||
      String(p.city || "").toLowerCase().includes(q)
    );
  }, [summaryData, dailyFilter]);

  const filteredDailyAdmissions = useMemo(() => {
    const list = summaryData?.today_admissions || [];
    const q = dailyFilter.toLowerCase().trim();
    if (!q) return list;
    return list.filter(a =>
      String(a.ipNumber || "").toLowerCase().includes(q) ||
      String(a.uhid || "").toLowerCase().includes(q) ||
      String(a.name || "").toLowerCase().includes(q) ||
      String(a.admittingDoctorName || "").toLowerCase().includes(q) ||
      String(a.roomNo || "").toLowerCase().includes(q) ||
      String(a.insuranceCompany || "").toLowerCase().includes(q)
    );
  }, [summaryData, dailyFilter]);

  const filteredDailyDischarges = useMemo(() => {
    const list = summaryData?.today_discharges || [];
    const q = dailyFilter.toLowerCase().trim();
    if (!q) return list;
    return list.filter(d =>
      String(d.ipNumber || "").toLowerCase().includes(q) ||
      String(d.uhid || "").toLowerCase().includes(q) ||
      String(d.name || "").toLowerCase().includes(q) ||
      String(d.bill_no || "").toLowerCase().includes(q) ||
      String(d.discharged_by || "").toLowerCase().includes(q)
    );
  }, [summaryData, dailyFilter]);

  /* ── Filtered Bills within Single Patient tabs ── */
  const filteredInvestBills = useMemo(() => {
    const q = filterText.toLowerCase().trim();
    if (!q) return investBills;
    return investBills.filter(b =>
      String(b.investBillNo || "").toLowerCase().includes(q) ||
      String(b.doctor_name || "").toLowerCase().includes(q) ||
      (b.tests || []).some(t => String(t.test_name || "").toLowerCase().includes(q) || String(t.department || "").toLowerCase().includes(q))
    );
  }, [investBills, filterText]);

  const filteredPharmBills = useMemo(() => {
    const q = filterText.toLowerCase().trim();
    if (!q) return pharmBills;
    return pharmBills.filter(b =>
      String(b.bill_no || b.estimate_no || b.Bill_id || "").toLowerCase().includes(q) ||
      String(b.doctor_name || "").toLowerCase().includes(q) ||
      (b.medicines || []).some(m => String(m.item_name || "").toLowerCase().includes(q) || String(m.batch_number || "").toLowerCase().includes(q))
    );
  }, [pharmBills, filterText]);

  const todayCounts = summaryData?.counts || { registered: 0, admissions: 0, discharges: 0, total_activity: 0 };
  const isTodayRange = fromDate === getTodayIsoDate() && toDate === getTodayIsoDate();
  const dateRangeLabel = fromDate === toDate
    ? (isTodayRange ? "Today" : formatDateStr(fromDate))
    : `${formatDateStr(fromDate)} to ${formatDateStr(toDate)}`;

  return (
    <PageWrapper>
      <InquiryContainer>

        {/* ── Top Header ── */}
        <HeaderBar>
          <HeaderTitle>
            <h1>🔍 Unified Patient Enquiry &amp; Clinical History</h1>
            <p>
              {inquiryData
                ? `Clinical timeline & services for ${patient.name || patient.uhid}`
                : `Activity Overview: Registered, Admitted, and Discharged Patients (${dateRangeLabel})`}
            </p>
          </HeaderTitle>

          <HeaderActions style={{ position: "relative", zIndex: 1 }}>
            {inquiryData && matchedPatients && matchedPatients.length > 0 && (
              <BackToSummaryBtn onClick={() => setInquiryData(null)}>
                ← Back to Results ({matchedPatients.length})
              </BackToSummaryBtn>
            )}
            {(inquiryData || matchedPatients) && (
              <BackToSummaryBtn onClick={handleClear}>
                ← Back to Summary
              </BackToSummaryBtn>
            )}
          </HeaderActions>
        </HeaderBar>

        {/* ── Search Toolbar (Always accessible at top) ── */}
        <SearchCard>
          <SearchTypeToggle>
            <TypePill $active={searchMode === "ALL"} onClick={() => setSearchMode("ALL")}>
              🌐 Auto Detect
            </TypePill>
            <TypePill $active={searchMode === "UHID"} onClick={() => setSearchMode("UHID")}>
              🪪 UHID
            </TypePill>
            <TypePill $active={searchMode === "IP"} onClick={() => setSearchMode("IP")}>
              🏥 IP Number
            </TypePill>
            <TypePill $active={searchMode === "MOBILE"} onClick={() => setSearchMode("MOBILE")}>
              📱 Mobile
            </TypePill>
          </SearchTypeToggle>

          <SearchForm onSubmit={(e) => { e.preventDefault(); handleSearch(); }}>
            <FieldCol $flex="2 1 280px" style={{ position: "relative" }}>
              <FieldLabel>Search Parameter (UHID / IP Number / Mobile)</FieldLabel>
              <SearchInput
                ref={searchInputRef}
                type="text"
                style={{ paddingRight: searchParam ? 36 : 12 }}
                placeholder={
                  searchMode === "UHID"   ? "e.g. S026/00548" :
                  searchMode === "IP"     ? "e.g. S026/500017" :
                  searchMode === "MOBILE" ? "e.g. 9876543210" :
                  "Enter UHID (e.g. S026/00548) or IP Number (e.g. S026/500017) or Mobile..."
                }
                value={searchParam}
                onChange={(e) => {
                  setSearchParam(e.target.value);
                  setShowSug(true);
                }}
                onFocus={() => setShowSug(true)}
                onKeyDown={handleSearchKeyDown}
                autoComplete="off"
              />
              {searchParam && (
                <InlineClearBtn
                  type="button"
                  title="Clear search input"
                  aria-label="Clear search input"
                  onClick={() => {
                    setSearchParam("");
                    setShowSug(false);
                    searchInputRef.current?.focus();
                  }}
                >
                  ✕
                </InlineClearBtn>
              )}
              {showSug && patientSuggestions.length > 0 && (
                <div
                  ref={sugDropRef}
                  style={{
                    position: "absolute",
                    top: "calc(100% + 4px)",
                    left: 0,
                    right: 0,
                    background: "#ffffff",
                    border: "1.5px solid #0d9488",
                    borderRadius: "6px",
                    boxShadow: "0 10px 25px -5px rgba(0,0,0,0.25)",
                    zIndex: 99999,
                    maxHeight: "240px",
                    overflowY: "auto",
                  }}
                >
                  <div style={{ padding: "5px 10px", background: "#f8fafc", fontSize: "0.68rem", fontWeight: 700, color: "#64748b", borderBottom: "1px solid #e2e8f0" }}>
                    🔍 Matching Patients ({patientSuggestions.length}) · Use ↑ / ↓ to navigate, Enter to choose
                  </div>
                  {patientSuggestions.map((item, idx) => {
                    const isHigh = idx === highlightedIndex;
                    return (
                      <div
                        key={`${item.uhid}-${idx}`}
                        ref={el => { sugItemRefs.current[idx] = el; }}
                        onMouseDown={e => {
                          e.preventDefault();
                          setShowSug(false);
                          handleSelectPatient(item.uhid || item.ipNumber || item.mobile);
                        }}
                        onMouseMove={e => {
                          const dx = Math.abs(e.clientX - lastMousePos.current.x);
                          const dy = Math.abs(e.clientY - lastMousePos.current.y);
                          if (dx > 3 || dy > 3) {
                            lastMousePos.current = { x: e.clientX, y: e.clientY };
                            isKeyboardNav.current = false;
                            setHighlightedIndex(idx);
                          }
                        }}
                        style={{
                          padding: "8px 12px",
                          fontSize: "0.76rem",
                          cursor: "pointer",
                          background: isHigh ? "#0d9488" : "transparent",
                          color: isHigh ? "#ffffff" : "#0f172a",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          borderBottom: "1px solid #f1f5f9",
                          transition: "background .05s ease",
                        }}
                      >
                        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                          <span style={{ fontWeight: 700, color: isHigh ? "#ffffff" : "#0f172a" }}>
                            {item.name}
                          </span>
                          <span style={{ fontSize: "0.68rem", color: isHigh ? "#ccfbf1" : "#64748b" }}>
                            UHID: <strong>{item.uhid || "-"}</strong> {item.ipNumber ? `· IP: ${item.ipNumber}` : ""} {item.mobile ? `· 📱 ${item.mobile}` : ""}
                          </span>
                        </div>
                        {isHigh && (
                          <span style={{ fontSize: "0.62rem", color: "#ccfbf1", fontWeight: 700, textTransform: "uppercase" }}>
                            ↵ Enter
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </FieldCol>

            <SearchButton type="submit" disabled={loading || !searchParam.trim()}>
              {loading ? (
                <>
                  <SpinIcon>🔄</SpinIcon> Searching…
                </>
              ) : (
                <>
                  <span>🔍</span> Search Patient
                </>
              )}
            </SearchButton>

            {(inquiryData || matchedPatients) && (
              <ClearButton type="button" onClick={handleClear}>
                ✕ Clear &amp; Return
              </ClearButton>
            )}
          </SearchForm>
        </SearchCard>

        {/* ═════════════════════════════════════════════════════════════
            MATCHING PATIENTS LIST (Mobile / Multi-Match Selection)
            ═════════════════════════════════════════════════════════════ */}
        {!inquiryData && matchedPatients && (
          <TableContainer style={{ marginBottom: "18px" }}>
            <TableHeaderSummary $bg="#f0fdfa" $color={T.primaryDk}>
              <h3>
                <span>👥</span>
                <span>Matching Patients ({matchedPatients.length})</span>
                <InfoTag style={{ background: "#fff", borderColor: "#99f6e4", color: T.primaryDk }}>
                  Click View Enquiry to load full details
                </InfoTag>
              </h3>
              <ActionEnquiryBtn onClick={() => setMatchedPatients(null)}>
                ← Back to Summary
              </ActionEnquiryBtn>
            </TableHeaderSummary>
            {matchedPatients.length === 0 ? (
              <EmptyNotice>No patients found matching your search.</EmptyNotice>
            ) : (
              <TableScrollWrap tabIndex={0} role="region" aria-label="Matching patients list">
                <ModernTable>
                  <thead>
                    <tr>
                      <MTh>#</MTh>
                      <MTh>UHID</MTh>
                      <MTh>Patient Name</MTh>
                      <MTh>Age / Gender</MTh>
                      <MTh>Mobile</MTh>
                      <MTh>Latest IP / Status</MTh>
                      <MTh>City / Area</MTh>
                      <MTh>Registered Date</MTh>
                      <MTh $align="center">Action</MTh>
                    </tr>
                  </thead>
                  <tbody>
                    {matchedPatients.map((pt, idx) => (
                      <MTr key={pt.uhid || idx}>
                        <MTd style={{ color: T.textMuted, fontWeight: 700 }}>{idx + 1}</MTd>
                        <MTd>
                          <strong style={{ color: T.primaryDk, cursor: "pointer" }} onClick={() => handleSelectPatient(pt.uhid)}>
                            {pt.uhid}
                          </strong>
                        </MTd>
                        <MTd>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <MiniAvatar $isIp={pt.isAdmitted}>
                              {(pt.name || "P").charAt(0).toUpperCase()}
                            </MiniAvatar>
                            <strong>{pt.name}</strong>
                          </div>
                        </MTd>
                        <MTd>{pt.age ? `${pt.age} ${pt.age_type || "Y"}` : "—"} / {pt.gender || "—"}</MTd>
                        <MTd>{pt.mobilePhone || "—"}</MTd>
                        <MTd>
                          {pt.latestIpNumber ? (
                            <InfoTag style={{ background: pt.isAdmitted ? T.greenLt : "#f1f5f9", color: pt.isAdmitted ? T.greenDk : T.textMid }}>
                              {pt.latestIpNumber} {pt.isAdmitted ? "• Admitted" : ""}
                            </InfoTag>
                          ) : (
                            <span style={{ color: T.textMuted }}>OP Only</span>
                          )}
                        </MTd>
                        <MTd>{[pt.area, pt.city].filter(Boolean).join(", ") || "—"}</MTd>
                        <MTd>{formatDateStr(pt.registeredDate) || "—"}</MTd>
                        <MTd $align="center">
                          <ActionEnquiryBtn onClick={() => handleSelectPatient(pt.uhid)}>
                            🔍 View Enquiry
                          </ActionEnquiryBtn>
                        </MTd>
                      </MTr>
                    ))}
                  </tbody>
                </ModernTable>
              </TableScrollWrap>
            )}
          </TableContainer>
        )}

        {/* ═════════════════════════════════════════════════════════════
            INITIAL VIEW: REGISTERED, ADMISSION & DISCHARGE OVERVIEW
            ═════════════════════════════════════════════════════════════ */}
        {!inquiryData && !matchedPatients && (
          <SummaryHeroCard>
            {/* 3 Metric Summary Cards */}
            <DailyCardsGrid>
              {/* 1. Registered Patients */}
              <DailyMetricCard
                $bg="#f0fdfa"
                $border="#99f6e4"
                $activeBorder={T.primary}
                $active={dailyTab === "REGISTERED"}
                onClick={() => setDailyTab("REGISTERED")}
              >
                <MetricCardHeader>
                  <MetricTitle $color={T.primaryDk}>
                    <span>📋</span>
                    <span>Registered Patients</span>
                  </MetricTitle>
                  <MetricBadge $bg={T.primaryMd} $color={T.primaryDk}>
                    New Patients
                  </MetricBadge>
                </MetricCardHeader>
                <MetricValue $color={T.primaryDk}>
                  {summaryLoading ? <SpinIcon>🔄</SpinIcon> : todayCounts.registered}
                </MetricValue>
                <MetricFooter>
                  <span>OP &amp; Direct Registrations</span>
                  <span style={{ fontWeight: 800, color: T.primaryDk }}>Click to View List →</span>
                </MetricFooter>
              </DailyMetricCard>

              {/* 2. Admissions */}
              <DailyMetricCard
                $bg="#f0fdf4"
                $border="#bbf7d0"
                $activeBorder={T.green}
                $active={dailyTab === "ADMISSIONS"}
                onClick={() => setDailyTab("ADMISSIONS")}
              >
                <MetricCardHeader>
                  <MetricTitle $color={T.greenDk}>
                    <span>🏥</span>
                    <span>Admissions</span>
                  </MetricTitle>
                  <MetricBadge $bg={T.greenLt} $color={T.greenDk}>
                    In-Patients
                  </MetricBadge>
                </MetricCardHeader>
                <MetricValue $color={T.greenDk}>
                  {summaryLoading ? <SpinIcon>🔄</SpinIcon> : todayCounts.admissions}
                </MetricValue>
                <MetricFooter>
                  <span>Admitted into Wards/Rooms</span>
                  <span style={{ fontWeight: 800, color: T.greenDk }}>Click to View List →</span>
                </MetricFooter>
              </DailyMetricCard>

              {/* 3. Discharges */}
              <DailyMetricCard
                $bg="#eff6ff"
                $border="#bfdbfe"
                $activeBorder={T.blue}
                $active={dailyTab === "DISCHARGES"}
                onClick={() => setDailyTab("DISCHARGES")}
              >
                <MetricCardHeader>
                  <MetricTitle $color={T.blueDk}>
                    <span>🚪</span>
                    <span>Discharges</span>
                  </MetricTitle>
                  <MetricBadge $bg={T.blueLt} $color={T.blueDk}>
                    Discharges
                  </MetricBadge>
                </MetricCardHeader>
                <MetricValue $color={T.blueDk}>
                  {summaryLoading ? <SpinIcon>🔄</SpinIcon> : todayCounts.discharges}
                </MetricValue>
                <MetricFooter>
                  <span>Discharged &amp; Billed</span>
                  <span style={{ fontWeight: 800, color: T.blueDk }}>Click to View List →</span>
                </MetricFooter>
              </DailyMetricCard>
            </DailyCardsGrid>

            {/* Controls: Tab Switcher + From-To Date Pickers + Today Quick Button + Instant Filter */}
            <DailyControlBar>
              <TabSwitcher>
                <TabBtn
                  $active={dailyTab === "REGISTERED"}
                  $color={T.primary}
                  onClick={() => setDailyTab("REGISTERED")}
                >
                  📋 Registered ({todayCounts.registered})
                </TabBtn>
                <TabBtn
                  $active={dailyTab === "ADMISSIONS"}
                  $color={T.green}
                  onClick={() => setDailyTab("ADMISSIONS")}
                >
                  🏥 Admissions ({todayCounts.admissions})
                </TabBtn>
                <TabBtn
                  $active={dailyTab === "DISCHARGES"}
                  $color={T.blue}
                  onClick={() => setDailyTab("DISCHARGES")}
                >
                  🚪 Discharges ({todayCounts.discharges})
                </TabBtn>
              </TabSwitcher>

              {/* From-To Date Selector & Search Box */}
              <DateSelectorWrap>
                <span style={{ fontSize: "0.74rem", fontWeight: 800, color: T.textMid, textTransform: "uppercase" }}>
                  From:
                </span>
                <DateInput
                  type="date"
                  value={fromDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFromDate(val);
                    if (val > toDate) setToDate(val);
                  }}
                />

                <span style={{ fontSize: "0.74rem", fontWeight: 800, color: T.textMid, textTransform: "uppercase" }}>
                  To:
                </span>
                <DateInput
                  type="date"
                  value={toDate}
                  min={fromDate}
                  onChange={(e) => {
                    setToDate(e.target.value);
                  }}
                />

                <QuickDateBtn
                  $active={isTodayRange}
                  onClick={() => {
                    const todayStr = getTodayIsoDate();
                    setFromDate(todayStr);
                    setToDate(todayStr);
                    fetchDailySummary(todayStr, todayStr);
                  }}
                >
                  Today
                </QuickDateBtn>

                <SearchInput
                  style={{ height: 34, width: 220 }}
                  type="text"
                  placeholder="Filter table list..."
                  value={dailyFilter}
                  onChange={(e) => setDailyFilter(e.target.value)}
                />

                <QuickDateBtn onClick={() => fetchDailySummary(fromDate, toDate)} title="Refresh Data">
                  🔄
                </QuickDateBtn>
              </DateSelectorWrap>
            </DailyControlBar>

            {/* TAB 1: REGISTERED PATIENTS */}
            {dailyTab === "REGISTERED" && (
              <TableContainer>
                <TableHeaderSummary $bg="#f0fdfa" $color={T.primaryDk}>
                  <h3>
                    <span>📋</span>
                    <span>Registered Patients ({filteredDailyRegistered.length})</span>
                  </h3>
                  <span style={{ fontSize: "0.75rem", color: T.textMuted }}>
                    Click "View Patient Enquiry" on any row to open complete clinical history
                  </span>
                </TableHeaderSummary>

                {filteredDailyRegistered.length === 0 ? (
                  <EmptyNotice>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: "0.95rem" }}>
                      No patients registered in selected date range.
                    </p>
                    {summaryData?.recent_registered?.length > 0 && (
                      <div style={{ marginTop: 18, textAlign: "left" }}>
                        <div style={{ fontSize: "0.78rem", fontWeight: 800, color: T.textMid, textTransform: "uppercase", marginBottom: 8 }}>
                          🕒 Recent Registered Patients (Quick Access):
                        </div>
                        <ModernTable>
                          <thead>
                            <tr>
                              <MTh>UHID</MTh>
                              <MTh>Patient Name</MTh>
                              <MTh>Reg Date</MTh>
                              <MTh>Doctor</MTh>
                              <MTh>Mobile</MTh>
                              <MTh $align="center">Action</MTh>
                            </tr>
                          </thead>
                          <tbody>
                            {summaryData.recent_registered.map((rp, rIdx) => (
                              <MTr key={rIdx}>
                                <MTd><strong>{rp.uhid}</strong></MTd>
                                <MTd><strong>{rp.name}</strong> ({rp.gender || "—"}, {rp.age}Y)</MTd>
                                <MTd>{formatDateStr(rp.registration_date)}</MTd>
                                <MTd>{rp.doctorName || "—"}</MTd>
                                <MTd>{rp.mobilePhone || "—"}</MTd>
                                <MTd $align="center">
                                  <ActionEnquiryBtn onClick={() => handleSelectPatient(rp.uhid)}>
                                    🔍 View Enquiry
                                  </ActionEnquiryBtn>
                                </MTd>
                              </MTr>
                            ))}
                          </tbody>
                        </ModernTable>
                      </div>
                    )}
                  </EmptyNotice>
                ) : (
                  <TableScrollWrap tabIndex={0} role="region" aria-label="Registered patients list">
                    <ModernTable>
                      <thead>
                        <tr>
                          <MTh>#</MTh>
                          <MTh>UHID</MTh>
                          <MTh>Patient Name</MTh>
                          <MTh>Age / Gender</MTh>
                          <MTh>Mobile</MTh>
                          <MTh>Consulting Doctor</MTh>
                          <MTh>Category / Insurance</MTh>
                          <MTh>City / Area</MTh>
                          <MTh>Reg Time</MTh>
                          <MTh $align="center">Action</MTh>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredDailyRegistered.map((pt, idx) => (
                          <MTr key={pt.uhid || idx}>
                            <MTd style={{ color: T.textMuted, fontWeight: 700 }}>{idx + 1}</MTd>
                            <MTd>
                              <strong style={{ color: T.primaryDk, cursor: "pointer" }} onClick={() => handleSelectPatient(pt.uhid)}>
                                {pt.uhid}
                              </strong>
                            </MTd>
                            <MTd>
                              <strong>{pt.name}</strong>
                            </MTd>
                            <MTd>
                              {pt.age ? `${pt.age} ${pt.age_type || 'Y'}` : "—"} / {pt.gender || "—"}
                            </MTd>
                            <MTd>{pt.mobilePhone || "—"}</MTd>
                            <MTd>{pt.doctorName || "—"}</MTd>
                            <MTd>
                              <InfoTag style={{ background: pt.customerType === "Insurance" ? T.purpleLt : "#f1f5f9", color: pt.customerType === "Insurance" ? T.purpleDk : T.textMid }}>
                                {pt.customerType || "General"}
                              </InfoTag>
                            </MTd>
                            <MTd>{[pt.area, pt.city].filter(Boolean).join(", ") || "—"}</MTd>
                            <MTd>
                              {formatTimeStr(pt.created_date) || "—"}
                            </MTd>
                            <MTd $align="center">
                              <ActionEnquiryBtn onClick={() => handleSelectPatient(pt.uhid)}>
                                🔍 View Enquiry
                              </ActionEnquiryBtn>
                            </MTd>
                          </MTr>
                        ))}
                      </tbody>
                    </ModernTable>
                  </TableScrollWrap>
                )}
              </TableContainer>
            )}

            {/* TAB 2: IP ADMISSIONS */}
            {dailyTab === "ADMISSIONS" && (
              <TableContainer>
                <TableHeaderSummary $bg="#f0fdf4" $color={T.greenDk}>
                  <h3>
                    <span>🏥</span>
                    <span>Admitted Patients ({filteredDailyAdmissions.length})</span>
                  </h3>
                  <span style={{ fontSize: "0.75rem", color: T.textMuted }}>
                    Click "View Patient Enquiry" to inspect complete admission &amp; clinical timeline
                  </span>
                </TableHeaderSummary>

                {filteredDailyAdmissions.length === 0 ? (
                  <EmptyNotice>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: "0.95rem" }}>
                      No patients admitted in selected date range.
                    </p>
                    {summaryData?.recent_admissions?.length > 0 && (
                      <div style={{ marginTop: 18, textAlign: "left" }}>
                        <div style={{ fontSize: "0.78rem", fontWeight: 800, color: T.textMid, textTransform: "uppercase", marginBottom: 8 }}>
                          🕒 Recent IP Admissions (Quick Access):
                        </div>
                        <ModernTable>
                          <thead>
                            <tr>
                              <MTh>IP Number</MTh>
                              <MTh>UHID</MTh>
                              <MTh>Patient Name</MTh>
                              <MTh>Admission Date</MTh>
                              <MTh>Doctor</MTh>
                              <MTh>Room / Bed</MTh>
                              <MTh>Status</MTh>
                              <MTh $align="center">Action</MTh>
                            </tr>
                          </thead>
                          <tbody>
                            {summaryData.recent_admissions.map((ra, rIdx) => (
                              <MTr key={rIdx}>
                                <MTd><strong style={{ color: T.greenDk }}>{ra.ipNumber}</strong></MTd>
                                <MTd>{ra.uhid}</MTd>
                                <MTd><strong>{ra.name}</strong></MTd>
                                <MTd>{formatDateStr(ra.admissionDateTime)}</MTd>
                                <MTd>{ra.admittingDoctorName || "—"}</MTd>
                                <MTd>Room {ra.roomNo} (Bed {ra.bedNo})</MTd>
                                <MTd>
                                  <StatusBadge $bg={ra.is_discharged ? T.blueLt : T.greenLt} $color={ra.is_discharged ? T.blueDk : T.greenDk}>
                                    {ra.is_discharged ? "Discharged" : "Admitted"}
                                  </StatusBadge>
                                </MTd>
                                <MTd $align="center">
                                  <ActionEnquiryBtn onClick={() => handleSelectPatient(ra.ipNumber || ra.uhid)}>
                                    🔍 View Enquiry
                                  </ActionEnquiryBtn>
                                </MTd>
                              </MTr>
                            ))}
                          </tbody>
                        </ModernTable>
                      </div>
                    )}
                  </EmptyNotice>
                ) : (
                  <TableScrollWrap tabIndex={0} role="region" aria-label="Admitted patients list">
                    <ModernTable>
                      <thead>
                        <tr>
                          <MTh>#</MTh>
                          <MTh>IP Number</MTh>
                          <MTh>UHID</MTh>
                          <MTh>Patient Name</MTh>
                          <MTh>Age / Gender</MTh>
                          <MTh>Room &amp; Bed</MTh>
                          <MTh>Admitting Doctor</MTh>
                          <MTh>Admission Time</MTh>
                          <MTh $align="right">Advance Paid</MTh>
                          <MTh>Status</MTh>
                          <MTh $align="center">Action</MTh>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredDailyAdmissions.map((adm, idx) => (
                          <MTr key={adm.ipNumber || idx}>
                            <MTd style={{ color: T.textMuted, fontWeight: 700 }}>{idx + 1}</MTd>
                            <MTd>
                              <strong style={{ color: T.greenDk, cursor: "pointer" }} onClick={() => handleSelectPatient(adm.ipNumber)}>
                                {adm.ipNumber}
                              </strong>
                            </MTd>
                            <MTd>{adm.uhid}</MTd>
                            <MTd>
                              <strong>{adm.name}</strong>
                            </MTd>
                            <MTd>
                              {adm.age ? `${adm.age} ${adm.age_type || 'Y'}` : "—"} / {adm.gender || "—"}
                            </MTd>
                            <MTd>
                              <strong>Room {adm.roomNo}</strong> (Bed {adm.bedNo})
                            </MTd>
                            <MTd>{adm.admittingDoctorName || adm.consultingDoctorName || "—"}</MTd>
                            <MTd>
                              {formatTimeStr(adm.admissionDateTime) || formatDateStr(adm.admissionDateTime)}
                            </MTd>
                            <MTd $align="right">
                              <strong style={{ color: T.greenDk }}>₹{Number(adm.advance_paid || 0).toLocaleString("en-IN")}</strong>
                            </MTd>
                            <MTd>
                              <StatusBadge $bg={adm.is_discharged ? T.blueLt : T.greenLt} $color={adm.is_discharged ? T.blueDk : T.greenDk}>
                                {adm.is_discharged ? "Discharged" : "Admitted"}
                              </StatusBadge>
                            </MTd>
                            <MTd $align="center">
                              <ActionEnquiryBtn onClick={() => handleSelectPatient(adm.ipNumber || adm.uhid)}>
                                🔍 View Enquiry
                              </ActionEnquiryBtn>
                            </MTd>
                          </MTr>
                        ))}
                      </tbody>
                    </ModernTable>
                  </TableScrollWrap>
                )}
              </TableContainer>
            )}

            {/* TAB 3: IP DISCHARGES */}
            {dailyTab === "DISCHARGES" && (
              <TableContainer>
                <TableHeaderSummary $bg="#eff6ff" $color={T.blueDk}>
                  <h3>
                    <span>🚪</span>
                    <span>Discharged Patients ({filteredDailyDischarges.length})</span>
                  </h3>
                  <span style={{ fontSize: "0.75rem", color: T.textMuted }}>
                    Click "View Patient Enquiry" to inspect discharge billing &amp; treatment details
                  </span>
                </TableHeaderSummary>

                {filteredDailyDischarges.length === 0 ? (
                  <EmptyNotice>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: "0.95rem" }}>
                      No patients discharged in selected date range.
                    </p>
                  </EmptyNotice>
                ) : (
                  <TableScrollWrap tabIndex={0} role="region" aria-label="Discharged patients list">
                    <ModernTable>
                      <thead>
                        <tr>
                          <MTh>#</MTh>
                          <MTh>IP Number</MTh>
                          <MTh>UHID</MTh>
                          <MTh>Patient Name</MTh>
                          <MTh>Age / Gender</MTh>
                          <MTh>Discharge Bill No</MTh>
                          <MTh $align="right">Gross Total</MTh>
                          <MTh $align="right">Net Amount</MTh>
                          <MTh>Status</MTh>
                          <MTh $align="center">Action</MTh>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredDailyDischarges.map((dis, idx) => (
                          <MTr key={dis.ipNumber || idx}>
                            <MTd style={{ color: T.textMuted, fontWeight: 700 }}>{idx + 1}</MTd>
                            <MTd>
                              <strong style={{ color: T.blueDk, cursor: "pointer" }} onClick={() => handleSelectPatient(dis.ipNumber || dis.uhid)}>
                                {dis.ipNumber}
                              </strong>
                            </MTd>
                            <MTd>{dis.uhid}</MTd>
                            <MTd>
                              <strong>{dis.name}</strong>
                            </MTd>
                            <MTd>
                              {dis.age ? `${dis.age} Y` : "—"} / {dis.gender || "—"}
                            </MTd>
                            <MTd>
                              <strong>{dis.bill_no || "—"}</strong>
                            </MTd>
                            <MTd $align="right">
                              ₹{Number(dis.total_amount || 0).toLocaleString("en-IN")}
                            </MTd>
                            <MTd $align="right">
                              <strong style={{ color: T.primaryDk }}>₹{Number(dis.net_amount || 0).toLocaleString("en-IN")}</strong>
                            </MTd>
                            <MTd>
                              <StatusBadge $bg={T.blueLt} $color={T.blueDk} $border="#bfdbfe">
                                {dis.status || "Discharged"}
                              </StatusBadge>
                            </MTd>
                            <MTd $align="center">
                              <ActionEnquiryBtn onClick={() => handleSelectPatient(dis.ipNumber || dis.uhid)}>
                                🔍 View Enquiry
                              </ActionEnquiryBtn>
                            </MTd>
                          </MTr>
                        ))}
                      </tbody>
                    </ModernTable>
                  </TableScrollWrap>
                )}
              </TableContainer>
            )}
          </SummaryHeroCard>
        )}

        {/* ═════════════════════════════════════════════════════════════
            INDIVIDUAL PATIENT PROFILE HERO & DETAILED CLINICAL HISTORY
            ═════════════════════════════════════════════════════════════ */}
        {inquiryData && (
          <PatientHero>
            <HeroTop>
              <PatientIdentity>
                <Avatar $isIp={isAdmitted}>
                  {(patient.name || patient.firstName || "P").charAt(0).toUpperCase()}
                </Avatar>

                <NameMeta>
                  <PatientFullName>
                    {patient.name || `${patient.firstName || ''} ${patient.lastName || ''}`}
                  </PatientFullName>

                  <SubBadgeRow>
                    <InfoTag><strong>UHID:</strong> {patient.uhid}</InfoTag>
                    {patient.age && (
                      <InfoTag><strong>Age/Gender:</strong> {patient.age} {patient.age_type || 'Y'} / {patient.gender || "—"}</InfoTag>
                    )}
                    {patient.bloodGroup && (
                      <InfoTag><strong>Blood:</strong> {patient.bloodGroup}</InfoTag>
                    )}
                    {patient.mobilePhone && (
                      <InfoTag><strong>📱:</strong> {patient.mobilePhone}</InfoTag>
                    )}
                    {patient.customerType && (
                      <InfoTag style={{ background: T.purpleLt, color: T.purpleDk, borderColor: "#d8b4fe" }}>
                        {patient.customerType} {patient.insuranceCompany !== "—" ? `· ${patient.insuranceCompany}` : ""}
                      </InfoTag>
                    )}
                  </SubBadgeRow>
                </NameMeta>
              </PatientIdentity>

              {/* Status Pill */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {isAdmitted ? (
                  <StatusBadge $bg={T.greenLt} $color={T.greenDk} $border="#86efac">
                    <PulseIndicator />
                    🟢 CURRENTLY ADMITTED (IP)
                    {inquiryData.active_admission?.room_details?.[0]?.roomNo && (
                      <span style={{ marginLeft: 4, background: "#fff", padding: "1px 6px", borderRadius: 10, fontSize: "0.68rem" }}>
                        Room {inquiryData.active_admission.room_details[0].roomNo} · Bed {inquiryData.active_admission.room_details[0].bedNo}
                      </span>
                    )}
                  </StatusBadge>
                ) : isIpPatient ? (
                  <StatusBadge $bg={T.blueLt} $color={T.blueDk} $border="#bfdbfe">
                    🔵 DISCHARGED (PAST IP PATIENT)
                  </StatusBadge>
                ) : (
                  <StatusBadge $bg="#f1f5f9" $color={T.textMid} $border={T.grayBorder}>
                    🩺 OUT-PATIENT (OP)
                  </StatusBadge>
                )}

                {matchedPatients && matchedPatients.length > 0 && (
                  <BackToSummaryBtn onClick={() => setInquiryData(null)} style={{ color: T.primaryDk, background: T.primaryLt, borderColor: "#99f6e4" }}>
                    ← Back to Results ({matchedPatients.length})
                  </BackToSummaryBtn>
                )}

                <BackToSummaryBtn onClick={handleClear} style={{ color: T.textMid, background: "#f1f5f9", borderColor: T.grayBorder }}>
                  ✕ Close Profile
                </BackToSummaryBtn>
              </div>
            </HeroTop>

            {/* KPI Lifetime Healthcare Summary */}
            <KPIStrip>
              <KPICard
                $bg="#f0fdf4"
                $border="#bbf7d0"
                $clickable
                onClick={() => { setViewMode("CATEGORIZED"); setActiveTab("admission"); }}
                title="Click to view Admission History"
              >
                <KPILabel>Total Admissions</KPILabel>
                <KPIValue $color={T.greenDk}>{stats.total_admissions || 0}</KPIValue>
                <KPISub>In-Patient Stays</KPISub>
              </KPICard>

              <KPICard
                $bg="#eff6ff"
                $border="#bfdbfe"
                $clickable
                onClick={() => { setViewMode("CATEGORIZED"); setActiveTab("op_visits"); }}
                title="Click to view OP Visits"
              >
                <KPILabel>OP Visits</KPILabel>
                <KPIValue $color={T.blueDk}>{stats.total_op_visits || 0}</KPIValue>
                <KPISub>Consultations</KPISub>
              </KPICard>

              <KPICard
                $bg="#fef3c7"
                $border="#fde047"
                $clickable
                onClick={() => { setViewMode("CATEGORIZED"); setActiveTab("investigations"); }}
                title="Click to view Investigation Bills"
              >
                <KPILabel>🧪 Investigation Bills</KPILabel>
                <KPIValue $color={T.amberDk}>{stats.total_invest_bills || 0}</KPIValue>
                <KPISub>₹{stats.total_invest_amount?.toLocaleString("en-IN") || 0}</KPISub>
              </KPICard>

              <KPICard
                $bg="#ede9fe"
                $border="#d8b4fe"
                $clickable
                onClick={() => { setViewMode("CATEGORIZED"); setActiveTab("pharmacy"); }}
                title="Click to view Pharmacy Bills"
              >
                <KPILabel>💊 Pharmacy Bills</KPILabel>
                <KPIValue $color={T.purpleDk}>{stats.total_pharmacy_bills || 0}</KPIValue>
                <KPISub>₹{stats.total_pharmacy_amount?.toLocaleString("en-IN") || 0}</KPISub>
              </KPICard>

              <KPICard $bg="#fff5f5" $border="#fecaca">
                <KPILabel>Total Lifetime Spend</KPILabel>
                <KPIValue $color={T.redDk}>₹{stats.total_lifetime_spend?.toLocaleString("en-IN") || 0}</KPIValue>
                <KPISub>All Clinical Services</KPISub>
              </KPICard>
            </KPIStrip>
          </PatientHero>
        )}

        {/* ── View Controls & Date Range Filter (Single Patient View) ── */}
        {inquiryData && (
          <ControlBar>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <ModeToggle>
                <ModeBtn
                  $active={viewMode === "TIMELINE"}
                  onClick={() => setViewMode("TIMELINE")}
                >
                  📅 Date-wise Timeline ({chronologicalVisits.length} visits)
                </ModeBtn>
                <ModeBtn
                  $active={viewMode === "CATEGORIZED"}
                  onClick={() => setViewMode("CATEGORIZED")}
                >
                  📑 Service Category Tabs
                </ModeBtn>
              </ModeToggle>

              {viewMode === "TIMELINE" && (
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    onClick={expandAll}
                    style={{ padding: "4px 8px", fontSize: "0.7rem", fontWeight: 700, borderRadius: 4, border: `1px solid ${T.grayBorder}`, background: "#fff", cursor: "pointer" }}
                  >
                    + Expand All
                  </button>
                  <button
                    onClick={collapseAll}
                    style={{ padding: "4px 8px", fontSize: "0.7rem", fontWeight: 700, borderRadius: 4, border: `1px solid ${T.grayBorder}`, background: "#fff", cursor: "pointer" }}
                  >
                    - Collapse All
                  </button>
                </div>
              )}
            </div>

            {/* Quick Date Filters */}
            <DateRangePills>
              <span style={{ fontSize: "0.7rem", fontWeight: 800, color: T.textMuted, textTransform: "uppercase" }}>
                Period:
              </span>
              <DatePill $active={dateRange === "ALL"} onClick={() => setDateRange("ALL")}>
                All History
              </DatePill>
              <DatePill $active={dateRange === "30DAYS"} onClick={() => setDateRange("30DAYS")}>
                Last 30 Days
              </DatePill>
              <DatePill $active={dateRange === "6MONTHS"} onClick={() => setDateRange("6MONTHS")}>
                Last 6 Months
              </DatePill>
              <DatePill $active={dateRange === "1YEAR"} onClick={() => setDateRange("1YEAR")}>
                Last 1 Year
              </DatePill>
            </DateRangePills>
          </ControlBar>
        )}

        {/* ── 1. DATE-WISE / VISIT-WISE CHRONOLOGICAL TIMELINE VIEW ── */}
        {inquiryData && viewMode === "TIMELINE" && (
          <div>
            {chronologicalVisits.length === 0 ? (
              <EmptyNotice>
                📅 No visits or clinical records found within the selected period ({dateRange}).
              </EmptyNotice>
            ) : (
              <TimelineWrap>
                {chronologicalVisits.map((visit, vIdx) => {
                  const isExpanded = expandedVisits[visit.dateStr] !== false; // expanded by default
                  const doctorNames = Array.from(visit.doctors).filter(Boolean).join(", ") || "Attending Doctor";

                  return (
                    <VisitNode key={visit.dateStr || vIdx}>
                      <TimelineDot $isIp={visit.isIp} />

                      <VisitCard $isIp={visit.isIp}>
                        <VisitHeader
                          $isIp={visit.isIp}
                          onClick={() => toggleVisitExpand(visit.dateStr)}
                        >
                          <VisitTitleGroup>
                            <VisitDateBadge>
                              <strong>{visit.formattedDate}</strong>
                              <span>{visit.relativeTime}</span>
                            </VisitDateBadge>

                            <VisitTypeBadge $isIp={visit.isIp}>
                              {visit.isIp ? "🏥 In-Patient (IP) Stay" : "🩺 Out-Patient (OP) Consultation"}
                            </VisitTypeBadge>

                            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: T.textMain }}>
                              👨‍⚕️ {doctorNames}
                            </div>
                          </VisitTitleGroup>

                          <VisitMetaSummary>
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              {visit.admissions.length > 0 && (
                                <InfoTag style={{ background: T.greenLt, color: T.greenDk }}>
                                  IP: {visit.admissions[0].ipNumber}
                                </InfoTag>
                              )}
                              {visit.testsList.length > 0 && (
                                <InfoTag style={{ background: T.amberLt, color: T.amberDk }}>
                                  🧪 {visit.testsList.length} Test{visit.testsList.length > 1 ? "s" : ""}
                                </InfoTag>
                              )}
                              {visit.medicinesList.length > 0 && (
                                <InfoTag style={{ background: T.purpleLt, color: T.purpleDk }}>
                                  💊 {visit.medicinesList.length} Medicine{visit.medicinesList.length > 1 ? "s" : ""}
                                </InfoTag>
                              )}
                            </div>

                            <VisitCost>
                              Day Total: ₹{visit.totalSpend.toLocaleString("en-IN")}
                            </VisitCost>

                            <ExpandChevron $expanded={isExpanded}>▼</ExpandChevron>
                          </VisitMetaSummary>
                        </VisitHeader>

                        {isExpanded && (
                          <VisitBody>

                            {/* 1. Admission Details (If IP stay on this date) */}
                            {visit.admissions.map((adm, aIdx) => {
                              const roomInfo = (adm.room_details || [])[0] || {};
                              const totalAdv = (adm.advance_payments || []).reduce((sum, a) => sum + Number(a.amount || a.advance_amount || 0), 0);
                              return (
                                <VisitSection key={aIdx} style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                                  <SectionHeader $color={T.greenDk}>
                                    <span>🏥 In-Patient Admission Stay (IP No: {adm.ipNumber})</span>
                                    <StatusBadge $bg="#fff" $color={T.greenDk} $border="#86efac">
                                      {adm.is_admitted && !adm.is_discharged ? "Active Admission" : "Discharged"}
                                    </StatusBadge>
                                  </SectionHeader>

                                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "8px 12px", fontSize: "0.8rem" }}>
                                    <div><strong>Admitting Doctor:</strong> {adm.admittingDoctorName || adm.admittingDoctorId}</div>
                                    <div><strong>Consulting Doctor:</strong> {adm.consultingDoctorName || adm.consultingDoctorId}</div>
                                    <div><strong>Room &amp; Bed:</strong> {roomInfo.roomNo ? `Room ${roomInfo.roomNo} (Bed ${roomInfo.bedNo})` : "—"}</div>
                                    <div><strong>Advance Deposited:</strong> ₹{totalAdv.toLocaleString("en-IN")}</div>
                                    {adm.attender_name && (
                                      <div><strong>Attender:</strong> {adm.attender_name} {adm.attender_relationship ? `(${adm.attender_relationship})` : ""} {adm.attender_phone ? `· 📱 ${adm.attender_phone}` : ""}</div>
                                    )}
                                    {adm.reasonForAdmission && (
                                      <div style={{ gridColumn: "1 / -1" }}><strong>Diagnosis / Reason:</strong> {adm.reasonForAdmission}</div>
                                    )}
                                  </div>
                                </VisitSection>
                              );
                            })}

                            {/* 2. OP Consultation Registration */}
                            {visit.regVisits.length > 0 && (
                              <VisitSection>
                                <SectionHeader $color={T.blueDk}>
                                  <span>🩺 OP Doctor Consultation &amp; Registration</span>
                                </SectionHeader>

                                <DetailsTable>
                                  <thead>
                                    <tr>
                                      <DTh>Bill No</DTh>
                                      <DTh>Consulting Doctor</DTh>
                                      <DTh $align="right">Consultation Fee</DTh>
                                      <DTh>Payment Mode</DTh>
                                      <DTh>Status</DTh>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {visit.regVisits.map((rv, rIdx) => (
                                      <tr key={rIdx}>
                                        <DTd><strong>{rv.bill_number}</strong></DTd>
                                        <DTd>{rv.doctor_name || rv.doctor_id}</DTd>
                                        <DTd $align="right"><strong>₹{rv.total_fees?.toLocaleString("en-IN") || 0}</strong></DTd>
                                        <DTd>{rv.payment_mode || "Cash"}</DTd>
                                        <DTd>
                                          <StatusBadge $bg={rv.payment_status === "Paid" ? T.greenLt : T.amberLt} $color={rv.payment_status === "Paid" ? T.greenDk : T.amberDk}>
                                            {rv.payment_status || "Paid"}
                                          </StatusBadge>
                                        </DTd>
                                      </tr>
                                    ))}
                                  </tbody>
                                </DetailsTable>
                              </VisitSection>
                            )}

                            {/* 3. Ordered Investigation Tests */}
                            {visit.testsList.length > 0 && (
                              <VisitSection style={{ background: "#fffbeb", borderColor: "#fde68a" }}>
                                <SectionHeader $color={T.amberDk}>
                                  <span>🧪 Ordered Diagnostic Tests ({visit.testsList.length} Tests)</span>
                                  <span style={{ fontSize: "0.7rem", fontWeight: 700 }}>
                                    Total: ₹{visit.investigations.reduce((sum, b) => sum + (b.net_amount || 0), 0).toLocaleString("en-IN")}
                                  </span>
                                </SectionHeader>

                                <ItemGrid>
                                  {visit.testsList.map((t, tIdx) => (
                                    <ItemCard key={tIdx} $border="#fde68a">
                                      <div className="main-info">
                                        <strong>• {t.test_name}</strong>
                                        <span>Dept: {t.department} · Bill: {t.billNo}</span>
                                      </div>
                                      <div className="price-info">
                                        <strong>₹{t.amount?.toLocaleString("en-IN")}</strong>
                                        <div><InfoTag style={{ fontSize: "0.62rem", padding: "1px 4px" }}>{t.status || "Done"}</InfoTag></div>
                                      </div>
                                    </ItemCard>
                                  ))}
                                </ItemGrid>
                              </VisitSection>
                            )}

                            {/* 4. Prescribed & Dispensed Medicines */}
                            {visit.medicinesList.length > 0 && (
                              <VisitSection style={{ background: "#faf5ff", borderColor: "#e9d5ff" }}>
                                <SectionHeader $color={T.purpleDk}>
                                  <span>💊 Prescribed &amp; Dispensed Medicines ({visit.medicinesList.length} Items)</span>
                                  <span style={{ fontSize: "0.7rem", fontWeight: 700 }}>
                                    Total: ₹{visit.pharmacy.reduce((sum, b) => sum + (b.net_amount || 0), 0).toLocaleString("en-IN")}
                                  </span>
                                </SectionHeader>

                                <ItemGrid>
                                  {visit.medicinesList.map((m, mIdx) => (
                                    <ItemCard key={mIdx} $border="#e9d5ff">
                                      <div className="main-info">
                                        <strong>• {m.item_name}</strong>
                                        <span>
                                          Qty: {m.quantity} {m.dosage !== "—" ? `· Dose: ${m.dosage}` : ""} {m.batch_number !== "—" ? `· Batch: ${m.batch_number}` : ""}
                                        </span>
                                      </div>
                                      <div className="price-info">
                                        <strong>₹{m.amount?.toLocaleString("en-IN")}</strong>
                                        <div><InfoTag style={{ fontSize: "0.62rem", padding: "1px 4px" }}>{m.billNo}</InfoTag></div>
                                      </div>
                                    </ItemCard>
                                  ))}
                                </ItemGrid>
                              </VisitSection>
                            )}

                          </VisitBody>
                        )}
                      </VisitCard>
                    </VisitNode>
                  );
                })}
              </TimelineWrap>
            )}
          </div>
        )}

        {/* ── 2. CATEGORIZED SERVICE TABS VIEW ── */}
        {inquiryData && viewMode === "CATEGORIZED" && (
          <div>
            <div style={{ display: "flex", gap: 4, borderBottom: `2px solid ${T.grayBorder}`, marginBottom: 14, background: "#fff", borderRadius: "8px 8px 0 0", padding: "4px 8px 0", overflowX: "auto" }}>
              <ModeBtn
                $active={activeTab === "admission"}
                onClick={() => { setActiveTab("admission"); setFilterText(""); }}
              >
                🏥 Admissions ({admissions.length})
              </ModeBtn>
              <ModeBtn
                $active={activeTab === "op_visits"}
                onClick={() => { setActiveTab("op_visits"); setFilterText(""); }}
              >
                🩺 OP Visits ({regVisits.length})
              </ModeBtn>
              <ModeBtn
                $active={activeTab === "investigations"}
                onClick={() => { setActiveTab("investigations"); setFilterText(""); }}
              >
                🧪 Investigation Bills ({investBills.length})
              </ModeBtn>
              <ModeBtn
                $active={activeTab === "pharmacy"}
                onClick={() => { setActiveTab("pharmacy"); setFilterText(""); }}
              >
                💊 Pharmacy Bills ({pharmBills.length})
              </ModeBtn>
              <ModeBtn
                $active={activeTab === "profile"}
                onClick={() => { setActiveTab("profile"); setFilterText(""); }}
              >
                📋 Demographics
              </ModeBtn>
            </div>

            {/* In-Tab Filter Search Bar for Bills */}
            {(activeTab === "investigations" || activeTab === "pharmacy") && (
              <div style={{ marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: T.textMuted }}>
                  Showing {activeTab === "investigations" ? `${filteredInvestBills.length} of ${investBills.length} bills` : `${filteredPharmBills.length} of ${pharmBills.length} bills`}
                </span>
                <SearchInput
                  style={{ maxWidth: 320, height: 34 }}
                  type="text"
                  placeholder={`Search ${activeTab === "investigations" ? "bill no, test name, doctor..." : "bill no, medicine name, batch..."}`}
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                />
              </div>
            )}

            {/* ADMISSIONS */}
            {activeTab === "admission" && (
              <div style={{ background: "#fff", border: `1.5px solid ${T.grayBorder}`, borderRadius: 10, padding: 16 }}>
                {admissions.length === 0 ? (
                  <EmptyNotice>No In-Patient admissions recorded for this patient.</EmptyNotice>
                ) : (
                  admissions.map((adm, idx) => {
                    const isActive = adm.is_admitted && !adm.is_discharged && !adm.is_cancelled;
                    const roomInfo = (adm.room_details || [])[0] || {};
                    const totalAdv = (adm.advance_payments || []).reduce((sum, a) => sum + Number(a.amount || a.advance_amount || 0), 0);
                    return (
                      <VisitSection key={idx} style={{ marginBottom: 12, background: isActive ? "#f0fdf4" : "#fff", borderColor: isActive ? "#86efac" : T.grayBorder }}>
                        <SectionHeader $color={T.primaryDk}>
                          <span>IP No: {adm.ipNumber} ({formatDateStr(adm.admissionDateTime)})</span>
                          <StatusBadge $bg={isActive ? T.greenLt : T.blueLt} $color={isActive ? T.greenDk : T.blueDk}>
                            {isActive ? "Currently Admitted" : "Discharged"}
                          </StatusBadge>
                        </SectionHeader>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "8px 12px", fontSize: "0.8rem" }}>
                          <div><strong>Admitting Doctor:</strong> {adm.admittingDoctorName || adm.admittingDoctorId}</div>
                          <div><strong>Consulting Doctor:</strong> {adm.consultingDoctorName || adm.consultingDoctorId}</div>
                          <div><strong>Room &amp; Bed:</strong> {roomInfo.roomNo ? `Room ${roomInfo.roomNo} (Bed ${roomInfo.bedNo})` : "—"}</div>
                          <div><strong>Advance Deposited:</strong> ₹{totalAdv.toLocaleString("en-IN")}</div>
                          {adm.attender_name && (
                            <div><strong>Attender:</strong> {adm.attender_name} {adm.attender_relationship ? `(${adm.attender_relationship})` : ""} {adm.attender_phone ? `· 📱 ${adm.attender_phone}` : ""}</div>
                          )}
                        </div>
                      </VisitSection>
                    );
                  })
                )}
              </div>
            )}

            {/* OP VISITS */}
            {activeTab === "op_visits" && (
              <div style={{ background: "#fff", border: `1.5px solid ${T.grayBorder}`, borderRadius: 10, padding: 16 }}>
                {regVisits.length === 0 ? (
                  <EmptyNotice>No OP consultation visits recorded.</EmptyNotice>
                ) : (
                  <DetailsTable>
                    <thead>
                      <tr>
                        <DTh>Bill No</DTh>
                        <DTh>Visit Date</DTh>
                        <DTh>Consulting Doctor</DTh>
                        <DTh $align="right">Fee</DTh>
                        <DTh>Payment Mode</DTh>
                        <DTh>Status</DTh>
                      </tr>
                    </thead>
                    <tbody>
                      {regVisits.map((rv, rIdx) => (
                        <tr key={rIdx}>
                          <DTd><strong>{rv.bill_number}</strong></DTd>
                          <DTd>{formatDateStr(rv.billed_date)}</DTd>
                          <DTd>{rv.doctor_name || rv.doctor_id}</DTd>
                          <DTd $align="right"><strong>₹{rv.total_fees?.toLocaleString("en-IN") || 0}</strong></DTd>
                          <DTd>{rv.payment_mode || "Cash"}</DTd>
                          <DTd>
                            <StatusBadge $bg={rv.payment_status === "Paid" ? T.greenLt : T.amberLt} $color={rv.payment_status === "Paid" ? T.greenDk : T.amberDk}>
                              {rv.payment_status || "Paid"}
                            </StatusBadge>
                          </DTd>
                        </tr>
                      ))}
                    </tbody>
                  </DetailsTable>
                )}
              </div>
            )}

            {/* INVESTIGATION BILLS */}
            {activeTab === "investigations" && (
              <div style={{ background: "#fff", border: `1.5px solid ${T.grayBorder}`, borderRadius: 10, padding: 16 }}>
                {filteredInvestBills.length === 0 ? (
                  <EmptyNotice>No investigation bills found.</EmptyNotice>
                ) : (
                  <DetailsTable>
                    <thead>
                      <tr>
                        <DTh>Bill No</DTh>
                        <DTh>Date</DTh>
                        <DTh>Type</DTh>
                        <DTh>Tests &amp; Diagnostics List</DTh>
                        <DTh>Doctor</DTh>
                        <DTh $align="right">Amount</DTh>
                        <DTh>Status</DTh>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredInvestBills.map((inv, idx) => (
                        <tr key={idx}>
                          <DTd><strong>{inv.investBillNo}</strong></DTd>
                          <DTd>{formatDateStr(inv.investBillDate)}</DTd>
                          <DTd><InfoTag>{inv.patientType}</InfoTag></DTd>
                          <DTd>
                            {(inv.tests || []).length > 0 ? (
                              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                                {inv.tests.map((t, tIdx) => (
                                  <div key={tIdx} style={{ fontSize: "0.78rem" }}>
                                    • <strong>{t.test_name}</strong> <span style={{ color: T.textMuted }}>({t.department}) - ₹{t.amount}</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              "Diagnostic Test"
                            )}
                          </DTd>
                          <DTd>{inv.doctor_name || "Doctor"}</DTd>
                          <DTd $align="right"><strong style={{ color: T.primaryDk }}>₹{inv.net_amount?.toLocaleString("en-IN")}</strong></DTd>
                          <DTd>
                            <StatusBadge $bg={inv.billing_status === "Paid" ? T.greenLt : T.amberLt} $color={inv.billing_status === "Paid" ? T.greenDk : T.amberDk}>
                              {inv.billing_status || "Paid"}
                            </StatusBadge>
                          </DTd>
                        </tr>
                      ))}
                    </tbody>
                  </DetailsTable>
                )}
              </div>
            )}

            {/* PHARMACY BILLS */}
            {activeTab === "pharmacy" && (
              <div style={{ background: "#fff", border: `1.5px solid ${T.grayBorder}`, borderRadius: 10, padding: 16 }}>
                {filteredPharmBills.length === 0 ? (
                  <EmptyNotice>No pharmacy bills found.</EmptyNotice>
                ) : (
                  <DetailsTable>
                    <thead>
                      <tr>
                        <DTh>Bill No</DTh>
                        <DTh>Date</DTh>
                        <DTh>Type</DTh>
                        <DTh>Dispensed Medicines List</DTh>
                        <DTh>Doctor</DTh>
                        <DTh $align="right">Amount</DTh>
                        <DTh>Status</DTh>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPharmBills.map((pb, idx) => (
                        <tr key={idx}>
                          <DTd><strong>{pb.bill_no || pb.estimate_no || `BILL-${pb.Bill_id}`}</strong></DTd>
                          <DTd>{formatDateStr(pb.bill_date)}</DTd>
                          <DTd><InfoTag>{pb.patientType}</InfoTag></DTd>
                          <DTd>
                            {(pb.medicines || []).length > 0 ? (
                              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                                {pb.medicines.map((m, mIdx) => (
                                  <div key={mIdx} style={{ fontSize: "0.78rem" }}>
                                    • <strong>{m.item_name}</strong> <span style={{ color: T.textMuted }}>(Qty: {m.quantity}{m.dosage !== "—" ? `, Dose: ${m.dosage}` : ""}{m.batch_number !== "—" ? `, B: ${m.batch_number}` : ""}) - ₹{m.amount}</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              "Pharmacy Items"
                            )}
                          </DTd>
                          <DTd>{pb.doctor_name || "Doctor"}</DTd>
                          <DTd $align="right"><strong style={{ color: T.primaryDk }}>₹{pb.net_amount?.toLocaleString("en-IN")}</strong></DTd>
                          <DTd>
                            <StatusBadge $bg={pb.billing_status === "Paid" || pb.billing_status === "Billed" ? T.greenLt : T.amberLt} $color={pb.billing_status === "Paid" || pb.billing_status === "Billed" ? T.greenDk : T.amberDk}>
                              {pb.billing_status || "Paid"}
                            </StatusBadge>
                          </DTd>
                        </tr>
                      ))}
                    </tbody>
                  </DetailsTable>
                )}
              </div>
            )}

            {/* PROFILE & DEMOGRAPHICS */}
            {activeTab === "profile" && (
              <div style={{ background: "#fff", border: `1.5px solid ${T.grayBorder}`, borderRadius: 10, padding: 16 }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px 18px", fontSize: "0.84rem" }}>
                  <div><strong>Full Name:</strong> {patient.name}</div>
                  <div><strong>UHID:</strong> {patient.uhid}</div>
                  <div><strong>Age / Gender:</strong> {patient.age} Y / {patient.gender}</div>
                  <div><strong>Mobile:</strong> {patient.mobilePhone}</div>
                  <div><strong>Blood Group:</strong> {patient.bloodGroup || "—"}</div>
                  <div><strong>Customer Type:</strong> {patient.customerType}</div>
                  <div><strong>Insurance Company:</strong> {patient.insuranceCompany}</div>
                  <div style={{ gridColumn: "1 / -1" }}><strong>Address:</strong> {[patient.address, patient.area, patient.city, patient.state, patient.pincode].filter(Boolean).join(", ") || "—"}</div>
                </div>
              </div>
            )}
          </div>
        )}

      </InquiryContainer>
    </PageWrapper>
  );
};

export default Enquiry;