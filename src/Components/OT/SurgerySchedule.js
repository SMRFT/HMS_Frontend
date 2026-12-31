import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  RotateCcw,
  Save,
  X,
  FileDown,
  Pencil,
  Trash2,
  CheckCircle,
  CalendarClock,
  PackageCheck,
  PackageOpen,
  UserCircle,
  CheckCheck,
  Printer,
  FlaskConical,
  Pill,
  Hammer,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Undo2,
} from "lucide-react";
import { toast } from "react-toastify";
import apiRequest from "../../Auth/apiRequest";
import styled from "styled-components";
import PatientSearchModal from "../Common/PatientSearchModal";
import HighRiskBadge from "../Common/HighRiskBadge";
import { getPendingQty } from "./otPrintUtils";
import {
  colors,
  Container,
  Button,
  Label,
  Input,
  Select,
  Table,
  Th,
  Td,
  Tr,
  TableWrapper,
  NoResults,
} from "../GlobalStyles";

// ─── Layout ────────────────────────────────────────────────────────────────────
const PageWrapper = styled.div`
  width: 100%;
  padding: 16px;
`;

const TopBar = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
`;

const DateRow = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 10px;
  flex-wrap: wrap;
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const SmallLabel = styled.span`
  font-size: 0.78rem;
  color: ${colors.textMuted};
  font-weight: 500;
`;

const DateInput = styled.input`
  border: 1px solid ${colors.border};
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 0.84rem;
  color: ${colors.textMain};
  background: ${colors.background};
  outline: none;
  &:focus {
    border-color: ${colors.primary};
  }
`;

const TimeInput = styled.input`
  border: 1px solid ${colors.border};
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 0.84rem;
  width: 110px;
  color: ${colors.textMain};
  background: ${colors.background};
  outline: none;
  &:focus {
    border-color: ${colors.primary};
  }
`;

const IconBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: none;
  border-radius: 6px;
  padding: 7px 14px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s;
  &:hover {
    opacity: 0.85;
  }
`;

const GreenBtn = styled(IconBtn)`
  background: #16a34a;
  color: #fff;
`;
const TealBtn = styled(IconBtn)`
  background: #0d9488;
  color: #fff;
`;
const OrangeBtn = styled(IconBtn)`
  background: #ea580c;
  color: #fff;
`;
const DarkBtn = styled(IconBtn)`
  background: #334155;
  color: #fff;
`;
const DangerBtn = styled(IconBtn)`
  background: ${colors.danger};
  color: #fff;
  padding: 3px 8px;
  font-size: 0.75rem;
`;
const EditBtn = styled(IconBtn)`
  background: ${colors.secondary};
  color: #fff;
  padding: 3px 8px;
  font-size: 0.75rem;
`;

// ─── Form Panel ────────────────────────────────────────────────────────────────
const FormPanel = styled.div`
  background: #e8eff5;
  border: 1px solid ${colors.border};
  border-radius: 10px;
  padding: 16px 20px 20px;
  margin-bottom: 18px;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 10px 12px;
  align-items: end;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  grid-column: span ${({ span }) => span || 2};
`;

const Required = styled.span`
  color: ${colors.danger};
  margin-left: 2px;
`;

const SearchIconInput = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid ${colors.border};
  border-radius: 6px;
  overflow: hidden;
  background: #fff;
  & input {
    flex: 1;
    border: none;
    padding: 6px 8px;
    font-size: 0.84rem;
    outline: none;
    background: transparent;
    color: ${colors.textMain};
  }
  & button {
    background: #334155;
    border: none;
    color: #fff;
    padding: 6px 10px;
    cursor: pointer;
    display: flex;
    align-items: center;
    &:hover {
      background: #1e293b;
    }
  }
`;

const AgeGroup = styled.div`
  display: flex;
  gap: 4px;
  & input {
    width: 56px;
    border: 1px solid ${colors.border};
    border-radius: 6px;
    padding: 6px 6px;
    font-size: 0.82rem;
    outline: none;
    background: #f1f5f9;
    color: ${colors.textMain};
    text-align: center;
    &:focus {
      border-color: ${colors.primary};
    }
  }
`;

const ReadonlyInput = styled.input`
  border: 1px solid ${colors.border};
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 0.84rem;
  background: #f1f5f9;
  color: ${colors.textMuted};
  width: 100%;
  outline: none;
`;

const RadioGroup = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 7px 0;
  & label {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 0.84rem;
    cursor: pointer;
    color: ${colors.textMain};
  }
`;

const CheckLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.84rem;
  cursor: pointer;
  color: ${colors.textMain};
`;

// ─── Searchable (type-to-filter) dropdown ─────────────────────────────────────
const SSWrap = styled.div`
  position: relative;
  width: 100%;
`;

const SSInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  border: 1px solid ${colors.border};
  border-radius: 6px;
  padding: 6px 26px 6px 10px;
  font-size: 0.84rem;
  color: ${colors.textMain};
  background: #fff;
  outline: none;
  &:focus {
    border-color: ${colors.primary};
  }
`;

const SSCaret = styled.span`
  position: absolute;
  right: 9px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.65rem;
  color: #64748b;
  pointer-events: none;
`;

const SSList = styled.ul`
  position: absolute;
  top: calc(100% + 2px);
  left: 0;
  right: 0;
  z-index: 3000;
  margin: 0;
  padding: 4px 0;
  list-style: none;
  background: #fff;
  border: 1px solid ${colors.border};
  border-radius: 6px;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.15);
  max-height: 220px;
  overflow-y: auto;
  min-width: 180px;
`;

const SSItem = styled.li`
  padding: 6px 10px;
  font-size: 0.82rem;
  cursor: pointer;
  color: ${({ muted }) => (muted ? "#94a3b8" : "#1e293b")};
  background: ${({ active }) => (active ? "#e0f2fe" : "transparent")};
  font-weight: ${({ selected }) => (selected ? 700 : 400)};
  &:hover {
    background: #e0f2fe;
  }
`;

const SSEmpty = styled.li`
  padding: 8px 10px;
  font-size: 0.8rem;
  color: #94a3b8;
  font-style: italic;
`;

const staffLabel = (name, id) => (id ? `${name} (${id})` : name);

/**
 * Type-to-search dropdown.
 * options: [{ id, name }]
 * onChange receives a select-like event: { target: { name, value } }
 */
const SearchableSelect = ({
  name,
  value,
  onChange,
  options = [],
  placeholder = "-- Select --",
  style,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const wrapRef = useRef(null);
  const listRef = useRef(null);

  const selected = useMemo(
    () => options.find((o) => String(o.id) === String(value)),
    [options, value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    const starts = [];
    const contains = [];
    options.forEach((o) => {
      const n = String(o.name || "").toLowerCase();
      if (n.startsWith(q)) starts.push(o);
      else if (n.includes(q)) contains.push(o);
    });
    return [...starts, ...contains];
  }, [options, query]);

  // Close when clicking outside
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Keep highlighted item in view
  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector('[data-active="true"]');
    if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
  }, [highlight, open]);

  const commit = (id) => {
    if (typeof onChange === "function") {
      onChange({ target: { name, value: id } });
    }
    setOpen(false);
    setQuery("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setHighlight((h) => Math.min(h + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      if (open) {
        e.preventDefault();
        if (filtered[highlight]) commit(filtered[highlight].id);
      }
    } else if (e.key === "Escape") {
      if (open) {
        e.stopPropagation();
        setOpen(false);
        setQuery("");
      }
    } else if (e.key === "Tab") {
      setOpen(false);
      setQuery("");
    }
  };

  return (
    <SSWrap ref={wrapRef} style={style}>
      <SSInput
        type="text"
        autoComplete="off"
        placeholder={placeholder}
        value={open ? query : selected ? selected.name : ""}
        onFocus={() => {
          setOpen(true);
          setQuery("");
          setHighlight(0);
        }}
        onClick={() => {
          if (!open) {
            setOpen(true);
            setQuery("");
            setHighlight(0);
          }
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setHighlight(0);
          if (!open) setOpen(true);
        }}
        onKeyDown={handleKeyDown}
      />
      <SSCaret>▼</SSCaret>
      {open && (
        <SSList ref={listRef}>
          {value && (
            <SSItem muted onMouseDown={(e) => e.preventDefault()} onClick={() => commit("")}>
              {placeholder}
            </SSItem>
          )}
          {filtered.length === 0 ? (
            <SSEmpty>No matching doctor found</SSEmpty>
          ) : (
            filtered.map((o, idx) => (
              <SSItem
                key={o.id}
                data-active={idx === highlight ? "true" : "false"}
                active={idx === highlight}
                selected={String(o.id) === String(value)}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setHighlight(idx)}
                onClick={() => commit(o.id)}
              >
                {o.name}
              </SSItem>
            ))
          )}
        </SSList>
      )}
    </SSWrap>
  );
};

// ─── Additional Staff Section ──────────────────────────────────────────────────
const StaffSection = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-top: 14px;
`;

const StaffCard = styled.div`
  background: #f8fafc;
  border: 1px solid ${colors.border};
  border-radius: 8px;
  padding: 12px 14px;
`;

const StaffTitle = styled.div`
  font-size: 0.82rem;
  font-weight: 700;
  color: ${colors.textMain};
  margin-bottom: 10px;
`;

const StaffRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 6px;
`;

const TagChip = styled.span`
  background: #dbeafe;
  color: #1d4ed8;
  border-radius: 20px;
  padding: 2px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  & button {
    background: none;
    border: none;
    cursor: pointer;
    color: #1d4ed8;
    font-size: 0.85rem;
    padding: 0;
    line-height: 1;
    &:hover {
      color: #dc2626;
    }
  }
`;

// ─── Table Section ─────────────────────────────────────────────────────────────
const TableCard = styled.div`
  background: ${colors.surface};
  border-radius: 10px;
  border: 1px solid ${colors.border};
  padding: 14px 16px;
`;

const TableTopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  flex-wrap: wrap;
  gap: 8px;
`;

const ToggleGroup = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const ToggleLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.82rem;
  color: ${colors.textMain};
  cursor: pointer;
`;

const TableSearchInput = styled.input`
  border: 1px solid ${colors.border};
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 0.82rem;
  outline: none;
  width: 420px;
  max-width: 100%;
  &:focus {
    border-color: ${colors.primary};
  }
`;


const StatusBadge = styled.span`
  padding: 2px 9px;
  border-radius: 20px;
  font-size: 0.71rem;
  font-weight: 600;
  background: ${({ s }) =>
    s === "Scheduled"
      ? "#dbeafe"
      : s === "Confirmed"
        ? "#dcfce7"
        : s === "Completed"
          ? "#dcfce7"
          : s === "Postponed"
            ? "#ede9fe"
            : s === "Cancelled"
              ? "#fee2e2"
              : "#f1f5f9"};
  color: ${({ s }) =>
    s === "Scheduled"
      ? "#1d4ed8"
      : s === "Confirmed"
        ? "#15803d"
        : s === "Completed"
          ? "#16a34a"
          : s === "Postponed"
            ? "#7c3aed"
            : s === "Cancelled"
              ? "#dc2626"
              : "#374151"};
`;

const AdmissionBadge = styled.span`
  padding: 2px 9px;
  border-radius: 20px;
  font-size: 0.71rem;
  font-weight: 600;
  background: ${({ a }) =>
    a === "Admitted"
      ? "#dcfce7"
      : a === "Discharged"
        ? "#dbeafe"
        : a === "OP"
          ? "#f3e8ff"
          : "#fee2e2"};
  color: ${({ a }) =>
    a === "Admitted"
      ? "#16a34a"
      : a === "Discharged"
        ? "#1d4ed8"
        : a === "OP"
          ? "#6d28d9"
          : "#dc2626"};
`;

const StickyPatientTh = styled(Th)`
  position: sticky;
  left: 0;
  top: 0;
  z-index: 25;
  background: ${colors.tabBg};
  box-shadow: 3px 0 6px -2px rgba(0, 0, 0, 0.12);
  border-right: 1px solid ${colors.border};
  min-width: 180px;
`;

const StickyPatientTd = styled(Td)`
  position: sticky;
  left: 0;
  z-index: 15;
  background: #ffffff;
  box-shadow: 3px 0 6px -2px rgba(0, 0, 0, 0.12);
  border-right: 1px solid ${colors.border};
  min-width: 180px;
  tr:hover & {
    background: #f1f5f9;
  }
`;

const StickyActionTh = styled(Th)`
  position: sticky;
  right: 0;
  top: 0;
  z-index: 25;
  background: ${colors.tabBg};
  box-shadow: -3px 0 6px -2px rgba(0, 0, 0, 0.12);
  border-left: 1px solid ${colors.border};
  text-align: center;
`;

const StickyActionTd = styled(Td)`
  position: sticky;
  right: 0;
  z-index: 15;
  background: #ffffff;
  box-shadow: -3px 0 6px -2px rgba(0, 0, 0, 0.12);
  border-left: 1px solid ${colors.border};
  tr:hover & {
    background: #f1f5f9;
  }
`;
// Blinking red dot for emergency cases
const EmergencyDot = styled.span`
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #dc2626;
  margin-left: 5px;
  vertical-align: middle;
  animation: emergencyBlink 1s step-start infinite;
  @keyframes emergencyBlink {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0;
    }
  }
`;

// Emergency label shown beside status badge
const EmergencyTag = styled.span`
  font-size: 0.62rem;
  font-weight: 700;
  color: #dc2626;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-left: 4px;
  animation: emergencyBlink 1s step-start infinite;
  @keyframes emergencyBlink {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0;
    }
  }
`;

const ActionBtnRow = styled.div`
  display: flex;
  gap: 3px;
  align-items: center;
`;

// Individual icon button — tooltip shown via title attribute
const IconAction = styled.button`
  background: none;
  border: none;
  padding: 4px;
  border-radius: 5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background 0.15s,
    transform 0.1s;
  color: ${({ col, disabled }) => (disabled ? "#cbd5e1" : col || "#64748b")};
  cursor: ${({ disabled }) => (disabled ? "not-allowed" : "pointer")};
  opacity: ${({ disabled }) => (disabled ? 0.45 : 1)};
  pointer-events: ${({ disabled }) => (disabled ? "none" : "auto")};
  &:hover {
    background: ${({ col, disabled }) =>
    disabled ? "none" : col ? col + "18" : "#f1f5f9"};
    transform: ${({ disabled }) => (disabled ? "none" : "scale(1.15)")};
  }
`;

// Postpone date modal overlay
const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const PostponeBox = styled.div`
  background: #fff;
  border-radius: 12px;
  padding: 24px 28px;
  width: 340px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
`;

const PostponeTitle = styled.div`
  font-size: 1rem;
  font-weight: 700;
  color: ${colors.textMain};
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const PostponeBtns = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 16px;
`;

// ─── Consts ────────────────────────────────────────────────────────────────────
const today = () => new Date().toISOString().split("T")[0];

const formatTimeAMPM = (timeStr) => {
  if (!timeStr) return "--:--";
  const str = String(timeStr).slice(0, 5);
  const [hStr, mStr] = str.split(":");
  let h = parseInt(hStr, 10);
  if (isNaN(h)) return timeStr;
  const m = mStr || "00";
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12;
  h = h ? h : 12;
  const padH = String(h).padStart(2, "0");
  return `${padH}:${m} ${ampm}`;
};

const generateTimeOptions = () => {
  const options = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let min = 0; min < 60; min += 15) {
      const hh = String(hour).padStart(2, "0");
      const mm = String(min).padStart(2, "0");
      const timeVal = `${hh}:${mm}`;
      const period = hour >= 12 ? "PM" : "AM";
      const displayHour = hour % 12 === 0 ? 12 : hour % 12;
      const displayHourStr = String(displayHour).padStart(2, "0");
      const label = `${timeVal} (${displayHourStr}:${mm} ${period})`;
      options.push({ value: timeVal, label });
    }
  }
  return options;
};
const timeOptions = generateTimeOptions();
const BILL_TYPE_OPTIONS = [
  { value: "SUR01", label: "Surgery" },
  { value: "CAT01", label: "Cath Lab" },
];

const getSurgeryTypeLabel = (s) => {
  if (s?.surgery_category) return s.surgery_category;
  const bt = String(s?.billTypeNo || "").trim().toUpperCase();
  if (bt === "CAT01" || bt.includes("CATH")) return "Cath Lab";
  if (bt === "SUR01" || bt.includes("SUR")) return "Surgery";
  return "";
};

const emptyForm = {
  uhid_no: "",
  ip_number: "",
  patient_name: "",
  is_high_risk: false,
  high_risk_reason: "",
  address: "",
  age: "",
  age_type: "",
  gender: "",
  customer_type: "",
  company_name: "",
  company_code: "",
  ot_id: "",
  surgery_name: "",
  surgeon_id: "",
  scheduled_date: today(),
  startTime: "",
  endTime: "",
  surgery_type: "",
  ipop_type: "IP",
  is_emergency: false,
  anaesthetist_id: "",
  anesthesia_id: "",
  diagnosis: "",
  remarks: "",
  billTypeNo: "",
  surgery_category: "",
  is_pack_request_CSSD: false,
  is_pack_return_CSSD: false,
};


