import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  memo,
} from "react";
import { useNavigate } from "react-router-dom";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import styled from "styled-components";
import ReactSelect, { components } from "react-select";
import * as XLSX from "xlsx";
import apiRequest from "../../Auth/apiRequest";
import { toast } from "react-toastify";
import PrintModal from "./PrintModal"; // ← fast in-page print modal (shared with InvestigationBilling)
import {
  PageWrapper,
  FormRow,
  InputWrapper,
  Label,
  Input,
  Select,
  Button,
  Table,
  Th,
  Td,
  Tr,
  TableWrapper,
  colors,
} from "../GlobalStyles";

// ─── Performance tuning ───────────────────────────────────────────────────────
const ROW_CHUNK = 100; // rows rendered per "page" while scrolling
const SEARCH_DEBOUNCE_MS = 300; // wait before filtering on keystrokes

const sortOptionsAlphabetically = (options) =>
  [...options].sort((a, b) =>
    String(a?.label || "")
      .trim()
      .localeCompare(String(b?.label || "").trim(), undefined, {
        numeric: true,
        sensitivity: "base",
      }),
  );

const prioritizePrefixOptions = (options, query) => {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return options;
  return [...options].sort((a, b) => {
    const aStarts = String(a?.label || "").trim().toLowerCase().startsWith(q) ? 0 : 1;
    const bStarts = String(b?.label || "").trim().toLowerCase().startsWith(q) ? 0 : 1;
    return aStarts - bStarts;
  });
};

const labelFilterOption = (option, inputValue) => {
  const q = String(inputValue || "").trim().toLowerCase();
  if (!q) return true;
  return String(option?.label || "").trim().toLowerCase().includes(q);
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
export const isBillDeleted = (bill) =>
  Boolean(
    bill &&
    (bill.is_active === false ||
      bill.is_deleted === true ||
      bill.paymentStatus === "Deleted" ||
      (bill.is_delete_requested && bill.is_approved === true)),
  );

export const isBillDeletePending = (bill) =>
  Boolean(
    bill &&
    (bill.is_delete_requested || bill.paymentStatus === "Delete Initiated") &&
    !isBillDeleted(bill) &&
    bill.is_approved !== true,
  );

export const isBillRefundInitiated = (bill) =>
  Boolean(
    bill &&
    !isBillDeleted(bill) &&
    !isBillDeletePending(bill) &&
    ((Array.isArray(bill.refunds) &&
      bill.refunds.some((r) => !r.is_approved)) ||
      bill.paymentStatus === "Sales Refund Initiated"),
  );

export const isBillPartiallyRefunded = (bill) =>
  Boolean(
    bill &&
    !isBillDeleted(bill) &&
    !isBillDeletePending(bill) &&
    !isBillRefundInitiated(bill) &&
    (bill.paymentStatus === "Partially Refunded" ||
      (Array.isArray(bill.refunds) &&
        bill.refunds.length > 0 &&
        bill.refunds.every((r) => r.is_approved === true) &&
        !bill.is_fully_refunded &&
        Array.isArray(bill.item) &&
        bill.item.length > 0)),
  );

export const isBillRefunded = (bill) =>
  Boolean(
    bill &&
    !isBillDeleted(bill) &&
    !isBillDeletePending(bill) &&
    !isBillRefundInitiated(bill) &&
    !isBillPartiallyRefunded(bill) &&
    ((Array.isArray(bill.refunds) &&
      bill.refunds.length > 0 &&
      bill.refunds.every((r) => r.is_approved === true)) ||
      bill.is_fully_refunded ||
      bill.paymentStatus === "Sales Refunded" ||
      bill.paymentStatus === "Sales Returned"),
  );

export const isPackageBill = (bill) =>
  Boolean(
    bill &&
      (bill.package_id ||
        String(bill.billTypeNo || "").trim().toUpperCase() === "PACK" ||
        String(bill.billType || "").trim().toUpperCase() === "PACK" ||
        String(bill.bill_name || "").trim().toUpperCase().includes("PACK")),
  );

const getPackageRefundAmount = (bill) => {
  if (!bill) return 0;
  if (
    bill.finalPrice !== undefined &&
    bill.finalPrice !== null &&
    bill.finalPrice !== "" &&
    !isNaN(parseFloat(bill.finalPrice))
  ) {
    return Math.max(0, parseFloat(bill.finalPrice));
  }
  const tot = parseFloat(bill.total || 0);
  const disc = parseFloat(bill.discount || 0);
  return Math.max(0, tot - disc);
};

export const getBillStatus = (bill) => {
  if (isBillDeleted(bill)) return "Deleted";
  if (isBillDeletePending(bill)) return "Delete Initiated";
  if (isBillRefundInitiated(bill)) return "Sales Refund Initiated";
  if (isBillPartiallyRefunded(bill)) return "Partially Refunded";
  if (isBillRefunded(bill)) return "Sales Refunded";
  return bill.paymentStatus || "Unknown";
};

export const getPaymentMode = (bill) => {
  if (!bill) return "—";
  const raw =
    bill.payment_method ||
    bill.payment_details?.method ||
    bill.paymentMethod ||
    "";
  const str = String(raw).trim().toLowerCase();
  if (str === "multiple payment" || str === "multiple") return "Multiple";
  if (str === "cash") return "Cash";
  if (str === "card") return "Card";
  if (str === "credit") return "Credit";
  if (str === "cheque") return "Cheque";
  if (str === "online" || str === "upi") return "Online";
  if (!raw) return "—";
  return raw.charAt(0).toUpperCase() + raw.slice(1);
};

export const getPaymentBreakdownText = (bill) => {
  if (!bill) return "";
  const breakdown = bill.payment_details?.breakdown;
  if (Array.isArray(breakdown) && breakdown.length > 0) {
    return breakdown
      .map(
        (b) =>
          `${String(b.method || "").toUpperCase()}: ₹${parseFloat(
            b.Paid_amount || 0,
          ).toFixed(2)}${b["Card Machine"] ? ` (${b["Card Machine"]})` : ""}`,
      )
      .join(", ");
  }
  if (bill.payment_details?.["Card Machine"]) {
    return `Machine: ${bill.payment_details["Card Machine"]}`;
  }
  return "";
};

// A delete request also sets is_approved=false on the backend, so the edit
// flags must ignore bills that are in "delete requested" state.
const hasEditActivity = (bill) =>
  !isBillDeletePending(bill) &&
  !isBillDeleted(bill) &&
  ((Array.isArray(bill.history) && bill.history.length > 0) ||
    bill.is_approved === false);

const fmtName = (s, f, m, l) =>
  `${s || ""} ${f || ""} ${m ? m + " " : ""}${l || ""}`.trim();

// One shared Intl formatter + a small cache. Creating a new formatter via
// toLocaleString() for every row on every render was a major slowdown.
const BILL_DATE_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});
const billDateCache = new Map();

const formatBillDate = (dateStr) => {
  if (!dateStr) return "";
  const key = String(dateStr);
  const cached = billDateCache.get(key);
  if (cached !== undefined) return cached;
  const normalized = key.endsWith("Z") || key.includes("+") ? key : key + "Z";
  const d = new Date(normalized);
  const out = isNaN(d.getTime())
    ? "INVALID DATE"
    : BILL_DATE_FORMATTER.format(d).toUpperCase();
  if (billDateCache.size > 20000) billDateCache.clear();
  billDateCache.set(key, out);
  return out;
};

// Pre-computes everything the client-side filters need, once per fetch,
// instead of on every keystroke for every bill.
const buildBillMeta = (bill) => ({
  fullName: [bill.salutation, bill.firstName, bill.middleName, bill.lastName]
    .filter(Boolean)
    .join(" ")
    .toLowerCase(),
  uhid: String(bill.uhid || "").toLowerCase(),
  ipNo: String(bill.ipNumber || "").toLowerCase(),
  investBillNo: String(bill.investBillNo || "").toLowerCase(),
  estBillNo: String(bill.EstBillNo || "").toLowerCase(),
  status: getBillStatus(bill).toLowerCase(),
  mode: getPaymentMode(bill).toLowerCase(),
  billType: String(bill.bill_type ?? ""),
});

// ─── Page Layout ──────────────────────────────────────────────────────────────

const PageContainer = styled(PageWrapper)`
  background: #f0f2f5;
  padding: 12px;
`;

const ContentCard = styled.div`
  background: white;
  border-radius: 8px;
  padding: 10px 14px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  margin-bottom: 8px;
`;

const HeaderContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
`;

const PageTitle = styled.h1`
  font-size: 1rem;
  font-weight: 700;
  color: ${colors.primary};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  border-bottom: 2px solid ${colors.primary};
  padding-bottom: 6px;
`;

const BackButton = styled(Button)`
  background: ${colors.primary};
  font-size: 0.78rem;
  padding: 5px 12px;
  &:hover {
    background: ${colors.primaryDark};
  }
`;

// ─── Filters ──────────────────────────────────────────────────────────────────

const FilterGrid = styled(FormRow)`
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  margin-bottom: 10px;
`;

const RadioGroup = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  margin-top: 2px;
`;

const RadioLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  font-size: 0.78rem;
  color: ${colors.textMain};
  input {
    cursor: pointer;
    width: 14px;
    height: 14px;
    accent-color: ${colors.primary};
  }
`;

const StyledDatePicker = styled(DatePicker)`
  width: 100%;
  height: 28px;
  .ant-picker-input input {
    font-size: 0.78rem;
    padding: 0 6px;
  }
  &.ant-picker {
    border: 1px solid ${colors.border};
    border-radius: 6px;
    padding: 0 6px;
    height: 28px;
    &:hover,
    &.ant-picker-focused {
      border-color: ${colors.primary};
      box-shadow: 0 0 0 2px rgba(13, 148, 136, 0.1);
    }
  }
`;

const searchableSelectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: "28px",
    height: "28px",
    fontSize: "0.78rem",
    borderRadius: "6px",
    borderColor: state.isFocused ? colors.primary : colors.border,
    boxShadow: state.isFocused ? `0 0 0 2px rgba(13, 148, 136, 0.1)` : "none",
    "&:hover": {
      borderColor: colors.primary,
    },
    backgroundColor: "#ffffff",
    cursor: "pointer",
  }),
  valueContainer: (base) => ({
    ...base,
    padding: "0 6px",
    height: "28px",
  }),
  input: (base) => ({
    ...base,
    margin: 0,
    padding: 0,
    fontSize: "0.78rem",
    color: colors.textMain,
  }),
  indicatorsContainer: (base) => ({
    ...base,
    height: "28px",
  }),
  dropdownIndicator: (base) => ({
    ...base,
    padding: "2px 4px",
    svg: {
      width: "14px",
      height: "14px",
    },
  }),
  clearIndicator: (base) => ({
    ...base,
    padding: "2px 4px",
    svg: {
      width: "14px",
      height: "14px",
    },
  }),
  menu: (base) => ({
    ...base,
    fontSize: "0.78rem",
    zIndex: 99999,
  }),
  menuPortal: (base) => ({
    ...base,
    zIndex: 99999,
  }),
  option: (base, state) => ({
    ...base,
    padding: "5px 10px",
    backgroundColor: state.isSelected
      ? colors.primary
      : state.isFocused
        ? "#f0fdfa"
        : "transparent",
    color: state.isSelected ? "#ffffff" : colors.textMain,
    cursor: "pointer",
  }),
  placeholder: (base, state) => ({
    ...base,
    margin: 0,
    fontSize: "0.78rem",
    color: state.isFocused ? "#cbd5e1" : "#6b7280",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  }),
  singleValue: (base) => ({
    ...base,
    margin: 0,
    fontSize: "0.78rem",
    color: colors.textMain,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  }),
};

const CheckboxOption = (props) => {
  return (
    <components.Option {...props}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          cursor: "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={props.isSelected}
          onChange={() => null}
          style={{
            cursor: "pointer",
            width: "14px",
            height: "14px",
            accentColor: colors.primary,
          }}
        />
        <span>{props.label}</span>
      </div>
    </components.Option>
  );
};

const multiSearchableSelectStyles = {
  ...searchableSelectStyles,
  menu: (base) => ({
    ...base,
    minWidth: "260px",
    zIndex: 9999,
  }),
  control: (base, state) => ({
    ...searchableSelectStyles.control(base, state),
    height: "auto",
    minHeight: "28px",
  }),
  valueContainer: (base) => ({
    ...base,
    padding: "2px 6px",
    height: "auto",
    minHeight: "28px",
    display: "flex",
    flexWrap: "wrap",
    gap: "2px",
  }),
  option: (base, state) => ({
    ...base,
    padding: "6px 10px",
    backgroundColor: state.isFocused ? "#f0fdfa" : "transparent",
    color: colors.textMain,
    cursor: "pointer",
    ":active": {
      backgroundColor: "#e0f2fe",
    },
  }),
  multiValue: (base) => ({
    ...base,
    backgroundColor: "#e0f2fe",
    borderRadius: "4px",
    margin: "1px",
    fontSize: "0.74rem",
  }),
  multiValueLabel: (base) => ({
    ...base,
    color: "#0369a1",
    fontWeight: 600,
    padding: "1px 4px",
  }),
  multiValueRemove: (base) => ({
    ...base,
    color: "#0369a1",
    ":hover": {
      backgroundColor: "#bae6fd",
      color: "#0284c7",
    },
  }),
};

// ─── Table extras ─────────────────────────────────────────────────────────────

const ActionGroup = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 4px;
`;

const ActionIcon = styled.span`
  cursor: pointer;
  font-size: 1rem;
  transition: transform 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 4px;
  &:hover {
    transform: scale(1.15);
    background: #f0f0f0;
  }
`;

