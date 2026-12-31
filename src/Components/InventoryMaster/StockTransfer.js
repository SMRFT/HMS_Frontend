import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { toast } from "react-toastify";
import apiRequest from "../../Auth/apiRequest";
import { InvTopToolbar, InvPagination, getTodayDateString, useInvDropMenu, InvDropBtn, InvDropMenu, InvMenuItem, InvCodePill, InvStatusBadge, InvEditBtn, InvDeleteBtn, InvNativeSelect } from "./InventoryUIHelper";
import SearchSelect from "../Common/SearchSelect";
import {
  Container,
  PageWrapper,
  FormRow,
  InputWrapper,
  Label,
  Input,
  Button,
  ButtonContainer,
  TableWrapper,
  Table,
  Th,
  Td,
  Tr,
} from "../GlobalStyles";
import styled, { keyframes } from "styled-components";

// ─── Animations ───────────────────────────────────────────────────────────────
const slideDown = keyframes`
  from { opacity: 0; transform: translateY(-12px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: scale(0.97); }
  to   { opacity: 1; transform: scale(1); }
`;

// ─── Styled Components ────────────────────────────────────────────────────────
const PageHeader = styled.div`
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
  color: white;
  padding: 20px 28px;
  border-radius: 10px 10px 0 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 12px rgba(13,148,136,0.18);
`;
const PageTitle = styled.h1`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: -0.01em;
`;
const PageSubtitle = styled.p`
  margin: 4px 0 0;
  font-size: 0.8rem;
  opacity: 0.82;
`;
const NewTransferBtn = styled.button`
  background: #f97316;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 7px;
  font-size: 0.87rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.18s, transform 0.12s;
  box-shadow: 0 2px 8px rgba(249,115,22,0.25);
  &:hover { background: #ea6c0a; transform: translateY(-1px); }
  &:active { transform: translateY(0); }
`;
const SectionTitle = styled.h4`
  color: #0d9488;
  margin: 0 0 16px;
  font-size: 0.95rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
`;
const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.73rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  background: ${({ $status }) =>
    $status === "Approved" || $status === "Verified" ? "#dcfce7"
    : $status === "Rejected" ? "#fee2e2"
    : "#fef9c3"};
  color: ${({ $status }) =>
    $status === "Approved" || $status === "Verified" ? "#166534"
    : $status === "Rejected" ? "#991b1b"
    : "#854d0e"};
  border: 1px solid ${({ $status }) =>
    $status === "Approved" || $status === "Verified" ? "#86efac"
    : $status === "Rejected" ? "#fca5a5"
    : "#fde047"};
  &::before {
    content: '';
    width: 6px; height: 6px;
    border-radius: 50%;
    background: ${({ $status }) =>
      $status === "Approved" || $status === "Verified" ? "#16a34a"
      : $status === "Rejected" ? "#dc2626"
      : "#ca8a04"};
  }
`;
const FilterRow = styled.div`
  display: flex;
  gap: 14px;
  align-items: flex-end;
  flex-wrap: wrap;
  padding: 16px 24px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
