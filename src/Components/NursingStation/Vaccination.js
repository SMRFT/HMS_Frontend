import React, { useState, useEffect, useRef, useMemo } from "react";
import styled, { keyframes } from "styled-components";
import apiRequest from "../../Auth/apiRequest";
import PatientSearchModal from "../Common/PatientSearchModal";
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
  ButtonContainer,
  colors,
} from "../GlobalStyles";
import { toast } from "react-toastify";

const getLocalDateStr = (d = new Date()) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const shiftLocalDate = (baseDate, { days = 0, months = 0 } = {}) => {
  const d = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth() + months,
    baseDate.getDate() + days
  );
  return getLocalDateStr(d);
};

const formatDisplayDateTime = (dtStr, includeYear = false) => {
  if (!dtStr) return "N/A";
  const normalized = String(dtStr).replace(" ", "T");
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return dtStr;
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    ...(includeYear ? { year: "numeric" } : {}),
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

// ─── Animations ─────────────────────────────────────────────────────────────
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.02); }
  100% { transform: scale(1); }
`;

// ─── Styled Components ────────────────────────────────────────────────────────
const Container = styled(PageWrapper)`
  background: #f8fafc;
  padding: 16px 20px;
  animation: ${fadeIn} 0.35s ease-in-out;
  @media (max-width: 768px) {
    padding: 8px 10px;
  }
`;

const ContentCard = styled.div`
  background: #ffffff;
  border-radius: 12px;
  padding: 18px 22px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
  margin-bottom: 18px;
  border: 1px solid #e2e8f0;
  transition: all 0.2s ease;
  @media (max-width: 768px) {
    padding: 12px 14px;
    margin-bottom: 12px;
    border-radius: 8px;
  }
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid ${colors.primary};
  padding-bottom: 12px;
  margin-bottom: 16px;
  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
`;

const TitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;

  h1 {
    font-size: 1.25rem;
    font-weight: 700;
    color: ${colors.primary};
    margin: 0;
    letter-spacing: -0.3px;
    @media (max-width: 480px) {
      font-size: 1.1rem;
    }
  }

  span.badge {
    background: linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%);
    color: #ffffff;
    font-size: 0.72rem;
    font-weight: 600;
    padding: 4px 12px;
    border-radius: 20px;
    box-shadow: 0 2px 6px rgba(13, 148, 136, 0.25);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
`;

const SearchGrid = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 12px;
  max-width: 540px;
  width: 100%;
  @media (max-width: 600px) {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
    max-width: 100%;

    button {
      width: 100%;
      height: 38px !important;
    }
  }
`;

const PatientInfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 14px;
  background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 16px;
  margin-top: 10px;

  @media (max-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    padding: 12px;
  }
  @media (max-width: 400px) {
    grid-template-columns: 1fr;
  }
`;

const InfoBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  span.label {
    font-size: 0.72rem;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.6px;
  }

  span.value {
    font-size: 0.92rem;
    font-weight: 700;
    color: #0f172a;

    &.highlight {
      color: ${colors.primary};
    }
    &.badge-time {
      background: #e0f2fe;
      color: #0369a1;
      padding: 3px 10px;
      border-radius: 6px;
      display: inline-block;
      width: fit-content;
      font-size: 0.85rem;
      border: 1px solid #bae6fd;
    }
  }
`;

const StatusBanner = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 0.88rem;
  font-weight: 600;

  background: ${(props) => (props.$hasHistory ? "#ecfdf5" : "#eff6ff")};
  color: ${(props) => (props.$hasHistory ? "#047857" : "#1d4ed8")};
  border: 1px solid ${(props) => (props.$hasHistory ? "#a7f3d0" : "#bfdbfe")};

  @media (max-width: 600px) {
    font-size: 0.8rem;
    padding: 10px;
    flex-direction: column;
    align-items: flex-start;
  }
`;

const SelectionCard = styled.div`
  background: #ffffff;
  border: 1.5px solid #cbd5e1;
  border-radius: 10px;
  padding: 16px 18px;
  margin-bottom: 18px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);

  @media (max-width: 768px) {
    padding: 12px;
  }
`;

const ResponsiveSelectionGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 14px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;

    .sel-field-group {
      width: 100% !important;
      min-width: 0 !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
      flex: 1 1 100% !important;
    }

    .sel-btn-group {
      width: 100% !important;
      margin-top: 4px;

      button {
        width: 100% !important;
        height: 38px !important;
      }
    }
  }
`;

const FilterControlBar = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;

  .date-box {
    display: flex;
    align-items: center;
    gap: 6px;

    span {
      font-size: 0.82rem;
      font-weight: 600;
      color: #64748b;
      white-space: nowrap;
    }

    input {
      width: 140px;
      font-size: 0.82rem;
      padding: 4px 8px;
    }
  }

  @media (max-width: 850px) {
    width: 100%;
    gap: 8px;
    margin-top: 6px;

    .date-box {
      flex: 1 1 140px;
      min-width: 0;
      input {
        width: 100% !important;
        min-width: 0 !important;
      }
    }

    .filter-btn {
      flex: 1 1 105px;
      height: 34px !important;
      padding: 0 10px !important;
      font-size: 0.76rem !important;
    }
  }
`;

const ResponsiveTableWrapper = styled(TableWrapper)`
  width: 100%;
  overflow-x: auto;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);

  table {
    min-width: 820px;
    border-collapse: separate;
    border-spacing: 0;
  }

  thead th {
    position: sticky;
    top: 0;
    z-index: 6;
    background: #f1f5f9;
    color: #1e293b;
    font-size: 0.76rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.45px;
    padding: 11px 12px;
    border-bottom: 1.5px solid #cbd5e1;
    white-space: nowrap;
  }

  tbody td {
    padding: 10px 12px;
    vertical-align: middle;
    border-bottom: 1px solid #f1f5f9;
    background: #ffffff;
  }

  tbody tr {
    transition: background-color 0.15s ease;
    &:hover td {
      background: #f0fdfa;
    }
    &:last-child td {
      border-bottom: none;
    }
  }

  th.sticky-patient,
  td.sticky-patient {
    position: sticky;
    left: 0;
    z-index: 4;
    background: #ffffff;
    box-shadow: 4px 0 8px -4px rgba(15, 23, 42, 0.14);
    border-right: 1px solid #e2e8f0;
  }

  thead th.sticky-patient {
    background: #f1f5f9;
    z-index: 9;
  }

  th.sticky-action,
  td.sticky-action {
    position: sticky;
    right: 0;
    z-index: 4;
    background: #ffffff;
    box-shadow: -4px 0 8px -4px rgba(15, 23, 42, 0.14);
    border-left: 1px solid #e2e8f0;
  }

  thead th.sticky-action {
    background: #f1f5f9;
    z-index: 9;
  }

  tbody tr:hover td.sticky-patient,
  tbody tr:hover td.sticky-action {
    background: #f0fdfa;
  }

  .action-btn-group {
    display: flex;
    gap: 6px;
    justify-content: center;
    flex-wrap: nowrap;
  }

  @media (max-width: 768px) {
    max-height: 62vh !important;

    thead th {
      padding: 8px 8px;
      font-size: 0.7rem;
    }

    tbody td {
      padding: 8px 8px;
      font-size: 0.76rem;
    }

    th.sticky-patient,
    td.sticky-patient {
      min-width: 118px !important;
      max-width: 135px !important;
      white-space: normal !important;
      word-break: break-word;
    }

    th.sticky-action,
    td.sticky-action {
      min-width: 96px !important;
      width: 96px !important;
      padding: 6px 6px !important;
    }

    .action-btn-group {
      flex-direction: column;
      gap: 4px;
      align-items: stretch;

      button {
        width: 100%;
        height: 26px !important;
        padding: 0 6px !important;
        font-size: 0.69rem !important;
      }
    }
  }
`;

const TabbedCard = styled(ContentCard)`
  padding: 0;
  overflow: hidden;
`;

const NavTabBar = styled.div`
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e2e8f0;
  padding: 10px 18px 0;
  gap: 12px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    padding: 8px 12px 0;
  }
`;

const NavTabsGroup = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 8px;
  flex-wrap: wrap;
`;

const NavTabButton = styled.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 11px 18px;
  border: 1px solid ${(props) => (props.$active ? "#cbd5e1" : "transparent")};
  border-bottom: none;
  border-radius: 10px 10px 0 0;
  background: ${(props) => (props.$active ? "#ffffff" : "transparent")};
  color: ${(props) => (props.$active ? "#0f766e" : "#475569")};
  font-size: 0.9rem;
  font-weight: ${(props) => (props.$active ? "700" : "600")};
  cursor: pointer;
  transition: all 0.18s ease;
  margin-bottom: -1px;
  box-shadow: ${(props) =>
    props.$active ? "0 -2px 10px rgba(15, 23, 42, 0.05)" : "none"};

  &::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: 3px;
    border-radius: 10px 10px 0 0;
    background: ${(props) => (props.$active ? colors.primary : "transparent")};
    transition: background 0.18s ease;
  }

  &:hover {
    background: ${(props) => (props.$active ? "#ffffff" : "rgba(255, 255, 255, 0.65)")};
    color: #0f766e;
  }

  @media (max-width: 600px) {
    padding: 9px 12px;
    font-size: 0.82rem;
    flex: 1 1 auto;
    justify-content: center;
  }
`;

const TabCountBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 700;
  background: ${(props) =>
    props.$variant === "pending"
      ? props.$active
        ? "#fef3c7"
        : "#fef9c3"
      : props.$active
        ? "#ccfbf1"
        : "#e2e8f0"};
  color: ${(props) =>
    props.$variant === "pending"
      ? "#92400e"
      : props.$active
        ? "#0f766e"
        : "#475569"};
  border: 1px solid
    ${(props) =>
      props.$variant === "pending"
        ? "#fde68a"
        : props.$active
          ? "#99f6e4"
          : "#cbd5e1"};
`;

const TabBody = styled.div`
  padding: 18px 22px 20px;
  animation: ${fadeIn} 0.22s ease-out;

  @media (max-width: 768px) {
    padding: 12px 14px 16px;
  }
`;

const TabHeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 14px;
`;

const StatsRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

const StatPill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.76rem;
  font-weight: 700;
  padding: 4px 11px;
  border-radius: 999px;
  white-space: nowrap;
  background: ${(props) => props.$bg || "#f1f5f9"};
  color: ${(props) => props.$color || "#334155"};
  border: 1px solid ${(props) => props.$border || "#cbd5e1"};
`;

const QuickFilterGroup = styled.div`
  display: inline-flex;
  align-items: center;
  background: #f1f5f9;
  padding: 3px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  gap: 3px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

const QuickFilterPill = styled.button`
  border: none;
  border-radius: 6px;
  padding: 5px 11px;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
  white-space: nowrap;
  background: ${(props) => (props.$active ? "#ffffff" : "transparent")};
  color: ${(props) => (props.$active ? "#0f766e" : "#475569")};
  box-shadow: ${(props) =>
    props.$active ? "0 1px 3px rgba(15, 23, 42, 0.1)" : "none"};

  &:hover {
    color: #0f766e;
    background: ${(props) => (props.$active ? "#ffffff" : "rgba(255, 255, 255, 0.6)")};
  }

  @media (max-width: 600px) {
    flex: 1 1 auto;
    text-align: center;
    padding: 6px 8px;
    font-size: 0.73rem;
  }
`;

const InlineSearchInput = styled(Input)`
  width: 220px;
  height: 32px;
  font-size: 0.8rem;
  padding: 4px 10px;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

const StatusChip = styled.span`
  font-size: 0.76rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;

  &.given {
    background: #d1fae5;
    color: #047857;
    border: 1px solid #6ee7b7;
  }
  &.pending {
    background: #fffbebf5;
    color: #b45309;
    border: 1px solid #fde68a;
  }
`;

// ─── Custom YES/NO Toggle Switch Component ─────────────────────────────────────
const ToggleContainer = styled.div`
  display: inline-flex;
  align-items: center;
  background: ${(props) => (props.$active ? "#dcfce7" : "#fee2e2")};
  border: 1.5px solid ${(props) => (props.$active ? "#22c55e" : "#ef4444")};
  border-radius: 20px;
  padding: 3px;
  cursor: pointer;
  user-select: none;
  transition: all 0.25s ease;
  width: 90px;
  position: relative;
`;

const ToggleOption = styled.span`
  flex: 1;
  text-align: center;
  font-size: 0.75rem;
  font-weight: 700;
  z-index: 2;
  transition: color 0.25s ease;
  color: ${(props) =>
    props.$selected
      ? props.$isYes
        ? "#15803d"
        : "#b91c1c"
      : "#94a3b8"};