const PrintIconBtn = styled.span`
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 4px;
  color: ${colors.primary};
  transition: transform 0.2s;
  &:hover {
    transform: scale(1.15);
    background: #f0f0f0;
  }
`;

const PrintSVG = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6 9 6 2 18 2 18 9" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" />
  </svg>
);
const ViewIcon = styled(ActionIcon)`
  color: #7c3aed;
`;
const EditIcon = styled(ActionIcon)`
  color: ${({ $disabled }) => ($disabled ? "#ccc" : colors.secondary)};
  opacity: ${({ $disabled }) => ($disabled ? 0.45 : 1)};
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  pointer-events: auto;
`;

const DeleteIcon = styled(ActionIcon)`
  color: ${({ $disabled }) => ($disabled ? "#ccc" : colors.danger)};
  opacity: ${({ $disabled }) => ($disabled ? 0.45 : 1)};
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  pointer-events: auto;
`;
const RefundIcon = styled(ActionIcon)`
  color: ${({ $disabled }) => ($disabled ? "#ccc" : "#0891b2")};
  opacity: ${({ $disabled }) => ($disabled ? 0.45 : 1)};
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  pointer-events: auto;
`;

const ItemCheckRow = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 10px;
  border: 1px solid
    ${({ $checked }) => ($checked ? colors.primary : colors.border)};
  border-radius: 6px;
  cursor: pointer;
  transition:
    border-color 0.15s,
    background 0.15s;
  background: ${({ $checked }) =>
    $checked ? "rgba(13,148,136,0.06)" : "white"};

  input[type="checkbox"] {
    width: 15px;
    height: 15px;
    accent-color: ${colors.primary};
    cursor: pointer;
    flex-shrink: 0;
  }
`;

const ItemInfo = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const ItemName = styled.span`
  font-size: 0.8rem;
  font-weight: 600;
  color: ${colors.textMain};
`;

const ItemMeta = styled.span`
  font-size: 0.72rem;
  color: ${colors.textMuted};
`;

const ItemPrice = styled.span`
  font-size: 0.82rem;
  font-weight: 700;
  color: ${colors.primary};
  white-space: nowrap;
`;

const RefundSummaryBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 10px;
  border-radius: 6px;
  background: ${colors.primary}15;
  border: 1px solid ${colors.primary}40;
  font-size: 0.8rem;
  font-weight: 600;
  color: ${colors.textMain};
  margin-top: 2px;
`;

const RefundTotal = styled.span`
  font-size: 0.88rem;
  font-weight: 700;
  color: ${colors.primary};
`;

const SelectAllRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  color: ${colors.textMuted};
  padding-bottom: 4px;
  border-bottom: 1px solid ${colors.border};
  margin-bottom: 2px;

  input[type="checkbox"] {
    width: 14px;
    height: 14px;
    accent-color: ${colors.primary};
    cursor: pointer;
  }
`;

const ConfirmRefundBtn = styled(Button)`
  background: #0891b2;
  font-size: 0.78rem;
  padding: 5px 14px;
  &:hover {
    background: #0e7490;
  }
  &:disabled {
    background: #ccc;
    cursor: not-allowed;
  }
`;

// ─── Summary Toolbar & Action Buttons ─────────────────────────────────────────

const SummaryToolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  background: #f8fafc;
  border: 1px solid ${colors.border};
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 12px;
`;

const SummaryStats = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
`;

const StatCard = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  background: ${({ $primary }) => ($primary ? "#f0fdfa" : "#ffffff")};
  border: 1px solid
    ${({ $primary }) => ($primary ? colors.primary : colors.border)};
  padding: 6px 14px;
  border-radius: 6px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
`;

const StatLabel = styled.span`
  font-size: 0.74rem;
  font-weight: 600;
  color: ${colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const StatValue = styled.span`
  font-size: 0.96rem;
  font-weight: 700;
  color: ${({ $primary }) => ($primary ? colors.primary : colors.textMain)};
`;

const ActionButtonsGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ExportExcelBtn = styled(Button)`
  background: #16a34a;
  color: #ffffff;
  font-size: 0.78rem;
  font-weight: 600;
  padding: 6px 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  border: none;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s ease;
  &:hover {
    background: #15803d;
  }
`;

const ClearFiltersBtn = styled(Button)`
  background: #f1f5f9;
  color: #334155;
  font-size: 0.78rem;
  font-weight: 600;
  padding: 6px 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1px solid #cbd5e1;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s ease;
  &:hover {
    background: #e2e8f0;
    color: #0f172a;
    border-color: #94a3b8;
  }
`;

const PrintReportBtn = styled(Button)`
  background: #4f46e5;
  color: #ffffff;
  font-size: 0.78rem;
  font-weight: 600;
  padding: 6px 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  border: none;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s ease;
  &:hover {
    background: #4338ca;
  }
`;

const LoadMoreBtn = styled.button`
  margin-left: 8px;
  background: #f0fdfa;
  border: 1px solid ${colors.primary};
  color: ${colors.primary};
  border-radius: 4px;
  padding: 2px 10px;
  font-size: 0.74rem;
  font-weight: 600;
  cursor: pointer;
  &:hover {
    background: #ccfbf1;
  }
`;

// ─── Frozen-column table ──────────────────────────────────────────────────────
// border-collapse:separate is required for position:sticky to work on td/th.

const FrozenTableWrapper = styled.div`
  overflow-x: auto;
  overflow-y: auto;
  max-height: 65vh;
  border-radius: 6px;
  border: 1px solid ${colors.border};

  table {
    border-collapse: separate;
    border-spacing: 0;
    width: max-content;
    min-width: 100%;
  }
`;

const COL = {
  slNo: { width: 50, left: 0 },
  dateTime: { width: 170, left: 50 },
  billNo: { width: 145, left: 220 },
  uhid: { width: 115, left: 365 },
  ipNo: { width: 90, left: 480 },
  patientName: { width: 180, left: 570 },
};

const TOTAL_COLUMNS = 17;

const frozenShadow = `
  &::after {
    content: "";
    position: absolute;
    top: 0; right: -6px;
    width: 6px; height: 100%;
    background: linear-gradient(to right, rgba(0,0,0,0.09), transparent);
    pointer-events: none;
  }
`;

const StickyTh = styled(Th)`
  position: sticky;
  top: 0;
  left: ${({ $left }) => $left}px;
  min-width: ${({ $width }) => $width}px;
  z-index: 4;
  background: ${colors.tabBg || "#f1f5f9"};
  white-space: nowrap;
  border-right: 1px solid ${colors.border};
  ${({ $last }) => ($last ? frozenShadow : "")}
`;

const ScrollableTh = styled(Th)`
  position: sticky;
  top: 0;
  z-index: 2;
  background: ${colors.tabBg || "#f1f5f9"};
`;

const StickyTd = styled(Td)`
  position: sticky;
  left: ${({ $left }) => $left}px;
  min-width: ${({ $width }) => $width}px;
  z-index: 2;
  background: white;
  white-space: nowrap;
  border-right: 1px solid ${colors.border};
  ${({ $last }) => ($last ? frozenShadow : "")}
`;

const StickyTdAlt = styled(StickyTd)`
  tr:hover & {
    background: ${colors.rowHover || "#f8fafc"};
  }
`;

const RemarksTh = styled(Th)`
  min-width: 240px;
`;

const RemarksTd = styled(Td)`
  min-width: 240px;
  max-width: 320px;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.5;
  font-size: 0.76rem;
  color: ${colors.textMuted};
  vertical-align: top;
  padding-top: 6px;
`;

const RemarksScrollableTh = styled(RemarksTh)`
  position: sticky;
  top: 0;
  z-index: 2;
  background: ${colors.tabBg || "#f1f5f9"};
`;

// ─── Modals ───────────────────────────────────────────────────────────────────

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalBox = styled.div`
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 560px;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.18);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  background: ${colors.primary};
  color: white;
`;

const ModalTitle = styled.span`
  font-size: 0.85rem;
  font-weight: 600;
`;

const ModalClose = styled.button`
  background: none;
  border: none;
  color: white;
  font-size: 1.2rem;
  cursor: pointer;
  line-height: 1;
  padding: 0;
  &:hover {
    opacity: 0.8;
  }
`;

const ModalBody = styled.div`
  padding: 12px;
  overflow-y: auto;
  flex: 1;
`;

const ModalTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.78rem;
`;

const ModalTh = styled.th`
  background: ${colors.tabBg};
  padding: 6px 8px;
  text-align: left;
  font-weight: 600;
  color: ${colors.textMain};
  border-bottom: 2px solid ${colors.border};
  font-size: 0.72rem;
  white-space: nowrap;
`;

const ModalTd = styled.td`
  padding: 5px 8px;
  border-bottom: 1px solid ${colors.border};
  color: ${colors.textMain};
`;

const ModalTotalRow = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 8px 4px 0;
  font-size: 0.82rem;
  font-weight: 600;
  color: ${colors.textMain};
  border-top: 1px solid ${colors.border};
  margin-top: 4px;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 2rem;
  color: ${colors.textMuted};
  font-size: 0.82rem;
  &::before {
    content: "📭";
    font-size: 2.5rem;
    display: block;
    margin-bottom: 8px;
  }
`;

// ─── Remarks edit modal ───────────────────────────────────────────────────────

const RemarksModalBox = styled(ModalBox)`
  max-width: 420px;
  max-height: unset;
`;

const RemarksModalBody = styled(ModalBody)`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;
const RefundModalBox = styled(ModalBox)`
  max-width: 600px;
`;

const RefundModalBody = styled(ModalBody)`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const RemarksTextarea = styled.textarea`
  width: 100%;
  min-height: 90px;
  resize: vertical;
  border: 1px solid ${({ $error }) => ($error ? colors.danger : colors.border)};
  border-radius: 6px;
  padding: 7px 10px;
  font-size: 0.82rem;
  color: ${colors.textMain};
  font-family: inherit;
  line-height: 1.5;
  box-sizing: border-box;
  &:focus {
    outline: none;
    border-color: ${({ $error }) => ($error ? colors.danger : colors.primary)};
    box-shadow: 0 0 0 2px
      ${({ $error }) =>
    $error ? "rgba(239,68,68,0.12)" : "rgba(13,148,136,0.1)"};
  }
`;

const ErrorText = styled.span`
  font-size: 0.74rem;
  color: ${colors.danger};
  margin-top: -6px;
`;

const RemarksModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 10px 14px;
  border-top: 1px solid ${colors.border};
`;

const CancelBtn = styled(Button)`
  background: ${colors.textMuted};
  font-size: 0.78rem;
  padding: 5px 14px;
  &:hover {
    background: #475569;
  }
`;

const ConfirmBtn = styled(Button)`
  background: ${colors.secondary};
  font-size: 0.78rem;
  padding: 5px 14px;
  &:hover {
    background: #d97706;
  }
`;
const RefundHistoryIconBtn = styled.span`
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 4px;
  color: #7c3aed;
  transition: transform 0.2s;
  &:hover {
    transform: scale(1.15);
    background: #f0f0f0;
  }
`;
const RefundHistorySVG = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l4 2" />
  </svg>
);
// ─── Actions eye button + sticky Actions column ───────────────────────────────

const ActionsEyeBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 6px;
  border: 1.5px solid #99f6e4;
  background: rgba(13, 148, 136, 0.08);
  color: #0f766e;
  cursor: pointer;
  transition:
    transform 0.15s,
    background 0.15s;
  &:hover {
    transform: scale(1.1);
    background: rgba(13, 148, 136, 0.16);
  }
`;

const EyeSVG = ({ size = 16 }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const StickyActionsTh = styled(ScrollableTh)`
  right: 0;
  z-index: 4;
  text-align: center;
  min-width: 80px;
  box-shadow: -4px 0 8px -4px rgba(15, 23, 42, 0.18);
`;

const StickyActionsTd = styled(Td)`
  position: sticky;
  right: 0;
  z-index: 2;
  background: white;
  text-align: center;
  min-width: 80px;
  box-shadow: -4px 0 8px -4px rgba(15, 23, 42, 0.18);
  tr:hover & {
    background: ${colors.rowHover || "#f8fafc"};
  }
`;

// ─── Actions modal ────────────────────────────────────────────────────────────

const ActionsInfoCard = styled.div`
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 10px 14px;
  margin-bottom: 14px;
`;

const ActionsInfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 8px 14px;
  font-size: 0.76rem;
  margin-top: 8px;
`;

const InfoLabel = styled.span`
  display: block;
  font-size: 0.66rem;
  font-weight: 600;
  text-transform: uppercase;
  color: ${colors.textMuted};
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 10px;
  border-radius: 20px;
  font-size: 0.68rem;
  font-weight: 700;
  background: ${({ $ok }) => ($ok ? "#f0fdf4" : "#fffbeb")};
  color: ${({ $ok }) => ($ok ? "#15803d" : "#b45309")};
  border: 1.5px solid ${({ $ok }) => ($ok ? "#86efac" : "#fde68a")};
`;

const ActionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 10px;
`;

const ActionTile = styled.button`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  text-align: left;
  border: 1.5px solid ${({ $border }) => $border};
  background: ${({ $bg }) => $bg};
  color: ${({ $color }) => $color};
  cursor: ${({ disabled }) => (disabled ? "not-allowed" : "pointer")};
  opacity: ${({ disabled }) => (disabled ? 0.6 : 1)};
  transition: transform 0.15s;
  &:hover:not(:disabled) {
    transform: translateY(-1px);
  }
`;

const ActionTileIcon = styled.div`
  width: 34px;
  height: 34px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.05rem;
  flex-shrink: 0;
  background: ${({ $bg }) => $bg};
  color: ${({ $color }) => $color};