`;
const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 150px;
`;
const FilterLabel = styled.label`
  font-size: 0.73rem;
  font-weight: 700;
  color: #374151;
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;
const FilterSelect = SearchSelect;
const FilterInput = styled.input`
  padding: 8px 10px;
  border: 1.5px solid #d1d5db;
  border-radius: 7px;
  font-size: 0.85rem;
  color: #374151;
  outline: none;
  background: white;
  transition: border-color 0.15s;
  &:focus { border-color: #0d9488; box-shadow: 0 0 0 3px rgba(13,148,136,0.1); }
`;
const SearchBtn = styled.button`
  background: #0d9488;
  color: white;
  border: none;
  padding: 9px 20px;
  border-radius: 7px;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  height: 36px;
  align-self: flex-end;
  transition: background 0.15s, transform 0.1s;
  &:hover { background: #0f766e; }
`;
const TTBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  border-bottom: 1px solid #e5e7eb;
  flex-wrap: wrap;
  gap: 12px;
  background: #fff;
`;

const TableSelect = styled.select`
  height: 32px;
  width: 72px;
  padding: 0 8px;
  font-size: 0.8rem;
  font-weight: 600;
  border: 1.5px solid #d1d5db;
  border-radius: 6px;
  background: #fff;
  color: #1f2937;
  cursor: pointer;
  outline: none;
  &:focus {
    border-color: #0d9488;
  }
`;

const Pager = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 24px;
  border-top: 1px solid #e5e7eb;
  font-size: 0.82rem;
  color: #6b7280;
  flex-wrap: wrap;
  gap: 8px;
  background: #fff;
`;

const PB = styled.button`
  height: 32px;
  padding: 0 14px;
  font-size: 0.8rem;
  font-weight: 600;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: ${(p) => (p.active ? "#0d9488" : "#fff")};
  color: ${(p) => (p.active ? "#fff" : "#374151")};
  cursor: pointer;
  transition: all 0.15s;
  &:disabled {
    opacity: 0.45;
    cursor: default;
  }
  &:hover:not(:disabled) {
    background: ${(p) => (p.active ? "#0f766e" : "#f3f4f6")};
  }
`;

// ─── List Direction & Type Tabs ──────────────────────────────────────────────
const ListTabContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 26px 0;
  border-bottom: 2px solid #e5e7eb;
  background: #f8fafc;
  flex-wrap: wrap;
`;

const ListTabBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border: none;
  border-bottom: 3px solid ${p => p.$active ? "#0d9488" : "transparent"};
  background: ${p => p.$active ? "#ffffff" : "transparent"};
  color: ${p => p.$active ? "#0f766e" : "#64748b"};
  font-size: 0.85rem;
  font-weight: ${p => p.$active ? "700" : "600"};
  cursor: pointer;
  border-radius: 6px 6px 0 0;
  margin-bottom: -2px;
  transition: all 0.15s ease;
  &:hover {
    color: #0f766e;
    background: #ffffff;
  }
`;

const ListTabBadge = styled.span`
  background: ${p => p.$active ? "#0d9488" : "#e2e8f0"};
  color: ${p => p.$active ? "#ffffff" : "#475569"};
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  line-height: 1.2;
`;

const DirectionBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
  background: ${p => p.$isIncoming ? "#e0f2fe" : "#fef3c7"};
  color: ${p => p.$isIncoming ? "#0369a1" : "#b45309"};
  border: 1px solid ${p => p.$isIncoming ? "#bae6fd" : "#fde68a"};
`;

const FormPanel = styled.div`
  animation: ${slideDown} 0.3s ease forwards;
  border-bottom: 2px solid #d1fae5;
  background: #f8fffe;
`;
const FormPanelBody = styled.div`
  padding: 22px 26px;
`;
const MedicineBox = styled.div`
  background: #f0fdfa;
  border: 1.5px solid #a7f3d0;
  border-radius: 10px;
  padding: 18px;
  margin-bottom: 20px;
`;
const RelativeWrapper = styled.div`
  position: relative;
`;
const SearchDropdown = styled.div`
  position: absolute;
  z-index: 999;
  background: white;
  border: 1.5px solid #d1d5db;
  border-radius: 8px;
  max-height: 210px;
  overflow-y: auto;
  width: 100%;
  box-shadow: 0 8px 20px rgba(0,0,0,0.12);
  top: calc(100% + 3px);
  left: 0;
`;
const DropdownItem = styled.div`
  padding: 9px 14px;
  font-size: 0.85rem;
  cursor: pointer;
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
  &:last-child { border-bottom: none; }
  &:hover { background: #f0fdfa; color: #0d9488; }
`;
const AddedItemsTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.82rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
`;
const ATh = styled.th`
  background: #f0fdfa;
  color: #0f766e;
  padding: 10px 12px;
  text-align: left;
  font-weight: 700;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 2px solid #a7f3d0;
`;
const ATd = styled.td`
  padding: 9px 12px;
  border-bottom: 1px solid #f3f4f6;
  color: #374151;
  vertical-align: middle;
`;
const RemoveBtn = styled.button`
  background: #fee2e2;
  color: #dc2626;
  border: none;
  padding: 4px 11px;
  border-radius: 5px;
  font-size: 0.74rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
  &:hover { background: #fca5a5; }
`;
const BatchSelect = SearchSelect;
const ReadonlyInput = styled(Input)`
  background: #f3f4f6 !important;
  cursor: not-allowed;
  color: #6b7280;
`;
const StockInfoNote = styled.div`
  font-size: 0.73rem;
  color: #6b7280;
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
`;
const StockWarn = styled(StockInfoNote)`
  color: #d97706;
`;

// ─── Remarks Textarea ─────────────────────────────────────────────────────────
const Textarea = styled.textarea`
  width: 100%;
  padding: 9px 11px;
  border: 1.5px solid #d1d5db;
  border-radius: 7px;
  font-size: 0.875rem;
  color: #374151;
  outline: none;
  resize: vertical;
  min-height: 72px;
  font-family: inherit;
  background: white;
  transition: border-color 0.15s, box-shadow 0.15s;
  box-sizing: border-box;
  &:focus { border-color: #0d9488; box-shadow: 0 0 0 3px rgba(13,148,136,0.1); }
  &::placeholder { color: #9ca3af; }
  &.error { border-color: #dc2626; box-shadow: 0 0 0 3px rgba(220,38,38,0.1); }
`;
const RequiredNote = styled.div`
  font-size: 0.72rem;
  color: #dc2626;
  margin-top: 4px;
`;

// ─── Info Chip (approved_by / rejected_by) ────────────────────────────────────
const InfoChip = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.72rem;
  color: ${({ $color }) => $color || "#6b7280"};
  background: ${({ $bg }) => $bg || "#f3f4f6"};
  border: 1px solid ${({ $border }) => $border || "#e5e7eb"};
  border-radius: 5px;
  padding: 2px 8px;
  white-space: nowrap;
`;

// ─── Kebab Menu ───────────────────────────────────────────────────────────────
const KebabWrapper = styled.div`
  position: relative;
  display: inline-block;
`;
const KebabBtn = styled.button`
  background: white;
  border: 1.5px solid #e5e7eb;
  border-radius: 6px;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1.2rem;
  color: #6b7280;
  transition: background 0.15s, border-color 0.15s;
  &:hover { background: #f3f4f6; border-color: #9ca3af; color: #111827; }
`;
const KebabMenu = styled.div`
  position: absolute;
  right: 0;
  top: calc(100% + 4px);
  background: white;
  border: 1.5px solid #e5e7eb;
  border-radius: 9px;
  box-shadow: 0 10px 28px rgba(0,0,0,0.13);
  min-width: 175px;
  z-index: 1000;
  overflow: hidden;
  animation: ${fadeIn} 0.15s ease forwards;
`;
const KebabItem = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 15px;
  background: none;
  border: none;
  text-align: left;
  font-size: 0.83rem;
  font-weight: 600;
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  color: ${({ $danger, $disabled }) =>
    $disabled ? "#9ca3af" : $danger ? "#dc2626" : "#374151"};
  opacity: ${({ $disabled }) => ($disabled ? 0.55 : 1)};
  transition: background 0.12s;
  &:hover {
    background: ${({ $danger, $disabled }) =>
      $disabled ? "none" : $danger ? "#fff1f2" : "#f0fdfa"};
    color: ${({ $danger, $disabled }) =>
      $disabled ? undefined : $danger ? "#b91c1c" : "#0d9488"};
  }
`;
const KebabDivider = styled.div`
  height: 1px;
  background: #f3f4f6;
  margin: 2px 0;
`;

// ─── Print Modal ──────────────────────────────────────────────────────────────
const PrintModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.55);
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
`;
const PrintModalBox = styled.div`
  background: white;
  border-radius: 12px;
  width: 780px;
  max-width: 100%;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 24px 64px rgba(0,0,0,0.22);
  overflow: hidden;
  animation: ${fadeIn} 0.2s ease forwards;
`;
const PrintModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 22px;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
  flex-shrink: 0;
`;
const PrintModalTitle = styled.div`
  font-size: 0.95rem;
  font-weight: 700;
  color: #111827;
`;
const PrintModalActions = styled.div`
  display: flex;
  gap: 8px;
`;
const PrintModalCloseBtn = styled.button`
  background: #fee2e2;
  color: #dc2626;
  border: none;
  padding: 7px 15px;
  border-radius: 7px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  &:hover { background: #fca5a5; }
`;
const PrintModalPrintBtn = styled.button`
  background: #0d9488;
  color: white;
  border: none;
  padding: 7px 17px;
  border-radius: 7px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  &:hover { background: #0f766e; }
  &:disabled { opacity: 0.6; cursor: not-allowed; }
`;
const PrintModalBody = styled.div`
  overflow-y: auto;
  flex: 1;
  padding: 24px 28px;
  background: #f0f0f0;
`;
const SlipPaper = styled.div`
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.14);
  padding: 28px 32px;
  font-family: "Courier New", Courier, monospace;
  font-size: 12px;
  color: #111;
  line-height: 1.55;
  max-width: 680px;
  margin: 0 auto;
  min-height: 400px;
`;

// ─── Confirmation Modal ───────────────────────────────────────────────────────
const ModalOverlay = styled.div`
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.45);
  z-index: 1050;
  display: flex; align-items: center; justify-content: center;
`;
const ModalBox = styled.div`
  background: white;
  border-radius: 12px;
  padding: 30px 34px;
  max-width: 460px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0,0,0,0.2);
  animation: ${fadeIn} 0.18s ease forwards;
`;
const ModalTitle = styled.h3`
  margin: 0 0 10px;
  font-size: 1.05rem;
  font-weight: 700;
  color: #111827;
`;
const ModalText = styled.p`
  margin: 0 0 16px;
  font-size: 0.875rem;
  color: #6b7280;
  line-height: 1.6;
`;
const ModalBtns = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 20px;
`;
const ModalLabel = styled.label`
  display: block;
  font-size: 0.78rem;
  font-weight: 700;
  color: #374151;
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;
const ModalTextarea = styled.textarea`
  width: 100%;
  padding: 9px 11px;
  border: 1.5px solid #d1d5db;
  border-radius: 7px;
  font-size: 0.875rem;
  color: #374151;
  outline: none;
  resize: vertical;
  min-height: 80px;
  font-family: inherit;
  background: white;
  box-sizing: border-box;
  transition: border-color 0.15s, box-shadow 0.15s;
  &:focus { border-color: #dc2626; box-shadow: 0 0 0 3px rgba(220,38,38,0.1); }
  &::placeholder { color: #9ca3af; }
  &.error { border-color: #dc2626; }
`;

// ─── Reject Modal (with reason) ───────────────────────────────────────────────
const RejectModal = ({ transfer, onConfirm, onClose }) => {
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);

  const handleConfirm = () => {
    setTouched(true);
    if (!reason.trim()) return;
    onConfirm(reason.trim());
  };

  return (
    <ModalOverlay onClick={onClose}>
      <ModalBox onClick={(e) => e.stopPropagation()}>
        <ModalTitle>✕ Cancel Stock Transfer</ModalTitle>
        <ModalText>
          Cancel transfer <strong>{transfer.transfer_ref_number}</strong>?
          This will mark it as Rejected and cannot be undone.
        </ModalText>
        <div>
          <ModalLabel>
            Rejection Reason <span style={{ color: "#dc2626" }}>*</span>
          </ModalLabel>
          <ModalTextarea
            className={touched && !reason.trim() ? "error" : ""}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter reason for cancelling this transfer…"
          />
          {touched && !reason.trim() && (
            <div style={{ color: "#dc2626", fontSize: "0.75rem", marginTop: 4 }}>
              Rejection reason is required.
            </div>
          )}
        </div>
        <ModalBtns>
          <button onClick={onClose} style={{
            padding: "9px 20px", borderRadius: 7, border: "1.5px solid #d1d5db",
            background: "white", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600,
          }}>Cancel</button>
          <button onClick={handleConfirm} style={{
            padding: "9px 20px", borderRadius: 7, border: "none",
            background: "#dc2626", color: "white",
            cursor: "pointer", fontSize: "0.85rem", fontWeight: 700,
          }}>Yes, Cancel Transfer</button>
        </ModalBtns>
      </ModalBox>
    </ModalOverlay>
  );
};

const ConfirmModal = ({ title, message, confirmLabel, confirmColor, onConfirm, onClose }) => (
  <ModalOverlay onClick={onClose}>
    <ModalBox onClick={(e) => e.stopPropagation()}>
      <ModalTitle>{title}</ModalTitle>
      <ModalText>{message}</ModalText>
      <ModalBtns>
        <button onClick={onClose} style={{
          padding: "9px 20px", borderRadius: 7, border: "1.5px solid #d1d5db",
          background: "white", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600,
        }}>Cancel</button>
        <button onClick={onConfirm} style={{
          padding: "9px 20px", borderRadius: 7, border: "none",
          background: confirmColor || "#0d9488", color: "white",
          cursor: "pointer", fontSize: "0.85rem", fontWeight: 700,
        }}>{confirmLabel || "Confirm"}</button>
      </ModalBtns>
    </ModalBox>
  </ModalOverlay>
);

// ─── Constants ────────────────────────────────────────────────────────────────
const DRUG_PURCHASE_LABEL = "Drug Purchase";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const isDrugPurchaseOutlet = (outlet) => {
  const name = (outlet?.outlet_name || "").trim().toLowerCase();
  const code = (outlet?.outlet_code || "").trim();
  return name === "drug purchase" || code === "OLET006";
};

const normalizeTransferItems = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean);
  if (typeof raw === "object") return [raw];
  if (typeof raw === "string") {
    try {
      const p = JSON.parse(raw);
      if (Array.isArray(p)) return p.filter(Boolean);
      if (typeof p === "object") return [p];
    } catch { /* continue */ }
    try {
      const matches = [...raw.matchAll(/OrderedDict\(\[(.*?)\]\)/gs)];
      if (matches.length) {
        return matches.map((match) => {
          const content = match[1];
          const pairs = [...content.matchAll(/\('([^']+)',\s*('?[^,)']+'?|[\d.]+)\)/g)];
          const obj = {};
          pairs.forEach(([, key, val]) => {
            let v = val.trim();
            if (v.startsWith("'") && v.endsWith("'")) v = v.slice(1, -1);
            if (!isNaN(v) && v !== "") v = Number(v);
            obj[key] = v;
          });
          return obj;
        }).filter((item) => Object.keys(item).length > 0);
      }
    } catch { /* ignore */ }
  }
  return [];
};

// ─────────────────────────────────────────────────────────────────────────────
// AUTH CONTEXT
// ─────────────────────────────────────────────────────────────────────────────
function getAuthContext() {
  const raw =
    localStorage.getItem("selected_outlet") ||
    localStorage.getItem("auth-outlet-code") ||
    localStorage.getItem("outletCode") ||
    localStorage.getItem("outlet_code") ||
    localStorage.getItem("Outlet-Code") ||
    sessionStorage.getItem("selected_outlet") ||
    sessionStorage.getItem("auth-outlet-code") ||
    sessionStorage.getItem("outletCode") ||
    sessionStorage.getItem("outlet_code") ||
    sessionStorage.getItem("Outlet-Code") ||
    "";

  const outletCode =
    !raw || raw === "null" || raw === "None" || raw === "system" || raw === "undefined"
      ? ""
      : raw.trim();

  const isDrugPurchase = outletCode === "" || outletCode === "OLET006";

  return { outletCode, isDrugPurchase };
}

// ─────────────────────────────────────────────────────────────────────────────
// TRANSFER FILTER
// ─────────────────────────────────────────────────────────────────────────────
function filterTransfersByOutlet(transfers, outletCode, isDrugPurchase) {
  if (isDrugPurchase) {
    return transfers.filter((t) => {
      const to = t.to_outlet ?? "";
      return to === "" || to === null || to === undefined || to === "OLET006";
    });
  }
  return transfers.filter((t) => t.to_outlet === outletCode);
}

// ─────────────────────────────────────────────────────────────────────────────
// BUILD PRINT HTML
// ─────────────────────────────────────────────────────────────────────────────
const buildPrintHtml = (slip, items, getOutletName) => {
  const RULE  = "─".repeat(100);
  const RULE2 = "═".repeat(100);

  const fmtExpiry = (d) => {
    if (!d) return "-";
    try { return new Date(d).toLocaleDateString("en-GB", { month: "2-digit", year: "numeric" }); }
    catch { return "-"; }
  };
  const fmtDate = (d) => {
    try { return d ? new Date(d).toLocaleDateString("en-GB") : new Date().toLocaleDateString("en-GB"); }
    catch { return "-"; }
  };

  const totalQty = items.reduce(
    (s, it) => s + Number(it.transferred_out_quantity || it.transfer_quantity || 0), 0
  );
  const totalAmt = items.reduce((s, it) => {
    const qty  = Number(it.transferred_out_quantity || it.transfer_quantity || 0);
    const rate = Number(it.Selling_Price || it.selling_price || it.mrp || 0);
    return s + qty * rate;
  }, 0);

  const itemRows = items.length === 0
    ? `<tr><td colspan="7" style="text-align:center;color:#999;padding:16px 0;">No items</td></tr>`
    : items.map((item, idx) => {
        const qty   = Number(item.transferred_out_quantity || item.transfer_quantity || 0);
        const rate  = Number(item.Selling_Price || item.selling_price || item.mrp || 0);
        const total = qty * rate;
        return `
          <tr>
            <td>${idx + 1}</td>
            <td>${item.item_name || `Item #${item.item_id}`}</td>
            <td>${item.batch_number || "-"}</td>
            <td>${fmtExpiry(item.expiry_date)}</td>
            <td style="text-align:right">${qty}</td>
            <td style="text-align:right">${rate ? rate.toFixed(2) : "-"}</td>
            <td style="text-align:right">${rate ? total.toFixed(2) : "-"}</td>
          </tr>`;
      }).join("");

  const remarksRow = slip.remarks
    ? `<div style="font-size:11px;margin-bottom:8px">Remarks : ${slip.remarks}</div>`
    : `<div style="font-size:11px;margin-bottom:8px">Remarks :</div>`;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <title>Stock Transfer Slip — ${slip.transfer_ref_number}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: "Courier New", Courier, monospace; font-size: 12px; color: #111; line-height: 1.55; padding: 24px 32px; background: white; }
    .center { text-align: center; }
    .bold   { font-weight: bold; }
    .rule   { white-space: pre; overflow: hidden; margin: 3px 0; font-size: 11px; }
    .meta-row { display: flex; justify-content: space-between; margin-bottom: 4px; font-size: 11.5px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; margin: 6px 0; }
    thead th { font-weight: bold; padding: 3px 4px; text-align: left; border-bottom: 1px solid #333; }
    thead th.right { text-align: right; }
    tbody td { padding: 4px 4px; vertical-align: top; word-break: break-word; }
    tbody td.right { text-align: right; }
    .footer-row { display: flex; justify-content: space-between; font-weight: bold; font-size: 12px; margin-top: 6px; }
    @page { margin: 16px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="center bold" style="font-size:15px;margin-bottom:2px">SHANMUGA HOSPITAL LIMITED</div>
  <div class="center" style="font-size:11px;margin-bottom:8px">04272706666</div>
  <div class="rule">${RULE2}</div>
  <div class="rule">${RULE2}</div>
  <div class="center bold" style="font-size:13.5px;margin:6px 0">STOCK TRANSFER SLIP</div>
  <div class="rule">${RULE2}</div>
  <div class="rule" style="margin-bottom:10px">${RULE2}</div>
  <div class="meta-row">
    <span>Source&nbsp;&nbsp;&nbsp;&nbsp;: <strong>${getOutletName(slip.from_outlet ?? slip.outlet_code)}</strong></span>
    <span>Date : <strong>${fmtDate(slip.created_date)}</strong></span>
  </div>
  <div class="meta-row" style="margin-bottom:10px">
    <span>Destination : <strong>${getOutletName(slip.to_outlet)}</strong></span>
    <span>Ref.&nbsp; : <strong>${slip.transfer_ref_number}</strong></span>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:28px">Sl</th>
        <th>Particulars</th>
        <th style="width:90px">Batch</th>
        <th style="width:62px">Expiry</th>
        <th class="right" style="width:44px">Qty</th>
        <th class="right" style="width:76px">S.rate</th>
        <th class="right" style="width:84px">Total</th>
      </tr>
    </thead>
    <tbody>${itemRows}</tbody>
  </table>
  <div class="rule" style="margin-top:6px">${RULE}</div>
  <div class="rule" style="margin-bottom:6px">${RULE}</div>
  <div style="font-size:11px;margin-bottom:2px">Prepared By : ${slip.created_by || "-"}</div>
  ${remarksRow}
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;
};

// ─── Slip Content (modal preview) ────────────────────────────────────────────
const SlipContent = ({ slip, items, getOutletName }) => {
  const RULE  = "─".repeat(100);
  const RULE2 = "═".repeat(100);

  const totalQty = items.reduce(
    (s, it) => s + Number(it.transferred_out_quantity || it.transfer_quantity || 0), 0
  );
  const totalAmt = items.reduce((s, it) => {
    const qty  = Number(it.transferred_out_quantity || it.transfer_quantity || 0);
    const rate = Number(it.Selling_Price || it.selling_price || it.mrp || 0);
    return s + qty * rate;
  }, 0);

  const fmtExpiry = (d) => {
    if (!d) return "-";
    try { return new Date(d).toLocaleDateString("en-GB", { month: "2-digit", year: "numeric" }); }
    catch { return "-"; }
  };
  const fmtDate = (d) => {
    try { return d ? new Date(d).toLocaleDateString("en-GB") : new Date().toLocaleDateString("en-GB"); }
    catch { return "-"; }
  };

  const COL  = "28px 1fr 90px 62px 44px 76px 84px";
  const mono = (extra = {}) => ({
    fontFamily: "Courier New, monospace", fontSize: 11.5, lineHeight: 1.55, color: "#111", ...extra,
  });

  return (
    <div style={mono()}>
      <div style={{ textAlign: "center", fontWeight: "bold", fontSize: 15, marginBottom: 2 }}>SHANMUGA HOSPITAL LIMITED</div>
      <div style={{ textAlign: "center", fontSize: 11, marginBottom: 8 }}>04272706666</div>
      <div style={{ fontSize: 11, whiteSpace: "pre", overflowX: "hidden" }}>{RULE2}</div>
      <div style={{ fontSize: 11, whiteSpace: "pre", overflowX: "hidden" }}>{RULE2}</div>
      <div style={{ textAlign: "center", fontWeight: "bold", fontSize: 13.5, margin: "6px 0" }}>STOCK TRANSFER SLIP</div>
      <div style={{ fontSize: 11, whiteSpace: "pre", overflowX: "hidden" }}>{RULE2}</div>
      <div style={{ fontSize: 11, whiteSpace: "pre", marginBottom: 10, overflowX: "hidden" }}>{RULE2}</div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3, fontSize: 11.5 }}>
        <span>Source&nbsp;&nbsp;&nbsp;&nbsp;: <strong>{getOutletName(slip.from_outlet ?? slip.outlet_code)}</strong></span>
        <span>Date : <strong>{fmtDate(slip.created_date)}</strong></span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 11.5 }}>
        <span>Destination : <strong>{getOutletName(slip.to_outlet)}</strong></span>
        <span>Ref.&nbsp; : <strong>{slip.transfer_ref_number}</strong></span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: COL, gap: "4px", fontWeight: "bold", fontSize: 11, marginBottom: 3 }}>
        <span>Sl</span><span>Particulars</span><span>Batch</span><span>Expiry</span>
        <span style={{ textAlign: "right" }}>Qty</span>
        <span style={{ textAlign: "right" }}>S.rate</span>
        <span style={{ textAlign: "right" }}>Total</span>
      </div>
      <div style={{ fontSize: 11, whiteSpace: "pre", overflowX: "hidden" }}>{RULE}</div>
      <div style={{ fontSize: 11, whiteSpace: "pre", marginBottom: 6, overflowX: "hidden" }}>{RULE}</div>
      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "12px 0", color: "#999", fontSize: 11 }}>No items</div>
      ) : (
        items.map((item, idx) => {
          const qty   = Number(item.transferred_out_quantity || item.transfer_quantity || 0);
          const rate  = Number(item.Selling_Price || item.selling_price || item.mrp || 0);
          const total = qty * rate;
          return (
            <div key={idx} style={{ display: "grid", gridTemplateColumns: COL, gap: "4px", fontSize: 11, marginBottom: 4, alignItems: "start" }}>
              <span>{idx + 1}</span>
              <span style={{ wordBreak: "break-word" }}>{item.item_name || `Item #${item.item_id}`}</span>
              <span>{item.batch_number || "-"}</span>
              <span>{fmtExpiry(item.expiry_date)}</span>
              <span style={{ textAlign: "right" }}>{qty}</span>
              <span style={{ textAlign: "right" }}>{rate ? rate.toFixed(2) : "-"}</span>
              <span style={{ textAlign: "right" }}>{rate ? total.toFixed(2) : "-"}</span>
            </div>
          );
        })
      )}
      <div style={{ fontSize: 11, whiteSpace: "pre", marginTop: 6, overflowX: "hidden" }}>{RULE}</div>
      <div style={{ fontSize: 11, whiteSpace: "pre", marginBottom: 6, overflowX: "hidden" }}>{RULE}</div>
      <div style={{ fontSize: 11, marginBottom: 2 }}>Prepared By : {slip.created_by || "-"}</div>
      <div style={{ fontSize: 11, marginBottom: 8 }}>Remarks : {slip.remarks || ""}</div>
    </div>
  );
};

// ─── Print Slip Modal ─────────────────────────────────────────────────────────
const PrintSlipModal = ({ slip, getOutletName, onClose, HmsBaseUrl }) => {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await apiRequest(
          `${HmsBaseUrl}stock-transfer/?transfer_ref_number=${encodeURIComponent(slip.transfer_ref_number)}`,
          "GET"
        );
        if (cancelled) return;
        const rows  = res?.data?.data ?? (Array.isArray(res?.data) ? res.data : []);
        const found = Array.isArray(rows)
          ? rows.find((t) => t.transfer_ref_number === slip.transfer_ref_number)
          : rows;
        let enrichedItems = found?.items ?? slip?.items ?? [];
        if ((!enrichedItems || enrichedItems.length === 0) && found?.items_details)
          enrichedItems = found.items_details;
        const finalItems = Array.isArray(enrichedItems)
          ? enrichedItems
          : normalizeTransferItems(enrichedItems);
        setItems(finalItems);
      } catch (err) {
        console.warn("[PrintSlipModal] fallback:", err);
        if (!cancelled) setItems(normalizeTransferItems(slip?.items ?? []));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchDetail();
    return () => { cancelled = true; };
  }, [slip.transfer_ref_number, slip.items, HmsBaseUrl]); // eslint-disable-line

  const handlePrint = () => {
    const html = buildPrintHtml(slip, items, getOutletName);
    const win  = window.open("", "_blank", "width=800,height=600");
    if (!win) {
      toast.error("Popup blocked — please allow popups for this site and try again.");
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  return (
    <PrintModalOverlay onClick={onClose}>
      <PrintModalBox onClick={(e) => e.stopPropagation()}>
        <PrintModalHeader>
          <PrintModalTitle>🖨️ Stock Transfer Slip — {slip.transfer_ref_number}</PrintModalTitle>
          <PrintModalActions>
            <PrintModalPrintBtn onClick={handlePrint} disabled={loading}>🖨️ Print</PrintModalPrintBtn>
            <PrintModalCloseBtn onClick={onClose}>✕ Close</PrintModalCloseBtn>
          </PrintModalActions>
        </PrintModalHeader>
        <PrintModalBody>
          {loading ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#6b7280", fontFamily: "Courier New", fontSize: 13 }}>
              ⏳ Loading slip details…
            </div>
          ) : (
            <SlipPaper>
              <SlipContent slip={slip} items={items} getOutletName={getOutletName} />
            </SlipPaper>
          )}
        </PrintModalBody>
      </PrintModalBox>
    </PrintModalOverlay>
  );
};