`;

const ToggleSlider = styled.div`
  position: absolute;
  top: 2px;
  left: ${(props) => (props.$active ? "46px" : "2px")};
  width: 42px;
  height: 22px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
  transition: left 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1;
`;

const ToggleSwitch = ({ value, onChange, disabled }) => {
  const handleClick = () => {
    if (!disabled) {
      onChange(!value);
    }
  };

  return (
    <ToggleContainer $active={value} onClick={handleClick}>
      <ToggleSlider $active={value} />
      <ToggleOption $selected={!value} $isYes={false}>
        NO
      </ToggleOption>
      <ToggleOption $selected={value} $isYes={true}>
        YES
      </ToggleOption>
    </ToggleContainer>
  );
};

// ─── Modal Styled Components ──────────────────────────────────────────────────
const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1050;
  animation: ${fadeIn} 0.25s ease-out;
`;

const ModalCard = styled.div`
  background: #ffffff;
  border-radius: 12px;
  width: 92%;
  max-width: 650px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 22px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.22);
  border: 1px solid #cbd5e1;

  @media (max-width: 600px) {
    width: 96% !important;
    padding: 14px !important;
    border-radius: 10px;
  }
`;

const ResponsiveActionFooter = styled(ButtonContainer)`
  margin-top: 22px;
  justify-content: flex-end;
  gap: 12px;
  flex-wrap: wrap;

  @media (max-width: 600px) {
    justify-content: stretch;
    button {
      flex: 1 1 130px;
      width: 100%;
    }
  }
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 10px;
  border-bottom: 2px solid ${colors.primary};

  h3 {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 700;
    color: ${colors.primary};
  }
`;

const CloseBtn = styled.button`
  background: transparent;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: #64748b;
  &:hover {
    color: #ef4444;
  }
`;