const ActionPopover = ({
  s,
  anchorEl,
  onClose,
  onEdit,
  onCancel,
  onPostpone,
  onReschedule,
  onCssdReq,
  onCssdReturn,
  onConfirm,
  onRevertConfirm,
  onLab,
  onMedicine,
  onImplant,
  canEdit,
  canDelete,
  canSchedule,
  canApprove,
  canLab,
  canMedicine,
  canImplant,
}) => {
  const isConfirmed = s.status === "Confirmed" || String(s.status || "").trim().toLowerCase() === "confirmed";
  const isCompleted = s.status === "Completed";
  const isCancelled = s.status === "Cancelled";
  const isPostponed = s.status === "Postponed" || Boolean(s.is_postponed);
  const isRescheduled = s.status === "Rescheduled";

  const lockEdit = isConfirmed || isCancelled || isCompleted;
  const lockCancel = isCancelled || isCompleted;
  const lockPostpone = isConfirmed || isCancelled || isCompleted || isRescheduled;
  const lockReschedule = (!isConfirmed && !isPostponed && !isRescheduled) || isCancelled || isCompleted;
  const lockConfirm = isCancelled || isCompleted;
  const lockRevertConfirm = !isConfirmed || isCancelled || isCompleted;
  const lockCssd = s.is_pack_request_CSSD && s.is_pack_return_CSSD;
  // Requisitions (Lab, Medicine, Implant) - enabled only when surgery status is Confirmed
  const requestsDisabled = !isConfirmed;
  const requestLockReason = !isConfirmed ? (isCancelled ? "Cancelled" : "Requires Confirmation") : "";

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const groups = [
    {
      title: "Schedule Management",
      items: [
        canEdit && {
          icon: <Pencil size={18} />,
          label: "Edit",
          subtext: "Modify Schedule",
          color: "#0d9488",
          disabled: lockEdit,
          onClick: onEdit,
        },
        canDelete && {
          icon: <X size={18} />,
          label: "Cancel",
          subtext: "Cancel Surgery",
          color: "#dc2626",
          disabled: lockCancel,
          onClick: onCancel,
        },
        canSchedule && {
          icon: <CalendarClock size={18} />,
          label: "Postpone",
          subtext: "Delay Timing",
          color: "#7c3aed",
          disabled: lockPostpone,
          onClick: onPostpone,
        },
        canSchedule && {
          icon: <RotateCcw size={18} />,
          label: "Reschedule",
          subtext: "New Date/Slot",
          color: "#0284c7",
          disabled: lockReschedule,
          onClick: onReschedule,
        },
        canApprove && {
          icon: <CheckCheck size={18} />,
          label:
            s.status === "Rescheduled"
              ? "Confirm Reschedule"
              : s.status === "Postponed"
                ? "Confirm Postpone"
                : "Confirm",
          subtext: "Approve Slot",
          color: "#ea580c",
          disabled: lockConfirm,
          onClick: onConfirm,
        },
        canApprove && {
          icon: <Undo2 size={18} />,
          label: "Revert Confirm",
          subtext: "Change to Scheduled",
          color: "#d97706",
          disabled: lockRevertConfirm,
          onClick: onRevertConfirm,
        },
      ].filter(Boolean),
    },
    {
      title: "CSSD Packs",
      items: [
        {
          icon: <PackageCheck size={18} />,
          label: "Pack Request",
          subtext: s.is_pack_request_CSSD ? "✓ Requested" : "Request sterile pack",
          color: s.is_pack_request_CSSD ? "#16a34a" : "#64748b",
          disabled: lockCssd,
          onClick: onCssdReq,
        },
        {
          icon: <PackageOpen size={18} />,
          label: "Pack Return",
          subtext: s.is_pack_return_CSSD ? "✓ Returned" : "Return to CSSD",
          color: s.is_pack_return_CSSD ? "#16a34a" : "#64748b",
          disabled: lockCssd,
          onClick: onCssdReturn,
        },
      ],
    },
    {
      title: "Clinical Requisitions",
      items: [
        canLab && {
          icon: <FlaskConical size={18} />,
          label: "Lab Request",
          subtext: requestsDisabled
            ? isCancelled
              ? "Cancelled"
              : "Requires Confirmation"
            : "Order investigations",
          color: "#0891b2",
          disabled: requestsDisabled,
          onClick: onLab,
        },
        canMedicine && {
          icon: <Pill size={18} />,
          label: "Medicine Request",
          subtext: requestsDisabled
            ? isCancelled
              ? "Cancelled"
              : "Requires Confirmation"
            : "Order drugs & kit",
          color: "#7c3aed",
          disabled: requestsDisabled,
          onClick: onMedicine,
        },
        canImplant && {
          icon: <Hammer size={18} />,
          label: "Implant Request",
          subtext: requestsDisabled
            ? isCancelled
              ? "Cancelled"
              : "Requires Confirmation"
            : "Request implants",
          color: "#b45309",
          disabled: requestsDisabled,
          onClick: onImplant,
        },
      ].filter(Boolean),
    },
  ];

  const modal = (
    <div
      className="ot-action-modal-overlay ot-action-popover"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.62)",
        backdropFilter: "blur(5px)",
        WebkitBackdropFilter: "blur(5px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 99999,
        padding: "16px",
      }}
    >
      <style>{`
        @keyframes otModalFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes otModalZoomIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
      <div
        className="ot-action-modal-card ot-action-popover"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#ffffff",
          borderRadius: 16,
          width: "100%",
          maxWidth: 620,
          boxShadow:
            "0 25px 60px -15px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(0, 0, 0, 0.06)",
          overflow: "hidden",
          animation: "otModalZoomIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(135deg, #136A63 0%, #0b4c47 100%)",
            color: "#ffffff",
            padding: "16px 22px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "1.08rem",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span>⚡ Surgery Action Panel</span>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  background: "rgba(255, 255, 255, 0.2)",
                  padding: "2px 8px",
                  borderRadius: 12,
                  letterSpacing: "0.04em",
                }}
              >
                Ref #{s.reference_no}
              </span>
            </div>

            {/* Patient Meta Strip */}
            <div
              style={{
                fontSize: "0.82rem",
                color: "rgba(255, 255, 255, 0.92)",
                marginTop: 6,
                display: "flex",
                alignItems: "center",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <span>
                Patient: <strong>{s.patient_name || "—"}</strong>
              </span>
              <span>•</span>
              <span>
                IP: <strong>{s.ip_number || "—"}</strong>
              </span>
              <span>•</span>
              <span>
                OT: <strong>{s.ot_name || "—"}</strong>
              </span>
              <span>•</span>
              <span
                style={{
                  background: isConfirmed
                    ? "rgba(34, 197, 94, 0.3)"
                    : isCompleted
                      ? "rgba(59, 130, 246, 0.3)"
                      : isCancelled
                        ? "rgba(239, 68, 68, 0.3)"
                        : "rgba(245, 158, 11, 0.3)",
                  padding: "2px 8px",
                  borderRadius: 10,
                  fontSize: "0.72rem",
                  fontWeight: 700,
                }}
              >
                {s.status}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: "rgba(255, 255, 255, 0.16)",
              color: "#ffffff",
              border: "none",
              borderRadius: "50%",
              width: 32,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.25rem",
              cursor: "pointer",
              transition: "background 0.15s",
              lineHeight: 1,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255, 255, 255, 0.16)";
            }}
            title="Close (Esc)"
          >
            ×
          </button>
        </div>

        {/* Modal Body */}
        <div
          style={{
            padding: "20px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            maxHeight: "75vh",
            overflowY: "auto",
            background: "#f8fafc",
          }}
        >
          {groups.map((group, gi) => (
            <div
              key={gi}
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: 12,
                padding: "14px 16px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
              }}
            >
              <div
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  color: "#64748b",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span>{group.title}</span>
                <span
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 600,
                    color: "#94a3b8",
                  }}
                >
                  {group.items.length} action
                  {group.items.length !== 1 ? "s" : ""}
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    group.items.length <= 2
                      ? `repeat(${group.items.length}, 1fr)`
                      : group.items.length === 3
                        ? "repeat(3, 1fr)"
                        : "repeat(auto-fit, minmax(105px, 1fr))",
                  gap: 10,
                }}
              >
                {group.items.map((item, ii) => (
                  <button
                    key={ii}
                    type="button"
                    disabled={item.disabled}
                    title={item.subtext || item.label}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (!item.disabled && typeof item.onClick === "function") {
                        try {
                          item.onClick();
                        } catch (err) {
                          console.error("Action handler error:", err);
                        }
                      }
                    }}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      padding: "12px 10px",
                      background: item.disabled ? "#f8fafc" : "#ffffff",
                      border: item.disabled
                        ? "1px solid #e2e8f0"
                        : "1px solid #cbd5e1",
                      borderRadius: 10,
                      cursor: item.disabled ? "not-allowed" : "pointer",
                      opacity: item.disabled ? 0.45 : 1,
                      transition: "all 0.16s ease",
                      boxShadow: item.disabled
                        ? "none"
                        : "0 1px 3px rgba(0,0,0,0.04)",
                    }}
                    onMouseEnter={(e) => {
                      if (!item.disabled) {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow = `0 6px 14px ${item.color}25`;
                        e.currentTarget.style.borderColor = item.color;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!item.disabled) {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow =
                          "0 1px 3px rgba(0,0,0,0.04)";
                        e.currentTarget.style.borderColor = "#cbd5e1";
                      }
                    }}
                  >
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: "50%",
                        background: item.disabled
                          ? "#e2e8f0"
                          : `${item.color}15`,
                        color: item.disabled ? "#94a3b8" : item.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "transform 0.15s ease",
                      }}
                    >
                      {item.icon}
                    </div>
                    <span
                      style={{
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        color: item.disabled ? "#94a3b8" : "#1e293b",
                        lineHeight: 1.2,
                        textAlign: "center",
                      }}
                    >
                      {item.label}
                    </span>
                    {item.subtext && (
                      <span
                        style={{
                          fontSize: "0.68rem",
                          color: item.disabled ? "#cbd5e1" : "#64748b",
                          textAlign: "center",
                          maxWidth: "100%",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.subtext}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: "12px 24px",
            background: "#ffffff",
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: "0.74rem", color: "#94a3b8" }}>
            Press{" "}
            <kbd
              style={{
                background: "#f1f5f9",
                border: "1px solid #cbd5e1",
                padding: "1px 5px",
                borderRadius: 4,
                fontSize: "0.7rem",
              }}
            >
              Esc
            </kbd>{" "}
            or click outside to close
          </span>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#f1f5f9",
              border: "1px solid #cbd5e1",
              borderRadius: 6,
              padding: "6px 16px",
              fontSize: "0.82rem",
              fontWeight: 600,
              color: "#475569",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#e2e8f0";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "#f1f5f9";
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
};
// ─────────────────────────────────────────────────────────────────────────────
const SurgerySchedule = () => {
  const HMSURL = process.env.REACT_APP_BACKEND_HMS_BASE_URL;
  const navigate = useNavigate();

  // ── Raise Lab Request → navigate to InvestigationBilling ─────────────────
  const raiseLabRequest = (s) => {
    if (!s) return;
    if (s?.status && String(s.status).trim().toLowerCase() !== "confirmed") {
      toast.warning("Clinical Requisitions are allowed only when surgery status is Confirmed");
      return;
    }
    const ip = s.ip_number || s.ipNumber || s.inpatient_number || "";
    const uhid = s.uhid || s.uhid_no || s.UHID || "";
    const patientName = s.patient_name || s.patientName || s.firstName || "";
    navigate("/OTLabBilling", {
      state: {
        patientData: {
          uhid: uhid,
          ipNumber: ip,
          patient_name: patientName,
          firstName: patientName,
          lastName: s.lastName || "",
          salutation: s.salutation || "",
          age: String(s.age || ""),
          age_type: String(s.age_type || s.ageType || ""),
          gender: s.gender || "",
          ot_name: s.ot_name || s.ot_id || "",
          customer_type: s.customer_type || s.customerType || "",
          company_name: s.company_name || s.companyName || "",
          company_code: s.company_code || "",
          is_emergency: !!s.is_emergency,
          doctor: s.surgeon_name || s.surgeonName || s.surgeon_id || s.surgeonId || "",
          surgeryRef: s.reference_no || s.surgeryRef || "",
          billTypeNo: s.billTypeNo || "",
          surgeryCategory:
            s.billTypeNo === "CAT01"
              ? "Cath Lab"
              : s.billTypeNo === "SUR01"
                ? "Surgery"
                : s.surgery_category || "",
        },
      },
    });
  };

  // ── Raise Medicine Request → navigate to OTMedicineBilling ──────────────
  const raiseMedicineRequest = (s) => {
    if (!s) return;
    if (s?.status && String(s.status).trim().toLowerCase() !== "confirmed") {
      toast.warning("Clinical Requisitions are allowed only when surgery status is Confirmed");
      return;
    }
    const ip = s.ip_number || s.ipNumber || s.inpatient_number || "";
    const uhid = s.uhid || s.uhid_no || s.UHID || "";
    const patientName = s.patient_name || s.patientName || s.firstName || "";
    navigate("/OTMedicineBilling", {
      state: {
        patientData: {
          uhid: uhid,
          ipNumber: ip,
          patient_name: patientName,
          firstName: patientName,
          lastName: s.lastName || "",
          salutation: s.salutation || "",
          age: String(s.age || ""),
          age_type: String(s.age_type || s.ageType || ""),
          gender: s.gender || "",
          customer_type: s.customer_type || s.customerType || "",
          customerType: s.customer_type || s.customerType || "",
          company_name: s.company_name || s.companyName || "",
          companyName: s.company_name || s.companyName || "",
          company_code: s.company_code || "",
          is_emergency: !!s.is_emergency,
          admittingDoctor: s.surgeon_name || s.surgeonName || s.surgeon_id || s.surgeonId || "",
          surgeonName: s.surgeon_name || s.surgeonName || "",
          surgeonId: s.surgeon_id || s.surgeonId || "",
          ot_name: s.ot_name || s.ot_id || "",
          roomNo: s.ot_name || s.ot_id || "",
          bedNo: s.bedNo || "",
          surgeryRef: s.reference_no || s.surgeryRef || "",
          billTypeNo: s.billTypeNo || "",
          surgeryCategory:
            s.billTypeNo === "CAT01"
              ? "Cath Lab"
              : s.billTypeNo === "SUR01"
                ? "Surgery"
                : s.surgery_category || "",
        },
      },
    });
  };

  // ── Raise Implant Request → navigate to OTImplantRequest ────────────────
  const raiseImplantRequest = (s) => {
    if (!s) return;
    if (s?.status && String(s.status).trim().toLowerCase() !== "confirmed") {
      toast.warning("Clinical Requisitions are allowed only when surgery status is Confirmed");
      return;
    }
    const ip = s.ip_number || s.ipNumber || s.inpatient_number || "";
    const uhid = s.uhid || s.uhid_no || s.UHID || "";
    const patientName = s.patient_name || s.patientName || s.firstName || "";
    navigate("/OTImplantRequest", {
      state: {
        patientData: {
          uhid: uhid,
          ipNumber: ip,
          patient_name: patientName,
          firstName: patientName,
          lastName: s.lastName || "",
          salutation: s.salutation || "",
          age: String(s.age || ""),
          age_type: String(s.age_type || s.ageType || ""),
          gender: s.gender || "",
          customer_type: s.customer_type || s.customerType || "",
          customerType: s.customer_type || s.customerType || "",
          company_name: s.company_name || s.companyName || "",
          companyName: s.company_name || s.companyName || "",
          company_code: s.company_code || "",
          is_emergency: !!s.is_emergency,
          surgeonName: s.surgeon_name || s.surgeonName || "",
          surgeonId: s.surgeon_id || s.surgeonId || "",
          ot_name: s.ot_name || s.ot_id || "",
          roomNo: s.ot_name || s.ot_id || "",
          bedNo: s.bedNo || "",
          surgeryRef: s.reference_no || s.surgeryRef || "",
          billTypeNo: s.billTypeNo || "",
          surgeryCategory:
            s.billTypeNo === "CAT01"
              ? "Cath Lab"
              : s.billTypeNo === "SUR01"
                ? "Surgery"
                : s.surgery_category || "",
        },
      },
    });
  };

  // Date filter
  const [fromDate, setFromDate] = useState(today());
  const [toDate, setToDate] = useState(today());
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [errorMsg, setErrorMsg] = useState("");
  const [addAnes, setAddAnes] = useState([]); // [{ id, name }]
  const [addDoctors, setAddDoctors] = useState([]); // [{ id, name }]
  const [anesInput, setAnesInput] = useState("");
  const [docInput, setDocInput] = useState("");
  const [scheduleList, setScheduleList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeFilters, setActiveFilters] = useState(new Set());
  const [openPopover, setOpenPopover] = useState(null);
  const anchorRefs = React.useRef({});
  const [popoverData, setPopoverData] = useState(null);
  const allowedActions = JSON.parse(
    localStorage.getItem("allowedActions") || "[]",
  );
  const canEdit = allowedActions.includes("HMS-P-OTSSE-RW");
  const canDelete = allowedActions.includes("HMS-P-OTSSD-RW");
  const canSchedule = allowedActions.includes("HMS-P-OTSSU-RW");
  const canApprove = allowedActions.includes("HMS-P-OTSSA-RW");
  const canLab = allowedActions.includes("HMS-P-IB-RW");
  const canMedicine = allowedActions.includes("HMS-P-OTMB-RW");
  const canImplant = allowedActions.includes("HMS-P-OTIR-RW");

  const toggleFilter = (key) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };
  const [tableSearch, setTableSearch] = useState("");
  const [selectedDoctorFilter, setSelectedDoctorFilter] = useState("");
  const [selectedSurgeryTypeFilter, setSelectedSurgeryTypeFilter] = useState("");
  const [selectedMajorMinorFilter, setSelectedMajorMinorFilter] = useState("");


  // Dropdown options
  const [otOptions, setOtOptions] = useState([]);
  const [surgicalItems, setSurgicalItems] = useState([]); // from investigation-items API
  const [doctorOptions, setDoctorOptions] = useState([]); // shared: surgeon + anaesthetist + staff
  const [anesNameOptions, setAnesNameOptions] = useState([]);
  const [diagnosisOptions, setDiagnosisOptions] = useState([]);
  const [otStaffOptions, setOtStaffOptions] = useState([]); // department DEPT021 staff

  // ── Diagnosis Master CRUD Modal State ───────────────────────────────────
  const [showDiagnosisModal, setShowDiagnosisModal] = useState(false);
  const [diagnosisFormName, setDiagnosisFormName] = useState("");
  const [editingDiagnosis, setEditingDiagnosis] = useState(null);
  const [diagnosisSearch, setDiagnosisSearch] = useState("");
  const [diagnosisSubmitting, setDiagnosisSubmitting] = useState(false);

  // ── Confirm Modal & Staff Assignment State ──────────────────────────────
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [scrubNurses, setScrubNurses] = useState([]);
  const [anesthesiaTechs, setAnesthesiaTechs] = useState([]);
  const [floorNurses, setFloorNurses] = useState([]);
  const [scrubInput, setScrubInput] = useState("");
  const [anesTechInput, setAnesTechInput] = useState("");
  const [floorNurseInput, setFloorNurseInput] = useState("");


  // ── Postpone & Reschedule modal state ───────────────────────────────────
  const [postponeTarget, setPostponeTarget] = useState(null);
  const [rescheduleMode, setRescheduleMode] = useState("postpone"); // "postpone" | "reschedule"
  const [postponeDate, setPostponeDate] = useState("");
  const [postponeStartTime, setPostponeStartTime] = useState("");
  const [postponeEndTime, setPostponeEndTime] = useState("");
  const [postponeRemarks, setPostponeRemarks] = useState("");
  const [isSubmittingPostpone, setIsSubmittingPostpone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Print Pending Medicine / Implant Pending Tab State ────────────────────
  const [activeTab, setActiveTab] = useState("schedule"); // "schedule" | "pendingMedicine" | "pendingImplant"
  const [pendingMedicineList, setPendingMedicineList] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(false);
  const [pendingSearch, setPendingSearch] = useState("");
  const [expandedPendingReqs, setExpandedPendingReqs] = useState(new Set());

  const [pendingImplantList, setPendingImplantList] = useState([]);
  const [pendingImplantLoading, setPendingImplantLoading] = useState(false);
  const [pendingImplantSearch, setPendingImplantSearch] = useState("");
  const [expandedImplantReqs, setExpandedImplantReqs] = useState(new Set());

  // ── Mandatory fields required to enable Quick Requisition buttons ─────────
  const isOpMode =
    formData.surgery_type === "Minor" && formData.ipop_type === "OP";

  const missingRequisitionFields = useMemo(() => {
    const missing = [];
    if (!String(formData.surgery_type || "").trim()) missing.push("Surgery Type");
    if (isOpMode) {
      if (!String(formData.uhid_no || "").trim()) missing.push("UHID No");
    } else {
      if (!String(formData.ip_number || "").trim()) missing.push("IP No");
    }
    if (!String(formData.ot_id || "").trim()) missing.push("Operation Theater");
    if (!String(formData.billTypeNo || "").trim()) missing.push("Category");
    if (!String(formData.surgery_name || "").trim()) missing.push("Surgery Name");
    if (!String(formData.surgeon_id || "").trim()) missing.push("Scheduled Surgeon");
    if (!formData.scheduled_date) missing.push("Scheduled Date");
    return missing;
  }, [
    isOpMode,
    formData.uhid_no,
    formData.ip_number,
    formData.surgery_type,
    formData.ot_id,
    formData.billTypeNo,
    formData.surgery_name,
    formData.surgeon_id,
    formData.scheduled_date,
  ]);

  const requisitionsEnabled = missingRequisitionFields.length === 0;


  // ── Helper to check if time slot is disabled due to active schedule ──
  const isTimeDisabled = useCallback(
    (timeSlot) => {
      if (!formData.ot_id || !formData.scheduled_date) return false;

      const targetDateStr = String(formData.scheduled_date).split("T")[0];

      return scheduleList.some((s) => {
        // Exclude current item if editing
        if (editItem && s.reference_no === editItem.reference_no) return false;

        // Exclude cancelled / inactive schedules
        if (s.status === "Cancelled" || s.is_active === false) return false;

        // Must match selected OT
        if (String(s.ot_id) !== String(formData.ot_id)) return false;

        // Effective scheduled date
        const effectiveDate = s.rescheduled_date || s.postponed_date || s.scheduled_date;
        if (!effectiveDate) return false;
        const effectiveDateStr = String(effectiveDate).split("T")[0];

        if (effectiveDateStr !== targetDateStr) return false;

        // Effective start and end times
        const sStart = s.rescheduled_startTime || s.post_startTime || s.startTime;
        const sEnd = s.rescheduled_endTime || s.post_endTime || s.endTime;

        if (!sStart) return false;

        const startHHMM = sStart.slice(0, 5);
        const endHHMM = sEnd ? sEnd.slice(0, 5) : "";

        if (endHHMM && endHHMM > startHHMM) {
          return timeSlot >= startHHMM && timeSlot < endHHMM;
        } else {
          return timeSlot === startHHMM;
        }
      });
    },
    [formData.ot_id, formData.scheduled_date, scheduleList, editItem]
  );

  const isEndTimeDisabled = useCallback(
    (timeSlot) => {
      if (!formData.ot_id || !formData.scheduled_date) return false;

      const targetDateStr = String(formData.scheduled_date).split("T")[0];

      return scheduleList.some((s) => {
        if (editItem && s.reference_no === editItem.reference_no) return false;
        if (s.status === "Cancelled" || s.is_active === false) return false;
        if (String(s.ot_id) !== String(formData.ot_id)) return false;

        const effectiveDate = s.rescheduled_date || s.postponed_date || s.scheduled_date;
        if (!effectiveDate) return false;
        const effectiveDateStr = String(effectiveDate).split("T")[0];

        if (effectiveDateStr !== targetDateStr) return false;

        const sStart = s.rescheduled_startTime || s.post_startTime || s.startTime;
        const sEnd = s.rescheduled_endTime || s.post_endTime || s.endTime;

        if (!sStart) return false;

        const startHHMM = sStart.slice(0, 5);
        const endHHMM = sEnd ? sEnd.slice(0, 5) : "";

        if (endHHMM && endHHMM > startHHMM) {
          return timeSlot > startHHMM && timeSlot <= endHHMM;
        } else {
          return timeSlot === startHHMM;
        }
      });
    },
    [formData.ot_id, formData.scheduled_date, scheduleList, editItem]
  );

  // ── Helper to check if staff is already assigned in overlapping active schedule ──
  const isStaffDisabledInModal = useCallback(
    (stId) => {
      if (!confirmTarget) return false;

      const targetDateStr = String(
        confirmTarget.rescheduled_date ||
        confirmTarget.postponed_date ||
        confirmTarget.scheduled_date || "",
      ).split("T")[0];

      const targetStart =
        confirmTarget.rescheduled_startTime ||
        confirmTarget.post_startTime ||
        confirmTarget.startTime;
      const targetEnd =
        confirmTarget.rescheduled_endTime ||
        confirmTarget.post_endTime ||
        confirmTarget.endTime;

      if (!targetDateStr || !targetStart) return false;

      const tStartHHMM = targetStart.slice(0, 5);
      const tEndHHMM = targetEnd ? targetEnd.slice(0, 5) : "";

      return scheduleList.some((s) => {
        if (s.reference_no === confirmTarget.reference_no) return false;
        if (s.status === "Cancelled" || s.is_active === false) return false;

        const sDate = s.rescheduled_date || s.postponed_date || s.scheduled_date;
        if (!sDate) return false;
        const sDateStr = String(sDate).split("T")[0];
        if (sDateStr !== targetDateStr) return false;

        const sStart = s.rescheduled_startTime || s.post_startTime || s.startTime;
        const sEnd = s.rescheduled_endTime || s.post_endTime || s.endTime;
        if (!sStart) return false;

        const sStartHHMM = sStart.slice(0, 5);
        const sEndHHMM = sEnd ? sEnd.slice(0, 5) : "";

        let isOverlap = false;
        if (
          sEndHHMM &&
          tEndHHMM &&
          sEndHHMM > sStartHHMM &&
          tEndHHMM > tStartHHMM
        ) {
          isOverlap = sStartHHMM < tEndHHMM && sEndHHMM > tStartHHMM;
        } else {
          isOverlap = sStartHHMM === tStartHHMM;
        }

        if (!isOverlap) return false;

        // Check if employee is surgeon or anaesthetist in s
        if (String(s.surgeon_id) === String(stId)) return true;
        if (String(s.anaesthetist_id) === String(stId)) return true;

        // Check assigned_staff
        let assignedArr = s.assigned_staff_details || [];
        if (!assignedArr.length) {
          try {
            assignedArr =
              typeof s.assigned_staff === "string"
                ? JSON.parse(s.assigned_staff)
                : s.assigned_staff || [];
          } catch { }
        }

        if (Array.isArray(assignedArr)) {
          const foundAssigned = assignedArr.some(
            (item) =>
              String(item.employee_id || item.id) === String(stId),
          );
          if (foundAssigned) return true;
        }

        return false;
      });
    },
    [confirmTarget, scheduleList],
  );

  // ── Helpers to check if time slot is disabled in Postpone / Reschedule modal ──
  const isPostponeTimeDisabled = useCallback(
    (timeSlot) => {
      if (!postponeTarget || !postponeDate) return false;
      const targetDateStr = String(postponeDate).split("T")[0];
      const otId = postponeTarget.ot_id;

      return scheduleList.some((s) => {
        if (s.reference_no === postponeTarget.reference_no) return false;
        if (s.status === "Cancelled" || s.is_active === false) return false;
        if (String(s.ot_id) !== String(otId)) return false;

        const effectiveDate = s.rescheduled_date || s.postponed_date || s.scheduled_date;
        if (!effectiveDate) return false;
        const effectiveDateStr = String(effectiveDate).split("T")[0];
        if (effectiveDateStr !== targetDateStr) return false;

        const sStart = s.rescheduled_startTime || s.post_startTime || s.startTime;
        const sEnd = s.rescheduled_endTime || s.post_endTime || s.endTime;
        if (!sStart) return false;

        const startHHMM = sStart.slice(0, 5);
        const endHHMM = sEnd ? sEnd.slice(0, 5) : "";

        if (endHHMM && endHHMM > startHHMM) {
          return timeSlot >= startHHMM && timeSlot < endHHMM;
        } else {
          return timeSlot === startHHMM;
        }
      });
    },
    [postponeTarget, postponeDate, scheduleList],
  );

  const isPostponeEndTimeDisabled = useCallback(
    (timeSlot) => {
      if (!postponeTarget || !postponeDate) return false;
      const targetDateStr = String(postponeDate).split("T")[0];
      const otId = postponeTarget.ot_id;

      return scheduleList.some((s) => {
        if (s.reference_no === postponeTarget.reference_no) return false;
        if (s.status === "Cancelled" || s.is_active === false) return false;
        if (String(s.ot_id) !== String(otId)) return false;

        const effectiveDate = s.rescheduled_date || s.postponed_date || s.scheduled_date;
        if (!effectiveDate) return false;
        const effectiveDateStr = String(effectiveDate).split("T")[0];
        if (effectiveDateStr !== targetDateStr) return false;

        const sStart = s.rescheduled_startTime || s.post_startTime || s.startTime;
        const sEnd = s.rescheduled_endTime || s.post_endTime || s.endTime;
        if (!sStart) return false;

        const startHHMM = sStart.slice(0, 5);
        const endHHMM = sEnd ? sEnd.slice(0, 5) : "";

        if (endHHMM && endHHMM > startHHMM) {
          return timeSlot > startHHMM && timeSlot <= endHHMM;
        } else {
          return timeSlot === startHHMM;
        }
      });
    },
    [postponeTarget, postponeDate, scheduleList],
  );



  // ── Helpers ───────────────────────────────────────────────────────────────

  const getAllAssignedStaff = useCallback((s) => {
    const list = [];
    if (s.surgeon_name) {
      list.push({ title: "Surgeon", name: s.surgeon_name, id: s.surgeon_id });
    }
    if (s.anaesthetist_name) {
      list.push({ title: "Anesthetist", name: s.anaesthetist_name, id: s.anaesthetist_id });
    }

    // Additional Anaesthetists
    if (Array.isArray(s.additional_anaesthetists_names) && s.additional_anaesthetists_names.length) {
      s.additional_anaesthetists_names.forEach((name) => {
        if (name) list.push({ title: "Add. Anesthetist", name });
      });
    }

    // Additional Doctors
    if (Array.isArray(s.additional_doctors_names) && s.additional_doctors_names.length) {
      s.additional_doctors_names.forEach((name) => {
        if (name) list.push({ title: "Add. Doctor", name });
      });
    }

    // Assigned OT Staff (Scrub Nurse, Anesthesia Technician, Floor Nurse)
    let staffList = s.assigned_staff_details || [];
    if (!staffList.length) {
      try {
        staffList = typeof s.assigned_staff === "string" ? JSON.parse(s.assigned_staff) : (s.assigned_staff || []);
      } catch { }
    }
    if (Array.isArray(staffList)) {
      staffList.forEach((st) => {
        const eid = st.employee_id || st.id;
        const found = otStaffOptions.find((o) => o.id === eid);
        const name = st.name || (found ? found.name : eid);
        if (name) list.push({ title: st.title || "Staff", name, id: eid });
      });
    }

    return list;
  }, [otStaffOptions]);

  const isDoctorInSchedule = useCallback((s, docId) => {
    if (!docId) return true;
    const strDocId = String(docId).trim();
    const foundDoc = doctorOptions.find((d) => String(d.id).trim() === strDocId);
    const docName = foundDoc ? foundDoc.name.toLowerCase() : "";

    if (String(s.surgeon_id || "").trim() === strDocId) return true;
    if (String(s.anaesthetist_id || "").trim() === strDocId) return true;

    if (s.surgeon_name && docName && s.surgeon_name.toLowerCase().includes(docName)) return true;
    if (s.anaesthetist_name && docName && s.anaesthetist_name.toLowerCase().includes(docName)) return true;

    if (Array.isArray(s.additional_anaesthetists_names)) {
      if (s.additional_anaesthetists_names.some((n) => docName && n && n.toLowerCase().includes(docName))) return true;
    }
    if (Array.isArray(s.additional_doctors_names)) {
      if (s.additional_doctors_names.some((n) => docName && n && n.toLowerCase().includes(docName))) return true;
    }

    const allStaff = s.assigned_staff_details || [];
    if (allStaff.some((st) => String(st.employee_id || st.id).trim() === strDocId)) return true;

    return false;
  }, [doctorOptions]);


  // Safely extract array from any API response shape
  const toArray = (res) => {
    if (!res || !res.success) return [];
    const d = res.data;
    if (Array.isArray(d)) return d;
    if (Array.isArray(d?.data)) return d.data;
    if (Array.isArray(d?.results)) return d.results;
    return [];
  };

  // Normalize doctor shape → always { id, name }
  // Handles: { employeeId, employeeName } OR { doctor_id, doctor_name } OR { id, name }
  const normalizeDoctors = (arr) =>
    arr.map((d) => ({
      id: d.employeeId || d.doctor_id || d.id || "",
      name: d.employeeName || d.doctor_name || d.name || "",
    }));

  useEffect(() => {
    const handler = (e) => {
      // Allow clicks inside popovers, modal portal, or action wrap
      if (e.target.closest(".action-popover-wrap")) return;
      if (e.target.closest(".ot-action-popover")) return;
      if (e.target.closest(".ot-action-modal-card")) return;
      if (e.target.closest(".ot-action-modal-overlay")) return;
      setOpenPopover(null);
      setPopoverData(null);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const fetchDiagnoses = useCallback(async () => {
    try {
      const diagnosisRes = await apiRequest(`${HMSURL}list_diagnosis/`, "GET");
      setDiagnosisOptions(toArray(diagnosisRes));
    } catch {
      // Non-blocking
    }
  }, [HMSURL]);

  const openDiagnosisModal = () => {
    setEditingDiagnosis(null);
    setDiagnosisFormName("");
    setDiagnosisSearch("");
    setShowDiagnosisModal(true);
    fetchDiagnoses();
  };

  const closeDiagnosisModal = () => {
    setShowDiagnosisModal(false);
    setEditingDiagnosis(null);
    setDiagnosisFormName("");
    setDiagnosisSearch("");
  };

  const handleSaveDiagnosis = async (e) => {
    if (e) e.preventDefault();
    const trimmed = String(diagnosisFormName || "").trim();
    if (!trimmed) {
      toast.error("Please enter a diagnosis name");
      return;
    }
    setDiagnosisSubmitting(true);
    try {
      if (editingDiagnosis) {
        const res = await apiRequest(
          `${HMSURL}update_diagnosis/${editingDiagnosis.diagnostics_id}/`,
          "PUT",
          { diagnostics_name: trimmed }
        );
        if (res.success) {
          const updatedName = res.data?.data?.diagnostics_name || trimmed;
          toast.success("Diagnosis updated successfully");
          if (formData.diagnosis === editingDiagnosis.diagnostics_name) {
            setFormData((prev) => ({ ...prev, diagnosis: updatedName }));
          }
          setEditingDiagnosis(null);
          setDiagnosisFormName("");
          await fetchDiagnoses();
        } else {
          toast.error(res.data?.message || res.message || res.error || "Failed to update diagnosis");
        }
      } else {
        const res = await apiRequest(`${HMSURL}create_diagnosis/`, "POST", {
          diagnostics_name: trimmed,
        });
        if (res.success) {
          const createdName = res.data?.data?.diagnostics_name || trimmed;
          toast.success("Diagnosis added successfully");
          setFormData((prev) => ({ ...prev, diagnosis: createdName }));
          setDiagnosisFormName("");
          await fetchDiagnoses();
        } else {
          toast.error(res.data?.message || res.message || res.error || "Failed to add diagnosis");
        }
      }
    } catch {
      toast.error("Error saving diagnosis");
    } finally {
      setDiagnosisSubmitting(false);
    }
  };

  const handleDeleteDiagnosis = async (diag) => {
    if (!diag?.diagnostics_id) return;
    if (!window.confirm(`Delete diagnosis "${diag.diagnostics_name}"?`)) return;
    try {
      const res = await apiRequest(
        `${HMSURL}delete_diagnosis/${diag.diagnostics_id}/`,
        "DELETE"
      );
      if (res.success) {
        toast.success("Diagnosis deleted successfully");
        if (formData.diagnosis === diag.diagnostics_name) {
          setFormData((prev) => ({ ...prev, diagnosis: "" }));
        }
        if (editingDiagnosis?.diagnostics_id === diag.diagnostics_id) {
          setEditingDiagnosis(null);
          setDiagnosisFormName("");
        }
        await fetchDiagnoses();
      } else {
        toast.error(res.data?.message || res.message || res.error || "Failed to delete diagnosis");
      }
    } catch {
      toast.error("Error deleting diagnosis");
    }
  };

  const filteredModalDiagnoses = useMemo(() => {
    const q = diagnosisSearch.trim().toLowerCase();
    if (!q) return diagnosisOptions;
    return diagnosisOptions.filter(
      (d) =>
        String(d.diagnostics_name || "").toLowerCase().includes(q) ||
        String(d.diagnostics_id || "").includes(q)
    );
  }, [diagnosisOptions, diagnosisSearch]);

  // ── Fetch masters ─────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchMasters = async () => {
      try {
        const [otRes, doctorRes, anesNameRes, diagnosisRes, otStaffRes] =
          await Promise.all([
            apiRequest(`${HMSURL}list_ots/`, "GET"),
            apiRequest(`${HMSURL}doctor_list_diagnostics/`, "GET"),
            apiRequest(`${HMSURL}list_anes/`, "GET"),
            apiRequest(`${HMSURL}list_diagnosis/`, "GET"),
            apiRequest(`${HMSURL}ot_staffs/`, "GET"),
          ]);

        setOtOptions(toArray(otRes));
        setAnesNameOptions(toArray(anesNameRes));

        const doctors = normalizeDoctors(toArray(doctorRes));
        setDoctorOptions(doctors);

        // OT staff list (departments DEPT021 + DEPT027, handled in backend)
        const otStaffs = normalizeDoctors(toArray(otStaffRes));
        setOtStaffOptions(otStaffs);

        setDiagnosisOptions(toArray(diagnosisRes));
      } catch {
        // Non-blocking — dropdowns stay empty if API fails
      }
    };
    fetchMasters();
  }, [HMSURL]);

  // ── Fetch Surgery / Cath Lab items based on selected Surgery Type ─────────
  useEffect(() => {
    if (!showForm) return;
    const billTypeNo = formData.billTypeNo; // SUR01 = Surgery, CAT01 = Cath Lab
    if (!billTypeNo) {
      setSurgicalItems([]);
      return;
    }
    let cancelled = false;

    const fetchSurgicalItems = async () => {
      try {
        const res = await apiRequest(
          `${HMSURL}investigation-items/?billTypeNo=${billTypeNo}&billType=57`,
          "GET",
        );
        const raw = res?.items || res?.data?.items || toArray(res);
        if (!cancelled) setSurgicalItems(Array.isArray(raw) ? raw : []);
      } catch {
        if (!cancelled) setSurgicalItems([]);
      }
    };

    fetchSurgicalItems();
    return () => {
      cancelled = true;
    };
  }, [HMSURL, showForm, formData.billTypeNo]);

  // ── Fetch schedule list ───────────────────────────────────────────────────
  const fetchSchedules = useCallback(
    async (fd = fromDate, td = toDate) => {
      setLoading(true);
      try {
        const url = `${HMSURL}list_surgery_schedules/?from_date=${fd}&to_date=${td}`;
        const result = await apiRequest(url, "GET");
        if (result.success) {
          setScheduleList(
            Array.isArray(result.data) ? result.data : result.data?.data || [],
          );
        } else {
          toast.error(result.message || "Failed to fetch schedules");
        }
      } catch {
        toast.error("Failed to fetch surgery schedules");
      } finally {
        setLoading(false);
      }
    },
    [HMSURL, fromDate, toDate],
  );

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  // ── Patient lookup ────────────────────────────────────────────────────────
  // Maps API response fields (firstName, lastName, age, etc.) to form state
  const applyPatientData = (p, extra = {}) => {
    // Build address line from area / city / state / zipcode
    const addressParts = [p.area, p.city, p.state, p.zipcode, p.permanent_address].filter(Boolean);
    const addressLine = addressParts.join(", ");

    setFormData((prev) => ({
      ...prev,
      patient_name:
        `${p.salutation || ""} ${p.firstName || p.first_name || ""} ${p.lastName || p.last_name || ""}`.trim(),
      gender: p.gender || "",
      age: String(p.age || ""),
      age_type: String(p.age_type || p.ageType || ""),
      customer_type: p.customer_type || p.customerType || "",
      company_name: p.company_name || p.insuranceCompanyName || "",
      company_code: p.company_code || "",
      address: addressLine || prev.address || "",
      is_high_risk: Boolean(p.is_high_risk),
      high_risk_reason: p.high_risk_reason || "",
      ...extra,
    }));
  };

  // ── Patient search modal state & handlers ──────────────────────────────────
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [patientSearchMode, setPatientSearchMode] = useState("uhid");
  const [patientSearchQuery, setPatientSearchQuery] = useState("");

  const openUhidModal = () => {
    setPatientSearchMode("uhid");
    setPatientSearchQuery(formData.uhid_no || "");
    setShowPatientModal(true);
  };

  const openIpModal = () => {
    setPatientSearchMode("ip");
    setPatientSearchQuery(formData.ip_number || "");
    setShowPatientModal(true);
  };

  const handlePatientSelect = (p) => {
    let calculatedAge = p.age || "";
    let ageType = p.age_type || p.ageType || "Y";
    if (p.dob) {
      const birth = new Date(p.dob);
      const today = new Date();
      let years = today.getFullYear() - birth.getFullYear();
      let months = today.getMonth() - birth.getMonth();
      let days = today.getDate() - birth.getDate();
      if (days < 0) {
        months -= 1;
        days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
      }
      if (months < 0) {
        years -= 1;
        months += 12;
      }
      if (years >= 1) {
        calculatedAge = String(years);
        ageType = "Y";
      } else if (months >= 1) {
        calculatedAge = String(months);
        ageType = "M";
      } else {
        calculatedAge = String(days);
        ageType = "D";
      }
    }

    const addressParts = [p.area, p.city, p.state, p.zipcode, p.permanent_address].filter(Boolean);
    const addressLine = addressParts.join(", ");

    setFormData((prev) => {
      const keepOp = prev.surgery_type === "Minor" && prev.ipop_type === "OP";
      return {
        ...prev,
        uhid_no: p.uhid || p.UHID || prev.uhid_no || "",
        ip_number: keepOp ? "" : p.ipNumber || p.ip_number || prev.ip_number || "",
        patient_name:
          `${p.salutation || ""} ${p.firstName || p.first_name || ""} ${p.lastName || p.last_name || ""}`.trim(),
        gender: p.gender || "",
        age: String(calculatedAge || ""),
        age_type: String(ageType || ""),
        customer_type: p.customer_type || p.customerType || "",
        company_name: p.company_name || p.insuranceCompanyName || "",
        company_code: p.company_code || "",
        address: addressLine || prev.address || "",
        is_high_risk: Boolean(p.is_high_risk),
        high_risk_reason: p.high_risk_reason || "",
      };
    });
  };

  const lookupByUHID = () => {
    openUhidModal();
  };

  const lookupByIP = () => {
    openIpModal();
  };

  // ── Form helpers ──────────────────────────────────────────────────────────
  const openNew = () => {
    setEditItem(null);
    setFormData(emptyForm);
    setAddAnes([]);
    setAddDoctors([]);
    setAnesInput("");
    setDocInput("");
    setErrorMsg("");
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditItem(item);

    // Parse additional staff JSON → [{ id, name }]
    let parsedAnes = [];
    let parsedDocs = [];
    try {
      const aa =
        typeof item.additional_anaesthetists === "string"
          ? JSON.parse(item.additional_anaesthetists)
          : item.additional_anaesthetists || {};
      parsedAnes = Object.values(aa).map((id) => {
        const found = doctorOptions.find((d) => d.id === id);
        return { id, name: found ? found.name : id };
      });
    } catch { }
    try {
      const ad =
        typeof item.additional_doctors === "string"
          ? JSON.parse(item.additional_doctors)
          : item.additional_doctors || {};
      parsedDocs = Object.values(ad).map((id) => {
        const found = doctorOptions.find((d) => d.id === id);
        return { id, name: found ? found.name : id };
      });
    } catch { }

    setAddAnes(parsedAnes);
    setAddDoctors(parsedDocs);
    setAnesInput("");
    setDocInput("");

    setFormData({
      uhid_no: item.uhid || item.uhid_no || "",
      ip_number: item.ip_number || "",
      patient_name: item.patient_name || "",
      customer_type: item.customer_type || "",
      company_name: item.company_name || "",
      company_code: item.company_code || "",
      is_high_risk: Boolean(item.is_high_risk),
      high_risk_reason: item.high_risk_reason || "",
      address: item.address || "",
      age: item.age ? String(item.age) : "",
      age_type: item.age_type ? String(item.age_type) : "",
      gender: item.gender || "",
      ot_id: item.ot_id || "",
      surgery_name: item.surgery_name || "",
      surgeon_id: item.surgeon_id || "",
      scheduled_date: item.scheduled_date || today(),
      startTime: item.startTime || "",
      endTime: item.endTime || "",
      surgery_type: item.surgery_type || "",
      ipop_type:
        item.surgery_type === "Major"
          ? "IP"
          : item.ipop_type || (item.ip_number ? "IP" : "OP"),
      is_emergency: !!item.is_emergency,
      anaesthetist_id: item.anaesthetist_id || "",
      anesthesia_id: item.anesthesia_id || "",
      diagnosis: item.diagnosis || "",
      remarks: item.remarks || "",
      billTypeNo:
        item.billTypeNo ||
        (item.surgery_category === "Cath Lab"
          ? "CAT01"
          : item.surgery_category === "Surgery"
            ? "SUR01"
            : ""),
      surgery_category:
        item.surgery_category ||
        (item.billTypeNo === "CAT01"
          ? "Cath Lab"
          : item.billTypeNo === "SUR01"
            ? "Surgery"
            : ""),
      is_pack_request_CSSD: !!item.is_pack_request_CSSD,
      is_pack_return_CSSD: !!item.is_pack_return_CSSD,
    });
    setErrorMsg("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditItem(null);
    setErrorMsg("");
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setAddAnes([]);
    setAddDoctors([]);
    setAnesInput("");
    setDocInput("");
    setErrorMsg("");
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setErrorMsg("");
    setFormData((prev) => {
      const nextVal = type === "checkbox" ? checked : value;
      const updated = { ...prev, [name]: nextVal };
      if (name === "surgery_type" && nextVal === "Major") {
        updated.ipop_type = "IP";
      } else if (name === "surgery_type" && nextVal === "Minor" && !updated.ipop_type) {
        updated.ipop_type = "IP";
      } else if (name === "ipop_type" && nextVal === "OP") {
        updated.ip_number = "";
      }
      return updated;
    });
  };
  // Changing Category clears the selected surgery, since the item list changes
  const handleBillTypeChange = (e) => {
    const { value } = e.target;
    const matchedCat =
      BILL_TYPE_OPTIONS.find((b) => b.value === value)?.label || "";
    setErrorMsg("");
    setSurgicalItems([]);
    setFormData((prev) => ({
      ...prev,
      billTypeNo: value,
      surgery_category: matchedCat,
      surgery_name: "",
    }));
  };
  // ── Additional staff ──────────────────────────────────────────────────────
  const addAnesEntry = () => {
    if (!anesInput) return;
    if (addAnes.find((a) => a.id === anesInput)) {
      toast.error("Already added");
      return;
    }
    const found = doctorOptions.find((d) => d.id === anesInput);
    setAddAnes((prev) => [
      ...prev,
      { id: anesInput, name: found ? found.name : anesInput },
    ]);
    setAnesInput("");
  };

  const removeAnes = (id) =>
    setAddAnes((prev) => prev.filter((a) => a.id !== id));

  const addDoctorEntry = () => {
    if (!docInput) return;
    if (addDoctors.find((d) => d.id === docInput)) {
      toast.error("Already added");
      return;
    }
    const found = doctorOptions.find((d) => d.id === docInput);
    setAddDoctors((prev) => [
      ...prev,
      { id: docInput, name: found ? found.name : docInput },
    ]);
    setDocInput("");
  };

  const removeDoctor = (id) =>
    setAddDoctors((prev) => prev.filter((d) => d.id !== id));

  // Serialize staff array → { "1": id, "2": id, ... }
  const serializeStaff = (arr) => {
    const obj = {};
    arr.forEach((item, i) => {
      obj[String(i + 1)] = item.id;
    });
    return JSON.stringify(obj);
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (isSubmitting) return;
    const effIpopType =
      formData.surgery_type === "Minor" ? formData.ipop_type || "IP" : "IP";
    const missing = [];
    if (!String(formData.surgery_type || "").trim()) missing.push("Surgery Type");
    if (effIpopType === "OP") {
      if (!String(formData.uhid_no || "").trim()) missing.push("UHID No");
    } else {
      if (!String(formData.ip_number || "").trim()) missing.push("IP No");
    }
    if (!formData.ot_id.trim()) missing.push("Operation Theater");
    if (!String(formData.billTypeNo || "").trim()) missing.push("Category");
    if (!formData.surgery_name.trim()) missing.push("Surgery Name");
    if (!formData.surgeon_id.trim()) missing.push("Scheduled Surgeon");
    if (!formData.scheduled_date) missing.push("Scheduled Date");
    if (missing.length) {
      toast.error(`Required: ${missing.join(", ")}`);
      return;
    }

    const derivedCategory =
      BILL_TYPE_OPTIONS.find((b) => b.value === formData.billTypeNo)?.label ||
      formData.surgery_category ||
      "";

    const payload = {
      ...formData,
      uhid: String(formData.uhid_no || "").trim(),
      ipop_type: effIpopType,
      ip_number: effIpopType === "OP" ? "" : String(formData.ip_number || "").trim(),
      surgery_category: derivedCategory,
      additional_anaesthetists: serializeStaff(addAnes),
      additional_doctors: serializeStaff(addDoctors),
    };

    setIsSubmitting(true);
    try {
      let result;
      if (editItem) {
        // reference_no passed in body (not URL) to avoid slash routing issues
        result = await apiRequest(`${HMSURL}update_surgery_schedule/`, "PUT", {
          ...payload,
          reference_no: editItem.reference_no,
        });
      } else {
        result = await apiRequest(
          `${HMSURL}create_surgery_schedule/`,
          "POST",
          payload,
        );
      }

      if (result.success) {
        toast.success(editItem ? "Schedule updated!" : "Schedule created!");
        cancelForm();
        fetchSchedules();
      } else {
        setErrorMsg(result.message || result.error || "Unknown error");
      }
    } catch {
      toast.error("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Cancel schedule ───────────────────────────────────────────────────────
  const handleCancel = async (item) => {
    if (
      !window.confirm(`Cancel "${item.reference_no}" — ${item.surgery_name}?`)
    )
      return;
    try {
      // reference_no passed in body (not URL) to avoid slash routing issues
      const result = await apiRequest(
        `${HMSURL}cancel_surgery_schedule/`,
        "DELETE",
        { reference_no: item.reference_no },
      );
      if (result.success) {
        toast.success("Schedule cancelled!");
        fetchSchedules();
      } else toast.error(result.message || "Cancel failed");
    } catch {
      toast.error("Cancel failed.");
    }
  };

  // ── Postpone modal state ─────────────────────────────────────────────────


  const openPostpone = (s) => {
    setPostponeTarget(s);
    setRescheduleMode("postpone");
    setPostponeDate(s.postponed_date || s.scheduled_date || "");
    setPostponeStartTime(s.post_startTime || s.startTime || "");
    setPostponeEndTime(s.post_endTime || s.endTime || "");
    setPostponeRemarks(s.remarks || "");
    setIsSubmittingPostpone(false);
  };

  const openReschedule = (s) => {
    setPostponeTarget(s);
    setRescheduleMode("reschedule");
    setPostponeDate(s.rescheduled_date || s.postponed_date || s.scheduled_date || "");
    setPostponeStartTime(s.rescheduled_startTime || s.post_startTime || s.startTime || "");
    setPostponeEndTime(s.rescheduled_endTime || s.post_endTime || s.endTime || "");
    setPostponeRemarks(s.rescheduled_remarks || s.remarks || "");
    setIsSubmittingPostpone(false);
  };

  const submitPostpone = async () => {
    if (isSubmittingPostpone) return;
    const isRescheduling = rescheduleMode === "reschedule";
    if (!postponeDate) {
      toast.error(isRescheduling ? "Select a rescheduled date" : "Select a postponed date");
      return;
    }
    if (!postponeStartTime) {
      toast.error("Select a start time");
      return;
    }
    if (!postponeEndTime) {
      toast.error("Select an end time");
      return;
    }
    setIsSubmittingPostpone(true);
    try {
      const payload = {
        reference_no: postponeTarget.reference_no,
        status: isRescheduling ? "Rescheduled" : "Postponed",
        remarks: postponeRemarks,
      };

      if (isRescheduling) {
        payload.rescheduled_date = postponeDate;
        payload.rescheduled_startTime = postponeStartTime;
        payload.rescheduled_endTime = postponeEndTime;
        payload.rescheduled_remarks = postponeRemarks;
        payload.remarks = postponeRemarks;
      } else {
        payload.postponed_date = postponeDate;
        payload.post_startTime = postponeStartTime;
        payload.post_endTime = postponeEndTime;
        payload.remarks = postponeRemarks;
      }

      const result = await apiRequest(
        `${HMSURL}update_schedule_status/`,
        "PATCH",
        payload,
      );
      if (result.success) {
        toast.success(
          isRescheduling
            ? "Schedule rescheduled successfully!"
            : "Schedule postponed successfully!"
        );
        setPostponeTarget(null);
        setPostponeRemarks("");
        fetchSchedules();
      } else {
        toast.error(result.message || "Failed to update schedule");
      }
    } catch {
      toast.error("Error updating schedule");
    } finally {
      setIsSubmittingPostpone(false);
    }
  };

  // ── CSSD pack request toggle ───────────────────────────────────────────────
  const toggleCssdRequest = async (s) => {
    const newVal = !s.is_pack_request_CSSD;
    try {
      const result = await apiRequest(
        `${HMSURL}update_surgery_schedule/`,
        "PUT",
        {
          reference_no: s.reference_no,
          is_pack_request_CSSD: newVal,
        },
      );
      if (result.success) {
        toast.success(
          newVal ? "Pack request sent to CSSD!" : "Pack request removed",
        );
        fetchSchedules();
      } else toast.error(result.message || "Failed");
    } catch {
      toast.error("Error updating CSSD request");
    }
  };

  // ── CSSD pack return toggle ────────────────────────────────────────────────
  const toggleCssdReturn = async (s) => {
    const newVal = !s.is_pack_return_CSSD;
    try {
      const result = await apiRequest(
        `${HMSURL}update_surgery_schedule/`,
        "PUT",
        {
          reference_no: s.reference_no,
          is_pack_return_CSSD: newVal,
        },
      );
      if (result.success) {
        toast.success(
          newVal ? "Pack return confirmed!" : "Pack return removed",
        );
        fetchSchedules();
      } else toast.error(result.message || "Failed");
    } catch {
      toast.error("Error updating CSSD return");
    }
  };

  // ── Table filter ──────────────────────────────────────────────────────────
  const filtered = scheduleList.filter((s) => {
    // Surgery Type Filter (Surgery / Cath Lab)
    if (selectedSurgeryTypeFilter) {
      const sBillType = String(s.billTypeNo || "").trim().toUpperCase();
      const sCategory = String(s.surgery_category || "").trim().toLowerCase();
      if (selectedSurgeryTypeFilter === "SUR01") {
        if (sBillType !== "SUR01" && sCategory !== "surgery") return false;
      } else if (selectedSurgeryTypeFilter === "CAT01") {
        if (sBillType !== "CAT01" && sCategory !== "cath lab") return false;
      }
    }
    // Minor / Major Filter
    if (selectedMajorMinorFilter) {
      const sMinorMajor = String(s.surgery_type || "").trim().toLowerCase();
      if (sMinorMajor !== selectedMajorMinorFilter.toLowerCase()) return false;
    }
    // Doctor Filter
    if (selectedDoctorFilter && !isDoctorInSchedule(s, selectedDoctorFilter)) {
      return false;
    }
    // Status / emergency chip filters
    if (activeFilters.size > 0) {
      const matchScheduled = activeFilters.has("Scheduled") && s.status === "Scheduled";
      const matchConfirmed = activeFilters.has("Confirmed") && s.status === "Confirmed";
      const matchPostponed =
        activeFilters.has("Postponed") &&
        (s.status === "Postponed" || (Boolean(s.is_postponed) && s.status !== "Rescheduled"));
      const matchRescheduled =
        activeFilters.has("Rescheduled") &&
        (s.status === "Rescheduled" || Boolean(s.is_rescheduled) || Boolean(s.rescheduled_date));
      const matchCancelled = activeFilters.has("Cancelled") && (s.status === "Cancelled" || !s.is_active);
      const matchEmergency = activeFilters.has("Emergency") && Boolean(s.is_emergency);

      if (
        !matchScheduled &&
        !matchConfirmed &&
        !matchPostponed &&
        !matchRescheduled &&
        !matchCancelled &&
        !matchEmergency
      )
        return false;
    }
    // Text search
    if (tableSearch) {
      return [
        s.reference_no,
        s.status,
        s.patient_name,
        s.uhid,
        s.uhid_no,
        s.customer_type,
        s.company_name,
        s.ip_number,
        s.surgery_name,
        s.surgery_type,
        s.anesthesia_name,
        s.ot_name,
        s.surgeon_name,
        s.anaesthetist_name,
        s.request_status?.medicine ? `medicine ${s.request_status.medicine.status}` : "",
        s.request_status?.lab ? `lab ${s.request_status.lab.status}` : "",
        s.request_status?.implant ? `implant ${s.request_status.implant.status}` : "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(tableSearch.toLowerCase());
    }
    return true;
  });

  // ── Export CSV ────────────────────────────────────────────────────────────
  const handleExport = () => {
    const headers = [
      "Reference No",
      "Status",
      "Patient Name",
      "UHID",
      "IP No | SI No",
      "Scheduled Date & Time",
      "Postponed Date & Time",
      "Rescheduled Date & Time",
      "Remarks",
      "Surgery Name",
      "Minor / Major",
      "Anesthesia",
      "Theater",
      "Assigned Staff",
      "Request Status",
    ];

    const csvRows = [headers.join(",")];

    filtered.forEach((s) => {
      let scheduledStr = s.scheduled_date || "—";
      if (s.startTime || s.endTime) {
        scheduledStr += ` (${formatTimeAMPM(s.startTime)} - ${formatTimeAMPM(s.endTime)})`;
      }

      let postponedStr = "—";
      if (s.postponed_date || s.is_postponed) {
        postponedStr = `${s.postponed_date || "—"} (${formatTimeAMPM(s.post_startTime)} - ${formatTimeAMPM(s.post_endTime)})`;
      }

      let rescheduledStr = "—";
      if (s.rescheduled_date || s.is_rescheduled) {
        rescheduledStr = `${s.rescheduled_date || "—"} (${formatTimeAMPM(s.rescheduled_startTime)} - ${formatTimeAMPM(s.rescheduled_endTime)})`;
      }

      const remarksStr = s.rescheduled_remarks || s.postponed_remarks || s.remarks || (s.status === "Rescheduled" || s.is_rescheduled ? "N/A" : "—");

      const allStaff = getAllAssignedStaff(s);
      const staffStr = allStaff.length
        ? allStaff.map((st) => `${st.title}: ${st.name}`).join("; ")
        : "—";

      const rsParts = [];
      if (s.request_status?.medicine) {
        rsParts.push(`Medicine (${s.request_status.medicine.count}): ${s.request_status.medicine.status}`);
      }
      if (s.request_status?.lab) {
        rsParts.push(`Lab (${s.request_status.lab.count}): ${s.request_status.lab.status}`);
      }
      if (s.request_status?.implant) {
        rsParts.push(`Implant (${s.request_status.implant.count}): ${s.request_status.implant.status}`);
      }
      const rsStr = rsParts.length ? rsParts.join(" | ") : "—";

      const row = [
        `"${(s.reference_no || "").replace(/"/g, '""')}"`,
        `"${(s.status || "").replace(/"/g, '""')}"`,
        `"${(s.patient_name || "").replace(/"/g, '""')}"`,
        `"${(s.uhid || s.uhid_no || "").replace(/"/g, '""')}"`,
        `"${(s.ip_number || "").replace(/"/g, '""')}"`,
        `"${scheduledStr.replace(/"/g, '""')}"`,
        `"${postponedStr.replace(/"/g, '""')}"`,
        `"${rescheduledStr.replace(/"/g, '""')}"`,
        `"${remarksStr.replace(/"/g, '""')}"`,
        `"${(s.surgery_name || "").replace(/"/g, '""')}"`,
        `"${(s.surgery_type || "").replace(/"/g, '""')}"`,
        `"${(s.anesthesia_name || s.anesthesia_id || "").replace(/"/g, '""')}"`,
        `"${(s.ot_name || s.ot_id || "").replace(/"/g, '""')}"`,
        `"${staffStr.replace(/"/g, '""')}"`,
        `"${rsStr.replace(/"/g, '""')}"`,
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(csvRows.join("\n"));
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", `Surgery_Schedule_${fromDate}_to_${toDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  const normalizeSchedDateKey = (val) => {
    if (!val) return "";
    const s = String(val).trim();
    const datePart = s.includes("T") ? s.split("T")[0] : s;
    return /^\d{4}-\d{2}-\d{2}/.test(datePart) ? datePart.slice(0, 10) : datePart;
  };

  const findDuplicateConfirmedSchedule = (target, list) => {
    if (!target || !Array.isArray(list)) return null;
    const targetRef = String(target.reference_no || "").trim();
    const targetIp = String(target.ip_number || "").trim();
    const targetUhid = String(target.uhid || target.uhid_no || "").trim();
    const targetDate = normalizeSchedDateKey(
      target.rescheduled_date || target.postponed_date || target.scheduled_date
    );
    const targetSurgery = String(target.surgery_name || "")
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();

    if (!targetDate || !targetSurgery || (!targetIp && !targetUhid)) {
      return null;
    }

    return (
      list.find((item) => {
        if (!item || item.is_active === false) return false;
        const itemRef = String(item.reference_no || "").trim();
        if (targetRef && itemRef === targetRef) return false;
        const itemStatus = String(item.status || "").trim();
        if (itemStatus !== "Confirmed" && itemStatus !== "Completed") return false;

        if (targetIp) {
          if (String(item.ip_number || "").trim() !== targetIp) return false;
        } else {
          if (String(item.uhid || item.uhid_no || "").trim() !== targetUhid) return false;
        }

        const itemSurgery = String(item.surgery_name || "")
          .trim()
          .replace(/\s+/g, " ")
          .toLowerCase();
        if (itemSurgery !== targetSurgery) return false;

        const itemDate = normalizeSchedDateKey(
          item.rescheduled_date || item.postponed_date || item.scheduled_date
        );
        return itemDate === targetDate;
      }) || null
    );
  };

  // ── Open Confirm & Assign Staff Modal ──────────────────────────────────────
  const openConfirmModal = (s) => {
    const dup = findDuplicateConfirmedSchedule(s, scheduleList);
    if (dup) {
      const dupDate = normalizeSchedDateKey(
        dup.rescheduled_date || dup.postponed_date || dup.scheduled_date
      );
      toast.error(
        `Duplicate schedule: Patient already has a ${dup.status} schedule (${dup.reference_no}) for "${dup.surgery_name}" on ${dupDate}.`
      );
      return;
    }

    setConfirmTarget(s);
    setIsConfirming(false);
    setScrubInput("");
    setAnesTechInput("");
    setFloorNurseInput("");


    let parsed = s.assigned_staff_details || [];
    if (!parsed.length) {
      try {
        parsed =
          typeof s.assigned_staff === "string"
            ? JSON.parse(s.assigned_staff)
            : s.assigned_staff || [];
      } catch { }
    }

    if (Array.isArray(parsed)) {
      const getStaffObj = (item) => {
        const eid = item.employee_id || item.id;
        const found = otStaffOptions.find((o) => o.id === eid);
        return {
          id: eid,
          employee_id: eid,
          name: item.name || (found ? found.name : eid),
        };
      };

      setScrubNurses(
        parsed
          .filter((item) => item.title === "Scrub Nurse")
          .map(getStaffObj),
      );
      setAnesthesiaTechs(
        parsed
          .filter((item) => item.title === "Anesthesia Technician")
          .map(getStaffObj),
      );
      setFloorNurses(
        parsed
          .filter((item) => item.title === "Floor Nurse")
          .map(getStaffObj),
      );
    } else {
      setScrubNurses([]);
      setAnesthesiaTechs([]);
      setFloorNurses([]);
    }
  };

  const isFloorNurseOnlyConfirm = (target) => {
    if (!target) return false;
    const isMinor =
      String(target.surgery_type || "").trim().toLowerCase() === "minor";
    const bt = String(target.billTypeNo || "").trim().toUpperCase();
    const cat = getSurgeryTypeLabel(target).toLowerCase();
    const isCath = bt === "CAT01" || cat.includes("cath");
    return isMinor && !isCath;
  };

  const submitConfirmSchedule = async () => {
    const dup = findDuplicateConfirmedSchedule(confirmTarget, scheduleList);
    if (dup) {
      const dupDate = normalizeSchedDateKey(
        dup.rescheduled_date || dup.postponed_date || dup.scheduled_date
      );
      toast.error(
        `Duplicate schedule: Patient already has a ${dup.status} schedule (${dup.reference_no}) for "${dup.surgery_name}" on ${dupDate}.`
      );
      return;
    }

    const isMinorSurgeryOnly = isFloorNurseOnlyConfirm(confirmTarget);
    const missingCategories = [];
    if (!isMinorSurgeryOnly) {
      if (scrubNurses.length === 0) missingCategories.push("Scrub Nurse");
      if (anesthesiaTechs.length === 0) missingCategories.push("Anesthesia Technician");
    }
    if (floorNurses.length === 0) missingCategories.push("Floor Nurse");

    if (missingCategories.length > 0) {
      toast.error(
        `Please assign at least one OT staff member in each category. Missing: ${missingCategories.join(", ")}.`
      );
      return;
    }

    const assignedStaffList = [
      ...(isMinorSurgeryOnly
        ? []
        : scrubNurses.map((s) => ({
            title: "Scrub Nurse",
            employee_id: s.id || s.employee_id,
          }))),
      ...(isMinorSurgeryOnly
        ? []
        : anesthesiaTechs.map((a) => ({
            title: "Anesthesia Technician",
            employee_id: a.id || a.employee_id,
          }))),
      ...floorNurses.map((f) => ({
        title: "Floor Nurse",
        employee_id: f.id || f.employee_id,
      })),
    ];

    setIsConfirming(true);


    try {
      const result = await apiRequest(
        `${HMSURL}update_schedule_status/`,
        "PATCH",
        {
          reference_no: confirmTarget.reference_no,
          status: "Confirmed",
          is_active: true,
          assigned_staff: assignedStaffList,

        }
      );
      if (result.success) {
        toast.success("Schedule confirmed with assigned staff!");
        setConfirmTarget(null);
        fetchSchedules();
      } else {
        toast.error(result.message || result.error || "Failed to confirm");
        setIsConfirming(false);
      }
    } catch {
      toast.error("Error confirming schedule");
      setIsConfirming(false);
    }
  };

  // ── Revert Confirmed status back to Scheduled ─────────────────────────────
  const handleRevertConfirm = async (item) => {
    if (!item?.reference_no) return;
    if (
      !window.confirm(
        `Revert confirmation for "${item.reference_no}" — ${item.surgery_name}? Status will be changed to Scheduled.`
      )
    ) {
      return;
    }
    try {
      const result = await apiRequest(
        `${HMSURL}update_schedule_status/`,
        "PATCH",
        {
          reference_no: item.reference_no,
          status: "Scheduled",
          is_active: true,
        }
      );
      if (result.success) {
        toast.success("Status reverted to Scheduled!");
        fetchSchedules();
      } else {
        toast.error(result.message || "Failed to revert confirmation");
      }
    } catch {
      toast.error("Error reverting confirmation");
    }
  };


  // ── Print filtered table ─────────────────────────────────────────────────
  const handlePrint = () => {
    const headers = [
      "Reference No",
      "Status",
      "Patient Name",
      "UHID",
      "IP No | SI No",
      "Date & Time",
      "Surgery Name",
      "Anesthesia",
      "Theater",
      "Assigned Staff",
      "Request Status",
    ];

    const rows = filtered.map((s) => {
      // Build date/time cell HTML
      let dateTimeHtml = `<div><span style="font-size:9px;font-weight:700;color:#64748b;text-transform:uppercase;display:block">SCHEDULED</span>${s.scheduled_date || "—"} ${formatTimeAMPM(s.startTime)} – ${formatTimeAMPM(s.endTime)}</div>`;

      if (s.postponed_date || s.is_postponed) {
        dateTimeHtml += `<div style="color:#7c3aed;margin-top:3px;border-top:1px dashed #cbd5e1;padding-top:2px"><span style="font-size:9px;font-weight:700;text-transform:uppercase;display:block">POSTPONED</span>${s.postponed_date || "—"} ${formatTimeAMPM(s.post_startTime)} – ${formatTimeAMPM(s.post_endTime)}</div>`;
      }

      if (s.rescheduled_date || s.is_rescheduled) {
        dateTimeHtml += `<div style="color:#0284c7;margin-top:3px;border-top:1px dashed #cbd5e1;padding-top:2px"><span style="font-size:9px;font-weight:700;text-transform:uppercase;display:block">RESCHEDULED</span>${s.rescheduled_date || "—"} ${formatTimeAMPM(s.rescheduled_startTime)} – ${formatTimeAMPM(s.rescheduled_endTime)}</div>`;
      }

      const displayRemarks = s.rescheduled_remarks || s.postponed_remarks || s.remarks;
      if (displayRemarks) {
        const remarksColor = s.rescheduled_remarks || s.is_rescheduled ? "#0284c7" : s.postponed_remarks || s.is_postponed ? "#7c3aed" : "#475569";
        dateTimeHtml += `<div style="font-size:10px;color:${remarksColor};font-style:italic;margin-top:3px"><b>Remarks:</b> ${displayRemarks}</div>`;
      } else if (s.status === "Rescheduled" || s.is_rescheduled) {
        dateTimeHtml += `<div style="font-size:10px;color:#0284c7;font-style:italic;margin-top:3px"><b>Remarks:</b> N/A</div>`;
      }

      const allStaff = getAllAssignedStaff(s);
      const staffHtml = allStaff.length
        ? allStaff
          .map(
            (st) =>
              `<div style="margin-bottom:2px;line-height:1.3"><b>${st.title}:</b> ${st.name}</div>`,
          )
          .join("")
        : "—";

      return [
        s.reference_no || "",
        s.status || "",
        s.patient_name || "—",
        s.uhid || s.uhid_no || "—",
        s.ip_number || "—",
        dateTimeHtml,
        `${s.surgery_name || ""}${s.surgery_type ? ` <span style="font-size:9px;font-weight:700;padding:1px 5px;border-radius:8px;border:1px solid #cbd5e1;margin-left:4px">${s.surgery_type}</span>` : ""}`,
        s.anesthesia_name || s.anesthesia_id || "—",
        s.ot_name || s.ot_id || "",
        staffHtml,
      ];
    });


    const tableRows = rows
      .map(
        (cells) =>
          `<tr>${cells
            .map(
              (c) =>
                `<td style="padding:6px 8px;border:1px solid #cbd5e1;font-size:11px;vertical-align:top;line-height:1.35">${c}</td>`,
            )
            .join("")}</tr>`,
      )
      .join("");


    const tableHeaders = headers
      .map(
        (h) =>
          `<th style="padding:7px 10px;border:1px solid #94a3b8;background:#1e293b;color:#fff;font-size:12px;text-align:left">${h}</th>`,
      )
      .join("");

    const html = `<!DOCTYPE html>
<html>
<head>
  <title>Surgery Schedule</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    h2   { font-size: 16px; margin-bottom: 4px; color: #1e293b; }
    p    { font-size: 11px; color: #64748b; margin: 0 0 12px; }
    table { border-collapse: collapse; width: 100%; }
    @media print {
      body { margin: 10px; }
      button { display: none !important; }
    }
  </style>
</head>
<body>
  <h2>Surgery Schedule</h2>
  <p>Date range: ${fromDate} to ${toDate} &nbsp;|&nbsp; Printed: ${new Date().toLocaleString()}</p>
  <table>
    <thead><tr>${tableHeaders}</tr></thead>
    <tbody>${tableRows}</tbody>
  </table>
  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`;

    const win = window.open("", "_blank", "width=1000,height=700");
    win.document.write(html);
    win.document.close();
  };

  const getAdmissionStatus = (s) => {
    if (s.ipop_type === "OP" || (!s.ip_number && s.uhid)) return "OP";
    if (s.is_admitted) return "Admitted";
    if (s.is_discharged) return "Discharged";
    return "Cancelled";
  };

  // ── Fetch Pending Medicine Requests ─────────────────────────────────────
  const fetchPendingMedicineRequests = useCallback(
    async (from = fromDate, to = toDate) => {
      setPendingLoading(true);
      try {
        let url = `${HMSURL}get_ot_medicine_ward_requests/?pending_only=true`;
        if (from) url += `&from_date=${from}`;
        if (to) url += `&to_date=${to}`;
        const res = await apiRequest(url, "GET");
        const raw = res?.data;
        const list = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.data)
            ? raw.data
            : [];
        setPendingMedicineList(list);
      } catch (err) {
        console.error("Error fetching pending medicine requests:", err);
        setPendingMedicineList([]);
      } finally {
        setPendingLoading(false);
      }
    },
    [HMSURL, fromDate, toDate],
  );

  useEffect(() => {
    fetchPendingMedicineRequests();
  }, [fetchPendingMedicineRequests]);

  // ── Fetch Pending Implant Requests ──────────────────────────────────────
  const fetchPendingImplantRequests = useCallback(
    async (from = fromDate, to = toDate) => {
      setPendingImplantLoading(true);
      try {
        let url = `${HMSURL}get_ot_implant_pending_requests/`;
        const params = new URLSearchParams();
        if (from) params.append("from_date", from);
        if (to) params.append("to_date", to);
        const qs = params.toString();
        if (qs) url += `?${qs}`;
        const res = await apiRequest(url, "GET");
        const raw = res?.data;
        const list = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.data)
            ? raw.data
            : [];
        setPendingImplantList(list);
      } catch (err) {
        console.error("Error fetching pending implant requests:", err);
        setPendingImplantList([]);
      } finally {
        setPendingImplantLoading(false);
      }
    },
    [HMSURL, fromDate, toDate],
  );

  useEffect(() => {
    fetchPendingImplantRequests();
  }, [fetchPendingImplantRequests]);

  const toggleExpandedInSet = (setter, id) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePendingExpand = (id) => toggleExpandedInSet(setExpandedPendingReqs, id);
  const toggleImplantExpand = (id) => toggleExpandedInSet(setExpandedImplantReqs, id);

  const matchesSurgeryCategoryFilter = useCallback(
    (rec) => {
      if (!selectedSurgeryTypeFilter) return true;
      const bm = String(rec?.billingMode || rec?.billing_mode || "").trim().toUpperCase();
      const btn = String(rec?.surgeryBillTypeNo || rec?.billTypeNo || "").trim().toUpperCase();
      const cat = String(rec?.surgeryCategory || rec?.surgery_category || "").trim().toLowerCase();
      const isCath = bm.includes("CATH") || btn === "CAT01" || cat.includes("cath");
      if (selectedSurgeryTypeFilter === "CAT01") return isCath;
      if (selectedSurgeryTypeFilter === "SUR01") return !isCath;
      return true;
    },
    [selectedSurgeryTypeFilter],
  );

  const getEffectivePendingQty = (m) => {
    const calc = getPendingQty(m);
    if (calc <= 0) return 0;
    return m?.pending_qty !== undefined && m?.pending_qty !== null
      ? Math.min(Number(m.pending_qty) || 0, calc)
      : calc;
  };

  const isDeletedMedItem = (m) =>
    Boolean(
      m?.is_deleted ||
        m?.deleted_is ||
        String(m?.dispatch_status || "").trim().toLowerCase() === "deleted" ||
        Number(m?.deleted_qty || 0) > 0,
    );

  const isReqNonDispatched = (req) => {
    const bStatus = String(req?.billingStatus || "").trim().toLowerCase();
    const dStatus = String(req?.dispatch_status || "").trim().toLowerCase();
    if (
      req?.is_dispatched ||
      ["billed", "completed"].includes(bStatus) ||
      ["dispatched", "completed", "transferred"].includes(dStatus)
    ) {
      return false;
    }
    if (bStatus === "cancelled" && dStatus !== "deleted") {
      return false;
    }
    return true;
  };

  const getPendingMedsForReq = (req) => {
    if (!isReqNonDispatched(req)) return [];
    return (req?.medicines || []).filter((m) => getEffectivePendingQty(m) > 0);
  };

  const getPendingListDisplayMedsForReq = (req) => {
    if (!isReqNonDispatched(req)) return [];
    const dStatus = String(req?.dispatch_status || "").trim().toLowerCase();
    if (dStatus === "deleted") return req?.medicines || [];
    return (req?.medicines || []).filter(
      (m) => getEffectivePendingQty(m) > 0 || isDeletedMedItem(m),
    );
  };

  const filteredPendingMedicine = useMemo(() => {
    return pendingMedicineList.filter((req) => {
      if (!matchesSurgeryCategoryFilter(req)) return false;
      const listMeds = getPendingListDisplayMedsForReq(req);
      if (!listMeds.length) return false;
      if (!pendingSearch) return true;
      const q = pendingSearch.toLowerCase().trim();
      const pName = (req.patientName || "").toLowerCase();
      const uhid = (req.uhid || "").toLowerCase();
      const ip = (req.ipNumber || "").toLowerCase();
      const reqNo = String(req.requestNo || req.bill_id || "").toLowerCase();
      const doc = (req.doctorName || "").toLowerCase();
      const ward = (req.wardName || "").toLowerCase();
      const medMatch = listMeds.some((m) =>
        (m.name || "").toLowerCase().includes(q),
      );
      return (
        pName.includes(q) ||
        uhid.includes(q) ||
        ip.includes(q) ||
        reqNo.includes(q) ||
        doc.includes(q) ||
        ward.includes(q) ||
        medMatch
      );
    });
  }, [pendingMedicineList, pendingSearch, matchesSurgeryCategoryFilter]); // eslint-disable-line

  const filteredPendingImplant = useMemo(() => {
    return pendingImplantList.filter((req) => {
      if (!matchesSurgeryCategoryFilter(req)) return false;
      if (!pendingImplantSearch) return true;
      const q = pendingImplantSearch.toLowerCase().trim();
      const itemMatch = (req.items || []).some((it) =>
        (it.itemName || "").toLowerCase().includes(q),
      );
      return (
        (req.patientName || "").toLowerCase().includes(q) ||
        (req.uhid || "").toLowerCase().includes(q) ||
        (req.ipNumber || "").toLowerCase().includes(q) ||
        String(req.request_id || "").toLowerCase().includes(q) ||
        (req.surgeryRef || "").toLowerCase().includes(q) ||
        (req.surgeonName || "").toLowerCase().includes(q) ||
        (req.otName || "").toLowerCase().includes(q) ||
        (req.surgeryCategory || "").toLowerCase().includes(q) ||
        itemMatch
      );
    });
  }, [pendingImplantList, pendingImplantSearch, matchesSurgeryCategoryFilter]);

  const handlePrintAllPendingMedicine = () => {
    const listToPrint = filteredPendingMedicine;
    if (!listToPrint.length) {
      toast.info("No pending medicine requests to print");
      return;
    }

    let grandPendingQty = 0;

    const reqCardsHtml = listToPrint
      .map((req) => {
        const meds = getPendingListDisplayMedsForReq(req);
        if (!meds.length) return "";
        const activePendingMeds = getPendingMedsForReq(req);
        const isDeletedReq =
          String(req.dispatch_status || "").trim().toLowerCase() === "deleted" ||
          (activePendingMeds.length === 0 && meds.length > 0);
        const reqPendingQty = activePendingMeds.reduce(
          (s, m) => s + getEffectivePendingQty(m),
          0,
        );

        grandPendingQty += reqPendingQty;

        const itemRows = meds
          .map((m, mIdx) => {
            const pQty = getEffectivePendingQty(m);
            const isItemDeleted = isDeletedReq || (pQty <= 0 && isDeletedMedItem(m));

            return `<tr>
          <td style="text-align:center;padding:5px 6px;border:1px solid #cbd5e1;font-size:11px">${mIdx + 1}</td>
          <td style="padding:5px 8px;border:1px solid #cbd5e1;font-size:11px">
            <b>${m.name || "—"}</b>
            ${m.dosage ? `<span style="font-size:10px;color:#64748b"> (${m.dosage})</span>` : ""}
            ${m.remark ? `<div style="font-size:10px;color:#7c3aed">Remark: ${m.remark}</div>` : ""}
          </td>
          <td style="text-align:center;padding:5px 6px;border:1px solid #cbd5e1;font-size:11px">${m.qty || 0}</td>
          <td style="text-align:center;padding:5px 6px;border:1px solid #cbd5e1;font-size:11px;color:#047857">${m.dispatched_qty || 0}</td>
          <td style="text-align:center;padding:5px 6px;border:1px solid #cbd5e1;font-size:11px;font-weight:700;color:#dc2626;background:#fef2f2">${isItemDeleted ? "Deleted" : pQty}</td>
        </tr>`;
          })
          .join("");

        const statusLabel = isDeletedReq ? "Deleted" : (req.billingStatus || "Pending");
        const statusBg = isDeletedReq
          ? "#fee2e2"
          : ["Partially Dispatched", "Partially Billed"].includes(statusLabel)
            ? "#e0f2fe"
            : "#fef3c7";
        const statusColor = isDeletedReq
          ? "#dc2626"
          : ["Partially Dispatched", "Partially Billed"].includes(statusLabel)
            ? "#0369a1"
            : "#b45309";

        return `
      <div style="margin-bottom:16px;border:1px solid #cbd5e1;border-radius:6px">
        <div style="background:#f8fafc;padding:8px 12px;border-bottom:1px solid #cbd5e1;border-radius:6px 6px 0 0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;page-break-after:avoid;break-after:avoid">
          <div>
            <span style="background:#f3e8ff;color:#5b21b6;border:1.5px solid #7c3aed;padding:2px 8px;border-radius:4px;font-weight:700;font-size:11px;margin-right:8px">#${req.requestNo || req.bill_id}</span>
            <b style="font-size:12px;color:#0f172a">${req.patientName || "—"}</b>
            <span style="font-size:11px;color:#475569;margin-left:8px">(UHID: <b>${req.uhid}</b> | IP: <b>${req.ipNumber}</b>)</span>
          </div>
          <div style="font-size:11px;color:#334155">
            <span><b>Date:</b> ${req.reqDate} ${req.reqTime}</span>
            ${req.doctorName ? `<span style="margin-left:12px"><b>Doctor:</b> ${req.doctorName}</span>` : ""}
            ${req.wardName ? `<span style="margin-left:12px"><b>Room:</b> ${req.wardName}</span>` : ""}
            <span style="margin-left:12px;background:${statusBg};color:${statusColor};padding:1px 6px;border-radius:3px;font-weight:600">${statusLabel}</span>
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse">
          <thead>
            <tr style="background:#f1f5f9;color:#334155;font-size:11px">
              <th style="width:35px;padding:6px;border:1px solid #cbd5e1;text-align:center">#</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left">Medicine Item</th>
              <th style="width:65px;padding:6px;border:1px solid #cbd5e1;text-align:center">Req Qty</th>
              <th style="width:70px;padding:6px;border:1px solid #cbd5e1;text-align:center">Disp Qty</th>
              <th style="width:75px;padding:6px;border:1px solid #cbd5e1;text-align:center;background:#fee2e2;color:#991b1b">Pending Qty</th>
            </tr>
          </thead>
          <tbody>
            ${itemRows}
          </tbody>
          <tfoot>
            <tr style="background:#fafafa;font-weight:700;font-size:11px">
              <td colspan="4" style="text-align:right;padding:6px 10px;border:1px solid #cbd5e1">Request Total:</td>
              <td style="text-align:center;padding:6px;border:1px solid #cbd5e1;color:#dc2626">${isDeletedReq ? "Deleted" : reqPendingQty}</td>
            </tr>
          </tfoot>
        </table>
      </div>`;
      })
      .join("");

  const printHeadingLabel =
      selectedSurgeryTypeFilter === "CAT01"
        ? "CATH REQUEST — PENDING MEDICINE LIST"
        : selectedSurgeryTypeFilter === "SUR01"
          ? "OT REQUEST — PENDING MEDICINE LIST"
          : "OT / CATH REQUEST — PENDING MEDICINE LIST";

    const printHtml = `<!DOCTYPE html>
<html>
<head>
  <title>${printHeadingLabel}</title>
  <style>
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: Arial, sans-serif; margin: 15px; color: #1e293b; font-size: 12px; }
    .header { text-align: center; border-bottom: 2px solid #0f766e; padding-bottom: 8px; margin-bottom: 12px; }
    .h-name { font-size: 16px; font-weight: bold; color: #0f766e; }
    .h-addr { font-size: 11px; color: #475569; }
    .title { font-size: 14px; font-weight: bold; color: #7c3aed; margin: 6px 0 2px; }
    .meta-bar { display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-bottom: 12px; }
    .summary-card { background: #ede9fe; border: 1.5px solid #c4b5fd; border-radius: 6px; padding: 8px 14px; display: flex; justify-content: space-between; margin-bottom: 14px; font-size: 12px; font-weight: 600; }
    thead { display: table-header-group; }
    tfoot { display: table-row-group; }
    tr { page-break-inside: avoid; break-inside: avoid; }
    @media print {
      body { margin: 8mm; }
      @page { size: A4 portrait; margin: 8mm; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="h-name">SHANMUGA HOSPITAL LIMITED</div>
    <div class="h-addr">51/24, Saradha College Road, Salem - 636007 | Phone: 0427-2706666</div>
    <div class="title">${printHeadingLabel}</div>
  </div>
  <div class="meta-bar">
    <span><b>Period:</b> ${fromDate} to ${toDate}</span>
    <span><b>Printed:</b> ${new Date().toLocaleString()}</span>
  </div>
  <div class="summary-card">
    <span>Total Pending Requests: <b style="color:#7c3aed">${listToPrint.length}</b></span>
    <span>Total Pending Medicine Items: <b style="color:#dc2626">${grandPendingQty}</b></span>
  </div>
  ${reqCardsHtml}
  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`;

    const win = window.open("", "_blank", "width=1000,height=700");
    win.document.write(printHtml);
    win.document.close();
  };

  const handlePrintSinglePendingSlip = (req) => {
    if (!req) return;
    const meds = getPendingListDisplayMedsForReq(req);
    if (!meds.length) {
      toast.info("No pending medicine items in this request");
      return;
    }
    const activePendingMeds = getPendingMedsForReq(req);
    const isDeletedReq =
      String(req.dispatch_status || "").trim().toLowerCase() === "deleted" ||
      (activePendingMeds.length === 0 && meds.length > 0);
    const totalPendingQty = activePendingMeds.reduce(
      (a, m) => a + getEffectivePendingQty(m),
      0,
    );

    const rows = meds
      .map(
        (m, idx) => {
          const pQty = getEffectivePendingQty(m);
          const isItemDeleted = isDeletedReq || (pQty <= 0 && isDeletedMedItem(m));
          return `
      <tr>
        <td style="text-align:center;padding:6px;border:1px solid #cbd5e1">${idx + 1}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1">
          <b>${m.name || "—"}</b>
          ${m.dosage ? `<div style="font-size:10px;color:#64748b">Dosage: ${m.dosage}</div>` : ""}
          ${m.remark ? `<div style="font-size:10px;color:#7c3aed">Remark: ${m.remark}</div>` : ""}
        </td>
        <td style="text-align:center;padding:6px;border:1px solid #cbd5e1">${m.qty || 0}</td>
        <td style="text-align:center;padding:6px;border:1px solid #cbd5e1;color:#047857">${m.dispatched_qty || 0}</td>
        <td style="text-align:center;padding:6px;border:1px solid #cbd5e1;font-weight:bold;color:#dc2626;background:#fef2f2">${isItemDeleted ? "Deleted" : pQty}</td>
      </tr>`;
        },
      )
      .join("");

    const html = `<!DOCTYPE html>
<html>
<head>
  <title>OT Medicine Pending Slip - ${req.requestNo || req.bill_id}</title>
  <style>
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: Arial, sans-serif; margin: 15px; font-size: 12px; color: #1e293b; }
    .header { text-align: center; border-bottom: 2px solid #0f766e; padding-bottom: 6px; margin-bottom: 10px; }
    .h-name { font-size: 16px; font-weight: bold; color: #0f766e; }
    .h-sub { font-size: 11px; color: #475569; }
    .slip-title { font-size: 13px; font-weight: bold; margin: 6px 0; color: #7c3aed; }
    .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px 12px; border-radius: 6px; margin-bottom: 12px; font-size: 11.5px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th { background: #f1f5f9; color: #0f172a; padding: 6px 8px; border: 1px solid #cbd5e1; font-size: 11px; text-align: left; }
    @media print { body { margin: 8mm; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="h-name">SHANMUGA HOSPITAL LIMITED</div>
    <div class="h-sub">51/24, Saradha College Road, Salem - 636007</div>
    <div class="slip-title">OT MEDICINE REQUISITION — PENDING SLIP</div>
  </div>
  <div class="meta-grid">
    <div><b>Request No:</b> ${req.requestNo || req.bill_id}</div>
    <div><b>Date & Time:</b> ${req.reqDate} ${req.reqTime}</div>
    <div><b>Patient Name:</b> ${req.patientName || "—"}</div>
    <div><b>UHID:</b> ${req.uhid || "—"} &nbsp;|&nbsp; <b>IP No:</b> ${req.ipNumber || "—"}</div>
    <div><b>Doctor:</b> ${req.doctorName || "—"}</div>
    <div><b>Ward / Room:</b> ${req.wardName || "OT"}</div>
    <div><b>Status:</b> ${isDeletedReq ? "Deleted" : (req.billingStatus || "Pending")}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:35px;text-align:center">#</th>
        <th>Medicine Item</th>
        <th style="width:65px;text-align:center">Req Qty</th>
        <th style="width:65px;text-align:center">Disp Qty</th>
        <th style="width:75px;text-align:center;background:#fee2e2;color:#991b1b">Pending Qty</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
    <tfoot>
      <tr style="background:#f1f5f9;font-weight:bold">
        <td colspan="4" style="text-align:right;padding:7px;border:1px solid #cbd5e1">Total Pending:</td>
        <td style="text-align:center;padding:7px;border:1px solid #cbd5e1;color:#dc2626">${isDeletedReq ? "Deleted" : totalPendingQty}</td>
      </tr>
    </tfoot>
  </table>
  <div style="margin-top:25px;display:flex;justify-content:space-between;font-size:11px;color:#475569">
    <div>Prepared by: ${req.userName || req.created_by || "Staff"}</div>
    <div>Authorized Signatory</div>
  </div>
  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`;

    const win = window.open("", "_blank", "width=900,height=650");
    win.document.write(html);
    win.document.close();
  };

  // ── Print Handlers: Pending Implant ─────────────────────────────────────
  const handlePrintAllPendingImplant = () => {
    const listToPrint = filteredPendingImplant;
    if (!listToPrint.length) {
      toast.info("No pending implant requests to print");
      return;
    }
    const totalQty = listToPrint.reduce(
      (sum, r) => sum + (r.items || []).reduce((s, it) => s + (Number(it.quantity) || 0), 0),
      0,
    );
    const titleLabel =
      selectedSurgeryTypeFilter === "CAT01"
        ? "CATH LAB — PENDING IMPLANT REQUESTS"
        : selectedSurgeryTypeFilter === "SUR01"
          ? "OT — PENDING IMPLANT REQUESTS"
          : "OT / CATH LAB — PENDING IMPLANT REQUESTS";

    const cardsHtml = listToPrint
      .map((req) => {
        const reqQty = (req.items || []).reduce((s, it) => s + (Number(it.quantity) || 0), 0);
        const rows = (req.items || [])
          .map(
            (it, idx) => `
          <tr>
            <td style="text-align:center;padding:5px 6px;border:1px solid #cbd5e1">${idx + 1}</td>
            <td style="padding:5px 8px;border:1px solid #cbd5e1"><b>${it.itemName || "—"}</b></td>
            <td style="text-align:center;padding:5px 6px;border:1px solid #cbd5e1">${it.hsn || "—"}</td>
            <td style="text-align:center;padding:5px 6px;border:1px solid #cbd5e1;font-weight:700;color:#b45309;background:#fffbeb">${it.quantity || 1}</td>
          </tr>`,
          )
          .join("");

        return `
      <div style="margin-bottom:16px;border:1px solid #cbd5e1;border-radius:6px">
        <div style="background:#f8fafc;padding:8px 12px;border-bottom:1px solid #cbd5e1;border-radius:6px 6px 0 0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;page-break-after:avoid;break-after:avoid">
          <div>
            <span style="background:#fef3c7;color:#92400e;border:1.5px solid #d97706;padding:2px 8px;border-radius:4px;font-weight:700;font-size:11px;margin-right:8px">#IMP-${req.request_id}</span>
            <b style="font-size:12px;color:#0f172a">${req.patientName || "—"}</b>
            <span style="font-size:11px;color:#475569;margin-left:8px">(UHID: <b>${req.uhid || "—"}</b> | IP: <b>${req.ipNumber || "—"}</b>)</span>
          </div>
          <div style="font-size:11px;color:#334155">
            <span><b>Date:</b> ${req.reqDate} ${req.reqTime}</span>
            ${req.surgeonName ? `<span style="margin-left:10px"><b>Surgeon:</b> ${req.surgeonName}</span>` : ""}
            ${req.surgeryRef ? `<span style="margin-left:10px"><b>Ref:</b> ${req.surgeryRef}</span>` : ""}
            <span style="margin-left:10px;background:#fef3c7;color:#b45309;padding:1px 6px;border-radius:3px;font-weight:600">${req.surgeryCategory || "Surgery"}</span>
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse">
          <thead>
            <tr style="background:#f1f5f9;color:#334155;font-size:11px">
              <th style="width:35px;padding:6px;border:1px solid #cbd5e1;text-align:center">#</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left">Implant Item</th>
              <th style="width:95px;padding:6px;border:1px solid #cbd5e1;text-align:center">HSN</th>
              <th style="width:70px;padding:6px;border:1px solid #cbd5e1;text-align:center;background:#fef3c7;color:#92400e">Req Qty</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
          <tfoot>
            <tr style="background:#fafafa;font-weight:700;font-size:11px">
              <td colspan="3" style="text-align:right;padding:6px 10px;border:1px solid #cbd5e1">Request Total:</td>
              <td style="text-align:center;padding:6px;border:1px solid #cbd5e1;color:#b45309">${reqQty}</td>
            </tr>
          </tfoot>
        </table>
      </div>`;
      })
      .join("");

    const win = window.open("", "_blank", "width=1000,height=700");
    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>${titleLabel}</title>
  <style>
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: Arial, sans-serif; margin: 15px; color: #1e293b; font-size: 12px; }
    .header { text-align: center; border-bottom: 2px solid #0f766e; padding-bottom: 8px; margin-bottom: 12px; }
    .h-name { font-size: 16px; font-weight: bold; color: #0f766e; }
    .h-addr { font-size: 11px; color: #475569; }
    .title { font-size: 14px; font-weight: bold; color: #b45309; margin: 6px 0 2px; }
    .meta-bar { display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-bottom: 12px; }
    .summary-card { background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 6px; padding: 8px 14px; display: flex; justify-content: space-between; margin-bottom: 14px; font-size: 12px; font-weight: 600; }
    thead { display: table-header-group; }
    tfoot { display: table-row-group; }
    tr { page-break-inside: avoid; break-inside: avoid; }
    @media print { body { margin: 8mm; } @page { size: A4 portrait; margin: 8mm; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="h-name">SHANMUGA HOSPITAL LIMITED</div>
    <div class="h-addr">51/24, Saradha College Road, Salem - 636007 | Phone: 0427-2706666</div>
    <div class="title">${titleLabel}</div>
  </div>
  <div class="meta-bar">
    <span><b>Period:</b> ${fromDate} to ${toDate}</span>
    <span><b>Printed:</b> ${new Date().toLocaleString()}</span>
  </div>
  <div class="summary-card">
    <span>Pending Implant Requests: <b style="color:#b45309">${listToPrint.length}</b></span>
    <span>Total Implant Qty: <b style="color:#dc2626">${totalQty}</b></span>
  </div>
  ${cardsHtml}
  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`);
    win.document.close();
  };

  const handlePrintSinglePendingImplantSlip = (req) => {
    if (!req || !req.items?.length) return;
    const totalQty = req.items.reduce((s, it) => s + (Number(it.quantity) || 0), 0);
    const rows = req.items
      .map(
        (it, idx) => `
      <tr>
        <td style="text-align:center;padding:6px;border:1px solid #cbd5e1">${idx + 1}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1"><b>${it.itemName || "—"}</b></td>
        <td style="text-align:center;padding:6px;border:1px solid #cbd5e1">${it.hsn || "—"}</td>
        <td style="text-align:center;padding:6px;border:1px solid #cbd5e1;font-weight:bold;color:#b45309;background:#fffbeb">${it.quantity || 1}</td>
      </tr>`,
      )
      .join("");
    const win = window.open("", "_blank", "width=900,height=650");
    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>OT Implant Pending Slip - #IMP-${req.request_id}</title>
  <style>
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: Arial, sans-serif; margin: 15px; font-size: 12px; color: #1e293b; }
    .header { text-align: center; border-bottom: 2px solid #0f766e; padding-bottom: 6px; margin-bottom: 10px; }
    .h-name { font-size: 16px; font-weight: bold; color: #0f766e; }
    .h-sub { font-size: 11px; color: #475569; }
    .slip-title { font-size: 13px; font-weight: bold; margin: 6px 0; color: #b45309; }
    .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px 12px; border-radius: 6px; margin-bottom: 12px; font-size: 11.5px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th { background: #f1f5f9; color: #0f172a; padding: 6px 8px; border: 1px solid #cbd5e1; font-size: 11px; text-align: left; }
    @media print { body { margin: 8mm; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="h-name">SHANMUGA HOSPITAL LIMITED</div>
    <div class="h-sub">51/24, Saradha College Road, Salem - 636007</div>
    <div class="slip-title">OT IMPLANT REQUISITION — PENDING SLIP</div>
  </div>
  <div class="meta-grid">
    <div><b>Request ID:</b> #IMP-${req.request_id}</div>
    <div><b>Date & Time:</b> ${req.reqDate} ${req.reqTime}</div>
    <div><b>Patient Name:</b> ${req.patientName || "—"}</div>
    <div><b>UHID:</b> ${req.uhid || "—"} &nbsp;|&nbsp; <b>IP No:</b> ${req.ipNumber || "—"}</div>
    <div><b>Surgeon:</b> ${req.surgeonName || "—"}</div>
    <div><b>Surgery Ref:</b> ${req.surgeryRef || "—"} (${req.surgeryCategory || "Surgery"})</div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:35px;text-align:center">#</th>
        <th>Implant Item</th>
        <th style="width:95px;text-align:center">HSN</th>
        <th style="width:75px;text-align:center;background:#fef3c7;color:#92400e">Req Qty</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr style="background:#f1f5f9;font-weight:bold">
        <td colspan="3" style="text-align:right;padding:7px;border:1px solid #cbd5e1">Total Qty:</td>
        <td style="text-align:center;padding:7px;border:1px solid #cbd5e1;color:#b45309">${totalQty}</td>
      </tr>
    </tfoot>
  </table>
  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`);
    win.document.close();
  };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <Container>
      <PageWrapper>
        {/* ── Top Filter Bar ──────────────────────────────────────────────── */}
        <TopBar>
          <DateRow>
            <FieldGroup>
              <SmallLabel>From Date</SmallLabel>
              <DateInput
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </FieldGroup>
            <FieldGroup>
              <SmallLabel>To Date</SmallLabel>
              <DateInput
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </FieldGroup>
            <TealBtn
              onClick={() => {
                setFromDate(today());
                setToDate(today());
                if (activeTab === "pendingMedicine") {
                  fetchPendingMedicineRequests(today(), today());
                } else if (activeTab === "pendingImplant") {
                  fetchPendingImplantRequests(today(), today());
                } else {
                  fetchSchedules(today(), today());
                }
              }}
            >
              <RotateCcw size={14} /> Reset
            </TealBtn>
            <TealBtn
              onClick={() => {
                if (activeTab === "pendingMedicine") {
                  fetchPendingMedicineRequests(fromDate, toDate);
                } else if (activeTab === "pendingImplant") {
                  fetchPendingImplantRequests(fromDate, toDate);
                } else {
                  fetchSchedules(fromDate, toDate);
                }
              }}
            >
              <Search size={14} /> Search
            </TealBtn>
          </DateRow>

          {activeTab === "schedule" && !showForm && (
            <OrangeBtn onClick={openNew}>
              <Plus size={14} /> New Surgery Schedule
            </OrangeBtn>
          )}
        </TopBar>

        {/* ── Top Tabs: Surgery Schedule vs Pending Medicine / Implant ── */}
        <div style={{ display: "flex", gap: 10, margin: "14px 0 14px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => setActiveTab("schedule")}
            style={{
              padding: "9px 20px",
              borderRadius: 8,
              border: `1.5px solid ${activeTab === "schedule" ? colors.primary : colors.border}`,
              background: activeTab === "schedule" ? colors.primary : "#ffffff",
              color: activeTab === "schedule" ? "#ffffff" : colors.textMain,
              fontWeight: 700,
              fontSize: "0.85rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 7,
              transition: "all 0.2s",
              boxShadow: activeTab === "schedule" ? "0 2px 6px rgba(19, 106, 99, 0.25)" : "none",
            }}
          >
            📅 Surgery Schedule ({scheduleList.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("pendingMedicine");
              fetchPendingMedicineRequests(fromDate, toDate);
            }}
            style={{
              padding: "9px 20px",
              borderRadius: 8,
              border: `1.5px solid ${activeTab === "pendingMedicine" ? "#7c3aed" : colors.border}`,
              background: activeTab === "pendingMedicine" ? "#7c3aed" : "#ffffff",
              color: activeTab === "pendingMedicine" ? "#ffffff" : colors.textMain,
              fontWeight: 700,
              fontSize: "0.85rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 7,
              transition: "all 0.2s",
              boxShadow: activeTab === "pendingMedicine" ? "0 2px 6px rgba(124, 58, 237, 0.25)" : "none",
            }}
          >
            💊 Print Pending Medicine ({pendingMedicineList.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("pendingImplant");
              fetchPendingImplantRequests(fromDate, toDate);
            }}
            style={{
              padding: "9px 20px",
              borderRadius: 8,
              border: `1.5px solid ${activeTab === "pendingImplant" ? "#b45309" : colors.border}`,
              background: activeTab === "pendingImplant" ? "#b45309" : "#ffffff",
              color: activeTab === "pendingImplant" ? "#ffffff" : colors.textMain,
              fontWeight: 700,
              fontSize: "0.85rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 7,
              transition: "all 0.2s",
              boxShadow: activeTab === "pendingImplant" ? "0 2px 6px rgba(180, 83, 9, 0.25)" : "none",
            }}
          >
            🔩 Implant Pending ({pendingImplantList.length})
          </button>
        </div>

        {/* ── Schedule Tab Content ── */}
        {activeTab === "schedule" && (
          <>

            {/* ── Form Panel ──────────────────────────────────────────────────── */}
            {showForm && (
              <FormPanel>
                {/* Form Top Header & Quick Requisitions */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 12,
                    paddingBottom: 14,
                    marginBottom: 16,
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span
                      style={{
                        fontSize: "0.98rem",
                        fontWeight: 700,
                        color: colors.primaryDark,
                      }}
                    >
                      {editItem
                        ? `✏️ Edit Surgery Schedule (#${editItem.reference_no})`
                        : "＋ New Surgery Schedule"}
                    </span>
                    {formData.patient_name && (
                      <span
                        style={{
                          fontSize: "0.8rem",
                          fontWeight: 600,
                          background: "#f0fdfa",
                          color: colors.primary,
                          border: "1px solid #ccfbf1",
                          borderRadius: 16,
                          padding: "2px 10px",
                        }}
                      >
                        👤 {formData.patient_name} (
                        {isOpMode
                          ? `OP · UHID: ${formData.uhid_no || "—"}`
                          : `IP: ${formData.ip_number || "—"}`}
                        )
                      </span>
                    )}
                  </div>

                  {/* Quick Navigation to Requisition Pages */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: 6,
                    }}
                  >
                    {/* Hint shown only while mandatory fields are missing */}
                    {!requisitionsEnabled && (
                      <div
                        style={{
                          fontSize: "0.74rem",
                          fontWeight: 600,
                          color: "#b45309",
                          background: "#fffbeb",
                          border: "1px solid #fde68a",
                          borderRadius: 6,
                          padding: "3px 10px",
                        }}
                      >
                        ⚠️ Fill the mandatory fields to enable these buttons
                      </div>
                    )}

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
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          color: "#64748b",
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                          marginRight: 4,
                        }}
                      >
                        Quick Requisitions:
                      </span>

                      {[
                        {
                          key: "lab",
                          label: "Lab Request",
                          icon: <FlaskConical size={14} />,
                          bg: "#0891b2",
                          shadow: "rgba(8, 145, 178, 0.2)",
                          handler: raiseLabRequest,
                          title: "Navigate to Lab Billing / Request page",
                        },
                        {
                          key: "medicine",
                          label: "Medicine Request",
                          icon: <Pill size={14} />,
                          bg: "#7c3aed",
                          shadow: "rgba(124, 58, 237, 0.2)",
                          handler: raiseMedicineRequest,
                          title: "Navigate to OT Medicine Request page",
                        },
                        {
                          key: "implant",
                          label: "Implant Request",
                          icon: <Hammer size={14} />,
                          bg: "#b45309",
                          shadow: "rgba(180, 83, 9, 0.2)",
                          handler: raiseImplantRequest,
                          title: "Navigate to OT Implant Request page",
                        },
                      ].map((btn) => (
                        <button
                          key={btn.key}
                          type="button"
                          disabled={!requisitionsEnabled}
                          onClick={() => {
                            if (!requisitionsEnabled) return;
                            const targetIp = formData.ip_number || editItem?.ip_number;
                            btn.handler({
                              ...editItem,
                              ...formData,
                              ip_number: targetIp,
                              reference_no:
                                editItem?.reference_no || formData.surgeryRef || "",
                            });
                          }}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            background: requisitionsEnabled ? btn.bg : "#cbd5e1",
                            color: requisitionsEnabled ? "#ffffff" : "#64748b",
                            border: "none",
                            borderRadius: 6,
                            padding: "6px 12px",
                            fontSize: "0.78rem",
                            fontWeight: 600,
                            cursor: requisitionsEnabled ? "pointer" : "not-allowed",
                            opacity: requisitionsEnabled ? 1 : 0.7,
                            boxShadow: requisitionsEnabled
                              ? `0 1px 3px ${btn.shadow}`
                              : "none",
                            transition: "all 0.15s",
                          }}
                          title={
                            requisitionsEnabled
                              ? btn.title
                              : `Fill the mandatory fields: ${missingRequisitionFields.join(", ")}`
                          }
                        >
                          {btn.icon} {btn.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <FormGrid>
                  {/* IP No — mandatory for IP, optional/disabled for OP */}
                  <FormGroup span={2}>
                    <Label>
                      IP No {!isOpMode && <Required>*</Required>}
                    </Label>
                    <SearchIconInput style={{ background: isOpMode ? "#f1f5f9" : "#fff" }}>
                      <input
                        name="ip_number"
                        placeholder={isOpMode ? "N/A (OP)" : "e.g. 022 or 22"}
                        disabled={isOpMode}
                        value={isOpMode ? "" : formData.ip_number}
                        onChange={handleChange}
                        onKeyDown={(e) => {
                          if (!isOpMode && e.key === "Enter") {
                            e.preventDefault();
                            openIpModal();
                          }
                        }}
                      />
                      <button
                        type="button"
                        disabled={isOpMode}
                        onClick={() => !isOpMode && openIpModal()}
                        style={{
                          opacity: isOpMode ? 0.5 : 1,
                          cursor: isOpMode ? "not-allowed" : "pointer",
                        }}
                      >
                        <Search size={14} />
                      </button>
                    </SearchIconInput>
                  </FormGroup>

                  {/* Surgery Type (Mandatory Major / Minor) */}
                  <FormGroup span={2}>
                    <Label>
                      Surgery Type <Required>*</Required>
                    </Label>
                    <RadioGroup>
                      <label>
                        <input
                          type="radio"
                          name="surgery_type"
                          value="Major"
                          checked={formData.surgery_type === "Major"}
                          onChange={handleChange}
                        />
                        Major
                      </label>
                      <label>
                        <input
                          type="radio"
                          name="surgery_type"
                          value="Minor"
                          checked={formData.surgery_type === "Minor"}
                          onChange={handleChange}
                        />
                        Minor
                      </label>
                    </RadioGroup>
                  </FormGroup>

                  {/* IP / OP Radio — enabled only when Minor is selected */}
                  <FormGroup span={2}>
                    <Label style={{ color: formData.surgery_type === "Minor" ? colors.textMain : colors.textMuted }}>
                      IP / OP {formData.surgery_type === "Minor" && <Required>*</Required>}
                    </Label>
                    <RadioGroup style={{ opacity: formData.surgery_type === "Minor" ? 1 : 0.55 }}>
                      <label style={{ cursor: formData.surgery_type === "Minor" ? "pointer" : "not-allowed" }}>
                        <input
                          type="radio"
                          name="ipop_type"
                          value="IP"
                          disabled={formData.surgery_type !== "Minor"}
                          checked={(formData.ipop_type || "IP") === "IP"}
                          onChange={handleChange}
                        />
                        IP
                      </label>
                      <label style={{ cursor: formData.surgery_type === "Minor" ? "pointer" : "not-allowed" }}>
                        <input
                          type="radio"
                          name="ipop_type"
                          value="OP"
                          disabled={formData.surgery_type !== "Minor"}
                          checked={formData.ipop_type === "OP"}
                          onChange={handleChange}
                        />
                        OP
                      </label>
                    </RadioGroup>
                  </FormGroup>

                  {/* UHID No */}
                  <FormGroup span={2}>
                    <Label>
                      UHID No {isOpMode && <Required>*</Required>}
                    </Label>
                    <SearchIconInput>
                      <input
                        name="uhid_no"
                        placeholder="e.g. 022 or 22"
                        value={formData.uhid_no}
                        onChange={handleChange}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            openUhidModal();
                          }
                        }}
                      />
                      <button type="button" onClick={openUhidModal}>
                        <Search size={14} />
                      </button>
                    </SearchIconInput>
                  </FormGroup>

                  {/* Patient Name */}
                  <FormGroup span={4}>
                    <Label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 4 }}>
                      <span>Patient Name</span>
                      {formData.is_high_risk && (
                        <HighRiskBadge reason={formData.high_risk_reason} size="sm" />
                      )}
                    </Label>
                    <ReadonlyInput value={formData.patient_name} readOnly />
                  </FormGroup>

                  {/* Address */}
                  <FormGroup span={2}>
                    <Label>Address Line 1</Label>
                    <ReadonlyInput value={formData.address} readOnly />
                  </FormGroup>

                  {/* Age */}
                  <FormGroup span={1}>
                    <Label>Age</Label>
                    <AgeGroup>
                      <input placeholder="Year" value={formData.age} readOnly />
                      <input
                        placeholder="Age Type"
                        value={formData.age_type}
                        readOnly
                      />
                    </AgeGroup>
                  </FormGroup>

                  {/* Gender */}
                  <FormGroup span={1}>
                    <Label>Gender</Label>
                    <ReadonlyInput value={formData.gender} readOnly />
                  </FormGroup>

                  {/* Operation Theater */}
                  <FormGroup span={2}>
                    <Label>
                      Operation Theater <Required>*</Required>
                    </Label>
                    <Select
                      name="ot_id"
                      value={formData.ot_id}
                      onChange={handleChange}
                    >
                      <option value="">-- Select --</option>
                      {otOptions.map((o) => (
                        <option key={o.ot_id} value={o.ot_id}>
                          {o.ot_name}
                        </option>
                      ))}
                    </Select>
                  </FormGroup>

                  {/* Category — Surgery / Cath Lab */}
                  <FormGroup span={2}>
                    <Label>
                      Category <Required>*</Required>
                    </Label>
                    <Select
                      name="billTypeNo"
                      value={formData.billTypeNo}
                      onChange={handleBillTypeChange}
                    >
                      <option value="">-- Select --</option>
                      {BILL_TYPE_OPTIONS.map((b) => (
                        <option key={b.value} value={b.value}>
                          {b.label}
                        </option>
                      ))}
                    </Select>
                  </FormGroup>

                  {/* Surgery Name — loaded from investigation-items for the chosen bill type */}
                  <FormGroup span={2}>
                    <Label>
                      Surgery Name <Required>*</Required>
                    </Label>
                    <Select
                      name="surgery_name"
                      value={formData.surgery_name}
                      onChange={handleChange}
                    >
                      <option value="">-- Select --</option>
                      {surgicalItems.map((s) => (
                        <option key={s.itemName} value={s.itemName}>
                          {s.itemName}
                        </option>
                      ))}
                      {/* Keep the saved name visible while editing, before the list loads */}
                      {formData.surgery_name &&
                        !surgicalItems.some(
                          (s) => s.itemName === formData.surgery_name,
                        ) && (
                          <option value={formData.surgery_name}>
                            {formData.surgery_name}
                          </option>
                        )}
                    </Select>
                  </FormGroup>
                  {/* Scheduled Surgeon — type to search doctors */}
                  <FormGroup span={3}>
                    <Label>
                      Scheduled Surgeon <Required>*</Required>
                    </Label>
                    <SearchableSelect
                      name="surgeon_id"
                      value={formData.surgeon_id}
                      onChange={handleChange}
                      options={doctorOptions}
                      placeholder="-- Select --"
                    />
                  </FormGroup>

                  {/* Scheduled Date */}
                  <FormGroup span={2}>
                    <Label>
                      Scheduled Date <Required>*</Required>
                    </Label>
                    <DateInput
                      type="date"
                      name="scheduled_date"
                      value={formData.scheduled_date}
                      onChange={handleChange}
                      style={{ width: "100%" }}
                    />
                  </FormGroup>

                  {/* Start Time */}
                  <FormGroup span={2}>
                    <Label>Start Time</Label>
                    <Select
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleChange}
                    >
                      <option value="">-- Select --</option>
                      {formData.startTime &&
                        !timeOptions.some((t) => t.value === formData.startTime) && (
                          <option value={formData.startTime}>
                            {formData.startTime}
                          </option>
                        )}
                      {timeOptions.map((t) => {
                        const disabled = isTimeDisabled(t.value);
                        return (
                          <option key={t.value} value={t.value} disabled={disabled}>
                            {t.label} {disabled ? " (Confirmed)" : ""}
                          </option>
                        );
                      })}
                    </Select>
                  </FormGroup>

                  {/* End Time */}
                  <FormGroup span={2}>
                    <Label>End Time</Label>
                    <Select
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleChange}
                    >
                      <option value="">-- Select --</option>
                      {formData.endTime &&
                        !timeOptions.some((t) => t.value === formData.endTime) && (
                          <option value={formData.endTime}>
                            {formData.endTime}
                          </option>
                        )}
                      {timeOptions.map((t) => {
                        const isConfirmed = isEndTimeDisabled(t.value);
                        const isBeforeStart =
                          formData.startTime && t.value <= formData.startTime;
                        const disabled = isConfirmed || isBeforeStart;
                        return (
                          <option key={t.value} value={t.value} disabled={disabled}>
                            {t.label} {isConfirmed ? " (Confirmed)" : ""}
                          </option>
                        );
                      })}
                    </Select>
                  </FormGroup>

                  {/* Emergency Case */}
                  <FormGroup span={2}>
                    <Label>&nbsp;</Label>
                    <CheckLabel>
                      <input
                        type="checkbox"
                        name="is_emergency"
                        checked={formData.is_emergency}
                        onChange={handleChange}
                      />
                      Emergency Case
                    </CheckLabel>
                  </FormGroup>

                  {/* Anaesthetist — type to search doctors */}
                  <FormGroup span={2}>
                    <Label>Anaesthetist</Label>
                    <SearchableSelect
                      name="anaesthetist_id"
                      value={formData.anaesthetist_id}
                      onChange={handleChange}
                      options={doctorOptions}
                      placeholder="-- Select --"
                    />
                  </FormGroup>

                  {/* Anesthesia Name */}
                  <FormGroup span={3}>
                    <Label>Anesthesia Name</Label>
                    <Select
                      name="anesthesia_id"
                      value={formData.anesthesia_id}
                      onChange={handleChange}
                    >
                      <option value="">-- Select --</option>
                      {anesNameOptions.map((a) => (
                        <option key={a.anesthesia_id} value={a.anesthesia_id}>
                          {a.anesthesia_name}
                        </option>
                      ))}
                    </Select>
                  </FormGroup>

                  {/* Diagnosis */}
                  <FormGroup span={2}>
                    <Label>Diagnosis</Label>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Select
                        name="diagnosis"
                        value={formData.diagnosis}
                        onChange={handleChange}
                        style={{ flex: 1, minWidth: 0 }}
                      >
                        <option value="">-- Select --</option>
                        {diagnosisOptions.map((d) => (
                          <option
                            key={d.diagnostics_id ?? d.id ?? d.diagnostics_name}
                            value={d.diagnostics_name}
                          >
                            {d.diagnostics_name}
                          </option>
                        ))}
                        {/* Fallback: show saved value if not in current list */}
                        {formData.diagnosis &&
                          !diagnosisOptions.find(
                            (d) => d.diagnostics_name === formData.diagnosis,
                          ) && (
                            <option value={formData.diagnosis}>
                              {formData.diagnosis}
                            </option>
                          )}
                      </Select>
                      <button
                        type="button"
                        onClick={openDiagnosisModal}
                        title="Add / Manage Diagnosis"
                        style={{
                          background: colors.primary,
                          color: "#fff",
                          border: "none",
                          borderRadius: 6,
                          width: 34,
                          height: 34,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          flexShrink: 0,
                        }}
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </FormGroup>

                  {/* Patient Type Info — shown in the empty grid space next to Diagnosis */}
                  <FormGroup span={3} style={{ justifyContent: "flex-end" }}>
                    {formData.customer_type ? (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 2,
                          background: "#eff6ff",
                          border: "1px solid #bfdbfe",
                          borderRadius: 7,
                          padding: "5px 12px",
                          alignSelf: "flex-end",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.68rem",
                            color: "#64748b",
                            fontWeight: 500,
                            textTransform: "uppercase",
                            letterSpacing: "0.04em",
                          }}
                        >
                          Customer Type
                        </span>
                        <span
                          style={{
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            color: "#1d4ed8",
                          }}
                        >
                          {formData.customer_type}
                          {formData.company_name && (
                            <span
                              style={{
                                fontWeight: 500,
                                color: "#3b82f6",
                                marginLeft: 6,
                              }}
                            >
                              · {formData.company_name}
                            </span>
                          )}
                        </span>
                      </div>
                    ) : (
                      <div /> /* empty placeholder keeps grid alignment */
                    )}
                  </FormGroup>

                  {/* Remarks */}
                  <FormGroup span={4}>
                    <Label>Remarks</Label>
                    <Input
                      name="remarks"
                      value={formData.remarks}
                      onChange={handleChange}
                      style={{ width: "100%" }}
                    />
                  </FormGroup>

                  {/* Action Buttons */}
                  <FormGroup
                    span={3}
                    style={{ flexDirection: "row", alignItems: "flex-end", gap: 6 }}
                  >
                    <DarkBtn onClick={cancelForm} disabled={isSubmitting}>
                      <X size={13} /> Cancel
                    </DarkBtn>
                    <GreenBtn
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      style={{
                        opacity: isSubmitting ? 0.6 : 1,
                        cursor: isSubmitting ? "not-allowed" : "pointer",
                      }}
                    >
                      <Save size={13} /> {isSubmitting ? "Saving..." : "Save"}
                    </GreenBtn>
                    <TealBtn onClick={resetForm} disabled={isSubmitting}>
                      <RotateCcw size={13} /> Reset
                    </TealBtn>
                  </FormGroup>
                </FormGrid>

                {/* Error banner */}
                {errorMsg && (
                  <div
                    style={{
                      background: "#fee2e2",
                      border: "1px solid #fca5a5",
                      color: "#dc2626",
                      borderRadius: 8,
                      padding: "8px 14px",
                      marginTop: 10,
                      fontSize: "0.84rem",
                    }}
                  >
                    ⚠️ {errorMsg}
                  </div>
                )}

                {/* ── Additional Staff ──────────────────────────────────────── */}
                <StaffSection>
                  {/* Anaesthetist card — type to search doctors */}
                  <StaffCard>
                    <StaffTitle>
                      Anesthetist <Required>*</Required>
                    </StaffTitle>
                    <StaffRow>
                      <SearchableSelect
                        value={anesInput}
                        onChange={(e) => setAnesInput(e.target.value)}
                        options={doctorOptions}
                        placeholder="-- Select --"
                        style={{ flex: 1 }}
                      />
                      <GreenBtn
                        onClick={addAnesEntry}
                        style={{ padding: "6px 12px" }}
                      >
                        <Plus size={13} /> Add
                      </GreenBtn>
                    </StaffRow>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {addAnes.map((a) => (
                        <TagChip key={a.id}>
                          {a.name}
                          <button onClick={() => removeAnes(a.id)}>×</button>
                        </TagChip>
                      ))}
                    </div>
                  </StaffCard>

                  {/* Doctor card — type to search doctors */}
                  <StaffCard>
                    <StaffTitle>
                      Doctor <Required>*</Required>
                    </StaffTitle>
                    <StaffRow>
                      <SearchableSelect
                        value={docInput}
                        onChange={(e) => setDocInput(e.target.value)}
                        options={doctorOptions}
                        placeholder="-- Select --"
                        style={{ flex: 1 }}
                      />
                      <GreenBtn
                        onClick={addDoctorEntry}
                        style={{ padding: "6px 12px" }}
                      >
                        <Plus size={13} /> Add
                      </GreenBtn>
                    </StaffRow>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {addDoctors.map((d) => (
                        <TagChip key={d.id}>
                          {d.name}
                          <button onClick={() => removeDoctor(d.id)}>×</button>
                        </TagChip>
                      ))}
                    </div>
                  </StaffCard>
                </StaffSection>
              </FormPanel>
            )}

            {/* ── Table Section ────────────────────────────────────────────────── */}
            <TableCard>
              <TableTopRow>
                {/* Status / Emergency filter chips */}
                <div
                  style={{
                    display: "flex",
                    gap: 6,
                    flexWrap: "wrap",
                    alignItems: "center",
                  }}
                >
                  {[
                    {
                      key: "Scheduled",
                      bg: "#dbeafe",
                      color: "#1d4ed8",
                      activeBg: "#1d4ed8",
                    },
                    {
                      key: "Confirmed",
                      bg: "#dcfce7",
                      color: "#15803d",
                      activeBg: "#15803d",
                    },
                    {
                      key: "Postponed",
                      bg: "#ede9fe",
                      color: "#7c3aed",
                      activeBg: "#7c3aed",
                    },
                    {
                      key: "Rescheduled",
                      bg: "#e0f2fe",
                      color: "#0284c7",
                      activeBg: "#0284c7",
                    },
                    {
                      key: "Cancelled",
                      bg: "#fee2e2",
                      color: "#dc2626",
                      activeBg: "#dc2626",
                    },
                    {
                      key: "Emergency",
                      bg: "#fee2e2",
                      color: "#dc2626",
                      activeBg: "#dc2626",
                    },
                  ].map(({ key, bg, color, activeBg }) => {
                    const active = activeFilters.has(key);
                    return (
                      <button
                        key={key}
                        onClick={() => toggleFilter(key)}
                        style={{
                          padding: "3px 12px",
                          borderRadius: 20,
                          border: `1.5px solid ${active ? activeBg : color}`,
                          background: active ? activeBg : bg,
                          color: active ? "#fff" : color,
                          fontWeight: 600,
                          fontSize: "0.74rem",
                          cursor: "pointer",
                          transition: "all 0.15s",
                          letterSpacing: "0.02em",
                        }}
                      >
                        {key}
                      </button>
                    );
                  })}
                  {activeFilters.size > 0 && (
                    <button
                      onClick={() => setActiveFilters(new Set())}
                      style={{
                        padding: "3px 10px",
                        borderRadius: 20,
                        border: "1.5px solid #94a3b8",
                        background: "#f1f5f9",
                        color: "#64748b",
                        fontWeight: 600,
                        fontSize: "0.72rem",
                        cursor: "pointer",
                      }}
                    >
                      ✕ Clear
                    </button>
                  )}
                </div>

                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  {/* Filter by Category (Surgery / Cath Lab) */}
                  <Select
                    value={selectedSurgeryTypeFilter}
                    onChange={(e) => setSelectedSurgeryTypeFilter(e.target.value)}
                    style={{ width: 170, fontSize: "0.78rem" }}
                    title="Filter by Category (Surgery / Cath Lab)"
                  >
                    <option value="">-- All Categories --</option>
                    {BILL_TYPE_OPTIONS.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </Select>

                  {/* Filter by Minor / Major */}
                  <Select
                    value={selectedMajorMinorFilter}
                    onChange={(e) => setSelectedMajorMinorFilter(e.target.value)}
                    style={{ width: 150, fontSize: "0.78rem" }}
                  >
                    <option value="">-- Minor / Major --</option>
                    <option value="Major">Major</option>
                    <option value="Minor">Minor</option>
                  </Select>

                  {/* Filter by Doctor — type to search */}
                  <SearchableSelect
                    value={selectedDoctorFilter}
                    onChange={(e) => setSelectedDoctorFilter(e.target.value)}
                    options={doctorOptions}
                    placeholder="-- Filter by Doctor --"
                    style={{ width: 200, fontSize: "0.78rem" }}
                  />

                  <GreenBtn
                    onClick={handleExport}
                    style={{ padding: "5px 12px", fontSize: "0.78rem" }}
                  >
                    <FileDown size={13} /> Export Data
                  </GreenBtn>
                  <TealBtn
                    onClick={handlePrint}
                    style={{ padding: "5px 12px", fontSize: "0.78rem" }}
                    title="Print filtered table"
                  >
                    <Printer size={13} /> Print
                  </TealBtn>
                  <span style={{ fontSize: "0.82rem", color: colors.textMuted }}>
                    Search:
                  </span>
                  <TableSearchInput
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="Search By Patient Name, UHID, IP No, Surgery Name, Anesthesia, Theater"
                  />

                </div>

              </TableTopRow>

              <TableWrapper>
                <Table>
                  <thead>
                    <tr>
                      <Th>Reference No</Th>
                      <Th>Status</Th>
                      <StickyPatientTh>Patient Name</StickyPatientTh>
                      <Th>UHID</Th>
                      <Th>IP No | SI No</Th>
                      <Th>Date &amp; Time</Th>
                      <Th>Admission Status</Th>
                      <Th>Surgery Name</Th>
                      <Th>Anesthesia</Th>
                      <Th>Theater</Th>
                      <Th>Assigned Staff</Th>
                      <Th>Request Status</Th>
                      <StickyActionTh>Action</StickyActionTh>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <Td
                          colSpan={13}
                          style={{ textAlign: "center", padding: 24 }}
                        >
                          Loading…
                        </Td>
                      </tr>
                    ) : filtered.length === 0 ? (
                      <tr>
                        <Td colSpan={13}>
                          <NoResults>No data available in table</NoResults>
                        </Td>
                      </tr>
                    ) : (

                      filtered.map((s) => (
                        <Tr key={s.reference_no}>
                          <Td style={{ fontWeight: 600, color: colors.primary }}>
                            {s.reference_no}
                          </Td>
                          <Td>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 3,
                              }}
                            >
                              <StatusBadge s={s.status}>{s.status}</StatusBadge>
                              {s.is_emergency && (
                                <EmergencyTag title="Emergency Case">
                                  <EmergencyDot />
                                  EMRG
                                </EmergencyTag>
                              )}
                            </div>
                          </Td>
                          <StickyPatientTd>
                            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                                <span>{s.patient_name || "—"}</span>
                                {s.is_high_risk && (
                                  <HighRiskBadge reason={s.high_risk_reason} size="sm" />
                                )}
                              </div>
                              {(s.customer_type || s.company_name) && (
                                <div style={{ display: "inline-flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
                                  {s.customer_type && (
                                    <span
                                      style={{
                                        fontSize: "0.68rem",
                                        fontWeight: 700,
                                        padding: "1px 7px",
                                        borderRadius: 10,
                                        background: String(s.customer_type).toUpperCase() === "INSURANCE" ? "#eff6ff" : "#f1f5f9",
                                        color: String(s.customer_type).toUpperCase() === "INSURANCE" ? "#1d4ed8" : "#475569",
                                        border: `1px solid ${String(s.customer_type).toUpperCase() === "INSURANCE" ? "#bfdbfe" : "#cbd5e1"}`,
                                        whiteSpace: "nowrap",
                                      }}
                                    >
                                      {s.customer_type}
                                    </span>
                                  )}
                                  {s.company_name && (
                                    <span
                                      style={{
                                        fontSize: "0.68rem",
                                        fontWeight: 600,
                                        color: "#3b82f6",
                                        whiteSpace: "nowrap",
                                      }}
                                    >
                                      · {s.company_name}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </StickyPatientTd>
                          <Td>{s.uhid || s.uhid_no || "—"}</Td>
                          <Td>{s.ip_number || "—"}</Td>
                          <Td style={{ minWidth: 160 }}>
                            {/* 1. Scheduled Date & Time */}
                            <div>
                              <span
                                style={{
                                  fontSize: "0.66rem",
                                  fontWeight: 700,
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.04em",
                                  display: "block",
                                  marginBottom: 1,
                                }}
                              >
                                Scheduled
                              </span>
                              <span
                                style={{
                                  fontSize: "0.81rem",
                                  color: "#1e293b",
                                  fontWeight: 500,
                                }}
                              >
                                {s.scheduled_date || "—"}
                              </span>
                              {(s.startTime || s.endTime) && (
                                <span
                                  style={{
                                    fontSize: "0.75rem",
                                    color: "#475569",
                                    marginLeft: 4,
                                  }}
                                >
                                  {formatTimeAMPM(s.startTime)}
                                  {" – "}
                                  {formatTimeAMPM(s.endTime)}
                                </span>
                              )}
                            </div>

                            {/* 2. Postponed Date & Time (if present) */}
                            {(s.postponed_date || s.is_postponed) && (
                              <div
                                style={{
                                  borderTop: "1px dashed #e2e8f0",
                                  paddingTop: 4,
                                  marginTop: 4,
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: "0.66rem",
                                    fontWeight: 700,
                                    color: "#7c3aed",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.04em",
                                    display: "block",
                                    marginBottom: 1,
                                  }}
                                >
                                  Postponed
                                </span>
                                <span
                                  style={{
                                    fontSize: "0.81rem",
                                    color: "#7c3aed",
                                    fontWeight: 600,
                                  }}
                                >
                                  {s.postponed_date || "—"}
                                </span>
                                {(s.post_startTime || s.post_endTime) && (
                                  <span
                                    style={{
                                      fontSize: "0.75rem",
                                      color: "#7c3aed",
                                      marginLeft: 4,
                                      fontWeight: 600,
                                    }}
                                  >
                                    {formatTimeAMPM(s.post_startTime)}
                                    {" – "}
                                    {formatTimeAMPM(s.post_endTime)}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* 3. Rescheduled Date & Time (if present) */}
                            {(s.rescheduled_date || s.is_rescheduled) && (
                              <div
                                style={{
                                  borderTop: "1px dashed #e2e8f0",
                                  paddingTop: 4,
                                  marginTop: 4,
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: "0.66rem",
                                    fontWeight: 700,
                                    color: "#0284c7",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.04em",
                                    display: "block",
                                    marginBottom: 1,
                                  }}
                                >
                                  Rescheduled
                                </span>
                                <span
                                  style={{
                                    fontSize: "0.81rem",
                                    color: "#0284c7",
                                    fontWeight: 600,
                                  }}
                                >
                                  {s.rescheduled_date || "—"}
                                </span>
                                {(s.rescheduled_startTime || s.rescheduled_endTime) && (
                                  <span
                                    style={{
                                      fontSize: "0.75rem",
                                      color: "#0284c7",
                                      marginLeft: 4,
                                      fontWeight: 600,
                                    }}
                                  >
                                    {formatTimeAMPM(s.rescheduled_startTime)}
                                    {" – "}
                                    {formatTimeAMPM(s.rescheduled_endTime)}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Remarks */}
                            {(() => {
                              const displayRemarks = s.rescheduled_remarks || s.postponed_remarks || s.remarks;
                              if (displayRemarks) {
                                const textColor = s.rescheduled_remarks || s.is_rescheduled
                                  ? "#0284c7"
                                  : s.postponed_remarks || s.is_postponed
                                    ? "#7c3aed"
                                    : "#475569";
                                return (
                                  <div style={{ fontSize: "0.74rem", color: textColor, fontStyle: "italic", marginTop: 4 }}>
                                    <strong>Remarks:</strong> {displayRemarks}
                                  </div>
                                );
                              }
                              if (s.status === "Rescheduled" || s.is_rescheduled) {
                                return (
                                  <div style={{ fontSize: "0.74rem", color: "#0284c7", fontStyle: "italic", marginTop: 4 }}>
                                    <strong>Remarks:</strong> N/A
                                  </div>
                                );
                              }
                              return null;
                            })()}
                          </Td>
                          <Td>
                            <AdmissionBadge a={getAdmissionStatus(s)}>
                              {getAdmissionStatus(s)}
                            </AdmissionBadge>
                          </Td>
                          <Td>
                            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                              <span>{s.surgery_name}</span>
                              {(() => {
                                const typeLabel = getSurgeryTypeLabel(s);
                                if (!typeLabel) return null;
                                const isCath = typeLabel.toLowerCase().includes("cath");
                                return (
                                  <span
                                    style={{
                                      fontSize: "0.68rem",
                                      fontWeight: 700,
                                      padding: "2px 7px",
                                      borderRadius: 10,
                                      background: isCath ? "#fef3c7" : "#e0f2fe",
                                      color: isCath ? "#b45309" : "#0369a1",
                                      border: `1px solid ${isCath ? "#fcd34d" : "#bae6fd"}`,
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    {typeLabel}
                                  </span>
                                );
                              })()}
                              {s.surgery_type && (
                                <span
                                  style={{
                                    fontSize: "0.68rem",
                                    fontWeight: 700,
                                    padding: "2px 7px",
                                    borderRadius: 10,
                                    background:
                                      String(s.surgery_type).trim().toLowerCase() === "major"
                                        ? "#fae8ff"
                                        : "#f0fdf4",
                                    color:
                                      String(s.surgery_type).trim().toLowerCase() === "major"
                                        ? "#86198f"
                                        : "#15803d",
                                    border: `1px solid ${
                                      String(s.surgery_type).trim().toLowerCase() === "major"
                                        ? "#e879f9"
                                        : "#86efac"
                                    }`,
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {s.surgery_type}
                                </span>
                              )}
                            </div>
                          </Td>
                          <Td>{s.anesthesia_name || s.anesthesia_id || "—"}</Td>
                          <Td>{s.ot_name || s.ot_id}</Td>

                          <Td style={{ minWidth: 180 }}>
                            {(() => {
                              const allStaff = getAllAssignedStaff(s);
                              if (!allStaff.length) return "—";

                              return (
                                <div
                                  style={{
                                    fontSize: "0.74rem",
                                    color: "#334155",
                                  }}
                                >
                                  {allStaff.map((st, idx) => (
                                    <div
                                      key={idx}
                                      style={{
                                        lineHeight: 1.35,
                                        marginBottom: 3,
                                        display: "flex",
                                        flexWrap: "wrap",
                                        gap: 3,
                                      }}
                                    >
                                      <span
                                        style={{
                                          fontWeight: 700,
                                          color: "#1e293b",
                                        }}
                                      >
                                        {st.title}:
                                      </span>
                                      <span style={{ color: "#475569" }}>
                                        {st.name}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              );
                            })()}
                          </Td>

                          <Td style={{ minWidth: 165 }}>
                            {(() => {
                              const rs = s.request_status || {};
                              const badges = [];
                              if (rs.medicine) {
                                const stL = String(rs.medicine.status || "").toLowerCase();
                                const done = ["dispatched", "billed", "completed"].includes(stL);
                                const part = stL.includes("partial");
                                badges.push({
                                  key: "med",
                                  label: `💊 Med (${rs.medicine.count}): ${rs.medicine.status}`,
                                  bg: done ? "#dcfce7" : part ? "#e0f2fe" : "#f3e8ff",
                                  color: done ? "#15803d" : part ? "#0369a1" : "#7c3aed",
                                  border: done ? "#86efac" : part ? "#bae6fd" : "#d8b4fe",
                                });
                              }
                              if (rs.lab) {
                                const stL = String(rs.lab.status || "").toLowerCase();
                                const done = ["completed", "result entered"].includes(stL);
                                const part = stL.includes("partial");
                                badges.push({
                                  key: "lab",
                                  label: `🧪 Lab (${rs.lab.count}): ${rs.lab.status}`,
                                  bg: done ? "#dcfce7" : part ? "#e0f2fe" : "#ecfeff",
                                  color: done ? "#15803d" : part ? "#0369a1" : "#0e7490",
                                  border: done ? "#86efac" : part ? "#bae6fd" : "#a5f3fc",
                                });
                              }
                              if (rs.implant) {
                                const stL = String(rs.implant.status || "").toLowerCase();
                                const done = ["completed", "billed"].includes(stL);
                                const inv = stL === "invoice generated";
                                badges.push({
                                  key: "imp",
                                  label: `🔩 Implant (${rs.implant.count}): ${rs.implant.status}`,
                                  bg: done ? "#dcfce7" : inv ? "#e0f2fe" : "#fef3c7",
                                  color: done ? "#15803d" : inv ? "#0369a1" : "#b45309",
                                  border: done ? "#86efac" : inv ? "#bae6fd" : "#fde68a",
                                });
                              }
                              if (!badges.length) return "—";
                              return (
                                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                                  {badges.map((b) => (
                                    <span
                                      key={b.key}
                                      style={{
                                        display: "inline-block",
                                        padding: "2px 7px",
                                        borderRadius: 10,
                                        fontSize: "0.7rem",
                                        fontWeight: 700,
                                        background: b.bg,
                                        color: b.color,
                                        border: `1px solid ${b.border}`,
                                        whiteSpace: "nowrap",
                                        width: "fit-content",
                                      }}
                                    >
                                      {b.label}
                                    </span>
                                  ))}
                                </div>
                              );
                            })()}
                          </Td>

                          <StickyActionTd style={{ textAlign: "center" }}>
                            <div
                              className="action-popover-wrap"
                              style={{
                                position: "relative",
                                display: "inline-block",
                              }}
                            >
                              <button
                                ref={(el) => {
                                  anchorRefs.current[s.reference_no] = el;
                                }}
                                onClick={() => {
                                  if (openPopover === s.reference_no) {
                                    setOpenPopover(null);
                                    setPopoverData(null);
                                  } else {
                                    setOpenPopover(s.reference_no);
                                    setPopoverData(s); // ← freeze snapshot at open time
                                  }
                                }}
                                style={{
                                  background: "#f1f5f9",
                                  border: "1px solid #e2e8f0",
                                  borderRadius: 6,
                                  padding: "4px 10px",
                                  cursor: "pointer",
                                  fontSize: 18,
                                  letterSpacing: 2,
                                  color: "#64748b",
                                  lineHeight: 1,
                                  transition: "background 0.15s",
                                }}
                                title="Actions"
                              >
                                ···
                              </button>

                              {openPopover === s.reference_no && popoverData && (
                                <ActionPopover
                                  s={popoverData}
                                  anchorEl={anchorRefs.current[s.reference_no]}
                                  onClose={() => {
                                    setOpenPopover(null);
                                    setPopoverData(null);
                                  }}
                                  canEdit={canEdit}
                                  canDelete={canDelete}
                                  canSchedule={canSchedule}
                                  canApprove={canApprove}
                                  canLab={canLab}
                                  canMedicine={canMedicine}
                                  canImplant={canImplant}
                                  onEdit={() => {
                                    const target = popoverData || s;
                                    openEdit(target);
                                    setOpenPopover(null);
                                    setPopoverData(null);
                                  }}
                                  onCancel={() => {
                                    const target = popoverData || s;
                                    handleCancel(target);
                                    setOpenPopover(null);
                                    setPopoverData(null);
                                  }}
                                  onPostpone={() => {
                                    const target = popoverData || s;
                                    openPostpone(target);
                                    setOpenPopover(null);
                                    setPopoverData(null);
                                  }}
                                  onReschedule={() => {
                                    const target = popoverData || s;
                                    openReschedule(target);
                                    setOpenPopover(null);
                                    setPopoverData(null);
                                  }}
                                  onCssdReq={() => {
                                    const target = popoverData || s;
                                    toggleCssdRequest(target);
                                    setOpenPopover(null);
                                    setPopoverData(null);
                                  }}
                                  onCssdReturn={() => {
                                    const target = popoverData || s;
                                    toggleCssdReturn(target);
                                    setOpenPopover(null);
                                    setPopoverData(null);
                                  }}
                                  onConfirm={() => {
                                    const target = popoverData || s;
                                    openConfirmModal(target);
                                    setOpenPopover(null);
                                    setPopoverData(null);
                                  }}
                                  onRevertConfirm={() => {
                                    const target = popoverData || s;
                                    handleRevertConfirm(target);
                                    setOpenPopover(null);
                                    setPopoverData(null);
                                  }}

                                  onLab={() => {
                                    const target = popoverData || s;
                                    raiseLabRequest(target);
                                    setOpenPopover(null);
                                    setPopoverData(null);
                                  }}
                                  onMedicine={() => {
                                    const target = popoverData || s;
                                    raiseMedicineRequest(target);
                                    setOpenPopover(null);
                                    setPopoverData(null);
                                  }}
                                  onImplant={() => {
                                    const target = popoverData || s;
                                    raiseImplantRequest(target);
                                    setOpenPopover(null);
                                    setPopoverData(null);
                                  }}
                                />
                              )}
                            </div>
                          </StickyActionTd>
                        </Tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </TableWrapper>
            </TableCard>
          </>
        )}

        {/* ── Pending Medicine Table Card ── */}
        {activeTab === "pendingMedicine" && (
          <TableCard>
            <TableTopRow>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: 16,
                    background: "#ede9fe",
                    color: "#7c3aed",
                    fontWeight: 700,
                    fontSize: "0.78rem",
                    border: "1px solid #c4b5fd",
                  }}
                >
                  Pending Requests: {filteredPendingMedicine.length}
                </span>
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: 16,
                    background: "#fee2e2",
                    color: "#b91c1c",
                    fontWeight: 700,
                    fontSize: "0.78rem",
                    border: "1px solid #fecaca",
                  }}
                >
                  Total Pending Items:{" "}
                  {filteredPendingMedicine.reduce(
                    (sum, r) =>
                      sum +
                      getPendingMedsForReq(r).reduce(
                        (s, m) => s + getEffectivePendingQty(m),
                        0,
                      ),
                    0,
                  )}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                {/* Filter by Category (Surgery / Cath Lab) */}
                <Select
                  value={selectedSurgeryTypeFilter}
                  onChange={(e) => setSelectedSurgeryTypeFilter(e.target.value)}
                  style={{ width: 170, fontSize: "0.78rem" }}
                  title="Filter by Category (Surgery / Cath Lab)"
                >
                  <option value="">-- All Categories --</option>
                  {BILL_TYPE_OPTIONS.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </Select>

                <TealBtn
                  onClick={() => fetchPendingMedicineRequests(fromDate, toDate)}
                  style={{ padding: "5px 12px", fontSize: "0.78rem" }}
                  title="Refresh pending medicine list"
                >
                  <RotateCcw size={13} /> Refresh
                </TealBtn>

                <button
                  type="button"
                  onClick={handlePrintAllPendingMedicine}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "5px 14px",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    borderRadius: 6,
                    border: "1px solid #6d28d9",
                    background: "#7c3aed",
                    color: "#ffffff",
                    cursor: "pointer",
                    boxShadow: "0 2px 4px rgba(109, 40, 217, 0.25)",
                  }}
                  title="Print all pending medicine requests"
                >
                  <Printer size={13} /> Print Pending Medicine List
                </button>

                <span style={{ fontSize: "0.82rem", color: colors.textMuted }}>
                  Search:
                </span>
                <TableSearchInput
                  value={pendingSearch}
                  onChange={(e) => setPendingSearch(e.target.value)}
                  placeholder="Search by Patient, UHID, IP, Req No, Doctor, Medicine"
                  style={{ width: 280 }}
                />
              </div>
            </TableTopRow>

            <TableWrapper style={{ marginTop: 12 }}>
              <Table>
                <thead>
                  <tr>
                    <Th style={{ width: 45, textAlign: "center" }}>Sl</Th>
                    <Th style={{ width: 140 }}>Req Date & Time</Th>
                    <Th style={{ width: 100 }}>Req No</Th>
                    <Th style={{ minWidth: 160 }}>Patient Details</Th>
                    <Th style={{ minWidth: 130 }}>Doctor</Th>
                    <Th style={{ minWidth: 80 }}>Ward</Th>
                    <Th style={{ minWidth: 280 }}>
                      Pending Medicines
                    </Th>
                    <Th style={{ width: 100, textAlign: "center" }}>Status</Th>
                    <StickyActionTh style={{ width: 120, textAlign: "center" }}>Action</StickyActionTh>
                  </tr>
                </thead>
                <tbody>
                  {pendingLoading ? (
                    <tr>
                      <Td
                        colSpan={9}
                        style={{ textAlign: "center", padding: 30 }}
                      >
                        Loading pending medicine requests...
                      </Td>
                    </tr>
                  ) : filteredPendingMedicine.length === 0 ? (
                    <tr>
                      <Td
                        colSpan={9}
                        style={{
                          textAlign: "center",
                          padding: 30,
                          color: colors.textMuted,
                        }}
                      >
                        No pending OT medicine requests found for the selected
                        period.
                      </Td>
                    </tr>
                  ) : (
                    filteredPendingMedicine.map((req, idx) => {
                      const meds = getPendingMedsForReq(req);
                      const listMeds = getPendingListDisplayMedsForReq(req);
                      const isDeletedReq =
                        String(req.dispatch_status || "").trim().toLowerCase() === "deleted" ||
                        (meds.length === 0 && listMeds.length > 0);
                      const isExpanded = expandedPendingReqs.has(
                        req.id || req.bill_id || idx,
                      );
                      const displayMeds = isExpanded ? listMeds : listMeds.slice(0, 2);

                      return (
                        <Tr key={req.id || req.bill_id || idx}>
                          <Td style={{ textAlign: "center" }}>{idx + 1}</Td>
                          <Td>
                            <div style={{ fontWeight: 600 }}>{req.reqDate}</div>
                            <div
                              style={{
                                fontSize: "0.75rem",
                                color: colors.textMuted,
                              }}
                            >
                              {req.reqTime}
                            </div>
                          </Td>
                          <Td>
                            <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-start" }}>
                              <span
                                style={{
                                  display: "inline-block",
                                  padding: "2px 8px",
                                  background: "#f3e8ff",
                                  color: "#7c3aed",
                                  border: "1px solid #d8b4fe",
                                  borderRadius: 4,
                                  fontWeight: 700,
                                  fontSize: "0.78rem",
                                }}
                              >
                                {req.requestNo || req.bill_id}
                              </span>
                              <span
                                style={{
                                  fontSize: "0.66rem",
                                  fontWeight: 700,
                                  padding: "1px 6px",
                                  borderRadius: 10,
                                  background: String(req.billingMode || "").toUpperCase().includes("CATH") ? "#fef3c7" : "#e0f2fe",
                                  color: String(req.billingMode || "").toUpperCase().includes("CATH") ? "#b45309" : "#0369a1",
                                  border: `1px solid ${String(req.billingMode || "").toUpperCase().includes("CATH") ? "#fcd34d" : "#bae6fd"}`,
                                }}
                              >
                                {String(req.billingMode || "").toUpperCase().includes("CATH") ? "Cath Lab" : "Surgery"}
                              </span>
                            </div>
                          </Td>
                          <Td>
                            <div
                              style={{ fontWeight: 700, color: colors.primary }}
                            >
                              {req.patientName || "—"}
                            </div>
                            <div
                              style={{
                                fontSize: "0.78rem",
                                color: colors.textMuted,
                              }}
                            >
                              UHID: <strong>{req.uhid || "—"}</strong>
                            </div>
                            <div
                              style={{
                                fontSize: "0.78rem",
                                color: colors.textMain,
                              }}
                            >
                              IP No: <strong>{req.ipNumber || "—"}</strong>
                            </div>
                          </Td>
                          <Td>{req.doctorName || "—"}</Td>
                          <Td>{req.wardName || "OT"}</Td>
                          <Td>
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 4,
                              }}
                            >
                              {displayMeds.map((m, mIdx) => {
                                const pQty = getEffectivePendingQty(m);
                                const isItemDeleted = isDeletedReq || (pQty <= 0 && isDeletedMedItem(m));
                                return (
                                  <div
                                    key={mIdx}
                                    style={{
                                      fontSize: "0.78rem",
                                      padding: "4px 8px",
                                      borderRadius: 4,
                                      background: isItemDeleted ? "#fef2f2" : "#f8fafc",
                                      border: `1px solid ${isItemDeleted ? "#fecaca" : "#e2e8f0"}`,
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "center",
                                      gap: 6,
                                    }}
                                  >
                                    <div>
                                      <span
                                        style={{
                                          fontWeight: 600,
                                          color: isItemDeleted ? "#991b1b" : "#1e293b",
                                        }}
                                      >
                                        {m.name || "Medicine"}
                                      </span>
                                      {m.dosage && (
                                        <span
                                          style={{
                                            color: "#64748b",
                                            marginLeft: 4,
                                          }}
                                        >
                                          ({m.dosage})
                                        </span>
                                      )}
                                    </div>
                                    <div
                                      style={{
                                        display: "flex",
                                        gap: 6,
                                        alignItems: "center",
                                      }}
                                    >
                                      {isItemDeleted ? (
                                        <span
                                          style={{
                                            color: "#dc2626",
                                            fontWeight: 700,
                                            background: "#fee2e2",
                                            padding: "1px 6px",
                                            borderRadius: 3,
                                          }}
                                        >
                                          Deleted
                                        </span>
                                      ) : (
                                        <>
                                          <span
                                            style={{
                                              color: "#dc2626",
                                              fontWeight: 700,
                                              background: "#fee2e2",
                                              padding: "1px 6px",
                                              borderRadius: 3,
                                            }}
                                          >
                                            Pend: {pQty}
                                          </span>
                                          {Number(m.deleted_qty || 0) > 0 && (
                                            <span
                                              style={{
                                                color: "#b91c1c",
                                                fontWeight: 700,
                                                background: "#fef2f2",
                                                border: "1px solid #fecaca",
                                                padding: "1px 5px",
                                                borderRadius: 3,
                                                fontSize: "0.7rem",
                                              }}
                                            >
                                              Del: {m.deleted_qty}
                                            </span>
                                          )}
                                        </>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                              {listMeds.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    togglePendingExpand(
                                      req.id || req.bill_id || idx,
                                    )
                                  }
                                  style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "#7c3aed",
                                    cursor: "pointer",
                                    fontSize: "0.75rem",
                                    fontWeight: 600,
                                    padding: 2,
                                    textAlign: "left",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 3,
                                  }}
                                >
                                  {isExpanded
                                    ? "▲ Show Less"
                                    : `▼ +${listMeds.length - 2} more items (${listMeds.length} total)`}
                                </button>
                              )}
                            </div>
                          </Td>
                          <Td style={{ textAlign: "center" }}>
                            <span
                              style={{
                                display: "inline-block",
                                padding: "2px 7px",
                                borderRadius: 4,
                                fontSize: "0.72rem",
                                fontWeight: 600,
                                background: isDeletedReq
                                  ? "#fee2e2"
                                  : ["Partially Dispatched", "Partially Billed"].includes(req.billingStatus)
                                    ? "#e0f2fe"
                                    : "#fef3c7",
                                color: isDeletedReq
                                  ? "#dc2626"
                                  : ["Partially Dispatched", "Partially Billed"].includes(req.billingStatus)
                                    ? "#0369a1"
                                    : "#b45309",
                                border: `1px solid ${
                                  isDeletedReq
                                    ? "#fecaca"
                                    : ["Partially Dispatched", "Partially Billed"].includes(req.billingStatus)
                                      ? "#bae6fd"
                                      : "#fde68a"
                                }`,
                              }}
                            >
                              {isDeletedReq ? "Deleted" : (req.billingStatus || "Pending")}
                            </span>
                          </Td>
                          <StickyActionTd style={{ textAlign: "center" }}>
                            <div
                              style={{
                                display: "flex",
                                gap: 6,
                                justifyContent: "center",
                              }}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  handlePrintSinglePendingSlip(req)
                                }
                                style={{
                                  padding: "4px 8px",
                                  borderRadius: 4,
                                  background: "#f8fafc",
                                  border: "1px solid #cbd5e1",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 4,
                                  fontSize: "0.75rem",
                                  color: colors.textMain,
                                }}
                                title="Print this pending request slip"
                              >
                                <Printer size={13} color="#7c3aed" /> Print
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  navigate("/OTMedicineBilling", {
                                    state: {
                                      patientData: {
                                        uhid: req.uhid,
                                        ipNumber: req.ipNumber,
                                        patient_name: req.patientName,
                                        age: req.age || "",
                                        gender: req.gender || "",
                                        admittingDoctor: req.doctorName || "",
                                        roomNo: req.wardName || "",
                                        customerType: req.customerType || "",
                                        customer_type: req.customerType || "",
                                        companyName: req.companyName || "",
                                        company_name: req.companyName || "",
                                        company_code: req.company_code || "",
                                        billingMode: req.billingMode || "",
                                        billTypeNo:
                                          req.billTypeNo ||
                                          (String(req.billingMode || "").toUpperCase().includes("CATH")
                                            ? "CAT01"
                                            : "SUR01"),
                                        surgeryCategory:
                                          req.surgeryCategory ||
                                          (String(req.billingMode || "").toUpperCase().includes("CATH")
                                            ? "Cath Lab"
                                            : "Surgery"),
                                      },
                                    },
                                  })
                                }
                                style={{
                                  padding: "4px 8px",
                                  borderRadius: 4,
                                  background: "#f0fdfa",
                                  border: "1px solid #99f6e4",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 4,
                                  fontSize: "0.75rem",
                                  color: colors.primary,
                                }}
                                title="Go to OT Medicine Billing for this patient"
                              >
                                💊 Bill
                              </button>
                            </div>
                          </StickyActionTd>
                        </Tr>
                      );
                    })
                  )}
                </tbody>
              </Table>
            </TableWrapper>
          </TableCard>
        )}

        {/* ── Implant Pending Table Card ── */}
        {activeTab === "pendingImplant" && (
          <TableCard>
            <TableTopRow>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: 16,
                    background: "#fffbeb",
                    color: "#b45309",
                    fontWeight: 700,
                    fontSize: "0.78rem",
                    border: "1px solid #fde68a",
                  }}
                >
                  Pending Implant Requests: {filteredPendingImplant.length}
                </span>
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: 16,
                    background: "#fee2e2",
                    color: "#b91c1c",
                    fontWeight: 700,
                    fontSize: "0.78rem",
                    border: "1px solid #fecaca",
                  }}
                >
                  Total Pending Qty:{" "}
                  {filteredPendingImplant.reduce(
                    (sum, r) =>
                      sum +
                      (r.items || []).reduce(
                        (s, it) => s + (Number(it.quantity) || 0),
                        0,
                      ),
                    0,
                  )}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                {/* Filter by Category (Surgery / Cath Lab) */}
                <Select
                  value={selectedSurgeryTypeFilter}
                  onChange={(e) => setSelectedSurgeryTypeFilter(e.target.value)}
                  style={{ width: 170, fontSize: "0.78rem" }}
                  title="Filter by Category (Surgery / Cath Lab)"
                >
                  <option value="">-- All Categories --</option>
                  {BILL_TYPE_OPTIONS.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </Select>

                <TealBtn
                  onClick={() => fetchPendingImplantRequests(fromDate, toDate)}
                  style={{ padding: "5px 12px", fontSize: "0.78rem" }}
                  title="Refresh implant pending list"
                >
                  <RotateCcw size={13} /> Refresh
                </TealBtn>

                <button
                  type="button"
                  onClick={handlePrintAllPendingImplant}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "5px 14px",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    borderRadius: 6,
                    border: "1px solid #92400e",
                    background: "#b45309",
                    color: "#ffffff",
                    cursor: "pointer",
                    boxShadow: "0 2px 4px rgba(180, 83, 9, 0.25)",
                  }}
                  title="Print all pending implant requests"
                >
                  <Printer size={13} /> Print Implant Pending List
                </button>

                <span style={{ fontSize: "0.82rem", color: colors.textMuted }}>
                  Search:
                </span>
                <TableSearchInput
                  value={pendingImplantSearch}
                  onChange={(e) => setPendingImplantSearch(e.target.value)}
                  placeholder="Search by Patient, UHID, IP, Req ID, Ref, Surgeon, Item"
                  style={{ width: 280 }}
                />
              </div>
            </TableTopRow>

            <TableWrapper style={{ marginTop: 12 }}>
              <Table>
                <thead>
                  <tr>
                    <Th style={{ width: 45, textAlign: "center" }}>Sl</Th>
                    <Th style={{ width: 140 }}>Req Date & Time</Th>
                    <Th style={{ width: 140 }}>Req ID / Ref</Th>
                    <Th style={{ minWidth: 160 }}>Patient Details</Th>
                    <Th style={{ minWidth: 130 }}>Surgeon</Th>
                    <Th style={{ minWidth: 90 }}>OT</Th>
                    <Th style={{ minWidth: 280 }}>Pending Implants</Th>
                    <Th style={{ width: 100, textAlign: "center" }}>Status</Th>
                    <StickyActionTh style={{ width: 140, textAlign: "center" }}>
                      Action
                    </StickyActionTh>
                  </tr>
                </thead>
                <tbody>
                  {pendingImplantLoading ? (
                    <tr>
                      <Td colSpan={9} style={{ textAlign: "center", padding: 30 }}>
                        Loading pending implant requests...
                      </Td>
                    </tr>
                  ) : filteredPendingImplant.length === 0 ? (
                    <tr>
                      <Td
                        colSpan={9}
                        style={{
                          textAlign: "center",
                          padding: 30,
                          color: colors.textMuted,
                        }}
                      >
                        No pending implant requests found for the selected period.
                      </Td>
                    </tr>
                  ) : (
                    filteredPendingImplant.map((req, idx) => {
                      const items = req.items || [];
                      const isExpanded = expandedImplantReqs.has(
                        req.request_id || idx,
                      );
                      const displayItems = isExpanded ? items : items.slice(0, 2);
                      const isCath =
                        req.billTypeNo === "CAT01" ||
                        String(req.surgeryCategory || "").toLowerCase().includes("cath");

                      return (
                        <Tr key={req.request_id || idx}>
                          <Td style={{ textAlign: "center" }}>{idx + 1}</Td>
                          <Td>
                            <div style={{ fontWeight: 600 }}>{req.reqDate || "—"}</div>
                            <div style={{ fontSize: "0.75rem", color: colors.textMuted }}>
                              {req.reqTime || ""}
                            </div>
                          </Td>
                          <Td>
                            <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-start" }}>
                              <span
                                style={{
                                  display: "inline-block",
                                  padding: "2px 8px",
                                  background: "#fffbeb",
                                  color: "#92400e",
                                  border: "1px solid #fde68a",
                                  borderRadius: 4,
                                  fontWeight: 700,
                                  fontSize: "0.78rem",
                                }}
                              >
                                #IMP-{req.request_id}
                              </span>
                              {req.surgeryRef && (
                                <span style={{ fontSize: "0.72rem", color: "#475569", fontWeight: 600 }}>
                                  {req.surgeryRef}
                                </span>
                              )}
                              <span
                                style={{
                                  fontSize: "0.66rem",
                                  fontWeight: 700,
                                  padding: "1px 6px",
                                  borderRadius: 10,
                                  background: isCath ? "#fef3c7" : "#e0f2fe",
                                  color: isCath ? "#b45309" : "#0369a1",
                                  border: `1px solid ${isCath ? "#fcd34d" : "#bae6fd"}`,
                                }}
                              >
                                {isCath ? "Cath Lab" : "Surgery"}
                              </span>
                            </div>
                          </Td>
                          <Td>
                            <div style={{ fontWeight: 700, color: colors.primary }}>
                              {req.patientName || "—"}
                            </div>
                            <div style={{ fontSize: "0.78rem", color: colors.textMuted }}>
                              UHID: <strong>{req.uhid || "—"}</strong>
                            </div>
                            <div style={{ fontSize: "0.78rem", color: colors.textMain }}>
                              IP No: <strong>{req.ipNumber || "—"}</strong>
                            </div>
                          </Td>
                          <Td>{req.surgeonName || "—"}</Td>
                          <Td>{req.otName || "OT"}</Td>
                          <Td>
                            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                              {displayItems.map((it, iIdx) => (
                                <div
                                  key={iIdx}
                                  style={{
                                    fontSize: "0.78rem",
                                    padding: "4px 8px",
                                    borderRadius: 4,
                                    background: "#f8fafc",
                                    border: "1px solid #e2e8f0",
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    gap: 6,
                                  }}
                                >
                                  <div>
                                    <span style={{ fontWeight: 600, color: "#1e293b" }}>
                                      {it.itemName || "Implant"}
                                    </span>
                                    {it.hsn && (
                                      <span style={{ color: "#64748b", marginLeft: 5, fontSize: "0.72rem" }}>
                                        (HSN: {it.hsn})
                                      </span>
                                    )}
                                  </div>
                                  <span
                                    style={{
                                      color: "#b45309",
                                      fontWeight: 700,
                                      background: "#fef3c7",
                                      padding: "1px 6px",
                                      borderRadius: 3,
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    Qty: {it.quantity || 1}
                                  </span>
                                </div>
                              ))}
                              {items.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() => toggleImplantExpand(req.request_id || idx)}
                                  style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "#b45309",
                                    cursor: "pointer",
                                    fontSize: "0.75rem",
                                    fontWeight: 600,
                                    padding: 2,
                                    textAlign: "left",
                                  }}
                                >
                                  {isExpanded
                                    ? "▲ Show Less"
                                    : `▼ +${items.length - 2} more items (${items.length} total)`}
                                </button>
                              )}
                            </div>
                          </Td>
                          <Td style={{ textAlign: "center" }}>
                            <span
                              style={{
                                display: "inline-block",
                                padding: "2px 7px",
                                borderRadius: 4,
                                fontSize: "0.72rem",
                                fontWeight: 600,
                                background:
                                  req.status === "Invoice Generated"
                                    ? "#e0f2fe"
                                    : "#fef3c7",
                                color:
                                  req.status === "Invoice Generated"
                                    ? "#0369a1"
                                    : "#b45309",
                                border: `1px solid ${
                                  req.status === "Invoice Generated"
                                    ? "#bae6fd"
                                    : "#fde68a"
                                }`,
                              }}
                            >
                              {req.status || "Pending"}
                            </span>
                          </Td>
                          <StickyActionTd style={{ textAlign: "center" }}>
                            <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
                              <button
                                type="button"
                                onClick={() => handlePrintSinglePendingImplantSlip(req)}
                                style={{
                                  padding: "4px 8px",
                                  borderRadius: 4,
                                  background: "#f8fafc",
                                  border: "1px solid #cbd5e1",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 4,
                                  fontSize: "0.75rem",
                                  color: colors.textMain,
                                }}
                                title="Print this pending implant slip"
                              >
                                <Printer size={13} color="#b45309" /> Print
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  navigate("/OTImplantRequest", {
                                    state: {
                                      patientData: {
                                        uhid: req.uhid,
                                        ipNumber: req.ipNumber,
                                        patient_name: req.patientName,
                                        firstName: req.patientName,
                                        age: req.age || "",
                                        gender: req.gender || "",
                                        surgeonName: req.surgeonName || "",
                                        surgeonId: req.surgeonId || "",
                                        ot_name: req.otName || "",
                                        roomNo: req.otName || "",
                                        customerType: req.customerType || "",
                                        customer_type: req.customerType || "",
                                        companyName: req.companyName || "",
                                        company_name: req.companyName || "",
                                        company_code: req.company_code || "",
                                        surgeryRef: req.surgeryRef || "",
                                        billTypeNo: req.billTypeNo || "SUR01",
                                        surgeryCategory: req.surgeryCategory || "Surgery",
                                      },
                                    },
                                  })
                                }
                                style={{
                                  padding: "4px 8px",
                                  borderRadius: 4,
                                  background: "#fffbeb",
                                  border: "1px solid #fde68a",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 4,
                                  fontSize: "0.75rem",
                                  color: "#b45309",
                                  fontWeight: 600,
                                }}
                                title="Go to OT Implant Request for this patient"
                              >
                                🔩 View
                              </button>
                            </div>
                          </StickyActionTd>
                        </Tr>
                      );
                    })
                  )}
                </tbody>
              </Table>
            </TableWrapper>
          </TableCard>
        )}
      </PageWrapper>

      {/* ── Postpone / Reschedule Date Modal ───────────────────────────────────────────── */}
      {postponeTarget && (
        <ModalBackdrop onClick={() => setPostponeTarget(null)}>
          <PostponeBox onClick={(e) => e.stopPropagation()}>
            <PostponeTitle>
              {rescheduleMode === "reschedule" ? (
                <>
                  <RotateCcw size={18} color="#0284c7" />
                  Reschedule Surgery
                </>
              ) : (
                <>
                  <CalendarClock size={18} color="#7c3aed" />
                  Postpone Surgery
                </>
              )}
            </PostponeTitle>
            <div style={{ marginBottom: 6 }}>
              {/* Info strip */}
              <div
                style={{
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: 6,
                  padding: "6px 10px",
                  marginBottom: 12,
                  fontSize: "0.78rem",
                  color: "#475569",
                }}
              >
                <span style={{ fontWeight: 600 }}>
                  {postponeTarget.reference_no}
                </span>
                {" · "}
                {postponeTarget.patient_name || postponeTarget.ip_number}
              </div>

              {/* Date */}
              <div style={{ marginBottom: 10 }}>
                <Label
                  style={{
                    fontSize: "0.82rem",
                    display: "block",
                    marginBottom: 3,
                  }}
                >
                  {rescheduleMode === "reschedule" ? "Rescheduled Date" : "Postponed Date"}{" "}
                  <span style={{ color: "#dc2626" }}>*</span>
                </Label>
                <DateInput
                  type="date"
                  value={postponeDate}
                  onChange={(e) => setPostponeDate(e.target.value)}
                  style={{ width: "100%" }}
                />
              </div>

              {/* Start Time + End Time side by side */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                }}
              >
                <div>
                  <Label
                    style={{
                      fontSize: "0.82rem",
                      display: "block",
                      marginBottom: 3,
                    }}
                  >
                    Start Time <span style={{ color: "#dc2626" }}>*</span>
                  </Label>
                  <Select
                    value={postponeStartTime}
                    onChange={(e) => setPostponeStartTime(e.target.value)}
                    style={{ width: "100%", fontSize: "0.82rem" }}
                  >
                    <option value="">-- Select Start Time --</option>
                    {timeOptions.map((opt) => {
                      const disabled = isPostponeTimeDisabled(opt.value);
                      return (
                        <option
                          key={opt.value}
                          value={opt.value}
                          disabled={disabled}
                        >
                          {opt.label} {disabled ? "(Booked)" : ""}
                        </option>
                      );
                    })}
                  </Select>
                </div>
                <div>
                  <Label
                    style={{
                      fontSize: "0.82rem",
                      display: "block",
                      marginBottom: 3,
                    }}
                  >
                    End Time <span style={{ color: "#dc2626" }}>*</span>
                  </Label>
                  <Select
                    value={postponeEndTime}
                    onChange={(e) => setPostponeEndTime(e.target.value)}
                    style={{ width: "100%", fontSize: "0.82rem" }}
                  >
                    <option value="">-- Select End Time --</option>
                    {timeOptions.map((opt) => {
                      const disabled =
                        (postponeStartTime && opt.value <= postponeStartTime) ||
                        isPostponeEndTimeDisabled(opt.value);
                      return (
                        <option
                          key={opt.value}
                          value={opt.value}
                          disabled={disabled}
                        >
                          {opt.label} {disabled ? "(Booked)" : ""}
                        </option>
                      );
                    })}
                  </Select>
                </div>

              </div>

              {/* Remarks / Reason */}
              <div style={{ marginTop: 10 }}>
                <Label
                  style={{
                    fontSize: "0.82rem",
                    display: "block",
                    marginBottom: 3,
                  }}
                >
                  {rescheduleMode === "reschedule"
                    ? "Reschedule Remarks / Reason"
                    : "Postpone Remarks / Reason"}
                </Label>
                <Input
                  type="text"
                  value={postponeRemarks}
                  onChange={(e) => setPostponeRemarks(e.target.value)}
                  placeholder={
                    rescheduleMode === "reschedule"
                      ? "Enter remarks / reason for rescheduling"
                      : "Enter remarks / reason for postponing"
                  }
                  style={{ width: "100%", fontSize: "0.82rem" }}
                />
              </div>
            </div>
            <PostponeBtns>
              <DarkBtn
                onClick={() => setPostponeTarget(null)}
                style={{ padding: "6px 14px", fontSize: "0.82rem" }}
              >
                <X size={13} /> Cancel
              </DarkBtn>
              <GreenBtn
                onClick={submitPostpone}
                disabled={isSubmittingPostpone}
                style={{
                  padding: "6px 14px",
                  fontSize: "0.82rem",
                  background: rescheduleMode === "reschedule" ? "#0284c7" : "#16a34a",
                  opacity: isSubmittingPostpone ? 0.6 : 1,
                  cursor: isSubmittingPostpone ? "not-allowed" : "pointer",
                }}
              >
                <CheckCircle size={13} />{" "}
                {isSubmittingPostpone
                  ? rescheduleMode === "reschedule" ? "Rescheduling..." : "Postponing..."
                  : rescheduleMode === "reschedule" ? "Confirm Reschedule" : "Confirm Postpone"}
              </GreenBtn>
            </PostponeBtns>
          </PostponeBox>
        </ModalBackdrop>
      )}
      {/* ── Assign Staff & Confirm Schedule Modal ───────────────────────── */}
      {confirmTarget && (
        <ModalBackdrop onClick={() => setConfirmTarget(null)}>
          <PostponeBox
            onClick={(e) => e.stopPropagation()}
            style={{ width: 440, maxWidth: "95vw" }}
          >
            <PostponeTitle>
              <CheckCircle size={18} color="#ea580c" />
              {confirmTarget.status === "Rescheduled"
                ? "Assign Staff & Confirm Reschedule"
                : confirmTarget.status === "Postponed"
                  ? "Assign Staff & Confirm Postpone"
                  : "Assign Staff & Confirm Schedule"}
            </PostponeTitle>

            <div
              style={{
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: 6,
                padding: "8px 12px",
                marginBottom: 14,
                fontSize: "0.8rem",
                color: "#475569",
              }}
            >
              <div
                style={{ fontWeight: 700, color: "#1e293b", marginBottom: 2 }}
              >
                {confirmTarget.reference_no} — {confirmTarget.surgery_name}
              </div>
              <div>
                Patient:{" "}
                {confirmTarget.patient_name || confirmTarget.ip_number || confirmTarget.uhid}
              </div>
            </div>

            {!isFloorNurseOnlyConfirm(confirmTarget) && (
              <>
                {/* Scrub Nurse */}
                <div style={{ marginBottom: 12 }}>
                  <Label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                    Scrub Nurse
                  </Label>
                  <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                    <Select
                      value={scrubInput}
                      onChange={(e) => setScrubInput(e.target.value)}
                      style={{ flex: 1, fontSize: "0.82rem" }}
                    >
                      <option value="">-- Select Scrub Nurse --</option>
                      {otStaffOptions.map((st) => {
                        const disabled = isStaffDisabledInModal(st.id);
                        return (
                          <option key={st.id} value={st.id} disabled={disabled}>
                            {staffLabel(st.name, st.id)} {disabled ? "(Already Assigned)" : ""}
                          </option>
                        );
                      })}
                    </Select>

                    <GreenBtn
                      onClick={() => {
                        if (!scrubInput) return;
                        if (scrubNurses.find((n) => n.id === scrubInput)) {
                          toast.error("Already added");
                          return;
                        }
                        const found = otStaffOptions.find(
                          (o) => o.id === scrubInput,
                        );
                        setScrubNurses((prev) => [
                          ...prev,
                          { id: scrubInput, name: found ? found.name : scrubInput },
                        ]);
                        setScrubInput("");
                      }}
                      style={{ padding: "4px 10px", fontSize: "0.78rem" }}
                    >
                      <Plus size={13} /> Add
                    </GreenBtn>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 5,
                      marginTop: 6,
                    }}
                  >
                    {scrubNurses.map((n) => (
                      <TagChip key={n.id}>
                        {staffLabel(n.name, n.id)}
                        <button onClick={() => setScrubNurses((prev) => prev.filter((item) => item.id !== n.id))}>×</button>
                      </TagChip>
                    ))}
                  </div>
                </div>

                {/* Anesthesia Technician */}
                <div style={{ marginBottom: 12 }}>
                  <Label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                    Anesthesia / Cath Lab Technician
                  </Label>
                  <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                    <Select
                      value={anesTechInput}
                      onChange={(e) => setAnesTechInput(e.target.value)}
                      style={{ flex: 1, fontSize: "0.82rem" }}
                    >
                      <option value="">-- Select Anesthesia Tech --</option>
                      {otStaffOptions.map((st) => {
                        const disabled = isStaffDisabledInModal(st.id);
                        return (
                          <option key={st.id} value={st.id} disabled={disabled}>
                            {staffLabel(st.name, st.id)} {disabled ? "(Already Assigned)" : ""}
                          </option>
                        );
                      })}
                    </Select>

                    <GreenBtn
                      onClick={() => {
                        if (!anesTechInput) return;
                        if (anesthesiaTechs.find((n) => n.id === anesTechInput)) {
                          toast.error("Already added");
                          return;
                        }
                        const found = otStaffOptions.find(
                          (o) => o.id === anesTechInput,
                        );
                        setAnesthesiaTechs((prev) => [
                          ...prev,
                          {
                            id: anesTechInput,
                            name: found ? found.name : anesTechInput,
                          },
                        ]);
                        setAnesTechInput("");
                      }}
                      style={{ padding: "4px 10px", fontSize: "0.78rem" }}
                    >
                      <Plus size={13} /> Add
                    </GreenBtn>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 5,
                      marginTop: 6,
                    }}
                  >
                    {anesthesiaTechs.map((n) => (
                      <TagChip key={n.id}>
                        {staffLabel(n.name, n.id)}
                        <button onClick={() => setAnesthesiaTechs((prev) => prev.filter((item) => item.id !== n.id))}>×</button>
                      </TagChip>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Floor Nurse */}
            <div style={{ marginBottom: 14 }}>
              <Label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                Floor Nurse
              </Label>
              <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                <Select
                  value={floorNurseInput}
                  onChange={(e) => setFloorNurseInput(e.target.value)}
                  style={{ flex: 1, fontSize: "0.82rem" }}
                >
                  <option value="">-- Select Floor Nurse --</option>
                  {otStaffOptions.map((st) => {
                    const disabled = isStaffDisabledInModal(st.id);
                    return (
                      <option key={st.id} value={st.id} disabled={disabled}>
                        {staffLabel(st.name, st.id)} {disabled ? "(Already Assigned)" : ""}
                      </option>
                    );
                  })}
                </Select>

                <GreenBtn
                  onClick={() => {
                    if (!floorNurseInput) return;
                    if (floorNurses.find((n) => n.id === floorNurseInput)) {
                      toast.error("Already added");
                      return;
                    }
                    const found = otStaffOptions.find(
                      (o) => o.id === floorNurseInput,
                    );
                    setFloorNurses((prev) => [
                      ...prev,
                      {
                        id: floorNurseInput,
                        name: found ? found.name : floorNurseInput,
                      },
                    ]);
                    setFloorNurseInput("");
                  }}
                  style={{ padding: "4px 10px", fontSize: "0.78rem" }}
                >
                  <Plus size={13} /> Add
                </GreenBtn>
              </div>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 5,
                  marginTop: 6,
                }}
              >
                {floorNurses.map((n) => (
                  <TagChip key={n.id}>
                    {staffLabel(n.name, n.id)}
                    <button onClick={() => setFloorNurses((prev) => prev.filter((item) => item.id !== n.id))}>×</button>
                  </TagChip>
                ))}
              </div>
            </div>

            <PostponeBtns style={{ marginTop: 16 }}>
              <DarkBtn
                onClick={() => setConfirmTarget(null)}
                style={{ padding: "6px 14px", fontSize: "0.82rem" }}
              >
                <X size={13} /> Cancel
              </DarkBtn>
              <OrangeBtn
                onClick={submitConfirmSchedule}
                disabled={isConfirming}
                style={{
                  padding: "6px 14px",
                  fontSize: "0.82rem",
                  opacity: isConfirming ? 0.6 : 1,
                  cursor: isConfirming ? "not-allowed" : "pointer",
                }}
              >
                <CheckCircle size={13} />{" "}
                {isConfirming
                  ? "Confirming..."
                  : confirmTarget.status === "Rescheduled"
                    ? "Confirm Reschedule"
                    : confirmTarget.status === "Postponed"
                      ? "Confirm Postpone"
                      : "Confirm Schedule"}
              </OrangeBtn>

            </PostponeBtns>
          </PostponeBox>
        </ModalBackdrop>
      )}

      {/* ── Diagnosis Master CRUD Modal ── */}
      {showDiagnosisModal && (
        <ModalBackdrop onClick={closeDiagnosisModal}>
          <PostponeBox
            onClick={(e) => e.stopPropagation()}
            style={{ width: 580, maxWidth: "95vw", padding: "20px 22px" }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 14,
              }}
            >
              <PostponeTitle style={{ marginBottom: 0 }}>
                <Plus size={18} color={colors.primary} />
                Manage Diagnosis
              </PostponeTitle>
              <button
                type="button"
                onClick={closeDiagnosisModal}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "#64748b",
                  padding: 4,
                  display: "flex",
                  alignItems: "center",
                }}
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Add / Update Form */}
            <form
              onSubmit={handleSaveDiagnosis}
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                marginBottom: 14,
                flexWrap: "wrap",
              }}
            >
              <Input
                type="text"
                value={diagnosisFormName}
                onChange={(e) => setDiagnosisFormName(e.target.value)}
                placeholder={
                  editingDiagnosis
                    ? "Edit diagnosis name..."
                    : "Enter new diagnosis name..."
                }
                autoFocus
                style={{ flex: 1, minWidth: 220 }}
              />
              <GreenBtn
                type="submit"
                disabled={diagnosisSubmitting}
                style={{
                  opacity: diagnosisSubmitting ? 0.6 : 1,
                  cursor: diagnosisSubmitting ? "not-allowed" : "pointer",
                }}
              >
                <Save size={14} />
                {diagnosisSubmitting
                  ? "Saving..."
                  : editingDiagnosis
                    ? "Update"
                    : "Add"}
              </GreenBtn>
              {editingDiagnosis && (
                <DarkBtn
                  type="button"
                  onClick={() => {
                    setEditingDiagnosis(null);
                    setDiagnosisFormName("");
                  }}
                >
                  <X size={14} /> Cancel Edit
                </DarkBtn>
              )}
            </form>

            {/* Search Filter */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 10,
              }}
            >
              <Input
                type="text"
                value={diagnosisSearch}
                onChange={(e) => setDiagnosisSearch(e.target.value)}
                placeholder="Search diagnosis..."
                style={{ flex: 1 }}
              />
              <span style={{ fontSize: "0.78rem", color: "#64748b", whiteSpace: "nowrap" }}>
                Total: {filteredModalDiagnoses.length}
              </span>
            </div>

            {/* Existing Diagnosis List */}
            <div
              style={{
                maxHeight: 300,
                overflowY: "auto",
                border: `1px solid ${colors.border}`,
                borderRadius: 6,
              }}
            >
              <Table style={{ margin: 0 }}>
                <thead>
                  <tr>
                    <Th style={{ width: 55, textAlign: "center" }}>ID</Th>
                    <Th>Diagnosis Name</Th>
                    <Th style={{ width: 145, textAlign: "center" }}>Action</Th>
                  </tr>
                </thead>
                <tbody>
                  {filteredModalDiagnoses.length === 0 ? (
                    <tr>
                      <Td
                        colSpan={3}
                        style={{ textAlign: "center", padding: 18, color: "#94a3b8" }}
                      >
                        No diagnosis records found
                      </Td>
                    </tr>
                  ) : (
                    filteredModalDiagnoses.map((d) => (
                      <Tr key={d.diagnostics_id ?? d.diagnostics_name}>
                        <Td style={{ textAlign: "center", color: "#64748b" }}>
                          {d.diagnostics_id}
                        </Td>
                        <Td
                          style={{
                            fontWeight:
                              formData.diagnosis === d.diagnostics_name ? 700 : 500,
                            color:
                              formData.diagnosis === d.diagnostics_name
                                ? colors.primary
                                : "#1e293b",
                            cursor: "pointer",
                          }}
                          title="Click to select this diagnosis"
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              diagnosis: d.diagnostics_name,
                            }));
                            closeDiagnosisModal();
                          }}
                        >
                          {d.diagnostics_name}
                        </Td>
                        <Td style={{ textAlign: "center" }}>
                          <div
                            style={{
                              display: "inline-flex",
                              gap: 6,
                              alignItems: "center",
                            }}
                          >
                            <EditBtn
                              type="button"
                              onClick={() => {
                                setEditingDiagnosis(d);
                                setDiagnosisFormName(d.diagnostics_name || "");
                              }}
                              title="Edit diagnosis"
                            >
                              <Pencil size={12} /> Edit
                            </EditBtn>
                            <DangerBtn
                              type="button"
                              onClick={() => handleDeleteDiagnosis(d)}
                              title="Delete diagnosis"
                            >
                              <Trash2 size={12} /> Delete
                            </DangerBtn>
                          </div>
                        </Td>
                      </Tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          </PostponeBox>
        </ModalBackdrop>
      )}

      {/* ── Patient Search Suggestions Modal ── */}
      <PatientSearchModal
        isOpen={showPatientModal}
        onClose={() => setShowPatientModal(false)}
        onSelect={handlePatientSelect}
        initialQuery={patientSearchQuery}
        mode={patientSearchMode}
      />

      <div id="popover-root" />
    </Container>
  );
};

export default SurgerySchedule;