`;

// ─── Memoized table row ───────────────────────────────────────────────────────
// Rows only re-render when their own bill object changes, so opening a modal,
// typing in a remarks box, etc. no longer re-renders the whole table.

const BillRow = memo(function BillRow({ bill, index, onOpenActions }) {
  return (
    <Tr>
      {/* ── Frozen body cells ── */}
      <StickyTd $left={COL.slNo.left} $width={COL.slNo.width}>
        {index + 1}
      </StickyTd>
      <StickyTd $left={COL.dateTime.left} $width={COL.dateTime.width}>
        {formatBillDate(bill.investBillDate || bill.EstBillDate)}
      </StickyTd>
      <StickyTd $left={COL.billNo.left} $width={COL.billNo.width}>
        <div>{bill.investBillNo || bill.EstBillNo}</div>

        {/* Edit badge — only show pending for Cash bills */}
        {hasEditActivity(bill) &&
          !isBillDeletePending(bill) &&
          !isBillDeleted(bill) &&
          (bill.is_approved === true ? (
            <span
              title={`Approved by ${bill.approved_by_name || bill.approved_by || bill.approvedByName || ""}`}
              style={{
                display: "inline-block",
                fontSize: 10,
                background: "#dcfce7",
                color: "#166534",
                padding: "1px 5px",
                borderRadius: 4,
                fontWeight: 700,
                marginTop: 2,
              }}
            >
              ✓ Approved
            </span>
          ) : String(bill.paymentMethod || "").trim().toLowerCase() ===
            "cash" ? (
            <span
              title="Edited bill awaiting approval in Dept BUD Report"
              style={{
                display: "inline-block",
                fontSize: 10,
                background: "#fef3c7",
                color: "#b45309",
                padding: "1px 5px",
                borderRadius: 4,
                fontWeight: 700,
                marginTop: 2,
              }}
            >
              ⏳ Edit Pending
            </span>
          ) : null)}

        {/* Delete badge - only when delete is pending approval */}
        {isBillDeletePending(bill) && (
          <span
            style={{
              display: "inline-block",
              fontSize: 10,
              background: "#fee2e2",
              color: "#b91c1c",
              padding: "1px 5px",
              borderRadius: 4,
              fontWeight: 700,
              marginTop: 2,
            }}
          >
            🗑 Delete Initiated
          </span>
        )}

        {/* Refund Pending badge */}
        {bill.refunds &&
          bill.refunds.length > 0 &&
          bill.refunds.some((r) => !r.is_approved) && (
            <span
              title="Refund awaiting approval"
              style={{
                display: "inline-block",
                fontSize: 10,
                background: "#dbeafe",
                color: "#1e40af",
                padding: "1px 5px",
                borderRadius: 4,
                fontWeight: 700,
                marginTop: 2,
              }}
            >
              💸 Refund Pending
            </span>
          )}
      </StickyTd>
      <StickyTd $left={COL.uhid.left} $width={COL.uhid.width}>
        {bill.uhid}
      </StickyTd>
      <StickyTd $left={COL.ipNo.left} $width={COL.ipNo.width}>
        {bill.ipNumber}
      </StickyTd>
      <StickyTd
        $left={COL.patientName.left}
        $width={COL.patientName.width}
        $last
      >
        {fmtName(bill.salutation, bill.firstName, bill.middleName, bill.lastName)}
      </StickyTd>
      {/* ── Scrollable body cells ── */}
      <Td>
        {bill.age && bill.age_type ? `${bill.age}/${bill.age_type}` : "-"}
      </Td>
      <Td>{bill.roomNo}</Td>
      <Td>{bill.bill_name}</Td>
      <Td>₹ {bill.finalPrice}</Td>
      <Td>
        {(() => {
          const mode = getPaymentMode(bill);
          const breakdown = bill.payment_details?.breakdown;
          const bText = getPaymentBreakdownText(bill);
          return (
            <div title={bText || mode}>
              <span
                style={{
                  fontWeight: 600,
                  color:
                    mode === "Multiple"
                      ? "#0284c7"
                      : mode === "Cash"
                        ? "#16a34a"
                        : mode === "Card"
                          ? "#9333ea"
                          : colors.textMain,
                }}
              >
                {mode}
              </span>
              {mode === "Multiple" &&
                Array.isArray(breakdown) &&
                breakdown.length > 0 && (
                  <div
                    style={{
                      fontSize: "0.7rem",
                      color: colors.textMuted,
                      marginTop: 2,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {breakdown.map((b, i) => (
                      <span
                        key={i}
                        style={{
                          marginRight: 4,
                          display: "inline-block",
                          background: "#f1f5f9",
                          padding: "1px 4px",
                          borderRadius: 3,
                        }}
                      >
                        {String(b.method || "").toUpperCase()}: ₹
                        {parseFloat(b.Paid_amount || 0).toFixed(0)}
                      </span>
                    ))}
                  </div>
                )}
              {mode === "Card" && bill.payment_details?.["Card Machine"] && (
                <div
                  style={{
                    fontSize: "0.7rem",
                    color: colors.textMuted,
                    marginTop: 1,
                  }}
                >
                  {bill.payment_details["Card Machine"]}
                </div>
              )}
            </div>
          );
        })()}
      </Td>
      <Td>{bill.doctorName}</Td>
      <Td>{bill.created_by}</Td>
      <Td>
        {bill.history && bill.history.length > 0
          ? bill.history[bill.history.length - 1].modified_by || "—"
          : "—"}
      </Td>
      <RemarksTd>
        {bill.history && bill.history.length > 0
          ? bill.history.map((h, i) => (
            <div
              key={i}
              style={{
                marginBottom: i < bill.history.length - 1 ? 6 : 0,
              }}
            >
              <span
                style={{
                  fontWeight: 600,
                  color: colors.textMain,
                }}
              >
                {h.deleteRemarks || h.editRemarks || "—"}
              </span>
              {h.modified_by && (
                <span
                  style={{
                    display: "block",
                    fontSize: "0.7rem",
                    color: colors.textMuted,
                  }}
                >
                  by {h.modified_by} ·{" "}
                  {h.modified_date
                    ? new Date(h.modified_date + "Z").toLocaleDateString(
                      "en-IN",
                    )
                    : ""}
                </span>
              )}
            </div>
          ))
          : "—"}
      </RemarksTd>
      <Td>
        {isBillDeleted(bill) ? (
          <span
            style={{
              background: "#fee2e2",
              color: "#b91c1c",
              border: "1px solid #fca5a5",
              padding: "2px 8px",
              borderRadius: "4px",
              fontWeight: 700,
              fontSize: "0.75rem",
              display: "inline-block",
              whiteSpace: "nowrap",
            }}
          >
            🗑️ Deleted
          </span>
        ) : isBillDeletePending(bill) ? (
          <span
            style={{
              background: "#fffbeb",
              color: "#b45309",
              border: "1px solid #fde68a",
              padding: "2px 8px",
              borderRadius: "4px",
              fontWeight: 700,
              fontSize: "0.75rem",
              display: "inline-block",
              whiteSpace: "nowrap",
            }}
          >
            ⏳ Delete Initiated
          </span>
        ) : isBillRefundInitiated(bill) ? (
          <span
            style={{
              background: "#dbeafe",
              color: "#1e40af",
              border: "1px solid #93c5fd",
              padding: "2px 8px",
              borderRadius: "4px",
              fontWeight: 700,
              fontSize: "0.75rem",
              display: "inline-block",
              whiteSpace: "nowrap",
            }}
          >
            ⏳ Sales Refund Initiated
          </span>
        ) : isBillPartiallyRefunded(bill) ? (
          <span
            style={{
              background: "#ffedd5",
              color: "#c2410c",
              border: "1px solid #fdba74",
              padding: "2px 8px",
              borderRadius: "4px",
              fontWeight: 700,
              fontSize: "0.75rem",
              display: "inline-block",
              whiteSpace: "nowrap",
            }}
          >
            🔁 Partially Refunded
          </span>
        ) : isBillRefunded(bill) ? (
          <span
            style={{
              background: "#fef3c7",
              color: "#92400e",
              border: "1px solid #fcd34d",
              padding: "2px 8px",
              borderRadius: "4px",
              fontWeight: 700,
              fontSize: "0.75rem",
              display: "inline-block",
              whiteSpace: "nowrap",
            }}
          >
            🔁 Sales Refunded
          </span>
        ) : (
          bill.paymentStatus
        )}
      </Td>
      <StickyActionsTd>
        <ActionsEyeBtn
          type="button"
          title="View Actions"
          onClick={() => onOpenActions(bill)}
        >
          <EyeSVG />
        </ActionsEyeBtn>
      </StickyActionsTd>
    </Tr>
  );
});

// ─── Component ────────────────────────────────────────────────────────────────

const BillsReport = () => {
  const [estimateBills, setEstimateBills] = useState([]);
  const [filters, setFilters] = useState({
    billType: [],
    doctor: "",
    patientType: "ALL",
    status: "",
    paymentMode: "ALL",
  });
  const [billTypes, setBillTypes] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const paymentModeOptions = useMemo(
    () =>
      sortOptionsAlphabetically([
        { value: "ALL", label: "All Payment Modes" },
        { value: "Cash", label: "Cash" },
        { value: "Card", label: "Card" },
        { value: "Multiple", label: "Multiple" },
        { value: "Credit", label: "Credit" },
        { value: "Online", label: "Online" },
        { value: "Cheque", label: "Cheque" },
      ]),
    [],
  );

  const statusOptions = useMemo(
    () =>
      sortOptionsAlphabetically([
        { value: "Paid", label: "Paid" },
        { value: "Pending", label: "Pending" },
        { value: "Deleted", label: "Deleted" },
        { value: "Delete Initiated", label: "Delete Initiated" },
        { value: "Sales Refund Initiated", label: "Sales Refund Initiated" },
        { value: "Partially Refunded", label: "Partially Refunded" },
        { value: "Sales Refunded", label: "Sales Refunded" },
        { value: "Cancelled", label: "Cancelled" },
      ]),
    [],
  );

  const billTypeOptions = useMemo(() => {
    return sortOptionsAlphabetically(
      billTypes.map((b) => ({
        value: String(b.bill_type),
        label: String(b.bill_name || "").trim(),
      })),
    );
  }, [billTypes]);

  const doctorOptions = useMemo(() => {
    return sortOptionsAlphabetically([
      { value: "SELF", label: "SELF" },
      ...doctors.map((d) => ({
        value: String(d.employeeId),
        label: String(d.employeeName || "").trim(),
      })),
    ]);
  }, [doctors]);
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs());
  const [viewBill, setViewBill] = useState(null);
  const [remarksBill, setRemarksBill] = useState(null);
  const [remarksValue, setRemarksValue] = useState("");
  const [remarksError, setRemarksError] = useState(false);

  // Delete remarks modal state
  const [deleteBill, setDeleteBill] = useState(null);
  const [deleteRemarks, setDeleteRemarks] = useState("");
  const [deleteRemarksErr, setDeleteRemarksErr] = useState(false);
  const [refundBill, setRefundBill] = useState(null);
  const [refundSelected, setRefundSelected] = useState([]);
  const [refundSubmitting, setRefundSubmitting] = useState(false);
  const [refundRemarks, setRefundRemarks] = useState("");
  const [refundRemarksErr, setRefundRemarksErr] = useState(false);
  const [viewRefundBill, setViewRefundBill] = useState(null);
  const [viewEditHistoryBill, setViewEditHistoryBill] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [billTypeSearch, setBillTypeSearch] = useState("");
  const [doctorSearch, setDoctorSearch] = useState("");
  const [statusSearch, setStatusSearch] = useState("");
  const [paymentModeSearch, setPaymentModeSearch] = useState("");

  const displayedBillTypeOptions = useMemo(
    () => prioritizePrefixOptions(billTypeOptions, billTypeSearch),
    [billTypeOptions, billTypeSearch],
  );
  const displayedDoctorOptions = useMemo(
    () => prioritizePrefixOptions(doctorOptions, doctorSearch),
    [doctorOptions, doctorSearch],
  );
  const displayedStatusOptions = useMemo(
    () => prioritizePrefixOptions(statusOptions, statusSearch),
    [statusOptions, statusSearch],
  );
  const displayedPaymentModeOptions = useMemo(
    () => prioritizePrefixOptions(paymentModeOptions, paymentModeSearch),
    [paymentModeOptions, paymentModeSearch],
  );
  const [actionsBill, setActionsBill] = useState(null);
  const [visibleCount, setVisibleCount] = useState(ROW_CHUNK);

  const tableWrapRef = useRef(null);
  const fetchSeqRef = useRef(0);

  const handleClearFilters = () => {
    setFromDate(dayjs());
    setToDate(dayjs());
    setFilters({
      billType: [],
      doctor: "",
      patientType: "ALL",
      status: "",
      paymentMode: "ALL",
    });
    setSearchTerm("");
    setDebouncedSearch("");
    setBillTypeSearch("");
    setDoctorSearch("");
    setStatusSearch("");
    setPaymentModeSearch("");
  };

  // Print modal state — { bill, isEstimate }
  const [printJob, setPrintJob] = useState(null);

  const allowedActions = useMemo(
    () => JSON.parse(localStorage.getItem("allowedActions") || "[]"),
    [],
  );
  const canEdit = allowedActions.includes("HMS-P-IBE-RW");
  const canDelete = allowedActions.includes("HMS-P-IBD-RW");

  const navigate = useNavigate();
  const HMSURL = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

  const isBarcodeLocked = (bill) => bill.is_barcode === true;

  const fromDateStr = fromDate ? fromDate.format("YYYY-MM-DD") : "";
  const toDateStr = toDate ? toDate.format("YYYY-MM-DD") : "";
  const billTypeKey = JSON.stringify(filters.billType);

  // ── Fetch bills ─────────────────────────────────────────────────────────────
  // fetchSeqRef discards responses from older requests, so quickly changing
  // dates/filters can't overwrite newer data with a slow stale response.
  const fetchBills = async () => {
    const seq = ++fetchSeqRef.current;
    try {
      const qp = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (
          v &&
          v !== "ALL" &&
          k !== "status" &&
          k !== "paymentMode" &&
          k !== "patientType" &&
          k !== "billType"
        )
          qp.append(k, v);
      });
      if (Array.isArray(filters.billType) && filters.billType.length > 0) {
        qp.append("billType", filters.billType.join(","));
      } else if (
        typeof filters.billType === "string" &&
        filters.billType.trim()
      ) {
        qp.append("billType", filters.billType.trim());
      }
      qp.append("start_date", fromDate.format("YYYY-MM-DD"));
      qp.append("end_date", toDate.format("YYYY-MM-DD"));

      const result = await apiRequest(
        `${HMSURL}investBillingGet/?${qp.toString()}`,
        "GET",
      );
      if (seq !== fetchSeqRef.current) return; // a newer request is in flight
      if (result.success) {
        setEstimateBills(Array.isArray(result.data) ? result.data : []);
      } else {
        toast.error(result.error || "Failed to fetch bills");
      }
    } catch {
      if (seq !== fetchSeqRef.current) return;
      toast.error("An unexpected error occurred");
    }
  };

  useEffect(() => {
    fetchBills();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [billTypeKey, filters.doctor, fromDateStr, toDateStr, HMSURL]);

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const btRes = await apiRequest(`${HMSURL}bill-types/`, "GET");
        if (btRes.success) setBillTypes(btRes.data.billTypes || []);
        const drRes = await apiRequest(
          `${HMSURL}doctor_list_diagnostics/`,
          "GET",
        );
        if (drRes.success) setDoctors(drRes.data);
      } catch {
        toast.error("An unexpected error occurred");
      }
    };
    fetchMeta();
  }, [HMSURL]);

  // ── Debounce the search box ─────────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [searchTerm]);

  // ── Pre-computed per-bill search/filter data (once per fetch) ───────────────
  const billMeta = useMemo(() => {
    const m = new WeakMap();
    estimateBills.forEach((b) => {
      if (b && typeof b === "object") m.set(b, buildBillMeta(b));
    });
    return m;
  }, [estimateBills]);

  // client-side filtering: patientType, status, paymentMode, billType, and unified search (UHID / IP / Patient Name / Bill No)
  const filteredBills = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    const tokens = term ? term.split(/\s+/).filter(Boolean) : [];
    const statusFilter =
      filters.status && filters.status !== "ALL"
        ? filters.status.toLowerCase()
        : "";
    const modeFilter =
      filters.paymentMode && filters.paymentMode !== "ALL"
        ? filters.paymentMode.toLowerCase()
        : "";
    const billTypeFilter =
      Array.isArray(filters.billType) && filters.billType.length > 0
        ? new Set(filters.billType.map(String))
        : null;

    return estimateBills.filter((bill) => {
      if (filters.patientType === "IP" && !(bill.uhid && bill.ipNumber))
        return false;
      if (filters.patientType === "OP" && !(bill.uhid && !bill.ipNumber))
        return false;

      const meta = billMeta.get(bill) || buildBillMeta(bill);

      if (term) {
        const matchesIdOrBill =
          meta.uhid.includes(term) ||
          meta.ipNo.includes(term) ||
          meta.investBillNo.includes(term) ||
          meta.estBillNo.includes(term);

        const matchesName =
          tokens.length > 0 && tokens.every((t) => meta.fullName.includes(t));

        if (!matchesIdOrBill && !matchesName) return false;
      }

      if (statusFilter && meta.status !== statusFilter) return false;
      if (modeFilter && meta.mode !== modeFilter) return false;
      if (billTypeFilter && !billTypeFilter.has(meta.billType)) return false;

      return true;
    });
  }, [
    estimateBills,
    billMeta,
    filters.patientType,
    filters.status,
    filters.paymentMode,
    filters.billType,
    debouncedSearch,
  ]);

  const grossTotal = useMemo(() => {
    return filteredBills.reduce((acc, bill) => {
      if (filters.status !== "Deleted" && isBillDeleted(bill)) return acc;
      const val = parseFloat(bill.finalPrice ?? bill.total ?? 0);
      return acc + (isNaN(val) ? 0 : val);
    }, 0);
  }, [filteredBills, filters.status]);

  // ── Progressive rendering: render rows in chunks while scrolling ───────────
  useEffect(() => {
    setVisibleCount(ROW_CHUNK);
    if (tableWrapRef.current) tableWrapRef.current.scrollTop = 0;
  }, [filteredBills]);

  const totalRows = filteredBills.length;

  const loadMoreRows = useCallback(() => {
    setVisibleCount((c) => (c < totalRows ? Math.min(c + ROW_CHUNK, totalRows) : c));
  }, [totalRows]);

  const handleTableScroll = useCallback(
    (e) => {
      const el = e.currentTarget;
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 250) {
        loadMoreRows();
      }
    },
    [loadMoreRows],
  );

  const visibleBills = useMemo(
    () => filteredBills.slice(0, visibleCount),
    [filteredBills, visibleCount],
  );

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (date, dateType) => {
    if (!date) return;
    dateType === "from" ? setFromDate(date) : setToDate(date);
  };

  // ── Print ────────────────────────────────────────────────────────────────────
  // PrintModal/buildBillHtml expects the same shape InvestigationBilling.js
  // hands it (separate date + time strings, `ageType`, `billType`, an `item`
  // array). This report's rows use slightly different field names
  // (`age_type`, `bill_name`, a single combined datetime) — normalize here
  // instead of duplicating another print template.
  const toPrintBill = (bill) => {
    const raw = bill.investBillDate || bill.EstBillDate || "";
    const normalized = raw
      ? raw.endsWith("Z") || raw.includes("+")
        ? raw
        : raw + "Z"
      : "";
    const d = normalized ? new Date(normalized) : null;
    const pad = (n) => String(n).padStart(2, "0");
    const dateOnly = d
      ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
      : "";
    const timeOnly = d
      ? `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
      : "";

    return {
      ...bill,
      investBillDate: dateOnly,
      EstBillDate: dateOnly,
      time: timeOnly,
      firstName: [bill.firstName, bill.middleName].filter(Boolean).join(" "),
      ageType: bill.age_type || bill.ageType || "Y",
      billType: bill.bill_name || bill.billType || bill.billTypeNo || "",
      item: (Array.isArray(bill.item) ? bill.item : []).filter(
        (it) => String(it?.status || "").trim().toLowerCase() !== "cancelled",
      ),
      isDuplicate: true,
    };
  };

  const handlePrint = (bill) => {
    if (isBillDeleted(bill)) {
      toast.warning("This bill has been deleted.");
      return;
    }
    if (isBillDeletePending(bill)) {
      toast.warning("Delete is pending approval in Dept BUD Report.");
      return;
    }
    if (isBillRefundInitiated(bill)) {
      toast.warning(
        "Refund is pending approval in Dept BUD Report. Printing is disabled until approved.",
      );
      return;
    }
    const isCash =
      String(bill.paymentMethod || "")
        .trim()
        .toLowerCase() === "cash";
    const isEdited = hasEditActivity(bill);
    // Approval required only for Cash bills; Credit bills do not need approval
    if (isCash && isEdited && bill.is_approved !== true) {
      toast.warning(
        "This bill was edited and is awaiting approval in Dept BUD Report. Printing is disabled until approved.",
      );
      return;
    }
    const isEstimate = !bill.investBillNo && !!bill.EstBillNo;
    setPrintJob({ bill: toPrintBill(bill), isEstimate, isDuplicate: true });
  };

  // ── Edit ─────────────────────────────────────────────────────────────────────
  const handleEdit = (bill) => {
    setRemarksBill({ ...bill });
    setRemarksValue("");
    setRemarksError(false);
  };

  const handleRemarksCancel = () => {
    setRemarksBill(null);
    setRemarksValue("");
    setRemarksError(false);
  };

  const handleRemarksConfirm = () => {
    if (!remarksValue.trim()) {
      setRemarksError(true);
      return;
    }
    const remarks = remarksValue.trim();
    navigate("/InvestigationBilling", {
      state: {
        patientData: { ...remarksBill, editRemarks: remarks },
      },
    });
    setRemarksBill(null);
    setRemarksValue("");
    setRemarksError(false);
  };

  // ── Delete (remarks modal) ───────────────────────────────────────────────────
  const handleDelete = (bill) => {
    setDeleteBill({ ...bill });
    setDeleteRemarks("");
    setDeleteRemarksErr(false);
  };

  const handleDeleteCancel = () => {
    setDeleteBill(null);
    setDeleteRemarks("");
    setDeleteRemarksErr(false);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteRemarks.trim()) {
      setDeleteRemarksErr(true);
      return;
    }
    const billNo = deleteBill.investBillNo || deleteBill.EstBillNo;

    try {
      const result = await apiRequest(`${HMSURL}delete-bill/`, "PATCH", {
        investBillNo: billNo,
        deleteRemarks: deleteRemarks.trim(),
        paymentMethod: deleteBill.paymentMethod,
      });
      if (result.success) {
        const isCredit =
          String(deleteBill.paymentMethod || "").trim().toLowerCase() ===
          "credit";
        toast.success(
          result.data?.message ||
            (isCredit
              ? "Bill deleted successfully."
              : "Delete request submitted for approval."),
        );
        await fetchBills();
        handleDeleteCancel();
      } else {
        toast.error(result.error || "Failed to delete bill");
      }
    } catch {
      toast.error("An error occurred while deleting the bill.");
    }
  };
  const handleRefund = (bill) => {
    setRefundBill({ ...bill });
    if (isPackageBill(bill) && Array.isArray(bill.item)) {
      setRefundSelected(bill.item.map((_, i) => i));
    } else {
      setRefundSelected([]);
    }
    setRefundRemarks("");
    setRefundRemarksErr(false);
  };

  const handleRefundCancel = () => {
    setRefundBill(null);
    setRefundSelected([]);
    setRefundSubmitting(false);
    setRefundRemarks("");
    setRefundRemarksErr(false);
  };

  const isRefundPackage = isPackageBill(refundBill);

  const toggleRefundItem = (idx) => {
    if (isRefundPackage) {
      toggleSelectAll();
      return;
    }
    setRefundSelected((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  };

  const toggleSelectAll = () => {
    if (!refundBill) return;
    const allIdx = (refundBill.item || []).map((_, i) => i);
    setRefundSelected(refundSelected.length === allIdx.length ? [] : allIdx);
  };

  const refundTotal = refundBill
    ? isRefundPackage
      ? refundSelected.length > 0
        ? getPackageRefundAmount(refundBill)
        : 0
      : refundSelected.reduce((sum, idx) => {
          const it = refundBill.item[idx];
          return sum + parseFloat(it.price || 0) * parseInt(it.quantity || 1, 10);
        }, 0)
    : 0;

  const handleRefundConfirm = async () => {
    if (!refundSelected.length) return;

    if (!refundRemarks.trim()) {
      setRefundRemarksErr(true);
      return;
    }

    setRefundSubmitting(true);
    try {
      const selectedItems = refundSelected.map((idx) => refundBill.item[idx]);
      const payload = {
        investBillNo: refundBill.investBillNo || refundBill.EstBillNo,
        uhid: refundBill.uhid,
        ipNumber: refundBill.ipNumber || "",
        bill_type: refundBill.bill_type,
        billTypeNo: refundBill.billTypeNo || "",
        refund_finalPrice: refundTotal.toFixed(2),
        item: selectedItems,
        investBillDate: refundBill.investBillDate || refundBill.EstBillDate,
        refundRemarks: refundRemarks.trim(),
      };

      const result = await apiRequest(
        `${HMSURL}invest-refund/`,
        "POST",
        payload,
      );
      if (result.success) {
        toast.success(`Refund created — ${result.data?.refundBillNo || ""}`);
        await fetchBills();
        handleRefundCancel();
      } else {
        toast.error(result.error || "Failed to create refund");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setRefundSubmitting(false);
    }
  };

  const handleExportExcel = () => {
    if (!filteredBills || filteredBills.length === 0) {
      toast.warning("No bills available to export");
      return;
    }

    try {
      const exportRows = filteredBills.map((bill, index) => {
        const mode = getPaymentMode(bill);
        const bText = getPaymentBreakdownText(bill);
        const amt = parseFloat(bill.finalPrice ?? bill.total ?? 0);
        return {
          "Sl.No": index + 1,
          "Date / Time": formatBillDate(bill.investBillDate || bill.EstBillDate),
          "Bill No": bill.investBillNo || bill.EstBillNo || "",
          "UHID No": bill.uhid || "",
          "IP No": bill.ipNumber || "",
          "Patient Name": fmtName(
            bill.salutation,
            bill.firstName,
            bill.middleName,
            bill.lastName,
          ),
          Age:
            bill.age && bill.age_type
              ? `${bill.age}/${bill.age_type}`
              : bill.age || "",
          "Room No": bill.roomNo || "",
          "Bill Type": bill.bill_name || bill.billTypeNo || "",
          "Bill Amount (₹)": isNaN(amt) ? 0 : Number(amt.toFixed(2)),
          "Payment Mode": mode,
          "Payment Details": bText || mode,
          Doctor: bill.doctorName || bill.doctor || "",
          "Billed By": bill.created_by || "",
          Status: getBillStatus(bill),
        };
      });

      // Add Gross Total summary row
      exportRows.push({
        "Sl.No": "",
        "Date / Time": "",
        "Bill No": "Total",
        "UHID No": "",
        "IP No": "",
        "Patient Name": `Total Bills: ${filteredBills.length}`,
        Age: "",
        "Room No": "",
        "Bill Type": "Gross Total",
        "Bill Amount (₹)": Number(grossTotal.toFixed(2)),
        "Payment Mode": "",
        "Payment Details": "",
        Doctor: "",
        "Billed By": "",
        Status: "",
      });

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(exportRows);
      ws["!cols"] = [
        { wch: 8 },  // Sl.No
        { wch: 22 }, // Date / Time
        { wch: 18 }, // Bill No
        { wch: 15 }, // UHID No
        { wch: 15 }, // IP No
        { wch: 25 }, // Patient Name
        { wch: 10 }, // Age
        { wch: 12 }, // Room No
        { wch: 22 }, // Bill Type
        { wch: 16 }, // Bill Amount (₹)
        { wch: 16 }, // Payment Mode
        { wch: 30 }, // Payment Details
        { wch: 22 }, // Doctor
        { wch: 14 }, // Billed By
        { wch: 16 }, // Status
      ];

      XLSX.utils.book_append_sheet(wb, ws, "Investigation Bills");
      const fromStr = fromDate ? fromDate.format("DD-MM-YYYY") : "";
      const toStr = toDate ? toDate.format("DD-MM-YYYY") : "";
      const filename = `Investigation_Bills_${fromStr}_to_${toStr}.xlsx`;
      XLSX.writeFile(wb, filename);
      toast.success("Excel exported successfully!");
    } catch (err) {
      console.error("Excel export error:", err);
      toast.error("Failed to export Excel file");
    }
  };

  const handlePrintReport = () => {
    if (!filteredBills || filteredBills.length === 0) {
      toast.warning("No bills available to print");
      return;
    }

    const printDate = new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

    const activeBillType =
      Array.isArray(filters.billType) && filters.billType.length > 0
        ? billTypeOptions
          .filter((o) => filters.billType.includes(o.value))
          .map((o) => o.label)
          .join(", ")
        : "All";
    const activeDoctor =
      filters.doctor &&
      doctorOptions.find((o) => o.value === String(filters.doctor))?.label;

    const rowsHtml = filteredBills
      .map((bill, idx) => {
        const mode = getPaymentMode(bill);
        const bText = getPaymentBreakdownText(bill);
        const name = fmtName(
          bill.salutation,
          bill.firstName,
          bill.middleName,
          bill.lastName,
        );
        const ageStr =
          bill.age && bill.age_type
            ? `${bill.age}/${bill.age_type}`
            : bill.age || "-";
        const statusStr = getBillStatus(bill);
        const amt = parseFloat(bill.finalPrice ?? bill.total ?? 0).toFixed(2);
        const isDel = isBillDeleted(bill);

        return `
          <tr style="${isDel ? "color: #94a3b8; text-decoration: line-through;" : ""}">
            <td style="text-align: center;">${idx + 1}</td>
            <td>${formatBillDate(bill.investBillDate || bill.EstBillDate)}</td>
            <td style="font-weight: 600;">${bill.investBillNo || bill.EstBillNo || ""}</td>
            <td>${bill.uhid || "-"}</td>
            <td>${bill.ipNumber || "-"}</td>
            <td>${name || "-"}</td>
            <td>${ageStr}</td>
            <td>${bill.bill_name || bill.billTypeNo || "-"}</td>
            <td>
              <strong>${mode}</strong>
              ${bText ? `<div style="font-size: 9px; color: #64748b; margin-top: 1px;">${bText}</div>` : ""}
            </td>
            <td>${bill.doctorName || "-"}</td>
            <td>${statusStr}</td>
            <td style="text-align: right; font-weight: 600;">₹ ${amt}</td>
          </tr>
        `;
      })
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Investigation Bills Report</title>
          <style>
            @page {
              size: A4 landscape;
              margin: 10mm;
            }
            body {
              font-family: Arial, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              color: #1e293b;
              margin: 0;
              padding: 12px;
              font-size: 11px;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #0d9488;
              padding-bottom: 8px;
              margin-bottom: 12px;
            }
            .header h1 {
              margin: 0;
              font-size: 18px;
              color: #0f766e;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .header .meta {
              font-size: 11px;
              color: #475569;
              margin-top: 4px;
            }
            .filters-bar {
              display: flex;
              justify-content: space-between;
              background: #f8fafc;
              border: 1px solid #e2e8f0;
              padding: 6px 10px;
              border-radius: 4px;
              margin-bottom: 12px;
              font-size: 10.5px;
            }
            .summary-cards {
              display: flex;
              gap: 16px;
              margin-bottom: 12px;
            }
            .card {
              border: 1px solid #cbd5e1;
              background: #f8fafc;
              padding: 6px 12px;
              border-radius: 4px;
            }
            .card strong {
              color: #0d9488;
              font-size: 13px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 10px;
            }
            thead {
              display: table-header-group;
            }
            tr {
              page-break-inside: avoid;
            }
            th, td {
              border: 1px solid #cbd5e1;
              padding: 5px 6px;
              text-align: left;
            }
            th {
              background: #f1f5f9;
              font-weight: 700;
              color: #334155;
            }
            tfoot tr {
              background: #f8fafc;
              font-weight: 700;
            }
            .print-footer {
              margin-top: 16px;
              display: flex;
              justify-content: space-between;
              font-size: 10px;
              color: #64748b;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Investigation Bills Report</h1>
            <div class="meta">
              Period: <strong>${fromDate ? fromDate.format("DD-MM-YYYY") : ""}</strong> to <strong>${toDate ? toDate.format("DD-MM-YYYY") : ""}</strong>
              &nbsp;|&nbsp; Generated on: ${printDate}
            </div>
          </div>

          <div class="filters-bar">
            <div>
              <span><strong>Patient Type:</strong> ${filters.patientType || "ALL"}</span> &nbsp;|&nbsp;
              <span><strong>Bill Type:</strong> ${activeBillType || "All"}</span> &nbsp;|&nbsp;
              <span><strong>Doctor:</strong> ${activeDoctor || "All"}</span> &nbsp;|&nbsp;
              <span><strong>Payment Mode:</strong> ${filters.paymentMode || "All"}</span> &nbsp;|&nbsp;
              <span><strong>Status:</strong> ${filters.status || "All"}</span>
            </div>
          </div>

          <div class="summary-cards">
            <div class="card">
              Total Bills: <strong>${filteredBills.length}</strong>
            </div>
            <div class="card">
              Gross Total: <strong>₹ ${grossTotal.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}</strong>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 30px; text-align: center;">Sl</th>
                <th style="width: 110px;">Date / Time</th>
                <th style="width: 95px;">Bill No</th>
                <th style="width: 75px;">UHID</th>
                <th style="width: 75px;">IP No</th>
                <th>Patient Name</th>
                <th style="width: 45px;">Age</th>
                <th>Bill Type</th>
                <th style="width: 110px;">Payment Mode</th>
                <th>Doctor</th>
                <th style="width: 70px;">Status</th>
                <th style="width: 80px; text-align: right;">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="5" style="text-align: right; font-weight: 700;">Grand Total (${filteredBills.length} Bills):</td>
                <td colspan="6"></td>
                <td style="text-align: right; font-weight: 700; color: #0f766e;">₹ ${grossTotal.toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      },
    )}</td>
              </tr>
            </tfoot>
          </table>

          <div class="print-footer">
            <span>Hospital Management System - Investigation Billing</span>
            <span>Printed by Authorized User</span>
          </div>
        </body>
      </html>
    `;

    const printWin = window.open("", "_blank");
    if (!printWin) {
      toast.error("Popup blocked! Please allow popups for this site to print.");
      return;
    }
    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 300);
  };

  // ─── JSX ──────────────────────────────────────────────────────────────────────

  return (
    <PageContainer>
      <HeaderContainer>
        <PageTitle>📄 Bills Report</PageTitle>
        <BackButton onClick={() => navigate(-1)}>← Back to Billing</BackButton>
      </HeaderContainer>

      <div
        style={{
          display: "flex",
          gap: 10,
          marginBottom: 12,
          alignItems: "center",
        }}
      >
        <span
          style={{
            color: colors.primary,
            fontWeight: 600,
            cursor: "pointer",
            fontSize: 13,
          }}
          onClick={() => navigate("/InvestigationBilling")}
        >
          ✏️ Investigation Billing
        </span>
        <span style={{ color: "#cbd5e1" }}>|</span>
        <span
          style={{
            color: colors.primary,
            fontWeight: 600,
            cursor: "pointer",
            fontSize: 13,
          }}
          onClick={() => navigate("/ViewEstimate")}
        >
          📊 View Estimate
        </span>
        <span style={{ color: "#cbd5e1" }}>|</span>
        <span
          style={{
            color: colors.primary,
            fontWeight: 600,
            cursor: "pointer",
            fontSize: 13,
          }}
          onClick={() => navigate("/DeptBUDReport")}
        >
          📋 Dept BUD Report
        </span>
      </div>

      <ContentCard>
        {/* Filters */}
        <FilterGrid>
          <InputWrapper>
            <Label>From Date</Label>
            <StyledDatePicker
              value={fromDate}
              onChange={(date) => handleDateChange(date, "from")}
              format="DD-MM-YYYY"
              allowClear={false}
            />
          </InputWrapper>

          <InputWrapper>
            <Label>To Date</Label>
            <StyledDatePicker
              value={toDate}
              onChange={(date) => handleDateChange(date, "to")}
              format="DD-MM-YYYY"
              allowClear={false}
            />
          </InputWrapper>

          <InputWrapper>
            <Label>Bill Type</Label>
            <ReactSelect
              isClearable
              isSearchable
              isMulti
              closeMenuOnSelect={false}
              hideSelectedOptions={false}
              inputValue={billTypeSearch}
              onInputChange={(newVal, { action }) => {
                if (action === "input-change") {
                  setBillTypeSearch(newVal);
                } else if (action === "menu-close") {
                  setBillTypeSearch("");
                }
              }}
              components={{ Option: CheckboxOption }}
              placeholder="Select Bill Type(s)"
              options={displayedBillTypeOptions}
              filterOption={labelFilterOption}
              value={
                Array.isArray(filters.billType) && filters.billType.length > 0
                  ? billTypeOptions.filter((o) =>
                    filters.billType.includes(o.value),
                  )
                  : []
              }
              onChange={(selected, actionMeta) => {
                setFilters((prev) => ({
                  ...prev,
                  billType: selected ? selected.map((o) => o.value) : [],
                }));
                if (actionMeta?.action === "clear") {
                  setBillTypeSearch("");
                }
              }}
              styles={multiSearchableSelectStyles}
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
            />
          </InputWrapper>

          <InputWrapper>
            <Label>Doctor</Label>
            <ReactSelect
              isClearable
              isSearchable
              placeholder="Select Doctor"
              options={displayedDoctorOptions}
              filterOption={labelFilterOption}
              onInputChange={(newVal) => setDoctorSearch(newVal)}
              value={
                filters.doctor
                  ? doctorOptions.find(
                    (o) => o.value === String(filters.doctor),
                  ) || null
                  : null
              }
              onChange={(selected) => {
                setFilters((prev) => ({
                  ...prev,
                  doctor: selected ? selected.value : "",
                }));
              }}
              styles={searchableSelectStyles}
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
            />
          </InputWrapper>

          <InputWrapper>
            <Label>Status</Label>
            <ReactSelect
              isClearable
              isSearchable
              placeholder="All Statuses"
              options={displayedStatusOptions}
              filterOption={labelFilterOption}
              onInputChange={(newVal) => setStatusSearch(newVal)}
              value={
                filters.status
                  ? statusOptions.find((o) => o.value === filters.status) || null
                  : null
              }
              onChange={(selected) => {
                setFilters((prev) => ({
                  ...prev,
                  status: selected ? selected.value : "",
                }));
              }}
              styles={searchableSelectStyles}
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
            />
          </InputWrapper>

          <InputWrapper>
            <Label>Payment Mode</Label>
            <ReactSelect
              isClearable
              isSearchable
              placeholder="All Payment Modes"
              options={displayedPaymentModeOptions}
              filterOption={labelFilterOption}
              onInputChange={(newVal) => setPaymentModeSearch(newVal)}
              value={
                filters.paymentMode && filters.paymentMode !== "ALL"
                  ? paymentModeOptions.find(
                    (o) => o.value === filters.paymentMode,
                  ) || null
                  : null
              }
              onChange={(selected) => {
                setFilters((prev) => ({
                  ...prev,
                  paymentMode: selected ? selected.value : "ALL",
                }));
              }}
              styles={searchableSelectStyles}
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
            />
          </InputWrapper>

          <InputWrapper style={{ gridColumn: "span 2" }}>
            <Label>Search (UHID / IP / Patient / Bill No)</Label>
            <Input
              type="text"
              name="search"
              placeholder="Search by UHID, IP Number, Patient Name, Bill Number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputWrapper>

          <InputWrapper>
            <Label>Patient Type</Label>
            <RadioGroup>
              {["OP", "IP", "ALL"].map((type) => (
                <RadioLabel key={type}>
                  <input
                    type="radio"
                    name="patientType"
                    value={type}
                    checked={filters.patientType === type}
                    onChange={handleFilterChange}
                  />
                  {type}
                </RadioLabel>
              ))}
            </RadioGroup>
          </InputWrapper>
        </FilterGrid>

        {/* ── Summary & Actions Bar (Gross Total, Counts, Print & Excel) ── */}
        <SummaryToolbar>
          <SummaryStats>
            <StatCard>
              <StatLabel>Total Bills</StatLabel>
              <StatValue>{filteredBills.length}</StatValue>
            </StatCard>
            <StatCard $primary>
              <StatLabel>Gross Total</StatLabel>
              <StatValue $primary>
                ₹{" "}
                {grossTotal.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </StatValue>
            </StatCard>
          </SummaryStats>

          <ActionButtonsGroup>
            <ClearFiltersBtn
              type="button"
              onClick={handleClearFilters}
              title="Reset all filters and search fields"
            >
              🔄 Clear Filters
            </ClearFiltersBtn>
            <PrintReportBtn type="button" onClick={handlePrintReport}>
              🖨️ Print Report
            </PrintReportBtn>
            <ExportExcelBtn type="button" onClick={handleExportExcel}>
              📥 Export Excel
            </ExportExcelBtn>
          </ActionButtonsGroup>
        </SummaryToolbar>

        {/* Table */}
        {filteredBills.length > 0 ? (
          <FrozenTableWrapper ref={tableWrapRef} onScroll={handleTableScroll}>
            <table>
              <thead>
                <tr>
                  {/* ── Frozen header cells ── */}
                  <StickyTh $left={COL.slNo.left} $width={COL.slNo.width}>
                    Sl.No
                  </StickyTh>
                  <StickyTh
                    $left={COL.dateTime.left}
                    $width={COL.dateTime.width}
                  >
                    Date / Time
                  </StickyTh>
                  <StickyTh $left={COL.billNo.left} $width={COL.billNo.width}>
                    Bill No
                  </StickyTh>
                  <StickyTh $left={COL.uhid.left} $width={COL.uhid.width}>
                    UHID No
                  </StickyTh>
                  <StickyTh $left={COL.ipNo.left} $width={COL.ipNo.width}>
                    IP No
                  </StickyTh>
                  <StickyTh
                    $left={COL.patientName.left}
                    $width={COL.patientName.width}
                    $last
                  >
                    Patient Name
                  </StickyTh>
                  {/* ── Scrollable header cells ── */}
                  <ScrollableTh>Age</ScrollableTh>
                  <ScrollableTh>Room No</ScrollableTh>
                  <ScrollableTh>Bill Type</ScrollableTh>
                  <ScrollableTh>Bill Amount</ScrollableTh>
                  <ScrollableTh>Payment Mode</ScrollableTh>
                  <ScrollableTh>Doctor</ScrollableTh>
                  <ScrollableTh>Billed By</ScrollableTh>
                  <ScrollableTh>Edited By</ScrollableTh>
                  <RemarksScrollableTh>Remarks</RemarksScrollableTh>
                  <ScrollableTh>Status</ScrollableTh>
                  <StickyActionsTh>Actions</StickyActionsTh>
                </tr>
              </thead>
              <tbody>
                {visibleBills.map((bill, index) => (
                  <BillRow
                    key={
                      bill._id ||
                      `${bill.investBillNo || bill.EstBillNo || "bill"}-${index}`
                    }
                    bill={bill}
                    index={index}
                    onOpenActions={setActionsBill}
                  />
                ))}
                {visibleCount < totalRows && (
                  <tr>
                    <td
                      colSpan={TOTAL_COLUMNS}
                      style={{
                        padding: "8px 12px",
                        fontSize: "0.76rem",
                        color: colors.textMuted,
                        background: "#f8fafc",
                      }}
                    >
                      Showing {visibleCount} of {totalRows} bills — scroll down
                      to load more
                      <LoadMoreBtn type="button" onClick={loadMoreRows}>
                        Load more
                      </LoadMoreBtn>
                    </td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr style={{ background: "#f8fafc", fontWeight: "bold" }}>
                  <StickyTd
                    $left={COL.slNo.left}
                    $width={COL.slNo.width}
                    style={{ background: "#f8fafc", fontWeight: 700 }}
                  >
                    Total
                  </StickyTd>
                  <StickyTd
                    $left={COL.dateTime.left}
                    $width={COL.dateTime.width}
                    style={{ background: "#f8fafc" }}
                  >
                    —
                  </StickyTd>
                  <StickyTd
                    $left={COL.billNo.left}
                    $width={COL.billNo.width}
                    style={{ background: "#f8fafc" }}
                  >
                    —
                  </StickyTd>
                  <StickyTd
                    $left={COL.uhid.left}
                    $width={COL.uhid.width}
                    style={{ background: "#f8fafc" }}
                  >
                    —
                  </StickyTd>
                  <StickyTd
                    $left={COL.ipNo.left}
                    $width={COL.ipNo.width}
                    style={{ background: "#f8fafc" }}
                  >
                    —
                  </StickyTd>
                  <StickyTd
                    $left={COL.patientName.left}
                    $width={COL.patientName.width}
                    $last
                    style={{ background: "#f8fafc", fontWeight: 700 }}
                  >
                    {filteredBills.length} Bill
                    {filteredBills.length !== 1 ? "s" : ""}
                  </StickyTd>
                  <Td style={{ background: "#f8fafc" }}>—</Td>
                  <Td style={{ background: "#f8fafc" }}>—</Td>
                  <Td style={{ background: "#f8fafc", fontWeight: 700 }}>
                    Gross Total
                  </Td>
                  <Td
                    style={{
                      background: "#f8fafc",
                      fontWeight: 700,
                      color: colors.primary,
                      fontSize: "0.85rem",
                      whiteSpace: "nowrap",
                    }}
                  >
                    ₹{" "}
                    {grossTotal.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </Td>
                  <Td style={{ background: "#f8fafc" }}>—</Td>
                  <Td style={{ background: "#f8fafc" }}>—</Td>
                  <Td style={{ background: "#f8fafc" }}>—</Td>
                  <Td style={{ background: "#f8fafc" }}>—</Td>
                  <Td style={{ background: "#f8fafc" }}>—</Td>
                  <Td style={{ background: "#f8fafc" }}>—</Td>
                  <StickyActionsTd style={{ background: "#f8fafc" }}>
                    —
                  </StickyActionsTd>
                </tr>
              </tfoot>
            </table>
          </FrozenTableWrapper>
        ) : (
          <EmptyState>
            <p>No matching records found</p>
          </EmptyState>
        )}
      </ContentCard>
      {/* ── Actions Modal (eye icon) ── */}
      {actionsBill &&
        (() => {
          const b = actionsBill;
          const billNo = b.investBillNo || b.EstBillNo;
          const locked = isBarcodeLocked(b);
          const isPending = b.paymentStatus === "Pending";
          const close = () => setActionsBill(null);
          const run = (fn) => {
            close();
            fn(b);
          };
          const isDeleted = isBillDeleted(b);
          const deletePending = isBillDeletePending(b);
          const refundInitiated = isBillRefundInitiated(b);
          const isPartiallyRefunded = isBillPartiallyRefunded(b);
          const isRefunded = isBillRefunded(b);
          const isFullyRefunded =
            b.is_fully_refunded === true ||
            b.paymentStatus === "Sales Returned";

          const isCash =
            String(b.paymentMethod || "")
              .trim()
              .toLowerCase() === "cash";
          // Edit flags ignore bills that are only in "delete requested" state
          const isEdited = hasEditActivity(b);
          const isEditApproved = b.is_approved === true || !isCash;

          const editDisabled =
            isDeleted ||
            isFullyRefunded ||
            refundInitiated ||
            !isPending ||
            locked ||
            deletePending;
          const deleteDisabled =
            isDeleted ||
            isFullyRefunded ||
            refundInitiated ||
            !isPending ||
            locked ||
            deletePending;
          const refundDisabled =
            isDeleted || isFullyRefunded || isPending || locked || deletePending;
          const printDisabled =
            isDeleted ||
            (isCash && isEdited && !isEditApproved) ||
            deletePending ||
            refundInitiated;

          const tiles = [
            {
              key: "print",
              icon: <PrintSVG />,
              title: "Print Bill",
              sub: isDeleted
                ? "Disabled (Bill is Deleted)"
                : deletePending
                  ? "Disabled (Delete pending approval)"
                  : refundInitiated
                    ? "Disabled (Refund pending approval)"
                    : printDisabled
                      ? "Disabled (Edit pending approval)"
                      : "Print or export PDF",
              disabled: printDisabled,
              theme: printDisabled
                ? {
                  bg: "#f1f5f9",
                  border: "#cbd5e1",
                  color: "#94a3b8",
                  iconBg: "rgba(148,163,184,0.15)",
                }
                : {
                  bg: "#f0f9ff",
                  border: "#bae6fd",
                  color: "#0369a1",
                  iconBg: "rgba(2,132,199,0.15)",
                },
              onClick: () => {
                if (printDisabled) {
                  toast.warning(
                    isDeleted
                      ? "This bill has been deleted."
                      : deletePending
                        ? "Delete is pending approval in Dept BUD Report."
                        : refundInitiated
                          ? "Refund is pending approval in Dept BUD Report. Printing is disabled until approved."
                          : "This bill was edited and is awaiting approval in Dept BUD Report. Printing is disabled until approved.",
                  );
                  return;
                }
                run(handlePrint);
              },
            },
            {
              key: "items",
              icon: "👁",
              title: "View Items",
              sub: "See billed investigations",
              theme: {
                bg: "#f5f3ff",
                border: "#ddd6fe",
                color: "#6d28d9",
                iconBg: "rgba(124,58,237,0.15)",
              },
              onClick: () => run(setViewBill),
            },
            b.history &&
            b.history.length > 0 && {
              key: "edit-history",
              icon: "📜",
              title: "View Edit History",
              sub: `${b.history.length} edit${b.history.length > 1 ? "s" : ""} on this bill`,
              theme: {
                bg: "#fefce8",
                border: "#fef08a",
                color: "#854d0e",
                iconBg: "rgba(234,179,8,0.15)",
              },
              onClick: () => run(setViewEditHistoryBill),
            },
            canEdit && {
              key: "edit",
              icon: "✏️",
              title: "Edit Bill",
              sub: isDeleted
                ? "Disabled (Bill is Deleted)"
                : refundInitiated
                  ? "Disabled (Sales Refund Initiated)"
                  : isFullyRefunded
                    ? "Disabled (Sales Refunded)"
                    : deletePending
                      ? "Delete initiated (awaiting approval)"
                      : locked
                        ? "Locked (Barcode generated)"
                        : !isPending
                          ? "Locked (Not pending)"
                          : "Modify bill items",
              disabled: editDisabled,
              theme: {
                bg: "#fffbeb",
                border: "#fde68a",
                color: "#b45309",
                iconBg: "rgba(245,158,11,0.18)",
              },
              onClick: () => run(handleEdit),
            },
            canDelete && {
              key: "delete",
              icon: "🗑️",
              title: "Delete Bill",
              sub: isDeleted
                ? "Disabled (Already Deleted)"
                : refundInitiated
                  ? "Disabled (Sales Refund Initiated)"
                  : isFullyRefunded
                    ? "Disabled (Sales Refunded)"
                    : deletePending
                      ? "Delete initiated (awaiting approval)"
                      : locked
                        ? "Locked (Barcode generated)"
                        : !isPending
                          ? "Locked (Not pending)"
                          : "Permanently remove",
              disabled: deleteDisabled,
              theme: {
                bg: "#fef2f2",
                border: "#fecaca",
                color: "#b91c1c",
                iconBg: "rgba(220,38,38,0.15)",
              },
              onClick: () => run(handleDelete),
            },
            {
              key: "refund",
              icon: "💸",
              title: "Refund",
              sub: isDeleted
                ? "Disabled (Bill is Deleted)"
                : refundInitiated && isFullyRefunded
                  ? "Disabled (Sales Refund Initiated)"
                  : isFullyRefunded
                    ? "Disabled (Already fully refunded)"
                    : deletePending
                      ? "Delete initiated (awaiting approval)"
                      : locked
                        ? "Locked (Barcode generated)"
                        : isPending
                          ? "Not available (Pending)"
                          : "Refund selected items",
              disabled: refundDisabled,
              theme: {
                bg: "#ecfeff",
                border: "#a5f3fc",
                color: "#0e7490",
                iconBg: "rgba(8,145,178,0.15)",
              },
              onClick: () => run(handleRefund),
            },
            b.refunds &&
            b.refunds.length > 0 && {
              key: "refund-history",
              icon: <RefundHistorySVG />,
              title: "View Refunds",
              sub: `${b.refunds.length} refund${b.refunds.length > 1 ? "s" : ""} on this bill`,
              theme: {
                bg: "#f0fdfa",
                border: "#99f6e4",
                color: "#0f766e",
                iconBg: "rgba(13,148,136,0.15)",
              },
              onClick: () => run(setViewRefundBill),
            },
          ].filter(Boolean);

          return (
            <ModalOverlay onClick={close}>
              <ModalBox
                style={{ maxWidth: 560 }}
                onClick={(e) => e.stopPropagation()}
              >
                <ModalHeader>
                  <ModalTitle>👁 Bill Actions — {billNo}</ModalTitle>
                  <ModalClose onClick={close}>✕</ModalClose>
                </ModalHeader>

                <ModalBody>
                  <ActionsInfoCard>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      <strong
                        style={{ fontSize: "0.9rem", color: colors.textMain }}
                      >
                        {fmtName(
                          b.salutation,
                          b.firstName,
                          b.middleName,
                          b.lastName,
                        ) || "Patient"}
                      </strong>
                      <StatusBadge
                        $ok={
                          !isPending &&
                          !isDeleted &&
                          !isRefunded &&
                          !isPartiallyRefunded &&
                          !refundInitiated &&
                          !deletePending
                        }
                        style={
                          isDeleted
                            ? {
                              background: "#fee2e2",
                              color: "#b91c1c",
                              border: "1.5px solid #fca5a5",
                            }
                            : deletePending
                              ? {
                                background: "#fffbeb",
                                color: "#b45309",
                                border: "1.5px solid #fde68a",
                              }
                              : refundInitiated
                                ? {
                                  background: "#dbeafe",
                                  color: "#1e40af",
                                  border: "1.5px solid #93c5fd",
                                }
                                : isPartiallyRefunded
                                  ? {
                                    background: "#ffedd5",
                                    color: "#c2410c",
                                    border: "1.5px solid #fdba74",
                                  }
                                  : isRefunded
                                    ? {
                                      background: "#fef3c7",
                                      color: "#92400e",
                                      border: "1.5px solid #fcd34d",
                                    }
                                    : {}
                        }
                      >
                        {isDeleted
                          ? "🗑️ Deleted"
                          : deletePending
                            ? "⏳ Delete Initiated"
                            : refundInitiated
                              ? "⏳ Sales Refund Initiated"
                              : isPartiallyRefunded
                                ? "🔁 Partially Refunded"
                                : isRefunded
                                  ? "🔁 Sales Refunded"
                                  : b.paymentStatus || "—"}
                      </StatusBadge>
                    </div>
                    <ActionsInfoGrid>
                      <div>
                        <InfoLabel>Bill No</InfoLabel>
                        <strong>{billNo}</strong>
                      </div>
                      <div>
                        <InfoLabel>UHID</InfoLabel>
                        <strong>{b.uhid || "—"}</strong>
                      </div>
                      <div>
                        <InfoLabel>IP No</InfoLabel>
                        <strong>{b.ipNumber || "—"}</strong>
                      </div>
                      <div>
                        <InfoLabel>Bill Type</InfoLabel>
                        <strong>{b.bill_name || "—"}</strong>
                      </div>
                      <div>
                        <InfoLabel>Amount</InfoLabel>
                        <strong style={{ color: colors.primary }}>
                          ₹ {b.finalPrice}
                        </strong>
                      </div>
                      <div>
                        <InfoLabel>Date</InfoLabel>
                        <strong>
                          {formatBillDate(b.investBillDate || b.EstBillDate)}
                        </strong>
                      </div>
                    </ActionsInfoGrid>
                  </ActionsInfoCard>

                  <div
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      color: colors.textMuted,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      marginBottom: 10,
                    }}
                  >
                    Available Actions
                  </div>

                  <ActionsGrid>
                    {tiles.map((t) => (
                      <ActionTile
                        key={t.key}
                        type="button"
                        disabled={t.disabled}
                        onClick={t.onClick}
                        $bg={t.disabled ? "#f8fafc" : t.theme.bg}
                        $border={t.disabled ? "#e2e8f0" : t.theme.border}
                        $color={t.disabled ? "#94a3b8" : t.theme.color}
                      >
                        <ActionTileIcon
                          $bg={t.disabled ? "#e2e8f0" : t.theme.iconBg}
                          $color={t.disabled ? "#94a3b8" : t.theme.color}
                        >
                          {t.icon}
                        </ActionTileIcon>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: "0.82rem" }}>
                            {t.title}
                          </div>
                          <div
                            style={{
                              fontSize: "0.68rem",
                              color: "#64748b",
                              marginTop: 2,
                            }}
                          >
                            {t.sub}
                          </div>
                        </div>
                      </ActionTile>
                    ))}
                  </ActionsGrid>
                </ModalBody>

                <RemarksModalFooter>
                  <CancelBtn type="button" onClick={close}>
                    Close
                  </CancelBtn>
                </RemarksModalFooter>
              </ModalBox>
            </ModalOverlay>
          );
        })()}
      {/* ── View Items Modal ── */}
      {viewBill && (
        <ModalOverlay onClick={() => setViewBill(null)}>
          <ModalBox onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>
                🔬 Items — Bill No:{" "}
                {viewBill.investBillNo || viewBill.EstBillNo}
              </ModalTitle>
              <ModalClose onClick={() => setViewBill(null)}>✕</ModalClose>
            </ModalHeader>
            <ModalBody>
              <ModalTable>
                <thead>
                  <tr>
                    <ModalTh>Sl.No</ModalTh>
                    <ModalTh>Item Name</ModalTh>
                    <ModalTh>Qty</ModalTh>
                    <ModalTh>Price</ModalTh>
                    <ModalTh>Amount</ModalTh>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const displayItems =
                      Array.isArray(viewBill.item) && viewBill.item.length > 0
                        ? viewBill.item
                        : Array.isArray(viewBill.original_items) &&
                          viewBill.original_items.length > 0
                          ? viewBill.original_items
                          : [];
                    const isBillReturned = Boolean(
                      viewBill.is_fully_refunded ||
                      viewBill.paymentStatus === "Sales Returned",
                    );
                    const refundBadgeLabel = isBillRefundInitiated(viewBill)
                      ? "Refund Initiated"
                      : "Refunded";

                    return displayItems.length > 0 ? (
                      displayItems.map((item, idx) => (
                        <tr key={idx}>
                          <ModalTd>{idx + 1}</ModalTd>
                          <ModalTd>
                            {item.itemName || item.test_name || item.name || "—"}
                            {isBillReturned ? (
                              <span
                                style={{
                                  marginLeft: 8,
                                  fontSize: "0.7rem",
                                  color: "#92400e",
                                  background: "#fef3c7",
                                  border: "1px solid #fde68a",
                                  padding: "1px 6px",
                                  borderRadius: 4,
                                  fontWeight: 600,
                                }}
                              >
                                {refundBadgeLabel}
                              </span>
                            ) : null}
                          </ModalTd>
                          <ModalTd>{item.quantity || 1}</ModalTd>
                          <ModalTd>₹ {parseFloat(item.price || 0).toFixed(2)}</ModalTd>
                          <ModalTd>
                            ₹{" "}
                            {(
                              parseFloat(item.price || 0) *
                              parseInt(item.quantity || 1)
                            ).toFixed(2)}
                          </ModalTd>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <ModalTd
                          colSpan={5}
                          style={{ textAlign: "center", color: colors.textMuted }}
                        >
                          No items found
                        </ModalTd>
                      </tr>
                    );
                  })()}
                </tbody>
              </ModalTable>
              <ModalTotalRow>
                <span>Total:</span>
                <span>₹ {parseFloat(viewBill.total || 0).toFixed(2)}</span>
                <span style={{ marginLeft: 12 }}>
                  Discount: ₹ {viewBill.discount || "0.00"}
                </span>
                <span style={{ marginLeft: 12, color: colors.primary }}>
                  Net: ₹ {viewBill.finalPrice || "0.00"}
                </span>
              </ModalTotalRow>
            </ModalBody>
          </ModalBox>
        </ModalOverlay>
      )}
      {/* ── Delete Remarks Modal ── */}
      {deleteBill && (
        <ModalOverlay onClick={handleDeleteCancel}>
          <RemarksModalBox onClick={(e) => e.stopPropagation()}>
            <ModalHeader style={{ background: colors.danger }}>
              <ModalTitle>
                🗑️ Delete Remarks — Bill No:{" "}
                {deleteBill.investBillNo || deleteBill.EstBillNo}
              </ModalTitle>
              <ModalClose onClick={handleDeleteCancel}>✕</ModalClose>
            </ModalHeader>
            <RemarksModalBody>
              <Label>
                Reason for Deletion{" "}
                <span style={{ color: colors.danger, marginLeft: 2 }}>*</span>
              </Label>
              <RemarksTextarea
                $error={deleteRemarksErr}
                placeholder="Enter reason for deleting this bill..."
                value={deleteRemarks}
                onChange={(e) => {
                  setDeleteRemarks(e.target.value);
                  if (e.target.value.trim()) setDeleteRemarksErr(false);
                }}
                autoFocus
              />
              {deleteRemarksErr && (
                <ErrorText>
                  ⚠ Reason is required to proceed with deletion.
                </ErrorText>
              )}
            </RemarksModalBody>
            <RemarksModalFooter>
              <CancelBtn type="button" onClick={handleDeleteCancel}>
                Cancel
              </CancelBtn>
              <ConfirmBtn
                type="button"
                onClick={handleDeleteConfirm}
                style={{ background: colors.danger }}
              >
                🗑️ Confirm Delete
              </ConfirmBtn>
            </RemarksModalFooter>
          </RemarksModalBox>
        </ModalOverlay>
      )}
      {/* ── Edit Remarks Modal ── */}
      {remarksBill && (
        <ModalOverlay onClick={handleRemarksCancel}>
          <RemarksModalBox onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>
                ✏️ Edit Remarks — Bill No:{" "}
                {remarksBill.investBillNo || remarksBill.EstBillNo}
              </ModalTitle>
              <ModalClose onClick={handleRemarksCancel}>✕</ModalClose>
            </ModalHeader>
            <RemarksModalBody>
              <Label>
                Remarks{" "}
                <span style={{ color: colors.danger, marginLeft: 2 }}>*</span>
              </Label>
              <RemarksTextarea
                $error={remarksError}
                placeholder="Enter reason for editing this bill..."
                value={remarksValue}
                onChange={(e) => {
                  setRemarksValue(e.target.value);
                  if (e.target.value.trim()) setRemarksError(false);
                }}
                autoFocus
              />
              {remarksError && (
                <ErrorText>
                  ⚠ Remarks is required to proceed with edit.
                </ErrorText>
              )}
            </RemarksModalBody>
            <RemarksModalFooter>
              <CancelBtn type="button" onClick={handleRemarksCancel}>
                Cancel
              </CancelBtn>
              <ConfirmBtn type="button" onClick={handleRemarksConfirm}>
                ✏️ Proceed to Edit
              </ConfirmBtn>
            </RemarksModalFooter>
          </RemarksModalBox>
        </ModalOverlay>
      )}
      {/* ── Refund Items Modal ── */}
      {refundBill && (
        <ModalOverlay onClick={handleRefundCancel}>
          <RefundModalBox onClick={(e) => e.stopPropagation()}>
            <ModalHeader style={{ background: "#0891b2" }}>
              <ModalTitle>
                💸 Refund — Bill No:{" "}
                {refundBill.investBillNo || refundBill.EstBillNo}
              </ModalTitle>
              <ModalClose onClick={handleRefundCancel}>✕</ModalClose>
            </ModalHeader>

            <RefundModalBody>
              {Array.isArray(refundBill.item) && refundBill.item.length > 0 ? (
                <>
                  {isRefundPackage && (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "8px 12px",
                        borderRadius: 6,
                        background: "#f0f9ff",
                        border: "1px solid #bae6fd",
                        fontSize: "0.78rem",
                        color: "#0369a1",
                        marginBottom: 4,
                      }}
                    >
                      <span>
                        📦 <strong>Package Bill</strong>
                        {refundBill.bill_name ? ` (${refundBill.bill_name})` : ""} — Full package refund
                      </span>
                      <span style={{ fontWeight: 700, fontSize: "0.85rem" }}>
                        Final Price: ₹ {getPackageRefundAmount(refundBill).toFixed(2)}
                      </span>
                    </div>
                  )}

                  <SelectAllRow>
                    <input
                      type="checkbox"
                      id="refund-select-all"
                      checked={refundSelected.length === refundBill.item.length}
                      onChange={toggleSelectAll}
                    />
                    <label
                      htmlFor="refund-select-all"
                      style={{ cursor: "pointer" }}
                    >
                      {isRefundPackage
                        ? `Select Full Package (${refundBill.item.length} items)`
                        : `Select All (${refundBill.item.length} items)`}
                    </label>
                  </SelectAllRow>

                  {refundBill.item.map((it, idx) => {
                    const itemAmt =
                      parseFloat(it.price || 0) *
                      parseInt(it.quantity || 1, 10);
                    return (
                      <ItemCheckRow
                        key={idx}
                        $checked={refundSelected.includes(idx)}
                        style={isRefundPackage ? { cursor: "default" } : undefined}
                      >
                        <input
                          type="checkbox"
                          checked={refundSelected.includes(idx)}
                          disabled={isRefundPackage}
                          onChange={() => toggleRefundItem(idx)}
                        />
                        <ItemInfo>
                          <ItemName>{it.itemName}</ItemName>
                          <ItemMeta>
                            Qty: {it.quantity || 1}
                            {it.test_id ? `  ·  Test ID: ${it.test_id}` : ""}
                            {it.billTypeNo ? `  ·  ${it.billTypeNo}` : ""}
                          </ItemMeta>
                        </ItemInfo>
                        <ItemPrice>
                          {isRefundPackage && itemAmt === 0 ? (
                            <span
                              style={{
                                fontSize: "0.72rem",
                                fontWeight: 600,
                                color: "#0369a1",
                                background: "#e0f2fe",
                                padding: "2px 7px",
                                borderRadius: 4,
                              }}
                            >
                              Package Item
                            </span>
                          ) : (
                            `₹ ${itemAmt.toFixed(2)}`
                          )}
                        </ItemPrice>
                      </ItemCheckRow>
                    );
                  })}

                  <div style={{ marginTop: 4 }}>
                    <Label>
                      Remarks{" "}
                      <span style={{ color: colors.danger, marginLeft: 2 }}>
                        *
                      </span>
                    </Label>
                    <RemarksTextarea
                      $error={refundRemarksErr}
                      placeholder="Enter reason for refund..."
                      value={refundRemarks}
                      onChange={(e) => {
                        setRefundRemarks(e.target.value);
                        if (e.target.value.trim()) setRefundRemarksErr(false);
                      }}
                    />
                    {refundRemarksErr && (
                      <ErrorText>
                        ⚠ Remarks is required to process refund.
                      </ErrorText>
                    )}
                  </div>

                  <RefundSummaryBar>
                    <span>
                      {isRefundPackage
                        ? refundSelected.length > 0
                          ? `Full Package (${refundSelected.length} items) selected`
                          : "No package selected"
                        : `${refundSelected.length} item${refundSelected.length !== 1 ? "s" : ""} selected`}
                    </span>
                    <RefundTotal>
                      Refund Total: ₹ {refundTotal.toFixed(2)}
                    </RefundTotal>
                  </RefundSummaryBar>
                </>
              ) : (
                <EmptyState>
                  <p>No items found for this bill</p>
                </EmptyState>
              )}
            </RefundModalBody>

            <RemarksModalFooter>
              <CancelBtn type="button" onClick={handleRefundCancel}>
                Cancel
              </CancelBtn>
              <ConfirmRefundBtn
                type="button"
                onClick={handleRefundConfirm}
                disabled={!refundSelected.length || refundSubmitting}
              >
                {refundSubmitting ? "Processing..." : "💸 Confirm Refund"}
              </ConfirmRefundBtn>
            </RemarksModalFooter>
          </RefundModalBox>
        </ModalOverlay>
      )}
      {/* ── Refund History Modal ── */}
      {viewRefundBill && (
        <ModalOverlay onClick={() => setViewRefundBill(null)}>
          <ModalBox
            style={{ maxWidth: 640 }}
            onClick={(e) => e.stopPropagation()}
          >
            <ModalHeader style={{ background: "#0f766e" }}>
              <ModalTitle>
                🔁 Refunds — Bill No:{" "}
                {viewRefundBill.investBillNo || viewRefundBill.EstBillNo}
              </ModalTitle>
              <ModalClose onClick={() => setViewRefundBill(null)}>✕</ModalClose>
            </ModalHeader>

            <ModalBody>
              {viewRefundBill.refunds.map((r, ri) => (
                <div
                  key={ri}
                  style={{
                    marginBottom: 14,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 6,
                    overflow: "hidden",
                  }}
                >
                  {/* Refund bill header */}
                  <div
                    style={{
                      background: "#f1f5f9",
                      padding: "6px 10px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "0.78rem",
                      fontWeight: 600,
                      color: colors.textMain,
                    }}
                  >
                    <span>📄 {r.refundBillNo || `Refund #${ri + 1}`}</span>
                    <span style={{ fontWeight: 400, color: colors.textMuted }}>
                      {r.refundBillDate ? formatBillDate(r.refundBillDate) : ""}
                    </span>
                  </div>

                  {/* Remarks */}
                  {r.refundRemarks && (
                    <div
                      style={{
                        padding: "5px 10px",
                        fontSize: "0.76rem",
                        color: colors.textMuted,
                        borderBottom: `1px solid ${colors.border}`,
                        background: "#fffbeb",
                      }}
                    >
                      <span style={{ fontWeight: 600, color: colors.textMain }}>
                        Remarks:{" "}
                      </span>
                      {r.refundRemarks}
                    </div>
                  )}

                  {/* Items table */}
                  <ModalTable>
                    <thead>
                      <tr>
                        <ModalTh>Sl.No</ModalTh>
                        <ModalTh>Item Name</ModalTh>
                        <ModalTh>Qty</ModalTh>
                        <ModalTh>Price</ModalTh>
                        <ModalTh>Amount</ModalTh>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.isArray(r.item) && r.item.length > 0 ? (
                        r.item.map((it, idx) => (
                          <tr key={idx}>
                            <ModalTd>{idx + 1}</ModalTd>
                            <ModalTd>{it.itemName}</ModalTd>
                            <ModalTd>{it.quantity || 1}</ModalTd>
                            <ModalTd>
                              ₹ {parseFloat(it.price || 0).toFixed(2)}
                            </ModalTd>
                            <ModalTd>
                              ₹{" "}
                              {(
                                parseFloat(it.price || 0) *
                                parseInt(it.quantity || 1, 10)
                              ).toFixed(2)}
                            </ModalTd>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <ModalTd
                            colSpan={5}
                            style={{
                              textAlign: "center",
                              color: colors.textMuted,
                            }}
                          >
                            No items
                          </ModalTd>
                        </tr>
                      )}
                    </tbody>
                  </ModalTable>

                  {/* Refund subtotal */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      padding: "6px 10px",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      color: "#0891b2",
                      borderTop: `1px solid ${colors.border}`,
                    }}
                  >
                    Refund Total: ₹{" "}
                    {(() => {
                      const itemsSum = (Array.isArray(r.item) ? r.item : []).reduce(
                        (s, it) =>
                          s +
                          parseFloat(it.price || 0) *
                            parseInt(it.quantity || 1, 10),
                        0,
                      );
                      const storedRefundPrice = parseFloat(r.refund_finalPrice);
                      const displayTotal =
                        !isNaN(storedRefundPrice) &&
                        (storedRefundPrice > 0 || itemsSum === 0)
                          ? storedRefundPrice
                          : itemsSum;
                      return displayTotal.toFixed(2);
                    })()}
                  </div>
                </div>
              ))}
            </ModalBody>
          </ModalBox>
        </ModalOverlay>
      )}
      {/* ── Edit History Modal ── */}
      {viewEditHistoryBill && (
        <ModalOverlay onClick={() => setViewEditHistoryBill(null)}>
          <ModalBox
            style={{
              maxWidth: 760,
              maxHeight: "90vh",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <ModalHeader style={{ background: "#78350f" }}>
              <ModalTitle>
                📜 Edit History — Bill No:{" "}
                {viewEditHistoryBill.investBillNo ||
                  viewEditHistoryBill.EstBillNo}
              </ModalTitle>
              <ModalClose onClick={() => setViewEditHistoryBill(null)}>
                ✕
              </ModalClose>
            </ModalHeader>

            <ModalBody style={{ overflowY: "auto", padding: 16 }}>
              {Array.isArray(viewEditHistoryBill.history) &&
                viewEditHistoryBill.history.length > 0 ? (
                [...viewEditHistoryBill.history].reverse().map((entry, idx) => {
                  const editNum = viewEditHistoryBill.history.length - idx;
                  const isCash =
                    String(
                      entry.paymentMethod ||
                      viewEditHistoryBill.paymentMethod ||
                      "",
                    )
                      .trim()
                      .toLowerCase() === "cash";
                  return (
                    <div
                      key={idx}
                      style={{
                        marginBottom: 16,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        overflow: "hidden",
                        background: "#fff",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                      }}
                    >
                      {/* Header */}
                      <div
                        style={{
                          background: "#f8fafc",
                          padding: "8px 12px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          borderBottom: `1px solid ${colors.border}`,
                          flexWrap: "wrap",
                          gap: 8,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            flexWrap: "wrap",
                          }}
                        >
                          <span
                            style={{
                              background:
                                entry.action === "delete" ? "#fee2e2" : "#fef3c7",
                              color:
                                entry.action === "delete" ? "#b91c1c" : "#92400e",
                              fontWeight: 700,
                              fontSize: "0.74rem",
                              padding: "2px 8px",
                              borderRadius: 4,
                            }}
                          >
                            {entry.action === "delete"
                              ? "🗑️ Delete"
                              : `Edit #${editNum}`}
                          </span>
                          <span
                            style={{
                              background: isCash ? "#ecfdf5" : "#eff6ff",
                              color: isCash ? "#047857" : "#1d4ed8",
                              fontWeight: 700,
                              fontSize: "0.72rem",
                              padding: "2px 6px",
                              borderRadius: 4,
                              textTransform: "uppercase",
                            }}
                          >
                            {entry.paymentMethod ||
                              viewEditHistoryBill.paymentMethod ||
                              "—"}
                          </span>
                          {entry.is_approved === true ? (
                            <span
                              style={{
                                background: "#dcfce7",
                                color: "#166534",
                                fontWeight: 700,
                                fontSize: "0.72rem",
                                padding: "2px 6px",
                                borderRadius: 4,
                              }}
                            >
                              ✓ Approved
                            </span>
                          ) : isCash && entry.is_approved === false ? (
                            <span
                              style={{
                                background: "#fef3c7",
                                color: "#b45309",
                                fontWeight: 700,
                                fontSize: "0.72rem",
                                padding: "2px 6px",
                                borderRadius: 4,
                              }}
                            >
                              ⏳ Approval Pending
                            </span>
                          ) : null}
                          <span
                            style={{
                              fontSize: "0.76rem",
                              color: colors.textMuted,
                            }}
                          >
                            {entry.action === "delete"
                              ? "👤 Deleted by: "
                              : "👤 Edited by: "}
                            <strong>
                              {entry.modified_by_name ||
                                entry.modified_by ||
                                "—"}
                            </strong>
                          </span>
                        </div>
                        <span
                          style={{
                            fontSize: "0.74rem",
                            color: colors.textMuted,
                          }}
                        >
                          🕒 {formatBillDate(entry.modified_date)}
                        </span>
                      </div>

                      {/* Edit / Delete Remarks */}
                      {(entry.deleteRemarks || entry.editRemarks) && (
                        <div
                          style={{
                            padding: "6px 12px",
                            background: "#fffbeb",
                            borderBottom: `1px solid ${colors.border}`,
                            fontSize: "0.78rem",
                            color: "#92400e",
                          }}
                        >
                          <strong>Remarks:</strong>{" "}
                          {entry.deleteRemarks || entry.editRemarks}
                        </div>
                      )}

                      {/* Changes breakdown */}
                      <div style={{ padding: "8px 12px" }}>
                        {!entry.changes ||
                          Object.keys(entry.changes).length === 0 ? (
                          <div
                            style={{
                              fontSize: "0.76rem",
                              color: "#64748b",
                              fontStyle: "italic",
                            }}
                          >
                            No specific field value changes recorded; remarks: "
                            {entry.deleteRemarks || entry.editRemarks || "—"}"
                          </div>
                        ) : (
                          <table
                            style={{
                              width: "100%",
                              borderCollapse: "collapse",
                              fontSize: "0.75rem",
                            }}
                          >
                            <thead>
                              <tr
                                style={{
                                  background: "#f1f5f9",
                                  textAlign: "left",
                                }}
                              >
                                <th
                                  style={{
                                    padding: "6px 8px",
                                    border: `1px solid ${colors.border}`,
                                    width: "25%",
                                  }}
                                >
                                  Field Changed
                                </th>
                                <th
                                  style={{
                                    padding: "6px 8px",
                                    border: `1px solid ${colors.border}`,
                                    width: "37.5%",
                                    color: "#991b1b",
                                  }}
                                >
                                  Previous Value
                                </th>
                                <th
                                  style={{
                                    padding: "6px 8px",
                                    border: `1px solid ${colors.border}`,
                                    width: "37.5%",
                                    color: "#166534",
                                  }}
                                >
                                  Updated Value
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {Object.entries(entry.changes).map(
                                ([k, changeVal]) => {
                                  const isOldNewObj =
                                    changeVal &&
                                    typeof changeVal === "object" &&
                                    !Array.isArray(changeVal) &&
                                    ("old" in changeVal || "new" in changeVal);
                                  const oldVal = isOldNewObj
                                    ? changeVal.old
                                    : changeVal;
                                  const newVal = isOldNewObj
                                    ? changeVal.new
                                    : viewEditHistoryBill[k];

                                  const renderHistoryValue = (v) => {
                                    if (
                                      v === null ||
                                      v === undefined ||
                                      v === ""
                                    )
                                      return (
                                        <span
                                          style={{
                                            color: "#94a3b8",
                                            fontStyle: "italic",
                                          }}
                                        >
                                          — Empty —
                                        </span>
                                      );
                                    if (Array.isArray(v)) {
                                      return (
                                        <div
                                          style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: 3,
                                          }}
                                        >
                                          {v.map((item, ii) => (
                                            <div
                                              key={ii}
                                              style={{
                                                padding: "1px 4px",
                                                background: "#f8fafc",
                                                borderRadius: 3,
                                                border: "1px solid #e2e8f0",
                                              }}
                                            >
                                              •{" "}
                                              {typeof item === "string"
                                                ? item
                                                : item.itemName ||
                                                item.test_name ||
                                                JSON.stringify(item)}
                                              {item.price
                                                ? ` (₹${parseFloat(item.price).toFixed(2)})`
                                                : ""}
                                            </div>
                                          ))}
                                        </div>
                                      );
                                    }
                                    return String(v);
                                  };

                                  return (
                                    <tr key={k}>
                                      <td
                                        style={{
                                          padding: "6px 8px",
                                          border: `1px solid ${colors.border}`,
                                          fontWeight: 600,
                                        }}
                                      >
                                        {k
                                          .replace(/([A-Z])/g, " $1")
                                          .replace(/^./, (s) =>
                                            s.toUpperCase(),
                                          )}
                                      </td>
                                      <td
                                        style={{
                                          padding: "6px 8px",
                                          border: `1px solid ${colors.border}`,
                                          background: "#fff5f5",
                                        }}
                                      >
                                        {renderHistoryValue(oldVal)}
                                      </td>
                                      <td
                                        style={{
                                          padding: "6px 8px",
                                          border: `1px solid ${colors.border}`,
                                          background: "#f0fdf4",
                                        }}
                                      >
                                        {renderHistoryValue(newVal)}
                                      </td>
                                    </tr>
                                  );
                                },
                              )}
                            </tbody>
                          </table>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div
                  style={{
                    textAlign: "center",
                    padding: 24,
                    color: colors.textMuted,
                  }}
                >
                  No edit history available for this bill.
                </div>
              )}
            </ModalBody>
          </ModalBox>
        </ModalOverlay>
      )}

      {/* ── Print Modal (fast in-page preview, replaces window.open) ── */}
      {printJob && (
        <PrintModal
          bill={printJob.bill}
          doctors={doctors}
          isEstimate={printJob.isEstimate}
          isDuplicate={printJob.isDuplicate ?? true}
          onClose={() => setPrintJob(null)}
        />
      )}
    </PageContainer>
  );
};

export default BillsReport;