// ─── Main Component ───────────────────────────────────────────────────────────
const Vaccination = () => {
  const HMSURL = process.env.REACT_APP_BACKEND_HMS_BASE_URL;
  const patientSectionRef = useRef(null);
  const todayStr = getLocalDateStr();

  // Active Navigation Tab ("today" | "pending")
  const [activeTab, setActiveTab] = useState("today");

  // Search state
  const [searchUhid, setSearchUhid] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [showPatientDetailModal, setShowPatientDetailModal] = useState(false);

  // Patient Info from op-patient endpoint
  const [patientData, setPatientData] = useState(null);

  // Vaccination Master Data fetched from hospital_vaccinationMaster
  const [vaccineMasters, setVaccineMasters] = useState([]);

  // Patient Vaccination Document state
  const [recordDate, setRecordDate] = useState(todayStr);
  const [motherUhid, setMotherUhid] = useState("");
  const [vaccinationList, setVaccinationList] = useState([]);
  const [hasPreviousRecord, setHasPreviousRecord] = useState(false);

  // Form Selection state for adding/updating a vaccine
  const [selectedVaccineId, setSelectedVaccineId] = useState("");
  const [selectedVaccineDate, setSelectedVaccineDate] = useState(todayStr);
  const [selectedIsVaccination, setSelectedIsVaccination] = useState(true);

  // Vaccination Entered Today state
  const [todayList, setTodayList] = useState([]);
  const [todayLoading, setTodayLoading] = useState(false);
  const [todayFromDate, setTodayFromDate] = useState(todayStr);
  const [todayToDate, setTodayToDate] = useState(todayStr);
  const [todayStats, setTodayStats] = useState({ given: 0, scheduled: 0 });
  const [todaySearchTerm, setTodaySearchTerm] = useState("");

  // Pending Vaccinations Patient List state ("all" = as of now)
  const [pendingList, setPendingList] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(false);
  const [pendingFilterMode, setPendingFilterMode] = useState("all");
  const [pendingFromDate, setPendingFromDate] = useState(todayStr);
  const [pendingToDate, setPendingToDate] = useState(todayStr);
  const [pendingSearchTerm, setPendingSearchTerm] = useState("");

  // Vaccination Master Management Modal State
  const [showMasterModal, setShowMasterModal] = useState(false);
  const [allMasterList, setAllMasterList] = useState([]);
  const [newMasterName, setNewMasterName] = useState("");
  const [editingMasterId, setEditingMasterId] = useState(null);
  const [editingMasterName, setEditingMasterName] = useState("");
  const [masterLoading, setMasterLoading] = useState(false);

  // Helper to fetch active vaccine masters for dropdown
  const fetchMasters = async () => {
    try {
      const result = await apiRequest(`${HMSURL}vaccination-masters/`, "GET");
      if (result.success && result.data) {
        const list = Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.data.data)
            ? result.data.data
            : [];
        setVaccineMasters(list);
      }
    } catch (err) {
      console.error("Failed to load vaccination masters", err);
    }
  };

  // Fetch all master vaccines including inactive for modal management
  const fetchAllMasters = async () => {
    setMasterLoading(true);
    try {
      const res = await apiRequest(`${HMSURL}vaccination-masters/?include_inactive=true`, "GET");
      if (res.success && res.data) {
        const list = Array.isArray(res.data) ? res.data : Array.isArray(res.data.data) ? res.data.data : [];
        setAllMasterList(list);
      }
    } catch (err) {
      console.error("Failed to load all vaccination masters", err);
    } finally {
      setMasterLoading(false);
    }
  };

  const handleOpenMasterModal = () => {
    setShowMasterModal(true);
    fetchAllMasters();
  };

  const handleAddMaster = async () => {
    if (!newMasterName.trim()) {
      toast.error("Please enter a vaccine name");
      return;
    }
    setMasterLoading(true);
    try {
      const res = await apiRequest(`${HMSURL}add-vaccination-master/`, "POST", {
        vaccination_name: newMasterName.trim(),
      });
      if (res.success) {
        toast.success(res.message || "Vaccine added successfully!");
        setNewMasterName("");
        fetchAllMasters();
        fetchMasters();
      } else {
        toast.error(res.error || "Failed to add vaccine master.");
      }
    } catch (err) {
      toast.error("An error occurred while adding vaccine master.");
    } finally {
      setMasterLoading(false);
    }
  };

  const handleSaveEditMaster = async (vId) => {
    if (!editingMasterName.trim()) {
      toast.error("Vaccine name cannot be empty");
      return;
    }
    setMasterLoading(true);
    try {
      const res = await apiRequest(`${HMSURL}update-vaccination-master/${vId}/`, "PUT", {
        vaccination_name: editingMasterName.trim(),
      });
      if (res.success) {
        toast.success("Vaccine master updated successfully!");
        setEditingMasterId(null);
        setEditingMasterName("");
        fetchAllMasters();
        fetchMasters();
      } else {
        toast.error(res.error || "Failed to update vaccine master.");
      }
    } catch (err) {
      toast.error("An error occurred while updating vaccine master.");
    } finally {
      setMasterLoading(false);
    }
  };

  const handleToggleMasterStatus = async (vId, currentStatus) => {
    setMasterLoading(true);
    try {
      const res = await apiRequest(
        `${HMSURL}delete-vaccination-master/${vId}/?toggle=true`,
        "DELETE"
      );
      if (res.success) {
        toast.success(res.message || "Vaccine master status updated!");
        fetchAllMasters();
        fetchMasters();
      } else {
        toast.error(res.error || "Failed to change vaccine status.");
      }
    } catch (err) {
      toast.error("An error occurred while updating status.");
    } finally {
      setMasterLoading(false);
    }
  };

  // 1. Fetch Vaccine Masters, Today's Entered List, and Pending Patient List (as of now) on load
  useEffect(() => {
    const loadMasters = async () => {
      try {
        const result = await apiRequest(`${HMSURL}vaccination-masters/`, "GET");
        if (result.success && result.data) {
          const list = Array.isArray(result.data)
            ? result.data
            : Array.isArray(result.data.data)
              ? result.data.data
              : [];
          setVaccineMasters(list);
        }
      } catch (err) {
        console.error("Failed to load vaccination masters", err);
      }
    };
    loadMasters();
    const localToday = getLocalDateStr();
    fetchTodayVaccinations(localToday, localToday);
    fetchPendingPatients("all", localToday, localToday);
  }, [HMSURL]);

  const [whatsappSentCount, setWhatsappSentCount] = useState(0);
  const [whatsappHistoryPatient, setWhatsappHistoryPatient] = useState(null);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderTargetDate, setReminderTargetDate] = useState(todayStr);
  const [previewReminders, setPreviewReminders] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [sendingReminders, setSendingReminders] = useState(false);

  // Fetch vaccinations entered within a date range (default: today..today)
  const fetchTodayVaccinations = async (fromStr, toStr) => {
    setTodayLoading(true);
    try {
      const fDate = fromStr || todayFromDate || getLocalDateStr();
      const tDate = toStr || todayToDate || fDate;
      const res = await apiRequest(
        `${HMSURL}today-vaccinations/?from_date=${encodeURIComponent(fDate)}&to_date=${encodeURIComponent(tDate)}`,
        "GET"
      );
      if (res.success && res.data) {
        const payload = res.data;
        const list = Array.isArray(payload)
          ? payload
          : Array.isArray(payload.data)
            ? payload.data
            : [];
        setTodayList(list);
        setTodayStats({
          given: payload.total_vaccines_given ?? list.reduce((acc, r) => acc + (r.given_count || 0), 0),
          scheduled: payload.total_vaccines_scheduled ?? list.reduce((acc, r) => acc + (r.pending_count || 0), 0),
        });
      }
    } catch (err) {
      console.error("Error loading today's vaccinations:", err);
    } finally {
      setTodayLoading(false);
    }
  };

  // Fetch pending patients by mode ("all" | "overdue" | "yesterday" | "today" | "tomorrow" | "week" | "month" | "custom")
  const fetchPendingPatients = async (modeOverride, fromStr, toStr) => {
    setPendingLoading(true);
    try {
      const mode = modeOverride || pendingFilterMode || "all";
      let queryUrl = `${HMSURL}pending-vaccinations/?mode=all`;
      if (mode === "overdue") {
        queryUrl = `${HMSURL}pending-vaccinations/?mode=overdue`;
      } else if (mode !== "all") {
        const fDate = fromStr || pendingFromDate || getLocalDateStr();
        const tDate = toStr || pendingToDate || fDate;
        queryUrl = `${HMSURL}pending-vaccinations/?mode=range&from_date=${encodeURIComponent(fDate)}&to_date=${encodeURIComponent(tDate)}`;
      }

      const res = await apiRequest(queryUrl, "GET");
      if (res.success && res.data) {
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data.data)
            ? res.data.data
            : [];
        setPendingList(list);
        if (typeof res.data?.whatsapp_sent_count === "number") {
          setWhatsappSentCount(res.data.whatsapp_sent_count);
        } else if (typeof res.whatsapp_sent_count === "number") {
          setWhatsappSentCount(res.whatsapp_sent_count);
        }
      }
    } catch (err) {
      console.error("Error loading pending vaccinations list:", err);
    } finally {
      setPendingLoading(false);
    }
  };

  const handlePendingPreset = (preset) => {
    const now = new Date();
    const localToday = getLocalDateStr(now);
    let fDate = localToday;
    let tDate = localToday;

    if (preset === "yesterday") {
      fDate = shiftLocalDate(now, { days: -1 });
      tDate = fDate;
    } else if (preset === "overdue") {
      fDate = localToday;
      tDate = shiftLocalDate(now, { days: -1 });
    } else if (preset === "today") {
      fDate = localToday;
      tDate = localToday;
    } else if (preset === "tomorrow") {
      fDate = shiftLocalDate(now, { days: 1 });
      tDate = fDate;
    } else if (preset === "week") {
      fDate = localToday;
      tDate = shiftLocalDate(now, { days: 7 });
    } else if (preset === "month") {
      fDate = localToday;
      tDate = shiftLocalDate(now, { months: 1 });
    }

    setPendingFilterMode(preset);
    if (preset !== "all" && preset !== "overdue") {
      setPendingFromDate(fDate);
      setPendingToDate(tDate);
    }
    fetchPendingPatients(preset, fDate, tDate);
  };

  // Client-side quick search filtering
  const filterBySearchTerm = (list, term, vaccineField) => {
    const q = (term || "").trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => {
      const vaccineMatch = (item[vaccineField] || []).some((v) =>
        (v.vaccination_name || "").toLowerCase().includes(q)
      );
      return (
        (item.uhid || "").toLowerCase().includes(q) ||
        (item.patient_name || "").toLowerCase().includes(q) ||
        (item.mobilePhone || "").toLowerCase().includes(q) ||
        (item.mother_uhid || "").toLowerCase().includes(q) ||
        vaccineMatch
      );
    });
  };

  const filteredTodayList = useMemo(
    () => filterBySearchTerm(todayList, todaySearchTerm, "vaccines"),
    [todayList, todaySearchTerm]
  );

  const filteredPendingList = useMemo(
    () => filterBySearchTerm(pendingList, pendingSearchTerm, "pending_vaccines"),
    [pendingList, pendingSearchTerm]
  );

  const overduePatientsCount = useMemo(() => {
    const nowStr = getLocalDateStr();
    return pendingList.filter((item) =>
      (item.pending_vaccines || []).some(
        (v) => v.vaccination_date && v.vaccination_date < nowStr
      )
    ).length;
  }, [pendingList]);

  // Shared CSV export helper
  const exportCsvFile = (headers, rows, filename, successMsg) => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(successMsg);
  };

  // Handle CSV / Excel export of filtered pending list
  const handleExportExcel = () => {
    if (!filteredPendingList || filteredPendingList.length === 0) {
      toast.warn("No pending vaccination records to export.");
      return;
    }

    const headers = [
      "S.No",
      "UHID",
      "Patient Name",
      "Gender / Age",
      "Mobile Phone",
      "Mother's UHID",
      "Pending Vaccine(s)",
      "WhatsApp Sent Count",
      "Last WhatsApp Sent",
    ];

    const rows = filteredPendingList.map((item, index) => {
      const vaccinesStr = item.pending_vaccines
        ? item.pending_vaccines
          .map((v) => `${v.vaccination_name} (${v.vaccination_date})`)
          .join("; ")
        : "";
      return [
        index + 1,
        `"${item.uhid || ""}"`,
        `"${item.patient_name || ""}"`,
        `"${item.gender || "N/A"} / ${item.age ? item.age + " Yrs" : ""}"`,
        `"${item.mobilePhone || ""}"`,
        `"${item.mother_uhid || ""}"`,
        `"${vaccinesStr}"`,
        item.whatsapp_sent_count || 0,
        `"${item.last_whatsapp_sent_at ? formatDisplayDateTime(item.last_whatsapp_sent_at, true) : "Not sent"}"`,
      ];
    });

    const suffix =
      pendingFilterMode === "all"
        ? `All_Pending_${getLocalDateStr()}`
        : pendingFilterMode === "overdue"
          ? `Overdue_${getLocalDateStr()}`
          : `${pendingFromDate}_to_${pendingToDate}`;
    exportCsvFile(
      headers,
      rows,
      `Pending_Vaccinations_${suffix}.csv`,
      "Exported pending vaccinations to Excel/CSV."
    );
  };

  // Handle CSV / Excel export of Today's entered vaccinations
  const handleExportTodayExcel = () => {
    if (!filteredTodayList || filteredTodayList.length === 0) {
      toast.warn("No entered vaccination records to export.");
      return;
    }

    const headers = [
      "S.No",
      "UHID",
      "Patient Name",
      "Gender / Age",
      "Mobile Phone",
      "Mother's UHID",
      "Vaccinations Entered",
      "Entry Time",
    ];

    const rows = filteredTodayList.map((item, index) => {
      const vaccinesStr = item.vaccines
        ? item.vaccines
          .map(
            (v) =>
              `${v.vaccination_name} [${v.is_vaccination ? `Given: ${v.vaccinated_date || v.vaccination_date}` : `Pending: ${v.vaccination_date}`}]`
          )
          .join("; ")
        : "";
      return [
        index + 1,
        `"${item.uhid || ""}"`,
        `"${item.patient_name || ""}"`,
        `"${item.gender || "N/A"} / ${item.age ? item.age + " Yrs" : ""}"`,
        `"${item.mobilePhone || ""}"`,
        `"${item.mother_uhid || ""}"`,
        `"${vaccinesStr}"`,
        `"${item.entered_at || ""}"`,
      ];
    });

    exportCsvFile(
      headers,
      rows,
      `Vaccinations_Entered_${todayFromDate}_to_${todayToDate}.csv`,
      "Exported entered vaccinations to Excel/CSV."
    );
  };

  // Handle Print preview of Today's entered vaccinations
  const handlePrintToday = () => {
    if (!filteredTodayList || filteredTodayList.length === 0) {
      toast.warn("No entered vaccination records to print.");
      return;
    }

    const printWindow = window.open("", "_blank");
    const content = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Vaccinations Entered Report (${todayFromDate} to ${todayToDate})</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; color: #1e293b; }
            h2 { color: #0d9488; margin-bottom: 4px; }
            p.meta { font-size: 13px; color: #64748b; margin-top: 0; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px 10px; font-size: 12px; text-align: left; }
            th { background-color: #f1f5f9; color: #0f172a; font-weight: bold; }
            tr:nth-child(even) { background-color: #f8fafc; }
            .badge-given { background: #d1fae5; color: #047857; border: 1px solid #6ee7b7; padding: 2px 6px; border-radius: 4px; display: inline-block; font-size: 11px; margin: 2px; }
            .badge-pending { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; padding: 2px 6px; border-radius: 4px; display: inline-block; font-size: 11px; margin: 2px; }
          </style>
        </head>
        <body>
          <h2>Vaccinations Entered Report</h2>
          <p class="meta">
            <strong>Date Range:</strong> ${todayFromDate} to ${todayToDate} | 
            <strong>Total Patients:</strong> ${filteredTodayList.length} | 
            <strong>Generated On:</strong> ${new Date().toLocaleString()}
          </p>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>UHID</th>
                <th>Patient Name</th>
                <th>Gender / Age</th>
                <th>Mobile Phone</th>
                <th>Mother's UHID</th>
                <th>Vaccination(s)</th>
                <th>Entered At</th>
              </tr>
            </thead>
            <tbody>
              ${filteredTodayList
        .map(
          (item, index) => `
                <tr>
                  <td style="text-align: center;">${index + 1}</td>
                  <td><strong>${item.uhid}</strong></td>
                  <td>${item.patient_name || item.uhid}</td>
                  <td>${item.gender || "N/A"} ${item.age ? `/ ${item.age} Yrs` : ""}</td>
                  <td>${item.mobilePhone || "N/A"}</td>
                  <td>${item.mother_uhid || "N/A"}</td>
                  <td>
                    ${(item.vaccines || [])
              .map(
                (v) =>
                  `<span class="${v.is_vaccination ? "badge-given" : "badge-pending"}">${v.is_vaccination ? "✓" : "⏳"} ${v.vaccination_name} (${v.vaccinated_date || v.vaccination_date})</span>`
              )
              .join(" ")}
                  </td>
                  <td>${item.entered_at || "N/A"}</td>
                </tr>
              `
        )
        .join("")}
            </tbody>
          </table>
        </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  // Handle Print preview of filtered pending list
  const handlePrint = () => {
    if (!filteredPendingList || filteredPendingList.length === 0) {
      toast.warn("No pending vaccination records to print.");
      return;
    }

    const rangeLabel =
      pendingFilterMode === "all"
        ? "All Pending (As of Now)"
        : pendingFilterMode === "overdue"
          ? `Overdue (Before ${getLocalDateStr()})`
          : `${pendingFromDate} to ${pendingToDate}`;

    const printWindow = window.open("", "_blank");
    const content = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Pending Vaccinations Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; color: #1e293b; }
            h2 { color: #0d9488; margin-bottom: 4px; }
            p.meta { font-size: 13px; color: #64748b; margin-top: 0; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px 10px; font-size: 12px; text-align: left; }
            th { background-color: #f1f5f9; color: #0f172a; font-weight: bold; }
            tr:nth-child(even) { background-color: #f8fafc; }
            .badge { background: #fffbebf5; color: #b45309; border: 1px solid #fde68a; padding: 2px 6px; border-radius: 4px; display: inline-block; font-size: 11px; margin: 2px; }
          </style>
        </head>
        <body>
          <h2>Pending Vaccinations Report</h2>
          <p class="meta">
            <strong>Filter:</strong> ${rangeLabel} | 
            <strong>Total Records:</strong> ${filteredPendingList.length} | 
            <strong>Generated On:</strong> ${new Date().toLocaleString()}
          </p>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>UHID</th>
                <th>Patient Name</th>
                <th>Gender / Age</th>
                <th>Mobile Phone</th>
                <th>Mother's UHID</th>
                <th>Pending Vaccine(s)</th>
                <th>WhatsApp Count & Last Sent</th>
              </tr>
            </thead>
            <tbody>
              ${filteredPendingList
        .map(
          (item, index) => `
                <tr>
                  <td style="text-align: center;">${index + 1}</td>
                  <td><strong>${item.uhid}</strong></td>
                  <td>${item.patient_name || item.uhid}</td>
                  <td>${item.gender || "N/A"} ${item.age ? `/ ${item.age} Yrs` : ""}</td>
                  <td>${item.mobilePhone || "N/A"}</td>
                  <td>${item.mother_uhid || "N/A"}</td>
                  <td>
                    ${item.pending_vaccines
              ? item.pending_vaccines
                .map(
                  (v) =>
                    `<span class="badge">${v.vaccination_name} (${v.vaccination_date})</span>`
                )
                .join(" ")
              : ""
            }
                  </td>
                  <td>
                    <strong>${item.whatsapp_sent_count || 0} Sent</strong>
                    ${item.last_whatsapp_sent_at ? `<br/><small>${formatDisplayDateTime(item.last_whatsapp_sent_at, true)}</small>` : ""}
                  </td>
                </tr>
              `
        )
        .join("")}
            </tbody>
          </table>
        </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const loadReminderPreviewForDate = async (dateStr) => {
    setPreviewLoading(true);
    try {
      const target = dateStr || getLocalDateStr();
      const res = await apiRequest(
        `${HMSURL}preview-vaccination-reminders/?date=${encodeURIComponent(target)}`,
        "GET"
      );
      if (res.success && res.data) {
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data.data)
            ? res.data.data
            : [];
        setPreviewReminders(list);
      } else {
        toast.error(res.error || "Failed to load reminder preview.");
      }
    } catch (err) {
      console.error("Error previewing reminders:", err);
      toast.error("Failed to load reminder preview.");
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleOpenReminderModal = async () => {
    const defaultDate =
      pendingFilterMode !== "all" && pendingFilterMode !== "overdue" && pendingFromDate
        ? pendingFromDate
        : getLocalDateStr();
    setReminderTargetDate(defaultDate);
    setShowReminderModal(true);
    await loadReminderPreviewForDate(defaultDate);
  };

  const handleConfirmSendReminders = async () => {
    setSendingReminders(true);
    try {
      const employeeId = localStorage.getItem("employeeId") || "";
      const res = await apiRequest(`${HMSURL}send-vaccination-reminders/`, "POST", {
        date: reminderTargetDate || getLocalDateStr(),
        ...(employeeId ? { employee_id: employeeId } : {}),
      });
      if (res.success && res.data) {
        const d = res.data.data || res.data;
        const sent = d.reminders_sent ?? 0;
        const skipped = d.reminders_skipped ?? 0;
        const failed = d.failed_sends ?? 0;
        if (sent === 0 && skipped > 0 && failed === 0) {
          toast.info(
            `Already sent! All ${skipped} reminder(s) for ${reminderTargetDate || getLocalDateStr()} were skipped to avoid duplication.`,
            { position: "top-right", autoClose: 5000 }
          );
        } else {
          toast.success(
            `Reminders Processed! Sent: ${sent}, Skipped: ${skipped}, Failed: ${failed}`,
            { position: "top-right", autoClose: 5000 }
          );
        }
        setShowReminderModal(false);
        fetchPendingPatients();
      } else {
        toast.error(`Reminder send error: ${res.error || "Failed to send reminders"}`);
      }
    } catch (err) {
      console.error("Error sending WhatsApp reminders:", err);
      toast.error("An error occurred while sending WhatsApp reminders.");
    } finally {
      setSendingReminders(false);
    }
  };

  const handleSendSingleWhatsApp = async (item) => {
    const targetUhid = item.uhid;
    const patientName = item.patient_name;
    const matchingPendingDate =
      pendingFilterMode !== "all" &&
      pendingFilterMode !== "overdue" &&
      (item.pending_vaccines || []).some((v) => v.vaccination_date === pendingFromDate)
        ? pendingFromDate
        : item.pending_vaccines?.[0]?.vaccination_date || pendingFromDate || getLocalDateStr();

    setSendingReminders(true);
    try {
      const employeeId = localStorage.getItem("employeeId") || "";
      const res = await apiRequest(`${HMSURL}send-vaccination-reminders/`, "POST", {
        date: matchingPendingDate,
        uhid: targetUhid,
        ...(employeeId ? { employee_id: employeeId } : {}),
      });
      if (res.success && res.data) {
        const d = res.data.data || res.data;
        const sent = d.reminders_sent ?? 0;
        const skipped = d.reminders_skipped ?? 0;
        const detail = d.details?.[0];
        const isSkipped = skipped > 0 || detail?.status === "Skipped" || detail?.result?.skipped === true;
        const isSuccess = !isSkipped && (sent > 0 || detail?.status === "Success" || detail?.result?.success === true);

        if (isSkipped) {
          toast.info(
            `Reminder already sent to ${patientName || targetUhid} for ${matchingPendingDate} — duplicate skipped.`,
            { autoClose: 4500 }
          );
        } else if (isSuccess) {
          toast.success(`WhatsApp reminder sent successfully to ${patientName || targetUhid}!`, { autoClose: 4000 });
        } else {
          const errMsg = detail?.result?.error || detail?.result?.response?.error || "Please check phone number.";
          toast.warn(`Failed to send reminder to ${patientName || targetUhid}. ${errMsg}`, { autoClose: 5000 });
        }
        fetchPendingPatients();
      } else {
        toast.error(`Error sending WhatsApp reminder: ${res.error || "Failed to send"}`);
      }
    } catch (err) {
      console.error("Error sending single WhatsApp reminder:", err);
      toast.error("Error sending WhatsApp reminder");
    } finally {
      setSendingReminders(false);
    }
  };

  // 2. Perform UHID Search helper
  const handleSearchByUhid = async (targetUhid, shouldScroll = false) => {
    const cleanUhid = targetUhid.trim();
    if (!cleanUhid) {
      toast.error("Please enter a valid UHID");
      return;
    }

    setLoading(true);
    try {
      // Fetch Patient Basic + New Born details
      const pRes = await apiRequest(
        `${HMSURL}op-patient/${encodeURIComponent(cleanUhid)}/`,
        "GET"
      );

      if (!pRes.success || !pRes.data) {
        toast.error(pRes.error || "Patient record not found");
        setPatientData(null);
        setVaccinationList([]);
        setLoading(false);
        return;
      }

      const pData = pRes.data?.data && typeof pRes.data.data === "object" && !Array.isArray(pRes.data.data)
        ? pRes.data.data
        : pRes.data;

      setPatientData(pData);
      setMotherUhid(pData.mothers_uhid_no || "");

      // Fetch Patient Vaccination record (if stored)
      const vRes = await apiRequest(
        `${HMSURL}patient-vaccination/${encodeURIComponent(cleanUhid)}/`,
        "GET"
      );

      const vData = vRes.data?.data && typeof vRes.data.data === "object" && !Array.isArray(vRes.data.data)
        ? vRes.data.data
        : vRes.data;

      if (vRes.success && vData && (vData.exists || (vData.vaccination_details && vData.vaccination_details.length > 0))) {
        setHasPreviousRecord(true);
        setRecordDate(
          vData.date || getLocalDateStr()
        );
        if (vData.mother_uhid) {
          setMotherUhid(vData.mother_uhid);
        }

        const storedDetails = vData.vaccination_details || [];
        setVaccinationList(storedDetails);
        toast.info("Loaded stored vaccination history for patient");
      } else {
        setHasPreviousRecord(false);
        setRecordDate(getLocalDateStr());
        setVaccinationList([]);
        toast.success("Patient details loaded. Select vaccines from the dropdown to add.");
      }

      if (shouldScroll) {
        setTimeout(() => {
          patientSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 80);
      }
    } catch (err) {
      toast.error("Error fetching patient details");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setShowPatientModal(true);
  };

  const handlePatientModalSelect = (patientItem) => {
    setShowPatientModal(false);
    if (!patientItem) return;
    const uhid = (patientItem.uhid || patientItem.UHID || "").trim();
    if (uhid) {
      setSearchUhid(uhid);
      handleSearchByUhid(uhid);
    }
  };

  // 3. Add or Update Vaccine from Dropdown Selection
  const handleAddOrUpdateVaccine = () => {
    if (!selectedVaccineId) {
      toast.error("Please select a Vaccination from the dropdown.");
      return;
    }

    const vId = Number(selectedVaccineId);
    const masterObj = vaccineMasters.find(
      (m) => Number(m.vaccination_id) === vId
    );
    const vName = masterObj
      ? masterObj.vaccination_name
      : `Vaccine #${vId}`;

    setVaccinationList((prev) => {
      const existingIndex = prev.findIndex(
        (item) => Number(item.vaccination_id) === vId
      );

      if (existingIndex >= 0) {
        // Update existing row
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          vaccination_id: vId,
          vaccination_name: vName,
          vaccination_date: selectedVaccineDate,
          vaccinated_date: selectedIsVaccination ? selectedVaccineDate : null,
          is_vaccination: selectedIsVaccination,
        };
        toast.info(`Updated "${vName}" in vaccination list`);
        return updated;
      } else {
        // Add new row
        const newItem = {
          vaccination_id: vId,
          vaccination_name: vName,
          vaccination_date: selectedVaccineDate,
          vaccinated_date: selectedIsVaccination ? selectedVaccineDate : null,
          is_vaccination: selectedIsVaccination,
        };
        toast.success(`Added "${vName}" to vaccination list`);
        return [...prev, newItem];
      }
    });

    // Reset selection dropdown
    setSelectedVaccineId("");
  };

  // Populate all master vaccines into table at once
  const handlePopulateAllMasterVaccines = () => {
    if (!vaccineMasters.length) {
      toast.warn("No master vaccines available.");
      return;
    }

    const todayStr = new Date().toISOString().split("T")[0];
    const existingMap = {};
    vaccinationList.forEach((item) => {
      existingMap[Number(item.vaccination_id)] = item;
    });

    const fullList = vaccineMasters.map((m) => {
      const vId = Number(m.vaccination_id);
      const existing = existingMap[vId];
      const isVac = existing ? Boolean(existing.is_vaccination) : false;
      return {
        vaccination_id: vId,
        vaccination_name: m.vaccination_name,
        vaccination_date: existing ? existing.vaccination_date : todayStr,
        vaccinated_date: isVac ? (existing?.vaccinated_date || todayStr) : null,
        is_vaccination: isVac,
      };
    });

    setVaccinationList(fullList);
    toast.info("Populated all master vaccines in the checklist table.");
  };

  // 4. Update single row's values in table
  const handleItemChange = (index, field, value) => {
    const todayStr = new Date().toISOString().split("T")[0];
    setVaccinationList((prev) => {
      const updated = [...prev];
      if (field === "is_vaccination") {
        const isVac = Boolean(value);
        updated[index] = {
          ...updated[index],
          is_vaccination: isVac,
          // Set vaccinated_date to date string if YES (true); set to null if NO (false)
          vaccinated_date: isVac ? (updated[index].vaccinated_date || todayStr) : null,
          vaccination_date: updated[index].vaccination_date || todayStr,
        };
      } else if (field === "vaccination_id") {
        const vId = Number(value);
        const masterObj = vaccineMasters.find(
          (m) => Number(m.vaccination_id) === vId
        );
        const vName = masterObj ? masterObj.vaccination_name : `Vaccine #${vId}`;
        updated[index] = {
          ...updated[index],
          vaccination_id: vId,
          vaccination_name: vName,
        };
      } else if (field === "vaccination_date" || field === "vaccinated_date") {
        updated[index] = {
          ...updated[index],
          vaccination_date: value,
          ...(updated[index].is_vaccination && { vaccinated_date: value }),
        };
      } else {
        updated[index] = { ...updated[index], [field]: value };
      }
      return updated;
    });
  };

  // Remove a row from the vaccination list
  const handleRemoveRow = (index) => {
    setVaccinationList((prev) => prev.filter((_, i) => i !== index));
    toast.info("Removed vaccine from list.");
  };

  // 5. Save/Patch Vaccination Record
  const handleSave = async () => {
    if (!patientData || !patientData.uhid) {
      toast.error("Please search and select a patient first.");
      return;
    }

    if (vaccinationList.length === 0) {
      toast.error("Please add at least one vaccination detail before saving.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        uhid: patientData.uhid,
        mother_uhid: motherUhid.trim(),
        date: recordDate,
        vaccination_details: vaccinationList.map((item) => ({
          vaccination_id: Number(item.vaccination_id),
          vaccination_date: item.vaccination_date,
          vaccinated_date: item.is_vaccination ? (item.vaccinated_date || item.vaccination_date) : null,
          is_vaccination: Boolean(item.is_vaccination),
        })),
      };

      const result = await apiRequest(
        `${HMSURL}save-patient-vaccination/`,
        "POST",
        payload
      );

      if (result.success) {
        toast.success(result.message || "Vaccination details stored successfully!");
        setHasPreviousRecord(true);
        const respData = result.data?.data && typeof result.data.data === "object" && !Array.isArray(result.data.data)
          ? result.data.data
          : result.data;

        if (respData && respData.vaccination_details) {
          setVaccinationList(respData.vaccination_details);
        }
        fetchTodayVaccinations(todayFromDate, todayToDate);
        fetchPendingPatients();
      } else {
        toast.error(result.error || "Failed to store vaccination details.");
      }
    } catch (err) {
      toast.error("An error occurred while saving.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  // 6. Reset Form
  const handleReset = () => {
    const localToday = getLocalDateStr();
    setSearchUhid("");
    setPatientData(null);
    setMotherUhid("");
    setRecordDate(localToday);
    setVaccinationList([]);
    setHasPreviousRecord(false);
    setSelectedVaccineId("");
    setSelectedVaccineDate(localToday);
    setSelectedIsVaccination(true);
    setShowPatientDetailModal(false);
  };

  return (
    <Container>
      {/* ── Page Header ── */}
      <ContentCard>
        <PageHeader>
          <TitleGroup>
            <h1>Vaccination Management</h1>
          </TitleGroup>
        </PageHeader>

        {/* ── UHID Search Section ── */}
        <form onSubmit={handleSearch}>
          <SearchGrid>
            <InputWrapper style={{ flex: 1 }}>
              <Label>UHID Search *</Label>
              <Input
                type="text"
                placeholder="Search UHID / Patient Name / Mobile (e.g. S026/0001)"
                value={searchUhid}
                onChange={(e) => setSearchUhid(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    setShowPatientModal(true);
                  }
                }}
              />
            </InputWrapper>
            <Button
              type="submit"
              disabled={loading}
              style={{
                background: colors.primary,
                height: "36px",
                padding: "0 22px",
                fontWeight: "600",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                whiteSpace: "nowrap",
              }}
            >
              🔍 Search Patient
            </Button>
            {patientData && (
              <Button
                type="button"
                onClick={handleReset}
                style={{
                  background: "#64748b",
                  height: "36px",
                  padding: "0 16px",
                }}
              >
                Reset
              </Button>
            )}
          </SearchGrid>
        </form>
      </ContentCard>

      {/* ── Navigation Tabs: Vaccination Entered Today vs Pending Vaccination List ── */}
      <TabbedCard>
        <NavTabBar>
          <NavTabsGroup>
            <NavTabButton
              type="button"
              $active={activeTab === "today"}
              onClick={() => setActiveTab("today")}
            >
              <span>💉 Vaccination Entered Today</span>
              <TabCountBadge $active={activeTab === "today"} $variant="today">
                {todayList.length}
              </TabCountBadge>
            </NavTabButton>

            <NavTabButton
              type="button"
              $active={activeTab === "pending"}
              onClick={() => setActiveTab("pending")}
            >
              <span>⏳ Pending Vaccination List</span>
              <TabCountBadge $active={activeTab === "pending"} $variant="pending">
                {pendingList.length}
              </TabCountBadge>
            </NavTabButton>
          </NavTabsGroup>

          <StatsRow style={{ paddingBottom: "8px" }}>
            <StatPill
              $bg="#ecfdf5"
              $color="#047857"
              $border="#a7f3d0"
              title="Total WhatsApp Vaccination Reminders Sent Successfully Today"
            >
              📲 {whatsappSentCount} WhatsApp Sent Today
            </StatPill>
          </StatsRow>
        </NavTabBar>

        {activeTab === "today" ? (
          <TabBody key="tab-today">
            <TabHeaderRow>
              <StatsRow>
                <h2
                  style={{
                    fontSize: "1rem",
                    fontWeight: 700,
                    color: colors.primary,
                    margin: 0,
                  }}
                >
                  Vaccinations Entered Today
                </h2>
                <StatPill $bg="#f0fdfa" $color="#0f766e" $border="#99f6e4">
                  {filteredTodayList.length} Patient{filteredTodayList.length !== 1 ? "s" : ""}
                </StatPill>
                <StatPill $bg="#dcfce7" $color="#15803d" $border="#86efac">
                  ✓ {todayStats.given} Given
                </StatPill>
                {todayStats.scheduled > 0 && (
                  <StatPill $bg="#fffbeb" $color="#b45309" $border="#fde68a">
                    ⏳ {todayStats.scheduled} Scheduled
                  </StatPill>
                )}
              </StatsRow>

              <FilterControlBar>
                <InlineSearchInput
                  type="text"
                  placeholder="Filter UHID / Name / Vaccine..."
                  value={todaySearchTerm}
                  onChange={(e) => setTodaySearchTerm(e.target.value)}
                />

                <div className="date-box">
                  <span>From Date:</span>
                  <Input
                    type="date"
                    value={todayFromDate}
                    onChange={(e) => setTodayFromDate(e.target.value)}
                  />
                </div>

                <div className="date-box">
                  <span>To Date:</span>
                  <Input
                    type="date"
                    value={todayToDate}
                    onChange={(e) => setTodayToDate(e.target.value)}
                  />
                </div>

                <Button
                  type="button"
                  className="filter-btn"
                  onClick={() => fetchTodayVaccinations(todayFromDate, todayToDate)}
                  style={{
                    background: colors.primary,
                    height: "32px",
                    padding: "0 14px",
                    fontSize: "0.78rem",
                    fontWeight: "600",
                  }}
                >
                  Filter
                </Button>

                {(todayFromDate !== getLocalDateStr() || todayToDate !== getLocalDateStr()) && (
                  <Button
                    type="button"
                    className="filter-btn"
                    onClick={() => {
                      const d = getLocalDateStr();
                      setTodayFromDate(d);
                      setTodayToDate(d);
                      fetchTodayVaccinations(d, d);
                    }}
                    style={{
                      background: "#64748b",
                      height: "32px",
                      padding: "0 12px",
                      fontSize: "0.76rem",
                      fontWeight: "600",
                    }}
                  >
                    Today
                  </Button>
                )}

                <Button
                  type="button"
                  className="filter-btn"
                  onClick={handlePrintToday}
                  style={{
                    background: "#0284c7",
                    height: "32px",
                    padding: "0 14px",
                    fontSize: "0.78rem",
                    fontWeight: "600",
                  }}
                >
                  🖨️ Print
                </Button>

                <Button
                  type="button"
                  className="filter-btn"
                  onClick={handleExportTodayExcel}
                  style={{
                    background: "#16a34a",
                    height: "32px",
                    padding: "0 14px",
                    fontSize: "0.78rem",
                    fontWeight: "600",
                  }}
                >
                  📊 Export (Excel)
                </Button>
              </FilterControlBar>
            </TabHeaderRow>

            <ResponsiveTableWrapper style={{ maxHeight: "540px" }}>
              <Table>
                <thead>
                  <Tr>
                    <Th style={{ width: "45px", textAlign: "center" }}>#</Th>
                    <Th style={{ width: "125px" }}>UHID</Th>
                    <Th className="sticky-patient" style={{ minWidth: "175px" }}>Patient Name</Th>
                    <Th style={{ width: "110px" }}>Gender / Age</Th>
                    <Th style={{ width: "115px" }}>Mobile Phone</Th>
                    <Th style={{ width: "115px" }}>Mother's UHID</Th>
                    <Th style={{ minWidth: "230px" }}>Vaccination(s) Entered</Th>
                    <Th style={{ width: "145px" }}>Entered At</Th>
                    <Th className="sticky-action" style={{ width: "125px", textAlign: "center" }}>Action</Th>
                  </Tr>
                </thead>
                <tbody>
                  {todayLoading ? (
                    <Tr>
                      <Td colSpan={9} style={{ textAlign: "center", color: "#64748b", padding: "28px" }}>
                        Loading vaccinations entered between {todayFromDate} and {todayToDate}...
                      </Td>
                    </Tr>
                  ) : filteredTodayList.length > 0 ? (
                    filteredTodayList.map((item, index) => (
                      <Tr key={item.uhid || index}>
                        <Td style={{ textAlign: "center", fontWeight: "700", color: "#64748b" }}>
                          {index + 1}
                        </Td>
                        <Td style={{ fontWeight: "700", color: colors.primary, whiteSpace: "nowrap" }}>
                          {item.uhid}
                        </Td>
                        <Td className="sticky-patient" style={{ fontWeight: "600", color: "#1e293b" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                            <span>{item.patient_name || item.uhid}</span>
                            {item.is_new_record && (
                              <span
                                style={{
                                  background: "#e0f2fe",
                                  color: "#0369a1",
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  padding: "1px 6px",
                                  borderRadius: "999px",
                                  border: "1px solid #bae6fd",
                                }}
                              >
                                NEW
                              </span>
                            )}
                          </div>
                        </Td>
                        <Td style={{ fontSize: "0.82rem", whiteSpace: "nowrap" }}>
                          {item.gender || "N/A"} {item.age ? `/ ${item.age} Yrs` : ""}
                        </Td>
                        <Td style={{ fontSize: "0.82rem", whiteSpace: "nowrap" }}>
                          {item.mobilePhone || "N/A"}
                        </Td>
                        <Td style={{ fontSize: "0.82rem", color: "#475569", whiteSpace: "nowrap" }}>
                          {item.mother_uhid || "N/A"}
                        </Td>
                        <Td>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                            {(item.vaccines || []).map((v) => (
                              <span
                                key={`${item.uhid}-${v.vaccination_id}-${v.vaccination_date}`}
                                style={{
                                  background: v.is_vaccination ? "#d1fae5" : "#fffbeb",
                                  color: v.is_vaccination ? "#047857" : "#b45309",
                                  fontSize: "0.74rem",
                                  fontWeight: "600",
                                  padding: "2px 8px",
                                  borderRadius: "5px",
                                  border: v.is_vaccination
                                    ? "1px solid #6ee7b7"
                                    : "1px solid #fde68a",
                                }}
                              >
                                {v.is_vaccination ? "✓" : "⏳"} {v.vaccination_name} (
                                {v.vaccinated_date || v.vaccination_date})
                              </span>
                            ))}
                          </div>
                        </Td>
                        <Td style={{ fontSize: "0.78rem", color: "#475569", whiteSpace: "nowrap" }}>
                          <div>{formatDisplayDateTime(item.entered_at)}</div>
                          {item.entered_by && (
                            <div style={{ fontSize: "0.7rem", color: "#94a3b8" }}>
                              by {item.entered_by}
                            </div>
                          )}
                        </Td>
                        <Td className="sticky-action" style={{ textAlign: "center" }}>
                          <div className="action-btn-group">
                            <Button
                              type="button"
                              onClick={() => {
                                setSearchUhid(item.uhid);
                                handleSearchByUhid(item.uhid, true);
                              }}
                              style={{
                                background: colors.primary,
                                height: "30px",
                                padding: "0 12px",
                                fontSize: "0.75rem",
                                fontWeight: "600",
                                borderRadius: "6px",
                                whiteSpace: "nowrap",
                              }}
                            >
                              Load Record
                            </Button>
                          </div>
                        </Td>
                      </Tr>
                    ))
                  ) : (
                    <Tr>
                      <Td colSpan={9} style={{ textAlign: "center", color: "#94a3b8", padding: "32px" }}>
                        No vaccination entries recorded between {todayFromDate} and {todayToDate}.
                      </Td>
                    </Tr>
                  )}
                </tbody>
              </Table>
            </ResponsiveTableWrapper>
          </TabBody>
        ) : (
          <TabBody key="tab-pending">
            <TabHeaderRow>
              <StatsRow>
                <h2
                  style={{
                    fontSize: "1rem",
                    fontWeight: 700,
                    color: colors.primary,
                    margin: 0,
                  }}
                >
                  Pending Vaccinations List
                </h2>
                <StatPill $bg="#fef3c7" $color="#92400e" $border="#fde68a">
                  {filteredPendingList.length} Pending Record{filteredPendingList.length !== 1 ? "s" : ""}
                </StatPill>
                {overduePatientsCount > 0 && (
                  <StatPill $bg="#fef2f2" $color="#b91c1c" $border="#fecaca">
                    ⚠ {overduePatientsCount} Overdue
                  </StatPill>
                )}
              </StatsRow>

              <FilterControlBar>
                <div className="date-box">
                  <span>From Date:</span>
                  <Input
                    type="date"
                    value={pendingFromDate}
                    onChange={(e) => setPendingFromDate(e.target.value)}
                  />
                </div>

                <div className="date-box">
                  <span>To Date:</span>
                  <Input
                    type="date"
                    value={pendingToDate}
                    onChange={(e) => setPendingToDate(e.target.value)}
                  />
                </div>

                <Button
                  type="button"
                  className="filter-btn"
                  onClick={() => {
                    setPendingFilterMode("custom");
                    fetchPendingPatients("custom", pendingFromDate, pendingToDate);
                  }}
                  style={{
                    background: colors.primary,
                    height: "32px",
                    padding: "0 16px",
                    fontSize: "0.78rem",
                    fontWeight: "600",
                  }}
                >
                  Filter
                </Button>

                <Button
                  type="button"
                  className="filter-btn"
                  onClick={handlePrint}
                  style={{
                    background: "#0284c7",
                    height: "32px",
                    padding: "0 14px",
                    fontSize: "0.78rem",
                    fontWeight: "600",
                  }}
                >
                  🖨️ Print
                </Button>

                <Button
                  type="button"
                  className="filter-btn"
                  onClick={handleExportExcel}
                  style={{
                    background: "#16a34a",
                    height: "32px",
                    padding: "0 14px",
                    fontSize: "0.78rem",
                    fontWeight: "600",
                  }}
                >
                  📊 Export (Excel)
                </Button>

                <Button
                  type="button"
                  className="filter-btn"
                  onClick={handleOpenReminderModal}
                  disabled={sendingReminders || previewLoading}
                  style={{
                    background: "#128c7e",
                    color: "#ffffff",
                    height: "32px",
                    padding: "0 14px",
                    fontSize: "0.78rem",
                    fontWeight: "600",
                  }}
                >
                  {previewLoading ? "Loading..." : "📲 Send Reminders"}
                </Button>
              </FilterControlBar>
            </TabHeaderRow>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
                marginBottom: "12px",
              }}
            >
              <QuickFilterGroup>
                <QuickFilterPill
                  type="button"
                  $active={pendingFilterMode === "all"}
                  onClick={() => handlePendingPreset("all")}
                >
                  All Pending (As of Now)
                </QuickFilterPill>
                <QuickFilterPill
                  type="button"
                  $active={pendingFilterMode === "overdue"}
                  onClick={() => handlePendingPreset("overdue")}
                  style={
                    pendingFilterMode === "overdue"
                      ? { color: "#b91c1c", background: "#fef2f2", boxShadow: "0 1px 3px rgba(185, 28, 28, 0.14)" }
                      : { color: "#b91c1c" }
                  }
                >
                  Overdue
                </QuickFilterPill>
                <QuickFilterPill
                  type="button"
                  $active={pendingFilterMode === "yesterday"}
                  onClick={() => handlePendingPreset("yesterday")}
                >
                  Yesterday
                </QuickFilterPill>
                <QuickFilterPill
                  type="button"
                  $active={pendingFilterMode === "today"}
                  onClick={() => handlePendingPreset("today")}
                >
                  Today
                </QuickFilterPill>
                <QuickFilterPill
                  type="button"
                  $active={pendingFilterMode === "tomorrow"}
                  onClick={() => handlePendingPreset("tomorrow")}
                >
                  Tomorrow
                </QuickFilterPill>
                <QuickFilterPill
                  type="button"
                  $active={pendingFilterMode === "week"}
                  onClick={() => handlePendingPreset("week")}
                >
                  1 Week
                </QuickFilterPill>
                <QuickFilterPill
                  type="button"
                  $active={pendingFilterMode === "month"}
                  onClick={() => handlePendingPreset("month")}
                >
                  1 Month
                </QuickFilterPill>
              </QuickFilterGroup>

              <InlineSearchInput
                type="text"
                placeholder="Filter UHID / Name / Vaccine..."
                value={pendingSearchTerm}
                onChange={(e) => setPendingSearchTerm(e.target.value)}
              />
            </div>

            <ResponsiveTableWrapper style={{ maxHeight: "540px" }}>
              <Table>
                <thead>
                  <Tr>
                    <Th style={{ width: "45px", textAlign: "center" }}>#</Th>
                    <Th style={{ width: "125px" }}>UHID</Th>
                    <Th className="sticky-patient" style={{ minWidth: "165px" }}>Patient Name</Th>
                    <Th style={{ width: "105px" }}>Gender / Age</Th>
                    <Th style={{ width: "110px" }}>Mobile Phone</Th>
                    <Th style={{ width: "110px" }}>Mother's UHID</Th>
                    <Th style={{ minWidth: "220px" }}>Pending Vaccine(s)</Th>
                    <Th style={{ minWidth: "170px", textAlign: "center" }}>WhatsApp Count</Th>
                    <Th className="sticky-action" style={{ width: "215px", textAlign: "center" }}>Action</Th>
                  </Tr>
                </thead>
                <tbody>
                  {pendingLoading ? (
                    <Tr>
                      <Td colSpan={9} style={{ textAlign: "center", color: "#64748b", padding: "28px" }}>
                        Loading pending vaccinations...
                      </Td>
                    </Tr>
                  ) : filteredPendingList.length > 0 ? (
                    filteredPendingList.map((item, index) => {
                      const localToday = getLocalDateStr();
                      return (
                        <Tr key={item.uhid || index}>
                          <Td style={{ textAlign: "center", fontWeight: "700", color: "#64748b" }}>
                            {index + 1}
                          </Td>
                          <Td style={{ fontWeight: "700", color: colors.primary, whiteSpace: "nowrap" }}>
                            {item.uhid}
                          </Td>
                          <Td className="sticky-patient" style={{ fontWeight: "600", color: "#1e293b" }}>
                            {item.patient_name || item.uhid}
                          </Td>
                          <Td style={{ fontSize: "0.82rem", whiteSpace: "nowrap" }}>
                            {item.gender || "N/A"} {item.age ? `/ ${item.age} Yrs` : ""}
                          </Td>
                          <Td style={{ fontSize: "0.82rem", whiteSpace: "nowrap" }}>
                            {item.mobilePhone || "N/A"}
                          </Td>
                          <Td style={{ fontSize: "0.82rem", color: "#475569", whiteSpace: "nowrap" }}>
                            {item.mother_uhid || "N/A"}
                          </Td>
                          <Td>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                              {item.pending_vaccines?.map((pv) => {
                                const isOverdue = pv.vaccination_date && pv.vaccination_date < localToday;
                                const isDueToday = pv.vaccination_date === localToday;
                                return (
                                  <span
                                    key={`${pv.vaccination_id}-${pv.vaccination_date}`}
                                    style={{
                                      background: isOverdue
                                        ? "#fef2f2"
                                        : isDueToday
                                          ? "#ecfeff"
                                          : "#fffbeb",
                                      color: isOverdue
                                        ? "#b91c1c"
                                        : isDueToday
                                          ? "#0e7490"
                                          : "#b45309",
                                      fontSize: "0.74rem",
                                      fontWeight: "600",
                                      padding: "2px 8px",
                                      borderRadius: "5px",
                                      border: isOverdue
                                        ? "1px solid #fecaca"
                                        : isDueToday
                                          ? "1px solid #a5f3fc"
                                          : "1px solid #fde68a",
                                    }}
                                  >
                                    {pv.vaccination_name} ({pv.vaccination_date})
                                    {isOverdue ? " • Overdue" : isDueToday ? " • Today" : ""}
                                  </span>
                                );
                              })}
                            </div>
                          </Td>
                          <Td style={{ textAlign: "center" }}>
                            {(() => {
                              const totalSent = item.whatsapp_sent_count || 0;
                              const lastSent = item.last_whatsapp_sent_at;
                              return (
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                                  <button
                                    type="button"
                                    onClick={() => totalSent > 0 && setWhatsappHistoryPatient(item)}
                                    style={{
                                      background: totalSent > 0 ? "#ecfdf5" : "#f1f5f9",
                                      color: totalSent > 0 ? "#047857" : "#64748b",
                                      fontSize: "0.74rem",
                                      fontWeight: "700",
                                      padding: "3px 10px",
                                      borderRadius: "10px",
                                      border: totalSent > 0 ? "1px solid #a7f3d0" : "1px solid #cbd5e1",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "5px",
                                      whiteSpace: "nowrap",
                                      cursor: totalSent > 0 ? "pointer" : "default",
                                    }}
                                    title={
                                      totalSent > 0
                                        ? "Click to view all WhatsApp sent dates & times"
                                        : "No WhatsApp reminders sent yet"
                                    }
                                  >
                                    <span>📲 {totalSent} Sent</span>
                                    {totalSent > 1 && (
                                      <span style={{ fontSize: "0.66rem", opacity: 0.85 }}>
                                        (History)
                                      </span>
                                    )}
                                  </button>
                                  {lastSent ? (
                                    <span
                                      style={{
                                        fontSize: "0.71rem",
                                        color: "#475569",
                                        fontWeight: "600",
                                        whiteSpace: "nowrap",
                                      }}
                                      title={`Last sent at: ${lastSent}`}
                                    >
                                      🕒 {formatDisplayDateTime(lastSent, true)}
                                    </span>
                                  ) : (
                                    <span style={{ fontSize: "0.7rem", color: "#94a3b8" }}>
                                      Not sent yet
                                    </span>
                                  )}
                                </div>
                              );
                            })()}
                          </Td>
                          <Td className="sticky-action" style={{ textAlign: "center" }}>
                            <div className="action-btn-group">
                              <Button
                                type="button"
                                onClick={() => {
                                  setSearchUhid(item.uhid);
                                  handleSearchByUhid(item.uhid, true);
                                }}
                                style={{
                                  background: colors.primary,
                                  height: "30px",
                                  padding: "0 10px",
                                  fontSize: "0.74rem",
                                  fontWeight: "600",
                                  borderRadius: "6px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                Load Record
                              </Button>
                              <Button
                                type="button"
                                onClick={() => handleSendSingleWhatsApp(item)}
                                disabled={sendingReminders}
                                style={{
                                  background: "#128c7e",
                                  color: "#ffffff",
                                  height: "30px",
                                  padding: "0 10px",
                                  fontSize: "0.74rem",
                                  fontWeight: "600",
                                  borderRadius: "6px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                📲 WhatsApp
                              </Button>
                            </div>
                          </Td>
                        </Tr>
                      );
                    })
                  ) : (
                    <Tr>
                      <Td colSpan={9} style={{ textAlign: "center", color: "#94a3b8", padding: "32px" }}>
                        No pending vaccinations found for the selected filter.
                      </Td>
                    </Tr>
                  )}
                </tbody>
              </Table>
            </ResponsiveTableWrapper>
          </TabBody>
        )}
      </TabbedCard>

      {/* ── Patient & Newborn Information Display ── */}
      {patientData && (
        <ContentCard ref={patientSectionRef}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "12px",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <h2
                style={{
                  fontSize: "1rem",
                  fontWeight: 700,
                  color: colors.primary,
                  margin: 0,
                }}
              >
                Patient & Newborn Profile Details
              </h2>
              <span
                style={{
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "#475569",
                }}
              >
                UHID: <strong style={{ color: colors.primary }}>{patientData.uhid}</strong>
              </span>
            </div>

            <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
              <Button
                type="button"
                onClick={() => setShowPatientDetailModal(true)}
                style={{
                  background: "#0891b2",
                  height: "30px",
                  padding: "0 12px",
                  fontSize: "0.78rem",
                  fontWeight: "600",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  color: "#ffffff",
                }}
                title="View full patient & newborn details in modal"
              >
                👁️ View in Modal
              </Button>
              <Button
                type="button"
                onClick={() => setShowPatientModal(true)}
                style={{
                  background: colors.primary,
                  height: "30px",
                  padding: "0 12px",
                  fontSize: "0.78rem",
                  fontWeight: "600",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  color: "#ffffff",
                }}
                title="Search / switch patient using PatientSearchModal"
              >
                🔍 Switch Patient
              </Button>
            </div>
          </div>

          <PatientInfoGrid>
            <InfoBox>
              <span className="label">Patient Name</span>
              <span className="value highlight">
                {patientData.salutation ? `${patientData.salutation} ` : ""}
                {patientData.firstName} {patientData.lastName}
              </span>
            </InfoBox>

            <InfoBox>
              <span className="label">Gender / Age</span>
              <span className="value">
                {patientData.gender || "N/A"} / {patientData.age ?? "N/A"} Yrs
              </span>
            </InfoBox>

            <InfoBox>
              <span className="label">Mobile Phone</span>
              <span className="value">{patientData.mobilePhone || "N/A"}</span>
            </InfoBox>

            <InfoBox>
              <span className="label">Birth Time</span>
              <span className="value badge-time">
                {patientData.birth_time || "N/A"}{" "}
                {patientData.birth_time_am_pm ? `(${patientData.birth_time_am_pm})` : ""}
              </span>
            </InfoBox>

            <InfoBox>
              <span className="label">Birth Weight</span>
              <span className="value highlight">
                {patientData.weight ? `${patientData.weight} kg` : "N/A"}
              </span>
            </InfoBox>

            <InfoBox>
              <span className="label">Mother's UHID No</span>
              <span className="value">
                {patientData.mothers_uhid_no || "N/A"}
              </span>
            </InfoBox>
          </PatientInfoGrid>
        </ContentCard>
      )}

      {/* ── Vaccination Details & Previous History ── */}
      {patientData && (
        <ContentCard>
          <StatusBanner $hasHistory={hasPreviousRecord}>
            {hasPreviousRecord ? (
              <>
                <span>✓ Stored Vaccination History Found:</span> Loaded previous vaccination record. Select vaccines from the dropdown or update the list below.
              </>
            ) : (
              <>
                <span>ℹ New Vaccination Document:</span> Select Vaccination from the dropdown below, set Date and Given status, then add to record.
              </>
            )}
          </StatusBanner>

          <FormRow style={{ marginBottom: "16px" }}>
            <InputWrapper style={{ width: "min(220px, 100%)", flex: "none" }}>
              <Label>Record Entry Date</Label>
              <Input
                type="date"
                value={recordDate}
                disabled={true}
                style={{ background: "#f1f5f9", cursor: "not-allowed", fontWeight: "600" }}
              />
            </InputWrapper>
          </FormRow>

          {/* ── Dropdown Selection Control Area ── */}
          <SelectionCard>
            <h3
              style={{
                fontSize: "0.92rem",
                fontWeight: 700,
                color: colors.primary,
                margin: "0 0 12px 0",
              }}
            >
              Select & Add Vaccination
            </h3>
            <ResponsiveSelectionGrid>
              <InputWrapper className="sel-field-group" style={{ flex: "1 1 280px", minWidth: 0, width: "100%" }}>
                <Label>Select Vaccination *</Label>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", width: "100%" }}>
                  <Select
                    value={selectedVaccineId}
                    onChange={(e) => setSelectedVaccineId(e.target.value)}
                    style={{ flex: "1 1 auto", minWidth: 0, width: "100%" }}
                  >
                    <option value="">-- Choose Vaccination --</option>
                    {vaccineMasters.map((v) => (
                      <option key={v.vaccination_id} value={v.vaccination_id}>
                        {v.vaccination_name} (ID: {v.vaccination_id})
                      </option>
                    ))}
                  </Select>
                  <Button
                    type="button"
                    onClick={handleOpenMasterModal}
                    title="Manage Master Vaccine List (Add / Edit / Delete)"
                    style={{
                      background: colors.primary,
                      color: "#ffffff",
                      width: "36px",
                      height: "36px",
                      padding: 0,
                      fontSize: "1.2rem",
                      fontWeight: "700",
                      borderRadius: "6px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    +
                  </Button>
                </div>
              </InputWrapper>

              <InputWrapper className="sel-field-group" style={{ width: "160px", flex: "0 0 160px" }}>
                <Label>Vaccination Date</Label>
                <Input
                  type="date"
                  value={selectedVaccineDate}
                  onChange={(e) => setSelectedVaccineDate(e.target.value)}
                />
              </InputWrapper>

              <InputWrapper className="sel-field-group" style={{ width: "140px", flex: "0 0 140px" }}>
                <Label>Is Vaccination Given?</Label>
                <div style={{ paddingTop: "2px" }}>
                  <ToggleSwitch
                    value={selectedIsVaccination}
                    onChange={(val) => {
                      setSelectedIsVaccination(val);
                      if (val) {
                        setSelectedVaccineDate(new Date().toISOString().split("T")[0]);
                      }
                    }}
                  />
                </div>
              </InputWrapper>

              <div className="sel-btn-group" style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <Button
                  type="button"
                  onClick={handleAddOrUpdateVaccine}
                  style={{
                    background: colors.primary,
                    height: "36px",
                    padding: "0 20px",
                    fontSize: "0.85rem",
                    fontWeight: "600",
                    marginTop: "auto",
                    whiteSpace: "nowrap",
                  }}
                >
                  + Add / Update to List
                </Button>

                <Button
                  type="button"
                  onClick={handlePopulateAllMasterVaccines}
                  style={{
                    background: "#475569",
                    height: "36px",
                    padding: "0 16px",
                    fontSize: "0.8rem",
                    fontWeight: "600",
                    marginTop: "auto",
                    whiteSpace: "nowrap",
                  }}
                >
                  Populate All Master Vaccines
                </Button>
              </div>
            </ResponsiveSelectionGrid>
          </SelectionCard>

          {/* ── Vaccination List Table ── */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "12px",
            }}
          >
            <h3
              style={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "#334155",
                margin: 0,
              }}
            >
              Selected Vaccination Records ({vaccinationList.length})
            </h3>
          </div>

          <ResponsiveTableWrapper style={{ maxHeight: "420px", overflowY: "auto" }}>
            <Table>
              <thead>
                <Tr>
                  <Th style={{ width: "50px", textAlign: "center" }}>#</Th>
                  <Th className="sticky-patient" style={{ minWidth: "200px" }}>Vaccination Name</Th>
                  <Th style={{ width: "160px" }}>Vaccination Date</Th>
                  <Th style={{ width: "150px", textAlign: "center" }}>Is Vaccination Given?</Th>
                  <Th style={{ width: "140px", textAlign: "center" }}>Status</Th>
                  <Th className="sticky-action" style={{ width: "95px", textAlign: "center" }}>Action</Th>
                </Tr>
              </thead>
              <tbody>
                {vaccinationList.length > 0 ? (
                  vaccinationList.map((item, index) => {
                    const isVaccinated = Boolean(item.is_vaccination && item.vaccinated_date);
                    return (
                      <Tr key={item.vaccination_id || index}>
                        <Td style={{ textAlign: "center", fontWeight: "700", color: "#64748b" }}>
                          {index + 1}
                        </Td>
                        <Td className="sticky-patient">
                          <Select
                            value={item.vaccination_id}
                            onChange={(e) =>
                              handleItemChange(index, "vaccination_id", e.target.value)
                            }
                            style={{ fontSize: "0.85rem", padding: "5px 8px", width: "100%" }}
                          >
                            {vaccineMasters.map((v) => (
                              <option key={v.vaccination_id} value={v.vaccination_id}>
                                {v.vaccination_name}
                              </option>
                            ))}
                          </Select>
                        </Td>
                        <Td>
                          <Input
                            type="date"
                            value={item.vaccination_date || ""}
                            onChange={(e) =>
                              handleItemChange(index, "vaccination_date", e.target.value)
                            }
                            style={{ fontSize: "0.85rem", padding: "5px 8px" }}
                          />
                        </Td>
                        <Td style={{ textAlign: "center" }}>
                          <ToggleSwitch
                            value={item.is_vaccination}
                            onChange={(val) =>
                              handleItemChange(index, "is_vaccination", val)
                            }
                          />
                        </Td>
                        <Td style={{ textAlign: "center" }}>
                          {isVaccinated ? (
                            <StatusChip className="given" title="Vaccination Given">
                              ✓ {item.vaccinated_date}
                            </StatusChip>
                          ) : (
                            <StatusChip className="pending" title="Pending Administration">
                              ⏳ Pending
                            </StatusChip>
                          )}
                        </Td>
                        <Td className="sticky-action" style={{ textAlign: "center" }}>
                          <Button
                            type="button"
                            onClick={() => handleRemoveRow(index)}
                            disabled={isVaccinated}
                            style={{
                              background: isVaccinated ? "#e2e8f0" : "#ef4444",
                              color: isVaccinated ? "#94a3b8" : "#ffffff",
                              cursor: isVaccinated ? "not-allowed" : "pointer",
                              padding: "5px 14px",
                              fontSize: "0.75rem",
                              borderRadius: "4px",
                              opacity: isVaccinated ? 0.6 : 1,
                              border: isVaccinated ? "1px solid #cbd5e1" : "none",
                              margin: "0 auto",
                            }}
                          >
                            Remove
                          </Button>
                        </Td>
                      </Tr>
                    );
                  })
                ) : (
                  <Tr>
                    <Td colSpan={6} style={{ textAlign: "center", color: "#94a3b8", padding: "28px" }}>
                      No vaccination records added yet. Select vaccines from the dropdown above to populate records.
                    </Td>
                  </Tr>
                )}
              </tbody>
            </Table>
          </ResponsiveTableWrapper>

          <ResponsiveActionFooter>
            <Button
              type="button"
              onClick={handleReset}
              disabled={saving}
              style={{
                background: "#64748b",
                height: "40px",
                padding: "0 24px",
                fontSize: "0.92rem",
                fontWeight: "600",
                borderRadius: "8px",
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={saving}
              style={{
                background: colors.primary,
                height: "40px",
                padding: "0 32px",
                fontSize: "0.95rem",
                fontWeight: "700",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(13, 148, 136, 0.3)",
              }}
            >
              {saving ? "Saving Record..." : "Save Vaccination Details"}
            </Button>
          </ResponsiveActionFooter>
        </ContentCard>
      )}

      {/* ── Vaccination Master Management Modal Overlay ── */}
      {showMasterModal && (
        <ModalOverlay onClick={() => setShowMasterModal(false)}>
          <ModalCard onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <h3>Manage Master Vaccination List</h3>
              <CloseBtn onClick={() => setShowMasterModal(false)}>✖</CloseBtn>
            </ModalHeader>

            {/* Add New Master Form */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
              <Input
                type="text"
                placeholder="Enter new vaccine name (e.g. Pneumococcal Booster)"
                value={newMasterName}
                onChange={(e) => setNewMasterName(e.target.value)}
                style={{ flex: 1, fontSize: "0.85rem", padding: "6px 12px" }}
              />
              <Button
                type="button"
                onClick={handleAddMaster}
                disabled={masterLoading}
                style={{
                  background: colors.primary,
                  padding: "0 18px",
                  fontSize: "0.82rem",
                  fontWeight: "600",
                  whiteSpace: "nowrap",
                }}
              >
                + Add Vaccine
              </Button>
            </div>

            {/* Master Vaccines Table */}
            <TableWrapper style={{ maxHeight: "320px", overflowY: "auto" }}>
              <Table>
                <thead>
                  <Tr>
                    <Th style={{ width: "55px", textAlign: "center" }}>ID</Th>
                    <Th style={{ minWidth: "220px" }}>Vaccine Name</Th>
                    <Th style={{ width: "100px", textAlign: "center" }}>Status</Th>
                    <Th style={{ width: "160px", textAlign: "center" }}>Actions</Th>
                  </Tr>
                </thead>
                <tbody>
                  {masterLoading && allMasterList.length === 0 ? (
                    <Tr>
                      <Td colSpan={4} style={{ textAlign: "center", color: "#64748b", padding: "16px" }}>
                        Loading vaccination masters...
                      </Td>
                    </Tr>
                  ) : allMasterList.length > 0 ? (
                    allMasterList.map((m) => (
                      <Tr key={m.vaccination_id}>
                        <Td style={{ textAlign: "center", fontWeight: "700", color: "#64748b" }}>
                          #{m.vaccination_id}
                        </Td>
                        <Td>
                          {editingMasterId === m.vaccination_id ? (
                            <Input
                              type="text"
                              value={editingMasterName}
                              onChange={(e) => setEditingMasterName(e.target.value)}
                              style={{ fontSize: "0.82rem", padding: "4px 8px" }}
                            />
                          ) : (
                            <span style={{ fontWeight: "600", color: m.is_active ? "#1e293b" : "#94a3b8" }}>
                              {m.vaccination_name}
                            </span>
                          )}
                        </Td>
                        <Td style={{ textAlign: "center" }}>
                          {m.is_active ? (
                            <StatusChip className="given">Active</StatusChip>
                          ) : (
                            <StatusChip className="pending">Inactive</StatusChip>
                          )}
                        </Td>
                        <Td style={{ textAlign: "center" }}>
                          {editingMasterId === m.vaccination_id ? (
                            <Button
                              type="button"
                              onClick={() => handleSaveEditMaster(m.vaccination_id)}
                              style={{
                                background: "#16a34a",
                                padding: "4px 10px",
                                fontSize: "0.74rem",
                                marginRight: "4px",
                              }}
                            >
                              Save
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              onClick={() => {
                                setEditingMasterId(m.vaccination_id);
                                setEditingMasterName(m.vaccination_name);
                              }}
                              style={{
                                background: "#0284c7",
                                padding: "4px 10px",
                                fontSize: "0.74rem",
                                marginRight: "4px",
                              }}
                            >
                              Edit
                            </Button>
                          )}

                          <Button
                            type="button"
                            onClick={() => handleToggleMasterStatus(m.vaccination_id, m.is_active)}
                            style={{
                              background: m.is_active ? "#ef4444" : "#22c55e",
                              padding: "4px 10px",
                              fontSize: "0.74rem",
                            }}
                          >
                            {m.is_active ? "Delete" : "Activate"}
                          </Button>
                        </Td>
                      </Tr>
                    ))
                  ) : (
                    <Tr>
                      <Td colSpan={4} style={{ textAlign: "center", color: "#94a3b8", padding: "16px" }}>
                        No vaccination masters found.
                      </Td>
                    </Tr>
                  )}
                </tbody>
              </Table>
            </TableWrapper>
          </ModalCard>
        </ModalOverlay>
      )}

      {/* ── WhatsApp Reminder Confirmation Modal ── */}
      {showReminderModal && (
        <ModalOverlay onClick={() => !sendingReminders && setShowReminderModal(false)}>
          <ModalCard style={{ maxWidth: "780px", width: "92%" }} onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <h3 style={{ margin: 0, color: colors.primary, fontSize: "1.1rem", fontWeight: 700 }}>
                📲 Confirm WhatsApp Vaccination Reminders
              </h3>
              <CloseBtn
                type="button"
                onClick={() => !sendingReminders && setShowReminderModal(false)}
                disabled={sendingReminders}
              >
                ✕
              </CloseBtn>
            </ModalHeader>

            <div style={{ padding: "8px 4px" }}>
              <div
                style={{
                  background: "#f0fdf4",
                  border: "1px solid #bbf7d0",
                  borderRadius: "8px",
                  padding: "10px 14px",
                  marginBottom: "14px",
                  fontSize: "0.84rem",
                  color: "#166534",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                  <div>
                    <strong>Template:</strong> <code>sh_vaccination</code>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <strong>Scheduled Date:</strong>
                    <Input
                      type="date"
                      value={reminderTargetDate}
                      onChange={(e) => {
                        const newDate = e.target.value;
                        setReminderTargetDate(newDate);
                        if (newDate) loadReminderPreviewForDate(newDate);
                      }}
                      style={{ width: "145px", height: "30px", fontSize: "0.8rem", padding: "2px 8px" }}
                    />
                  </div>
                </div>
                <div style={{ marginTop: "6px", fontSize: "0.78rem", color: "#15803d" }}>
                  <em>"Dear {"{1}"}, this is a reminder that your vaccination for {"{2}"} is scheduled for tomorrow {"{3}"}. Kindly visit SHANMUGA HOSPITAL LIMITED..."</em>
                </div>
              </div>

              {previewLoading ? (
                <div style={{ textAlign: "center", padding: "28px", color: "#64748b" }}>
                  Loading reminder preview list...
                </div>
              ) : previewReminders.length > 0 ? (
                <>
                  <p style={{ fontSize: "0.85rem", fontWeight: "600", color: "#334155", marginBottom: "10px" }}>
                    The following {previewReminders.length} patient(s) are scheduled for reminders:
                  </p>
                  <ResponsiveTableWrapper style={{ maxHeight: "300px", overflowY: "auto" }}>
                    <Table style={{ fontSize: "0.82rem" }}>
                      <thead>
                        <Tr>
                          <Th style={{ width: "40px", textAlign: "center" }}>#</Th>
                          <Th style={{ minWidth: "160px" }}>Patient Name</Th>
                          <Th style={{ width: "130px" }}>Mobile Phone</Th>
                          <Th style={{ minWidth: "180px" }}>Vaccination Name(s)</Th>
                          <Th style={{ width: "130px", textAlign: "center" }}>Status</Th>
                        </Tr>
                      </thead>
                      <tbody>
                        {previewReminders.map((p, idx) => (
                          <Tr key={p.uhid || idx}>
                            <Td style={{ textAlign: "center", fontWeight: "700" }}>{idx + 1}</Td>
                            <Td style={{ fontWeight: "700", color: colors.primary }}>
                              {p.patient_name} <br />
                              <span style={{ fontSize: "0.74rem", color: "#64748b" }}>({p.uhid})</span>
                            </Td>
                            <Td style={{ fontWeight: "600", color: "#0f172a" }}>{p.phone || "N/A"}</Td>
                            <Td style={{ color: "#b45309", fontWeight: "600" }}>{p.vaccine_names_str}</Td>
                            <Td style={{ textAlign: "center" }}>
                              {p.already_sent ? (
                                <span
                                  style={{
                                    background: "#fef3c7",
                                    color: "#92400e",
                                    fontSize: "0.72rem",
                                    fontWeight: "700",
                                    padding: "3px 8px",
                                    borderRadius: "10px",
                                    border: "1px solid #fde68a",
                                  }}
                                >
                                  ✔ Already Sent
                                </span>
                              ) : (
                                <span
                                  style={{
                                    background: "#dcfce7",
                                    color: "#15803d",
                                    fontSize: "0.72rem",
                                    fontWeight: "700",
                                    padding: "3px 8px",
                                    borderRadius: "10px",
                                    border: "1px solid #86efac",
                                  }}
                                >
                                  Ready to Send
                                </span>
                              )}
                            </Td>
                          </Tr>
                        ))}
                      </tbody>
                    </Table>
                  </ResponsiveTableWrapper>
                </>
              ) : (
                <div style={{ textAlign: "center", padding: "24px", color: "#94a3b8" }}>
                  No pending vaccination reminders found for {reminderTargetDate}.
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  marginTop: "18px",
                  borderTop: "1px solid #e2e8f0",
                  paddingTop: "14px",
                }}
              >
                <Button
                  type="button"
                  onClick={() => setShowReminderModal(false)}
                  disabled={sendingReminders}
                  style={{ background: "#64748b", height: "36px", padding: "0 18px", fontSize: "0.82rem" }}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleConfirmSendReminders}
                  disabled={
                    sendingReminders ||
                    previewReminders.length === 0 ||
                    previewReminders.every((p) => p.already_sent)
                  }
                  style={{
                    background: "#128c7e",
                    color: "#ffffff",
                    height: "36px",
                    padding: "0 22px",
                    fontSize: "0.82rem",
                    fontWeight: "700",
                  }}
                >
                  {sendingReminders ? "Sending Reminders..." : "📲 Confirm & Send WhatsApp Reminders"}
                </Button>
              </div>
            </div>
          </ModalCard>
        </ModalOverlay>
      )}
      {/* ── Patient Details Modal ── */}
      {showPatientDetailModal && patientData && (
        <ModalOverlay onClick={() => setShowPatientDetailModal(false)}>
          <ModalCard
            style={{ maxWidth: "680px", width: "95%", maxHeight: "90vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <ModalHeader>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <h3 style={{ margin: 0, color: colors.primary, fontSize: "1.1rem", fontWeight: 700 }}>
                  👤 Patient & Newborn Details
                </h3>
                <span
                  style={{
                    background: "#e0f2fe",
                    color: "#0369a1",
                    padding: "3px 10px",
                    borderRadius: "12px",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                  }}
                >
                  UHID: {patientData.uhid}
                </span>
              </div>
              <CloseBtn onClick={() => setShowPatientDetailModal(false)}>✕</CloseBtn>
            </ModalHeader>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {/* Basic Patient Info */}
              <div>
                <h4
                  style={{
                    fontSize: "0.88rem",
                    color: "#0f766e",
                    margin: "0 0 10px 0",
                    fontWeight: 700,
                    borderBottom: "1px solid #e2e8f0",
                    paddingBottom: "4px",
                  }}
                >
                  Patient Profile
                </h4>
                <PatientInfoGrid>
                  <InfoBox>
                    <span className="label">Full Name</span>
                    <span className="value highlight">
                      {patientData.salutation ? `${patientData.salutation} ` : ""}
                      {patientData.firstName || ""} {patientData.lastName || ""}
                    </span>
                  </InfoBox>
                  <InfoBox>
                    <span className="label">UHID</span>
                    <span className="value" style={{ fontWeight: 700, color: colors.primary }}>
                      {patientData.uhid || "N/A"}
                    </span>
                  </InfoBox>
                  <InfoBox>
                    <span className="label">Gender / Age</span>
                    <span className="value">
                      {patientData.gender || "N/A"} / {patientData.age ?? "N/A"} Yrs
                    </span>
                  </InfoBox>
                  <InfoBox>
                    <span className="label">Mobile Phone</span>
                    <span className="value">{patientData.mobilePhone || "N/A"}</span>
                  </InfoBox>
                  {patientData.dob && (
                    <InfoBox>
                      <span className="label">Date of Birth</span>
                      <span className="value">{patientData.dob}</span>
                    </InfoBox>
                  )}
                  {patientData.bloodGroup && (
                    <InfoBox>
                      <span className="label">Blood Group</span>
                      <span className="value">{patientData.bloodGroup}</span>
                    </InfoBox>
                  )}
                </PatientInfoGrid>
              </div>

              {/* Newborn Details */}
              <div>
                <h4
                  style={{
                    fontSize: "0.88rem",
                    color: "#0f766e",
                    margin: "0 0 10px 0",
                    fontWeight: 700,
                    borderBottom: "1px solid #e2e8f0",
                    paddingBottom: "4px",
                  }}
                >
                  Newborn Information
                </h4>
                <PatientInfoGrid>
                  <InfoBox>
                    <span className="label">Birth Time</span>
                    <span className="value badge-time">
                      {patientData.birth_time || "N/A"}{" "}
                      {patientData.birth_time_am_pm ? `(${patientData.birth_time_am_pm})` : ""}
                    </span>
                  </InfoBox>
                  <InfoBox>
                    <span className="label">Birth Weight</span>
                    <span className="value highlight">
                      {patientData.weight ? `${patientData.weight} kg` : "N/A"}
                    </span>
                  </InfoBox>
                  <InfoBox>
                    <span className="label">Mother's UHID</span>
                    <span className="value">{patientData.mothers_uhid_no || "N/A"}</span>
                  </InfoBox>
                </PatientInfoGrid>
              </div>

              {/* Action Footer */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  borderTop: "1px solid #e2e8f0",
                  paddingTop: "12px",
                  marginTop: "8px",
                }}
              >
                <Button
                  type="button"
                  onClick={() => {
                    setShowPatientDetailModal(false);
                    setShowPatientModal(true);
                  }}
                  style={{
                    background: "#0f766e",
                    color: "#ffffff",
                    height: "34px",
                    padding: "0 16px",
                    fontSize: "0.8rem",
                    fontWeight: "600",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  🔍 Search / Switch Patient
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowPatientDetailModal(false)}
                  style={{
                    background: "#64748b",
                    color: "#ffffff",
                    height: "34px",
                    padding: "0 18px",
                    fontSize: "0.8rem",
                  }}
                >
                  Close
                </Button>
              </div>
            </div>
          </ModalCard>
        </ModalOverlay>
      )}

      {/* ── WhatsApp Sent History Modal ── */}
      {whatsappHistoryPatient && (
        <ModalOverlay onClick={() => setWhatsappHistoryPatient(null)}>
          <ModalCard
            style={{ maxWidth: "700px", width: "94%", maxHeight: "88vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <ModalHeader>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <h3 style={{ margin: 0, color: colors.primary, fontSize: "1.06rem", fontWeight: 700 }}>
                  📲 WhatsApp Reminder History
                </h3>
                <span
                  style={{
                    background: "#ecfdf5",
                    color: "#047857",
                    fontSize: "0.76rem",
                    fontWeight: 700,
                    padding: "3px 10px",
                    borderRadius: "999px",
                    border: "1px solid #a7f3d0",
                  }}
                >
                  {whatsappHistoryPatient.whatsapp_sent_count || 0} Total Sent
                </span>
              </div>
              <CloseBtn type="button" onClick={() => setWhatsappHistoryPatient(null)}>
                ✕
              </CloseBtn>
            </ModalHeader>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "8px",
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                padding: "10px 14px",
                marginBottom: "14px",
                fontSize: "0.84rem",
              }}
            >
              <div>
                <strong>Patient:</strong> {whatsappHistoryPatient.patient_name || whatsappHistoryPatient.uhid}{" "}
                <span style={{ color: colors.primary, fontWeight: 700 }}>
                  ({whatsappHistoryPatient.uhid})
                </span>
              </div>
              <div>
                <strong>Mobile:</strong> {whatsappHistoryPatient.mobilePhone || "N/A"}
              </div>
            </div>

            <ResponsiveTableWrapper style={{ maxHeight: "360px" }}>
              <Table style={{ minWidth: "600px" }}>
                <thead>
                  <Tr>
                    <Th style={{ width: "45px", textAlign: "center" }}>#</Th>
                    <Th style={{ width: "185px" }}>Sent Date & Time</Th>
                    <Th style={{ width: "120px" }}>Recipient</Th>
                    <Th style={{ width: "110px" }}>Sent By</Th>
                    <Th style={{ minWidth: "180px" }}>Details</Th>
                  </Tr>
                </thead>
                <tbody>
                  {(whatsappHistoryPatient.whatsapp_history || []).length > 0 ? (
                    whatsappHistoryPatient.whatsapp_history.map((log, idx) => {
                      const isTodayLog = (log.sent_at || "").startsWith(getLocalDateStr());
                      const cleanDetail = (log.details || "").split("Botify Response:")[0].trim();
                      const sentBy = log.created_by || "system";
                      return (
                        <Tr key={`${log.sent_at}-${idx}`}>
                          <Td style={{ textAlign: "center", fontWeight: "700", color: "#64748b" }}>
                            {idx + 1}
                          </Td>
                          <Td style={{ fontWeight: "600", color: "#0f172a", whiteSpace: "nowrap" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              <span>{formatDisplayDateTime(log.sent_at, true)}</span>
                              {isTodayLog && (
                                <span
                                  style={{
                                    background: "#ecfeff",
                                    color: "#0e7490",
                                    border: "1px solid #a5f3fc",
                                    fontSize: "0.66rem",
                                    fontWeight: 700,
                                    padding: "1px 6px",
                                    borderRadius: "999px",
                                  }}
                                >
                                  Today
                                </span>
                              )}
                            </div>
                          </Td>
                          <Td style={{ fontSize: "0.82rem", color: "#334155", whiteSpace: "nowrap" }}>
                            {log.recipient || "N/A"}
                          </Td>
                          <Td style={{ whiteSpace: "nowrap" }}>
                            <span
                              style={{
                                background: sentBy === "system" ? "#f1f5f9" : "#ccfbf1",
                                color: sentBy === "system" ? "#475569" : "#0f766e",
                                border: sentBy === "system" ? "1px solid #cbd5e1" : "1px solid #99f6e4",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                padding: "2px 8px",
                                borderRadius: "999px",
                              }}
                            >
                              {sentBy === "system" ? "🤖 Auto (system)" : `👤 ${sentBy}`}
                            </span>
                          </Td>
                          <Td style={{ fontSize: "0.78rem", color: "#475569" }}>
                            {cleanDetail || log.template_name || "WhatsApp reminder sent"}
                          </Td>
                        </Tr>
                      );
                    })
                  ) : (
                    <Tr>
                      <Td colSpan={5} style={{ textAlign: "center", color: "#94a3b8", padding: "24px" }}>
                        No WhatsApp history found.
                      </Td>
                    </Tr>
                  )}
                </tbody>
              </Table>
            </ResponsiveTableWrapper>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "14px" }}>
              <Button
                type="button"
                onClick={() => setWhatsappHistoryPatient(null)}
                style={{ background: "#64748b", height: "34px", padding: "0 18px", fontSize: "0.82rem" }}
              >
                Close
              </Button>
            </div>
          </ModalCard>
        </ModalOverlay>
      )}

      {/* ── PatientSearchModal for searching UHID / Patient ── */}
      <PatientSearchModal
        isOpen={showPatientModal}
        onClose={() => setShowPatientModal(false)}
        onSelect={handlePatientModalSelect}
        initialQuery={searchUhid}
        mode="uhid"
        title="Search Patient UHID for Vaccination"
      />
    </Container>
  );
};

export default Vaccination;
