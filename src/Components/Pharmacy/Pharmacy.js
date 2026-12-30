import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import apiRequest from "../../Auth/apiRequest";
import {
  FaTrashAlt,
  FaPills,
  FaSearch,
  FaPrint,
  FaSave,
  FaTimes,
  FaCheck,
  FaChevronLeft,
  FaChevronRight,
  FaAngleDoubleLeft,
  FaAngleDoubleRight,
  FaLock
} from "react-icons/fa";
import SummaryHead from "../Images/Header.png";
import styled, { keyframes } from "styled-components";
import SearchSelect from "../Common/SearchSelect";
import {
  PageWrapper,
  colors,
  fadeIn,
  FormRow,
  InputWrapper,
  Label,
  Input,
  Select,
  Button,
  TableWrapper,
  Table,
  Th,
  Td,
  Tr,
  ModalOverlay,
  ModalContainer,
  ModalHeader,
  ModalTitle,
  CloseButton,
  ModalBody,
  SearchRow,
  SearchInput,
  NoResults,
  ButtonContainer,
} from "../GlobalStyles";

// ─── Local Styled Components ─────────────────────────────────────────────────

const blinkDot = keyframes`
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.2; transform: scale(0.7); }
`;

const BlinkDot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #dc2626;
  display: inline-block;
  flex-shrink: 0;
  animation: ${blinkDot} 1s ease-in-out infinite;
`;

const blinkGlow = keyframes`
  0%, 100% {
    opacity: 1;
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(234, 88, 12, 0.4);
  }
  50% {
    opacity: 0.45;
    transform: scale(0.97);
    box-shadow: 0 0 0 4px rgba(234, 88, 12, 0);
  }
`;

const BlinkBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #fff7ed;
  color: #c2410c;
  border: 1px solid #fdba74;
  border-radius: 4px;
  padding: 1px 6px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  animation: ${blinkGlow} 1.2s ease-in-out infinite;
  white-space: nowrap;
`;

const spinAnimation = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const Spinner = styled.div`
  display: inline-block;
  width: 28px;
  height: 28px;
  border: 3px solid #cbd5e1;
  border-top-color: #0f766e;
  border-radius: 50%;
  animation: ${spinAnimation} 0.8s linear infinite;
`;

// Helper to format patient full name without repeating identical first/last names
const formatPatientName = (salutation, firstName, lastName) => {
  const s = (salutation || "").trim();
  const f = (firstName || "").trim();
  const l = (lastName || "").trim();

  let name = "";
  if (f && l) {
    if (
      f.toLowerCase() === l.toLowerCase() ||
      f.toLowerCase().endsWith(l.toLowerCase()) ||
      f.toLowerCase().replace(/\s+/g, "") === l.toLowerCase().replace(/\s+/g, "")
    ) {
      name = f;
    } else if (l.toLowerCase().startsWith(f.toLowerCase())) {
      name = l;
    } else {
      name = `${f} ${l}`;
    }
  } else {
    name = f || l || "";
  }

  return s ? `${s} ${name}`.trim() : name;
};

// Helper to format expiry date as date/month/year (DD/MM/YYYY)
const formatExpiryDate = (dateStr) => {
  if (!dateStr || dateStr === "—" || dateStr === "N/A" || dateStr === "null" || dateStr === "undefined") return "—";
  const raw = String(dateStr).split("T")[0].trim();
  const parts = raw.split(/[-/]/);
  if (parts.length >= 3) {
    if (parts[0].length === 4) {
      const year = parts[0];
      const month = parts[1].padStart(2, "0");
      const day = parts[2].padStart(2, "0");
      return `${day}/${month}/${year}`;
    }
    if (parts[2].length === 4) {
      const day = parts[0].padStart(2, "0");
      const month = parts[1].padStart(2, "0");
      const year = parts[2];
      return `${day}/${month}/${year}`;
    }
  } else if (parts.length === 2) {
    if (parts[0].length === 4) {
      return `${parts[1].padStart(2, "0")}/${parts[0]}`;
    }
    if (parts[1].length === 4) {
      return `${parts[0].padStart(2, "0")}/${parts[1]}`;
    }
  }
  return raw;
};

// Helper to determine expiry status and days remaining (alerts if within 10 days)
const getExpiryStatus = (dateStr) => {
  if (!dateStr || dateStr === "—" || dateStr === "N/A") return { isExpired: false, isExpiringSoon: false, daysLeft: null, text: "" };
  try {
    const raw = String(dateStr).split("T")[0].trim();
    const parts = raw.split(/[-/]/);
    let expDate;
    if (parts.length >= 3) {
      if (parts[0].length === 4) {
        expDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      } else {
        expDate = new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
      }
    } else if (parts.length === 2) {
      let yr, mo;
      if (parts[0].length === 4) {
        yr = parseInt(parts[0], 10);
        mo = parseInt(parts[1], 10);
      } else {
        mo = parseInt(parts[0], 10);
        yr = parseInt(parts[1], 10);
      }
      expDate = new Date(yr, mo, 0); // last day of month
    } else {
      expDate = new Date(dateStr);
    }
    if (isNaN(expDate.getTime())) return { isExpired: false, isExpiringSoon: false, daysLeft: null, text: "" };

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expDate.setHours(0, 0, 0, 0);

    const diffMs = expDate.getTime() - today.getTime();
    const daysLeft = Math.round(diffMs / (1000 * 60 * 60 * 24));

    if (daysLeft < 0) {
      return { isExpired: true, isExpiringSoon: false, daysLeft, text: "Expired" };
    } else if (daysLeft <= 10) {
      return {
        isExpired: false,
        isExpiringSoon: true,
        daysLeft,
        text: daysLeft === 0 ? "Near to Expire (Today)" : `Near to Expire (${daysLeft} day${daysLeft === 1 ? "" : "s"} left)`
      };
    }
    return { isExpired: false, isExpiringSoon: false, daysLeft, text: "" };
  } catch (e) {
    return { isExpired: false, isExpiringSoon: false, daysLeft: null, text: "" };
  }
};

// Ensure UTC ISO representation so conversion to Indian timezone (Asia/Kolkata) is accurate
const ensureUtcIso = (iso) => {
  if (!iso) return iso;
  let s = String(iso).trim();
  if (s.includes(' ') && !s.includes('T')) {
    s = s.replace(' ', 'T');
  }
  if (s && s.includes("T") && !s.endsWith("Z") && !s.includes("+") && !/-\d{2}:\d{2}$/.test(s)) {
    return s + "Z";
  }
  return s;
};

// Helper to format bill date (DD/MM/YYYY) in Indian timezone
const formatBillDate = (raw) => {
  if (!raw || raw === "—" || raw === "N/A") return "—";
  try {
    const s = ensureUtcIso(raw);
    const d = new Date(s);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" });
    }
  } catch (e) { }
  return String(raw).split(" ")[0];
};

// Helper to format bill time (hh:mm:ss AM/PM) in Indian timezone (matching View Bills)
const formatBillTime = (raw) => {
  if (!raw || raw === "—" || raw === "N/A") return "—";
  try {
    let s = String(raw).trim();
    if (/^\d{1,2}:\d{2}(?::\d{2})?(\s*[AaPp][Mm])?$/.test(s)) return s;
    const iso = ensureUtcIso(s);
    const d = new Date(iso);
    if (!isNaN(d.getTime())) {
      return d.toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      }).toUpperCase();
    }
  } catch (e) { }
  return new Date().toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  }).toUpperCase();
};

// Helper to format bill date & time (e.g., "15/11/2026 02:30:43 PM")
const formatBillDateTime = (rawDate) => {
  if (!rawDate || rawDate === "—" || rawDate === "N/A") return "—";
  return `${formatBillDate(rawDate)} ${formatBillTime(rawDate)}`;
};

// Helper to calculate compact windowed pagination for modal
const getModalPageNumbers = (current, total) => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, "...", total];
  }
  if (current >= total - 3) {
    return [1, "...", total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, "...", current - 1, current, current + 1, "...", total];
};

const Card = styled.div`
  background: #ffffff;
  border-radius: 16px;
  box-shadow:
    0 1px 3px rgba(15, 118, 110, 0.06),
    0 8px 32px rgba(15, 118, 110, 0.10),
    0 0 0 1px rgba(15, 118, 110, 0.07);
  overflow: hidden;
  animation: ${fadeIn} 0.45s cubic-bezier(0.22, 1, 0.36, 1);
`;

const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 32px 10px 32px;
  background: #ffffff;
  border-bottom: 1px solid #f0fdfa;
`;

const PageTitle = styled.h2`
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #0f766e;
  letter-spacing: -0.01em;

  svg {
    background: #f0fdfa;
    padding: 7px;
    border-radius: 10px;
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    color: #0f766e;
  }
`;

const LastBilledBadge = styled.div`
  font-size: 0.82rem;
  font-weight: 500;
  background: #f0fdfa;
  border: 1px solid #99f6e4;
  border-radius: 24px;
  padding: 7px 16px;
  display: flex;
  align-items: center;
  gap: 6px;
  color: #0f766e;
  transition: background 0.2s;

  &:hover {
    background: #ccfbf1;
  }

  span.link {
    color: #0f766e;
    cursor: pointer;
    font-weight: 700;
    text-decoration: none;
    border-bottom: 1px dashed #0f766e;
    transition: color 0.15s, border-color 0.15s;
    &:hover {
      color: #0d9488;
      border-color: #0d9488;
    }
  }
`;

const FormSection = styled.div`
  padding: 22px 32px;
  border-bottom: 1px solid #f0fdfa;
  background: #ffffff;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: linear-gradient(180deg, #0f766e, #14b8a6);
    border-radius: 0 2px 2px 0;
    opacity: 0;
  }

  &:hover::before {
    opacity: 1;
  }
`;

const SectionLabel = styled.div`
  font-size: 0.7rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #0f766e;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;

  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, #ccfbf1, transparent);
  }
`;

const MedicineSearchWrapper = styled.div`
  padding: 18px 32px 22px;
  background: linear-gradient(135deg, #f0fdfa 0%, #f8fafc 100%);
  border-bottom: 1px solid #e2e8f0;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    background: linear-gradient(90deg, #0f766e, #14b8a6, transparent);
  }
`;

const SearchHint = styled.p`
  font-size: 0.77rem;
  color: #64748b;
  margin: 0 0 10px;
  display: flex;
  align-items: center;
  gap: 6px;

  svg {
    color: #0f766e;
    opacity: 0.7;
  }

  strong {
    color: #0f766e;
    font-weight: 700;
  }
`;

const SearchInputStyled = styled(Input)`
  width: 100%;
  padding-left: 16px;
  padding-right: 14px;
  cursor: ${props => props.disabled ? "not-allowed" : "text"};
  background-color: ${props => props.disabled ? "#f8fafc" : "#ffffff"};
  border-right: none;
  border-radius: 10px 0 0 10px;
  flex: 1;
  border-color: #cbd5e1;
  transition: border-color 0.2s, box-shadow 0.2s;

  &:focus {
    outline: none;
    box-shadow: none;
    border-color: #0f766e;
    background-color: #ffffff;
    z-index: 1;
  }

  &::placeholder {
    color: #94a3b8;
    font-style: italic;
  }
`;

const SearchInputRow = styled.div`
  display: flex;
  align-items: stretch;
  max-width: 500px;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(15, 118, 110, 0.10), 0 0 0 1px #e2e8f0;
  transition: box-shadow 0.2s;

  &:focus-within {
    box-shadow: 0 2px 12px rgba(15, 118, 110, 0.18), 0 0 0 2px #0f766e;
  }
`;

const SearchIconBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20px;
  gap: 8px;
  background: ${props => props.disabled
    ? "linear-gradient(135deg, #e2e8f0, #f1f5f9)"
    : "linear-gradient(135deg, #0f766e, #0d9488)"};
  color: ${props => props.disabled ? "#94a3b8" : "white"};
  border: 1px solid ${props => props.disabled ? "#cbd5e1" : "#0f766e"};
  border-left: none;
  border-radius: 0 10px 10px 0;
  cursor: ${props => props.disabled ? "not-allowed" : "pointer"};
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  transition: all 0.2s;

  svg {
    font-size: 0.9rem;
  }

  &:hover:not(:disabled) {
    background: linear-gradient(135deg, #0d9488, #14b8a6);
    box-shadow: 0 2px 8px rgba(15, 118, 110, 0.3);
    transform: translateX(1px);
  }

  &:active:not(:disabled) {
    transform: translateX(0);
  }
`;

const MedicinesTableSection = styled.div`
  padding: 22px 32px 32px;
  background: #fafafa;
`;

const NetAmountRow = styled.tr`
  background: linear-gradient(135deg, #f0fdfa, #f8fafc);
  td {
    font-weight: 700;
    font-size: 0.93rem;
    color: #0f766e;
    padding: 14px 12px;
  }
`;

const QtyInput = styled(Input)`
  width: 82px;
  padding: 6px 8px;
  text-align: center;
  font-size: 0.88rem;
  border-radius: 7px;
  border-color: #d1fae5;
  background: #f0fdfa;
  color: #0f766e;
  font-weight: 600;
  transition: border-color 0.15s, box-shadow 0.15s;

  &:focus {
    border-color: #0f766e;
    box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12);
    outline: none;
    background: #fff;
  }
`;

const DeleteBtn = styled.button`
  background: none;
  border: none;
  color: #f87171;
  cursor: pointer;
  padding: 7px;
  border-radius: 8px;
  transition: background 0.18s, color 0.18s, transform 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: #fef2f2;
    color: #dc2626;
    transform: scale(1.15);
  }

  &:active {
    transform: scale(0.95);
  }
`;

const StockBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  background: ${props => props.low ? "#fef2f2" : "#f0fdf4"};
  color: ${props => props.low ? "#dc2626" : "#15803d"};
  border: 1px solid ${props => props.low ? "#fecaca" : "#bbf7d0"};
`;

const ModalResultCount = styled.p`
  font-size: 0.82rem;
  color: #64748b;
  margin: 0 0 12px;
  font-style: italic;
`;

const ModalCheckbox = styled.input`
  width: 16px;
  height: 16px;
  cursor: pointer;
  accent-color: #0f766e;
  border-radius: 4px;
`;

const ModalFooterBar = styled.div`
  padding: 16px 24px;
  border-top: 1px solid #f0fdfa;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  background: linear-gradient(135deg, #f0fdfa, #f8fafc);
`;

const ModalPaginationBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  min-width: ${({ $isNav }) => ($isNav ? "auto" : "34px")};
  padding: ${({ $isNav }) => ($isNav ? "0 12px" : "0 6px")};
  border-radius: 6px;
  border: ${({ $active }) => ($active ? "none" : "1px solid #cbd5e1")};
  background: ${({ $active, disabled }) =>
    disabled
      ? "#f8fafc"
      : $active
        ? "linear-gradient(135deg, #0f766e, #0d9488)"
        : "#ffffff"};
  color: ${({ $active, disabled }) =>
    disabled
      ? "#94a3b8"
      : $active
        ? "#ffffff"
        : "#374151"};
  font-weight: ${({ $active }) => ($active ? 700 : 600)};
  font-size: 0.85rem;
  cursor: ${({ disabled }) => (disabled ? "not-allowed" : "pointer")};
  box-shadow: ${({ $active }) =>
    $active ? "0 2px 8px rgba(15, 118, 110, 0.25)" : "none"};
  transition: all 0.15s ease;
  user-select: none;

  &:hover:not(:disabled) {
    background: ${({ $active }) =>
    $active
      ? "linear-gradient(135deg, #0f766e, #0d9488)"
      : "#f0fdfa"};
    border-color: #0d9488;
    color: ${({ $active }) => ($active ? "#ffffff" : "#0f766e")};
    transform: translateY(-1px);
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }
`;

const ConfirmModalOverlay = styled(ModalOverlay)``;

const ConfirmBox = styled.div`
  background: #ffffff;
  border-radius: 16px;
  padding: 40px 36px;
  max-width: 420px;
  width: 90%;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18), 0 0 0 1px rgba(15, 118, 110, 0.08);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, #f59e0b, #fbbf24);
  }

  h4 {
    margin: 0 0 10px;
    font-size: 1.15rem;
    color: #0f172a;
    font-weight: 800;
    letter-spacing: -0.01em;
  }
  p {
    color: #64748b;
    font-size: 0.93rem;
    margin-bottom: 28px;
    line-height: 1.6;
  }
`;

const ConfirmBtns = styled.div`
  display: flex;
  gap: 12px;
  justify-content: center;
`;

// ── Estimate banner (shown when loaded from estimate) ─────────────────────────
const EstimateBanner = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  background: #fffbeb;
  border: 1px solid #fcd34d;
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #92400e;
  margin-bottom: 0;

  button {
    margin-left: auto;
    background: none;
    border: none;
    cursor: pointer;
    color: #b45309;
    font-size: 1rem;
    padding: 0 4px;
    &:hover { color: #92400e; }
  }
`;

// ─── Component ─────────────────────────────────────────────────────────────────

const StyledToastContainer = styled(ToastContainer)`
  .Toastify__toast {
    border-radius: 10px;
    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: 0.9rem;
    font-weight: 500;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    padding: 14px 18px;
    min-height: unset;
  }
  .Toastify__toast--success {
    background: #f0fdf4;
    color: #166534;
    border-left: 5px solid #22c55e;
  }
  .Toastify__toast--success .Toastify__toast-icon svg { fill: #22c55e; }
  .Toastify__toast--success .Toastify__progress-bar { background: #22c55e; }
  .Toastify__toast--success .Toastify__close-button { color: #166534; }
  .Toastify__toast--error {
    background: #fef2f2;
    color: #991b1b;
    border-left: 5px solid #ef4444;
  }
  .Toastify__toast--error .Toastify__toast-icon svg { fill: #ef4444; }
  .Toastify__toast--error .Toastify__progress-bar { background: #ef4444; }
  .Toastify__toast--error .Toastify__close-button { color: #991b1b; }
  .Toastify__toast--warning {
    background: #fffbeb;
    color: #92400e;
    border-left: 5px solid #f59e0b;
  }
  .Toastify__toast--warning .Toastify__toast-icon svg { fill: #f59e0b; }
  .Toastify__toast--warning .Toastify__progress-bar { background: #f59e0b; }
`;

// ── Helper to Paginate Medicines for Print Layout (A5 Landscape) ──
const chunkMedicinesForPrint = (items) => {
  const list = items || [];
  // If 13 or fewer, fits on a single A5 landscape page with header, table, totals & footer
  if (list.length <= 13) {
    return [list];
  }

  const pages = [];
  let remaining = [...list];

  // First page has the full header but NO totals/footer; fills all the way to bottom (up to 16 items)
  const firstTake = Math.min(16, list.length - 1);
  pages.push(remaining.slice(0, firstTake));
  remaining = remaining.slice(firstTake);

  while (remaining.length > 0) {
    // Final page has no big header; with totals & footer it can hold up to 14 items
    if (remaining.length <= 14) {
      pages.push(remaining);
      break;
    }
    // Intermediate page has neither big header nor totals/footer; can hold up to 18 items
    const take = Math.min(18, remaining.length - 1);
    pages.push(remaining.slice(0, take));
    remaining = remaining.slice(take);
  }

  return pages;
};

// ── Reliable Cross-Browser Print Execution (Uses hidden iframe to prevent popup blockers & premature close) ──
export const executeBillPrint = (html) => {
  if (!html) return;
  try {
    let iframe = document.getElementById("hms-pharmacy-print-frame");
    if (!iframe) {
      iframe = document.createElement("iframe");
      iframe.id = "hms-pharmacy-print-frame";
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      iframe.style.opacity = "0";
      iframe.style.pointerEvents = "none";
      document.body.appendChild(iframe);
    }
    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();
    doc.title = "";
    iframe.contentWindow.focus();
    setTimeout(() => {
      try {
        iframe.contentWindow.print();
      } catch (err) {
        console.error("Iframe print error, falling back to window.open", err);
        fallbackWindowPrint(html);
      }
    }, 250);
  } catch (e) {
    console.warn("Iframe print initialization failed, falling back to window.open", e);
    fallbackWindowPrint(html);
  }
};

const fallbackWindowPrint = (html) => {
  const pw = window.open("", "_blank", "width=960,height=700");
  if (pw) {
    pw.document.open();
    pw.document.write(html);
    pw.document.close();
    pw.document.title = "";
    pw.focus();
    setTimeout(() => {
      pw.print();
    }, 350);
  } else {
    toast.error("Print popup was blocked by browser. Please allow popups for this site.", { autoClose: 2000, pauseOnHover: false });
  }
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
      if (val < 20) str += a[val];
      else str += b[Math.floor(val / 10)] + (val % 10 !== 0 ? " " + a[val % 10] : "");
    }
    return str.trim();
  };

  const words = inWords(n);
  const paise = Math.round((Math.abs(Number(num) || 0) - n) * 100);
  if (paise > 0) {
    return `Rupees ${words} and ${inWords(paise)} Paise Only`;
  }
  return `Rupees ${words} Only`;
};

// ── Reverse GST Pharmacy Pricing Calculation Helper ────────────────────────
// Reverse-calculates Tax-Exclusive Product Value from GST-inclusive MRP:
// Product Value = (Qty * MRP) / (1 + GST% / 100)
// Discount @ D% on Product Value = Product Value * (D / 100)
// Taxable Value = Product Value - Discount
// GST values directly from hospital_pharmacystock
export const calculateMedicinePricing = (item, customQty = null, customDiscVal = null) => {
  const qty = customQty !== null ? (parseFloat(customQty) || 0) : (parseFloat(item?.quantity ?? item?.qty ?? 0) || 0);
  const mrp = parseFloat(item?.mrp || item?.price || 0);
  const gross = parseFloat((qty * mrp).toFixed(2));

  // Get CGST% and SGST% directly from stock DB value
  const cgstRate = parseFloat(item?.CGST_Percentage ?? item?.cgst_rate ?? item?.cgst_percentage ?? item?.cgst_pct ?? 0);
  const sgstRate = parseFloat(item?.SGST_Percentage ?? item?.sgst_rate ?? item?.sgst_percentage ?? item?.sgst_pct ?? 0);
  const totalGstRate = cgstRate + sgstRate;

  // Product Value = undiscounted base value without GST (Gross MRP / (1 + GST% / 100))
  const productValue = totalGstRate > 0 ? (gross / (1 + totalGstRate / 100)) : gross;

  // Get Unit CGST Amt and SGST Amt directly from hospital_pharmacystock DB value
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

  const discVal = customDiscVal !== null
    ? (parseFloat(customDiscVal) || 0)
    : (parseFloat(item?.discount_value) || (item?.discount_percent === "%" ? 0 : parseFloat(item?.discount_percent)) || parseFloat(item?.discount) || 0);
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

  // Calculate line GST on taxableValue: (taxableValue * rate) / 100
  const calcCgstAmt = totalGstRate > 0 ? (taxableValue * cgstRate) / 100 : 0;
  const calcSgstAmt = totalGstRate > 0 ? (taxableValue * sgstRate) / 100 : 0;

  let cgstAmt = parseFloat(calcCgstAmt.toFixed(2));
  let sgstAmt = parseFloat(calcSgstAmt.toFixed(2));

  // If item is from an already saved bill, preserve its stored line amounts
  if (item?.is_saved_bill && item?.CGST_Amt !== undefined && item?.CGST_Amt !== null) {
    cgstAmt = parseFloat(Number(item.CGST_Amt).toFixed(2));
  } else if (unitCgstAmt > 0 && discAmtOnBase === 0) {
    // When undiscounted, scale stock unit CGST amount by quantity
    cgstAmt = parseFloat((unitCgstAmt * qty).toFixed(2));
  }

  if (item?.is_saved_bill && item?.SGST_Amt !== undefined && item?.SGST_Amt !== null) {
    sgstAmt = parseFloat(Number(item.SGST_Amt).toFixed(2));
  } else if (unitSgstAmt > 0 && discAmtOnBase === 0) {
    // When undiscounted, scale stock unit SGST amount by quantity
    sgstAmt = parseFloat((unitSgstAmt * qty).toFixed(2));
  }

  const totalGstAmt = parseFloat((cgstAmt + sgstAmt).toFixed(2));

  // Line GST amount (sum of CGST + SGST on taxableValue)
  const lineGst = parseFloat(((taxableValue * totalGstRate) / 100).toFixed(2));

  // Total bill value: with discount = Taxable Value + GST; without discount = Gross
  const lineTotal = discAmtOnBase > 0
    ? parseFloat((taxableValue + lineGst).toFixed(2))
    : gross;

  // Total discount on MRP (Discount on base + Difference in GST)
  const totalDiscountOnMrp = parseFloat(Math.max(0, gross - lineTotal).toFixed(2));

  return {
    qty,
    mrp,
    gross,
    cgstRate,
    sgstRate,
    unitCgstAmt,
    unitSgstAmt,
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

// ── Check if a medicine item in particulars has been deleted ──
export const isMedicineDeleted = (m) => {
  if (!m || typeof m !== "object") return true;
  if (m.is_deleted === true || m.deleted_is === true || m.is_active === false) return true;
  const history = m.edit_history || [];
  if (Array.isArray(history) && history.length > 0) {
    const delQty = history
      .filter((h) => h && h.action === "medicine_deleted")
      .reduce((s, h) => s + Number(h.qty_deleted || h.qty || 0), 0);
    const origQty = Number(m.qty || m.quantity || 0);
    if (delQty >= origQty && origQty > 0) return true;
  }
  return false;
};

// ── Filter out deleted medicines from active billing & printing ──
export const filterActiveMedicines = (meds) => {
  return (meds || []).filter((m) => !isMedicineDeleted(m));
};

// ── Elegant Pharmacy Tax Invoice Generator (A5 Alignment Sheet Layout with Multi-Page Support) ──
export const buildPrintBillHtml = (data) => {
  const {
    billNo = "—",
    billDate = "—",
    patientName = "—",
    uhid = "—",
    patientAge = "—",
    doctorName = "—",
    roomNo = "",
    inpatientNumber = "",
    inpatient_number = "",
    insuranceName = "",
    insurance_company = "",
    billTypeName = "OP Pharmacy",
    paymentMode = "Cash",
    billingMode = "",
    billing_mode = "",
    employeeName = "Pharmacist",
    medicines = [],
    totalAmount = 0,
    totalItemDiscount = 0,
    overallDiscountType = "percent",
    overallDiscountValue = 0,
    netAmount = 0,
    round_off = 0,
    isDuplicate = false,
  } = (data || {});

  const inpatientNo = inpatientNumber || inpatient_number || (data && (data.ipNumber || data.ip_number)) || "";
  const resolvedUhid = (uhid && uhid !== "null") ? uhid : ((data && data.uhid && data.uhid !== "null") ? data.uhid : "—");
  const resolvedRoom = String(
    (data && (data.room_no || data.roomNo || data.room || data.ward_name || data.wardName || data.bed_no)) ||
    roomNo ||
    ""
  ).trim();
  const rawIns = insuranceName || insurance_company || (data && data.insurance_name) || "";
  const resolvedInsurance = (rawIns && !["general", "cash", "self"].includes(rawIns.toLowerCase()))
    ? rawIns
    : ((data && String(data.customer_type || "").toLowerCase() === "insurance") ? "INSURANCE" : "");

  const resolvedPaymentMode = String(
    (data && (data.payment_mode || data.paymentMode || data.payment_method)) ||
    paymentMode ||
    "Cash"
  ).trim();
  const resolvedBillingMode = String(
    (data && (data.billing_mode || data.billingMode)) ||
    billingMode ||
    ""
  ).trim().toUpperCase();
  const isRequestBilling =
    resolvedBillingMode === "WARD REQUEST" ||
    resolvedBillingMode === "OT REQUEST" ||
    resolvedBillingMode.includes("WARD REQUEST") ||
    resolvedBillingMode.includes("OT REQUEST") ||
    Boolean(data && (data.is_ward_request || data.is_ot_request || data.isWardRequest || data.isOtRequest));
  const pm = String(
    resolvedPaymentMode ||
    (data && (data.payment_mode || data.paymentMode || data.payment_method)) ||
    paymentMode ||
    ""
  ).trim().toLowerCase();
  const isCreditBill = pm === "credit";
  const billTypeHeader = isCreditBill ? "CREDIT BILL" : "CASH BILL";

  const resolveBillOutlet = () => {
    const raw = String(
      (data && (data.outlet_code || data.outletCode || data.outlet)) || ""
    ).trim().toUpperCase();
    if (raw === "OLET002" || raw === "2" || raw.includes("OLET002") || raw.includes("OP PHARMACY")) return "OLET002";
    if (raw === "OLET001" || raw === "1" || raw.includes("OLET001") || raw.includes("IP PHARMACY")) return "OLET001";

    // If outlet_code not stored on data, resolve from bill number prefix (262701 = OLET001, 262702 = OLET002)
    const bNum = String(billNo || (data && (data.bill_no || data.bill_number)) || "").trim();
    if (bNum.length >= 6) {
      const codePart = bNum.slice(4, 6);
      if (codePart === "02") return "OLET002";
      if (codePart === "01") return "OLET001";
    }

    const localOut = String(localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code") || "").trim().toUpperCase();
    if (localOut.includes("OLET002") || localOut === "2" || localOut.includes("OP PHARMACY")) return "OLET002";
    return "OLET001";
  };

  const resolvedOutlet = resolveBillOutlet();
  // Display dynamically based on stored outlet_code:
  // outlet_code === "OLET002" -> PHARMACY OP GST INVOICE (DL NO : TN/SLE/20/01109)
  // outlet_code === "OLET001" -> PHARMACY IP GST INVOICE (DL NO : TN/SLE/20/01107)
  const isOpPharmacy = resolvedOutlet === "OLET002";
  const invoiceHeaderTitle = isOpPharmacy ? "PHARMACY OP GST INVOICE" : "PHARMACY IP GST INVOICE";
  const dlNumber = isOpPharmacy
    ? "DL NO : TN/SLE/20/01109"
    : "DL NO : TN/SLE/20/01107";

  const formatCurrency = (val) => {
    const num = Number(val || 0);
    return isNaN(num) ? "0.00" : num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const extractDate = (raw) => formatBillDate(raw);
  const extractTime = (raw) => formatBillTime(raw);

  // ✅ Filter out deleted medicines (single source of truth)
  const rawActive = filterActiveMedicines(medicines);
  const isEstimate = String(data?.billing_status || "").toLowerCase() === "estimate" || Boolean(data?.estimate_no);
  const activeMedicines = !isEstimate
    ? rawActive.filter((m) => {
        if (m.deleted_is || m.is_deleted || m.is_active === false) return false;
        const dQty = (m.dispatched_qty !== undefined && m.dispatched_qty !== null && m.dispatched_qty !== "") ? Number(m.dispatched_qty) : null;
        const bQty = (m.billed_qty !== undefined && m.billed_qty !== null && m.billed_qty !== "") ? Number(m.billed_qty) : null;
        if (dQty !== null) return dQty > 0;
        if (bQty !== null) return bQty > 0;
        if (m.save_later || m.is_save_later) return false;
        return Number(m.qty || m.quantity || 0) > 0;
      })
    : rawActive;

  // Calculate Gross Total: strictly honor stored DB total_amount if available, fallback to computed
  const computedGross = activeMedicines.reduce((sum, m) => {
    const dQty = (m.dispatched_qty !== undefined && m.dispatched_qty !== null && m.dispatched_qty !== "") ? Number(m.dispatched_qty) : null;
    const bQty = (m.billed_qty !== undefined && m.billed_qty !== null && m.billed_qty !== "") ? Number(m.billed_qty) : null;
    const q = dQty !== null && dQty > 0 ? dQty : (bQty !== null && bQty > 0 ? bQty : Number(m.quantity || m.qty || 0));
    const p = Number(m.mrp || m.price || 0);
    return sum + (q * p);
  }, 0);
  const dbTotal = Number(totalAmount || (data && (data.total_amount || data.totalAmount)) || 0);
  const grossTotal = dbTotal > 0 ? dbTotal : (computedGross > 0 ? computedGross : 0);

  // Total CGST and SGST directly from DB values (scaling unit to line amount if needed)
  const totalCgstAmt = activeMedicines.reduce((sum, m) => {
    const pricing = calculateMedicinePricing(m);
    const v = Number(m.CGST_Amt !== undefined ? m.CGST_Amt : (m.cgst_amount ?? pricing.cgstAmt));
    return sum + (isNaN(v) ? 0 : v);
  }, 0);

  const totalSgstAmt = activeMedicines.reduce((sum, m) => {
    const pricing = calculateMedicinePricing(m);
    const v = Number(m.SGST_Amt !== undefined ? m.SGST_Amt : (m.sgst_amount ?? pricing.sgstAmt));
    return sum + (isNaN(v) ? 0 : v);
  }, 0);

  const totalTaxAmt = totalCgstAmt + totalSgstAmt;

  // Item discount sum (product discount + GST savings on MRP)
  const computedItemDisc = activeMedicines.reduce((sum, m) => {
    const pricing = calculateMedicinePricing(m);
    return sum + pricing.totalDiscountOnMrp;
  }, 0);

  const itemDiscountSum = Number(totalItemDiscount) || computedItemDisc;
  const baseForOverall = Math.max(0, grossTotal - itemDiscountSum);
  const overallDiscAmt = overallDiscountType === "amount"
    ? parseFloat(overallDiscountValue || 0)
    : baseForOverall * (parseFloat(overallDiscountValue || 0) / 100);

  const totalDiscount = Math.max(
    0,
    itemDiscountSum + overallDiscAmt,
    Number(data?.totalDiscount || 0),
    Number(data?.discount_amount || 0),
    Number(data?.discount || 0)
  );

  const expectedNet = Math.max(0, grossTotal - totalDiscount);
  // ✅ Direct DB amount: What is stored in the database MUST display on the print bill
  const rawNet = Number(netAmount || (data && (data.net_amount || data.netAmount)) || 0);
  const calculatedNet = rawNet > 0 ? Math.round(rawNet) : Math.round(expectedNet);

  const totalItemDiscPct = activeMedicines.reduce((sum, m) => {
    const dVal = parseFloat(m.discount_value ?? m.discount ?? (m.discount_percent !== "%" ? m.discount_percent : 0) ?? 0);
    return sum + (isNaN(dVal) ? 0 : dVal);
  }, 0);
  const overallDiscPct = (overallDiscountType === "percent")
    ? (parseFloat(overallDiscountValue || 0) || 0)
    : 0;
  const totalDiscPct = totalItemDiscPct + overallDiscPct;
  const pctLabel = totalDiscPct > 0
    ? ` (${totalDiscPct % 1 === 0 ? totalDiscPct.toFixed(0) : totalDiscPct.toFixed(2).replace(/\.?0+$/, "")}%)`
    : "";

  const resolvedRoundOff = Number(round_off || (data && (data.round_off ?? data.roundOff)) || 0);

  const medicinePages = chunkMedicinesForPrint(activeMedicines);
  const totalPages = medicinePages.length;

  const renderMedicineRow = (m) => {
    const dQty = (m.dispatched_qty !== undefined && m.dispatched_qty !== null && m.dispatched_qty !== "" && !isNaN(Number(m.dispatched_qty))) ? Number(m.dispatched_qty) : null;
    const bQty = (m.billed_qty !== undefined && m.billed_qty !== null && m.billed_qty !== "" && !isNaN(Number(m.billed_qty))) ? Number(m.billed_qty) : null;
    const effQty = dQty !== null && dQty > 0 ? dQty : (bQty !== null && bQty > 0 ? bQty : null);
    const pricing = calculateMedicinePricing(m, effQty);
    const rate = Number(m.mrp !== undefined && Number(m.mrp) > 0 ? m.mrp : pricing.mrp);
    const qty = Number(m.qty !== undefined ? m.qty : (m.quantity ?? pricing.qty));
    const displayQty = effQty !== null ? effQty : qty;
    const cgstRate = Number(m.CGST_Percentage !== undefined ? m.CGST_Percentage : pricing.cgstRate);
    const sgstRate = Number(m.SGST_Percentage !== undefined ? m.SGST_Percentage : pricing.sgstRate);
    const totalGstPct = cgstRate + sgstRate;
    const baseRate = totalGstPct > 0 ? (rate / (1 + totalGstPct / 100)) : rate;
    const rawC = Number(m.CGST_Amt !== undefined ? m.CGST_Amt : (m.cgst_amount ?? pricing.cgstAmt));
    const rawS = Number(m.SGST_Amt !== undefined ? m.SGST_Amt : (m.sgst_amount ?? pricing.sgstAmt));
    const cgstAmt = (displayQty > 1 && rawC > 0 && Math.abs(rawC * displayQty - pricing.cgstAmt) < Math.abs(rawC - pricing.cgstAmt) - 0.05)
      ? (rawC * displayQty)
      : rawC;
    const sgstAmt = (displayQty > 1 && rawS > 0 && Math.abs(rawS * displayQty - pricing.sgstAmt) < Math.abs(rawS - pricing.sgstAmt) - 0.05)
      ? (rawS * displayQty)
      : rawS;
    const lineTotal = Number(m.total !== undefined && Number(m.total) > 0 ? m.total : pricing.lineTotal);
    const itemDiscAmt = Number(m.discount_amount !== undefined ? m.discount_amount : (pricing.totalDiscountOnMrp > 0 ? pricing.totalDiscountOnMrp : 0));

    return `
      <tr>
        <td style="font-weight: 500; text-align: left; padding: 2px 4px; max-width: 150px; word-break: break-word; line-height: 1.2;">${m.name || m.item_name || m.medicine_name || "—"}</td>
        <td style="text-align: center; padding: 2px 3px; white-space: nowrap;">${m.hsn_code || m.hsn || "—"}</td>
        <td style="text-align: center; padding: 2px 3px; white-space: nowrap;">${m.batch_number || m.batch || "—"}</td>
        <td style="text-align: center; padding: 2px 3px; white-space: nowrap;">${formatExpiryDate(m.expiry_date || m.expiry)}</td>
        <td style="text-align: center; font-weight: 700; padding: 2px 3px;">${displayQty}</td>
        <td style="text-align: right; padding: 2px 4px; white-space: nowrap;">${rate.toFixed(2)}</td>
        <td style="text-align: right; padding: 2px 4px; white-space: nowrap;">${baseRate.toFixed(2)}</td>
        <td style="text-align: center; padding: 2px 3px;">${cgstRate}</td>
        <td style="text-align: right; padding: 2px 3px; white-space: nowrap;">${cgstAmt.toFixed(2)}</td>
        <td style="text-align: center; padding: 2px 3px;">${sgstRate}</td>
        <td style="text-align: right; padding: 2px 3px; white-space: nowrap;">${sgstAmt.toFixed(2)}</td>
        <td style="text-align: right; padding: 2px 4px; white-space: nowrap; font-weight: 600;">${itemDiscAmt.toFixed(2)}</td>
        <td style="text-align: right; font-weight: 700; color: #111; padding: 2px 4px; white-space: nowrap;">${lineTotal.toFixed(2)}</td>
      </tr>
    `;
  };

  const pagesHtml = medicinePages.map((pageMeds, pageIdx) => {
    const isLastPage = pageIdx === totalPages - 1;
    const pageRowsHtml = pageMeds.map(renderMedicineRow).join("");

    return `
    <div class="bill-page">
      ${pageIdx === 0 ? `
      <!-- Top Header: Logo on left, Hospital details directly next to it -->
      <div style="display: flex; align-items: center; gap: 14px; padding-bottom: 3px;">
        <img src="${SummaryHead}" alt="Shanmuga Hospital Limited" style="max-height: 48px; object-fit: contain;" onerror="this.style.display='none'" />
        <div style="flex: 1;">
          <div style="font-size: 15px; font-weight: 800; color: #005b8e; letter-spacing: 0.5px; text-transform: uppercase;">
            SHANMUGA HOSPITAL LIMITED
          </div>
          <div style="font-size: 11px; color: #222; margin-top: 1px;">
            51/24.Saradha College Road, Salem - 636007
          </div>
          <div style="font-size: 11px; color: #222;">
            Ph No: 04272706666
          </div>
        </div>
        ${totalPages > 1 ? `
        <div style="text-align: right;">
          <span style="display: inline-block; font-size: 10.5px; font-weight: 700; color: #005b8e; background: #e0f2fe; padding: 2px 8px; border-radius: 4px; border: 1px solid #bae6fd;">
            Page ${pageIdx + 1} of ${totalPages}
          </span>
        </div>` : ""}
      </div>

      <!-- Divider Line -->
      <div class="divider"></div>

      <!-- DL NO, CIN on left | Duplicate & Bill Type in Center | GST NO, Invoice Type on Right -->
      <div style="display: flex; justify-content: space-between; align-items: flex-end; font-size: 11px; font-weight: 600; line-height: 1.35; padding: 2px 0;">
        <div>
          <div>${dlNumber}</div>
          <div>CIN : L85110TZ2020PLC033974</div>
        </div>
        <div style="text-align: center;">
          ${isDuplicate ? `<div style="font-size: 11px; font-style: italic; color: #333; font-weight: 700;">*** Duplicate ***</div>` : ""}
          <div style="font-weight: 800; font-size: 11px; letter-spacing: 0.5px;">${billTypeHeader}</div>
        </div>
        <div style="text-align: right;">
          <div style="font-weight: 800; font-size: 12.5px; color: #111;">${invoiceHeaderTitle}</div>
          <div style="display: flex; justify-content: flex-end;">
            <span>GST NO : 33ABDCS8326A1ZP</span>
          </div>
        </div>
      </div>

      <!-- Divider Line -->
      <div class="divider"></div>

      <!-- Patient & Bill Details -->
      <div style="display: flex; justify-content: space-between; gap: 20px; font-size: 11.5px; padding: 2px 0 3px 0;">
        <div style="flex: 1.15; display: grid; grid-template-columns: 82px 10px 1fr; row-gap: 2px; align-items: baseline;">
          <span style="color: #222;">Patient</span><span>:</span><span style="font-weight: 700;">${patientName}</span>
          <span style="color: #222;">UHID No</span><span>:</span><span>${resolvedUhid}</span>
          ${inpatientNo ? `<span style="color: #222;">IP Number</span><span>:</span><span>${inpatientNo}</span>` : ""}
          <span style="color: #222;">Doctor</span><span>:</span><span>${doctorName}</span>
        </div>

        <div style="flex: 0.85; display: grid; grid-template-columns: 72px 10px 1fr; row-gap: 2px; align-items: baseline;">
          <span style="color: #222;">Bill No</span><span>:</span><span style="font-weight: 700;">${billNo}</span>
          <span style="color: #222;">Date</span><span>:</span><span>${extractDate(billDate)} &nbsp;&nbsp; ${extractTime(billDate)}</span>
          ${resolvedRoom ? `<span style="color: #222;">Room</span><span>:</span><span>${resolvedRoom}</span>` : ""}
          ${resolvedInsurance ? `<span style="color: #222;">Insurance</span><span>:</span><span>${resolvedInsurance}</span>` : ""}
        </div>
      </div>` : `
      <!-- Subsequent Page Continuation Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 2px 0 4px 0; border-bottom: 1px solid #111; margin-bottom: 4px; font-size: 11px;">
        <span><strong>Patient:</strong> ${patientName} &nbsp;|&nbsp; <strong>Bill No:</strong> ${billNo}</span>
        <span style="font-size: 10.5px; font-weight: 700; color: #005b8e; background: #e0f2fe; padding: 2px 8px; border-radius: 4px; border: 1px solid #bae6fd;">
          Page ${pageIdx + 1} of ${totalPages} (Continued)
        </span>
      </div>`}

      <!-- Medicines Table -->
      <table class="bill-table">
        <thead>
          <tr style="border-top: 1px solid #111;">
            <th rowspan="2" style="text-align: left; padding: 3px 4px; width: 150px;">Particulars</th>
            <th rowspan="2" style="width: 58px; text-align: center; padding: 3px;">HSN Code</th>
            <th rowspan="2" style="width: 62px; text-align: center; padding: 3px;">Batch</th>
            <th rowspan="2" style="width: 52px; text-align: center; padding: 3px;">Expiry</th>
            <th rowspan="2" style="width: 32px; text-align: center; padding: 3px;">Qty</th>
            <th rowspan="2" style="width: 50px; text-align: right; padding: 3px 4px;">MRP</th>
            <th rowspan="2" style="width: 52px; text-align: right; padding: 3px 4px;">Rate</th>
            <th colspan="2" style="text-align: center; padding: 2px 3px; border-bottom: 1px solid #888;">CGST</th>
            <th colspan="2" style="text-align: center; padding: 2px 3px; border-bottom: 1px solid #888;">SGST</th>
            <th rowspan="2" style="width: 50px; text-align: right; padding: 3px 4px;">Disc Amt</th>
            <th rowspan="2" style="width: 62px; text-align: right; padding: 3px 4px;">Amount</th>
          </tr>
          <tr style="border-bottom: 1px solid #111;">
            <th style="width: 28px; text-align: center; padding: 2px 3px;">%</th>
            <th style="width: 42px; text-align: right; padding: 2px 3px;">Amt</th>
            <th style="width: 28px; text-align: center; padding: 2px 3px;">%</th>
            <th style="width: 42px; text-align: right; padding: 2px 3px;">Amt</th>
          </tr>
        </thead>
        <tbody style="border-bottom: ${isLastPage ? '1px solid #111' : 'none'};">
          ${pageRowsHtml}
        </tbody>
      </table>

      <!-- Continuation indicator OR Totals & Footer -->
      ${!isLastPage ? `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 4px 2px; margin-top: auto; font-size: 11px; font-style: italic; color: #444;">
        <span>Continued on Page ${pageIdx + 2}...</span>
        <span style="font-weight: 700; font-style: normal; color: #005b8e;">Page ${pageIdx + 1} of ${totalPages}</span>
      </div>
      ` : `
      <!-- Totals & Payment -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-top: 4px;">
        <div style="font-size: 11px; color: #111; line-height: 1.35; max-width: 360px; padding-top: 2px;">
          <span style="font-weight: 700;">Rupees in Words:</span>
          <div style="font-style: italic; font-weight: 600; color: #1e293b; text-transform: capitalize; margin-top: 1px;">
            ${numberToWords(calculatedNet)}
          </div>
        </div>

        <table style="border-collapse: collapse; margin-left: auto; font-size: 11.5px;">
          <tbody>
            <tr>
              <td style="padding: 1.5px 12px 1.5px 0; text-align: right; font-weight: 700; white-space: nowrap;">Total CGST Amt :</td>
              <td style="padding: 1.5px 0; text-align: right; font-weight: 700; min-width: 72px;">${formatCurrency(totalCgstAmt)}</td>
            </tr>
            <tr>
              <td style="padding: 1.5px 12px 1.5px 0; text-align: right; font-weight: 700; white-space: nowrap;">Total SGST Amt :</td>
              <td style="padding: 1.5px 0; text-align: right; font-weight: 700; min-width: 72px;">${formatCurrency(totalSgstAmt)}</td>
            </tr>
            <tr>
              <td style="padding: 1.5px 12px 1.5px 0; text-align: right; font-weight: 700; white-space: nowrap;">Total :</td>
              <td style="padding: 1.5px 0; text-align: right; font-weight: 700; min-width: 72px;">${formatCurrency(grossTotal)}</td>
            </tr>
            ${itemDiscountSum > 0 && overallDiscAmt > 0 ? `
            <tr>
              <td style="padding: 1.5px 12px 1.5px 0; text-align: right; font-weight: 700; white-space: nowrap;">Item Disc Amt :</td>
              <td style="padding: 1.5px 0; text-align: right; font-weight: 700; min-width: 72px;">${formatCurrency(itemDiscountSum)}</td>
            </tr>
            <tr>
              <td style="padding: 1.5px 12px 1.5px 0; text-align: right; font-weight: 700; white-space: nowrap;">Overall Disc Amt :</td>
              <td style="padding: 1.5px 0; text-align: right; font-weight: 700; min-width: 72px;">${formatCurrency(overallDiscAmt)}</td>
            </tr>
            <tr>
              <td style="padding: 1.5px 12px 1.5px 0; text-align: right; font-weight: 700; white-space: nowrap;">Total Discount :</td>
              <td style="padding: 1.5px 0; text-align: right; font-weight: 700; min-width: 72px;">${formatCurrency(totalDiscount || 0)}</td>
            </tr>
            ` : `
            <tr>
              <td style="padding: 1.5px 12px 1.5px 0; text-align: right; font-weight: 700; white-space: nowrap;">
                ${totalDiscount > 0 ? "Discount Amt :" : "Discount :"}
              </td>
              <td style="padding: 1.5px 0; text-align: right; font-weight: 700; min-width: 72px;">${formatCurrency(totalDiscount || 0)}</td>
            </tr>
            `}
            <tr>
              <td style="padding: 2.5px 12px 2.5px 0; text-align: right; font-weight: 800; font-size: 12.5px; white-space: nowrap;">Net Amount (Payable) :</td>
              <td style="padding: 2.5px 0; text-align: right; font-weight: 800; font-size: 12.5px; min-width: 72px;">${formatCurrency(calculatedNet)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Divider Line Above Footer -->
      <div class="divider" style="margin-top: 4px; margin-bottom: 3px;"></div>

      <!-- Footer: E & OE on left, Prepared by, Goods once sold in center, Sign on right -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; font-size: 11px; padding: 2px 0;">
        <div style="font-weight: 700; width: 75px;">E &amp; OE</div>
        <div style="text-align: left; width: 180px;">Prepared by : ${employeeName || "—"}</div>
        <div style="text-align: center; flex: 1; font-style: italic; color: #222;">"Goods once sold will not taken back"</div>
        <div style="text-align: right; width: 140px;">(Sign-pharmacist)</div>
      </div>
      `}
    </div>
    `;
  }).join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title></title>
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
      color: #111;
      background: #ffffff;
      font-size: 11.5px;
      line-height: 1.35;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .bill-page {
      width: 100%;
      max-width: 198mm;
      margin: 0 auto;
      padding: 3mm 4mm;
      background: #ffffff;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      box-sizing: border-box;
    }
    .bill-page:last-child {
      page-break-after: auto;
      break-after: auto;
    }
    .divider {
      border-top: 1px solid #111;
      margin: 3px 0;
    }
    .bill-table {
      width: 100%;
      border-collapse: collapse;
      margin: 2px 0;
      font-size: 11px;
    }
    .bill-table th {
      color: #111;
      font-weight: 700;
      font-size: 10.5px;
      padding: 3px 4px;
      background: #fff;
    }
    .bill-table td {
      padding: 2.5px 4px;
      vertical-align: middle;
      font-size: 11px;
      border: none;
    }
    .bill-table tr {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    @media print {
      html, body {
        width: 210mm;
        margin: 0;
        padding: 0;
        background: #fff;
      }
      .bill-page {
        border: none;
        padding: 0;
        margin: 0 auto;
        width: 100%;
        page-break-after: always;
        break-after: page;
      }
      .bill-page:last-child {
        page-break-after: auto;
        break-after: auto;
      }
    }
  </style>
</head>
<body>
  ${pagesHtml}
</body>
</html>`;
};

const Pharmacy = ({ estimateToLoad, onEstimateLoaded, billToEdit, onBillEditLoaded, wardRequestToLoad, onWardRequestLoaded, prescriptionToLoad, onPrescriptionLoaded, onEstimateSaved, onBillSaved }) => {
  const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

  const selectedBranch = localStorage.getItem("selected_branch") || "";


  const [medicines, setMedicines] = useState([]);
  const [stockLoading, setStockLoading] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [billTypes, setBillTypes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [addedMedicines, setAddedMedicines] = useState([]);
  const addedMedicinesRef = useRef([]);
  addedMedicinesRef.current = addedMedicines;
  const [deletedMedicines, setDeletedMedicines] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [selectedBatchItem, setSelectedBatchItem] = useState(null);
  const [highlightedBatchIndex, setHighlightedBatchIndex] = useState(0);
  const [batchShowNilStock, setBatchShowNilStock] = useState(false);
  const [selectedBatches, setSelectedBatches] = useState([]);
  const batchRowRefs = useRef([]);
  const [selectedMedicines, setSelectedMedicines] = useState([]);
  const [filteredModalMedicines, setFilteredModalMedicines] = useState([]);
  const [doctor_names, setdoctor_names] = useState([]);
  const [lastBilled, setLastBilled] = useState(null);
  const [modalSearch, setModalSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [qtyErrors, setQtyErrors] = useState({});
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState(() => {
    const selectedOutlet = String(localStorage.getItem("selected_outlet") || "").trim().toUpperCase();
    return selectedOutlet === "OLET001" ? "credit" : "cash";
  });
  const [pendingBillIntent, setPendingBillIntent] = useState(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printBillData, setPrintBillData] = useState(null);
  const [showNilStock, setShowNilStock] = useState(false);
  const [modalPage, setModalPage] = useState(1);
  const MODAL_PAGE_SIZE = 9;

  // Active highlighted row index in Medicine Selection Window
  const [highlightedModalIndex, setHighlightedModalIndex] = useState(0);

  // Refs for Step sequence navigation:
  // Step 2: Medicine Search Box -> Step 3: Medicine Selection Window -> Step 4: Quantity Selection Area
  const medicineSearchInputRef = useRef(null);
  const modalSearchInputRef = useRef(null);
  const modalRowRefs = useRef([]);
  const qtyInputRefs = useRef({});
  const pendingFocusIndexRef = useRef(null);
  const modalOpenedAtRef = useRef(0);
  // Automatically focus the Medicine Search Box
  const focusMedicineSearch = useCallback(() => {
    const doFocus = () => {
      if (medicineSearchInputRef.current) {
        medicineSearchInputRef.current.focus();
        if (typeof medicineSearchInputRef.current.select === "function") {
          medicineSearchInputRef.current.select();
        }
      }
    };
    doFocus();
    const t1 = setTimeout(doFocus, 30);
    const t2 = setTimeout(doFocus, 100);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // Initial cursor focus in Medicine Search Box on mount
  useEffect(() => {
    focusMedicineSearch();
  }, [focusMedicineSearch]);



  // Backend returns item-grouped entries (`items`) with overall `available_stock` and consolidated `batches`.
  // Keep direct passthrough when already grouped by backend, with fallback grouping for flat rows.
  const groupedMedicines = useMemo(() => {
    if (!medicines || medicines.length === 0) return [];
    if (medicines.every((m) => m.is_backend_grouped && Array.isArray(m.batches))) {
      return medicines;
    }
    const map = new Map();
    for (const m of medicines) {
      const groupKey = String(m.item_id || m.name || "").trim().toLowerCase();
      const batchKey = String(m.batch_number || "N/A").trim().toUpperCase();
      const mStock = Number(m.available_stock != null ? m.available_stock : (m.total_stock || 0));

      if (!map.has(groupKey)) {
        map.set(groupKey, {
          ...m,
          groupKey,
          batches: [{ ...m, available_stock: mStock, total_stock: Number(m.total_stock || mStock), is_nil_stock: mStock <= 0 }],
          total_available_stock: mStock,
          min_mrp: Number(m.mrp || 0),
          max_mrp: Number(m.mrp || 0),
        });
      } else {
        const g = map.get(groupKey);
        g.total_available_stock += mStock;
        const mrp = Number(m.mrp || 0);
        if (mrp < g.min_mrp) g.min_mrp = mrp;
        if (mrp > g.max_mrp) g.max_mrp = mrp;
        if (m.high_risk) g.high_risk = true;
        if (m.look_alike) g.look_alike = true;
        if (m.sound_alike) g.sound_alike = true;

        // Consolidate identical batch_number within this item
        const existingBatch = g.batches.find(
          (b) => String(b.batch_number || "N/A").trim().toUpperCase() === batchKey
        );
        if (existingBatch) {
          existingBatch.available_stock = Number(existingBatch.available_stock || 0) + mStock;
          existingBatch.total_stock = Number(existingBatch.total_stock || 0) + Number(m.total_stock || mStock);
          if ((!existingBatch.mrp || Number(existingBatch.mrp) === 0) && m.mrp) {
            existingBatch.mrp = m.mrp;
          }
          if ((!existingBatch.price || Number(existingBatch.price) === 0) && m.price) {
            existingBatch.price = m.price;
          }
          if ((!existingBatch.expiry_date || existingBatch.expiry_date === "N/A") && m.expiry_date) {
            existingBatch.expiry_date = m.expiry_date;
          }
          existingBatch.is_nil_stock = existingBatch.available_stock <= 0;
        } else {
          g.batches.push({
            ...m,
            available_stock: mStock,
            total_stock: Number(m.total_stock || mStock),
            is_nil_stock: mStock <= 0,
          });
        }
      }
    }

    return Array.from(map.values()).map((g) => {
      // Sort batches: active batches with available stock > 0 first, then by earliest expiry (FEFO)
      g.batches.sort((a, b) => {
        const sA = Number(a.available_stock || a.total_stock || 0) > 0 ? 0 : 1;
        const sB = Number(b.available_stock || b.total_stock || 0) > 0 ? 0 : 1;
        if (sA !== sB) return sA - sB;
        const dA = a.expiry_date ? new Date(a.expiry_date).getTime() : Infinity;
        const dB = b.expiry_date ? new Date(b.expiry_date).getTime() : Infinity;
        return dA - dB;
      });

      const inStockBatches = g.batches.filter((b) => {
        const s = b.available_stock != null ? Number(b.available_stock) : Number(b.total_stock ?? 0);
        return s > 0;
      });
      const positiveStock = inStockBatches.reduce((sum, b) => {
        const s = b.available_stock != null ? Number(b.available_stock) : Number(b.total_stock ?? 0);
        return sum + s;
      }, 0);
      const isNil = inStockBatches.length === 0;
      // Resolve direct MRP from current in-stock batch (or primary batch)
      const primaryBatch = inStockBatches[0] || g.batches[0] || g;
      const directMrp = Number(primaryBatch.mrp || g.mrp || 0);

      return {
        ...g,
        mrp: directMrp,
        available_stock: isNil ? g.total_available_stock : positiveStock,
        is_nil_stock: isNil,
        batch_count: isNil ? g.batches.length : inStockBatches.length,
        mrp_display: `₹${directMrp.toFixed(2)}`,
      };
    });
  }, [medicines]);

  // Modal medicine data calculations (memoized so handlers can access safely)
  const modalSourceList = groupedMedicines;
  const nilStockCount = useMemo(() => {
    return (modalSourceList || []).filter((m) => m.is_nil_stock).length;
  }, [modalSourceList]);

  const visibleModalMedicines = useMemo(() => {
    const list = modalSourceList || [];
    const q = modalSearch.trim().toLowerCase();
    const stockFiltered = showNilStock
      ? list.filter((m) => m.is_nil_stock || Number(m.available_stock) <= 0)
      : list.filter((m) => !m.is_nil_stock && (Number(m.available_stock) > 0 || Number(m.total_stock) > 0));

    if (!q) {
      return stockFiltered;
    }

    // Helper to clean common medicine dose-form prefixes (e.g., "TAB DOLO" -> "DOLO")
    const cleanFormPrefix = (str) =>
      str.replace(/^(tab\.|tab|inj\.|inj|syp\.|syp|cap\.|cap|drop\.|drops|oint\.|cream|susp\.|susp|gel)\s+/i, "");

    // 1. First, filter items whose medicine name starts with q (or clean name / any word in name starts with q)
    const startsWithMatches = stockFiltered.filter((m) => {
      const rawName = (m.name || "").trim().toLowerCase();
      if (!rawName) return false;
      if (rawName.startsWith(q)) return true;

      const cleaned = cleanFormPrefix(rawName);
      if (cleaned.startsWith(q)) return true;

      // Also match if any individual word in the medicine name starts with q (e.g. "DOLO 650" or "TAB DOLO")
      const words = rawName.split(/[\s\-_/]+/);
      return words.some((w) => w.startsWith(q));
    });

    // If items starting with q are present, return them with direct name matches first
    if (startsWithMatches.length > 0) {
      return startsWithMatches.sort((a, b) => {
        const nameA = (a.name || "").trim().toLowerCase();
        const nameB = (b.name || "").trim().toLowerCase();

        const aStartsDirect = nameA.startsWith(q);
        const bStartsDirect = nameB.startsWith(q);
        if (aStartsDirect && !bStartsDirect) return -1;
        if (!aStartsDirect && bStartsDirect) return 1;

        const cleanAStarts = cleanFormPrefix(nameA).startsWith(q);
        const cleanBStarts = cleanFormPrefix(nameB).startsWith(q);
        if (cleanAStarts && !cleanBStarts) return -1;
        if (!cleanAStarts && cleanBStarts) return 1;

        return nameA.localeCompare(nameB);
      });
    }

    // Fallback: If no medicine names start with q, check if composition or batch starts with q
    const fallbackMatches = stockFiltered.filter((m) => {
      const comp = (m.chemical_composition || m.composition_name || "").trim().toLowerCase();
      const matchComp = comp.startsWith(q) || comp.split(/[\s\-_/]+/).some((w) => w.startsWith(q));
      const matchBatch = (m.batches || []).some((b) => (b.batch_number || "").trim().toLowerCase().startsWith(q));
      return matchComp || matchBatch;
    });

    return fallbackMatches.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  }, [modalSourceList, showNilStock, modalSearch]);

  const modalTotalPages = Math.max(1, Math.ceil(visibleModalMedicines.length / MODAL_PAGE_SIZE));
  const safeModalPage = Math.min(modalPage, modalTotalPages);
  const displayedModalMedicines = useMemo(() => {
    return visibleModalMedicines.slice(
      (safeModalPage - 1) * MODAL_PAGE_SIZE,
      safeModalPage * MODAL_PAGE_SIZE
    );
  }, [visibleModalMedicines, safeModalPage, MODAL_PAGE_SIZE]);

  // Batch modal filtering & counts
  const allBatchesForModal = useMemo(() => {
    return selectedBatchItem?.batches || [];
  }, [selectedBatchItem]);

  const nilBatchesCount = useMemo(() => {
    return allBatchesForModal.filter((b) => {
      const stock = b.available_stock != null ? Number(b.available_stock) : Number(b.total_stock ?? 0);
      return stock <= 0;
    }).length;
  }, [allBatchesForModal]);

  const availableBatchesCount = useMemo(() => {
    return allBatchesForModal.filter((b) => {
      const stock = b.available_stock != null ? Number(b.available_stock) : Number(b.total_stock ?? 0);
      return stock > 0;
    }).length;
  }, [allBatchesForModal]);

  const visibleBatchesForModal = useMemo(() => {
    if (!selectedBatchItem) return [];
    const list = selectedBatchItem.batches || [];
    if (batchShowNilStock) {
      // When List the Nil Stock is checked in batch modal, display only nil-stock batches
      return list.filter((b) => {
        const stock = b.available_stock != null ? Number(b.available_stock) : Number(b.total_stock ?? 0);
        return stock <= 0;
      });
    } else {
      // Normal mode: Display strictly batches with stock > 0 (hide 0-stock batches)
      return list.filter((b) => {
        const stock = b.available_stock != null ? Number(b.available_stock) : Number(b.total_stock ?? 0);
        return stock > 0;
      });
    }
  }, [selectedBatchItem, batchShowNilStock]);

  // billingType is set internally based on which button is clicked:
  // "Estimate" when Save Estimate is clicked, "Direct" when Save Bill is clicked
  const [billingType, setBillingType] = useState("Direct");

  // loaded estimate tracking (for convert flow)
  const [loadedEstimateNo, setLoadedEstimateNo] = useState(null);

  // UHID Search Modal
  const [showUHIDModal, setShowUHIDModal] = useState(false);
  const [uhidModalTitle, setUhidModalTitle] = useState("Select Patient");
  const [uhidSearchInput, setUhidSearchInput] = useState("");
  const [uhidNamePhone, setUhidNamePhone] = useState("");
  const [uhidSearchResults, setUhidSearchResults] = useState([]);
  const [uhidSearchLoading, setUhidSearchLoading] = useState(false);
  const [admissionStatusMap, setAdmissionStatusMap] = useState({});
  const [filterAdmissionOnly, setFilterAdmissionOnly] = useState(false);

  const isPatientAdmitted = useCallback((p) => {
    if (!p) return false;
    const uhidNo = p.uhid || p.UHID || "";
    const admInfo = admissionStatusMap[uhidNo];
    if (admInfo !== undefined && admInfo.admitted !== undefined) {
      return Boolean(admInfo.admitted);
    }
    if (typeof p.is_admitted === "boolean") {
      return p.is_admitted;
    }
    const statusStr = String(p.admission_status || p.admissionStatus || "").toLowerCase();
    if (statusStr.includes("admitted") && !statusStr.includes("not")) {
      return true;
    }
    return Boolean(p.ip_number || p.inpatient_number || p.ipNumber);
  }, [admissionStatusMap]);

  // Count of admitted patients in the search results
  const admittedCount = useMemo(() => {
    return (uhidSearchResults || []).filter(p => isPatientAdmitted(p)).length;
  }, [uhidSearchResults, isPatientAdmitted]);

  // Live filter results inside modal by Name / Phone and Admission
  const displayedUhidResults = useMemo(() => {
    let list = uhidSearchResults || [];
    const np = (uhidNamePhone || "").trim().toLowerCase();
    if (np) {
      const npDigits = np.replace(/\D/g, "");
      list = list.filter(p => {
        const fullName = `${p.salutation || ""} ${p.firstName || ""} ${p.lastName || ""}`.toLowerCase();
        const rawPhone = String(p.mobilePhone || p.mobile || p.phone || p.mobileNumber || "");
        const phoneLower = rawPhone.toLowerCase();
        const phoneDigits = rawPhone.replace(/\D/g, "");
        const matchPhone = phoneLower.includes(np) || (npDigits.length >= 6 && phoneDigits.includes(npDigits));
        return fullName.includes(np) || matchPhone;
      });
    }
    if (filterAdmissionOnly) {
      list = list.filter(p => isPatientAdmitted(p));
    }
    return list;
  }, [uhidSearchResults, uhidNamePhone, filterAdmissionOnly, isPatientAdmitted]);

  // IP Number Search Modal
  const [showIPModal, setShowIPModal] = useState(false);
  const [ipSearchInput, setIpSearchInput] = useState("");
  const [ipSearchResults, setIpSearchResults] = useState([]);
  const [ipSearchLoading, setIpSearchLoading] = useState(false);

  // Overall discount state
  const [overallDiscountType, setOverallDiscountType] = useState("percent");
  const [overallDiscountValue, setOverallDiscountValue] = useState("");

  const [patientType, setPatientType] = useState("");
  const [insuranceName, setInsuranceName] = useState("");
  const [address, setAddress] = useState("");
  const [place, setPlace] = useState("");
  const [mobilePhone, setMobilePhone] = useState("");
  const [patientAge, setPatientAge] = useState("");
  const [admissionStatus, setAdmissionStatus] = useState("NOT ADMITTED");
  const [admissionRoomNo, setAdmissionRoomNo] = useState("");
  const [admissionDateTime, setAdmissionDateTime] = useState("");

  const [isEditMode, setIsEditMode] = useState(false);
  const [recordId, setRecordId] = useState(null);
  const [recordMongoId, setRecordMongoId] = useState(null);
  const [editReason, setEditReason] = useState("");
  const [isWardRequest, setIsWardRequest] = useState(false);
  const [wardDeleteModal, setWardDeleteModal] = useState(null);
  const [wardDeleteReason, setWardDeleteReason] = useState("");
  const [wardDeleteSubmitting, setWardDeleteSubmitting] = useState(false);

  const branch_code = localStorage.getItem("selected_branch");
  const outlet_code = localStorage.getItem("outlet_code");
  console.log(outlet_code);

  const [formData, setFormData] = useState({
    uhid: "",
    inpatientNo: "",
    name: "",
    doctor_id: "",
    doctor_name: "",
    roomNo: "",
    insuranceName: "",
    billDate: "",
    billType: "",
    billTypeName: "",
    dob: "",
    cashier_id: localStorage.getItem("employeeId") || "",
    is_shanmuga360: false,
    order_ID: "",
  });

  // Auto-focus Medicine Search Box whenever patient details are autofilled/ready
  const prevAutofillKeyRef = useRef("");
  useEffect(() => {
    const key = `${formData.uhid || ""}_${formData.inpatientNo || ""}_${formData.name || ""}_${formData.doctor_id || formData.doctor_name || ""}`;
    if (key && key !== prevAutofillKeyRef.current) {
      prevAutofillKeyRef.current = key;
      if ((formData.doctor_id || formData.doctor_name) && (formData.uhid || formData.name || formData.inpatientNo)) {
        focusMedicineSearch();
      }
    }
  }, [formData.uhid, formData.inpatientNo, formData.name, formData.doctor_id, formData.doctor_name, focusMedicineSearch]);


  const resolveDoctorIdAndName = useCallback((docInput) => {
    if (!docInput) return { doctor_id: "", doctor_name: "" };
    const strVal = String(docInput).trim();
    if (!strVal) return { doctor_id: "", doctor_name: "" };

    // 1. Direct match on employeeId in doctor_names
    const matchById = doctor_names.find(d => String(d.employeeId) === strVal);
    if (matchById) {
      return { doctor_id: String(matchById.employeeId), doctor_name: matchById.employeeName };
    }

    // 2. Numeric ID check
    if (/^\d+$/.test(strVal)) {
      const matchNum = doctor_names.find(d => Number(d.employeeId) === Number(strVal));
      if (matchNum) {
        return { doctor_id: String(matchNum.employeeId), doctor_name: matchNum.employeeName };
      }
      return { doctor_id: strVal, doctor_name: "" };
    }

    // 3. Match by doctor name (robust token/clean matching)
    const getTokens = (name) => {
      if (!name) return [];
      const DEGREE_REGEX = /\b(dr|doctor|m\.?s\.?|m\.?d\.?|m\.?c\.?h\.?|m\.?b\.?b\.?s\.?|dnb|frcs|mrcp|facs|dm|da|dgo|dmrd|dch|ortho|cardio|neuro|gastro|surg|general|physician|surgeon|consultant|fellow|phd|bams|bhms)\b/gi;
      const withoutParens = String(name).replace(/\(.*?\)/g, " ");
      const withoutDegrees = withoutParens.replace(DEGREE_REGEX, " ");
      const cleaned = withoutDegrees.replace(/[^a-zA-Z0-9\s]/g, " ").toLowerCase();
      return cleaned.split(/\s+/).filter(t => t.length > 0);
    };

    const inputTokens = getTokens(strVal);
    const inputSig = inputTokens.filter(t => t.length > 1);

    if (inputTokens.length > 0) {
      let bestMatch = null;
      let bestScore = 0;

      for (const d of doctor_names) {
        const empName = d.employeeName || "";
        const empTokens = getTokens(empName);
        const empSig = empTokens.filter(t => t.length > 1);

        // Exact match of clean tokens
        if (empTokens.join(" ") === inputTokens.join(" ")) {
          return { doctor_id: String(d.employeeId), doctor_name: d.employeeName };
        }

        // Substring check
        const cleanEmpStr = empTokens.join("");
        const cleanInputStr = inputTokens.join("");
        if (cleanEmpStr && cleanInputStr && (cleanEmpStr.includes(cleanInputStr) || cleanInputStr.includes(cleanEmpStr))) {
          return { doctor_id: String(d.employeeId), doctor_name: d.employeeName };
        }

        // Token overlap check
        if (inputSig.length > 0 && empSig.length > 0) {
          const common = inputSig.filter(t => empSig.includes(t));
          if (common.length > 0) {
            const score = common.length / Math.max(inputSig.length, empSig.length);
            if (score > bestScore) {
              bestScore = score;
              bestMatch = d;
            }
          }
        }
      }

      if (bestMatch && bestScore >= 0.5) {
        return { doctor_id: String(bestMatch.employeeId), doctor_name: bestMatch.employeeName };
      }
    }

    return { doctor_id: strVal, doctor_name: strVal };
  }, [doctor_names]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "doctor_id") {
      const match = doctor_names.find((d) => String(d.employeeId) === String(value));
      const docName = match ? match.employeeName : "";
      setFormData((prev) => ({ ...prev, doctor_id: value, doctor_name: docName }));
      if (value) {
        focusMedicineSearch();
      }
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancelConfirm = () => {
    // Purely reset the form to a fresh page — never send any cancel payload or change any database status!
    resetForm();
    setTodayBillDate();
    setShowCancelModal(false);
    toast.info("Form cleared.", { autoClose: 1500, pauseOnHover: false });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(formData);
  };

  useEffect(() => {
    const fetchBillTypes = async () => {
      try {
        const activeOutlet =
          localStorage.getItem("selected_outlet") ||
          localStorage.getItem("outlet_code") ||
          "";
        const outletParam = activeOutlet
          ? `?outlet_code=${encodeURIComponent(activeOutlet)}`
          : "";
        const response = await apiRequest(
          `${HmsBaseUrl}get_pharmacy_BillType/${outletParam}`,
          "GET"
        );

        if (response.success && Array.isArray(response.data?.data)) {
          const data = response.data.data;
          setBillTypes(data);

          if (data.length > 0) {
            setFormData((prev) => ({
              ...prev,
              billType: data[0].bill_type,
              billName: data[0].bill_name,
              billTypeName: data[0].bill_name
            }));
          }
        } else {
          setBillTypes([]);
        }
      } catch (error) {
        console.error("Error fetching bill types:", error);
        setBillTypes([]);
      }
    };

    fetchBillTypes();
  }, [formData.uhid, isEditMode]);

  // UHID Modal: fetch all patients then filter client-side for partial UHID match
  const handleUHIDSearch = async (directUhidVal) => {
    const uhidVal = (directUhidVal !== undefined ? directUhidVal : uhidSearchInput).trim();
    const nameVal = uhidNamePhone.trim();

    // ✅ Require at least one search param
    if (!uhidVal && !nameVal) {
      toast.warning("Please enter a UHID or name to search.", { autoClose: 2000, pauseOnHover: false });
      return;
    }

    setUhidSearchLoading(true);
    try {
      let url = `${HmsBaseUrl}patient_details/`;
      const params = [];

      if (uhidVal) params.push(`uhid=${encodeURIComponent(uhidVal)}`);
      if (nameVal) params.push(`name=${encodeURIComponent(nameVal)}`);
      if (nameVal) params.push(`mobile=${encodeURIComponent(nameVal)}`);

      if (params.length > 0) url += `?${params.join("&")}`;

      const res = await apiRequest(url, "GET");
      const resBody = res.data || res;
      let results = Array.isArray(resBody?.data)
        ? resBody.data
        : Array.isArray(resBody)
          ? resBody
          : [];

      setUhidSearchResults(results);

      // Always show results in modal — let user pick, even if only 1 result
      if (results.length === 0) {
        toast.info("No patients found for the given UHID.", { autoClose: 2000, pauseOnHover: false });
      }
    } catch (err) {
      console.error("UHID search failed", err);
      setUhidSearchResults([]);
      toast.error("Search failed. Please try again.", { autoClose: 2000, pauseOnHover: false });
    } finally {
      setUhidSearchLoading(false);
    }
  };

  // Live trigger admissionstatus API for all patients in modal search results
  useEffect(() => {
    if (!showUHIDModal || !uhidSearchResults || uhidSearchResults.length === 0) return;

    // Pre-populate with values already provided by backend patient_details
    const initialMap = {};
    uhidSearchResults.forEach(p => {
      const u = p.uhid || p.UHID;
      if (u && typeof p.is_admitted === "boolean") {
        initialMap[u] = {
          admitted: p.is_admitted,
          consultingDoctor: p.consulting_doctor || "",
          ipNumber: p.ip_number || ""
        };
      }
    });
    if (Object.keys(initialMap).length > 0) {
      setAdmissionStatusMap(prev => ({ ...prev, ...initialMap }));
    }

    // Call admissionstatus API for each patient displayed in the modal to guarantee live status
    uhidSearchResults.forEach(async (p) => {
      const u = p.uhid || p.UHID;
      if (!u) return;
      try {
        const res = await apiRequest(`${HmsBaseUrl}admissionstatus/?uhid=${encodeURIComponent(u)}`, "GET");
        const body = res?.data || res;
        const isAdm = body?.admitted === true || body?.data?.is_admitted === true;
        const admData = body?.data || {};
        setAdmissionStatusMap(prev => ({
          ...prev,
          [u]: {
            admitted: isAdm,
            consultingDoctor: admData.consultingDoctor || admData.admittingDoctor || p.consulting_doctor || "",
            ipNumber: admData.ipNumber || admData.inpatient_number || p.ip_number || "",
            data: admData
          }
        }));
      } catch (err) {
        // preserve pre-populated state
      }
    });
  }, [showUHIDModal, uhidSearchResults, HmsBaseUrl]);

  // Search patient by UHID (from form UHID field or Enter key)
  const handleSearchByUhid = async (directVal) => {
    const val = (directVal !== undefined ? directVal : formData.uhid || "").trim();
    if (!val) {
      openUHIDModal();
      return;
    }

    setUhidSearchLoading(true);
    try {
      const res = await apiRequest(
        `${HmsBaseUrl}patient_details/?uhid=${encodeURIComponent(val)}`,
        "GET"
      );
      const resBody = res?.data || res;
      let results = Array.isArray(resBody?.data)
        ? resBody.data
        : Array.isArray(resBody)
          ? resBody
          : [];

      if (results.length === 0) {
        toast.info("No patient found for the given UHID.", { autoClose: 2000, pauseOnHover: false });
      } else if (results.length === 1) {
        handleUHIDSelect(results[0]);
        const pName = formatPatientName(results[0].salutation, results[0].firstName, results[0].lastName);
        toast.success(`Patient details loaded for ${pName || results[0].uhid}`, { autoClose: 2000, pauseOnHover: false });
      } else {
        setFilterAdmissionOnly(false);
        setUhidModalTitle(`Select Patient (UHID: ${val})`);
        setUhidSearchInput(val);
        setUhidNamePhone("");
        setUhidSearchResults(results);
        setShowUHIDModal(true);
      }
    } catch (err) {
      console.error("UHID search error:", err);
      toast.error("Failed to search patient by UHID.", { autoClose: 2000, pauseOnHover: false });
    } finally {
      setUhidSearchLoading(false);
    }
  };

  // Search patient by Mobile Number (from form Mobile field or Enter key)
  const handleSearchByMobile = async (directVal) => {
    const val = (directVal !== undefined ? directVal : mobilePhone || "").trim();
    if (!val) {
      toast.warning("Please enter a mobile number to search.", { autoClose: 2000, pauseOnHover: false });
      return;
    }

    setUhidSearchLoading(true);
    try {
      const res = await apiRequest(
        `${HmsBaseUrl}patient_details/?mobile=${encodeURIComponent(val)}`,
        "GET"
      );
      const resBody = res?.data || res;
      let results = Array.isArray(resBody?.data)
        ? resBody.data
        : Array.isArray(resBody)
          ? resBody
          : [];

      if (results.length === 0) {
        toast.info("No patient found for the given mobile number.", { autoClose: 2000, pauseOnHover: false });
      } else if (results.length === 1) {
        handleUHIDSelect(results[0]);
        const pName = formatPatientName(results[0].salutation, results[0].firstName, results[0].lastName);
        toast.success(`Patient details loaded for ${pName || results[0].uhid}`, { autoClose: 2000, pauseOnHover: false });
      } else {
        setFilterAdmissionOnly(false);
        setUhidModalTitle(`Select Patient (Mobile: ${val})`);
        setUhidSearchInput("");
        setUhidNamePhone("");
        setUhidSearchResults(results);
        setShowUHIDModal(true);
        toast.info(`Found ${results.length} patients sharing this mobile number. Please select one.`, { autoClose: 2500, pauseOnHover: false });
      }
    } catch (err) {
      console.error("Mobile search error:", err);
      toast.error("Failed to search patient by mobile number.", { autoClose: 2000, pauseOnHover: false });
    } finally {
      setUhidSearchLoading(false);
    }
  };



  const fetchAdmissionStatus = async (uhid, patientFallback = null) => {
    if (!uhid) return { isAdmitted: false, data: null };
    try {
      const res = await apiRequest(
        `${HmsBaseUrl}admissionstatus/?uhid=${encodeURIComponent(uhid)}`,
        "GET"
      );

      const body = res?.data || res;
      const admData = (body?.data && typeof body.data === "object" && !Array.isArray(body.data)) ? body.data : {};
      const isAdmitted = body?.admitted === true || admData?.is_admitted === true;

      // ── Resolve Customer Type & Insurance Name (common to both admitted & not admitted) ──
      const custType = admData?.customer_type || patientFallback?.customer_type || "";
      const insName =
        admData?.insurance_company ||
        admData?.company_name ||
        patientFallback?.insurance_company ||
        patientFallback?.company_name ||
        (admData?.company_code ? (patientFallback?.insurance_company || admData.company_code) : "") ||
        (patientFallback?.company_code ? (patientFallback?.insurance_company || patientFallback.company_code) : "") ||
        (String(custType || "").toLowerCase().includes("insurance") ? "INSURANCE" : "") ||
        "";

      if (custType) {
        setPatientType(custType);
      }
      setInsuranceName(insName || "");

      const ipNum = admData?.ipNumber || admData?.inpatient_number || patientFallback?.inpatient_number || patientFallback?.ip_number || "";

      if (isAdmitted) {
        setAdmissionStatus("ADMITTED");

        // ✅ IP Number
        if (ipNum) {
          setFormData(prev => ({
            ...prev,
            inpatientNo: ipNum,
          }));
        }

        // ── Admission Date & Time ──────────────────────────────────────
        if (admData?.admissionDateTime) {
          const dt = new Date(ensureUtcIso(admData.admissionDateTime));
          const formatted = dt.toLocaleString("en-IN", {
            day: "2-digit", month: "2-digit", year: "numeric",
            hour: "2-digit", minute: "2-digit", hour12: true,
            timeZone: "Asia/Kolkata"
          });
          setAdmissionDateTime(formatted);
        } else {
          setAdmissionDateTime("");
        }

        // ── Active Room No / Bed Details ───────────────────────────────
        const roomDetails = admData?.room_details;
        const shiftingDetails = admData?.roomShitingDetails;
        const activeFromRoom = Array.isArray(roomDetails)
          ? (roomDetails.find(r => r.is_roomActive === true) || roomDetails[0]) : null;
        const activeFromShift = Array.isArray(shiftingDetails)
          ? (shiftingDetails.find(r => r.is_roomActive === true) || shiftingDetails[0]) : null;

        let resolvedRoom = "";
        if (activeFromRoom) {
          resolvedRoom = activeFromRoom.bedNo
            ? `${activeFromRoom.roomNo} / Bed ${activeFromRoom.bedNo}`
            : `${activeFromRoom.roomNo}`;
        } else if (activeFromShift) {
          resolvedRoom = activeFromShift.newBedNo
            ? `${activeFromShift.newRoomNo} / Bed ${activeFromShift.newBedNo}`
            : `${activeFromShift.newRoomNo}`;
        } else if (admData?.room_no || admData?.roomNo || admData?.room) {
          resolvedRoom = admData?.room_no || (admData?.roomNo ? (admData?.bedNo ? `${admData.roomNo} / Bed ${admData.bedNo}` : admData.roomNo) : "") || admData?.room || "";
        } else if (patientFallback?.room_no || patientFallback?.roomNo || patientFallback?.room) {
          resolvedRoom = patientFallback?.room_no || patientFallback?.roomNo || patientFallback?.room || "";
        }

        setAdmissionRoomNo(resolvedRoom);
        setFormData(prev => ({ ...prev, roomNo: resolvedRoom }));

        setFormData(prev => ({
          ...prev,
          insuranceName: insName || "",
          is_insurance: Boolean(insName || (custType && custType.toLowerCase().includes("insurance"))),
          customer_type: custType || prev.customer_type || "General",
        }));

        // ── Admitted: ALWAYS populate Doctor Name with Consulting Doctor ──
        const admDoc = admData?.consultingDoctor || admData?.admittingDoctor || patientFallback?.consulting_doctor || patientFallback?.consulting_doctor_name || "";
        if (admDoc) {
          const resDoc = resolveDoctorIdAndName(admDoc);
          setFormData(prev => ({
            ...prev,
            doctor_id: resDoc.doctor_id || admDoc,
            doctor_name: resDoc.doctor_name || admDoc,
          }));
        }

        return { isAdmitted: true, data: admData };
      } else {
        setAdmissionStatus("NOT ADMITTED");
        setAdmissionRoomNo("");
        setAdmissionDateTime("");

        setFormData(prev => ({
          ...prev,
          roomNo: "",
          inpatientNo: ipNum || "",
          insuranceName: insName || "",
          is_insurance: Boolean(insName || (custType && custType.toLowerCase().includes("insurance"))),
          customer_type: custType || prev.customer_type || "General",
        }));
        return { isAdmitted: false, data: admData };
      }
    } catch (error) {
      console.error("Error fetching admission status:", error);
      return { isAdmitted: false, data: null };
    }
  };

  const handleUHIDSelect = async (p) => {
    const fullName = formatPatientName(p.salutation, p.firstName, p.lastName);

    // ── 1. Resolve doctor for Non-Admitted patient: from current date / latest billing ──────
    let resolvedDoctorId = "";
    if (Array.isArray(p.billing) && p.billing.length > 0) {
      const todayIso = new Date().toISOString().slice(0, 10);
      const todayLocal = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // YYYY-MM-DD

      // Check for bill on today's date first
      const todayBill = p.billing.find(b => {
        const bDate = String(b.billed_date || "");
        return (bDate.startsWith(todayIso) || bDate.startsWith(todayLocal)) && (b.doctor_id || b.doctor_name || b.raw_doctor_id);
      });

      if (todayBill) {
        resolvedDoctorId = todayBill.doctor_id || todayBill.doctor_name || todayBill.raw_doctor_id;
      } else {
        // Otherwise sort descending by billed_date and pick latest
        const billingsWithDoctor = p.billing.filter(b => b.doctor_id || b.doctor_name || b.raw_doctor_id);
        if (billingsWithDoctor.length > 0) {
          const sorted = [...billingsWithDoctor].sort(
            (a, b) => new Date(b.billed_date) - new Date(a.billed_date)
          );
          resolvedDoctorId = sorted[0].doctor_id || sorted[0].doctor_name || sorted[0].raw_doctor_id;
        }
      }
    }
    if (!resolvedDoctorId) {
      resolvedDoctorId = p.doctor_id || p.doctorName || p.doctor_name || "";
    }

    const { doctor_id: finalDocId, doctor_name: finalDocName } = resolveDoctorIdAndName(resolvedDoctorId);

    const insComp = p.insurance_company || "";
    setFormData(prev => ({
      ...prev,
      uhid: p.uhid || "",
      name: fullName,
      inpatientNo: p.ip_number || p.inpatient_number || "",
      doctor_id: finalDocId,
      doctor_name: finalDocName,
      roomNo: p.room_no || "",
      dob: p.dob || "",
      customer_type: p.customer_type || "",
      insuranceName: insComp || "",
      is_insurance: Boolean(insComp || (p.customer_type && p.customer_type.toLowerCase().includes("insurance"))),
    }));

    if (p.customer_type) setPatientType(p.customer_type);
    if (insComp) setInsuranceName(insComp);
    setAddress(p.permanent_address || "");
    setPlace(p.area || p.place || "");
    setMobilePhone(p.mobilePhone || p.mobile || "");

    // Calculate age from dob
    if (p.dob) {
      const dob = new Date(p.dob);
      const today = new Date();
      let years = today.getFullYear() - dob.getFullYear();
      let months = today.getMonth() - dob.getMonth();
      let days = today.getDate() - dob.getDate();
      if (days < 0) { months -= 1; days += new Date(today.getFullYear(), today.getMonth(), 0).getDate(); }
      if (months < 0) { years -= 1; months += 12; }
      setPatientAge(`${years}Y ${months}M ${days}D`);
    } else {
      setPatientAge("");
    }

    // ── 2. Live admission check: if admitted, consulting doctor overrides; if not admitted, latest visit doctor stays ──
    await fetchAdmissionStatus(p.uhid, p);

    setShowUHIDModal(false);
    focusMedicineSearch();
  };

  const openUHIDModal = () => {
    const currentUhid = formData.uhid || "";
    setFilterAdmissionOnly(false);
    setUhidModalTitle("Select Patient");
    setUhidSearchInput(currentUhid);
    setUhidNamePhone("");
    setUhidSearchResults([]);
    setShowUHIDModal(true);

    // Auto-search if UHID already typed in form — pass value directly to avoid stale closure
    if (currentUhid.trim()) {
      setTimeout(() => handleUHIDSearch(currentUhid.trim()), 0);
    }
  };
  // ── IP Number Search ─────────────────────────────────────────────────────
  const handleIPSearch = async (directIPVal) => {
    const ipVal = (directIPVal !== undefined ? directIPVal : ipSearchInput).trim();
    if (!ipVal) {
      toast.warning("Please enter an IP number to search.", { autoClose: 2000, pauseOnHover: false });
      return;
    }

    setIpSearchLoading(true);
    try {
      const res = await apiRequest(
        `${HmsBaseUrl}searchby_ip/?ip_number=${encodeURIComponent(ipVal)}`,
        "GET"
      );

      const resBody = res?.data || res;
      let allAdmissions = [];
      try {
        const arr = resBody?.data;
        if (Array.isArray(arr)) {
          allAdmissions = arr;
        } else if (Array.isArray(resBody)) {
          allAdmissions = resBody;
        }
      } catch (_) { allAdmissions = []; }

      // ── Client-side filter ─────────────────────────────────────────────────
      const query = ipVal.toLowerCase().trim();
      const isFullIP = query.includes("/");

      const filtered = allAdmissions.filter((adm) => {
        const ip = (adm.ipNumber || "").toLowerCase().trim();
        if (!ip) return false;
        if (isFullIP) {
          return ip === query;
        } else {
          const slashIdx = ip.lastIndexOf("/");
          const suffix = slashIdx !== -1 ? ip.slice(slashIdx + 1) : ip;
          return suffix.includes(query);
        }
      });

      if (filtered.length === 0) {
        setIpSearchResults([]);
        toast.info("No admissions found for the given IP number.", { autoClose: 2000, pauseOnHover: false });
      } else if (filtered.length === 1) {
        // ✅ Exactly 1 admission found -> Auto-fill immediately!
        handleIPSelect(filtered[0]);
        setShowIPModal(false);
        const pName = formatPatientName(filtered[0].salutation, filtered[0].firstName, filtered[0].lastName);
        toast.success(`Patient details loaded for ${pName || filtered[0].ipNumber}`, { autoClose: 2000, pauseOnHover: false });
      } else {
        // Multiple admissions found: check if only one is currently active (admitted and not discharged)
        const activeOnly = filtered.filter(a => a.is_admitted && !a.is_discharged);
        if (activeOnly.length === 1 && isFullIP) {
          // Exactly 1 active admission matches full IP -> Auto-fill immediately!
          handleIPSelect(activeOnly[0]);
          setShowIPModal(false);
          const pName = formatPatientName(activeOnly[0].salutation, activeOnly[0].firstName, activeOnly[0].lastName);
          toast.success(`Patient details loaded for ${pName || activeOnly[0].ipNumber}`, { autoClose: 2000, pauseOnHover: false });
        } else {
          // Show selection modal with results
          setIpSearchResults(filtered);
          setIpSearchInput(ipVal);
          setShowIPModal(true);
        }
      }
    } catch (err) {
      console.error("IP search failed", err);
      setIpSearchResults([]);
      toast.error("IP search failed. Please try again.", { autoClose: 2000, pauseOnHover: false });
    } finally {
      setIpSearchLoading(false);
    }
  };

  const handleSearchByIP = (directIPVal) => {
    const val = (directIPVal !== undefined ? directIPVal : formData.inpatientNo || "").trim();
    if (!val) {
      openIPModal();
      return;
    }
    handleIPSearch(val);
  };

  const handleIPSelect = (adm) => {
    const salutation = adm.salutation || "";
    const firstName = adm.firstName || "";
    const lastName = adm.lastName || "";
    const fullName = formatPatientName(salutation, firstName, lastName);

    const activeRoom = Array.isArray(adm.room_details)
      ? adm.room_details.find(r => r.is_roomActive === true) : null;
    const activeShift = Array.isArray(adm.roomShitingDetails)
      ? adm.roomShitingDetails.find(r => r.is_roomActive === true) : null;
    const roomDisplay = activeRoom
      ? `${activeRoom.roomNo} / Bed ${activeRoom.bedNo}`
      : activeShift
        ? `${activeShift.newRoomNo} / Bed ${activeShift.newBedNo}`
        : ((adm.roomNo ? (adm.bedNo ? `${adm.roomNo} / Bed ${adm.bedNo}` : adm.roomNo) : "") || adm.room_no || adm.room || "");
    const roomNo = roomDisplay || activeRoom?.roomNo || activeShift?.newRoomNo || adm.room_no || "";

    const rawIPDoc = adm.consultingDoctor || adm.admittingDoctor || "";
    const resolvedIPDoc = resolveDoctorIdAndName(rawIPDoc);

    const admIns = adm.insurance_company || adm.company_code || (String(adm.customer_type || adm.customerType || "").toLowerCase() === "insurance" ? "INSURANCE" : "") || "";
    setInsuranceName(admIns || "");

    setFormData(prev => ({
      ...prev,
      inpatientNo: adm.ipNumber || prev.inpatientNo,
      uhid: adm.uhid || prev.uhid,
      name: fullName || prev.name,
      doctor_id: resolvedIPDoc.doctor_id || prev.doctor_id,
      doctor_name: resolvedIPDoc.doctor_name || rawIPDoc,
      roomNo,
      dob: adm.dob || prev.dob,
      customer_type: adm.customerType || adm.customer_type || prev.customer_type,
      insuranceName: admIns || prev.insuranceName || "",
    }));

    if (adm.mobilePhone || adm.mobile) setMobilePhone(adm.mobilePhone || adm.mobile || "");
    if (adm.permanent_address) setAddress(adm.permanent_address);
    if (adm.area || adm.city) setPlace(adm.area || adm.city || "");
    if (adm.customerType || adm.customer_type) setPatientType(adm.customerType || adm.customer_type);
    if (adm.age) setPatientAge(`${adm.age}Y`);

    const isAdmitted = Boolean(adm.is_admitted && !adm.is_discharged);
    setAdmissionStatus(isAdmitted ? "ADMITTED" : "NOT ADMITTED");
    if (roomDisplay) setAdmissionRoomNo(roomDisplay);
    if (adm.admissionDateTime) {
      const dt = new Date(ensureUtcIso(adm.admissionDateTime));
      setAdmissionDateTime(dt.toLocaleString("en-IN", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: true,
        timeZone: "Asia/Kolkata"
      }));
    }
    if (adm.uhid) fetchAdmissionStatus(adm.uhid, adm);
    setShowIPModal(false);
    focusMedicineSearch();
  };

  const openIPModal = () => {
    const currentIP = formData.inpatientNo || "";
    setIpSearchInput(currentIP);
    setIpSearchResults([]);
    setShowIPModal(true);
    // If IP is already typed in the field, kick off search automatically
    // so user sees results immediately without pressing Search again
    if (currentIP.trim()) {
      setTimeout(() => handleIPSearch(currentIP.trim()), 0);
    }
  };

  const handleLastUHIDClick = () => {
    if (formData.uhid) {
      const ok = window.confirm("Replace current UHID with last billed UHID?");
      if (!ok) return;
    }
    const resolvedLastDoc = resolveDoctorIdAndName(lastBilled?.doctor_id);
    setFormData(prev => ({
      ...prev,
      uhid: lastBilled.uhid,
      name: lastBilled.patient_name,
      inpatientNo: lastBilled.inpatient_number || "",
      doctor_id: resolvedLastDoc.doctor_id || lastBilled.doctor_id || "",
      doctor_name: resolvedLastDoc.doctor_name || lastBilled.doctor_name || "",
      roomNo: lastBilled.room_no || "",
      billType: lastBilled.bill_type || "",
      billNo: lastBilled.bill_no || "",
      billTypeName: lastBilled.bill_name || ""
    }));
    addedMedicinesRef.current = [];
    setAddedMedicines([]);
    setDeletedMedicines([]);
    focusMedicineSearch();
  };

  useEffect(() => {
    const fetchLastBilledUHID = async () => {
      try {
        const res = await apiRequest(
          `${HmsBaseUrl}get_last_billed_uhid/`,
          "GET"
        );

        if (res.success && res.data?.data) {
          setLastBilled(res.data.data);
        }
      } catch (err) {
        console.error("Last billed UHID fetch failed", err);
      }
    };

    fetchLastBilledUHID();
  }, []);

  useEffect(() => {
    console.log("LAST BILLED STATE =>", lastBilled);
  }, [lastBilled]);

  const isMedicineSearchEnabled = Boolean(formData.doctor_id || formData.doctor_name);

  // Focus Medicine Search Box whenever doctor is selected or search becomes enabled
  useEffect(() => {
    if (isMedicineSearchEnabled) {
      focusMedicineSearch();
    }
  }, [isMedicineSearchEnabled, focusMedicineSearch]);

  // Helper to format doctor name for display and print
  const formatDoctorDisplay = useCallback((docId, rawDocName) => {
    let name = (rawDocName || formData.doctor_name || "").trim();
    if (!name && docId) {
      const match = doctor_names.find((d) => String(d.employeeId) === String(docId));
      if (match?.employeeName) name = match.employeeName.trim();
    }
    if (!name && docId) name = String(docId).trim();
    if (!name) return "—";
    if (name.toLowerCase().startsWith("dr")) return name;
    if (/^\d+$/.test(name)) return `Dr. (${name})`;
    return `Dr. ${name}`;
  }, [formData.doctor_name, doctor_names]);

  // Memoized options list for Searchable Doctor dropdown
  const doctorOptions = useMemo(() => {
    const list = (doctor_names || []).map((doc) => ({
      value: String(doc.employeeId),
      label: doc.employeeName,
    }));

    if (
      formData.doctor_id &&
      !list.some((d) => String(d.value) === String(formData.doctor_id))
    ) {
      list.unshift({
        value: String(formData.doctor_id),
        label: formatDoctorDisplay(formData.doctor_id, formData.doctor_name),
      });
    }

    return list;
  }, [doctor_names, formData.doctor_id, formData.doctor_name, formatDoctorDisplay]);

  // Helper to format employee name for signature
  const getSignatureEmployeeName = useCallback((createdByName, createdById) => {
    if (createdByName && createdByName.trim() && createdByName !== "Unknown") {
      return createdByName.trim();
    }
    const loggedName = localStorage.getItem("name");
    const loggedEmpId = localStorage.getItem("employeeId");
    if (createdById && String(createdById) === String(loggedEmpId) && loggedName) {
      return loggedName;
    }
    if (loggedName) return loggedName;
    return createdById || "Authorized Pharmacist";
  }, []);

  // Dynamically resolve doctor name when doctor_id is present but not in doctor_names
  useEffect(() => {
    const docId = formData.doctor_id;
    if (!docId) return;

    // If docId is accidentally a non-digit name string, resolve it to an ID immediately
    if (isNaN(Number(docId)) && !/^\d+$/.test(docId)) {
      const match = resolveDoctorIdAndName(docId);
      if (match.doctor_id && match.doctor_id !== docId) {
        setFormData((prev) => ({ ...prev, doctor_id: match.doctor_id, doctor_name: match.doctor_name }));
        return;
      }
    }

    const existing = doctor_names.find((d) => String(d.employeeId) === String(docId));
    if (existing && existing.employeeName) {
      if (!formData.doctor_name || formData.doctor_name !== existing.employeeName) {
        setFormData((prev) => ({ ...prev, doctor_name: existing.employeeName }));
      }
    } else {
      apiRequest(`${HmsBaseUrl}get_employee_name/?employee_id=${encodeURIComponent(docId)}`, "GET")
        .then((res) => {
          const resolvedName = res?.name || res?.data?.name;
          const resolvedId = res?.doctor_id || res?.employee_id || docId;
          if (res?.success && resolvedName) {
            setdoctor_names((prev) => {
              if (prev.some((d) => String(d.employeeId) === String(resolvedId))) return prev;
              return [...prev, { employeeId: String(resolvedId), employeeName: resolvedName }];
            });
            setFormData((prev) => ({ ...prev, doctor_id: String(resolvedId), doctor_name: resolvedName }));
          }
        })
        .catch((err) => {
          console.warn("Could not resolve employee name for doctor ID", docId, err);
        });
    }
  }, [formData.doctor_id, doctor_names, HmsBaseUrl, formData.doctor_name, resolveDoctorIdAndName]);

  const fetchMedicines = useCallback(async (query = "") => {
    if (!HmsBaseUrl) return [];
    try {
      setStockLoading(true);
      const payload = {
        include_zero_stock: true,
        ...(query ? { search: query } : {}),
      };
      const response = await apiRequest(`${HmsBaseUrl}get_pharmacy_stock/`, "POST", payload);

      const mapBatchEntry = (itemMeta, batch) => {
        const mrpVal = Number(batch.mrp !== undefined ? batch.mrp : (batch.MRP ?? itemMeta?.mrp ?? 0)) || 0;
        const expStatus = getExpiryStatus(batch.expiry_date);
        const batchAvail = batch.available_stock != null ? Number(batch.available_stock) : Number(batch.total_stock ?? 0);
        const batchName = batch.batch_number || batch.batch_name || "N/A";
        return {
          name: itemMeta?.item_name || batch.item_name || `${batch.item_first_name || ""} ${batch.item_last_name || ""}`.trim(),
          item_id: itemMeta?.item_id ?? batch.item_id,
          batch_id: batch.batch_id ?? batch.stock_id ?? null,
          stock_id: batch.stock_id ?? batch.batch_id ?? null,
          batch_number: batchName,
          batch_name: batchName,
          grn_number: batch.grn_number || "",
          expiry_date: batch.expiry_date || "N/A",
          is_expired: typeof batch.is_expired === "boolean" ? batch.is_expired : expStatus.isExpired,
          is_expiring_soon: typeof batch.is_expiring_soon === "boolean" ? batch.is_expiring_soon : expStatus.isExpiringSoon,
          days_to_expiry: batch.days_to_expiry ?? expStatus.daysLeft,
          expiry_text: expStatus.text,
          mrp: mrpVal,
          hsn_code: batch.hsn_code || itemMeta?.hsn_code || "—",
          cgst_rate: Number(batch.CGST_Percentage || 0),
          cgst_amount: Number(batch.CGST_Amt || 0),
          sgst_rate: Number(batch.SGST_Percentage || 0),
          sgst_amount: Number(batch.SGST_Amt || 0),
          CGST_Percentage: Number(batch.CGST_Percentage || 0),
          SGST_Percentage: Number(batch.SGST_Percentage || 0),
          CGST_Amt: Number(batch.CGST_Amt || 0),
          SGST_Amt: Number(batch.SGST_Amt || 0),
          unit_cgst_amt: Number(batch.CGST_Amt || 0),
          unit_sgst_amt: Number(batch.SGST_Amt || 0),
          category: batch.category || itemMeta?.category || "",
          reorder_level: batch.reorder_level ?? itemMeta?.reorder_level ?? 0,
          total_stock: Number(batch.total_stock ?? 0),
          available_stock: batchAvail,
          is_low_stock: batch.is_low_stock === true,
          is_nil_stock: batch.is_nil_stock === true || batchAvail <= 0,
          high_risk: (batch.high_risk ?? itemMeta?.high_risk) === true,
          look_alike: (batch.look_alike ?? itemMeta?.look_alike) === true,
          sound_alike: (batch.sound_alike ?? itemMeta?.sound_alike) === true,
          chemical_composition: batch.chemical_composition || itemMeta?.chemical_composition || "—",
          composition_name: batch.composition_name || itemMeta?.composition_name || "—",
          shelf_no: batch.shelf_no || itemMeta?.shelf_no || "—",
          rack_no: batch.rack_no || itemMeta?.rack_no || "—",
          quantity: 1,
          total: mrpVal,
        };
      };

      if (response.success) {
        const backendItems = Array.isArray(response.data?.items) ? response.data.items : null;
        if (backendItems) {
          const formattedItems = backendItems.map((item) => {
            const batches = Array.isArray(item.batches) ? item.batches.map((b) => mapBatchEntry(item, b)) : [];
            const inStockBatches = batches.filter((b) => !b.is_nil_stock && Number(b.available_stock) > 0);
            const overallAvail = Number(item.available_stock ?? 0);
            const primaryBatch = inStockBatches[0] || batches[0] || {};
            const directMrp = Number(item.mrp ?? primaryBatch.mrp ?? 0) || 0;
            const itemName = item.item_name || primaryBatch.name || "";
            const isNil = item.is_nil_stock === true || overallAvail <= 0;

            return {
              is_backend_grouped: true,
              groupKey: String(item.item_id ?? itemName ?? "").trim().toLowerCase(),
              name: itemName,
              item_id: item.item_id,
              batch_number: primaryBatch.batch_number || "N/A",
              batch_id: primaryBatch.batch_id ?? null,
              expiry_date: primaryBatch.expiry_date || "N/A",
              mrp: directMrp,
              mrp_display: `₹${directMrp.toFixed(2)}`,
              hsn_code: item.hsn_code || "—",
              cgst_rate: Number(item.CGST_Percentage ?? primaryBatch.cgst_rate ?? 0),
              cgst_amount: Number(item.CGST_Amt ?? primaryBatch.cgst_amount ?? 0),
              sgst_rate: Number(item.SGST_Percentage ?? primaryBatch.sgst_rate ?? 0),
              sgst_amount: Number(item.SGST_Amt ?? primaryBatch.sgst_amount ?? 0),
              CGST_Percentage: Number(item.CGST_Percentage ?? primaryBatch.CGST_Percentage ?? 0),
              SGST_Percentage: Number(item.SGST_Percentage ?? primaryBatch.SGST_Percentage ?? 0),
              CGST_Amt: Number(item.CGST_Amt ?? primaryBatch.CGST_Amt ?? 0),
              SGST_Amt: Number(item.SGST_Amt ?? primaryBatch.SGST_Amt ?? 0),
              unit_cgst_amt: Number(item.CGST_Amt ?? primaryBatch.unit_cgst_amt ?? 0),
              unit_sgst_amt: Number(item.SGST_Amt ?? primaryBatch.unit_sgst_amt ?? 0),
              category: item.category || "",
              reorder_level: item.reorder_level || 0,
              total_stock: Number(item.total_stock ?? 0),
              available_stock: overallAvail,
              overall_available_stock: overallAvail,
              is_low_stock: item.is_low_stock === true,
              is_nil_stock: isNil,
              high_risk: item.high_risk === true,
              look_alike: item.look_alike === true,
              sound_alike: item.sound_alike === true,
              chemical_composition: item.chemical_composition || "—",
              composition_name: item.composition_name || "—",
              shelf_no: item.shelf_no || "—",
              rack_no: item.rack_no || "—",
              batches,
              batch_count: isNil ? batches.length : inStockBatches.length,
              quantity: 1,
              total: directMrp,
            };
          });
          setMedicines(formattedItems);
          return formattedItems;
        }

        const medicineArray = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.data)
            ? response.data.data
            : [];
        const formattedMedicines = medicineArray.map((item) => mapBatchEntry(null, item));
        setMedicines(formattedMedicines);
        return formattedMedicines;
      } else {
        console.error("API failed:", response.error);
        return [];
      }
    } catch (error) {
      console.error("Error fetching medicines:", error);
      return [];
    } finally {
      setStockLoading(false);
    }
  }, [HmsBaseUrl]);



  // Unique key per medicine row (allows multiple DIFFERENT batches for the same item_id, blocks same batch twice)
  const getMedicineKey = (m) => {
    const iid = String(m?.item_id ?? "").trim();
    let bno = String(m?.batch_number ?? m?.batch_no ?? m?.batch ?? "").trim();
    if (["none", "null", "n/a", "undefined", "—", "-"].includes(bno.toLowerCase())) bno = "";
    return `${iid}_${bno.toUpperCase()}`;
  };

  const handleMedicineInput = (e) => {
    setSearchTerm(e.target.value);
  };

  const openMedicineModal = async (term) => {
    const rawTerm = term !== undefined ? term : searchTerm;

    modalOpenedAtRef.current = Date.now();

    // 1. Immediately open modal with search query (ZERO DELAY)
    setSelectedMedicines([]);
    setModalSearch(rawTerm || "");
    setModalPage(1);
    setShowNilStock(false);
    setShowModal(true);
    setFilteredModalMedicines([]);
    setHighlightedModalIndex(0);

    // 2. Fetch stock for searched item only
    fetchMedicines(rawTerm || "");
  };

  // Debounced search when typing inside the modal
  useEffect(() => {
    if (!showModal) return;
    const q = (modalSearch || "").trim();
    if (q.length >= 2) {
      const timer = setTimeout(() => {
        fetchMedicines(q);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [modalSearch, showModal, fetchMedicines]);

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      if (e.nativeEvent && e.nativeEvent.stopImmediatePropagation) {
        e.nativeEvent.stopImmediatePropagation();
      }
      if (!isMedicineSearchEnabled) {
        toast.warning("Please select a Doctor first before searching medicines.", { autoClose: 2000 });
        return;
      }
      openMedicineModal(searchTerm);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setSelectedMedicines([]);
    setModalSearch("");
    focusMedicineSearch();
  };

  const handleModalCloseAndClear = () => {
    setShowModal(false);
    setSelectedMedicines([]);
    setSearchTerm("");
    setModalSearch("");
    setShowNilStock(false);
    setModalPage(1);
    setTimeout(() => {
      medicineSearchInputRef.current?.focus();
    }, 50);
  };

  const handleMedicineSelect = (medicine) => {
    const key = getMedicineKey(medicine);

    const alreadyInBill = (addedMedicinesRef.current || addedMedicines).some((m) => getMedicineKey(m) === key);
    if (alreadyInBill) {
      toast.warning(`"${medicine.name || medicine.item_name || "Medicine"}" (Batch: ${medicine.batch_number || "N/A"}) is already added to the bill!`, { autoClose: 2000 });
      return;
    }

    const isSelected = selectedMedicines.some((m) => getMedicineKey(m) === key);
    if (isSelected) {
      setSelectedMedicines(selectedMedicines.filter((m) => getMedicineKey(m) !== key));
    } else {
      setSelectedMedicines([...selectedMedicines, medicine]);
    }
  };

  // Helper to add a list of medicines (resolved to individual batches) to the bill and trigger cursor focus on Quantity field
  const addMedicinesToBill = useCallback((meds) => {
    if (!meds || meds.length === 0) return;

    const resolvedMeds = meds.map((medicine) => {
      if (medicine.is_backend_grouped && Array.isArray(medicine.batches) && medicine.batches.length > 0) {
        return medicine.batches.find((b) => Number(b.available_stock ?? 0) > 0) || medicine.batches[0];
      }
      return medicine;
    });

    const currentMeds = addedMedicinesRef.current || [];
    const existingKeys = new Set(currentMeds.map(getMedicineKey));
    const seenNewKeys = new Set();
    const medicinesToAdd = [];
    const skippedDuplicates = [];

    for (const medicine of resolvedMeds) {
      const k = getMedicineKey(medicine);
      if (existingKeys.has(k) || seenNewKeys.has(k)) {
        skippedDuplicates.push(medicine);
      } else {
        seenNewKeys.add(k);
        medicinesToAdd.push(medicine);
      }
    }

    if (medicinesToAdd.length === 0) {
      const firstDup = skippedDuplicates[0] || resolvedMeds[0];
      toast.warning(
        skippedDuplicates.length === 1 && firstDup
          ? `"${firstDup.name || firstDup.item_name || "Medicine"}" (Batch: ${firstDup.batch_number || "N/A"}) is already added to the bill!`
          : "Selected medicine batch(es) are already added to the bill!",
        { autoClose: 2000 }
      );
      return;
    }

    if (skippedDuplicates.length > 0) {
      const firstDup = skippedDuplicates[0];
      toast.warning(
        `"${firstDup.name || firstDup.item_name || "Medicine"}" (Batch: ${firstDup.batch_number || "N/A"}) is already added to the bill!`,
        { autoClose: 2000 }
      );
    }

    const medicinesWithQuantity = medicinesToAdd.map((medicine) => {
      const finalMrp = parseFloat(medicine.mrp || 0);
      const finalPrice = finalMrp;
      const qty = 1;
      const pricing = calculateMedicinePricing({ ...medicine, mrp: finalMrp, price: finalPrice }, qty, 0);
      return {
        ...medicine,
        quantity: qty,
        mrp: finalMrp,
        product_value: pricing.productValue,
        taxable_value: pricing.taxableValue,
        cgst_rate: pricing.cgstRate,
        cgst_amount: pricing.cgstAmt,
        sgst_rate: pricing.sgstRate,
        sgst_amount: pricing.sgstAmt,
        CGST_Percentage: pricing.cgstRate,
        SGST_Percentage: pricing.sgstRate,
        CGST_Amt: pricing.cgstAmt,
        SGST_Amt: pricing.sgstAmt,
        unit_cgst_amt: pricing.unitCgstAmt,
        unit_sgst_amt: pricing.unitSgstAmt,
        discount_type: "percent",
        discount_value: "",
        discount_percent: "%",
        discount_amount: 0,
        discount: "",
        total: pricing.lineTotal,
      };
    });

    const targetFocusIndex = currentMeds.length;
    pendingFocusIndexRef.current = targetFocusIndex;

    // Update ref synchronously so rapid double-clicks / Enter presses cannot re-add the same batch before re-render
    addedMedicinesRef.current = [...currentMeds, ...medicinesWithQuantity];
    setAddedMedicines((prev) => {
      const prevKeys = new Set(prev.map(getMedicineKey));
      const uniqueNew = medicinesWithQuantity.filter((m) => !prevKeys.has(getMedicineKey(m)));
      return uniqueNew.length > 0 ? [...prev, ...uniqueNew] : prev;
    });
    setSearchTerm("");
    setShowModal(false);
    setSelectedMedicines([]);
    setModalSearch("");
  }, []);

  // Select single medicine and advance to quantity
  const handleSelectMedicineAndClose = useCallback((medicine) => {
    if (!medicine) return;
    if (medicine.is_nil_stock) {
      toast.info(`"${medicine.name}" has 0 stock (NIL).`, { autoClose: 2000 });
    }
    const key = getMedicineKey(medicine);
    const alreadyInBill = (addedMedicinesRef.current || []).some((m) => getMedicineKey(m) === key);
    if (alreadyInBill) {
      toast.warning(`"${medicine.name || medicine.item_name || "Medicine"}" (Batch: ${medicine.batch_number || "N/A"}) is already added to the bill!`, { autoClose: 2000 });
      return;
    }
    addMedicinesToBill([medicine]);
  }, [addMedicinesToBill]);

  // Pick medicine: If it has multiple batches, open "Select Batch" modal. If 1 batch, add directly.
  const handlePickMedicine = useCallback((medicine) => {
    if (!medicine) return;
    const isWardCtx = Boolean(isWardRequest || wardRequestToLoad?.is_ward_request || wardRequestToLoad?.Bill_id || recordId);
    const medStock = medicine.available_stock != null ? Number(medicine.available_stock) : Number(medicine.total_stock ?? 0);
    if (!isWardCtx && (medicine.is_nil_stock || medStock <= 0)) {
      toast.error(`"${medicine.name}" has 0 stock (NIL). Nil stock items cannot be selected in normal billing.`, { autoClose: 3000 });
      return;
    }
    if (medicine.is_nil_stock && !showNilStock) {
      toast.info(`"${medicine.name}" has 0 stock (NIL).`, { autoClose: 2000 });
      return;
    }
    const batches = medicine.batches || [medicine];
    const availBatches = batches.filter((b) => {
      const s = b.available_stock != null ? Number(b.available_stock) : Number(b.total_stock ?? 0);
      return s > 0;
    });

    // If main modal is in nil-stock mode or the medicine has no available batches, show nil batches by default
    const startWithNil = isWardCtx && (showNilStock || availBatches.length === 0);
    setBatchShowNilStock(startWithNil);
    setSelectedBatches([]);

    const targetBatches = isWardCtx
      ? (startWithNil ? batches.filter((b) => (b.available_stock != null ? Number(b.available_stock) : Number(b.total_stock ?? 0)) <= 0) : availBatches)
      : availBatches;

    if (targetBatches.length > 1 || (isWardCtx && batches.length > 1 && startWithNil)) {
      setSelectedBatchItem(medicine);
      setHighlightedBatchIndex(0);
      setShowBatchModal(true);
    } else if (targetBatches.length === 1) {
      handleSelectMedicineAndClose(targetBatches[0]);
    } else if (batches.length === 1) {
      handleSelectMedicineAndClose(batches[0]);
    } else {
      handleSelectMedicineAndClose(medicine);
    }
  }, [handleSelectMedicineAndClose, showNilStock, isWardRequest, wardRequestToLoad, recordId]);

  // Select a specific batch from the "Select Batch" modal
  const handleSelectBatch = useCallback((batch) => {
    if (!batch) return;
    const isWardCtx = Boolean(isWardRequest || wardRequestToLoad?.is_ward_request || wardRequestToLoad?.Bill_id || recordId);
    const bStock = batch.available_stock != null ? Number(batch.available_stock) : Number(batch.total_stock ?? 0);
    if (!isWardCtx && bStock <= 0) {
      toast.error(`"${batch.name}" (Batch: ${batch.batch_number || "N/A"}) has 0 stock (NIL). Cannot select in normal billing.`, { autoClose: 3000 });
      return;
    }
    setShowBatchModal(false);
    setSelectedBatchItem(null);
    setSelectedBatches([]);
    handleSelectMedicineAndClose(batch);
  }, [handleSelectMedicineAndClose, isWardRequest, wardRequestToLoad, recordId]);

  // Toggle selection of a batch in the "Select Batch" modal
  const handleToggleBatch = useCallback((batch) => {
    if (!batch) return;
    const isWardCtx = Boolean(isWardRequest || wardRequestToLoad?.is_ward_request || wardRequestToLoad?.Bill_id || recordId);
    const bStock = batch.available_stock != null ? Number(batch.available_stock) : Number(batch.total_stock ?? 0);
    if (!isWardCtx && bStock <= 0) {
      toast.error(`"${batch.name}" (Batch: ${batch.batch_number || "N/A"}) has 0 stock (NIL). Cannot select in normal billing.`, { autoClose: 3000 });
      return;
    }
    const key = getMedicineKey(batch);
    const isAlreadyInBill = (addedMedicinesRef.current || addedMedicines).some((m) => getMedicineKey(m) === key);
    if (isAlreadyInBill) {
      toast.warning(`"${batch.name || batch.item_name || "Medicine"}" (Batch: ${batch.batch_number || "N/A"}) is already added to the bill!`, { autoClose: 2000 });
      return;
    }
    setSelectedBatches((prev) => {
      const exists = prev.some((b) => getMedicineKey(b) === key);
      if (exists) {
        return prev.filter((b) => getMedicineKey(b) !== key);
      } else {
        return [...prev, batch];
      }
    });
  }, [addedMedicines, isWardRequest, wardRequestToLoad, recordId]);

  // Select all / deselect all selectable batches
  const handleToggleSelectAllBatches = useCallback(() => {
    const selectable = (visibleBatchesForModal || []).filter(
      (b) => !addedMedicines.some((m) => getMedicineKey(m) === getMedicineKey(b))
    );
    if (selectable.length === 0) return;
    setSelectedBatches((prev) => {
      if (prev.length >= selectable.length) {
        return [];
      } else {
        return [...selectable];
      }
    });
  }, [visibleBatchesForModal, addedMedicines]);

  // Add all selected batches to the bill (or highlighted batch if none checked)
  const handleAddSelectedBatches = useCallback(() => {
    let toAdd = selectedBatches;
    if (!toAdd || toAdd.length === 0) {
      const current = visibleBatchesForModal[highlightedBatchIndex] || visibleBatchesForModal[0];
      if (current) toAdd = [current];
    }
    if (!toAdd || toAdd.length === 0) return;

    const currentMeds = addedMedicinesRef.current || addedMedicines;
    const notYetAdded = toAdd.filter(
      (b) => !currentMeds.some((m) => getMedicineKey(m) === getMedicineKey(b))
    );
    if (notYetAdded.length === 0) {
      const firstB = toAdd[0];
      toast.warning(
        toAdd.length === 1 && firstB
          ? `"${firstB.name || firstB.item_name || "Medicine"}" (Batch: ${firstB.batch_number || "N/A"}) is already added to the bill!`
          : "Selected batch(es) are already added to the bill!",
        { autoClose: 2000 }
      );
      return;
    }

    setShowBatchModal(false);
    setSelectedBatchItem(null);
    setSelectedBatches([]);
    addMedicinesToBill(notYetAdded);
  }, [selectedBatches, visibleBatchesForModal, highlightedBatchIndex, addedMedicines, addMedicinesToBill]);

  // Keep refs up-to-date for stable keyboard event handlers
  const displayedModalMedicinesRef = useRef(displayedModalMedicines);
  displayedModalMedicinesRef.current = displayedModalMedicines;

  const highlightedModalIndexRef = useRef(highlightedModalIndex);
  highlightedModalIndexRef.current = highlightedModalIndex;

  const selectedMedicinesRef = useRef(selectedMedicines);
  selectedMedicinesRef.current = selectedMedicines;

  // Add selected medicines (or currently highlighted medicine if none checked)
  const handleAddSelected = useCallback(() => {
    const sel = selectedMedicinesRef.current || [];
    if (sel.length > 0) {
      addMedicinesToBill(sel);
      return;
    }
    const displayed = displayedModalMedicinesRef.current || [];
    if (displayed.length > 0) {
      const idx = highlightedModalIndexRef.current >= 0 && highlightedModalIndexRef.current < displayed.length
        ? highlightedModalIndexRef.current
        : 0;
      const targetMed = displayed[idx] || displayed[0];
      handlePickMedicine(targetMed);
    }
  }, [addMedicinesToBill, handlePickMedicine]);

  const handleAddSelectedRef = useRef(handleAddSelected);
  handleAddSelectedRef.current = handleAddSelected;

  const handleModalCloseAndClearRef = useRef(handleModalCloseAndClear);
  handleModalCloseAndClearRef.current = handleModalCloseAndClear;

  // Keep highlighted index within bounds when filter or page changes
  useEffect(() => {
    if (displayedModalMedicines.length > 0) {
      const firstAvailable = displayedModalMedicines.findIndex((m) => !m.is_nil_stock);
      setHighlightedModalIndex(firstAvailable >= 0 ? firstAvailable : 0);
    } else {
      setHighlightedModalIndex(0);
    }
  }, [modalSearch, modalPage, showNilStock, displayedModalMedicines.length]);

  // Step 3: Automatically move cursor/focus to medicine selection list when modal opens
  useEffect(() => {
    if (showModal && !showBatchModal) {
      const timer = setTimeout(() => {
        const targetIdx = Math.min(displayedModalMedicines.length - 1, Math.max(0, highlightedModalIndex));
        const row = modalRowRefs.current[targetIdx];
        if (row) {
          row.focus();
        } else if (modalSearchInputRef.current) {
          modalSearchInputRef.current.focus();
        }
      }, 70);
      return () => clearTimeout(timer);
    }
  }, [showModal, showBatchModal, displayedModalMedicines.length]);

  // Keyboard navigation inside Medicine Selection Window (stable listener attached on modal open)
  useEffect(() => {
    if (!showModal || showBatchModal) return;

    const handleModalKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleModalCloseAndClearRef.current?.();
        return;
      }

      if (e.key === "ArrowDown") {
        const list = displayedModalMedicinesRef.current || [];
        if (list.length > 0) {
          e.preventDefault();
          setHighlightedModalIndex((prev) => {
            const nextIdx = Math.min(list.length - 1, prev + 1);
            modalRowRefs.current[nextIdx]?.focus();
            modalRowRefs.current[nextIdx]?.scrollIntoView({ block: "nearest" });
            return nextIdx;
          });
        }
      } else if (e.key === "ArrowUp") {
        const list = displayedModalMedicinesRef.current || [];
        if (list.length > 0) {
          e.preventDefault();
          setHighlightedModalIndex((prev) => {
            if (prev <= 0) {
              modalSearchInputRef.current?.focus();
              return 0;
            }
            const prevIdx = prev - 1;
            modalRowRefs.current[prevIdx]?.focus();
            modalRowRefs.current[prevIdx]?.scrollIntoView({ block: "nearest" });
            return prevIdx;
          });
        }
      } else if (e.key === "Enter") {
        // Prevent accidental trigger from the initial Enter press that opened the modal
        if (Date.now() - modalOpenedAtRef.current < 150) {
          e.preventDefault();
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        handleAddSelectedRef.current?.();
      }
    };

    window.addEventListener("keydown", handleModalKeyDown);
    return () => {
      window.removeEventListener("keydown", handleModalKeyDown);
    };
  }, [showModal, showBatchModal]);

  // Keep ref up-to-date for stable keyboard events in batch modal
  const selectedBatchesRef = useRef(selectedBatches);
  selectedBatchesRef.current = selectedBatches;

  // Keyboard navigation inside "Select Batch" Modal
  useEffect(() => {
    if (!showBatchModal || !selectedBatchItem) return;

    const handleBatchModalKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setShowBatchModal(false);
        setSelectedBatchItem(null);
        setSelectedBatches([]);
        return;
      }
      const batches = visibleBatchesForModal || [];
      if (batches.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedBatchIndex((prev) => {
          const next = Math.min(batches.length - 1, prev + 1);
          batchRowRefs.current[next]?.scrollIntoView({ block: "nearest" });
          return next;
        });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedBatchIndex((prev) => {
          const next = Math.max(0, prev - 1);
          batchRowRefs.current[next]?.scrollIntoView({ block: "nearest" });
          return next;
        });
      } else if (e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        e.stopPropagation();
        const current = batches[highlightedBatchIndex];
        if (current) {
          handleToggleBatch(current);
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        const curSel = selectedBatchesRef.current || [];
        if (curSel.length > 0) {
          handleAddSelectedBatches();
        } else {
          const chosen = batches[highlightedBatchIndex] || batches[0];
          if (chosen) {
            if (addedMedicines.some((m) => getMedicineKey(m) === getMedicineKey(chosen))) {
              toast.warning(`"${chosen.name}" (Batch: ${chosen.batch_number}) is already added to the bill!`, { autoClose: 2000 });
              return;
            }
            handleSelectBatch(chosen);
          }
        }
      }
    };

    window.addEventListener("keydown", handleBatchModalKeyDown, true);
    return () => {
      window.removeEventListener("keydown", handleBatchModalKeyDown, true);
    };
  }, [showBatchModal, selectedBatchItem, highlightedBatchIndex, handleSelectBatch, handleAddSelectedBatches, handleToggleBatch, addedMedicines, visibleBatchesForModal]);

  // Step 4: Automatically move cursor to quantity field after medicine is selected
  useEffect(() => {
    if (pendingFocusIndexRef.current !== null) {
      const idx = pendingFocusIndexRef.current;
      pendingFocusIndexRef.current = null;
      const timer = setTimeout(() => {
        const inputEl = qtyInputRefs.current[idx];
        if (inputEl) {
          inputEl.focus();
          inputEl.select();
        }
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [addedMedicines]);

  const handleQuantityChange = (index, value) => {
    const updatedMedicines = [...addedMedicines];
    let quantity = Math.max(0, parseInt(value, 10) || 0);
    const medicine = updatedMedicines[index];
    const isWardCtx = Boolean(isWardRequest || wardRequestToLoad?.is_ward_request || wardRequestToLoad?.Bill_id || recordId);

    if (
      medicine.available_stock !== 9999 &&
      medicine.available_stock != null &&
      quantity > Number(medicine.available_stock)
    ) {
      toast.warning(
        `"${medicine.name}" (Batch: ${medicine.batch_number || "N/A"}) has only ${medicine.available_stock} units in stock. Please enter ${medicine.available_stock} or less.`,
        { toastId: `stock-excess-${index}`, autoClose: 2000 }
      );
      if (!isWardCtx && Number(medicine.available_stock) > 0) {
        quantity = Number(medicine.available_stock);
      }
    }

    // ✅ Recalculate row total whenever qty changes using reverse GST pricing
    const pricing = calculateMedicinePricing(medicine, quantity);
    updatedMedicines[index] = {
      ...medicine,
      quantity,
      product_value: pricing.productValue,
      taxable_value: pricing.taxableValue,
      cgst_rate: pricing.cgstRate,
      cgst_amount: pricing.cgstAmt,
      sgst_rate: pricing.sgstRate,
      sgst_amount: pricing.sgstAmt,
      CGST_Percentage: pricing.cgstRate,
      SGST_Percentage: pricing.sgstRate,
      CGST_Amt: pricing.cgstAmt,
      SGST_Amt: pricing.sgstAmt,
      unit_cgst_amt: pricing.unitCgstAmt,
      unit_sgst_amt: pricing.unitSgstAmt,
      discount_amount: pricing.totalDiscountOnMrp,
      total: pricing.lineTotal
    };
    setAddedMedicines(updatedMedicines);
  };
  useEffect(() => {
    const fetchdoctor_names = async () => {
      try {
        const response = await apiRequest(`${HmsBaseUrl}doctor_list_diagnostics/`, "GET");
        if (response.success) {
          setdoctor_names(response.data || []);
        } else {
          throw new Error(response.error || "Failed to fetch doctor_names");
        }
      } catch (error) {
        console.error("Error fetching doctor_names:", error.message);
        toast.error("Error fetching doctor_names", { autoClose: 2000 });
      }
    };
    fetchdoctor_names();
  }, []);

  const resetForm = () => {
    setFormData({
      uhid: "",
      inpatientNo: "",
      name: "",
      doctor_id: "",
      doctor_name: "",
      roomNo: "",
      insuranceName: "",
      billNo: "",
      billDate: "",
      billType: "",
      billTypeName: "",
      dob: "",
      cashier_id: localStorage.getItem("employeeId") || "",
      is_shanmuga360: false,
      order_ID: "",
    });
    addedMedicinesRef.current = [];
    setAddedMedicines([]);
    setDeletedMedicines([]);
    setSearchTerm("");
    setSelectedMedicines([]);
    setFilteredModalMedicines([]);
    setOverallDiscountType("percent");
    setOverallDiscountValue("");
    setPatientType("");
    setInsuranceName("");
    setAddress("");
    setPlace("");
    setMobilePhone("");
    setPatientAge("");
    setAdmissionStatus("NOT ADMITTED");
    setAdmissionRoomNo("");
    setAdmissionDateTime("");
    setBillingType("Direct");
    setLoadedEstimateNo(null);
    setRecordId(null);
    setRecordMongoId(null);
    setIsEditMode(false);
    setEditReason("");
    setIsWardRequest(false);
    setQtyErrors({});
    focusMedicineSearch();
  };

  // Load estimate passed in from ViewEstimate tab
  useEffect(() => {
    if (!estimateToLoad) return;
    convertEstimate(estimateToLoad);
    if (typeof onEstimateLoaded === "function") onEstimateLoaded();
  }, [estimateToLoad]);

  const proceedWithSave = async (intentStatus, customMeds = null) => {
    const medsToCheck = customMeds || addedMedicines;
    const isWardReq = Boolean(isWardRequest || wardRequestToLoad?.is_ward_request || wardRequestToLoad?.Bill_id || recordId);

    // Check if there are any billable items (with qty > 0, in stock, not deleted)
    const hasBillableItems = medsToCheck.some((m) => {
      if (m.deleted_is || m.is_deleted) return false;
      const avail = m.available_stock != null && m.available_stock !== 9999 ? Number(m.available_stock) : null;
      if (avail !== null && avail <= 0) return false;
      return Number(m.quantity || m.qty || 0) > 0;
    });

    const selectedOutletCheck = String(localStorage.getItem("selected_outlet") || "").trim().toUpperCase();
    const isOlet001Check = selectedOutletCheck === "OLET001";

    if (isWardReq && !hasBillableItems) {
      // All items are out of stock in OLET001: save ward request state directly without payment modal
      await executeSave("Billed", null, medsToCheck);
      return;
    }

    if (isOlet001Check && !hasBillableItems && intentStatus !== "Estimate") {
      await executeSave(intentStatus, "credit", medsToCheck);
      return;
    }

    if (intentStatus !== "Estimate") {
      setPendingBillIntent(intentStatus);
      const selectedOutlet = String(localStorage.getItem("selected_outlet") || "").trim().toUpperCase();
      const isOlet001 = selectedOutlet === "OLET001";
      if (isOlet001) {
        setSelectedPaymentMode("credit");
      } else {
        setSelectedPaymentMode("cash");
      }
      setShowPaymentModal(true);
      return;
    }

    await executeSave(intentStatus, null, customMeds);
  };

  const handleSave = async (intentStatus) => {
    if (saving) return;

    if (!formData.billType) {
      toast.error("Bill Type is mandatory!", { autoClose: 2000 });
      return;
    }

    if (addedMedicines.length === 0) {
      toast.error("Please add at least one medicine!", { autoClose: 2000 });
      return;
    }

    const errorMap = {};
    addedMedicines.forEach((m, i) => {
      if (!m.save_later && (!m.quantity || m.quantity <= 0)) errorMap[i] = true;
    });

    if (Object.keys(errorMap).length > 0) {
      setQtyErrors(errorMap);
      const first = addedMedicines.find((m) => !m.save_later && (!m.quantity || m.quantity <= 0));
      toast.error(`Quantity is required for "${first.name}".`, { autoClose: 2000 });
      return;
    }

    setQtyErrors({});

    // Auto-cap quantity to available stock if quantity exceeds stock and stock > 0
    let autoAdjustedCount = 0;
    const cappedMedicines = addedMedicines.map((m) => {
      const avail = Number(m.available_stock);
      const req = Number(m.quantity);
      if (
        m.available_stock !== 9999 &&
        m.available_stock != null &&
        !isNaN(avail) &&
        avail > 0 &&
        req > avail
      ) {
        autoAdjustedCount += 1;
        const dVal = parseFloat(m.discount_value ?? m.discount_percent ?? m.discount ?? 0);
        const pricing = calculateMedicinePricing(m, avail, dVal);
        return {
          ...m,
          quantity: avail,
          requested_qty: req,
          stock_capped: true,
          total: pricing.lineTotal,
          product_value: pricing.productValue,
          taxable_value: pricing.taxableValue,
          discount_amount: pricing.discAmtOnBase,
          cgst_rate: pricing.cgstRate,
          cgst_amount: pricing.cgstAmt,
          sgst_rate: pricing.sgstRate,
          sgst_amount: pricing.sgstAmt,
        };
      }
      return m;
    });

    if (autoAdjustedCount > 0) {
      setAddedMedicines(cappedMedicines);
      toast.info(`Billing quantity adjusted to available stock (${autoAdjustedCount} item(s)). Allowed stock will be billed.`, { autoClose: 2500 });
    }

    const currentMeds = autoAdjustedCount > 0 ? cappedMedicines : addedMedicines;
    const stockErrorMap = {};
    const invalidStockItems = [];
    currentMeds.forEach((m, idx) => {
      if (
        m.available_stock !== 9999 &&
        m.available_stock != null &&
        Number(m.available_stock) <= 0
      ) {
        stockErrorMap[idx] = true;
        invalidStockItems.push({ ...m, tableIndex: idx });
      }
    });

    const isWardReqBill = Boolean(!loadedEstimateNo && (isWardRequest || wardRequestToLoad?.is_ward_request || wardRequestToLoad?.Bill_id));
    const selectedOutletSave = String(localStorage.getItem("selected_outlet") || "").trim().toUpperCase();
    const isOlet001Save = selectedOutletSave === "OLET001";

    if (invalidStockItems.length > 0) {
      if (!isWardReqBill || !isOlet001Save || intentStatus === "Estimate") {
        setQtyErrors(stockErrorMap);
        const first = invalidStockItems[0];
        const itemName = first.name || first.item_name || "Medicine";
        toast.error(`"${itemName}" is out of stock. Please delete the out-of-stock item to proceed with billing.`, { autoClose: 4000 });
        return;
      }
      // For OLET001 Medicine Chart / Ward Request:
      // In-stock items will be billed and printed, while out-of-stock items will store item_id (dispatched_qty=0) and remain pending in Medicine Chart until restocked.
    }

    if (!isOlet001Save && !isWardReqBill) {
      const billableCount = currentMeds.filter((m) => Number(m.quantity || 0) > 0).length;
      if (billableCount === 0) {
        toast.warning("There are no in-stock medicines to bill right now.", { autoClose: 3500 });
        return;
      }
    }

    await proceedWithSave(intentStatus, currentMeds);
  };

  const executeSave = async (intentStatus, paymentMode, customMeds = null) => {
    setSaving(true);
    const isCredit = String(paymentMode || "").toLowerCase() === "credit";
    const resolvedPaymentMode = intentStatus === "Estimate" ? null : (isCredit ? "Credit" : "Cash");

    try {
      const activeMeds = customMeds || addedMedicines;
      // ── Ward Request → Convert to Bill ────────────────────────────────────
      // When the bill originates from MedicineChart ("Convert to Bill"), the
      // record already exists in the DB with its own Bill_id.
      // We skip save_oppharmacy_bill entirely and call finalize_bill directly.
      // finalize_bill handles: bill_no generation, stock update (blocked_quantity),
      // and setting billing_status → "Billed" (or "Processing" if partial/save-later).
      const isWardReqBill = Boolean(!loadedEstimateNo && (isWardRequest || wardRequestToLoad?.is_ward_request || wardRequestToLoad?.Bill_id));
      if (isWardReqBill && intentStatus !== "Estimate") {
        const hasBillId =
          recordId !== undefined &&
          recordId !== null &&
          recordId !== "" &&
          recordId !== 0;

        if (!hasBillId) {
          toast.error("Cannot finalize: Bill_id is missing for this ward request.", {
            autoClose: 3000,
          });
          setSaving(false);
          return;
        }

        const currentOutletCode = localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code") || outlet_code || "";

        // ── Build updated medicine list from live state, FILTERING OUT save_later items ──
        // ── 1. Distinguish billable in-stock items vs out-of-stock items vs deleted items ──
        const isItemBillable = (m) => {
          if (m.deleted_is || m.is_deleted) return false;
          if (m.is_nil_stock) return false;
          const reqQty = Number(m.quantity || m.qty || 0);
          if (reqQty <= 0) return false;
          const avail = m.available_stock != null ? Number(m.available_stock) : null;
          if (avail !== null && avail !== 9999 && avail <= 0) return false;
          return true;
        };

        const billableMeds = activeMeds.filter(isItemBillable);
        const outOfStockMeds = activeMeds.filter((m) => !isItemBillable(m) && !m.deleted_is && !m.is_deleted);

        // Map billable medicines with actual pricing & qty
        const mappedBillable = billableMeds.map((m) => {
          const pricing = calculateMedicinePricing(m);
          const prevDisp = Number(m.dispatched_qty || 0);
          const currentBilled = Number(pricing.qty || 0);
          const updatedDisp = prevDisp + currentBilled;
          const origReq = Number(m.requested_qty || m.orig_quantity || m.qty || m.quantity || updatedDisp);
          return {
            item_id: Number(m.item_id),
            stock_id: m.stock_id || m.id || undefined,
            batch_number: String(m.batch_number || ""),
            expiry_date: m.expiry_date || m.expiry || "",
            hsn_code: m.hsn_code || m.hsn || "",
            qty: pricing.qty,
            mrp: pricing.mrp,
            calculated_price: pricing.gross,
            CGST_Percentage: pricing.cgstRate,
            SGST_Percentage: pricing.sgstRate,
            cgst_rate: pricing.cgstRate,
            sgst_rate: pricing.sgstRate,
            CGST_Amt: pricing.cgstAmt,
            SGST_Amt: pricing.sgstAmt,
            cgst_amount: pricing.cgstAmt,
            sgst_amount: pricing.sgstAmt,
            discount: pricing.discVal,
            discount_type: pricing.discType,
            discount_value: pricing.discVal,
            discount_percent: "%",
            discount_amount: pricing.totalDiscountOnMrp,
            total: pricing.lineTotal,
            dosage: m.dosage || "",
            noOfDays: m.noOfDays || m.no_of_days || "",
            dose: m.dose || "",
            doseunit: m.doseunit || m.doseUnit || "",
            instruction: m.instruction || "",
            route: m.route || "",
            billed_qty: currentBilled,
            is_out_of_stock: false,
            ...(m.is_consumable_items ? { is_consumable_items: true } : {}),
            ...(m.substitute_for != null && m.substitute_for !== "" ? { substitute_for: m.substitute_for, is_substitute: true } : {}),
            dispatched_qty: updatedDisp,
            is_deleted: false,
            edit_history: m.edit_history || [],
          };
        });

        // Map out of stock medicines: preserve requested qty in qty, billed qty is 0 so 0 is added to dispatched, keeping them pending in Medicine Chart
        const mappedOutOfStock = outOfStockMeds.map((m) => {
          const pricing = calculateMedicinePricing(m);
          const reqQty = Number(m.orig_quantity || m.requested_qty || m.qty || m.quantity || 1);
          return {
            item_id: Number(m.item_id),
            stock_id: m.stock_id || m.id || undefined,
            outlet_code: m.outlet_code || currentOutletCode,
            batch_number: String(m.batch_number || ""),
            qty: reqQty,
            last_billed_qty: 0,
            billed_qty: 0,
            is_out_of_stock: true,
            mrp: pricing.mrp,
            calculated_price: 0,
            CGST_Percentage: pricing.cgstRate,
            SGST_Percentage: pricing.sgstRate,
            cgst_rate: pricing.cgstRate,
            sgst_rate: pricing.sgstRate,
            CGST_Amt: 0,
            SGST_Amt: 0,
            cgst_amount: 0,
            sgst_amount: 0,
            discount: 0,
            discount_type: pricing.discType,
            discount_value: 0,
            discount_percent: "%",
            discount_amount: 0,
            total: 0,
            dosage: m.dosage || "",
            noOfDays: m.noOfDays || m.no_of_days || "",
            dose: m.dose || "",
            doseunit: m.doseunit || m.doseUnit || "",
            instruction: m.instruction || "",
            route: m.route || "",
            ...(m.is_consumable_items ? { is_consumable_items: true } : {}),
            dispatched_qty: Number(m.dispatched_qty || 0),
            is_deleted: false,
            edit_history: m.edit_history || [],
          };
        });

        // Map deleted medicines: explicitly deleted by user -> mark is_deleted: true, save_later: false
        const mappedDeleted = deletedMedicines.map((m) => {
          const reqQty = Number(m.orig_quantity || m.requested_qty || m.qty || m.quantity || 1);
          return {
            item_id: Number(m.item_id),
            stock_id: m.stock_id || m.id || undefined,
            outlet_code: m.outlet_code || currentOutletCode,
            batch_number: String(m.batch_number || ""),
            qty: reqQty,
            last_billed_qty: 0,
            billed_qty: 0,
            save_later: false,
            mrp: m.mrp ?? m.price ?? 0,
            calculated_price: 0,
            CGST_Percentage: 0,
            SGST_Percentage: 0,
            CGST_Amt: 0,
            SGST_Amt: 0,
            total: 0,
            is_deleted: true,
            dispatched_qty: Number(m.dispatched_qty || 0),
            edit_history: m.edit_history || [],
          };
        });

        const finalMedicines = [...mappedBillable, ...mappedOutOfStock, ...mappedDeleted];

        if (billableMeds.length === 0) {
          setSaving(false);
          toast.warning("No billable in-stock medicines found.", { autoClose: 3000 });
          return;
        }

        // ── Recalculate totals from live frontend state (billable items only) ──
        const updatedGrossAmount = parseFloat(
          mappedBillable.reduce((s, m) => s + (m.calculated_price || 0), 0).toFixed(2)
        );

        const updatedItemDiscount = mappedBillable.reduce((sum, m) => {
          return sum + (m.discount_amount || 0);
        }, 0);

        const updatedTotalAmount = parseFloat(
          Math.max(0, updatedGrossAmount - updatedItemDiscount).toFixed(2)
        );

        const baseForOverall = Math.max(0, updatedTotalAmount);
        const overallDiscAmtFinal =
          overallDiscountType === "amount"
            ? parseFloat(overallDiscountValue || 0)
            : baseForOverall * (parseFloat(overallDiscountValue || 0) / 100);

        const updatedTotalDiscount = updatedItemDiscount + overallDiscAmtFinal;
        const updatedNetAmount = Math.round(
          Math.max(0, updatedTotalAmount - overallDiscAmtFinal)
        );

        const updatedTaxableValue = parseFloat(
          mappedBillable.reduce((s, m) => s + (Number(m.taxable_value) || 0), 0).toFixed(2)
        );
        const updatedCgstAmount = parseFloat(
          mappedBillable.reduce((s, m) => s + (Number(m.CGST_Amt) || 0), 0).toFixed(2)
        );
        const updatedSgstAmount = parseFloat(
          mappedBillable.reduce((s, m) => s + (Number(m.SGST_Amt) || 0), 0).toFixed(2)
        );

        console.log(
          "🏥 Ward request → calling finalize_bill | Bill_id:", recordId,
          "| updatedTotalAmount:", updatedTotalAmount,
          "| updatedNetAmount:", updatedNetAmount
        );

        const isInsuranceFinal =
          String(patientType || "").toLowerCase() === "insurance" ||
          Boolean(formData.is_insurance) ||
          String(formData.customer_type || "").toLowerCase() === "insurance";

        const finalizeReqNo = String(formData.request_no || wardRequestToLoad?.request_no || wardRequestToLoad?.requestNo || "").toUpperCase();
        const finalizeOrigMode = String(formData.billing_mode || wardRequestToLoad?.billing_mode || wardRequestToLoad?.billingMode || "").toUpperCase();
        const finalizeBillingMode = (finalizeOrigMode.includes("CATH") || finalizeReqNo.startsWith("CATH"))
          ? "CATH REQUEST"
          : (finalizeOrigMode.includes("OT") || finalizeReqNo.startsWith("OT"))
            ? "OT REQUEST"
            : (finalizeOrigMode.includes("DISCHARGE"))
              ? "DISCHARGE MEDICINE"
              : "WARD REQUEST";

        const finalizeRes = await apiRequest(`${HmsBaseUrl}finalize_bill/`, "POST", {
          Bill_id: parseInt(recordId),
          uhid: formData.uhid,
          is_ward_request: true,
          billing_mode: finalizeBillingMode,
          ...(wardRequestToLoad?.transfer_id ? { transfer_id: wardRequestToLoad.transfer_id } : {}),

          // ── Send updated medicine list & amounts so backend uses them ──
          medicine_particulars: finalMedicines,
          total_cgst_amount: updatedCgstAmount,
          total_sgst_amount: updatedSgstAmount,
          total_amount: updatedTotalAmount,
          net_amount: updatedNetAmount,
          overall_discount_type: overallDiscountValue && parseFloat(overallDiscountValue) > 0
            ? overallDiscountType : null,
          overall_discount_value: parseFloat(overallDiscountValue || 0),
          overall_discount_amount: parseFloat(overallDiscAmtFinal.toFixed(2)),
          payment_mode: resolvedPaymentMode,
          customer_type: isInsuranceFinal ? "Insurance" : (patientType || formData.customer_type || "General"),
          is_insurance: Boolean(isInsuranceFinal),
          inpatient_number: formData.inpatientNo || formData.inpatient_number || "",
          room_no: formData.roomNo || admissionRoomNo || "",
          insurance_company: insuranceName || formData.insuranceName || "",
        });

        console.log("finalize_bill RESPONSE:", finalizeRes);

        if (finalizeRes.success) {
          const savedBillNo = finalizeRes.data?.bill_no || finalizeRes.bill_no || "";
          const backendMsg = finalizeRes.data?.message || finalizeRes.message;
          toast.success(backendMsg || `Bill finalized successfully! #${savedBillNo}`, {
            autoClose: 2000,
          });
          try {
            localStorage.setItem("hms_last_billing_update", Date.now().toString());
            localStorage.setItem("hms_last_medichart_update", Date.now().toString());
            if (typeof BroadcastChannel !== "undefined") {
              new BroadcastChannel("hms_billing_channel").postMessage({
                type: "BILL_SAVED",
                billNo: savedBillNo,
                billId: recordId,
                isWardRequest: true,
              });
            }
          } catch (e) { }
          if (typeof onBillSaved === "function") {
            onBillSaved({ billNo: savedBillNo, billId: recordId, isWardRequest: true });
          }

          const rawDocName = finalizeRes.data?.doctor_name || finalizeRes.doctor_name || formData.doctor_name;
          const doctorName = formatDoctorDisplay(formData.doctor_id, rawDocName);
          const rawEmpName = finalizeRes.data?.billed_name || finalizeRes.data?.employee_name || finalizeRes.data?.created_by_name || finalizeRes.created_by_name || finalizeRes.employee_name;
          const employeeName = getSignatureEmployeeName(rawEmpName, finalizeRes.data?.billed_id || formData.cashier_id);

          const savedBillDate =
            finalizeRes.data?.bill_date ||
            finalizeRes.bill_date ||
            finalizeRes.data?.created_date ||
            finalizeRes.created_date ||
            new Date().toISOString();

          const savedBillDoc = finalizeRes.data?.saved_bill || finalizeRes.saved_bill || null;
          const dbMeds = (savedBillDoc?.medicine_particulars && savedBillDoc.medicine_particulars.length > 0)
            ? savedBillDoc.medicine_particulars.map((m, idx) => {
                const orig = (billableMeds || mappedBillable || [])[idx] || (billableMeds || mappedBillable || []).find(o => String(o.item_id) === String(m.item_id)) || {};
                const stockMatch = (medicines || []).find(s => String(s.item_id) === String(m.item_id) && (!m.batch_number || String(s.batch_number) === String(m.batch_number))) || {};
                const resolvedName = m.item_name || m.name || m.medicine_name || orig.item_name || orig.name || orig.medicine_name || stockMatch.item_name || stockMatch.name || "";
                const resolvedHsn = (m.hsn_code && m.hsn_code !== "—") ? m.hsn_code : (orig.hsn_code || orig.hsn || stockMatch.hsn_code || stockMatch.hsn || "—");
                return {
                  ...orig,
                  ...m,
                  item_name: resolvedName,
                  name: resolvedName,
                  hsn_code: resolvedHsn,
                };
              })
            : mappedBillable;

          const billableDbMeds = (dbMeds || mappedBillable).filter(m => {
            if (m.deleted_is || m.is_deleted || m.is_active === false || m.is_out_of_stock) return false;
            const bQty = (m.billed_qty !== undefined && m.billed_qty !== null && m.billed_qty !== "") ? Number(m.billed_qty) : null;
            const dQty = (m.dispatched_qty !== undefined && m.dispatched_qty !== null && m.dispatched_qty !== "") ? Number(m.dispatched_qty) : null;
            if (bQty !== null) return bQty > 0;
            if (dQty !== null) return dQty > 0;
            if (m.save_later || m.is_save_later) return false;
            return Number(m.qty || m.quantity || 0) > 0;
          });

          const dbTotal = savedBillDoc?.total_amount != null ? Number(savedBillDoc.total_amount) : updatedTotalAmount;
          const dbItemDisc = savedBillDoc?.total_item_discount != null ? Number(savedBillDoc.total_item_discount) : updatedItemDiscount;
          const dbTotDisc = savedBillDoc?.discount_amount != null ? Number(savedBillDoc.discount_amount) : updatedTotalDiscount;
          const dbNet = savedBillDoc?.net_amount != null ? Number(savedBillDoc.net_amount) : updatedNetAmount;
          const dbRoundOff = savedBillDoc?.round_off != null ? Number(savedBillDoc.round_off) : parseFloat((updatedNetAmount - (updatedTotalAmount - updatedTotalDiscount)).toFixed(2));
          const dbPayMode = savedBillDoc?.payment_mode || resolvedPaymentMode;

          const resolvedSavedBm = savedBillDoc?.billing_mode || formData.billing_mode || formData.billingMode || "WARD REQUEST";
          setPrintBillData({
            ...savedBillDoc,
            billNo: savedBillNo,
            billDate: savedBillDate,
            patientName: formData.name,
            uhid: formData.uhid,
            doctorName,
            employeeName,
            patientAge: patientAge || "",
            cashierId: formData.cashier_id || "",
            roomNo: savedBillDoc?.room_no || savedBillDoc?.roomNo || formData.roomNo || admissionRoomNo || "",
            inpatientNumber: savedBillDoc?.inpatient_number || savedBillDoc?.inpatientNo || savedBillDoc?.ip_number || formData.inpatientNo || formData.inpatient_number || formData.inpatientNumber || "",
            insuranceName: insuranceName || formData.insuranceName || (String(patientType || "").toLowerCase() === "insurance" ? "INSURANCE" : "") || "",
            billTypeName: formData.billTypeName || "OP Pharmacy",
            billing_mode: resolvedSavedBm,
            billingMode: resolvedSavedBm,
            is_ward_request: true,
            isWardRequest: true,
            outlet_code: savedBillDoc?.outlet_code || localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code") || "",
            medicines: [...billableDbMeds],
            totalAmount: dbTotal,
            totalItemDiscount: dbItemDisc,
            discount_amount: dbTotDisc,
            overallDiscountType: savedBillDoc?.overall_discount_type || overallDiscountType,
            overallDiscountValue: savedBillDoc?.overall_discount_value != null ? savedBillDoc.overall_discount_value : overallDiscountValue,
            overallDiscountAmount: savedBillDoc?.overall_discount_amount != null ? Number(savedBillDoc.overall_discount_amount) : overallDiscAmtFinal,
            totalDiscount: dbTotDisc,
            round_off: dbRoundOff,
            netAmount: dbNet,
            payment_mode: dbPayMode,
            paymentMode: dbPayMode,
          });

          // ✅ 1. Only for selected_outlet OLET002: Print bill is generated after collecting payment in Cash Counter (not on Save Bill)
          // ✅ 2. For selected_outlet OLET001 & others: Print bill comes immediately as usual on Save Bill
          const currentOutletWard = String(
            localStorage.getItem("selected_outlet") ||
            localStorage.getItem("outlet_code") ||
            ""
          ).trim().toUpperCase();
          const isOlet002Ward = currentOutletWard === "OLET002" || currentOutletWard === "2" || currentOutletWard.includes("OLET002") || currentOutletWard.includes("OP PHARMACY");

          if (!isOlet002Ward) {
            if (mappedBillable.length > 0) {
              setShowPrintModal(true);
            } else {
              toast.info("Ward request updated. Out-of-stock items remain pending in Medicine Chart.", { autoClose: 3500 });
            }
          }

          // Deduct billed stock in memory immediately for 0ms instant UI update
          const billedItems = [...mappedBillable];
          setMedicines((prevMeds) => {
            if (!Array.isArray(prevMeds) || prevMeds.length === 0) return prevMeds;
            const deductionMap = {};
            billedItems.forEach((it) => {
              const key = `${it.item_id}_${it.batch_number}`;
              deductionMap[key] = (deductionMap[key] || 0) + Number(it.quantity || it.qty || 0);
            });
            return prevMeds.map((med) => {
              if (Array.isArray(med.batches) && med.batches.length > 0) {
                let changed = false;
                const updatedBatches = med.batches.map((b) => {
                  const bKey = `${b.item_id ?? med.item_id}_${b.batch_number}`;
                  if (deductionMap[bKey]) {
                    changed = true;
                    const newAvail = Math.max(0, (Number(b.available_stock) || 0) - deductionMap[bKey]);
                    return { ...b, available_stock: newAvail, is_nil_stock: newAvail <= 0 };
                  }
                  return b;
                });
                if (!changed) return med;
                const inStock = updatedBatches.filter((b) => Number(b.available_stock || 0) > 0);
                const newOverall = inStock.reduce((sum, b) => sum + Number(b.available_stock || 0), 0);
                return {
                  ...med,
                  batches: updatedBatches,
                  available_stock: newOverall,
                  overall_available_stock: newOverall,
                  batch_count: newOverall > 0 ? inStock.length : updatedBatches.length,
                  is_nil_stock: newOverall <= 0,
                };
              }
              const key = `${med.item_id}_${med.batch_number}`;
              if (deductionMap[key]) {
                const newAvail = Math.max(0, (Number(med.available_stock) || 0) - deductionMap[key]);
                return {
                  ...med,
                  available_stock: newAvail,
                  is_nil_stock: newAvail <= 0,
                };
              }
              return med;
            });
          });
          setFilteredModalMedicines([]);
          fetchMedicines();

          resetForm();
          setTodayBillDate();
        } else {
          // ── Surface ip_advance exceed error prominently ───────────────────
          const backendErr =
            finalizeRes.data?.error ||
            finalizeRes.error ||
            "Finalize bill failed.";

          if (
            backendErr === "Billing Exceeds From IP Advance" ||
            (finalizeRes.data?.ip_advance !== undefined)
          ) {
            const ipAdv = parseFloat(finalizeRes.data?.ip_advance) || 0;
            const cumul = parseFloat(finalizeRes.data?.cumulative_total) || 0;
            const exist = parseFloat(finalizeRes.data?.existing_billed) || 0;

            toast.error(
              `⚠️ Billing Exceeds From IP Advance\n` +
              `IP Advance: ₹${ipAdv.toFixed(2)} | ` +
              `Already Billed: ₹${exist.toFixed(2)} | ` +
              `Current Bill: ₹${(cumul - exist).toFixed(2)} | ` +
              `Total: ₹${cumul.toFixed(2)}`,
              { autoClose: 6000 }
            );
          } else {
            toast.error(backendErr, { autoClose: 3000 });
          }
        }

        return; // ← done; skip the normal save_oppharmacy_bill path below
      }

      // ── Normal save path (Direct bill / Estimate / Edit bill) ─────────────
      // Only track deleted items if editing an existing bill (for audit history).
      // On new bills, items removed before saving should never be sent to the database.
      const mappedDeletedNormal = (isEditMode && formData.billNo)
        ? deletedMedicines.map((m) => ({
          item_id: Number(m.item_id),
          batch_number: String(m.batch_number || ""),
          expiry_date: m.expiry_date || m.expiry || "",
          hsn_code: m.hsn_code || m.hsn || "",
          qty: 0,
          mrp: m.mrp ?? m.price ?? 0,
          calculated_price: 0,
          CGST_Percentage: 0,
          SGST_Percentage: 0,
          CGST_Amt: 0,
          SGST_Amt: 0,
          total: 0,
          is_deleted: true,
          dispatched_qty: 0,
          edit_history: m.edit_history || [],
        }))
        : [];

      const finalItems = [
        ...addedMedicines.map((m) => {
          const pricing = calculateMedicinePricing(m);
          const availStk = m.available_stock != null && m.available_stock !== 9999 ? Number(m.available_stock) : null;
          const isOos = Boolean(m.is_nil_stock || m.is_out_of_stock || (availStk !== null && availStk <= 0));

          return {
            item_id: Number(m.item_id),
            item_name: m.item_name || m.name || m.medicine_name || "",
            batch_number: String(m.batch_number || ""),
            expiry_date: m.expiry_date || m.expiry || "",
            hsn_code: m.hsn_code || m.hsn || "",
            qty: isOos ? Number(m.orig_quantity || m.requested_qty || m.quantity || m.qty || 1) : pricing.qty,
            billed_qty: isOos ? 0 : pricing.qty,
            dispatched_qty: isOos ? 0 : pricing.qty,
            is_out_of_stock: isOos,
            is_nil_stock: Boolean(m.is_nil_stock),
            available_stock: m.available_stock,
            mrp: pricing.mrp,
            calculated_price: isOos ? 0 : pricing.gross,
            dosage: m.dosage || "",
            noOfDays: m.noOfDays || m.no_of_days || "",
            dose: m.dose || "",
            doseunit: m.doseunit || m.doseUnit || "",
            instruction: m.instruction || "",
            route: m.route || "",
            cgst_rate: pricing.cgstRate,
            sgst_rate: pricing.sgstRate,
            CGST_Percentage: pricing.cgstRate,
            SGST_Percentage: pricing.sgstRate,
            cgst_amount: isOos ? 0 : pricing.cgstAmt,
            sgst_amount: isOos ? 0 : pricing.sgstAmt,
            CGST_Amt: isOos ? 0 : pricing.cgstAmt,
            SGST_Amt: isOos ? 0 : pricing.sgstAmt,
            discount_type: pricing.discType,
            discount_value: isOos ? 0 : pricing.discVal,
            discount_percent: "%",
            discount_amount: isOos ? 0 : pricing.totalDiscountOnMrp,
            discount: isOos ? 0 : pricing.discVal,
            total: isOos ? 0 : pricing.lineTotal,
            is_deleted: false,
          };
        }),
        ...mappedDeletedNormal
      ];

      const baseForOverallFinal = Math.max(0, grossTotalAmount - totalItemDiscount);
      const overallDiscAmtFinal =
        overallDiscountType === "amount"
          ? parseFloat(overallDiscountValue || 0)
          : baseForOverallFinal * (parseFloat(overallDiscountValue || 0) / 100);

      const totalDiscAmtFinal = totalItemDiscount + overallDiscAmtFinal;
      const totalAmountFinal = Math.max(0, grossTotalAmount - totalItemDiscount);
      const rawNetAmount = Math.max(0, totalAmountFinal - overallDiscAmtFinal);
      const roundedNet = Math.round(rawNetAmount);
      const roundOffValue = parseFloat((roundedNet - rawNetAmount).toFixed(2));

      let status = "";
      let billing_mode = "";

      const isSavingEstimateFromWard = Boolean(
        intentStatus === "Estimate" && (isWardRequest || wardRequestToLoad) && !loadedEstimateNo
      );

      if (intentStatus === "Estimate") {
        status = "Estimate";
        billing_mode = "ESTIMATE";
      } else {
        status = "Billed";
        if (loadedEstimateNo) {
          billing_mode = "ESTIMATE";
        } else if (isWardRequest || wardRequestToLoad) {
          const reqNo = String(formData.request_no || wardRequestToLoad?.request_no || wardRequestToLoad?.requestNo || "").toUpperCase();
          const origMode = String(formData.billing_mode || wardRequestToLoad?.billing_mode || wardRequestToLoad?.billingMode || "").toUpperCase();
          if (origMode.includes("OT") || reqNo.startsWith("OT")) {
            billing_mode = "OT REQUEST";
          } else if (origMode.includes("DISCHARGE")) {
            billing_mode = "DISCHARGE MEDICINE";
          } else {
            billing_mode = "WARD REQUEST";
          }
        } else {
          billing_mode = isCredit ? "IP CREDIT" : "DIRECT";
        }
      }

      // ✅ Calculate age from dob (stored in formData when patient was selected)
      let ageYears = 0;
      if (formData.dob) {
        const dob = new Date(formData.dob);
        const today = new Date();
        let years = today.getFullYear() - dob.getFullYear();
        const months = today.getMonth() - dob.getMonth();
        const days = today.getDate() - dob.getDate();
        if (months < 0 || (months === 0 && days < 0)) years -= 1;
        ageYears = years;
      } else {
        ageYears = patientAge ? parseInt(patientAge, 10) || 0 : 0;
      }

      const activeOutletCode = localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code") || "";

      const totalTaxableVal = parseFloat(
        addedMedicines.reduce((sum, m) => {
          const p = calculateMedicinePricing(m);
          return sum + (Number(p.taxableValue) || 0);
        }, 0).toFixed(2)
      );
      const totalCgstVal = parseFloat(
        finalItems.reduce((sum, m) => sum + (Number(m.CGST_Amt !== undefined ? m.CGST_Amt : (m.cgst_amount || 0)) || 0), 0).toFixed(2)
      );
      const totalSgstVal = parseFloat(
        finalItems.reduce((sum, m) => sum + (Number(m.SGST_Amt !== undefined ? m.SGST_Amt : (m.sgst_amount || 0)) || 0), 0).toFixed(2)
      );

      const basePayload = {
        is_active: true,
        bill_date: formData.billDate,
        bill_type: formData.billType,
        uhid: formData.uhid,
        inpatient_number: formData.inpatientNo || formData.inpatient_number || "",
        age: ageYears,
        dob: formData.dob || "",
        doctor_id: formData.doctor_id,
        room_no: formData.roomNo || admissionRoomNo || "",
        insurance_company: insuranceName || formData.insuranceName || "",
        customer_type: patientType || formData.customer_type || "",
        is_insurance: Boolean(formData.is_insurance || String(patientType || "").toLowerCase() === "insurance"),
        is_shanmuga360: Boolean(formData.is_shanmuga360),
        order_ID: formData.is_shanmuga360 ? (formData.order_ID || "").trim() || null : null,
        medicine_particulars: finalItems,
        total_cgst_amount: totalCgstVal,
        total_sgst_amount: totalSgstVal,
        total_amount: parseFloat(totalAmount.toFixed(2)),
        total_item_discount: parseFloat(totalItemDiscount.toFixed(2)),
        discount_amount: parseFloat(totalDiscAmtFinal.toFixed(2)),
        overall_discount_type: overallDiscountValue && parseFloat(overallDiscountValue) > 0
          ? overallDiscountType
          : null,
        overall_discount_value: parseFloat(overallDiscountValue || 0),
        overall_discount_amount: parseFloat(overallDiscAmtFinal.toFixed(2)),
        actual_net_amount: parseFloat(rawNetAmount.toFixed(2)),
        round_off: roundOffValue,
        net_amount: roundedNet,
        status,
        billing_mode,
        payment_mode: resolvedPaymentMode,
        patient_name: (formData.name || "").trim(),
        ...(wardRequestToLoad?.transfer_id ? { transfer_id: wardRequestToLoad.transfer_id } : {}),
        ...(wardRequestToLoad?.is_transferred ? { is_transferred: true } : {}),
      };

      let response;

      const hasBillId = recordId !== undefined && recordId !== null && recordId !== "" && recordId !== 0;

      console.log(
        "💾 executeSave | intent:", intentStatus,
        "| paymentMode:", paymentMode,
        "| recordId:", recordId,
        "| hasBillId:", hasBillId,
        "| loadedEstimateNo:", loadedEstimateNo
      );

      const isEstimateFlow = status === "Estimate" || Boolean(loadedEstimateNo);
      const targetEndpoint = isEstimateFlow ? "save_estimate_pharmacy_billing/" : "save_pharmacy_bill/";

      if (hasBillId && !isSavingEstimateFromWard) {
        const patchPayload = {
          ...basePayload,
          Bill_id: parseInt(recordId),
          edit_reason: editReason.trim() || undefined,
        };
        response = await apiRequest(`${HmsBaseUrl}${targetEndpoint}`, "PATCH", patchPayload);
      } else {
        response = await apiRequest(`${HmsBaseUrl}${targetEndpoint}`, "POST", basePayload);
      }

      console.log("API RESPONSE:", response);

      if (!hasBillId) {
        const newBillId = response?.data?.Bill_id ?? response?.Bill_id ?? null;
        if (newBillId) {
          setRecordId(newBillId);
        }
      }

      if (response.success) {
        // Deduct billed stock in memory immediately for 0ms instant UI update
        const billedItems = [...addedMedicines];
        setMedicines((prevMeds) => {
          if (!Array.isArray(prevMeds) || prevMeds.length === 0) return prevMeds;
          const deductionMap = {};
          billedItems.forEach((it) => {
            const key = `${it.item_id}_${it.batch_number}`;
            deductionMap[key] = (deductionMap[key] || 0) + Number(it.quantity || it.qty || 0);
          });
          return prevMeds.map((med) => {
            const key = `${med.item_id}_${med.batch_number}`;
            if (deductionMap[key]) {
              const newAvail = Math.max(0, (Number(med.available_stock) || 0) - deductionMap[key]);
              return {
                ...med,
                available_stock: newAvail,
                is_nil_stock: newAvail <= 0,
              };
            }
            return med;
          });
        });
        setFilteredModalMedicines([]);
        fetchMedicines();

        const backendMsg = response.data?.message || response.message;
        if (status === "Estimate") {
          const estNo = response.data?.estimate_no || response.estimate_no || "";
          toast.success(backendMsg || `Estimate saved! #${estNo}`, { autoClose: 2000 });
          try {
            localStorage.setItem("hms_last_billing_update", Date.now().toString());
            localStorage.setItem("hms_last_medichart_update", Date.now().toString());
            if (typeof BroadcastChannel !== "undefined") {
              new BroadcastChannel("hms_billing_channel").postMessage({
                type: "ESTIMATE_SAVED",
                estimateNo: estNo,
                billId: recordId,
              });
            }
          } catch (e) { }
          if (typeof onEstimateSaved === "function") onEstimateSaved();
          resetForm();
          setTodayBillDate();
        } else {
          const savedBillNo = response.data?.bill_no || response.bill_no || "";
          toast.success(backendMsg || `Bill saved successfully! #${savedBillNo}`, { autoClose: 2000 });
          try {
            localStorage.setItem("hms_last_billing_update", Date.now().toString());
            localStorage.setItem("hms_last_medichart_update", Date.now().toString());
            if (typeof BroadcastChannel !== "undefined") {
              new BroadcastChannel("hms_billing_channel").postMessage({
                type: "BILL_SAVED",
                billNo: savedBillNo,
                billId: recordId,
                isWardRequest: Boolean(isWardRequest),
              });
            }
          } catch (e) { }
          if (typeof onBillSaved === "function") {
            onBillSaved({ billNo: savedBillNo, billId: recordId, isWardRequest: Boolean(isWardRequest) });
          }
          const rawDocName = response.data?.doctor_name || response.doctor_name || formData.doctor_name;
          const doctorName = formatDoctorDisplay(formData.doctor_id, rawDocName);
          const rawEmpName = response.data?.billed_name || response.data?.employee_name || response.data?.created_by_name || response.created_by_name || response.employee_name;
          const employeeName = getSignatureEmployeeName(rawEmpName, response.data?.billed_id || formData.cashier_id);

          const savedBillDate =
            response.data?.bill_date ||
            response.bill_date ||
            response.data?.created_date ||
            response.created_date ||
            new Date().toISOString();

          const savedBillDoc = response.data?.saved_bill || response.saved_bill || null;
          const dbMeds = (savedBillDoc?.medicine_particulars && savedBillDoc.medicine_particulars.length > 0)
            ? savedBillDoc.medicine_particulars.map((m, idx) => {
                const orig = (addedMedicines || [])[idx] || (addedMedicines || []).find(o => String(o.item_id) === String(m.item_id)) || {};
                const stockMatch = (medicines || []).find(s => String(s.item_id) === String(m.item_id) && (!m.batch_number || String(s.batch_number) === String(m.batch_number))) || {};
                const resolvedName = m.item_name || m.name || m.medicine_name || orig.item_name || orig.name || orig.medicine_name || stockMatch.item_name || stockMatch.name || "";
                const resolvedHsn = (m.hsn_code && m.hsn_code !== "—") ? m.hsn_code : (orig.hsn_code || orig.hsn || stockMatch.hsn_code || stockMatch.hsn || "—");
                return {
                  ...orig,
                  ...m,
                  item_name: resolvedName,
                  name: resolvedName,
                  hsn_code: resolvedHsn,
                };
              })
            : addedMedicines;

          const billableDbMeds = (dbMeds || addedMedicines).filter(m => {
            if (m.deleted_is || m.is_deleted || m.is_active === false || m.is_out_of_stock) return false;
            const bQty = (m.billed_qty !== undefined && m.billed_qty !== null && m.billed_qty !== "") ? Number(m.billed_qty) : null;
            const dQty = (m.dispatched_qty !== undefined && m.dispatched_qty !== null && m.dispatched_qty !== "") ? Number(m.dispatched_qty) : null;
            if (bQty !== null) return bQty > 0;
            if (dQty !== null) return dQty > 0;
            if (m.save_later || m.is_save_later) return false;
            return Number(m.qty || m.quantity || 0) > 0;
          });

          const dbTotal = savedBillDoc?.total_amount != null ? Number(savedBillDoc.total_amount) : grossTotalAmount;
          const dbItemDisc = savedBillDoc?.total_item_discount != null ? Number(savedBillDoc.total_item_discount) : totalItemDiscount;
          const dbTotDisc = savedBillDoc?.discount_amount != null ? Number(savedBillDoc.discount_amount) : totalDiscAmtFinal;
          const dbNet = savedBillDoc?.net_amount != null ? Number(savedBillDoc.net_amount) : roundedNet;
          const dbRoundOff = savedBillDoc?.round_off != null ? Number(savedBillDoc.round_off) : roundOffValue;
          const dbPayMode = savedBillDoc?.payment_mode || resolvedPaymentMode;

          const resolvedDirectBm = savedBillDoc?.billing_mode || formData.billing_mode || formData.billingMode || "";
          setPrintBillData({
            ...savedBillDoc,
            billNo: savedBillNo,
            billDate: savedBillDate,
            patientName: formData.name,
            uhid: formData.uhid,
            doctorName,
            employeeName,
            patientAge: patientAge || "",
            cashierId: formData.cashier_id || "",
            roomNo: savedBillDoc?.room_no || savedBillDoc?.roomNo || formData.roomNo || admissionRoomNo || "",
            inpatientNumber: savedBillDoc?.inpatient_number || savedBillDoc?.inpatientNo || savedBillDoc?.ip_number || formData.inpatientNo || formData.inpatient_number || formData.inpatientNumber || "",
            insuranceName: insuranceName || formData.insuranceName || (String(patientType || "").toLowerCase() === "insurance" ? "INSURANCE" : "") || "",
            billTypeName: formData.billTypeName || "OP Pharmacy",
            billing_mode: resolvedDirectBm,
            billingMode: resolvedDirectBm,
            is_ward_request: Boolean(savedBillDoc?.is_ward_request || formData.is_ward_request),
            isWardRequest: Boolean(savedBillDoc?.is_ward_request || formData.is_ward_request),
            outlet_code: savedBillDoc?.outlet_code || localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code") || "",
            medicines: [...billableDbMeds],
            totalAmount: dbTotal,
            totalItemDiscount: dbItemDisc,
            discount_amount: dbTotDisc,
            overallDiscountType: savedBillDoc?.overall_discount_type || overallDiscountType,
            overallDiscountValue: savedBillDoc?.overall_discount_value != null ? savedBillDoc.overall_discount_value : overallDiscountValue,
            overallDiscountAmount: savedBillDoc?.overall_discount_amount != null ? Number(savedBillDoc.overall_discount_amount) : overallDiscAmtFinal,
            totalDiscount: dbTotDisc,
            actual_net_amount: savedBillDoc?.net_amount != null ? Number(savedBillDoc.net_amount) : rawNetAmount,
            round_off: dbRoundOff,
            netAmount: dbNet,
            payment_mode: dbPayMode,
            paymentMode: dbPayMode,
          });

          // ✅ 1. Only for selected_outlet OLET002: Print bill is generated after collecting payment in Cash Counter
          // ✅ 2. For selected_outlet OLET001 & others: Print bill comes immediately as usual on Save Bill
          const currentOutletDirect = String(
            localStorage.getItem("selected_outlet") ||
            localStorage.getItem("outlet_code") ||
            ""
          ).trim().toUpperCase();
          const isOlet002Direct = currentOutletDirect === "OLET002" || currentOutletDirect === "2" || currentOutletDirect.includes("OLET002") || currentOutletDirect.includes("OP PHARMACY");

          if (!isOlet002Direct) {
            if (billableDbMeds.length > 0) {
              setShowPrintModal(true);
            } else {
              toast.info("No items to print.", { autoClose: 3000 });
            }
          }

          resetForm();
          setTodayBillDate();
        }
      } else {
        const backendErr = response.data?.error || response.error;
        toast.error(backendErr || "Save failed.", { autoClose: 2000 });
      }

    } catch (error) {
      console.error("Error saving:", error);
      toast.error("Failed to save.", { autoClose: 2000 });
    } finally {
      setSaving(false);
    }
  };

  const setTodayBillDate = () => {
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    setFormData(prev => ({ ...prev, billDate: today }));
  };

  useEffect(() => {
    setTodayBillDate();
  }, []);

  const parseOrderedDictMeds = (raw) => {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;

    try { return JSON.parse(raw); } catch { /* fall through */ }

    const results = [];
    const dictPattern = /OrderedDict\(\[([^\]]*(?:\[[^\]]*\][^\]]*)*)\]\)/g;
    let dictMatch;
    while ((dictMatch = dictPattern.exec(raw)) !== null) {
      const inner = dictMatch[1];
      const obj = {};
      const pairPattern = /\('([^']+)',\s*([^)]+?)\s*\)(?=\s*(?:,|\]))/g;
      let pairMatch;
      while ((pairMatch = pairPattern.exec(inner)) !== null) {
        const key = pairMatch[1];
        let val = pairMatch[2].trim();
        if (val === "None") val = null;
        else if (val === "True") val = true;
        else if (val === "False") val = false;
        else if (/^\[/.test(val)) val = [];
        else if (/^'(.*)'$/.test(val)) val = val.slice(1, -1);
        else if (!isNaN(Number(val))) val = Number(val);
        obj[key] = val;
      }
      if (Object.keys(obj).length > 0) results.push(obj);
    }

    if (results.length > 0) return results;

    try {
      const jsonLike = raw
        .replace(/OrderedDict\(\[/g, "[")
        .replace(/\]\)/g, "]")
        .replace(/'/g, '"')
        .replace(/True/g, "true")
        .replace(/False/g, "false")
        .replace(/None/g, "null");
      return JSON.parse(jsonLike);
    } catch { /* give up */ }

    console.warn("parseOrderedDictMeds: failed to parse", raw);
    return [];
  };

  const convertEstimate = async (estimate) => {
    if (!estimate.Bill_id) {
      toast.error("Estimate is missing Bill_id — cannot load.", { autoClose: 2000 });
      return;
    }

    const resolvedEstimateBillTypeName =
      estimate.bill_type_name ||
      estimate.bill_name ||
      billTypes.find(bt => String(bt.bill_type) === String(estimate.bill_type))?.bill_name ||
      "";

    // ── Step 1: Set the bill/form header fields first ─────────────────────────
    setFormData((prev) => ({
      ...prev,
      name: estimate.patient_name || "",
      uhid: estimate.uhid || "",
      inpatientNo: estimate.inpatient_number || "",
      doctor_id: estimate.doctor_id || "",
      doctor_name: estimate.doctor_name || "",
      roomNo: estimate.room_no || "",
      billType: estimate.bill_type || "",
      billTypeName: resolvedEstimateBillTypeName,
    }));

    // ── Step 2: Fetch full patient record to populate Additional Details ──────
    // This mirrors what handleUHIDSelect does after picking a patient from the
    // UHID modal — we need address, mobile, age, customer_type, etc.
    if (estimate.uhid) {
      try {
        const res = await apiRequest(
          `${HmsBaseUrl}patient_details/?uhid=${encodeURIComponent(estimate.uhid)}`,
          "GET"
        );

        // API returns { success, data: [...] }; apiRequest may wrap it one level deeper
        const resBody = res.data ?? res;
        const patients = res.success
          ? Array.isArray(resBody?.data)
            ? resBody.data
            : Array.isArray(resBody)
              ? resBody
              : []
          : [];

        const p = patients.length > 0 ? patients[0] : null;

        if (p) {
          setPatientType(p.customer_type || "");
          setAddress(p.permanent_address || "");
          setPlace(p.area || "");
          setMobilePhone(p.mobilePhone || p.mobile || "");

          // ✅ Save dob into formData for age calculation at save time
          setFormData((prev) => ({
            ...prev,
            dob: p.dob || "",
          }));

          // ✅ Age calculation
          if (p.dob) {
            const dob = new Date(p.dob);
            const today = new Date();

            let years = today.getFullYear() - dob.getFullYear();
            let months = today.getMonth() - dob.getMonth();
            let days = today.getDate() - dob.getDate();

            if (days < 0) {
              months -= 1;
              days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
            }

            if (months < 0) {
              years -= 1;
              months += 12;
            }

            setPatientAge(`${years}Y ${months}M ${days}D`);
          } else if (p.age) {
            setPatientAge(String(p.age));
          } else {
            setPatientAge("");
          }
        }

      } catch (err) {
        console.warn("convertEstimate: could not fetch patient details —", err);
      }

      // ✅ Admission status
      fetchAdmissionStatus(estimate.uhid);
    }

    // ── Step 4: Resolve medicine rows ─────────────────────────────────────────
    const rawMeds = parseOrderedDictMeds(estimate.medicine_particulars).filter(
      (item) => item && !item.is_deleted && !item.deleted_is && item.is_active !== false
    );

    // ── Fix: in convertWardRequest, replace the loadedMedicines map ──────────
    const loadedMedicines = rawMeds.map((item) => {
      const stockMatch =
        medicines.find(
          (s) =>
            (String(s.item_id) === String(item.item_id) ||
              (s.stock_id != null && String(s.stock_id) === String(item.item_id)) ||
              (s.id != null && String(s.id) === String(item.item_id))) &&
            String(s.batch_number) === String(item.batch_number)
        ) ||
        medicines.find(
          (s) =>
            String(s.item_id) === String(item.item_id) ||
            (s.stock_id != null && String(s.stock_id) === String(item.item_id)) ||
            (s.id != null && String(s.id) === String(item.item_id))
        );

      const resolvedItemName =
        (item.item_name && !String(item.item_name).startsWith("Item #") ? item.item_name : null) ||
        (item.medicine_name && !String(item.medicine_name).startsWith("Item #") ? item.medicine_name : null) ||
        (item.name && !String(item.name).startsWith("Item #") ? item.name : null) ||
        stockMatch?.name ||
        stockMatch?.item_name ||
        item.item_name ||
        item.medicine_name ||
        item.name ||
        (item.item_id ? `Item #${item.item_id}` : "");

      const rawQty = Number(item.qty ?? item.quantity ?? 0);
      const availStock = item.available_stock != null ? Number(item.available_stock) : (stockMatch?.available_stock != null ? Number(stockMatch.available_stock) : 9999);

      let billingQty = rawQty;
      let isCapped = false;
      if (availStock !== 9999 && !isNaN(availStock) && availStock > 0 && rawQty > availStock) {
        billingQty = availStock;
        isCapped = true;
      }
      const qty = billingQty;

      // Preserve Estimate MRP first; only fall back to stockMatch if estimate item has no MRP
      const mrp = parseFloat(item.mrp || item.price || stockMatch?.mrp || 0);
      const price = mrp;

      let discVal = parseFloat(item.discount_value ?? item.discount_percent ?? item.discount ?? 0);
      let discType = item.discount_type || "percent";
      if ((!discVal || isNaN(discVal)) && parseFloat(item.discount_amount || 0) > 0) {
        discVal = parseFloat(item.discount_amount);
        discType = "amount";
      }

      // Reverse calculate pricing accurately
      const pricing = calculateMedicinePricing({
        ...stockMatch,
        ...item,
        is_saved_bill: !isCapped,
        unit_cgst_amt: stockMatch?.unit_cgst_amt ?? stockMatch?.CGST_Amt ?? stockMatch?.cgst_amount ?? item.unit_cgst_amt,
        unit_sgst_amt: stockMatch?.unit_sgst_amt ?? stockMatch?.SGST_Amt ?? stockMatch?.sgst_amount ?? item.unit_sgst_amt,
        mrp: mrp,
        price: price,
        discount_type: discType,
        discount_value: discVal,
      }, qty, discVal);

      const cgstRatePerUnit = pricing.cgstRate;
      const sgstRatePerUnit = pricing.sgstRate;
      const cgstAmt = pricing.cgstAmt;
      const sgstAmt = pricing.sgstAmt;

      return {
        item_id: item.item_id,
        item_name: resolvedItemName,
        name: resolvedItemName,
        batch_number: item.batch_number || stockMatch?.batch_number || "",
        quantity: qty,
        requested_qty: rawQty,
        stock_capped: isCapped,
        mrp: mrp,
        product_value: pricing.productValue,
        taxable_value: pricing.taxableValue,
        hsn_code: stockMatch?.hsn_code || "—",
        cgst_rate: cgstRatePerUnit,
        cgst_amount: cgstAmt,
        sgst_rate: sgstRatePerUnit,
        sgst_amount: sgstAmt,
        CGST_Percentage: cgstRatePerUnit,
        SGST_Percentage: sgstRatePerUnit,
        CGST_Amt: cgstAmt,
        SGST_Amt: sgstAmt,
        unit_cgst_amt: pricing.unitCgstAmt,
        unit_sgst_amt: pricing.unitSgstAmt,
        expiry_date: stockMatch?.expiry_date || "—",
        available_stock: availStock,
        dosage: item.dosage || "",
        noOfDays: item.noOfDays || "",
        discount_type: discType,
        discount_value: discVal > 0 ? discVal : (item.discount_value === 0 || item.discount_value === "0" ? "" : (item.discount_value || "")),
        discount_percent: "%",
        discount_amount: pricing.discAmtOnBase,
        discount: discVal > 0 ? discVal : "",
        total: parseFloat((item.total != null && !isCapped ? item.total : pricing.lineTotal).toFixed(2)),
        edit_history: [],
      };
    });

    setAddedMedicines(loadedMedicines);
    setOverallDiscountType(estimate.overall_discount_type || "percent");
    setOverallDiscountValue(
      estimate.overall_discount_value != null ? String(estimate.overall_discount_value) : ""
    );

    setRecordId(estimate.Bill_id);
    setLoadedEstimateNo(estimate.estimate_no);
    setBillingType("Estimate");
    setIsEditMode(true);

    console.log(
      "✅ Estimate loaded | Bill_id:", estimate.Bill_id,
      "| estimate_no:", estimate.estimate_no,
      "| uhid:", estimate.uhid
    );
  };

  // ── Convert Ward Request → Bill ────────────────────────────────────────────
  const convertWardRequest = async (wardReq) => {
    if (!wardReq) return;
    setDeletedMedicines([]);

    // ── 1. Fill header fields immediately so the form is not blank ────────
    const billDateStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

    const custType = wardReq.customer_type || wardReq.patient_details?.customer_type || "General";
    const insComp = wardReq.insurance_company || wardReq.patient_details?.insurance_company || wardReq.company_code || "";
    const isOt = String(wardReq.billing_mode || wardReq.billingMode || wardReq.request_no || "").toUpperCase().includes("OT");
    const wardBillingMode = isOt ? "OT REQUEST" : (String(wardReq.billing_mode || "").toUpperCase().includes("DISCHARGE") ? "DISCHARGE MEDICINE" : "WARD REQUEST");

    setFormData((prev) => ({
      ...prev,
      uhid: wardReq.uhid || "",
      inpatientNo: wardReq.inpatient_number || wardReq.ip_number || prev.inpatientNo || "",
      name: wardReq.patient_name || wardReq.patient_details?.patient_name || "",
      doctor_id: wardReq.doctor_id || "",
      doctor_name: wardReq.doctor_name || wardReq.patient_details?.doctor_name || "",
      billing_mode: wardBillingMode,
      request_no: wardReq.request_no || wardReq.requestNo || "",
      roomNo: (() => {
        const isOt = String(wardReq.billing_mode || wardReq.billingMode || "").toUpperCase().includes("OT");
        if (isOt) return "OT Request";
        const rm = wardReq.room_no || wardReq.ward_name || "";
        return (rm && rm !== "-" && rm !== "—") ? rm : "";
      })(),
      billType: wardReq.bill_type || 18,
      billTypeName: wardReq.bill_type_name || wardReq.bill_name || "PHARMACY IP BILL",
      billDate: billDateStr,
      is_insurance: Boolean(wardReq.is_insurance || insComp || custType.toLowerCase().includes("insurance")),
      customer_type: custType,
      insuranceName: insComp,
    }));

    setPatientType(custType);
    setInsuranceName(insComp);
    setAddress(wardReq.address || wardReq.patient_details?.address || "");
    setPlace(wardReq.place || wardReq.patient_details?.place || "");
    setMobilePhone(wardReq.mobile || wardReq.patient_details?.mobile || "");
    if (wardReq.age) setPatientAge(String(wardReq.age));
    if (wardReq.admission_status) setAdmissionStatus(wardReq.admission_status);

    // ── 2. Fetch full patient details from API (same as convertEstimate) ──
    // This guarantees all Additional-Details fields are populated from the
    // live API response — not from pre-enriched data that may be partial.
    if (wardReq.uhid) {
      try {
        const res = await apiRequest(
          `${HmsBaseUrl}patient_details/?uhid=${encodeURIComponent(wardReq.uhid)}`,
          "GET"
        );

        // API returns { success, data: [...] }
        // apiRequest may wrap it one level deeper: res = { success, data: { success, data: [...] } }
        const resBody = res.data ?? res;
        const patients = res.success
          ? Array.isArray(resBody?.data)
            ? resBody.data
            : Array.isArray(resBody)
              ? resBody
              : []
          : [];

        const p = patients.length > 0 ? patients[0] : null;

        if (p) {
          // Update name in formData with fully resolved name from API
          const fullName = formatPatientName(p.salutation, p.firstName, p.lastName);
          setFormData((prev) => ({
            ...prev,
            name: fullName || prev.name,
            dob: p.dob || "",
          }));

          const resolvedCust = wardReq.customer_type || p.customer_type || "General";
          const resolvedIns = wardReq.insurance_company || p.insurance_company || "";
          setPatientType(resolvedCust);
          if (resolvedIns) setInsuranceName(resolvedIns);
          if (p.permanent_address || p.area) setAddress(p.permanent_address || p.area || "");
          if (p.area || p.place) setPlace(p.area || p.place || "");
          if (p.mobilePhone || p.mobile) setMobilePhone(p.mobilePhone || p.mobile);

          // Calculate age from dob
          if (p.dob) {
            const dob = new Date(p.dob);
            const today = new Date();
            let years = today.getFullYear() - dob.getFullYear();
            let months = today.getMonth() - dob.getMonth();
            let days = today.getDate() - dob.getDate();
            if (days < 0) { months -= 1; days += new Date(today.getFullYear(), today.getMonth(), 0).getDate(); }
            if (months < 0) { years -= 1; months += 12; }
            setPatientAge(`${years}Y ${months}M ${days}D`);
          } else if (p.age) {
            setPatientAge(String(p.age));
          }
        }
      } catch (err) {
        console.warn("convertWardRequest: could not fetch patient details —", err);
      }

      // ── Fetch admission status (same as convertEstimate) ─────────────────
      await fetchAdmissionStatus(wardReq.uhid, wardReq);
    }

    // ── 2. Map medicine_items to addedMedicines format ─────────────────────
    // ✅ FIX: Only include items that have remaining pending quantity > 0!
    const allItems = (Array.isArray(wardReq.medicine_items) && wardReq.medicine_items.length > 0)
      ? wardReq.medicine_items.filter(Boolean)
      : (Array.isArray(wardReq.medicine_particulars) && wardReq.medicine_particulars.length > 0)
        ? wardReq.medicine_particulars.filter(Boolean)
        : [];

    const items = allItems.filter((it) => {
      if (it.is_deleted === true || it.deleted_is === true || it.is_active === false) return false;
      const orig = Number(it.requested_qty ?? it.qty ?? it.quantity ?? 0);
      const disp = Number(it.dispatched_qty ?? 0);
      const pend = it.pending_qty != null ? Number(it.pending_qty) : (orig - disp);
      return pend > 0;
    });

    if (items.length === 0 && allItems.length > 0) {
      toast.info("All items for this ward request have already been fully dispatched and billed.", { autoClose: 2000, pauseOnHover: false });
      return;
    }

    const loadedMedicines = items.map((item) => {
      // ✅ FIX: item is guaranteed non-null due to .filter(Boolean) above
      const rawPartMatch = Array.isArray(wardReq.medicine_particulars)
        ? wardReq.medicine_particulars.find(p => String(p.item_id) === String(item.item_id))
        : null;

      // Try to find exact (item_id, batch_number) stock info first; only fall back to item-level match when batch is absent
      const exactBatchMatch = item.batch_number
        ? medicines.find(
            (s) =>
              (String(s.item_id) === String(item.item_id) ||
                (s.stock_id != null && String(s.stock_id) === String(item.item_id)) ||
                (s.id != null && String(s.id) === String(item.item_id))) &&
              String(s.batch_number).trim().toUpperCase() === String(item.batch_number).trim().toUpperCase()
          )
        : null;
      const anyItemStockMatch = medicines.find(
        (s) =>
          String(s.item_id) === String(item.item_id) ||
          (s.stock_id != null && String(s.stock_id) === String(item.item_id)) ||
          (s.id != null && String(s.id) === String(item.item_id))
      );
      const stockMatch = exactBatchMatch || (!item.batch_number ? anyItemStockMatch : null);

      const resolvedItemName =
        (item.item_name && !String(item.item_name).startsWith("Item #") ? item.item_name : null) ||
        (item.medicine_name && !String(item.medicine_name).startsWith("Item #") ? item.medicine_name : null) ||
        (item.name && !String(item.name).startsWith("Item #") ? item.name : null) ||
        stockMatch?.name ||
        stockMatch?.item_name ||
        anyItemStockMatch?.name ||
        anyItemStockMatch?.item_name ||
        item.item_name ||
        item.medicine_name ||
        item.name ||
        (item.item_id ? `Item #${item.item_id}` : "");

      // Get MRP from exact batch match if present; never mix a different batch's MRP onto item.batch_number
      const resolvedMrp = parseFloat(
        exactBatchMatch?.mrp || item?.mrp || stockMatch?.mrp || anyItemStockMatch?.mrp || 0
      );
      const resolvedPrice = resolvedMrp;

      const origReq = Number(item.requested_qty ?? item.qty ?? item.quantity ?? 0);
      const dispQ = Number(item.dispatched_qty ?? 0);
      const pendingQ = item.pending_qty != null ? Number(item.pending_qty) : Math.max(0, origReq - dispQ);
      const reqQ = origReq > 0 ? origReq : pendingQ;
      const rawAvail = item.available_stock != null
        ? Number(item.available_stock)
        : (stockMatch?.available_stock != null
          ? Number(stockMatch.available_stock)
          : (stockMatch?.total_stock != null ? Number(stockMatch.total_stock) : null));
      const availStock = rawAvail != null && !isNaN(rawAvail) ? rawAvail : 9999;

      // Auto-cap to available stock if requested/pending exceeds available stock (e.g., stock 5, req 6 -> allow 5)
      let billingQty = pendingQ;
      let isCapped = false;
      if (availStock > 0 && pendingQ > availStock) {
        billingQty = availStock;
        isCapped = true;
      }
      const qty = billingQty;

      // Resolve GST rates
      const cgstRate = parseFloat(item.CGST_Percentage ?? stockMatch?.CGST_Percentage ?? stockMatch?.cgst_rate ?? 0);
      const sgstRate = parseFloat(item.SGST_Percentage ?? stockMatch?.SGST_Percentage ?? stockMatch?.sgst_rate ?? 0);

      // Reverse calculate pricing accurately from stock MRP using standard formula
      const pricing = calculateMedicinePricing({
        ...stockMatch,
        ...item,
        unit_cgst_amt: stockMatch?.unit_cgst_amt ?? stockMatch?.CGST_Amt ?? stockMatch?.cgst_amount ?? item.unit_cgst_amt ?? item.CGST_Amt,
        unit_sgst_amt: stockMatch?.unit_sgst_amt ?? stockMatch?.SGST_Amt ?? stockMatch?.sgst_amount ?? item.unit_sgst_amt ?? item.SGST_Amt,
        mrp: resolvedMrp,
        price: resolvedPrice,
        cgst_rate: cgstRate,
        sgst_rate: sgstRate,
      }, qty, 0);

      return {
        item_id: item.item_id,
        item_name: resolvedItemName,
        name: resolvedItemName,
        batch_number: item.batch_number || stockMatch?.batch_number || "",
        quantity: qty,
        qty: qty,
        requested_qty: reqQ,
        dispatched_qty: dispQ,
        pending_qty: pendingQ,
        stock_capped: isCapped,
        mrp: resolvedMrp,
        calculated_price: pricing.gross,
        product_value: pricing.productValue,
        taxable_value: pricing.taxableValue,
        hsn_code: stockMatch?.hsn_code || item.hsn_code || "—",
        cgst_rate: pricing.cgstRate,
        cgst_amount: pricing.cgstAmt,
        sgst_rate: pricing.sgstRate,
        sgst_amount: pricing.sgstAmt,
        CGST_Percentage: pricing.cgstRate,
        SGST_Percentage: pricing.sgstRate,
        CGST_Amt: pricing.cgstAmt,
        SGST_Amt: pricing.sgstAmt,
        unit_cgst_amt: pricing.unitCgstAmt,
        unit_sgst_amt: pricing.unitSgstAmt,
        expiry_date: stockMatch?.expiry_date || item.expiry_date || "—",
        available_stock: availStock,
        dosage: item.dosage || rawPartMatch?.dosage || stockMatch?.dosage || "",
        noOfDays: item.noOfDays || item.no_of_days || rawPartMatch?.noOfDays || rawPartMatch?.no_of_days || "",
        dose: item.dose || rawPartMatch?.dose || "",
        doseunit: item.doseunit || item.doseUnit || rawPartMatch?.doseunit || rawPartMatch?.doseUnit || "",
        instruction: item.instruction || rawPartMatch?.instruction || "",
        route: item.route || rawPartMatch?.route || "",
        total: pricing.lineTotal,
        discount_type: item.discount_type || "percent",
        discount_value: item.discount_value || 0,
        is_consumable_items: Boolean(item.is_consumable_items),
        ...(item.substitute_for != null && item.substitute_for !== "" ? { substitute_for: item.substitute_for, is_substitute: true } : {}),
        high_risk: Boolean(item.high_risk || stockMatch?.high_risk),
        look_alike: Boolean(item.look_alike || stockMatch?.look_alike),
        sound_alike: Boolean(item.sound_alike || stockMatch?.sound_alike),
        is_low_stock: Boolean(item.is_low_stock || stockMatch?.is_low_stock),
        edit_history: [],
      };
    });

    setAddedMedicines(loadedMedicines);

    // ── 3. Carry over discount if present ─────────────────────────────────
    setOverallDiscountType(wardReq.overall_discount_type || "percent");
    setOverallDiscountValue(
      wardReq.overall_discount_value != null
        ? String(wardReq.overall_discount_value)
        : ""
    );

    // ── 4. If the ward/medicine-chart record already has a Bill_id, wire up
    //       PATCH so we update the existing record instead of creating a duplicate.
    //       If there is no Bill_id this is a genuinely new bill → POST.
    const existingBillId = wardReq.Bill_id || wardReq.bill_id || null;
    const existingMongoId = wardReq._id || wardReq.record_id || null;
    setRecordMongoId(existingMongoId);

    if (existingBillId) {
      // ✅ MedicineChart → Convert to Bill: existing record → PATCH
      setRecordId(existingBillId);
      setIsEditMode(true);
      console.log("🔁 Ward request has Bill_id:", existingBillId, "mongo_id:", existingMongoId, "— will PATCH on save.");
    } else {
      // Fresh ward request with no prior bill → POST
      setRecordId(null);
      setIsEditMode(false);
      console.log("🆕 Ward request has no Bill_id — will POST on save.");
    }

    setLoadedEstimateNo(null);
    setBillingType("Direct");
    setIsWardRequest(true);

    toast.info(`Ward request loaded for ${wardReq.patient_name || wardReq.patient_details?.patient_name || wardReq.uhid}. Review and save as bill.`, { autoClose: 2000 });

    console.log("✅ Ward request loaded for billing | uhid:", wardReq.uhid, "| Bill_id:", existingBillId);
  };

  // Trigger convertWardRequest when wardRequestToLoad prop changes
  useEffect(() => {
    if (!wardRequestToLoad) return;
    convertWardRequest(wardRequestToLoad).then(() => {
      if (typeof onWardRequestLoaded === "function") onWardRequestLoaded();
    });
  }, [wardRequestToLoad]);

  // ── Convert Doctor Prescription → Pharmacy Bill ───────────────────────────
  const convertPrescription = async (presc) => {
    if (!presc) return;

    const billDateStr = presc.created_date
      ? new Date(ensureUtcIso(presc.created_date)).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
      : new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

    // 1. Fill basic header fields
    setFormData((prev) => ({
      ...prev,
      uhid: presc.uhid || "",
      name: presc.patient_name || "",
      doctor_id: presc.doctor_id || "",
      billDate: billDateStr,
      inpatientNo: "",
      roomNo: "",
    }));

    // 2. Fetch full patient details from API
    if (presc.uhid) {
      try {
        const res = await apiRequest(
          `${HmsBaseUrl}patient_details/?uhid=${encodeURIComponent(presc.uhid)}`,
          "GET"
        );
        const resBody = res.data ?? res;
        const patients = res.success
          ? Array.isArray(resBody?.data)
            ? resBody.data
            : Array.isArray(resBody)
              ? resBody
              : []
          : [];

        const p = patients.length > 0 ? patients[0] : null;

        if (p) {
          const fullName = formatPatientName(p.salutation, p.firstName, p.lastName);
          setFormData((prev) => ({
            ...prev,
            name: fullName || prev.name,
            dob: p.dob || "",
          }));

          setPatientType(p.customer_type || "");
          setAddress(p.permanent_address || p.area || presc.address || "");
          setPlace(p.area || "");
          setMobilePhone(p.mobilePhone || p.mobile || presc.mobile || "");

          if (p.dob) {
            const dob = new Date(p.dob);
            const today = new Date();
            let years = today.getFullYear() - dob.getFullYear();
            let months = today.getMonth() - dob.getMonth();
            let days = today.getDate() - dob.getDate();
            if (days < 0) { months -= 1; days += new Date(today.getFullYear(), today.getMonth(), 0).getDate(); }
            if (months < 0) { years -= 1; months += 12; }
            setPatientAge(`${years}Y ${months}M ${days}D`);
          } else if (p.age) {
            setPatientAge(String(p.age));
          } else if (presc.age) {
            setPatientAge(String(presc.age));
          } else {
            setPatientAge("");
          }
        } else {
          if (presc.address) setAddress(presc.address);
          if (presc.mobile) setMobilePhone(presc.mobile);
          if (presc.age) setPatientAge(String(presc.age));
        }
      } catch (err) {
        console.warn("convertPrescription: could not fetch patient details —", err);
        if (presc.address) setAddress(presc.address);
        if (presc.mobile) setMobilePhone(presc.mobile);
        if (presc.age) setPatientAge(String(presc.age));
      }

      fetchAdmissionStatus(presc.uhid);
    }

    // 3. Map prescription_details to addedMedicines format matching inventory stock
    const items = Array.isArray(presc.prescription_details)
      ? presc.prescription_details.filter(Boolean)
      : [];

    const loadedMedicines = items.map((item) => {
      const stockMatch =
        medicines.find(
          (s) =>
            String(s.item_id) === String(item.item_id) ||
            (s.stock_id != null && String(s.stock_id) === String(item.item_id)) ||
            (s.id != null && String(s.id) === String(item.item_id))
        ) ||
        medicines.find(
          (s) =>
            item.item_name &&
            s.name &&
            s.name.trim().toLowerCase() === item.item_name.trim().toLowerCase()
        );

      const resolvedItemName =
        (item.item_name && !String(item.item_name).startsWith("Item #") ? item.item_name : null) ||
        (item.medicine_name && !String(item.medicine_name).startsWith("Item #") ? item.medicine_name : null) ||
        (item.name && !String(item.name).startsWith("Item #") ? item.name : null) ||
        stockMatch?.name ||
        stockMatch?.item_name ||
        item.item_name ||
        item.medicine_name ||
        item.name ||
        (item.item_id ? `Item #${item.item_id}` : "");

      // ── Price / MRP: item enriched by backend first, then stockMatch, then 0 ──
      const price = parseFloat(item.price || item.mrp || stockMatch?.price || stockMatch?.mrp || 0);
      const mrp = parseFloat(item.mrp || item.price || stockMatch?.mrp || stockMatch?.price || 0);
      const rawQty = Number(item.total_dosage || item.quantity || item.qty || 1);
      const availStock = stockMatch?.available_stock != null ? Number(stockMatch.available_stock) : 9999;

      let billingQty = rawQty;
      let isCapped = false;
      if (availStock !== 9999 && !isNaN(availStock) && availStock > 0 && rawQty > availStock) {
        billingQty = availStock;
        isCapped = true;
      }
      const qty = billingQty;

      // ── Tax rates: item enriched → stockMatch → 0 ──
      const cgstRate = parseFloat(item.CGST_Percentage ?? item.cgst_rate ?? stockMatch?.CGST_Percentage ?? stockMatch?.cgst_rate ?? 0);
      const sgstRate = parseFloat(item.SGST_Percentage ?? item.sgst_rate ?? stockMatch?.SGST_Percentage ?? stockMatch?.sgst_rate ?? 0);
      // Saved bill/estimate items store line-total CGST_Amt/SGST_Amt; only stockMatch.CGST_Amt or unit_cgst_amt is per-unit.
      const savedQty = parseFloat(item.qty ?? item.quantity ?? qty) || 1;
      const cgstAmtUnit = item.unit_cgst_amt != null
        ? parseFloat(item.unit_cgst_amt) || 0
        : stockMatch?.unit_cgst_amt != null
          ? parseFloat(stockMatch.unit_cgst_amt) || 0
          : stockMatch?.CGST_Amt != null
            ? parseFloat(stockMatch.CGST_Amt) || 0
            : (item.CGST_Amt != null || item.cgst_amount != null)
              ? (parseFloat(item.CGST_Amt ?? item.cgst_amount) || 0) / savedQty
              : 0;
      const sgstAmtUnit = item.unit_sgst_amt != null
        ? parseFloat(item.unit_sgst_amt) || 0
        : stockMatch?.unit_sgst_amt != null
          ? parseFloat(stockMatch.unit_sgst_amt) || 0
          : stockMatch?.SGST_Amt != null
            ? parseFloat(stockMatch.SGST_Amt) || 0
            : (item.SGST_Amt != null || item.sgst_amount != null)
              ? (parseFloat(item.SGST_Amt ?? item.sgst_amount) || 0) / savedQty
              : 0;

      return {
        item_id: item.item_id || stockMatch?.item_id,
        name: resolvedItemName,
        batch_number: item.batch_number || item.batch_no || stockMatch?.batch_number || "",
        quantity: qty,
        requested_qty: rawQty,
        stock_capped: isCapped,
        price: price,
        mrp: mrp,
        hsn_code: item.hsn_code || stockMatch?.hsn_code || "—",
        cgst_rate: cgstRate,
        cgst_amount: parseFloat((cgstAmtUnit * qty).toFixed(2)),
        sgst_rate: sgstRate,
        sgst_amount: parseFloat((sgstAmtUnit * qty).toFixed(2)),
        CGST_Percentage: cgstRate,
        SGST_Percentage: sgstRate,
        CGST_Amt: parseFloat((cgstAmtUnit * qty).toFixed(2)),
        SGST_Amt: parseFloat((sgstAmtUnit * qty).toFixed(2)),
        unit_cgst_amt: cgstAmtUnit,
        unit_sgst_amt: sgstAmtUnit,
        expiry_date: item.expiry_date || stockMatch?.expiry_date || "—",
        available_stock: availStock,
        dosage: item.dosage || stockMatch?.dosage || "",
        noOfDays: item.duration || item.noOfDays || "",
        total: parseFloat((qty * mrp).toFixed(2)),
        edit_history: [],
      };
    });


    setAddedMedicines(loadedMedicines);
    setOverallDiscountType("percent");
    setOverallDiscountValue("");
    setRecordId(null);
    setIsEditMode(false);
    setLoadedEstimateNo(null);
    setBillingType("Direct");
    setIsWardRequest(false);

    toast.info(
      `Prescription loaded for ${presc.patient_name || presc.uhid} (${loadedMedicines.length} items). Review and save bill.`,
      { autoClose: 2500 }
    );
  };

  // Trigger convertPrescription when prescriptionToLoad prop changes
  useEffect(() => {
    if (!prescriptionToLoad) return;
    convertPrescription(prescriptionToLoad).then(() => {
      if (typeof onPrescriptionLoaded === "function") onPrescriptionLoaded();
    });
  }, [prescriptionToLoad]);

  const loadBillForEdit = async (bill) => {
    if (!bill.Bill_id) {
      toast.error("Bill is missing Bill_id — cannot load for edit.", { autoClose: 2000 });
      return;
    }

    // Resolve bill type name: prefer bill_type_name from API, then bill_name,
    // then look up from already-fetched billTypes list by bill_type code.
    const resolvedBillTypeName =
      bill.bill_type_name ||
      bill.bill_name ||
      billTypes.find(bt => String(bt.bill_type) === String(bill.bill_type))?.bill_name ||
      "";

    setFormData((prev) => ({
      ...prev,
      name: bill.patient_name || bill.patientname || "",
      uhid: bill.uhid || "",
      inpatientNo: bill.inpatient_number || "",
      doctor_id: bill.doctor_id || "",
      roomNo: bill.room_no || "",
      billType: bill.bill_type || "",
      billTypeName: resolvedBillTypeName,
      billNo: bill.bill_no || bill.bill_number || "",
      billDate: bill.bill_date
        ? new Date(ensureUtcIso(bill.bill_date)).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
        : new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }),
      fullBillDate: bill.bill_date || bill.created_date || "",
    }));

    // ── Fetch full patient record to populate Patient Information &
    //    Patient Additional Details (address, mobile, age, patientType, etc.)
    //    Mirrors the same pattern used in convertEstimate / convertWardRequest.
    if (bill.uhid) {
      try {
        const res = await apiRequest(
          `${HmsBaseUrl}patient_details/?uhid=${encodeURIComponent(bill.uhid)}`,
          "GET"
        );

        const resBody = res.data ?? res;
        const patients = res.success
          ? Array.isArray(resBody?.data)
            ? resBody.data
            : Array.isArray(resBody)
              ? resBody
              : []
          : [];

        const p = patients.length > 0 ? patients[0] : null;

        if (p) {
          // Build full patient name from API (salutation + firstName + lastName)
          const fullName = formatPatientName(p.salutation, p.firstName, p.lastName);
          setFormData((prev) => ({
            ...prev,
            name: fullName || prev.name,
            dob: p.dob || "",
          }));

          setPatientType(p.customer_type || "");
          setAddress(p.permanent_address || "");
          setPlace(p.area || "");
          setMobilePhone(p.mobilePhone || p.mobile || "");

          // Age from dob
          if (p.dob) {
            const dob = new Date(p.dob);
            const today = new Date();
            let years = today.getFullYear() - dob.getFullYear();
            let months = today.getMonth() - dob.getMonth();
            let days = today.getDate() - dob.getDate();
            if (days < 0) { months -= 1; days += new Date(today.getFullYear(), today.getMonth(), 0).getDate(); }
            if (months < 0) { years -= 1; months += 12; }
            setPatientAge(`${years}Y ${months}M ${days}D`);
          } else if (p.age) {
            setPatientAge(String(p.age));
          } else {
            setPatientAge("");
          }

          // ── Resolve doctor_id from most recent billing entry with a doctor_id
          //    (use bill.doctor_id from ViewBills if already set; otherwise derive)
          if (!bill.doctor_id && Array.isArray(p.billing) && p.billing.length > 0) {
            const billingsWithDoctor = p.billing.filter(b => b.doctor_id);
            if (billingsWithDoctor.length > 0) {
              const sorted = [...billingsWithDoctor].sort(
                (a, b) => new Date(b.billed_date) - new Date(a.billed_date)
              );
              setFormData((prev) => ({
                ...prev,
                doctor_id: sorted[0].doctor_id,
              }));
            }
          }
        }
      } catch (err) {
        console.warn("loadBillForEdit: could not fetch patient details —", err);
      }

      // ── Fetch admission status (same as convertEstimate) ──────────────────
      fetchAdmissionStatus(bill.uhid);
    }

    const rawMeds = parseOrderedDictMeds(bill.medicine_particulars);

    const loadedMedicines = rawMeds.map((m) => {
      const rawQty = parseFloat(m.qty || m.quantity || 1) || 1;

      const stockMatch = medicines.find(
        (s) =>
          (String(s.item_id) === String(m.item_id) ||
            (s.stock_id != null && String(s.stock_id) === String(m.item_id)) ||
            (s.id != null && String(s.id) === String(m.item_id))) &&
          String(s.batch_number) === String(m.batch_number)
      ) || medicines.find(
        (s) =>
          String(s.item_id) === String(m.item_id) ||
          (s.stock_id != null && String(s.stock_id) === String(m.item_id)) ||
          (s.id != null && String(s.id) === String(m.item_id))
      );

      const resolvedItemName =
        (m.item_name && !String(m.item_name).startsWith("Item #") ? m.item_name : null) ||
        (m.medicine_name && !String(m.medicine_name).startsWith("Item #") ? m.medicine_name : null) ||
        (m.name && !String(m.name).startsWith("Item #") ? m.name : null) ||
        stockMatch?.name ||
        stockMatch?.item_name ||
        m.item_name ||
        m.medicine_name ||
        m.name ||
        (m.item_id ? `Item #${m.item_id}` : "");

      // Get MRP directly from hospital_pharmacystock without calculation
      const mrp = parseFloat(stockMatch?.mrp || m.mrp || 0);
      const price = mrp;
      const discVal = parseFloat(m.discount_value ?? m.discount_percent ?? m.discount ?? 0);
      const discType = m.discount_type || "percent";

      const pricing = calculateMedicinePricing({
        ...stockMatch,
        ...m,
        mrp: mrp,
        price: price,
        discount_type: discType,
        discount_value: discVal,
      }, rawQty, discVal);

      return {
        item_id: m.item_id,
        name: resolvedItemName,
        batch_number: m.batch_number || "",
        quantity: rawQty,
        mrp: mrp,
        product_value: pricing.productValue,
        taxable_value: pricing.taxableValue,
        hsn_code: stockMatch?.hsn_code || "—",
        cgst_rate: pricing.cgstRate,
        cgst_amount: pricing.cgstAmt,
        sgst_rate: pricing.sgstRate,
        sgst_amount: pricing.sgstAmt,
        CGST_Percentage: pricing.cgstRate,
        SGST_Percentage: pricing.sgstRate,
        CGST_Amt: pricing.cgstAmt,
        SGST_Amt: pricing.sgstAmt,
        unit_cgst_amt: pricing.unitCgstAmt,
        unit_sgst_amt: pricing.unitSgstAmt,
        expiry_date: stockMatch?.expiry_date || "—",
        discount_type: discType,
        discount_value: discVal > 0 ? discVal : (m.discount_value === 0 || m.discount_value === "0" ? "" : (m.discount_value || "")),
        discount_percent: "%",
        discount_amount: pricing.discAmtOnBase,
        discount: discVal > 0 ? discVal : "",
        total: parseFloat((m.total != null ? m.total : pricing.lineTotal).toFixed(2)),
        available_stock: 9999,
        edit_history: m.edit_history || [],
      };
    });

    setAddedMedicines(loadedMedicines);

    setOverallDiscountType(bill.overall_discount_type || "percent");
    setOverallDiscountValue(
      bill.overall_discount_value != null
        ? String(bill.overall_discount_value)
        : ""
    );

    setRecordId(bill.Bill_id);

    // ── Store the edit reason typed in ViewBills confirmation modal ──────────
    if (bill.editReason) setEditReason(bill.editReason);

    if (bill.billing_mode === "ESTIMATE" && bill.estimate_no) {
      setLoadedEstimateNo(bill.estimate_no);
      setBillingType("Estimate");
    } else {
      setLoadedEstimateNo(null);
      setBillingType("Direct");
    }

    setIsEditMode(true);

    console.log(
      "✅ Bill loaded for edit | Bill_id:", bill.Bill_id,
      "| bill_no:", bill.bill_no || bill.bill_number,
      "| billing_mode:", bill.billing_mode,
      "| editReason:", bill.editReason || "(none)",
      "| medicines resolved:", loadedMedicines.map(m => ({ id: m.item_id, name: m.name, qty: m.quantity }))
    );
  };

  useEffect(() => {
    if (!billToEdit) return;
    loadBillForEdit(billToEdit).then(() => {
      if (typeof onBillEditLoaded === "function") onBillEditLoaded();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [billToEdit]);

  const handlePrint = () => {
    const printableMeds = (addedMedicines || []).filter(
      (m) =>
        m &&
        !m.is_deleted &&
        !m.deleted_is &&
        !m.is_out_of_stock &&
        !m.save_later &&
        !m.is_save_later &&
        Number(m.quantity ?? m.qty ?? 0) > 0
    );
    if (printableMeds.length === 0) {
      toast.warning("No items to print.", { autoClose: 3000 });
      return;
    }

    const rawDocName = formData.doctor_name;
    const docName = formatDoctorDisplay(formData.doctor_id, rawDocName);
    const empName = getSignatureEmployeeName("", formData.cashier_id);

    const printableContent = buildPrintBillHtml({
      billNo: formData.billNo || "DRAFT",
      billDate: formData.fullBillDate || formData.billDate || new Date().toISOString(),
      patientName: formData.name || "—",
      uhid: formData.uhid || "—",
      patientAge: patientAge || "—",
      doctorName: docName,
      roomNo: formData.roomNo || admissionRoomNo || "",
      inpatientNumber: formData.inpatientNo || formData.inpatient_number || formData.inpatientNumber || "",
      insuranceName: insuranceName || formData.insuranceName || (String(patientType || "").toLowerCase() === "insurance" ? "INSURANCE" : "") || "",
      isDuplicate: true,
      billTypeName: formData.billTypeName || "OP Pharmacy",
      paymentMode: selectedPaymentMode || "Cash",
      employeeName: empName,
      medicines: printableMeds,
      totalAmount: totalAmount,
      totalItemDiscount: totalItemDiscount,
      overallDiscountType: overallDiscountType,
      overallDiscountValue: overallDiscountValue,
      netAmount: netAmount,
    });

    executeBillPrint(printableContent);
  };

  const getWardDeleteLockState = () => {
    const isWardChartItem = Boolean(
      !loadedEstimateNo &&
      (isWardRequest || wardRequestToLoad?.is_ward_request || wardRequestToLoad?.ward_request_id)
    );
    if (!isWardChartItem) return { isWardChartItem: false, locked: false, remainingHours: 0 };
    const rawDate = wardRequestToLoad?.ward_request_date || wardRequestToLoad?.created_date || formData?.billDate;
    if (!rawDate) return { isWardChartItem: true, locked: true, remainingHours: 48 };
    const dt = new Date(rawDate);
    if (isNaN(dt.getTime())) return { isWardChartItem: true, locked: true, remainingHours: 48 };
    const elapsedHrs = (Date.now() - dt.getTime()) / (1000 * 60 * 60);
    if (elapsedHrs < 48) {
      return {
        isWardChartItem: true,
        locked: true,
        remainingHours: Math.max(0.1, Number((48 - elapsedHrs).toFixed(1))),
      };
    }
    return { isWardChartItem: true, locked: false, remainingHours: 0 };
  };

  const handleConfirmWardItemDelete = async () => {
    if (!wardDeleteModal) return;
    const reason = wardDeleteReason.trim();
    if (!reason) {
      toast.warning("Please enter a reason for deleting this item.", { autoClose: 2500 });
      return;
    }
    setWardDeleteSubmitting(true);
    try {
      const wrId = wardRequestToLoad?.ward_request_id ?? wardRequestToLoad?.Bill_id ?? recordId;
      const res = await apiRequest(`${HmsBaseUrl}delete_ward_request_item/`, "POST", {
        ward_request_id: wrId,
        deleted_remarks: reason,
        items: [
          {
            item_id: wardDeleteModal.medicine.item_id,
            deleted_qty: Number(wardDeleteModal.medicine.pending_qty ?? wardDeleteModal.medicine.quantity ?? wardDeleteModal.medicine.qty ?? 0),
          },
        ],
      });
      if (!res.success || res.data?.success === false) {
        toast.error(res.error || res.data?.error || "Failed to delete Medicine Chart item", { autoClose: 4000 });
        setWardDeleteSubmitting(false);
        return;
      }
      setAddedMedicines((prev) => prev.filter((m) => getMedicineKey(m) !== wardDeleteModal.key));
      toast.success(`Deleted ${wardDeleteModal.medicine.item_name || wardDeleteModal.medicine.name || "item"}`, { autoClose: 2500 });
      setWardDeleteModal(null);
      setWardDeleteReason("");
    } catch (err) {
      console.error("delete_ward_request_item failed:", err);
      toast.error("Failed to delete Medicine Chart item", { autoClose: 3500 });
    } finally {
      setWardDeleteSubmitting(false);
    }
  };

  const handleDelete = (key) => {
    setAddedMedicines(prev => {
      const itemToDelete = prev.find((m) => getMedicineKey(m) === key);
      if (itemToDelete) {
        setDeletedMedicines(dPrev => [
          ...dPrev,
          {
            ...itemToDelete,
            is_deleted: true,
          }
        ]);
      }
      const next = prev.filter((m) => getMedicineKey(m) !== key);
      addedMedicinesRef.current = next;
      return next;
    });
  };

  // Gross Total: actual undiscounted amount (quantity * price/mrp)
  const grossTotalAmount = addedMedicines.reduce((sum, m) => {
    const qty = Number(m.quantity || m.qty || 0);
    const price = Number(m.mrp || m.price || 0);
    return sum + (qty * price);
  }, 0);

  const totalItemDiscount = addedMedicines.reduce((sum, m) => {
    const pricing = calculateMedicinePricing(m);
    return sum + pricing.totalDiscountOnMrp;
  }, 0);

  // Total Amount reflects discounted line totals (Gross - Item Discount)
  const totalAmount = Math.max(0, grossTotalAmount - totalItemDiscount);

  const baseForOverall = Math.max(0, totalAmount);
  const overallDiscAmt = overallDiscountType === "amount"
    ? parseFloat(overallDiscountValue || 0)
    : baseForOverall * (parseFloat(overallDiscountValue || 0) / 100);

  const totalDiscount = totalItemDiscount + overallDiscAmt;
  const netAmount = Math.max(0, totalAmount - overallDiscAmt);



  return (
    <PageWrapper>
      <StyledToastContainer position="top-right" autoClose={2000} hideProgressBar={false} closeOnClick pauseOnHover={false} limit={3} />
      <Card>

        {/* ── Top Bar: Title + Last Billed UHID ── */}
        <TopBar>
          {lastBilled && (
            <LastBilledBadge>
              Last Billed UHID:&nbsp;
              <span
                className="link"
                onClick={handleLastUHIDClick}
              >
                {lastBilled.uhid}
              </span>
            </LastBilledBadge>
          )}
        </TopBar>

        {/* ── Estimate Banner + Edit Mode Banner ── */}
        <FormSection>
          {loadedEstimateNo && (
            <EstimateBanner>
              📋 Loaded from Estimate <strong>#{loadedEstimateNo}</strong> — edit medicines if needed, then click <strong>Convert to Bill</strong>
              <button
                title="Clear estimate and start fresh"
                onClick={() => {
                  setLoadedEstimateNo(null);
                  setAddedMedicines([]);
                  setDeletedMedicines([]);
                }}
              >
                ×
              </button>
            </EstimateBanner>
          )}

          {/* Edit Mode Banner */}
          {isEditMode && formData.billNo && (
            <div style={{
              marginTop: loadedEstimateNo ? 14 : 0,
              display: "flex",
              alignItems: "flex-start",
              gap: 12,
              background: "#eff6ff",
              border: "1.5px solid #bfdbfe",
              borderRadius: 10,
              padding: "11px 16px",
              position: "relative",
              overflow: "hidden",
            }}>
              <div style={{
                position: "absolute", left: 0, top: 0, bottom: 0,
                width: 4,
                background: "linear-gradient(180deg, #2563eb, #1d4ed8)",
                borderRadius: "4px 0 0 4px"
              }} />
              <span style={{ fontSize: 20, marginLeft: 4, flexShrink: 0 }}>✏️</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#1e40af" }}>
                  Editing Bill{" "}
                  <span style={{
                    fontFamily: "monospace", background: "#dbeafe",
                    padding: "1px 8px", borderRadius: 5,
                    border: "1px solid #93c5fd", fontSize: 12.5
                  }}>
                    {formData.billNo}
                  </span>
                </div>
                {editReason && (
                  <div style={{ fontSize: 12, color: "#3b82f6", marginTop: 4 }}>
                    <span style={{ fontWeight: 600, color: "#1e40af" }}>Reason: </span>
                    {editReason}
                  </div>
                )}
                <div style={{ fontSize: 11.5, color: "#6b7280", marginTop: 4 }}>
                  Modify the details below and click <strong>Update Bill</strong> to save changes.
                </div>
              </div>
              <button
                title="Cancel edit and reset form"
                onClick={() => { resetForm(); setTodayBillDate(); }}
                style={{
                  background: "none", border: "none", cursor: "pointer",
                  color: "#93c5fd", fontSize: 18, padding: "0 2px",
                  lineHeight: 1, flexShrink: 0,
                  transition: "color 0.15s"
                }}
                onMouseEnter={e => e.currentTarget.style.color = "#2563eb"}
                onMouseLeave={e => e.currentTarget.style.color = "#93c5fd"}
              >
                ×
              </button>
            </div>
          )}

          {/* Show empty state placeholder if neither banner is visible */}
          {!loadedEstimateNo && !(isEditMode && formData.billNo) && (
            <div style={{ height: 0 }} />
          )}
        </FormSection>

        {/* ── Patient Details Form ── */}
        <FormSection>
          <SectionLabel>Patient Information</SectionLabel>
          <FormRow>
            <InputWrapper>
              <Label>UHID Number</Label>
              <div style={{ display: "flex", gap: 0 }}>
                <Input
                  type="text"
                  name="uhid"
                  placeholder="Type UHID and press Enter"
                  value={formData.uhid}
                  onChange={handleChange}
                  onKeyDown={e => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSearchByUhid();
                    }
                  }}
                  style={{ borderRadius: "10px 0 0 10px", borderRight: "none", flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => handleSearchByUhid()}
                  title="Search patient by UHID"
                  style={{
                    padding: "0 14px",
                    background: "linear-gradient(135deg, #0f766e, #0d9488)",
                    color: "#fff",
                    border: "1px solid #0f766e",
                    borderRadius: "0 10px 10px 0",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "0.85rem",
                  }}
                >
                  <FaSearch />
                </button>
              </div>
            </InputWrapper>

            <InputWrapper>
              <Label>Inpatient No</Label>
              <div style={{ display: "flex", gap: 0 }}>
                <Input
                  type="text"
                  name="inpatientNo"
                  placeholder="Type IP No, press Enter to search"
                  value={formData.inpatientNo}
                  onChange={handleChange}
                  onKeyDown={e => {
                    if (e.key === "Enter") { e.preventDefault(); handleSearchByIP(); }
                  }}
                  onBlur={() => {
                    // Auto-search when user leaves the field if an IP is typed
                    if (formData.inpatientNo?.trim() && !formData.name) handleSearchByIP();
                  }}
                  style={{ borderRadius: "10px 0 0 10px", borderRight: "none", flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => handleSearchByIP()}
                  title="Search admissions by IP number"
                  style={{
                    padding: "0 14px",
                    background: "linear-gradient(135deg, #0f766e, #0d9488)",
                    color: "#fff",
                    border: "1px solid #0f766e",
                    borderRadius: "0 10px 10px 0",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "0.85rem",
                  }}
                >
                  <FaSearch />
                </button>
              </div>
            </InputWrapper>

            <InputWrapper>
              <Label>Name</Label>
              <Input
                type="text"
                name="name"
                placeholder="Patient name"
                value={formData.name}
                onChange={handleChange}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    focusMedicineSearch();
                  }
                }}
              />
            </InputWrapper>

            <InputWrapper>
              <Label>Mobile</Label>
              <div style={{ display: "flex", gap: 0 }}>
                <Input
                  type="text"
                  name="mobilePhone"
                  placeholder="Type Mobile and press Enter"
                  value={mobilePhone}
                  onChange={e => setMobilePhone(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSearchByMobile();
                    }
                  }}
                  style={{ borderRadius: "10px 0 0 10px", borderRight: "none", flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => handleSearchByMobile()}
                  title="Search patient by Mobile Number"
                  style={{
                    padding: "0 14px",
                    background: "linear-gradient(135deg, #0f766e, #0d9488)",
                    color: "#fff",
                    border: "1px solid #0f766e",
                    borderRadius: "0 10px 10px 0",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "0.85rem",
                  }}
                >
                  <FaSearch />
                </button>
              </div>
            </InputWrapper>

            <InputWrapper>
              <Label>Age</Label>
              <Input value={patientAge} disabled />
            </InputWrapper>


            <InputWrapper>
              <Label>Bill Date</Label>
              <Input
                type="date"
                name="billDate"
                value={formData.billDate}
                disabled
              />
            </InputWrapper>

            <InputWrapper>
              <Label required>Bill Type</Label>
              <Input
                type="text"
                name="billTypeName"
                value={
                  // Prefer live lookup from billTypes list so it always shows
                  // correct name even if billTypeName was missing in API response
                  billTypes.find(bt => String(bt.bill_type) === String(formData.billType))?.bill_name ||
                  formData.billTypeName ||
                  ""
                }
                disabled
              />
            </InputWrapper>

            <InputWrapper>
              <Label required>Doctor Name</Label>
              <SearchSelect
                name="doctor_id"
                value={formData.doctor_id}
                onChange={handleChange}
                placeholder="Select Doctor"
                height="34px"
                style={{
                  borderRadius: "6px",
                  fontSize: "0.85rem",
                  borderColor: "#cbd5e1",
                }}
                options={doctorOptions}
              />
            </InputWrapper>

            <InputWrapper style={{ minWidth: "150px", maxWidth: "180px" }}>
              <Label>Shanmuga 360</Label>
              <div
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    is_shanmuga360: !prev.is_shanmuga360,
                    order_ID: !prev.is_shanmuga360 ? prev.order_ID : "",
                  }))
                }
                role="switch"
                aria-checked={Boolean(formData.is_shanmuga360)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    setFormData((prev) => ({
                      ...prev,
                      is_shanmuga360: !prev.is_shanmuga360,
                      order_ID: !prev.is_shanmuga360 ? prev.order_ID : "",
                    }));
                  }
                }}
                style={{
                  height: "34px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "0 10px",
                  borderRadius: "6px",
                  border: `1px solid ${formData.is_shanmuga360 ? "#16a34a" : "#cbd5e1"}`,
                  background: formData.is_shanmuga360 ? "#f0fdf4" : "#f8fafc",
                  cursor: "pointer",
                  userSelect: "none",
                  transition: "all 0.2s ease",
                }}
              >
                <div
                  style={{
                    width: "36px",
                    height: "20px",
                    borderRadius: "9999px",
                    background: formData.is_shanmuga360 ? "#16a34a" : "#cbd5e1",
                    position: "relative",
                    transition: "background 0.2s ease",
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      width: "16px",
                      height: "16px",
                      borderRadius: "50%",
                      background: "#fff",
                      position: "absolute",
                      top: "2px",
                      left: formData.is_shanmuga360 ? "18px" : "2px",
                      transition: "left 0.2s ease",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: formData.is_shanmuga360 ? "#15803d" : "#64748b",
                  }}
                >
                  {formData.is_shanmuga360 ? "ON" : "OFF"}
                </span>
              </div>
            </InputWrapper>

            {formData.is_shanmuga360 && (
              <InputWrapper style={{ minWidth: "160px", maxWidth: "220px" }}>
                <Label>Order ID</Label>
                <Input
                  type="text"
                  placeholder="Enter Order ID"
                  value={formData.order_ID || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      order_ID: e.target.value,
                    }))
                  }
                />
              </InputWrapper>
            )}
          </FormRow>
        </FormSection>

        <FormSection>
          <SectionLabel>Patient Additional Details</SectionLabel>

          <FormRow>
            <InputWrapper>
              <Label>Patient Type</Label>
              <Input value={patientType} disabled />
            </InputWrapper>

            <InputWrapper>
              <Label>Insurance</Label>
              <Input
                value={insuranceName || "—"}
                disabled
                readOnly
                style={{
                  color: insuranceName ? "#0f766e" : "#64748b",
                  fontWeight: insuranceName ? "600" : "normal",
                  background: "#f8fafc"
                }}
              />
            </InputWrapper>

            <InputWrapper>
              <Label>Address</Label>
              <Input value={address} disabled />
            </InputWrapper>

            <InputWrapper>
              <Label>Place</Label>
              <Input value={place} disabled />
            </InputWrapper>

            <InputWrapper>
              <Label>Admission Status</Label>
              <Input
                value={admissionStatus}
                disabled
                style={{
                  color: admissionStatus === "ADMITTED" ? "green" : "red",
                  fontWeight: "bold"
                }}
              />
            </InputWrapper>

            {admissionRoomNo && (
              <InputWrapper>
                <Label>Room No / Bed</Label>
                <Input
                  value={admissionRoomNo}
                  disabled
                  style={{ color: "#0f766e", fontWeight: "bold" }}
                />
              </InputWrapper>
            )}

            {admissionDateTime && (
              <InputWrapper>
                <Label>Admission Date &amp; Time</Label>
                <Input
                  value={admissionDateTime}
                  disabled
                  style={{ color: "#0f766e", fontWeight: "600" }}
                />
              </InputWrapper>
            )}
          </FormRow>
        </FormSection>

        {/* ── Medicine Search ── */}
        <MedicineSearchWrapper style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div style={{ flex: "1 1 360px", minWidth: 280 }}>
            <SearchHint>
              <FaSearch style={{ marginRight: 5 }} />
              Type medicine name (e.g. <strong>do</strong>, <strong>dol</strong>), then press <strong>Enter</strong> to open selection modal
              {!isMedicineSearchEnabled && <span style={{ color: "#ef4444" }}> — Select Doctor first</span>}
            </SearchHint>
            <SearchInputRow>
              <SearchInputStyled
                ref={medicineSearchInputRef}
                type="text"
                placeholder={
                  isMedicineSearchEnabled
                    ? "Type medicine name (e.g. do, dol) and press Enter..."
                    : "Type medicine name (or select Doctor first)..."
                }
                value={searchTerm}
                onChange={handleMedicineInput}
                onKeyDown={handleKeyPress}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => { setSearchTerm(""); setShowModal(false); setFilteredModalMedicines([]); focusMedicineSearch(); }}
                  style={{
                    background: "none", border: "1px solid #cbd5e1", borderLeft: "none", borderRight: "none",
                    color: "#94a3b8", cursor: "pointer", padding: "0 10px", fontSize: "1rem",
                    display: "flex", alignItems: "center"
                  }}
                  title="Clear search"
                >×</button>
              )}
              <SearchIconBtn
                type="button"
                onClick={() => {
                  if (!isMedicineSearchEnabled) {
                    toast.warning("Please select a Doctor first before searching medicines.", { autoClose: 2000 });
                    return;
                  }
                  openMedicineModal(searchTerm);
                }}
                title="Search medicines"
              >
                <FaSearch />
              </SearchIconBtn>
            </SearchInputRow>
          </div>
          {(() => {
            const activeMeds = (Array.isArray(addedMedicines) ? addedMedicines : []).filter(
              (m) => m && !m.deleted_is && !m.is_deleted && !m.save_later && !m.is_save_later && !m.is_nil_stock
            );
            let prescriptionTotal = 0;
            let consumableTotal = 0;
            activeMeds.forEach((m) => {
              const pricing = calculateMedicinePricing(m);
              const amt = Number(
                m.total !== undefined && Number(m.total) > 0
                  ? m.total
                  : (m.calculated_price !== undefined && Number(m.calculated_price) > 0
                      ? m.calculated_price
                      : pricing.lineTotal)
              );
              if (!isNaN(amt)) {
                prescriptionTotal += amt;
                if (m.is_consumable_items || m.is_consumable) {
                  consumableTotal += amt;
                }
              }
            });
            return (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: 10,
                  padding: "8px 18px",
                  gap: 24,
                  boxShadow: "0 1px 4px rgba(15, 23, 42, 0.04)",
                }}
              >
                <div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 500, marginBottom: 2 }}>
                    Consumable total
                  </div>
                  <div style={{ fontSize: "1.05rem", fontWeight: 700, color: consumableTotal > 0 ? "#ea580c" : "#0f172a" }}>
                    ₹{consumableTotal.toFixed(2)}
                  </div>
                </div>
                <div style={{ width: 1, height: 32, background: "#e2e8f0" }} />
                <div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 500, marginBottom: 2 }}>
                    Prescription total
                  </div>
                  <div style={{ fontSize: "1.05rem", fontWeight: 700, color: "#0f172a" }}>
                    ₹{prescriptionTotal.toFixed(2)}
                  </div>
                </div>
              </div>
            );
          })()}
        </MedicineSearchWrapper>

        {/* ── Added Medicines Table ── */}
        <MedicinesTableSection>
          <SectionLabel>Added Medicines</SectionLabel>
          <TableWrapper>
            <Table>
              <thead>
                <tr>
                  <Th>Particulars</Th>
                  <Th>Batch</Th>
                  <Th>Qty</Th>
                  <Th>MRP</Th>
                  <Th>Disc Type</Th>
                  <Th>Disc %</Th>
                  <Th>Disc Amt</Th>
                  <Th>CGST%</Th>
                  <Th>CGST Amt</Th>
                  <Th>SGST%</Th>
                  <Th>SGST Amt</Th>
                  <Th>Total</Th>
                  <Th>Action</Th>
                </tr>
              </thead>
              <tbody>
                {addedMedicines.map((medicine, index) => {

                  const isNilStock = Number(medicine.available_stock) <= 0;
                  const isLowStock = medicine.is_low_stock;

                  const itemGross = (medicine.quantity || 0) * (medicine.mrp || 0);
                  const discVal = parseFloat(medicine.discount_value || 0);
                  const discAmt = medicine.discount_type === "amount"
                    ? discVal
                    : itemGross * (discVal / 100);
                  const addedNameColor = isNilStock
                    ? "#b91c1c"
                    : medicine.high_risk
                      ? "#b91c1c"
                      : medicine.look_alike
                        ? "#92400e"
                        : medicine.sound_alike
                          ? "#166534"
                          : isLowStock
                            ? "#c2410c"
                            : undefined;
                  return (
                    <Tr key={index}>
                      <Td>
                        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap" }}>
                            <span style={{ color: addedNameColor, fontWeight: addedNameColor ? 700 : 500 }}>{medicine.name}</span>
                            {Number(medicine.available_stock) <= 0 && (
                              <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "#b91c1c" }}>(NIL)</span>
                            )}
                            {medicine.is_low_stock && Number(medicine.available_stock) > 0 && (
                              <>
                                <BlinkDot />
                                <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "#b45309" }}>(LOW)</span>
                              </>
                            )}
                            {medicine.reorder_level != null && medicine.is_low_stock && (
                              <span style={{
                                fontSize: "0.68rem", fontWeight: 700, color: "#0f766e",
                                background: "#f0fdfa", border: "1px solid #99f6e4",
                                borderRadius: 4, padding: "1px 5px"
                              }}>RL{medicine.reorder_level}</span>
                            )}
                            {Boolean(medicine.stock_capped && Number(medicine.available_stock) > 0) && (
                              <BlinkBadge title={`Requested: ${medicine.requested_qty ?? medicine.quantity} | Available Stock: ${medicine.available_stock}`}>
                                <BlinkDot style={{ background: "#ea580c" }} /> Allow {medicine.available_stock}
                              </BlinkBadge>
                            )}
                          </div>
                          {/* UNDER ITEM: EXPIRY SOON / EXPIRED BLINK ALERT */}
                          {(() => {
                            const expInfo = getExpiryStatus(medicine.expiry_date);
                            if (!expInfo.isExpired && !expInfo.isExpiringSoon) return null;
                            return (
                              <div style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4,
                                fontSize: "0.68rem",
                                fontWeight: 700,
                                color: expInfo.isExpired ? "#b91c1c" : "#c2410c",
                                background: expInfo.isExpired ? "#fef2f2" : "#fff7ed",
                                border: `1px solid ${expInfo.isExpired ? "#fca5a5" : "#fdba74"}`,
                                borderRadius: 4,
                                padding: "1px 6px",
                                width: "fit-content",
                                marginTop: 1
                              }}>
                                <BlinkDot style={{ background: expInfo.isExpired ? "#dc2626" : "#ea580c", width: 6, height: 6 }} />
                                <span>{expInfo.isExpired ? "⚠️ Expired" : `⚠️ ${expInfo.text}`}</span>
                              </div>
                            );
                          })()}
                          {Boolean(medicine.stock_capped && Number(medicine.available_stock) > 0) && (
                            <div style={{ fontSize: "0.69rem", color: "#c2410c", fontWeight: 600 }}>
                              Requested: {medicine.requested_qty ?? medicine.quantity} units → Allowed to bill: {medicine.available_stock}
                            </div>
                          )}
                          {(medicine.dosage || medicine.dose || medicine.instruction) && (
                            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginTop: 2 }}>
                              {medicine.dosage && (
                                <span style={{
                                  background: "#f0fdf4",
                                  color: "#15803d",
                                  padding: "1px 6px",
                                  borderRadius: 4,
                                  fontSize: "0.7rem",
                                  fontWeight: 700,
                                  border: "1px solid #bbf7d0",
                                  letterSpacing: "0.02em"
                                }}>
                                  Dosage: {medicine.dosage}
                                </span>
                              )}
                              {medicine.noOfDays && (
                                <span style={{
                                  background: "#f8fafc",
                                  color: "#475569",
                                  padding: "1px 6px",
                                  borderRadius: 4,
                                  fontSize: "0.68rem",
                                  fontWeight: 600,
                                  border: "1px solid #e2e8f0"
                                }}>
                                  {medicine.noOfDays} Days
                                </span>
                              )}
                              {medicine.instruction && (
                                <span style={{ fontSize: "0.68rem", color: "#64748b", fontStyle: "italic" }}>
                                  ({medicine.instruction})
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </Td>
                      <Td>{medicine.batch_number}</Td>
                      <Td>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                          <QtyInput
                              ref={(el) => (qtyInputRefs.current[index] = el)}
                              type="number"
                              min="0"
                              value={medicine.quantity || ""}
                              style={
                                qtyErrors[index]
                                  ? { borderColor: "#ef4444", boxShadow: "0 0 0 3px rgba(239,68,68,0.18)", background: "#fff5f5" }
                                  : medicine.stock_capped && Number(medicine.available_stock) > 0
                                    ? { borderColor: "#ea580c", boxShadow: "0 0 0 2px rgba(234,88,12,0.25)", background: "#fff7ed" }
                                    : {}
                              }
                              onChange={(e) => {
                                const enteredQty = parseFloat(e.target.value) || 0;
                                const availStock = Number(medicine.available_stock);
                                const hasLimitedStock = medicine.available_stock !== 9999 && medicine.available_stock != null && !isNaN(availStock);

                                let finalQty = enteredQty;
                                let isCapped = false;
                                let reqQty = medicine.requested_qty ?? enteredQty;

                                if (hasLimitedStock && availStock > 0 && enteredQty > availStock) {
                                  finalQty = availStock;
                                  isCapped = true;
                                  reqQty = enteredQty;
                                  toast.warning(
                                    `"${medicine.name}" has only ${availStock} available. Allowed billing quantity is ${availStock}.`,
                                    { toastId: `stock-cap-${index}`, autoClose: 2500 }
                                  );
                                } else if (hasLimitedStock && availStock <= 0 && enteredQty > 0) {
                                  toast.error(
                                    `"${medicine.name}" has 0 stock available (NIL).`,
                                    { toastId: `stock-nil-${index}`, autoClose: 2000 }
                                  );
                                } else if (enteredQty <= availStock) {
                                  isCapped = false;
                                }

                                const dVal = parseFloat(medicine.discount_value ?? medicine.discount_percent ?? medicine.discount ?? 0);
                                const pricing = calculateMedicinePricing(medicine, finalQty, dVal);
                                setAddedMedicines((prev) =>
                                  prev.map((m, i) =>
                                    i === index ? {
                                      ...m,
                                      quantity: finalQty,
                                      requested_qty: reqQty,
                                      stock_capped: isCapped,
                                      total: pricing.lineTotal,
                                      product_value: pricing.productValue,
                                      taxable_value: pricing.taxableValue,
                                      discount_type: m.discount_type || "percent",
                                      discount_value: dVal,
                                      discount_percent: (m.discount_type || "percent") === "percent" ? dVal : 0,
                                      discount_amount: pricing.totalDiscountOnMrp,
                                      discount: dVal,
                                      cgst_rate: pricing.cgstRate,
                                      cgst_amount: pricing.cgstAmt,
                                      sgst_rate: pricing.sgstRate,
                                      sgst_amount: pricing.sgstAmt,
                                      CGST_Percentage: pricing.cgstRate,
                                      SGST_Percentage: pricing.sgstRate,
                                      CGST_Amt: pricing.cgstAmt,
                                      SGST_Amt: pricing.sgstAmt,
                                    } : m
                                  )
                                );
                                if (finalQty > 0) setQtyErrors(prev => { const n = { ...prev }; delete n[index]; return n; });
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || (e.key === "Tab" && !e.shiftKey)) {
                                  e.preventDefault();
                                  focusMedicineSearch();
                                }
                              }}
                            />
                          {Boolean(medicine.stock_capped && Number(medicine.available_stock) > 0) && (
                            <BlinkBadge style={{ fontSize: "0.68rem", padding: "1px 5px" }}>
                              <BlinkDot style={{ width: 6, height: 6, background: "#ea580c" }} /> Allow {medicine.available_stock}
                            </BlinkBadge>
                          )}
                        </div>
                      </Td>
                      <Td>₹{(parseFloat(medicine.mrp) || 0).toFixed(2)}</Td>
                      <Td>
                        <Select
                          style={{ width: 68, padding: "4px 6px", fontSize: "0.82rem" }}
                          value="percent"
                          onChange={() => { }}
                        >
                          <option value="percent">%</option>
                        </Select>
                      </Td>
                      <Td>
                        <QtyInput
                          type="number"
                          min="0"
                          max="100"
                          value={medicine.discount_value !== undefined && medicine.discount_value !== null ? medicine.discount_value : ""}
                          placeholder="0"
                          onChange={(e) => {
                            const raw = e.target.value;
                            let dVal = raw === "" ? 0 : parseFloat(raw) || 0;
                            if (dVal < 0) dVal = 0;
                            if (dVal > 100) dVal = 100;
                            const storedVal = raw === "" ? "" : dVal;
                            const pricing = calculateMedicinePricing(medicine, medicine.quantity || 0, dVal);
                            setAddedMedicines((prev) =>
                              prev.map((m, i) =>
                                i === index ? {
                                  ...m,
                                  discount_type: "percent",
                                  discount_value: storedVal,
                                  discount_percent: "%",
                                  discount_amount: pricing.totalDiscountOnMrp,
                                  discount: storedVal,
                                  product_value: pricing.productValue,
                                  taxable_value: pricing.taxableValue,
                                  cgst_rate: pricing.cgstRate,
                                  cgst_amount: pricing.cgstAmt,
                                  sgst_rate: pricing.sgstRate,
                                  sgst_amount: pricing.sgstAmt,
                                  CGST_Percentage: pricing.cgstRate,
                                  SGST_Percentage: pricing.sgstRate,
                                  CGST_Amt: pricing.cgstAmt,
                                  SGST_Amt: pricing.sgstAmt,
                                  total: pricing.lineTotal
                                } : m
                              )
                            );
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || (e.key === "Tab" && !e.shiftKey)) {
                              e.preventDefault();
                              focusMedicineSearch();
                            }
                          }}
                        />
                      </Td>
                      <Td style={{ fontWeight: 600, color: (parseFloat(medicine.discount_amount) || 0) > 0 ? "#059669" : "#64748b", whiteSpace: "nowrap" }}>
                        ₹{(parseFloat(medicine.discount_amount) || 0).toFixed(2)}
                      </Td>
                      <Td>{(parseFloat(medicine.CGST_Percentage ?? medicine.cgst_rate) || 0).toFixed(2)}</Td>
                      <Td>{(parseFloat(medicine.CGST_Amt ?? medicine.cgst_amount) || 0).toFixed(2)}</Td>
                      <Td>{(parseFloat(medicine.SGST_Percentage ?? medicine.sgst_rate) || 0).toFixed(2)}</Td>
                      <Td>{(parseFloat(medicine.SGST_Amt ?? medicine.sgst_amount) || 0).toFixed(2)}</Td>
                      <Td style={{ fontWeight: 600 }}>₹{(parseFloat(medicine.total) || 0).toFixed(2)}</Td>
                      <Td style={{ whiteSpace: "nowrap" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "center" }}>
                          {(() => {
                            const lockState = getWardDeleteLockState();
                            if (lockState.isWardChartItem && lockState.locked) {
                              return (
                                <DeleteBtn
                                  disabled
                                  style={{ color: "#94a3b8", cursor: "not-allowed", opacity: 0.7 }}
                                  title={`Delete locked for 48 hrs (${lockState.remainingHours}h remaining) — use Substitute instead`}
                                >
                                  <FaLock />
                                </DeleteBtn>
                              );
                            }
                            if (lockState.isWardChartItem) {
                              return (
                                <DeleteBtn
                                  onClick={() => {
                                    setWardDeleteReason("");
                                    setWardDeleteModal({ key: getMedicineKey(medicine), medicine });
                                  }}
                                  title="Delete Medicine Chart item (with reason)"
                                >
                                  <FaTrashAlt />
                                </DeleteBtn>
                              );
                            }
                            return (
                              <DeleteBtn onClick={() => handleDelete(getMedicineKey(medicine))} title="Delete medicine">
                                <FaTrashAlt />
                              </DeleteBtn>
                            );
                          })()}
                        </div>
                      </Td>
                    </Tr>
                  );
                })}
              </tbody>
              <tfoot>
                <NetAmountRow>
                  <Td colSpan="12" style={{ textAlign: "right", color: "#64748b", fontSize: "0.85rem" }}>
                    {addedMedicines.length === 0 ? "No medicines added yet." : `${addedMedicines.length} item(s)`}
                  </Td>
                  <Td />
                </NetAmountRow>
              </tfoot>
            </Table>
          </TableWrapper>

          {/* ── Summary Panel ── */}
          {addedMedicines.length > 0 && (
            <div style={{
              marginTop: 20,
              background: "linear-gradient(135deg, #f0fdf4 0%, #e0f2fe 100%)",
              border: "1px solid #cbd5e1",
              borderRadius: 10,
              padding: "16px 24px",
              display: "flex",
              flexWrap: "wrap",
              gap: "0 40px",
              alignItems: "center",
              justifyContent: "flex-end",
            }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b" }}>Total</span>
                <span style={{ fontSize: "1.05rem", fontWeight: 700, color: "#0f766e" }}>₹{grossTotalAmount.toFixed(2)}</span>
              </div>

              <div style={{ width: 1, height: 40, background: "#cbd5e1" }} />

              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b" }}>Item Disc</span>
                <span style={{ fontSize: "1.05rem", fontWeight: 700, color: "#dc2626" }}>₹{totalItemDiscount.toFixed(2)}</span>
              </div>

              <div style={{ width: 1, height: 40, background: "#cbd5e1" }} />

              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b" }}>Overall Discount</span>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <Select
                    style={{ width: 55, padding: "4px 4px", fontSize: "0.82rem", borderRadius: 6, border: "1px solid #cbd5e1" }}
                    value="percent"
                    onChange={() => { }}
                  >
                    <option value="percent">%</option>
                  </Select>
                  <QtyInput
                    type="number"
                    min="0"
                    max="100"
                    placeholder="0"
                    value={overallDiscountValue}
                    onChange={e => {
                      let val = parseFloat(e.target.value) || 0;
                      if (val < 0) val = 0;
                      if (val > 100) val = 100;
                      setOverallDiscountValue(e.target.value === "" ? "" : val);
                    }}
                    style={{ width: 90 }}
                  />
                </div>
              </div>

              <div style={{ width: 1, height: 40, background: "#cbd5e1" }} />

              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b" }}>Overall Disc Amt</span>
                <span style={{ fontSize: "1.05rem", fontWeight: 700, color: "#dc2626" }}>₹{overallDiscAmt.toFixed(2)}</span>
              </div>

              <div style={{ width: 1, height: 40, background: "#cbd5e1" }} />

              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b" }}>Net Amount (Payable)</span>
                <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f766e" }}>₹{netAmount.toFixed(2)}</span>
              </div>
            </div>
          )}

          <ButtonContainer>
            {(addedMedicines.length > 0 || formData.name) && (
              <Button danger onClick={() => setShowCancelModal(true)}>
                <FaTimes /> Cancel
              </Button>
            )}

            {/* Save Estimate button — sets billingType = "Estimate" internally */}
            <Button
              primary
              onClick={() => handleSave("Estimate")}
              disabled={saving}
            >
              <FaSave /> {saving ? "Saving..." : "Save Estimate"}
            </Button>

            {/* Save Bill button — sets billingType = "Direct" internally */}
            <Button
              success
              onClick={() => handleSave("Billed")}
              disabled={saving}
              style={
                loadedEstimateNo
                  ? { background: "linear-gradient(135deg, #7c3aed, #9333ea)", color: "#fff", border: "none" }
                  : {}
              }
            >
              <FaSave /> {saving ? "Saving..." : loadedEstimateNo ? "Convert to Bill" : "Save Bill"}
            </Button>

          </ButtonContainer>
        </MedicinesTableSection>

      </Card>

      {/* ── Medicine Selection Modal ── */}
      {showModal && (
        <ModalOverlay onClick={handleModalCloseAndClear}>
          <ModalContainer style={{ maxWidth: 1120, width: "95%" }} onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Items Query — Select Medicines</ModalTitle>
              <CloseButton onClick={handleModalCloseAndClear}>×</CloseButton>
            </ModalHeader>
            <ModalBody>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12, flexWrap: "wrap" }}>
                <SearchRow style={{ flex: 1, margin: 0 }}>
                  <SearchInput
                    ref={modalSearchInputRef}
                    placeholder="Filter results... (Press Enter to select, ↓ to browse list)"
                    value={modalSearch}
                    onChange={e => { setModalSearch(e.target.value); setModalPage(1); }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        const targetIdx = Math.min(displayedModalMedicines.length - 1, Math.max(0, highlightedModalIndex));
                        modalRowRefs.current[targetIdx]?.focus();
                        modalRowRefs.current[targetIdx]?.scrollIntoView({ block: "nearest" });
                      } else if (e.key === "Enter") {
                        if (Date.now() - modalOpenedAtRef.current < 150) {
                          e.preventDefault();
                          return;
                        }
                        e.preventDefault();
                        e.stopPropagation();
                        handleAddSelected();
                      } else if (e.key === "Escape") {
                        e.preventDefault();
                        e.stopPropagation();
                        handleModalCloseAndClear();
                      }
                    }}
                    style={{ width: "100%" }}
                  />
                </SearchRow>
                <label style={{
                  display: "flex", alignItems: "center", gap: 8, cursor: "pointer",
                  fontSize: "0.82rem", fontWeight: 600,
                  color: showNilStock ? "#dc2626" : "#64748b",
                  background: showNilStock ? "#fef2f2" : "#f1f5f9",
                  border: `1.5px solid ${showNilStock ? "#fca5a5" : "#cbd5e1"}`,
                  borderRadius: 8, padding: "6px 14px", userSelect: "none",
                  transition: "all 0.2s", whiteSpace: "nowrap", minWidth: 190,
                  boxShadow: showNilStock ? "0 0 0 3px rgba(220,38,38,0.08)" : "none"
                }}>
                  <input
                    type="checkbox"
                    checked={showNilStock}
                    onChange={e => { setShowNilStock(e.target.checked); setModalPage(1); }}
                    style={{ accentColor: "#dc2626", width: 15, height: 15, cursor: "pointer" }}
                  />
                  <span>
                    List the Nil Stock
                    {nilStockCount > 0 && (
                      <span style={{
                        marginLeft: 6,
                        background: showNilStock ? "#dc2626" : "#94a3b8",
                        color: "#fff", borderRadius: 10,
                        padding: "1px 7px", fontSize: "0.72rem", fontWeight: 700,
                      }}>{nilStockCount}</span>
                    )}
                  </span>
                </label>
              </div>

              <ModalResultCount>
                Showing {visibleModalMedicines.length === 0 ? 0 : (safeModalPage - 1) * MODAL_PAGE_SIZE + 1}–{Math.min(safeModalPage * MODAL_PAGE_SIZE, visibleModalMedicines.length)} of {visibleModalMedicines.length} entries
                {!showNilStock && nilStockCount > 0 && (
                  <span style={{ marginLeft: 8, color: "#dc2626", fontSize: "0.78rem" }}>
                    · {nilStockCount} nil-stock item{nilStockCount > 1 ? "s" : ""} hidden — tick <strong>List the Nil Stock</strong> to show
                  </span>
                )}
                {showNilStock && (
                  <span style={{ marginLeft: 8, color: "#dc2626", fontSize: "0.78rem", fontWeight: 700 }}>
                    · Showing only Nil Stock items ({visibleModalMedicines.length})
                  </span>
                )}
              </ModalResultCount>

              {stockLoading ? (
                <div style={{ textAlign: "center", padding: "48px 0", color: "#0f766e", fontWeight: 600 }}>
                  <Spinner />
                  <div style={{ marginTop: 12, fontSize: "0.95rem" }}>Loading medicines stock...</div>
                </div>
              ) : visibleModalMedicines.length === 0 ? (
                <NoResults>
                  {showNilStock
                    ? "No nil-stock medicines found matching your search."
                    : nilStockCount > 0
                      ? 'All matching medicines have nil stock. Tick "List the Nil Stock" to view them.'
                      : "No medicines found matching your search."}
                </NoResults>
              ) : (
                <TableWrapper>
                  <Table>
                    <thead>
                      <tr>
                        <Th style={{ width: 48, textAlign: "center", whiteSpace: "nowrap" }}>Select</Th>
                        <Th style={{ minWidth: 170 }}>Item Name</Th>
                        <Th style={{ whiteSpace: "nowrap" }}>MRP</Th>
                        <Th style={{ whiteSpace: "nowrap", textAlign: "center" }}>Avail. Stock</Th>
                        <Th style={{ whiteSpace: "nowrap" }}>HSN Code</Th>
                        <Th style={{ minWidth: 160 }}>Chemical Composition</Th>
                        <Th style={{ whiteSpace: "nowrap", textAlign: "center" }}>Shelf No</Th>
                        <Th style={{ whiteSpace: "nowrap", textAlign: "center" }}>Rack No</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedModalMedicines.map((medicine, index) => {
                        const isNilStock = medicine.is_nil_stock;
                        const isLowStock = !isNilStock && medicine.is_low_stock;
                        const isHighlighted = index === highlightedModalIndex;
                        const isSelected = selectedMedicines.some((m) => (m.groupKey && m.groupKey === medicine.groupKey) || getMedicineKey(m) === getMedicineKey(medicine));

                        // Determine item name text color from risk flags (priority: high_risk > look_alike > sound_alike)
                        const nameColor = isNilStock
                          ? "#b91c1c"
                          : medicine.high_risk
                            ? "#b91c1c"
                            : medicine.look_alike
                              ? "#92400e"
                              : medicine.sound_alike
                                ? "#166534"
                                : isLowStock
                                  ? "#c2410c"
                                  : undefined;
                        return (
                          <Tr
                            key={medicine.groupKey || medicine.item_id || index}
                            ref={(el) => (modalRowRefs.current[index] = el)}
                            tabIndex={0}
                            style={{
                              cursor: isNilStock ? "not-allowed" : "pointer",
                              opacity: isNilStock ? (showNilStock ? 0.9 : 0.55) : 1,
                              backgroundColor: isHighlighted ? "#ecfdf5" : isSelected ? "#f0fdfa" : undefined,
                              borderLeft: isHighlighted ? "4px solid #0f766e" : "4px solid transparent",
                              outline: "none",
                              boxShadow: isHighlighted ? "inset 0 0 0 1px #0f766e, 0 1px 3px rgba(15,118,110,0.15)" : undefined,
                              transition: "background-color 0.1s ease, border-left 0.1s ease",
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                e.stopPropagation();
                                if (!isNilStock) {
                                  handlePickMedicine(medicine);
                                }
                              } else if (e.key === "ArrowDown") {
                                e.preventDefault();
                                e.stopPropagation();
                                const nextIdx = Math.min(displayedModalMedicines.length - 1, index + 1);
                                setHighlightedModalIndex(nextIdx);
                                modalRowRefs.current[nextIdx]?.focus();
                                modalRowRefs.current[nextIdx]?.scrollIntoView({ block: "nearest" });
                              } else if (e.key === "ArrowUp") {
                                e.preventDefault();
                                e.stopPropagation();
                                if (index === 0) {
                                  modalSearchInputRef.current?.focus();
                                } else {
                                  const prevIdx = index - 1;
                                  setHighlightedModalIndex(prevIdx);
                                  modalRowRefs.current[prevIdx]?.focus();
                                  modalRowRefs.current[prevIdx]?.scrollIntoView({ block: "nearest" });
                                }
                              } else if (e.key === "Escape") {
                                e.preventDefault();
                                e.stopPropagation();
                                handleModalCloseAndClear();
                              }
                            }}
                            onClick={() => {
                              setHighlightedModalIndex(index);
                              handlePickMedicine(medicine);
                            }}
                            onMouseEnter={() => setHighlightedModalIndex(index)}
                          >
                            <Td style={{ textAlign: "center", verticalAlign: "middle" }} onClick={e => e.stopPropagation()}>
                              <ModalCheckbox
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => handlePickMedicine(medicine)}
                                style={{ cursor: "pointer", verticalAlign: "middle" }}
                              />
                            </Td>
                            <Td style={{ fontWeight: 500, verticalAlign: "middle" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                                <span style={{ color: nameColor, fontWeight: nameColor ? 700 : 500 }}>{medicine.name}</span>
                                {medicine.dosage && <span style={{ fontSize: "0.75rem", color: "#64748b" }}>({medicine.dosage})</span>}
                                {medicine.batch_count > 1 && (
                                  <span style={{
                                    fontSize: "0.72rem",
                                    background: "#f0fdfa",
                                    color: "#0f766e",
                                    border: "1px solid #99f6e4",
                                    borderRadius: 4,
                                    padding: "1px 6px",
                                    fontWeight: 700
                                  }}>
                                    {medicine.batch_count} Batches
                                  </span>
                                )}
                                {isHighlighted && (
                                  <span style={{
                                    fontSize: "0.68rem",
                                    background: isNilStock ? "#b91c1c" : "#0f766e",
                                    color: "#fff",
                                    borderRadius: 4,
                                    padding: "1px 6px",
                                    fontWeight: 700,
                                    letterSpacing: "0.02em",
                                    marginLeft: 6
                                  }}>
                                    {medicine.batch_count > 1 ? "↵ Enter for batches" : "↵ Enter to select"}
                                  </span>
                                )}
                                {!isNilStock && isLowStock && (
                                  <>
                                    <BlinkDot />
                                    <span style={{
                                      fontSize: "0.7rem", fontWeight: 700, color: "#b45309",
                                      background: "#fff7ed", border: "1px solid #fdba74",
                                      borderRadius: 4, padding: "1px 6px", whiteSpace: "nowrap"
                                    }}>LOW STOCK</span>
                                  </>
                                )}
                                {!isNilStock && isLowStock && medicine.reorder_level != null && (
                                  <span style={{
                                    fontSize: "0.7rem", fontWeight: 700, color: "#0f766e",
                                    background: "#f0fdfa", border: "1px solid #99f6e4",
                                    borderRadius: 4, padding: "1px 6px", whiteSpace: "nowrap"
                                  }}>RL{medicine.reorder_level}</span>
                                )}
                              </div>
                              {showNilStock && (medicine.batches || []).length > 0 && (
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 4 }}>
                                  {medicine.batches.map((b, bIdx) => {
                                    const bNo = b.batch_number || "N/A";
                                    const bStk = b.available_stock != null ? Number(b.available_stock) : Number(b.total_stock ?? 0);
                                    const bExp = b.expiry_date ? String(b.expiry_date).slice(0, 10) : "";
                                    return (
                                      <span
                                        key={`${bNo}-${bIdx}`}
                                        style={{
                                          fontSize: "0.7rem",
                                          background: "#fff5f5",
                                          color: "#991b1b",
                                          border: "1px solid #fecaca",
                                          borderRadius: 4,
                                          padding: "1px 6px",
                                          fontWeight: 600,
                                          whiteSpace: "nowrap",
                                        }}
                                      >
                                        Batch: {bNo} | Stock: {bStk}{bExp ? ` | Exp: ${bExp}` : ""}
                                      </span>
                                    );
                                  })}
                                </div>
                              )}
                            </Td>
                            <Td style={{ whiteSpace: "nowrap", verticalAlign: "middle" }}>
                              {Number(medicine.batch_count || 0) > 1 ? (
                                <span
                                  style={{
                                    fontSize: "0.72rem",
                                    fontWeight: 600,
                                    color: "#0f766e",
                                    background: "#f0fdfa",
                                    border: "1px solid #99f6e4",
                                    borderRadius: 6,
                                    padding: "2px 8px",
                                  }}
                                >
                                  See Batches
                                </span>
                              ) : (
                                medicine.mrp_display
                              )}
                            </Td>
                            <Td style={{ textAlign: "center", verticalAlign: "middle", whiteSpace: "nowrap" }}>
                              <StockBadge
                                low={isNilStock}
                                style={
                                  isNilStock
                                    ? { background: "#fef2f2", color: "#dc2626", fontWeight: 700, border: "1px solid #fecaca" }
                                    : isLowStock
                                      ? { background: "#fff7ed", color: "#b45309", fontWeight: 700, border: "1px solid #fdba74" }
                                      : {}
                                }
                              >
                                {isNilStock ? "0 (Nil)" : medicine.available_stock ?? "—"}
                              </StockBadge>
                            </Td>
                            <Td style={{ whiteSpace: "nowrap", verticalAlign: "middle" }}>{medicine.hsn_code || "—"}</Td>
                            <Td style={{ verticalAlign: "middle" }}>{medicine.composition_name || medicine.chemical_composition || "—"}</Td>
                            <Td style={{ textAlign: "center", whiteSpace: "nowrap", verticalAlign: "middle" }}>{medicine.shelf_no || "—"}</Td>
                            <Td style={{ textAlign: "center", whiteSpace: "nowrap", verticalAlign: "middle" }}>{medicine.rack_no || "—"}</Td>
                          </Tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </TableWrapper>
              )}
            </ModalBody>
            <ModalFooterBar style={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              {/* ── Legend ── */}
              <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                {[
                  { color: "#b91c1c", label: "High Risk Medicine" },
                  { color: "#92400e", label: "LA (Look-Alike Medicine)" },
                  { color: "#166534", label: "SA (Sound-Alike Medicine)" },
                ].map(({ color, label }) => (
                  <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ fontSize: "0.75rem", color, fontWeight: 700 }}>A</span>
                    <span style={{ fontSize: "0.75rem", color: "#475569", fontWeight: 500 }}>{label}</span>
                  </div>
                ))}
              </div>
              {/* ── Pagination ── */}
              {modalTotalPages > 1 ? (
                <div style={{ display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap", justifyContent: "center" }}>
                  <ModalPaginationBtn
                    $isNav
                    onClick={() => setModalPage(1)}
                    disabled={safeModalPage === 1}
                    title="First Page"
                  >
                    <FaAngleDoubleLeft style={{ fontSize: "0.8rem" }} />
                  </ModalPaginationBtn>

                  <ModalPaginationBtn
                    $isNav
                    onClick={() => setModalPage(p => Math.max(1, p - 1))}
                    disabled={safeModalPage === 1}
                    title="Previous Page"
                  >
                    <FaChevronLeft style={{ fontSize: "0.72rem" }} />
                    <span>Previous</span>
                  </ModalPaginationBtn>

                  {getModalPageNumbers(safeModalPage, modalTotalPages).map((pg, idx) =>
                    pg === "..." ? (
                      <span
                        key={`ellipsis-${idx}`}
                        style={{
                          width: 28,
                          height: 34,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#94a3b8",
                          fontWeight: 700,
                          fontSize: "0.9rem",
                          userSelect: "none"
                        }}
                      >
                        …
                      </span>
                    ) : (
                      <ModalPaginationBtn
                        key={pg}
                        $active={pg === safeModalPage}
                        onClick={() => setModalPage(pg)}
                        title={`Page ${pg}`}
                      >
                        {pg}
                      </ModalPaginationBtn>
                    )
                  )}

                  <ModalPaginationBtn
                    $isNav
                    onClick={() => setModalPage(p => Math.min(modalTotalPages, p + 1))}
                    disabled={safeModalPage === modalTotalPages}
                    title="Next Page"
                  >
                    <span>Next</span>
                    <FaChevronRight style={{ fontSize: "0.72rem" }} />
                  </ModalPaginationBtn>

                  <ModalPaginationBtn
                    $isNav
                    onClick={() => setModalPage(modalTotalPages)}
                    disabled={safeModalPage === modalTotalPages}
                    title="Last Page"
                  >
                    <FaAngleDoubleRight style={{ fontSize: "0.8rem" }} />
                  </ModalPaginationBtn>
                </div>
              ) : <div />}
              {/* ── Action Buttons ── */}
              <div style={{ display: "flex", gap: 10 }}>
                <Button secondary onClick={handleModalCloseAndClear}>
                  <FaTimes /> Close
                </Button>
                <Button
                  onClick={handleAddSelected}
                  disabled={selectedMedicines.length === 0}
                >
                  Add Selected ({selectedMedicines.length})
                </Button>
              </div>
            </ModalFooterBar>
          </ModalContainer>
        </ModalOverlay>
      )}

      {/* ── Secondary Modal: Select Batch (When item has multiple batches) ── */}
      {showBatchModal && selectedBatchItem && (
        <ModalOverlay
          style={{ zIndex: 10050, backgroundColor: "rgba(15, 23, 42, 0.65)" }}
          onClick={() => { setShowBatchModal(false); setSelectedBatchItem(null); setSelectedBatches([]); }}
        >
          <ModalContainer
            style={{ maxWidth: 860, width: "95%", boxShadow: "0 20px 45px rgba(0,0,0,0.3)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <ModalHeader style={{ backgroundColor: "#0f766e", color: "#ffffff", padding: "14px 20px" }}>
              <ModalTitle style={{ color: "#ffffff", margin: 0, fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.01em" }}>
                Select Batch
              </ModalTitle>
              <CloseButton
                onClick={() => { setShowBatchModal(false); setSelectedBatchItem(null); setSelectedBatches([]); }}
                style={{ color: "#ffffff", fontSize: "1.3rem" }}
              >
                ×
              </CloseButton>
            </ModalHeader>
            <ModalBody style={{ padding: "16px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ fontSize: "1rem", fontWeight: 700, color: "#0f172a" }}>
                    {selectedBatchItem.name}
                  </span>
                  {selectedBatchItem.dosage && (
                    <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                      ({selectedBatchItem.dosage})
                    </span>
                  )}
                  <span style={{
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    backgroundColor: batchShowNilStock ? "#fef2f2" : "#f0fdfa",
                    color: batchShowNilStock ? "#dc2626" : "#0f766e",
                    border: `1px solid ${batchShowNilStock ? "#fecaca" : "#99f6e4"}`,
                    borderRadius: 4,
                    padding: "2px 8px"
                  }}>
                    {visibleBatchesForModal.length} batch{visibleBatchesForModal.length !== 1 ? "es" : ""} {batchShowNilStock ? "nil-stock" : "available"}
                  </span>
                  {selectedBatches.length > 0 && (
                    <span style={{
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      backgroundColor: "#ecfdf5",
                      color: "#0f766e",
                      border: "1px solid #10b981",
                      borderRadius: 4,
                      padding: "2px 8px"
                    }}>
                      {selectedBatches.length} selected
                    </span>
                  )}

                  {/* List the Nil Stock toggle inside Select Batch modal (Medicine Chart / Ward Request only) */}
                  {nilBatchesCount > 0 && (isWardRequest || wardRequestToLoad?.is_ward_request || wardRequestToLoad?.Bill_id || recordId) && (
                    <label
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        cursor: "pointer",
                        padding: "3px 10px",
                        borderRadius: 6,
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        backgroundColor: batchShowNilStock ? "#fef2f2" : "#f1f5f9",
                        border: `1px solid ${batchShowNilStock ? "#fca5a5" : "#cbd5e1"}`,
                        color: batchShowNilStock ? "#dc2626" : "#475569",
                        userSelect: "none",
                        transition: "all 0.15s ease"
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={batchShowNilStock}
                        onChange={(e) => {
                          setBatchShowNilStock(e.target.checked);
                          setHighlightedBatchIndex(0);
                        }}
                        style={{ accentColor: "#dc2626", width: 14, height: 14, cursor: "pointer" }}
                      />
                      <span>List the Nil Stock</span>
                      <span
                        style={{
                          background: batchShowNilStock ? "#dc2626" : "#94a3b8",
                          color: "#fff",
                          borderRadius: 10,
                          padding: "1px 6px",
                          fontSize: "0.7rem",
                          fontWeight: 700
                        }}
                      >
                        {nilBatchesCount}
                      </span>
                    </label>
                  )}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                  Use <kbd style={{ padding: "2px 6px", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: 3, fontWeight: 700 }}>↑</kbd> <kbd style={{ padding: "2px 6px", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: 3, fontWeight: 700 }}>↓</kbd> to navigate, <kbd style={{ padding: "2px 6px", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: 3, fontWeight: 700 }}>Space</kbd> to toggle, <kbd style={{ padding: "2px 6px", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: 3, fontWeight: 700 }}>Enter</kbd> to add
                </div>
              </div>

              {!batchShowNilStock && nilBatchesCount > 0 && (isWardRequest || wardRequestToLoad?.is_ward_request || wardRequestToLoad?.Bill_id || recordId) && (
                <div style={{ marginBottom: 10, fontSize: "0.78rem", color: "#dc2626" }}>
                  · {nilBatchesCount} nil-stock batch{nilBatchesCount > 1 ? "es" : ""} hidden — tick <strong>List the Nil Stock</strong> to show
                </div>
              )}
              {batchShowNilStock && (
                <div style={{ marginBottom: 10, fontSize: "0.78rem", color: "#dc2626", fontWeight: 700 }}>
                  · Showing only Nil Stock batches ({visibleBatchesForModal.length})
                </div>
              )}

              <div style={{ maxHeight: "55vh", overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: 6 }}>
                <Table style={{ width: "100%", borderCollapse: "collapse", margin: 0 }}>
                  <thead style={{ position: "sticky", top: 0, zIndex: 2 }}>
                    <tr style={{ backgroundColor: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                      <Th style={{ width: 65, textAlign: "center", padding: "10px 8px", whiteSpace: "nowrap" }}>
                        <div
                          style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                          onClick={handleToggleSelectAllBatches}
                          title="Select / Deselect All Batches"
                        >
                          <input
                            type="checkbox"
                            checked={
                              visibleBatchesForModal.length > 0 &&
                              visibleBatchesForModal.every((b) =>
                                addedMedicines.some((m) => getMedicineKey(m) === getMedicineKey(b)) ||
                                selectedBatches.some((s) => getMedicineKey(s) === getMedicineKey(b))
                              ) &&
                              selectedBatches.length > 0
                            }
                            onChange={handleToggleSelectAllBatches}
                            style={{ accentColor: "#0f766e", width: 16, height: 16, cursor: "pointer" }}
                          />
                        </div>
                      </Th>
                      <Th style={{ minWidth: 120, padding: "10px 12px", whiteSpace: "nowrap" }}>Batch</Th>
                      <Th style={{ minWidth: 100, padding: "10px 12px", whiteSpace: "nowrap" }}>Expiry</Th>
                      <Th style={{ minWidth: 95, padding: "10px 12px", whiteSpace: "nowrap" }}>MRP</Th>
                      <Th style={{ minWidth: 75, textAlign: "center", padding: "10px 12px", whiteSpace: "nowrap" }}>Stock</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleBatchesForModal.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: "center", padding: "32px 16px", color: "#64748b" }}>
                          {batchShowNilStock ? (
                            "No nil-stock batches found for this medicine."
                          ) : nilBatchesCount > 0 ? (
                            <div>
                              <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "#334155", marginBottom: 6 }}>
                                All {nilBatchesCount} batch{nilBatchesCount > 1 ? "es" : ""} for this medicine have 0 stock.
                              </div>
                              <div style={{ fontSize: "0.82rem", color: "#64748b" }}>
                                Tick <strong style={{ color: "#dc2626" }}>List the Nil Stock</strong> above to view them.
                              </div>
                            </div>
                          ) : (
                            "No batches available for this medicine."
                          )}
                        </td>
                      </tr>
                    ) : (
                      visibleBatchesForModal.map((batch, bIdx) => {
                        const isHighlighted = bIdx === highlightedBatchIndex;
                        const expInfo = getExpiryStatus(batch.expiry_date);
                        const isExpired = expInfo.isExpired;
                        const isExpiringSoon = expInfo.isExpiringSoon;
                        const isAlreadyAdded = addedMedicines.some((m) => getMedicineKey(m) === getMedicineKey(batch));
                        const isBatchSelected = selectedBatches.some((b) => getMedicineKey(b) === getMedicineKey(batch));
                        const stockVal = batch.available_stock != null ? Number(batch.available_stock) : Number(batch.total_stock ?? 0);
                        const isNil = stockVal <= 0;

                        return (
                          <Tr
                            key={getMedicineKey(batch) || bIdx}
                            ref={(el) => (batchRowRefs.current[bIdx] = el)}
                            tabIndex={0}
                            style={{
                              cursor: isAlreadyAdded ? "not-allowed" : "pointer",
                              backgroundColor: isBatchSelected ? "#ccfbf1" : isHighlighted ? "#ecfdf5" : bIdx % 2 === 0 ? "#ffffff" : "#f8fafc",
                              borderLeft: isHighlighted ? "4px solid #0f766e" : isBatchSelected ? "4px solid #14b8a6" : "4px solid transparent",
                              boxShadow: isHighlighted ? "inset 0 0 0 1px #0f766e" : "none",
                              opacity: isAlreadyAdded ? 0.6 : 1,
                              transition: "background-color 0.15s ease",
                              outline: "none"
                            }}
                            onMouseEnter={() => setHighlightedBatchIndex(bIdx)}
                            onClick={() => {
                              if (isAlreadyAdded) {
                                toast.warning(`"${batch.name}" (Batch: ${batch.batch_number}) is already added to the bill!`, { autoClose: 2000 });
                                return;
                              }
                              handleToggleBatch(batch);
                            }}
                            onDoubleClick={() => {
                              if (!isAlreadyAdded) handleSelectBatch(batch);
                            }}
                          >
                            <Td style={{ textAlign: "center", verticalAlign: "middle", padding: "10px 8px" }} onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={isBatchSelected}
                                disabled={isAlreadyAdded}
                                onChange={() => {
                                  if (isAlreadyAdded) return;
                                  handleToggleBatch(batch);
                                }}
                                title={isAlreadyAdded ? "Already added to bill" : isBatchSelected ? "Deselect batch" : "Select batch"}
                                style={{
                                  accentColor: "#0f766e",
                                  width: 17,
                                  height: 17,
                                  cursor: isAlreadyAdded ? "not-allowed" : "pointer"
                                }}
                              />
                            </Td>
                            <Td style={{ verticalAlign: "middle", padding: "10px 12px", fontWeight: 600, color: "#1e293b", whiteSpace: "nowrap" }}>
                              {batch.batch_number || "—"}
                              {isAlreadyAdded && (
                                <span style={{ fontSize: "0.7rem", color: "#64748b", background: "#f1f5f9", padding: "1px 6px", borderRadius: 4, marginLeft: 6 }}>
                                  Already in bill
                                </span>
                              )}
                            </Td>
                            <Td style={{ verticalAlign: "middle", padding: "10px 12px", color: "#475569", fontWeight: 500, whiteSpace: "nowrap" }}>
                              {formatExpiryDate(batch.expiry_date)}
                            </Td>
                            <Td style={{ verticalAlign: "middle", padding: "10px 12px", whiteSpace: "nowrap", fontWeight: 600, color: "#0f766e" }}>
                              ₹ {Number(batch.mrp || 0).toFixed(2)}
                            </Td>
                            <Td style={{ textAlign: "center", verticalAlign: "middle", padding: "10px 12px", whiteSpace: "nowrap", fontWeight: 700, color: isNil ? "#dc2626" : "#0f766e" }}>
                              {stockVal}
                            </Td>
                          </Tr>
                        );
                      })
                    )}
                  </tbody>
                </Table>
              </div>
            </ModalBody>
            <ModalFooterBar style={{ justifyContent: "space-between", alignItems: "center", padding: "12px 20px" }}>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
                Click row/checkbox or press <kbd style={{ padding: "1px 5px", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: 3, fontWeight: 700 }}>Space</kbd> to toggle, double-click or <kbd style={{ padding: "1px 5px", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: 3, fontWeight: 700 }}>Enter</kbd> to add
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <Button secondary onClick={() => { setShowBatchModal(false); setSelectedBatchItem(null); setSelectedBatches([]); }}>
                  <FaTimes /> Cancel (Esc)
                </Button>
                <Button
                  onClick={handleAddSelectedBatches}
                  disabled={visibleBatchesForModal.length === 0}
                >
                  <FaCheck style={{ marginRight: 6 }} />
                  {selectedBatches.length > 0
                    ? `Add Selected Batches (${selectedBatches.length})`
                    : "Select Batch (Enter)"}
                </Button>
              </div>
            </ModalFooterBar>
          </ModalContainer>
        </ModalOverlay>
      )}

      {/* ── Cancel Confirmation Modal ── */}
      {showCancelModal && (
        <ConfirmModalOverlay>
          <ConfirmBox>
            <h4>⚠ Cancel Entries?</h4>
            <p>Current entries will be cancelled. Are you sure you want to continue?</p>
            <ConfirmBtns>
              <Button success onClick={handleCancelConfirm}>Yes, Cancel</Button>
              <Button secondary onClick={() => setShowCancelModal(false)}>Go Back</Button>
            </ConfirmBtns>
          </ConfirmBox>
        </ConfirmModalOverlay>
      )}

      {/* ── IP Number Search Modal ── */}
      {showIPModal && (
        <ModalOverlay onClick={() => setShowIPModal(false)}>
          <ModalContainer style={{ maxWidth: 980, width: "95%" }} onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Search by IP Number</ModalTitle>
              <CloseButton onClick={() => setShowIPModal(false)}>×</CloseButton>
            </ModalHeader>
            <ModalBody>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-end", marginBottom: 16 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: "1 1 220px" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#475569" }}>
                    IP Number <span style={{ fontWeight: 400, color: "#94a3b8" }}>(full e.g. S026/500009 or partial e.g. 500009)</span>
                  </label>
                  <div style={{ display: "flex", borderRadius: 10, overflow: "hidden", boxShadow: "0 0 0 1px #e2e8f0" }}>
                    <Input
                      type="text"
                      placeholder="e.g. 500009 or S026/500009"
                      value={ipSearchInput}
                      onChange={e => setIpSearchInput(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && handleIPSearch()}
                      autoFocus
                      style={{ borderRadius: "10px 0 0 10px", borderRight: "none", flex: 1 }}
                    />
                    <button
                      type="button"
                      onClick={() => handleIPSearch()}
                      style={{
                        padding: "0 20px", background: "linear-gradient(135deg, #0f766e, #0d9488)",
                        color: "#fff", border: "1px solid #0f766e", borderRadius: "0 10px 10px 0",
                        cursor: "pointer", fontWeight: 600, fontSize: "0.88rem",
                        display: "flex", alignItems: "center", gap: 6,
                      }}
                    >
                      <FaSearch /> Search
                    </button>
                  </div>
                </div>
              </div>

              {ipSearchLoading ? (
                <NoResults style={{ color: "#0f766e" }}>
                  🔍 Searching admissions for "<strong>{ipSearchInput}</strong>"…
                </NoResults>
              ) : ipSearchResults.length === 0 ? (
                <NoResults>No admissions found. Enter an IP number above and press Search.</NoResults>
              ) : (
                <>
                  <ModalResultCount>
                    {ipSearchResults.length} admission{ipSearchResults.length !== 1 ? "s" : ""} found — click a row to select
                  </ModalResultCount>
                  <TableWrapper style={{ overflowX: "auto" }}>
                    <Table style={{ minWidth: 860, width: "100%" }}>
                      <thead>
                        <tr>
                          <Th style={{ width: 60, textAlign: "center" }}>Select</Th>
                          <Th style={{ minWidth: 120 }}>IP Number</Th>
                          <Th style={{ minWidth: 110 }}>UHID</Th>
                          <Th style={{ minWidth: 160 }}>Patient Name</Th>
                          <Th style={{ minWidth: 110 }}>Mobile</Th>
                          <Th style={{ minWidth: 130 }}>Room / Bed</Th>
                          <Th style={{ minWidth: 110, textAlign: "center" }}>Status</Th>
                        </tr>
                      </thead>
                      <tbody>
                        {ipSearchResults.map((adm, i) => {
                          const salutation = adm.salutation || "";
                          const fullName = formatPatientName(salutation, adm.firstName, adm.lastName);
                          const mobile = adm.mobilePhone || adm.mobile || "—";
                          const activeRoom = Array.isArray(adm.room_details)
                            ? adm.room_details.find(r => r.is_roomActive) : null;
                          const activeShift = Array.isArray(adm.roomShitingDetails)
                            ? adm.roomShitingDetails.find(r => r.is_roomActive) : null;
                          const roomLabel = activeRoom
                            ? `${activeRoom.roomNo} / Bed ${activeRoom.bedNo}`
                            : activeShift
                              ? `${activeShift.newRoomNo} / Bed ${activeShift.newBedNo}`
                              : "—";
                          const isAdmitted = adm.is_admitted && !adm.is_discharged;
                          return (
                            <Tr
                              key={i}
                              style={{ cursor: "pointer" }}
                              onClick={() => handleIPSelect(adm)}
                            >
                              <Td style={{ textAlign: "center" }}>
                                <div style={{
                                  width: 28, height: 28, borderRadius: "50%",
                                  background: isAdmitted ? "#0f766e" : "#94a3b8",
                                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                                  color: "#fff", fontSize: "0.9rem",
                                }} title={isAdmitted ? "Admitted" : "Discharged"}>✓</div>
                              </Td>
                              <Td style={{ fontWeight: 700, color: "#0f766e", fontFamily: "monospace", whiteSpace: "nowrap" }}>{adm.ipNumber || "—"}</Td>
                              <Td style={{ fontWeight: 600, whiteSpace: "nowrap" }}>{adm.uhid || "—"}</Td>
                              <Td>{fullName || "—"}</Td>
                              <Td style={{ whiteSpace: "nowrap" }}>{mobile}</Td>
                              <Td style={{ fontSize: "0.83rem", whiteSpace: "nowrap" }}>{roomLabel}</Td>
                              <Td style={{ textAlign: "center", whiteSpace: "nowrap" }}>
                                <span style={{
                                  fontSize: "0.75rem", fontWeight: 700, padding: "3px 12px", borderRadius: 20,
                                  background: isAdmitted ? "#f0fdf4" : "#fef2f2",
                                  color: isAdmitted ? "#15803d" : "#dc2626",
                                  border: `1px solid ${isAdmitted ? "#bbf7d0" : "#fecaca"}`,
                                  display: "inline-block",
                                  whiteSpace: "nowrap"
                                }}>
                                  {isAdmitted ? "Admitted" : "Discharged"}
                                </span>
                              </Td>
                            </Tr>
                          );
                        })}
                      </tbody>
                    </Table>
                  </TableWrapper>
                  <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#0f766e" }} />
                    <span style={{ fontSize: "0.8rem", color: "#475569" }}>Admitted</span>
                    <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#94a3b8", marginLeft: 12 }} />
                    <span style={{ fontSize: "0.8rem", color: "#475569" }}>Discharged</span>
                  </div>
                </>
              )}
            </ModalBody>
          </ModalContainer>
        </ModalOverlay>
      )}

      {/* ── UHID Search Modal ── */}
      {showUHIDModal && (
        <ModalOverlay onClick={() => setShowUHIDModal(false)}>
          <ModalContainer style={{ maxWidth: 920, width: "95%" }} onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>{uhidModalTitle || "Select Patient"}</ModalTitle>
              <CloseButton onClick={() => setShowUHIDModal(false)}>×</CloseButton>
            </ModalHeader>
            <ModalBody>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-end", marginBottom: 16, flexWrap: "wrap" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: "1 1 180px" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#475569" }}>UHID</label>
                  <Input
                    type="text"
                    placeholder="e.g. 7987"
                    value={uhidSearchInput}
                    onChange={e => {
                      setUhidSearchInput(e.target.value);
                    }}
                    onKeyDown={e => e.key === "Enter" && handleUHIDSearch()}
                    autoFocus
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: "1 1 200px" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#475569" }}>Name / Phone</label>
                  <Input
                    type="text"
                    placeholder="Name or phone"
                    value={uhidNamePhone}
                    onChange={e => setUhidNamePhone(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleUHIDSearch()}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleUHIDSearch()}
                  disabled={uhidSearchLoading}
                  style={{
                    padding: "8px 20px",
                    borderRadius: 6,
                    background: "#0f766e",
                    color: "white",
                    border: "none",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                    height: 38,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6
                  }}
                >
                  <FaSearch size={12} /> Search
                </button>

                {/* ── Admission Status Filter Checkbox (directly above Admission Status column) ── */}
                <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", height: 38 }}>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      cursor: "pointer",
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      color: filterAdmissionOnly ? "#0f766e" : "#475569",
                      background: filterAdmissionOnly ? "#ecfdf5" : "#f8fafc",
                      border: `1.5px solid ${filterAdmissionOnly ? "#10b981" : "#cbd5e1"}`,
                      borderRadius: 6,
                      padding: "0 14px",
                      height: 38,
                      userSelect: "none",
                      boxShadow: filterAdmissionOnly ? "0 0 0 2px rgba(15,118,110,0.15)" : "none",
                      transition: "all 0.15s ease-in-out"
                    }}
                    title="Filter and show admitted patients only"
                  >
                    <input
                      type="checkbox"
                      checked={filterAdmissionOnly}
                      onChange={e => setFilterAdmissionOnly(e.target.checked)}
                      style={{ width: 16, height: 16, cursor: "pointer", accentColor: "#0f766e" }}
                    />
                    <span>Admission</span>
                    {admittedCount > 0 && (
                      <span
                        style={{
                          background: filterAdmissionOnly ? "#0f766e" : "#94a3b8",
                          color: "#fff",
                          borderRadius: 10,
                          padding: "1px 7px",
                          fontSize: "0.72rem",
                          fontWeight: 700
                        }}
                      >
                        {admittedCount}
                      </span>
                    )}
                  </label>
                </div>
              </div>

              {uhidSearchLoading ? (
                <NoResults>Searching...</NoResults>
              ) : displayedUhidResults.length === 0 ? (
                <NoResults>
                  {filterAdmissionOnly && (uhidSearchResults || []).length > 0 ? (
                    <>
                      No admitted patients found among the {(uhidSearchResults || []).length} results.{" "}
                      <button
                        type="button"
                        onClick={() => setFilterAdmissionOnly(false)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#0f766e",
                          textDecoration: "underline",
                          cursor: "pointer",
                          fontWeight: 700,
                          fontSize: "0.85rem",
                          padding: 0
                        }}
                      >
                        Show all patients
                      </button>
                    </>
                  ) : (
                    "No patients found. Try a different UHID or name."
                  )}
                </NoResults>
              ) : (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
                    <ModalResultCount style={{ margin: 0 }}>
                      Showing 1 to {displayedUhidResults.length} of {(uhidSearchResults || []).length} entries
                      {filterAdmissionOnly && (
                        <span style={{ color: "#0f766e", fontWeight: 700, marginLeft: 8 }}>
                          (Admitted Patients Only)
                        </span>
                      )}
                    </ModalResultCount>
                  </div>
                  <TableWrapper style={{ overflowX: "auto" }}>
                    <Table style={{ minWidth: 800, width: "100%" }}>
                      <thead>
                        <tr>
                          <Th style={{ width: 60, textAlign: "center" }}>Action</Th>
                          <Th style={{ minWidth: 120 }}>UHID No</Th>
                          <Th style={{ minWidth: 160 }}>Patient</Th>
                          <Th style={{ minWidth: 120 }}>Mobile</Th>
                          <Th style={{ minWidth: 140, textAlign: "center" }}>
                            <label
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 6,
                                cursor: "pointer",
                                userSelect: "none",
                                margin: 0
                              }}
                              title="Toggle admitted patients only"
                            >
                              <input
                                type="checkbox"
                                checked={filterAdmissionOnly}
                                onChange={e => setFilterAdmissionOnly(e.target.checked)}
                                style={{ width: 14, height: 14, cursor: "pointer", accentColor: "#0f766e" }}
                              />
                              Admission Status
                            </label>
                          </Th>
                        </tr>
                      </thead>
                      <tbody>
                        {displayedUhidResults.map((p, i) => {
                          const fullName = formatPatientName(p.salutation, p.firstName, p.lastName);
                          const uhidNo = p.uhid || p.UHID || "";
                          const mobile = p.mobilePhone || p.mobile || p.phone || p.mobileNumber || "";
                          const isAdmitted = isPatientAdmitted(p);

                          return (
                            <Tr
                              key={i}
                              style={{ cursor: "pointer" }}
                              onClick={() => handleUHIDSelect(p)}
                            >
                              <Td style={{ textAlign: "center" }}>
                                <div
                                  style={{
                                    width: 28, height: 28, borderRadius: "50%",
                                    background: isAdmitted ? "#0f766e" : "#64748b",
                                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                                    color: "white", fontSize: "0.85rem", cursor: "pointer"
                                  }}
                                  title={isAdmitted ? "Admitted - Select" : "Not Admitted - Select"}
                                >
                                  ✓
                                </div>
                              </Td>
                              <Td style={{ fontWeight: 600 }}>{uhidNo}</Td>
                              <Td>{fullName || "—"}</Td>
                              <Td>{mobile || "—"}</Td>
                              <Td style={{ textAlign: "center" }}>
                                <span
                                  style={{
                                    display: "inline-block",
                                    padding: "3px 12px",
                                    borderRadius: "14px",
                                    fontSize: "0.78rem",
                                    fontWeight: 700,
                                    background: isAdmitted ? "#dcfce7" : "#f1f5f9",
                                    color: isAdmitted ? "#15803d" : "#64748b",
                                    border: `1px solid ${isAdmitted ? "#86efac" : "#cbd5e1"}`,
                                  }}
                                >
                                  {isAdmitted ? "Admitted" : "Not Admitted"}
                                </span>
                              </Td>
                            </Tr>
                          );
                        })}
                      </tbody>
                    </Table>
                  </TableWrapper>
                  <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: "50%", background: "#15803d" }} />
                      <span style={{ fontSize: "0.8rem", color: "#475569", fontWeight: 600 }}>Admitted</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: "50%", background: "#64748b" }} />
                      <span style={{ fontSize: "0.8rem", color: "#475569", fontWeight: 600 }}>Not Admitted</span>
                    </div>
                  </div>
                </>
              )}
            </ModalBody>
          </ModalContainer>
        </ModalOverlay>
      )}

      {/* ── Payment Mode Modal ── */}
      {showPaymentModal && (() => {
        const selectedOutlet = String(localStorage.getItem("selected_outlet") || "").trim().toUpperCase();
        const isOlet001 = selectedOutlet === "OLET001";

        const paymentOptions = [
          { value: "cash", label: "Pay Now", desc: "Patient pays immediately (Cash / Card / UPI)" },
          { value: "credit", label: "Pay Later", desc: "Bill on credit — patient pays at a later date" },
        ].filter(opt => {
          // when selected_outlet OLET001 alone: paylater -display it
          if (isOlet001) {
            return opt.value === "credit";
          }
          // when selected_outlet OLET002: payment mode paynow, paylater display it
          return true;
        });

        return (
          <ModalOverlay onClick={() => setShowPaymentModal(false)}>
            <ModalContainer style={{ maxWidth: 420 }} onClick={e => e.stopPropagation()}>
              <ModalHeader style={{ background: "linear-gradient(135deg, #0f766e, #0d9488)" }}>
                <ModalTitle style={{ color: "#fff" }}>Select Payment Mode</ModalTitle>
                <CloseButton onClick={() => setShowPaymentModal(false)} style={{ color: "#fff" }}>×</CloseButton>
              </ModalHeader>
              <ModalBody style={{ padding: "32px 36px" }}>
                <div style={{ marginBottom: 24, color: "#475569", fontSize: "0.93rem" }}>
                  {isOlet001
                    ? "IP Pharmacy billing mode (Pay Later):"
                    : "Choose how the patient will pay for this bill:"}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {paymentOptions.map(opt => (
                    <label
                      key={opt.value}
                      onClick={() => setSelectedPaymentMode(opt.value)}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 14,
                        padding: "14px 18px",
                        borderRadius: 12,
                        border: `2px solid ${selectedPaymentMode === opt.value ? "#0f766e" : "#e2e8f0"}`,
                        background: selectedPaymentMode === opt.value ? "#f0fdfa" : "#fff",
                        cursor: "pointer",
                        transition: "all 0.18s",
                      }}
                    >
                      <input
                        type="radio"
                        name="paymentMode"
                        value={opt.value}
                        checked={selectedPaymentMode === opt.value}
                        onChange={() => setSelectedPaymentMode(opt.value)}
                        style={{ accentColor: "#0f766e", marginTop: 3, width: 17, height: 17 }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "0.97rem" }}>{opt.label}</div>
                        <div style={{ fontSize: "0.82rem", color: "#64748b", marginTop: 3 }}>{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </ModalBody>
              <ModalFooterBar style={{ justifyContent: "flex-end", gap: 10 }}>
                <Button secondary onClick={() => setShowPaymentModal(false)}>
                  <FaTimes /> Cancel
                </Button>
                <Button
                  disabled={saving}
                  onClick={async () => {
                    const finalMode = isOlet001 ? "credit" : (selectedPaymentMode === "credit" ? "credit" : "cash");
                    setShowPaymentModal(false);
                    await executeSave(pendingBillIntent, finalMode);
                  }}
                  style={{ background: "linear-gradient(135deg, #0f766e, #0d9488)", color: "#fff", border: "none", opacity: saving ? 0.7 : 1 }}
                >
                  <FaSave /> {saving ? "Saving…" : "Confirm & Save Bill"}
                </Button>
              </ModalFooterBar>
            </ModalContainer>
          </ModalOverlay>
        );
      })()}

      {/* ── Print Modal ── */}
      {showPrintModal && printBillData && (
        <ModalOverlay onClick={() => { setShowPrintModal(false); focusMedicineSearch(); }}>
          <ModalContainer style={{ maxWidth: 820 }} onClick={e => e.stopPropagation()}>
            <ModalHeader style={{ background: "linear-gradient(135deg, #0f766e, #0d9488)" }}>
              <ModalTitle style={{ color: "#fff", display: "flex", alignItems: "center", gap: 8 }}>
                <FaPrint /> Bill Saved — Ready to Print
              </ModalTitle>
              <CloseButton onClick={() => { setShowPrintModal(false); focusMedicineSearch(); }} style={{ color: "#fff" }}>×</CloseButton>
            </ModalHeader>
            <ModalBody style={{ padding: "0" }}>
              {/* Bill Preview (A5 Alignment Sheet Layout with Multi-Page Support) */}
              {(() => {
                const modalBm = String(printBillData.billing_mode || printBillData.billingMode || "").toUpperCase();
                const isModalRequestBilling =
                  modalBm === "WARD REQUEST" ||
                  modalBm === "OT REQUEST" ||
                  modalBm.includes("WARD REQUEST") ||
                  modalBm.includes("OT REQUEST") ||
                  Boolean(printBillData.is_ward_request || printBillData.is_ot_request || printBillData.isWardRequest || printBillData.isOtRequest);
                const isEstimateModal = String(printBillData.billing_status || "").toLowerCase() === "estimate" || Boolean(printBillData.estimate_no);
                const rawPreviewMeds = filterActiveMedicines(printBillData.medicines);
                const activePreviewMeds = !isEstimateModal
                  ? rawPreviewMeds.filter((m) => {
                      if (m.deleted_is || m.is_deleted || m.is_active === false || m.is_out_of_stock) return false;
                      const dQty = (m.dispatched_qty !== undefined && m.dispatched_qty !== null && m.dispatched_qty !== "") ? Number(m.dispatched_qty) : null;
                      const bQty = (m.billed_qty !== undefined && m.billed_qty !== null && m.billed_qty !== "") ? Number(m.billed_qty) : null;
                      if (dQty !== null) return dQty > 0;
                      if (bQty !== null) return bQty > 0;
                      if (m.save_later || m.is_save_later) return false;
                      return Number(m.qty || m.quantity || 0) > 0;
                    })
                  : rawPreviewMeds;
                const previewPages = chunkMedicinesForPrint(activePreviewMeds);
                const totalPreviewPages = previewPages.length;

                return (
                  <div style={{ padding: "16px 20px", fontFamily: "Arial, Helvetica, sans-serif", fontSize: 11.5, color: "#111", background: "#f8fafc", lineHeight: 1.35 }}>
                    {previewPages.map((pageMeds, pageIdx) => {
                      const isLastPage = pageIdx === totalPreviewPages - 1;

                      return (
                        <div
                          key={pageIdx}
                          style={{
                            background: "#ffffff",
                            padding: "14px 18px",
                            marginBottom: isLastPage ? 0 : 20,
                            borderRadius: 6,
                            boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                            border: "1px solid #e2e8f0"
                          }}
                        >
                          {/* Top Header: Displayed on First Page ONLY */}
                          {pageIdx === 0 ? (
                            <>
                              <div style={{ display: "flex", alignItems: "center", gap: 14, paddingBottom: 3 }}>
                                <img
                                  src={SummaryHead}
                                  alt="Shanmuga Hospital Limited"
                                  style={{ maxHeight: 48, objectFit: "contain", display: "block" }}
                                  onError={(e) => { e.target.style.display = "none"; }}
                                />
                                <div style={{ flex: 1 }}>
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
                                {totalPreviewPages > 1 && (
                                  <div style={{ textAlign: "right" }}>
                                    <span style={{ display: "inline-block", fontSize: 10.5, fontWeight: 700, color: "#005b8e", background: "#e0f2fe", padding: "2px 8px", borderRadius: 4, border: "1px solid #bae6fd" }}>
                                      Page {pageIdx + 1} of {totalPreviewPages}
                                    </span>
                                  </div>
                                )}
                              </div>

                              {/* Divider Line */}
                              <div style={{ borderTop: "1px solid #111", margin: "3px 0" }} />

                              {/* DL NO, CIN on left | Duplicate & Bill Type in Center | GST NO, Invoice Type on Right */}
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 11, fontWeight: 600, lineHeight: 1.35, padding: "2px 0" }}>
                                <div>
                                  <div>
                                    {(() => {
                                      const rawOut = String(printBillData.outlet_code || printBillData.outletCode || printBillData.outlet || "").trim().toUpperCase();
                                      const bNo = String(printBillData.bill_no || printBillData.billNo || printBillData.bill_number || "").trim();
                                      const codePart = bNo.length >= 6 ? bNo.slice(4, 6) : "";
                                      const localOut = String(localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code") || "").trim().toUpperCase();
                                      const isOut2 = rawOut === "OLET002" || rawOut === "2" || rawOut.includes("OLET002") || rawOut.includes("OP PHARMACY") || codePart === "02" || (!rawOut && (localOut.includes("OLET002") || localOut === "2" || localOut.includes("OP PHARMACY")));
                                      return isOut2 ? "DL NO : TN/SLE/20/01109" : "DL NO : TN/SLE/20/01107";
                                    })()}
                                  </div>
                                  <div>CIN : L85110TZ2020PLC033974</div>
                                </div>
                                <div style={{ textAlign: "center" }}>
                                  {printBillData.isDuplicate && (
                                    <div style={{ fontSize: 11, fontStyle: "italic", color: "#333", fontWeight: 700 }}>*** Duplicate ***</div>
                                  )}
                                  <div style={{ fontWeight: 800, fontSize: 11, letterSpacing: 0.5 }}>
                                    {(() => {
                                      const pm = String(printBillData.payment_mode || printBillData.paymentMode || printBillData.payment_method || "").trim().toLowerCase();
                                      const isCredit = pm === "credit";
                                      return isCredit ? "CREDIT BILL" : "CASH BILL";
                                    })()}
                                  </div>
                                </div>
                                <div style={{ textAlign: "right" }}>
                                  <div style={{ fontWeight: 800, fontSize: 12.5, color: "#111" }}>
                                    {(() => {
                                      const rawOut = String(printBillData.outlet_code || printBillData.outletCode || printBillData.outlet || "").trim().toUpperCase();
                                      const bNo = String(printBillData.bill_no || printBillData.billNo || printBillData.bill_number || "").trim();
                                      const codePart = bNo.length >= 6 ? bNo.slice(4, 6) : "";
                                      const localOut = String(localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code") || "").trim().toUpperCase();
                                      const isOut2 = rawOut === "OLET002" || rawOut === "2" || rawOut.includes("OLET002") || rawOut.includes("OP PHARMACY") || codePart === "02" || (!rawOut && (localOut.includes("OLET002") || localOut === "2" || localOut.includes("OP PHARMACY")));
                                      return isOut2 ? "PHARMACY OP GST INVOICE" : "PHARMACY IP GST INVOICE";
                                    })()}
                                  </div>
                                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                                    <span>GST NO : 33ABDCS8326A1ZP</span>
                                  </div>
                                </div>
                              </div>

                              {/* Divider Line */}
                              <div style={{ borderTop: "1px solid #111", margin: "3px 0" }} />

                              {/* Patient & Bill Details */}
                              <div style={{ display: "flex", justifyContent: "space-between", gap: 20, fontSize: 11.5, padding: "2px 0 3px 0" }}>
                                <div style={{ flex: 1.15, display: "grid", gridTemplateColumns: "82px 10px 1fr", rowGap: 2, alignItems: "baseline" }}>
                                  <span style={{ color: "#222" }}>Patient</span><span>:</span><span style={{ fontWeight: 700 }}>{printBillData.patientName || "—"}</span>
                                  <span style={{ color: "#222" }}>UHID No</span><span>:</span><span>{printBillData.uhid || "—"}</span>
                                  {(printBillData.inpatientNumber || printBillData.inpatient_number || printBillData.ipNumber) && (
                                    <>
                                      <span style={{ color: "#222" }}>IP Number</span><span>:</span><span>{printBillData.inpatientNumber || printBillData.inpatient_number || printBillData.ipNumber}</span>
                                    </>
                                  )}
                                  <span style={{ color: "#222" }}>Doctor</span><span>:</span><span>{printBillData.doctorName || "—"}</span>
                                </div>
                                <div style={{ flex: 0.85, display: "grid", gridTemplateColumns: "72px 10px 1fr", rowGap: 2, alignItems: "baseline" }}>
                                  <span style={{ color: "#222" }}>Bill No</span><span>:</span><span style={{ fontWeight: 700 }}>{printBillData.billNo || "—"}</span>
                                  <span style={{ color: "#222" }}>Date</span><span>:</span><span>
                                    {formatBillDate(printBillData.billDate)} &nbsp;&nbsp; {formatBillTime(printBillData.billDate)}
                                  </span>
                                  {(printBillData.roomNo || printBillData.room || printBillData.room_no) && (
                                    <>
                                      <span style={{ color: "#222" }}>Room</span><span>:</span><span>{printBillData.roomNo || printBillData.room || printBillData.room_no}</span>
                                    </>
                                  )}
                                  {(() => {
                                    const ins = printBillData.insuranceName || printBillData.insurance_company || printBillData.insurance_name;
                                    if (!ins || ["general", "cash", "self"].includes(String(ins).trim().toLowerCase())) return null;
                                    return (
                                      <>
                                        <span style={{ color: "#222" }}>Insurance</span><span>:</span><span>{ins}</span>
                                      </>
                                    );
                                  })()}
                                </div>
                              </div>
                            </>
                          ) : (
                            /* Subsequent Page Continuation Header */
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "2px 0 4px 0", borderBottom: "1px solid #111", marginBottom: 4, fontSize: 11 }}>
                              <span>
                                <strong>Patient:</strong> {printBillData.patientName || "—"} &nbsp;|&nbsp; <strong>Bill No:</strong> {printBillData.billNo || "—"}
                              </span>
                              <span style={{ fontSize: 10.5, fontWeight: 700, color: "#005b8e", background: "#e0f2fe", padding: "2px 8px", borderRadius: 4, border: "1px solid #bae6fd" }}>
                                Page {pageIdx + 1} of {totalPreviewPages} (Continued)
                              </span>
                            </div>
                          )}

                          {/* Medicines Table */}
                          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, margin: "2px 0" }}>
                            <thead>
                              <tr style={{ borderTop: "1px solid #111" }}>
                                <th rowSpan={2} style={{ textAlign: "left", padding: "3px 4px", color: "#111", fontWeight: 700, fontSize: 10.5, width: 170 }}>Particulars</th>
                                <th rowSpan={2} style={{ width: 65, textAlign: "center", padding: 3, color: "#111", fontWeight: 700, fontSize: 10.5 }}>HSN Code</th>
                                <th rowSpan={2} style={{ width: 70, textAlign: "center", padding: 3, color: "#111", fontWeight: 700, fontSize: 10.5 }}>Batch</th>
                                <th rowSpan={2} style={{ width: 55, textAlign: "center", padding: 3, color: "#111", fontWeight: 700, fontSize: 10.5 }}>Expiry</th>
                                <th rowSpan={2} style={{ width: 35, textAlign: "center", padding: 3, color: "#111", fontWeight: 700, fontSize: 10.5 }}>Qty</th>
                                <th rowSpan={2} style={{ width: 55, textAlign: "right", padding: "3px 4px", color: "#111", fontWeight: 700, fontSize: 10.5 }}>MRP</th>
                                <th colSpan={2} style={{ textAlign: "center", padding: "2px 3px", borderBottom: "1px solid #888", color: "#111", fontWeight: 700, fontSize: 10.5 }}>CGST</th>
                                <th colSpan={2} style={{ textAlign: "center", padding: "2px 3px", borderBottom: "1px solid #888", color: "#111", fontWeight: 700, fontSize: 10.5 }}>SGST</th>
                                <th rowSpan={2} style={{ width: 55, textAlign: "right", padding: "3px 4px", color: "#111", fontWeight: 700, fontSize: 10.5 }}>Disc Amt</th>
                                <th rowSpan={2} style={{ width: 68, textAlign: "right", padding: "3px 4px", color: "#111", fontWeight: 700, fontSize: 10.5 }}>Amount</th>
                              </tr>
                              <tr style={{ borderBottom: "1px solid #111" }}>
                                <th style={{ width: 28, textAlign: "center", padding: "2px 3px", color: "#111", fontWeight: 700, fontSize: 10.5 }}>%</th>
                                <th style={{ width: 42, textAlign: "right", padding: "2px 3px", color: "#111", fontWeight: 700, fontSize: 10.5 }}>Amt</th>
                                <th style={{ width: 28, textAlign: "center", padding: "2px 3px", color: "#111", fontWeight: 700, fontSize: 10.5 }}>%</th>
                                <th style={{ width: 42, textAlign: "right", padding: "2px 3px", color: "#111", fontWeight: 700, fontSize: 10.5 }}>Amt</th>
                              </tr>
                            </thead>
                            <tbody style={{ borderBottom: isLastPage ? "1px solid #111" : "none" }}>
                              {pageMeds.map((m, i) => {
                                const dQty = (m.dispatched_qty !== undefined && m.dispatched_qty !== null && m.dispatched_qty !== "" && !isNaN(Number(m.dispatched_qty))) ? Number(m.dispatched_qty) : null;
                                const bQty = (m.billed_qty !== undefined && m.billed_qty !== null && m.billed_qty !== "" && !isNaN(Number(m.billed_qty))) ? Number(m.billed_qty) : null;
                                const effQty = dQty !== null && dQty > 0 ? dQty : (bQty !== null && bQty > 0 ? bQty : null);
                                const pricing = calculateMedicinePricing(m, effQty);
                                const rate = Number(m.mrp !== undefined && Number(m.mrp) > 0 ? m.mrp : pricing.mrp);
                                const qty = Number(m.qty !== undefined ? m.qty : (m.quantity ?? pricing.qty));
                                const displayQty = effQty !== null ? effQty : qty;
                                const cgstRate = Number(m.CGST_Percentage !== undefined ? m.CGST_Percentage : pricing.cgstRate);
                                const sgstRate = Number(m.SGST_Percentage !== undefined ? m.SGST_Percentage : pricing.sgstRate);
                                const rawC = Number(m.CGST_Amt !== undefined ? m.CGST_Amt : (m.cgst_amount ?? pricing.cgstAmt));
                                const rawS = Number(m.SGST_Amt !== undefined ? m.SGST_Amt : (m.sgst_amount ?? pricing.sgstAmt));
                                const cgstAmt = (displayQty > 1 && rawC > 0 && Math.abs(rawC * displayQty - pricing.cgstAmt) < Math.abs(rawC - pricing.cgstAmt) - 0.05)
                                  ? (rawC * displayQty)
                                  : rawC;
                                const sgstAmt = (displayQty > 1 && rawS > 0 && Math.abs(rawS * displayQty - pricing.sgstAmt) < Math.abs(rawS - pricing.sgstAmt) - 0.05)
                                  ? (rawS * displayQty)
                                  : rawS;
                                const lineTotal = Number(m.total !== undefined && Number(m.total) > 0 ? m.total : pricing.lineTotal);
                                const itemDiscAmt = Number(m.discount_amount !== undefined ? m.discount_amount : (pricing.totalDiscountOnMrp > 0 ? pricing.totalDiscountOnMrp : 0));
                                return (
                                  <tr key={i}>
                                    <td style={{ padding: "2px 4px", fontWeight: 500, maxWidth: 170, wordBreak: "break-word", lineHeight: 1.2 }}>{m.name || m.item_name || m.medicine_name || "—"}</td>
                                    <td style={{ padding: "2px 3px", textAlign: "center", whiteSpace: "nowrap" }}>{m.hsn_code || m.hsn || "—"}</td>
                                    <td style={{ padding: "2px 3px", textAlign: "center", whiteSpace: "nowrap" }}>{m.batch_number || m.batch || "—"}</td>
                                    <td style={{ padding: "2px 3px", textAlign: "center", whiteSpace: "nowrap" }}>{formatExpiryDate(m.expiry_date || m.expiry)}</td>
                                    <td style={{ padding: "2px 3px", textAlign: "center", fontWeight: 700 }}>{displayQty}</td>
                                    <td style={{ padding: "2px 4px", textAlign: "right", whiteSpace: "nowrap" }}>{rate.toFixed(2)}</td>
                                    <td style={{ padding: "2px 3px", textAlign: "center" }}>{cgstRate}</td>
                                    <td style={{ padding: "2px 3px", textAlign: "right", whiteSpace: "nowrap" }}>{cgstAmt.toFixed(2)}</td>
                                    <td style={{ padding: "2px 3px", textAlign: "center" }}>{sgstRate}</td>
                                    <td style={{ padding: "2px 3px", textAlign: "right", whiteSpace: "nowrap" }}>{sgstAmt.toFixed(2)}</td>
                                    <td style={{ padding: "2px 4px", textAlign: "right", whiteSpace: "nowrap", fontWeight: 600 }}>{itemDiscAmt.toFixed(2)}</td>
                                    <td style={{ padding: "2px 4px", textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>{lineTotal.toFixed(2)}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>

                          {/* Continuation indicator OR Totals & Footer */}
                          {!isLastPage ? (
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 2px", marginTop: 4, fontSize: 11, fontStyle: "italic", color: "#444" }}>
                              <span>Continued on Page {pageIdx + 2}...</span>
                              <span style={{ fontWeight: 700, fontStyle: "normal", color: "#005b8e" }}>Page {pageIdx + 1} of {totalPreviewPages}</span>
                            </div>
                          ) : (
                            <>
                              {/* Totals & Payment */}
                              {(() => {
                                const dbGross = Number(printBillData.totalAmount || 0);
                                const computedGross = (activePreviewMeds || []).reduce((sum, m) => {
                                  const qty = Number(m.quantity || m.qty || 0);
                                  const price = Number(m.mrp || m.price || 0);
                                  return sum + (qty * price);
                                }, 0);
                                const previewGross = dbGross > 0 ? dbGross : (computedGross > 0 ? computedGross : 0);

                                const previewItemDisc = (activePreviewMeds || []).reduce((sum, m) => {
                                  const pricing = calculateMedicinePricing(m);
                                  return sum + pricing.totalDiscountOnMrp;
                                }, 0);

                                const itemDiscSum = Number(printBillData.totalItemDiscount) || previewItemDisc;
                                const baseForOverall = Math.max(0, previewGross - itemDiscSum);
                                const previewOverallDisc = printBillData.overallDiscountType === "amount"
                                  ? parseFloat(printBillData.overallDiscountValue || 0)
                                  : baseForOverall * (parseFloat(printBillData.overallDiscountValue || 0) / 100);

                                const previewTotalDisc = Math.max(
                                  0,
                                  itemDiscSum + previewOverallDisc,
                                  Number(printBillData.totalDiscount || 0),
                                  Number(printBillData.discount_amount || 0),
                                  Number(printBillData.discount || 0)
                                );

                                const previewItemDiscPct = (activePreviewMeds || []).reduce((sum, m) => {
                                  const dVal = parseFloat(m.discount_value ?? m.discount ?? (m.discount_percent !== "%" ? m.discount_percent : 0) ?? 0);
                                  return sum + (isNaN(dVal) ? 0 : dVal);
                                }, 0);
                                const previewOverallDiscPct = (printBillData.overallDiscountType === "percent")
                                  ? (parseFloat(printBillData.overallDiscountValue || 0) || 0)
                                  : 0;
                                const previewTotalDiscPct = previewItemDiscPct + previewOverallDiscPct;
                                const previewPctLabel = previewTotalDiscPct > 0
                                  ? ` (${previewTotalDiscPct % 1 === 0 ? previewTotalDiscPct.toFixed(0) : previewTotalDiscPct.toFixed(2).replace(/\.?0+$/, "")}%)`
                                  : "";

                                const previewCgst = (activePreviewMeds || []).reduce((sum, m) => {
                                  const pricing = calculateMedicinePricing(m);
                                  const v = Number(m.CGST_Amt !== undefined ? m.CGST_Amt : (m.cgst_amount ?? pricing.cgstAmt));
                                  return sum + (isNaN(v) ? 0 : v);
                                }, 0);

                                const previewSgst = (activePreviewMeds || []).reduce((sum, m) => {
                                  const pricing = calculateMedicinePricing(m);
                                  const v = Number(m.SGST_Amt !== undefined ? m.SGST_Amt : (m.sgst_amount ?? pricing.sgstAmt));
                                  return sum + (isNaN(v) ? 0 : v);
                                }, 0);

                                const previewTax = previewCgst + previewSgst;

                                const expectedNet = Math.max(0, previewGross - previewTotalDisc);
                                const rawNet = Number(printBillData.netAmount || 0);
                                const netPayable = rawNet > 0 ? rawNet : Math.round(expectedNet);

                                return (
                                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginTop: 4 }}>
                                    <div style={{ fontSize: 11, color: "#111", lineHeight: 1.35, maxWidth: 360, paddingTop: 2 }}>
                                      <span style={{ fontWeight: 700 }}>Rupees in Words:</span>
                                      <div style={{ fontStyle: "italic", fontWeight: 600, color: "#1e293b", textTransform: "capitalize", marginTop: 1 }}>
                                        {numberToWords(netPayable)}
                                      </div>
                                    </div>

                                    <table style={{ borderCollapse: "collapse", marginLeft: "auto", fontSize: 11.5 }}>
                                      <tbody>
                                        <tr>
                                          <td style={{ padding: "1.5px 12px 1.5px 0", textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>Total CGST Amt :</td>
                                          <td style={{ padding: "1.5px 0", textAlign: "right", fontWeight: 700, minWidth: 72 }}>
                                            {previewCgst.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                          </td>
                                        </tr>
                                        <tr>
                                          <td style={{ padding: "1.5px 12px 1.5px 0", textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>Total SGST Amt :</td>
                                          <td style={{ padding: "1.5px 0", textAlign: "right", fontWeight: 700, minWidth: 72 }}>
                                            {previewSgst.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                          </td>
                                        </tr>
                                        <tr>
                                          <td style={{ padding: "1.5px 12px 1.5px 0", textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>Total :</td>
                                          <td style={{ padding: "1.5px 0", textAlign: "right", fontWeight: 700, minWidth: 72 }}>
                                            {previewGross.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                          </td>
                                        </tr>
                                        {itemDiscSum > 0 && previewOverallDisc > 0 ? (
                                          <>
                                            <tr>
                                              <td style={{ padding: "1.5px 12px 1.5px 0", textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>
                                                Item Disc Amt{previewItemDiscPct > 0 ? ` (${previewItemDiscPct % 1 === 0 ? previewItemDiscPct.toFixed(0) : previewItemDiscPct.toFixed(2).replace(/\.?0+$/, "")}%):` : " :"}
                                              </td>
                                              <td style={{ padding: "1.5px 0", textAlign: "right", fontWeight: 700, minWidth: 72 }}>
                                                {itemDiscSum.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                              </td>
                                            </tr>
                                            <tr>
                                              <td style={{ padding: "1.5px 12px 1.5px 0", textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>
                                                Overall Disc Amt{previewOverallDiscPct > 0 ? ` (${previewOverallDiscPct % 1 === 0 ? previewOverallDiscPct.toFixed(0) : previewOverallDiscPct.toFixed(2).replace(/\.?0+$/, "")}%):` : " :"}
                                              </td>
                                              <td style={{ padding: "1.5px 0", textAlign: "right", fontWeight: 700, minWidth: 72 }}>
                                                {previewOverallDisc.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                              </td>
                                            </tr>
                                            <tr>
                                              <td style={{ padding: "1.5px 12px 1.5px 0", textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>Total Discount{previewPctLabel}:</td>
                                              <td style={{ padding: "1.5px 0", textAlign: "right", fontWeight: 700, minWidth: 72 }}>
                                                {previewTotalDisc.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                              </td>
                                            </tr>
                                          </>
                                        ) : (
                                          <tr>
                                            <td style={{ padding: "1.5px 12px 1.5px 0", textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>
                                              {previewTotalDisc > 0 ? `Discount Amt${previewPctLabel}:` : "Discount :"}
                                            </td>
                                            <td style={{ padding: "1.5px 0", textAlign: "right", fontWeight: 700, minWidth: 72 }}>
                                              {previewTotalDisc.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </td>
                                          </tr>
                                        )}
                                        <tr>
                                          <td style={{ padding: "2.5px 12px 2.5px 0", textAlign: "right", fontWeight: 800, fontSize: 12.5, whiteSpace: "nowrap" }}>Net Amount (Payable) :</td>
                                          <td style={{ padding: "2.5px 0", textAlign: "right", fontWeight: 800, fontSize: 12.5, minWidth: 72 }}>
                                            {netPayable.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                          </td>
                                        </tr>
                                      </tbody>
                                    </table>
                                  </div>
                                );
                              })()}

                              {/* Divider Line Above Footer */}
                              <div style={{ borderTop: "1px solid #111", margin: "4px 0 3px 0" }} />

                              {/* Footer: E & OE on left, Prepared by, Goods once sold in center, Sign on right */}
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", fontSize: 11, padding: "2px 0" }}>
                                <div style={{ fontWeight: 700, width: 75 }}>E &amp; OE</div>
                                <div style={{ textAlign: "left", width: 180 }}>Prepared by : {printBillData.employeeName || printBillData.cashierId || "—"}</div>
                                <div style={{ textAlign: "center", flex: 1, fontStyle: "italic", color: "#222" }}>"Goods once sold will not taken back"</div>
                                <div style={{ textAlign: "right", width: 140 }}>(Sign-pharmacist)</div>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </ModalBody>
            {/* Modal Footer Actions */}
            <ModalFooterBar style={{ justifyContent: "flex-end", gap: 10 }}>
              <Button secondary onClick={() => { setShowPrintModal(false); focusMedicineSearch(); }}>
                <FaTimes /> Close
              </Button>
              <Button
                onClick={() => {
                  const html = buildPrintBillHtml(printBillData);
                  executeBillPrint(html);
                }}
                style={{ background: "linear-gradient(135deg, #0f766e, #0d9488)", color: "#fff", border: "none" }}
              >
                <FaPrint /> Print Bill
              </Button>
            </ModalFooterBar>
          </ModalContainer>
        </ModalOverlay>
      )}

      {wardDeleteModal && (
        <ModalOverlay onClick={() => !wardDeleteSubmitting && setWardDeleteModal(null)}>
          <ModalContainer style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <ModalHeader style={{ background: "linear-gradient(135deg, #b91c1c, #dc2626)", color: "#fff" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700 }}>
                <FaTrashAlt /> Delete Medicine Chart Item
              </span>
              <button
                type="button"
                onClick={() => !wardDeleteSubmitting && setWardDeleteModal(null)}
                style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: "1.1rem" }}
              >
                <FaTimes />
              </button>
            </ModalHeader>
            <div style={{ padding: "16px 20px" }}>
              <div style={{ fontSize: "0.88rem", color: "#334155", marginBottom: 10 }}>
                Item: <strong>{wardDeleteModal.medicine.item_name || wardDeleteModal.medicine.name}</strong> (Qty:{" "}
                <strong>{wardDeleteModal.medicine.pending_qty ?? wardDeleteModal.medicine.quantity ?? wardDeleteModal.medicine.qty}</strong>)
              </div>
              <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                Reason for Delete <span style={{ color: "#dc2626" }}>*</span>
              </label>
              <textarea
                rows={3}
                value={wardDeleteReason}
                onChange={(e) => setWardDeleteReason(e.target.value)}
                placeholder="Enter reason (e.g. Doctor stopped remaining)..."
                style={{
                  width: "100%",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  padding: "8px 10px",
                  fontSize: "0.86rem",
                  outline: "none",
                  resize: "vertical",
                }}
              />
            </div>
            <ModalFooterBar style={{ justifyContent: "flex-end", gap: 10 }}>
              <Button secondary disabled={wardDeleteSubmitting} onClick={() => setWardDeleteModal(null)}>
                <FaTimes /> Cancel
              </Button>
              <Button
                disabled={wardDeleteSubmitting}
                onClick={handleConfirmWardItemDelete}
                style={{ background: "#dc2626", color: "#fff", border: "none" }}
              >
                {wardDeleteSubmitting ? "Deleting..." : "Confirm Delete"}
              </Button>
            </ModalFooterBar>
          </ModalContainer>
        </ModalOverlay>
      )}

    </PageWrapper>
  );
};

export default Pharmacy;