// ─── Kebab Row Menu ───────────────────────────────────────────────────────────
const RowKebabMenu = ({ transfer, canApprove, onApprove, onPrint }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const status     = transfer.is_verified || "Draft";
  const isApproved = status === "Approved" || status === "Verified";
  const isDraft    = status === "Draft";

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handle = (fn) => { setOpen(false); fn(); };

  const approveDisabled = !isDraft || !canApprove;

  return (
    <KebabWrapper ref={ref}>
      <KebabBtn onClick={() => setOpen((v) => !v)} title="Actions">⋮</KebabBtn>
      {open && (
        <KebabMenu>
          {isDraft && (
            <>
              <KebabItem
                $disabled={approveDisabled}
                title={
                  isApproved ? "Already verified"
                  : !canApprove ? "Only the receiving outlet can verify"
                  : "Verify this stock transfer"
                }
                onClick={() => !approveDisabled && handle(onApprove)}
              >
                <span>✔</span> Verify Stock
              </KebabItem>
              <KebabDivider />
            </>
          )}
          <KebabItem onClick={() => handle(onPrint)}>
            <span>🖨️</span> Print Slip
          </KebabItem>
        </KebabMenu>
      )}
    </KebabWrapper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
const StockTransfer = () => {
  const { openId: menuOpenId, menuPos, openMenu, closeMenu } = useInvDropMenu();
  const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;
  const { outletCode, isDrugPurchase } = getAuthContext();

  // ── State ──────────────────────────────────────────────────────────────────
  const [outlets, setOutlets]                   = useState([]);
  const [stockDepartments, setStockDepartments] = useState([]);
  const [transfers, setTransfers]               = useState([]);
  const [loading, setLoading]         = useState(false);
  const [showForm, setShowForm]       = useState(false);

  const [page, setPage]               = useState(1);
  const [pageSize, setPageSize]       = useState(10);
  const [totalCount, setTotalCount]   = useState(0);
  const [totalPages, setTotalPages]   = useState(1);
  const [searchQ, setSearchQ]         = useState("");

  // ── Transfer Type Tabs & Custom Outlet Filters ─────────────────────────────
  const [activeListTab, setActiveListTab]     = useState("created"); // "created" | "requested" | "all"
  const [createdCount, setCreatedCount]       = useState(0);
  const [requestedCount, setRequestedCount]   = useState(0);
  const [filterOutlet, setFilterOutlet]       = useState("ALL");
  const [filterStatus, setFilterStatus]       = useState("ALL");

  const [fromOutlet, setFromOutlet]   = useState(outletCode || "");
  const [toOutlet, setToOutlet]       = useState(null);

  // ── NEW: Remarks state ─────────────────────────────────────────────────────
  const [remarks, setRemarks]                 = useState("");
  const [remarksTouched, setRemarksTouched]   = useState(false);

  const [addedItems, setAddedItems]   = useState([]);
  const [isSaving, setIsSaving]       = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingQty, setEditingQty]   = useState("");

  const [medicineSearch, setMedicineSearch]   = useState("");
  const [medicineResults, setMedicineResults] = useState([]);
  const [showMedDropdown, setShowMedDropdown] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);

  const [availableBatches, setAvailableBatches]     = useState([]);
  const [selectedBatchIdx, setSelectedBatchIdx]     = useState("");
  const [transferQty, setTransferQty]               = useState("");
  const [batchesLoading, setBatchesLoading]         = useState(false);
  const [noStockForSelected, setNoStockForSelected] = useState(false);

  const [filterFromDate, setFilterFromDate] = useState(getTodayDateString);
  const [filterToDate, setFilterToDate]     = useState(getTodayDateString);

  const [printSlip, setPrintSlip]       = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);

  const medicineSearchRef = useRef(null);

  // ── Derived ────────────────────────────────────────────────────────────────
  const selectedBatch =
    selectedBatchIdx !== "" ? availableBatches[selectedBatchIdx] : null;

  // ── Helpers ────────────────────────────────────────────────────────────────
  const getOutletName = useCallback((code) => {
    if (code === null || code === undefined || code === "null")
      return "";
    if (code === "" || code === "OLET006")
      return DRUG_PURCHASE_LABEL;
    const dept = stockDepartments.find((d) => d.department_id === code || d.department_name === code);
    if (dept) return dept.department_name;
    const o = outlets.find((x) => x.outlet_code === code);
    return o ? o.outlet_name : code;
  }, [outlets, stockDepartments]);

  // ── Fetch outlets ──────────────────────────────────────────────────────────
  const fetchOutlets = useCallback(async () => {
    try {
      const r = await apiRequest(`${HmsBaseUrl}get_active_outlets/`, "GET");
      const list = r?.data?.data ?? (Array.isArray(r?.data) ? r.data : []);
      const filtered = Array.isArray(list)
        ? list.filter((o) => o.outlet_name && o.outlet_code)
        : [];
      setOutlets(filtered);
    } catch {
      toast.error("Failed to fetch outlets");
    }
  }, [HmsBaseUrl]);

  const fetchDepartments = useCallback(async () => {
    try {
      const r = await apiRequest(`${HmsBaseUrl}get_stocktransfer_departments/`, "GET");
      const list = r?.data?.data ?? (Array.isArray(r?.data) ? r.data : []);
      setStockDepartments(Array.isArray(list) ? list : []);
    } catch {
      console.warn("Failed to fetch stock transfer departments");
    }
  }, [HmsBaseUrl]);

  // ── Effects ────────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchOutlets();
    fetchDepartments();
  }, [fetchOutlets, fetchDepartments]);

  useEffect(() => {
    if (outletCode) {
      setFromOutlet(outletCode);
    }
  }, [outletCode]);

  const loginOutletObj = useMemo(() => {
    if (!outletCode) return null;
    return outlets.find((o) => o.outlet_code === outletCode) || null;
  }, [outlets, outletCode]);

  const loginOutletName = useMemo(() => {
    return (
      loginOutletObj?.outlet_name ||
      localStorage.getItem("selected_outlet_name") ||
      localStorage.getItem("outlet_name") ||
      localStorage.getItem("outletName") ||
      (outletCode === "OLET001" ? "IP PHARMACY" : outletCode === "OLET002" ? "OP PHARMACY" : "")
    );
  }, [loginOutletObj, outletCode]);

  const isIpPharmacy = useMemo(() => {
    const name = (loginOutletName || "").toUpperCase();
    return name.includes("IP") || outletCode === "OLET001";
  }, [loginOutletName, outletCode]);

  const isOpPharmacy = useMemo(() => {
    const name = (loginOutletName || "").toUpperCase();
    return name.includes("OP") || outletCode === "OLET002";
  }, [loginOutletName, outletCode]);

  const isIncomingTransfer = useCallback((t) => {
    const to = String(t.to_outlet || "").trim().toUpperCase();
    const curr = String(outletCode || "").trim().toUpperCase();
    if (isDrugPurchase) {
      return to === "" || to === "OLET006";
    }
    return to === curr;
  }, [isDrugPurchase, outletCode]);

  useEffect(() => {
    const h = (e) => {
      if (medicineSearchRef.current && !medicineSearchRef.current.contains(e.target))
        setShowMedDropdown(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const fetchTransfers = useCallback(async (
    p = page,
    size = pageSize,
    q = searchQ,
    from = filterFromDate,
    to = filterToDate,
    tab = activeListTab,
    oletFilter = filterOutlet,
    statFilter = filterStatus
  ) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: p,
        page_size: size,
      });
      if (q && q.trim()) params.append("search", q.trim());
      if (from) params.append("from_date", from);
      if (to)   params.append("to_date", to);
      if (tab)  params.append("transfer_type", tab);
      if (oletFilter && oletFilter !== "ALL") params.append("filter_outlet", oletFilter);
      if (statFilter && statFilter !== "ALL") params.append("status", statFilter);

      const res = await apiRequest(
        `${HmsBaseUrl}stock-transfer/?${params.toString()}`, "GET"
      );
      const payload = res?.data;
      const rows = payload?.data ?? (Array.isArray(payload) ? payload : (Array.isArray(res?.data) ? res.data : []));
      const all  = Array.isArray(rows) ? rows : [];
      setTransfers(all);
      const count = payload?.count !== undefined ? payload.count : (res?.count !== undefined ? res.count : all.length);
      setTotalCount(count);
      setTotalPages(payload?.total_pages || Math.ceil(count / size) || 1);
      setPage(payload?.current_page || p);
      if (payload?.created_count !== undefined) setCreatedCount(payload.created_count);
      if (payload?.requested_count !== undefined) setRequestedCount(payload.requested_count);
    } catch {
      toast.error("Failed to fetch transfers");
    } finally {
      setLoading(false);
    }
  }, [HmsBaseUrl, page, pageSize, searchQ, filterFromDate, filterToDate, activeListTab, filterOutlet, filterStatus]);

  useEffect(() => {
    fetchTransfers(page, pageSize, searchQ, filterFromDate, filterToDate, activeListTab, filterOutlet, filterStatus);
  }, [page, pageSize, searchQ, filterFromDate, filterToDate, activeListTab, filterOutlet, filterStatus, fetchTransfers]);

  // ── Search medicines ───────────────────────────────────────────────────────
  const searchMedicines = useCallback(async (query) => {
    if (!query || query.length < 2) {
      setMedicineResults([]); setShowMedDropdown(false); return;
    }
    if (fromOutlet === null) { setMedicineResults([]); setShowMedDropdown(false); return; }
    try {
      const cleanQ = query.trim().toUpperCase();
      const params = new URLSearchParams({ search: query.trim(), page: "all", unlimited: "true" });
      params.append("outlet_code", fromOutlet);
      const res = await apiRequest(`${HmsBaseUrl}pharmacy-stock/?${params}`, "GET");
      const payload = res?.data;
      const raw = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : (Array.isArray(res) ? res : []));
      const seen = new Set();
      const unique = raw
        .filter((s) => {
          if (seen.has(s.item_id)) return false;
          seen.add(s.item_id); return true;
        })
        .map((s) => {
          const avail = s.available_stock != null ? Number(s.available_stock) : (s.available_qty != null ? Number(s.available_qty) : 0);
          return {
            ...s,
            item_name: s.item_name ? String(s.item_name).toUpperCase() : s.item_name,
            available_qty: avail,
            available_stock: avail,
          };
        })
        .filter((s) => String(s.item_name || "").toUpperCase().startsWith(cleanQ))
        .sort((a, b) => String(a.item_name || "").localeCompare(String(b.item_name || ""), undefined, { sensitivity: "base" }));
      setMedicineResults(unique);
      setShowMedDropdown(unique.length > 0);
    } catch {
      setMedicineResults([]);
    }
  }, [HmsBaseUrl, fromOutlet]);

  // ── Fetch batches ──────────────────────────────────────────────────────────
  const fetchBatchesForItem = useCallback(async (itemId) => {
    if (fromOutlet === null) return;
    setBatchesLoading(true);
    setNoStockForSelected(false);
    try {
      const params = new URLSearchParams({ item_id: itemId, page: "all" });
      params.append("outlet_code", fromOutlet);
      const res = await apiRequest(`${HmsBaseUrl}pharmacy-stock/?${params}`, "GET");
      const payload = res?.data;
      const stocks = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : (Array.isArray(res) ? res : []));
      const getAvailStock = (s) => {
        if (s == null) return 0;
        if (s.available_stock !== undefined && s.available_stock !== null && s.available_stock !== "") return Math.max(0, Number(s.available_stock));
        if (s.available_qty !== undefined && s.available_qty !== null && s.available_qty !== "") return Math.max(0, Number(s.available_qty));
        if (s.available_quantity !== undefined && s.available_quantity !== null && s.available_quantity !== "") return Math.max(0, Number(s.available_quantity));
        const tot = Number(s.total_stock ?? 0);
        const sold = Number(s.sold_quantity ?? 0);
        const trans = Number(s.transferred_out_quantity ?? 0);
        const grn = Number(s.grn_return_quantity ?? 0);
        const blk = Number(s.blocked_quantity ?? 0);
        const sret = Number(s.sales_return_quantity ?? 0);
        return Math.max(0, tot - sold - trans - grn - blk + sret);
      };

      const batches = stocks
        .filter((s) => getAvailStock(s) > 0)
        .map((s) => {
          const avail = getAvailStock(s);
          return {
            stock_id:      s.stock_id,
            batch_number:  s.batch_number || s.batch_no || s.batchNo || s.BatchNo || s.batch || "-",
            hsn_code:      s.hsn_code     || "",
            outlet_code:   s.outlet_code  || "",
            mrp:           s.mrp          || 0,
            Selling_Price: s.Selling_Price || s.selling_price || s.mrp || 0,
            available_qty: avail,
            available_stock: avail,
            expiry_date:   s.expiry_date  || null,
          };
        });
      setAvailableBatches(batches);
      if (batches.length === 0) {
        setNoStockForSelected(true);
        setSelectedBatchIdx("");
        toast.warning("No quantity for this medicine");
      } else {
        setNoStockForSelected(false);
        setSelectedBatchIdx(batches.length === 1 ? 0 : "");
      }
    } catch {
      setAvailableBatches([]); setSelectedBatchIdx("");
      setNoStockForSelected(true);
    } finally {
      setBatchesLoading(false);
    }
  }, [HmsBaseUrl, fromOutlet]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleMedicineSearch = (e) => {
    const val = e.target.value;
    setMedicineSearch(val);
    setSelectedMedicine(null);
    setAvailableBatches([]); setSelectedBatchIdx("");
    setNoStockForSelected(false);
    searchMedicines(val);
  };

  const handleSelectMedicine = (med) => {
    setSelectedMedicine(med);
    setMedicineSearch(med.item_name);
    setShowMedDropdown(false);
    fetchBatchesForItem(med.item_id);
  };

  const handleBatchChange = (e) => {
    const v = e.target.value;
    setSelectedBatchIdx(v === "" ? "" : Number(v));
    setTransferQty("");
  };

  const toSelectVal = (code) => {
    if (code === null || code === undefined) return "";
    return code;
  };

  const handleFromOutletChange = (selectVal) => {
    const code = selectVal === "" ? null : selectVal;
    setFromOutlet(code);
    setMedicineSearch(""); setSelectedMedicine(null);
    setAvailableBatches([]); setSelectedBatchIdx(""); setTransferQty("");
    setNoStockForSelected(false);
  };

  const handleToOutletChange = (selectVal) => {
    if (selectVal === "") { setToOutlet(null); return; }
    setToOutlet(selectVal);
  };

  const handleAddItem = () => {
    if (!selectedMedicine) { toast.error("Please select a medicine"); return; }
    if (noStockForSelected || availableBatches.length === 0) {
      toast.error("No quantity for this medicine");
      return;
    }
    if (selectedBatchIdx === "" || !selectedBatch) { toast.error("Please select a batch"); return; }
    const qty = Number(transferQty);
    if (!qty || qty <= 0)                          { toast.error("Enter a valid transfer quantity"); return; }
    if (qty > selectedBatch.available_qty) {
      toast.error(`Qty (${qty}) exceeds available stock (${selectedBatch.available_qty})`); return;
    }
    const duplicate = addedItems.find(
      (i) => i.item_id === selectedMedicine.item_id && i.batch_number === selectedBatch.batch_number
    );
    if (duplicate) { toast.warning("This batch is already added"); return; }

    setAddedItems([...addedItems, {
      stock_id:          selectedBatch.stock_id,
      item_id:           selectedMedicine.item_id,
      item_name:         selectedMedicine.item_name,
      batch_number:      selectedBatch.batch_number,
      hsn_code:          selectedBatch.hsn_code,
      outlet_code:       selectedBatch.outlet_code,
      outlet_stock:      selectedBatch.available_qty,
      transfer_quantity: qty,
    }]);

    setMedicineSearch(""); setSelectedMedicine(null);
    setAvailableBatches([]); setSelectedBatchIdx(""); setTransferQty("");
    setNoStockForSelected(false);
  };

  const handleRemoveItem = (idx) => {
    if (editingIndex === idx) {
      setEditingIndex(null);
      setEditingQty("");
    } else if (editingIndex !== null && editingIndex > idx) {
      setEditingIndex(editingIndex - 1);
    }
    setAddedItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleStartEdit = (idx, currentQty) => {
    setEditingIndex(idx);
    setEditingQty(String(currentQty));
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditingQty("");
  };

  const handleSaveEdit = (idx) => {
    const qty = parseInt(editingQty, 10);
    if (isNaN(qty) || qty <= 0) {
      toast.error("Transfer quantity must be greater than 0");
      return;
    }
    const maxStock = addedItems[idx]?.outlet_stock;
    if (maxStock !== undefined && maxStock !== null && qty > maxStock) {
      toast.error(`Transfer quantity cannot exceed available stock (${maxStock})`);
      return;
    }
    setAddedItems((prev) =>
      prev.map((it, i) => (i === idx ? { ...it, transfer_quantity: qty } : it))
    );
    toast.success("Transfer quantity updated");
    setEditingIndex(null);
    setEditingQty("");
  };

  // ── UPDATED: handleSave includes remarks + button disable state ───────────
  const handleSave = async () => {
    if (isSaving) return;

    const finalFrom = fromOutlet || outletCode;
    if (finalFrom === null || finalFrom === undefined || (!finalFrom && finalFrom !== "")) {
      toast.error("Please select From Outlet");
      return;
    }
    if (toOutlet === null || toOutlet === undefined || !toOutlet) {
      toast.error("Please select To Outlet");
      return;
    }
    if (fromOutlet === toOutlet) {
      toast.error("From Outlet and To Outlet cannot be the same"); return;
    }
    if (addedItems.length === 0) { toast.error("Add at least one medicine"); return; }

    // Remarks mandatory validation
    setRemarksTouched(true);
    if (!remarks.trim()) {
      toast.error("Remarks are required");
      return;
    }

    setIsSaving(true);
    try {
      const res = await apiRequest(`${HmsBaseUrl}stock-transfer/`, "POST", {
        from_outlet: finalFrom,
        to_outlet:   toOutlet,
        remarks:     remarks.trim(),    // ← NEW
        items: addedItems.map((i) => ({
          stock_id:          i.stock_id,
          item_id:           i.item_id,
          batch_number:      i.batch_number,
          transfer_quantity: i.transfer_quantity,
          outlet_code:       i.outlet_code !== undefined ? i.outlet_code : fromOutlet,
        })),
      });

      if (res?.success) {
        toast.success("Stock Transfer saved as Draft");
        handleCancelForm();
        setActiveListTab("created");
        setFilterOutlet("ALL");
        setPage(1);
      } else {
        const err = res?.error;
        toast.error(Array.isArray(err) ? err.join(", ") : err || "Failed to save");
      }
    } catch {
      toast.error("Failed to save transfer");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelForm = () => {
    setFromOutlet(outletCode || "");
    setToOutlet(null);
    setAddedItems([]);
    setRemarks("");                  // ← NEW
    setRemarksTouched(false);        // ← NEW
    setMedicineSearch(""); setSelectedMedicine(null);
    setAvailableBatches([]); setSelectedBatchIdx(""); setTransferQty("");
    setEditingIndex(null); setEditingQty("");
    setNoStockForSelected(false);
    setBatchesLoading(false);
    setIsSaving(false);
    setShowForm(false);
  };

  const handleSearch = () =>
    fetchTransfers({ from_date: filterFromDate, to_date: filterToDate });

  // ── Permissions ────────────────────────────────────────────────────────────
  const canApprove = useCallback((t) => {
    if ((t.is_verified || "Draft") !== "Draft") return false;
    if (isDrugPurchase) return true;
    const isDept =
      (t.to_outlet || "").startsWith("DPT") ||
      stockDepartments.some((d) => d.department_id === t.to_outlet);
    if (isDept) {
      return (t.from_outlet ?? t.outlet_code) === outletCode || !outletCode;
    }
    const to = String(t.to_outlet || "").trim().toUpperCase();
    const curr = String(outletCode || "").trim().toUpperCase();
    return !curr || to === curr;
  }, [isDrugPurchase, outletCode, stockDepartments]);

  // ── Verify / Approve ───────────────────────────────────────────────────────
  const handleApproveClick = (t) => {
    const status = t.is_verified || "Draft";
    if (status === "Approved" || status === "Verified") { toast.info("Already verified"); return; }
    if (status === "Rejected") { toast.error("Rejected transfers cannot be verified"); return; }
    if (!canApprove(t)) { toast.warning(`Only the receiving outlet (${getOutletName(t.to_outlet)}) can verify`); return; }
    setConfirmModal({ type: "approve", transfer: t });
  };

  const handleApproveConfirm = async () => {
    const transfer = confirmModal?.transfer || {};
    setConfirmModal(null);
    try {
      const res = await apiRequest(
        `${HmsBaseUrl}stock-transfer-action/`, "POST",
        {
          action: "verify",
          transfer_ref_number: transfer.transfer_ref_number,
          "auth-outlet-code": outletCode,
        }
      );
      if (res?.success) {
        toast.success("Transfer verified successfully");
        fetchTransfers();
      } else {
        const err = res?.error;
        toast.error(Array.isArray(err) ? err.join(", ") : err || "Failed to verify");
      }
    } catch { toast.error("Failed to verify transfer"); }
  };

  // ── Reject (NOW accepts reason from RejectModal) ──────────────────────────
  const handleRejectClick = (t) => {
    const status = t.is_verified || "Draft";
    if (status === "Approved" || status === "Verified") { toast.error("Approved transfers cannot be cancelled"); return; }
    if (status === "Rejected") { toast.info("Already cancelled"); return; }
    setConfirmModal({ type: "reject", transfer: t });
  };

  // ── UPDATED: receives reason string from RejectModal ──────────────────────
  const handleRejectConfirm = async (reason) => {
    const transfer = confirmModal?.transfer || {};
    setConfirmModal(null);
    try {
      const res = await apiRequest(
        `${HmsBaseUrl}stock-transfer-action/`, "POST",
        {
          action:               "reject",
          transfer_ref_number:  transfer.transfer_ref_number,
          rejected_reason:      reason,   // ← NEW
        }
      );
      if (res?.success) {
        toast.success("Transfer cancelled");
        fetchTransfers();
      } else {
        const err = res?.error;
        toast.error(Array.isArray(err) ? err.join(", ") : err || "Failed to cancel");
      }
    } catch { toast.error("Failed to cancel transfer"); }
  };

  // ── Dropdown options ───────────────────────────────────────────────────────
  const fromOutletOptions = outlets.map((o) => ({ value: o.outlet_code, label: o.outlet_name }));

  const toOutletOptions = useMemo(() => {
    const options = [];
    const currentFrom = fromOutlet ?? outletCode;

    // 1. Active stock outlets (excluding current from outlet)
    const activeOutlets = outlets
      .filter((o) => {
        if (!o.outlet_code) return false;
        if (currentFrom === "OLET006" || currentFrom === "") {
          return o.outlet_code !== "OLET006" && o.outlet_code !== "";
        }
        return o.outlet_code !== currentFrom;
      })
      .map((o) => ({
        value: o.outlet_code,
        label: o.outlet_name,
      }));
    options.push(...activeOutlets);

    // 3. Departments from hospital_stocktransfer_department
    let deptList = stockDepartments;
    if (isIpPharmacy) {
      deptList = deptList.filter((d) => d.is_ipstock_dept === true);
    } else if (isOpPharmacy) {
      deptList = deptList.filter((d) => d.is_opstock_dept === true);
    }
    const deptOptions = deptList.map((d) => ({
      value: d.department_id,
      label: d.department_name,
    }));
    options.push(...deptOptions);

    return options;
  }, [outlets, stockDepartments, fromOutlet, outletCode, isIpPharmacy, isOpPharmacy]);

  // ── Date/time formatter ────────────────────────────────────────────────────
  const fmtDateTime = (d) => {
    if (!d) return "-";
    try {
      return new Date(d).toLocaleString("en-GB", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      });
    } catch { return "-"; }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <PageWrapper>
      <Container>

        {/* Header */}
        <PageHeader>
          <div>
            <PageTitle>📦 Stock Transfer</PageTitle>
            <PageSubtitle>
              {getOutletName(outletCode)} — inter-outlet stock transfers
            </PageSubtitle>
          </div>
          {!showForm && (
            <NewTransferBtn onClick={() => setShowForm(true)}>+ New Transfer</NewTransferBtn>
          )}
        </PageHeader>

        {/* Form Panel */}
        {showForm && (
          <FormPanel>
            <FormPanelBody>

              <FormRow columns="1fr 1fr" style={{ marginBottom: 22 }}>
                <InputWrapper>
                  <Label required>From Outlet</Label>
                  <ReadonlyInput
                    type="text"
                    value={loginOutletName || getOutletName(fromOutlet || outletCode) || DRUG_PURCHASE_LABEL}
                    readOnly
                  />
                </InputWrapper>

                <InputWrapper>
                  <Label required>To Outlet</Label>
                  <FilterSelect
                    style={{ width: "100%", padding: "9px 10px", fontSize: "0.9rem" }}
                    value={toSelectVal(toOutlet)}
                    onChange={(e) => handleToOutletChange(e.target.value)}
                  >
                    <option value="">-- Select To Department / Outlet --</option>
                    {toOutletOptions.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </FilterSelect>
                </InputWrapper>
              </FormRow>

              {/* Add Medicine */}
              <MedicineBox>
                <SectionTitle>💊 Add Medicine</SectionTitle>

                {isDrugPurchase && fromOutlet === null && (
                  <div style={{ color: "#d97706", fontSize: "0.82rem", marginBottom: 12 }}>
                    ⚠ Please select a From Outlet first to search medicines.
                  </div>
                )}

                <FormRow columns="2fr 1.1fr 0.9fr 1.1fr 0.8fr auto">

                  <InputWrapper>
                    <Label required>Product Name</Label>
                    <RelativeWrapper ref={medicineSearchRef}>
                      <Input
                        type="text"
                        value={medicineSearch}
                        onChange={handleMedicineSearch}
                        placeholder="Search medicine..."
                        autoComplete="off"
                        disabled={isDrugPurchase && fromOutlet === null}
                        style={noStockForSelected ? { borderColor: "#ef4444" } : {}}
                      />
                      {showMedDropdown && medicineResults.length > 0 && (
                        <SearchDropdown>
                          {medicineResults.map((med) => (
                            <DropdownItem
                              key={med.item_id}
                              onMouseDown={() => handleSelectMedicine(med)}
                            >
                              <strong>{String(med.item_name || "").toUpperCase()}</strong>
                            </DropdownItem>
                          ))}
                        </SearchDropdown>
                      )}
                    </RelativeWrapper>
                    {noStockForSelected && (
                      <div
                        style={{
                          color: "#dc2626",
                          fontSize: "0.8rem",
                          fontWeight: 600,
                          marginTop: "5px",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        ⚠️ No quantity for this medicine
                      </div>
                    )}
                  </InputWrapper>

                  <InputWrapper>
                    <Label>HSN Code</Label>
                    <ReadonlyInput
                      type="text"
                      value={selectedBatch?.hsn_code || selectedMedicine?.hsn_code || ""}
                      readOnly
                      placeholder="Auto-filled"
                    />
                  </InputWrapper>

                  <InputWrapper>
                    <Label>Stock Available</Label>
                    <ReadonlyInput
                      type="text"
                      value={selectedBatch != null ? selectedBatch.available_qty : (noStockForSelected ? "0" : "")}
                      readOnly
                      placeholder="Auto-filled"
                      style={noStockForSelected ? { borderColor: "#ef4444", color: "#dc2626", fontWeight: 700 } : {}}
                    />
                    {noStockForSelected ? (
                      <StockWarn style={{ color: "#dc2626", background: "#fee2e2", border: "1px solid #fca5a5" }}>
                        ⚠ No quantity for this medicine
                      </StockWarn>
                    ) : selectedBatch && selectedBatch.available_qty <= 10 ? (
                      <StockWarn>⚠ Low stock</StockWarn>
                    ) : null}
                  </InputWrapper>

                  <InputWrapper>
                    <Label required>Batch No.</Label>
                    {batchesLoading ? (
                      <ReadonlyInput type="text" value="Checking batches..." readOnly />
                    ) : noStockForSelected ? (
                      <>
                        <ReadonlyInput
                          type="text"
                          value="No batch available"
                          readOnly
                          style={{ borderColor: "#ef4444", color: "#dc2626" }}
                        />
                        <StockInfoNote style={{ color: "#dc2626", fontWeight: 600 }}>
                          No quantity for this medicine
                        </StockInfoNote>
                      </>
                    ) : availableBatches.length === 0 ? (
                      <ReadonlyInput type="text" value="" readOnly placeholder="Auto-filled" />
                    ) : availableBatches.length === 1 ? (
                      <>
                        <ReadonlyInput type="text" value={availableBatches[0].batch_number} readOnly />
                        <StockInfoNote>Stock: {availableBatches[0].available_qty}</StockInfoNote>
                      </>
                    ) : (
                      <>
                        <BatchSelect
                          value={selectedBatchIdx}
                          onChange={handleBatchChange}
                          placeholder="-- Select Batch --"
                          options={availableBatches.map((b, i) => ({
                            value: String(i),
                            label: b.batch_number,
                            sub: `Stock: ${b.available_qty}${b.expiry_date ? ` · Exp: ${new Date(b.expiry_date).toLocaleDateString("en-GB", { month: "2-digit", year: "numeric" })}` : ""}`
                          }))}
                        />
                        {selectedBatch && (
                          <StockInfoNote>
                            Stock: {selectedBatch.available_qty}
                            {selectedBatch.expiry_date && (
                              <span style={{ color: "#9ca3af" }}>
                                &nbsp;· Exp: {new Date(selectedBatch.expiry_date).toLocaleDateString("en-GB", { month: "2-digit", year: "numeric" })}
                              </span>
                            )}
                          </StockInfoNote>
                        )}
                      </>
                    )}
                  </InputWrapper>

                  <InputWrapper>
                    <Label required>Transfer Qty</Label>
                    <Input
                      type="number"
                      min="1"
                      max={selectedBatch?.available_qty}
                      value={transferQty}
                      onChange={(e) => setTransferQty(e.target.value)}
                      placeholder={noStockForSelected ? "No quantity" : "0"}
                      disabled={!selectedBatch || noStockForSelected}
                    />
                    {selectedBatch && transferQty && Number(transferQty) > selectedBatch.available_qty && (
                      <StockWarn>Exceeds stock</StockWarn>
                    )}
                  </InputWrapper>

                  <InputWrapper style={{ justifyContent: "flex-end" }}>
                    <Label>&nbsp;</Label>
                    <Button
                      type="button"
                      onClick={handleAddItem}
                      disabled={noStockForSelected || batchesLoading || !selectedBatch}
                      style={{
                        padding: "8px 18px",
                        fontSize: "0.85rem",
                        whiteSpace: "nowrap",
                        opacity: (noStockForSelected || !selectedBatch) ? 0.5 : 1,
                        cursor: (noStockForSelected || !selectedBatch) ? "not-allowed" : "pointer",
                      }}
                    >
                      + Add
                    </Button>
                  </InputWrapper>

                </FormRow>
              </MedicineBox>

              {addedItems.length > 0 && (
                <div style={{ marginBottom: 22 }}>
                  <SectionTitle>🧾 Added Medicines ({addedItems.length})</SectionTitle>
                  <AddedItemsTable>
                    <thead>
                      <tr>
                        <ATh>#</ATh>
                        <ATh>Product Name</ATh>
                        <ATh>HSN</ATh>
                        <ATh>Available Stock</ATh>
                        <ATh>Batch</ATh>
                        <ATh>Transfer Qty</ATh>
                        <ATh>Action</ATh>
                      </tr>
                    </thead>
                    <tbody>
                      {addedItems.map((item, idx) => (
                        <tr key={idx}>
                          <ATd style={{ color: "#6b7280" }}>{idx + 1}</ATd>
                          <ATd style={{ fontWeight: 600, color: "#111827", textTransform: "uppercase" }}>{String(item.item_name || "").toUpperCase()}</ATd>
                          <ATd style={{ color: "#6b7280" }}>{item.hsn_code || "-"}</ATd>
                          <ATd>{item.outlet_stock}</ATd>
                          <ATd>
                            <span style={{
                              background: "#f0fdfa", color: "#0f766e",
                              padding: "2px 8px", borderRadius: 4, fontSize: "0.78rem", fontWeight: 600,
                            }}>
                              {item.batch_number || "-"}
                            </span>
                          </ATd>
                          <ATd style={{ color: "#0d9488", fontWeight: 700 }}>
                            {editingIndex === idx ? (
                              <Input
                                type="number"
                                min="1"
                                max={item.outlet_stock}
                                value={editingQty}
                                onChange={(e) => setEditingQty(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") handleSaveEdit(idx);
                                  if (e.key === "Escape") handleCancelEdit();
                                }}
                                autoFocus
                                style={{ width: "90px", padding: "4px 8px", fontSize: "0.85rem", height: "30px", fontWeight: 700 }}
                              />
                            ) : (
                              item.transfer_quantity
                            )}
                          </ATd>
                          <ATd style={{ textAlign: "center" }}>
                            {editingIndex === idx ? (
                              <div style={{ display: "inline-flex", gap: "6px", alignItems: "center", justifyContent: "center" }}>
                                <button
                                  type="button"
                                  onClick={() => handleSaveEdit(idx)}
                                  title="Save Quantity"
                                  style={{
                                    background: "#10b981",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: "4px",
                                    padding: "4px 8px",
                                    fontSize: "0.75rem",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                  }}
                                >
                                  ✓ Save
                                </button>
                                <button
                                  type="button"
                                  onClick={handleCancelEdit}
                                  title="Cancel"
                                  style={{
                                    background: "#6b7280",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: "4px",
                                    padding: "4px 8px",
                                    fontSize: "0.75rem",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                  }}
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <div style={{ display: "inline-flex", gap: "8px", alignItems: "center", justifyContent: "center" }}>
                                <InvEditBtn size={16} onClick={() => handleStartEdit(idx, item.transfer_quantity)} title="Edit transfer quantity" />
                                <InvDeleteBtn size={16} onClick={() => handleRemoveItem(idx)} title="Remove item" />
                              </div>
                            )}
                          </ATd>
                        </tr>
                      ))}
                    </tbody>
                  </AddedItemsTable>
                </div>
              )}

              {/* ── NEW: Remarks Field ────────────────────────────────────── */}
              <div style={{ marginBottom: 22 }}>
                <SectionTitle>📝 Remarks</SectionTitle>
                <Textarea
                  className={remarksTouched && !remarks.trim() ? "error" : ""}
                  value={remarks}
                  onChange={(e) => { setRemarks(e.target.value); setRemarksTouched(true); }}
                  placeholder="Enter remarks for this stock transfer… (required)"
                />
                {remarksTouched && !remarks.trim() && (
                  <RequiredNote>⚠ Remarks are required before saving.</RequiredNote>
                )}
              </div>

              <ButtonContainer>
                <Button secondary type="button" onClick={handleCancelForm} disabled={isSaving}>Cancel</Button>
                <Button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  style={{ opacity: isSaving ? 0.7 : 1, cursor: isSaving ? "not-allowed" : "pointer" }}
                >
                  {isSaving ? "Saving..." : "💾 Save Transfer"}
                </Button>
              </ButtonContainer>

            </FormPanelBody>
          </FormPanel>
        )}

        {/* List Direction & Source/Destination Tabs */}
        <ListTabContainer>
          <ListTabBtn
            type="button"
            $active={activeListTab === "created"}
            onClick={() => {
              setActiveListTab("created");
              setFilterOutlet("ALL");
              setPage(1);
            }}
          >
            📤 Created by Me
            <ListTabBadge $active={activeListTab === "created"}>
              {createdCount}
            </ListTabBadge>
          </ListTabBtn>

          <ListTabBtn
            type="button"
            $active={activeListTab === "requested"}
            onClick={() => {
              setActiveListTab("requested");
              setFilterOutlet("ALL");
              setPage(1);
            }}
          >
            📥 Requested to Me
            <ListTabBadge $active={activeListTab === "requested"}>
              {requestedCount}
            </ListTabBadge>
          </ListTabBtn>

          <ListTabBtn
            type="button"
            $active={activeListTab === "all"}
            onClick={() => {
              setActiveListTab("all");
              setFilterOutlet("ALL");
              setPage(1);
            }}
          >
            📋 All Transfers
            <ListTabBadge $active={activeListTab === "all"}>
              {createdCount + requestedCount}
            </ListTabBadge>
          </ListTabBtn>
        </ListTabContainer>

        {/* Top Toolbar */}
        <InvTopToolbar
          pageSize={pageSize}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setPage(1);
          }}
          search={searchQ}
          onSearchChange={(val) => {
            setSearchQ(val);
            setPage(1);
          }}
          searchPlaceholder="Search ref no, medicine, batch, outlet, status..."
          fromDate={filterFromDate}
          toDate={filterToDate}
          onFromDateChange={(val) => {
            setFilterFromDate(val);
            setPage(1);
          }}
          onToDateChange={(val) => {
            setFilterToDate(val);
            setPage(1);
          }}
          totalRecords={totalCount}
          customFilters={
            <>
              <InvNativeSelect
                value={filterOutlet}
                onChange={(e) => {
                  setFilterOutlet(e.target.value);
                  setPage(1);
                }}
                title={
                  activeListTab === "requested"
                    ? "Filter by Source (From Outlet)"
                    : activeListTab === "created"
                    ? "Filter by Destination (To Outlet / Dept)"
                    : "Filter by Outlet / Dept"
                }
              >
                <option value="ALL">
                  {activeListTab === "requested"
                    ? "All Sources"
                    : activeListTab === "created"
                    ? "All Destinations"
                    : "All Outlets"}
                </option>
                <option value="OLET006">{DRUG_PURCHASE_LABEL}</option>
                {outlets
                  .filter((o) => o.outlet_code !== "OLET006")
                  .map((o) => (
                    <option key={o.outlet_code} value={o.outlet_code}>
                      {o.outlet_name}
                    </option>
                  ))}
                {stockDepartments.map((d) => (
                  <option key={d.department_id} value={d.department_id}>
                    {d.department_name}
                  </option>
                ))}
              </InvNativeSelect>

              <InvNativeSelect
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setPage(1);
                }}
                title="Filter by Status"
              >
                <option value="ALL">All Status</option>
                <option value="Draft">Draft (Pending)</option>
                <option value="Verified">Verified</option>
                <option value="Rejected">Rejected</option>
              </InvNativeSelect>
            </>
          }
        />

        {/* Transfer Records Table */}
        <div style={{ padding: "0 26px 28px" }}>
          <SectionTitle style={{ marginTop: 16 }}>
            {activeListTab === "requested"
              ? "📥 Transfers Requested to Me"
              : activeListTab === "created"
              ? "📤 Transfers Created by Me"
              : "📋 All Transfer Records"
            } — {getOutletName(outletCode)}
            <span style={{
              background: "#e5e7eb", color: "#6b7280",
              fontSize: "0.75rem", padding: "2px 10px", borderRadius: 12, fontWeight: 600,
            }}>
              {totalCount}
            </span>
          </SectionTitle>

          <TableWrapper>
            {loading ? (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#6b7280" }}>
                ⏳ Loading transfer records...
              </div>
            ) : (
              <Table>
                <thead>
                  <tr>
                    <Th>#</Th>
                    <Th>Direction</Th>
                    <Th>Status</Th>
                    <Th>Date</Th>
                    <Th>Ref No</Th>
                    <Th>From</Th>
                    <Th>To</Th>
                    <Th>Items</Th>
                    <Th>Remarks</Th>
                    <Th>Verified Info</Th>
                    <Th style={{ textAlign: "center" }}>Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {transfers.length === 0 ? (
                    <Tr>
                      <Td colSpan="11" style={{ textAlign: "center", color: "#9ca3af", padding: "32px 0" }}>
                        📭 No transfer records found
                      </Td>
                    </Tr>
                  ) : (
                    transfers.map((t, idx) => {
                      const status = t.is_verified || "Draft";
                      const items  = Array.isArray(t.items) ? t.items : [];
                      const isIncoming = isIncomingTransfer(t);
                      return (
                        <Tr key={t.transfer_ref_number || t.id || idx}>
                          <Td style={{ color: "#6b7280", fontSize: "0.8rem" }}>
                            {(page - 1) * pageSize + idx + 1}
                          </Td>
                          <Td>
                            <DirectionBadge $isIncoming={isIncoming}>
                              {isIncoming ? "📥 Requested" : "📤 Created"}
                            </DirectionBadge>
                          </Td>
                          <Td>
                            <StatusBadge $status={status}>{status}</StatusBadge>
                          </Td>
                          <Td style={{ color: "#374151" }}>
                            {t.created_date
                              ? new Date(t.created_date).toLocaleDateString("en-GB")
                              : "-"}
                          </Td>
                          <Td style={{ fontWeight: 700, color: "#0d9488", fontFamily: "monospace" }}>
                            {t.transfer_ref_number}
                          </Td>
                          <Td style={{ fontWeight: isIncoming ? 700 : 400, color: isIncoming ? "#0284c7" : "inherit" }}>
                            {getOutletName(t.from_outlet ?? t.outlet_code)}
                          </Td>
                          <Td style={{ fontWeight: !isIncoming ? 700 : 400, color: !isIncoming ? "#b45309" : "inherit" }}>
                            {getOutletName(t.to_outlet)}
                          </Td>
                          <Td>
                            <span style={{ color: "#6b7280", fontSize: "0.82rem" }}>
                              {items.length} item{items.length !== 1 ? "s" : ""}
                            </span>
                          </Td>

                          {/* ── NEW: Remarks column ────────────────────────── */}
                          <Td style={{ maxWidth: 180 }}>
                            {t.remarks ? (
                              <span style={{
                                fontSize: "0.8rem", color: "#374151",
                                display: "-webkit-box", WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical", overflow: "hidden",
                              }} title={t.remarks}>
                                {t.remarks}
                              </span>
                            ) : (
                              <span style={{ color: "#d1d5db", fontSize: "0.78rem" }}>—</span>
                            )}
                          </Td>

                          {/* ── NEW: Approved / Rejected Info column ──────── */}
                          <Td style={{ minWidth: 160 }}>
                            {(status === "Approved" || status === "Verified") && (
                              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                                {t.approved_by && (
                                  <InfoChip $color="#166534" $bg="#dcfce7" $border="#86efac">
                                    ✔ {t.approved_by}
                                  </InfoChip>
                                )}
                                {t.approved_date && (
                                  <span style={{ fontSize: "0.72rem", color: "#6b7280" }}>
                                    {fmtDateTime(t.approved_date)}
                                  </span>
                                )}
                              </div>
                            )}
                            {status === "Rejected" && (
                              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                                {t.rejected_by && (
                                  <InfoChip $color="#991b1b" $bg="#fee2e2" $border="#fca5a5">
                                    ✕ {t.rejected_by}
                                  </InfoChip>
                                )}
                                {t.rejected_date && (
                                  <span style={{ fontSize: "0.72rem", color: "#6b7280" }}>
                                    {fmtDateTime(t.rejected_date)}
                                  </span>
                                )}
                                {t.rejected_reason && (
                                  <span style={{
                                    fontSize: "0.75rem", color: "#991b1b",
                                    background: "#fff1f2", border: "1px solid #fecaca",
                                    borderRadius: 4, padding: "2px 6px",
                                    display: "-webkit-box", WebkitLineClamp: 2,
                                    WebkitBoxOrient: "vertical", overflow: "hidden",
                                  }} title={t.rejected_reason}>
                                    {t.rejected_reason}
                                  </span>
                                )}
                              </div>
                            )}
                            {status === "Draft" && (
                              <span style={{ color: "#d1d5db", fontSize: "0.78rem" }}>—</span>
                            )}
                          </Td>

                          <Td style={{ textAlign: "center", whiteSpace: "nowrap" }}>
                            <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                              {status === "Draft" && canApprove(t) && (
                                <button
                                  type="button"
                                  onClick={() => handleApproveClick(t)}
                                  style={{
                                    padding: "5px 12px",
                                    borderRadius: 6,
                                    border: "1px solid #16a34a",
                                    background: "#dcfce7",
                                    color: "#166534",
                                    fontSize: "0.78rem",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 5,
                                    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                                  }}
                                  title="Verify and receive this stock transfer"
                                >
                                  ✔ Verify Stock
                                </button>
                              )}
                              <InvDropBtn onClick={(e) => openMenu(e, t.transfer_ref_number || t.transfer_number)} title="Actions">
                                ⋮
                              </InvDropBtn>
                            </div>
                          </Td>
                        </Tr>
                      );
                    })
                  )}
                </tbody>
              </Table>
            )}
          </TableWrapper>

          <InvPagination
            page={page}
            totalPages={totalPages}
            pageSize={pageSize}
            totalCount={totalCount}
            onPageChange={(p) => setPage(p)}
          />
        </div>

      </Container>

      {/* ── Verify Confirm Modal ─────────────────────────────────────────── */}
      {confirmModal?.type === "approve" && (
        <ConfirmModal
          title="✔ Verify Stock Transfer"
          message={`Verify ${confirmModal.transfer.transfer_ref_number}? Stock will be transferred to ${getOutletName(confirmModal.transfer.to_outlet)} and cannot be undone.`}
          confirmLabel="Verify"
          confirmColor="#16a34a"
          onConfirm={handleApproveConfirm}
          onClose={() => setConfirmModal(null)}
        />
      )}

      {/* Print Slip Modal */}
      {printSlip && (
        <PrintSlipModal
          slip={printSlip}
          getOutletName={getOutletName}
          onClose={() => setPrintSlip(null)}
          HmsBaseUrl={HmsBaseUrl}
        />
      )}

      {/* ══ Action Dropdown (Admission / PO style) ══ */}
      {menuOpenId && (() => {
        const transfer = transfers.find((t) => (t.transfer_ref_number || t.transfer_number) === menuOpenId);
        if (!transfer) return null;
        const status = transfer.is_verified || "Draft";
        const isDraft = status === "Draft";
        return (
          <InvDropMenu {...menuPos}>
            <InvMenuItem onClick={() => { closeMenu(); setPrintSlip(transfer); }}>
              🖨️ Print Transfer
            </InvMenuItem>
            {isDraft && canApprove(transfer) && (
              <InvMenuItem $success onClick={() => { closeMenu(); handleApproveClick(transfer); }}>
                ✔ Verify Stock
              </InvMenuItem>
            )}
          </InvDropMenu>
        );
      })()}

    </PageWrapper>
  );
};

export default StockTransfer;