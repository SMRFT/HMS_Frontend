import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import styled from "styled-components";
import ReactSelect, { components } from "react-select";
import apiRequest from "../../Auth/apiRequest";
import { toast } from "react-toastify";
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
import PrintModal from "./PrintModal";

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
    ":active": { backgroundColor: "#e0f2fe" },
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
    ":hover": { backgroundColor: "#bae6fd", color: "#0284c7" },
  }),
};

const CheckboxOption = (props) => (
  <components.Option {...props}>
    <div style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
      <input
        type="checkbox"
        checked={props.isSelected}
        onChange={() => null}
        style={{ cursor: "pointer", width: "14px", height: "14px", accentColor: colors.primary }}
      />
      <span>{props.label}</span>
    </div>
  </components.Option>
);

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

const ViewIcon = styled(ActionIcon)`
  color: #7c3aed;
`;

const ConvertBtn = styled(Button)`
  background: ${colors.secondary};
  padding: 3px 10px;
  font-size: 0.72rem;
  &:hover {
    background: #d97706;
  }
`;

// ─── Modal ────────────────────────────────────────────────────────────────────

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
  transition: transform 0.15s, background 0.15s;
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

const StickyActionsTh = styled(Th)`
  position: sticky;
  right: 0;
  z-index: 3;
  background: ${colors.tabBg || "#f1f5f9"};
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
  cursor: pointer;
  transition: transform 0.15s;
  &:hover {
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

const CloseBtn = styled(Button)`
  background: ${colors.textMuted};
  font-size: 0.78rem;
  padding: 5px 14px;
  &:hover {
    background: #475569;
  }
`;

const ActionsModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  padding: 10px 14px;
  border-top: 1px solid ${colors.border};
`;

// ─── Component ────────────────────────────────────────────────────────────────

const EstimateBillsReport = () => {
  // Initialize dates as dayjs objects directly — avoids the race condition
  // where useEffect sets them after the first fetch already fired with "".
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs());
  const [actionsBill, setActionsBill] = useState(null);

  const [filters, setFilters] = useState({
    billType: [],
    doctor: "",
    patientType: "ALL",
    uhid: "",
  });

  const [bills, setBills] = useState([]);
  const [filteredBills, setFilteredBills] = useState([]);
  const [billTypes, setBillTypes] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [billTypeSearch, setBillTypeSearch] = useState("");

  const billTypeOptions = useMemo(() => {
    return billTypes.map((b) => ({
      value: String(b.bill_type),
      label: b.bill_name,
    }));
  }, [billTypes]);

  const doctorOptions = useMemo(() => {
    return [
      { value: "SELF", label: "SELF" },
      ...doctors.map((d) => ({
        value: String(d.employeeId),
        label: d.employeeName,
      })),
    ];
  }, [doctors]);
  const [viewBill, setViewBill] = useState(null);
  const [printJob, setPrintJob] = useState(null);

  const navigate = useNavigate();
  const HMSURL = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

  // ── Fetch metadata once ──────────────────────────────────────────────────────
  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const [btRes, drRes] = await Promise.all([
          apiRequest(`${HMSURL}bill-types/`, "GET"),
          apiRequest(`${HMSURL}doctor_list_diagnostics/`, "GET"),
        ]);
        if (btRes.success) setBillTypes(btRes.data.billTypes || []);
        if (drRes.success) setDoctors(drRes.data);
      } catch {
        toast.error("Failed to load filter options");
      }
    };
    fetchMeta();
  }, [HMSURL]); // eslint-disable-line

  // ── Fetch bills whenever any filter or date changes ──────────────────────────
  // All filtering is done server-side — no client-side filter useEffect needed.
  useEffect(() => {
    const fetchBills = async () => {
      try {
        const qp = new URLSearchParams();

        // Dates — always sent (initialized to today so always valid)
        qp.append("fromDate", fromDate.format("YYYY-MM-DD"));
        qp.append("toDate", toDate.format("YYYY-MM-DD"));

        // Optional filters — only append when set
        // billType is handled client-side (server doesn't support multi-value)
        if (filters.doctor) qp.append("doctor", filters.doctor);
        if (filters.patientType !== "ALL")
          qp.append("patientType", filters.patientType);

        const result = await apiRequest(
          `${HMSURL}get-estimate-billings/?${qp.toString()}`,
          "GET",
        );

        if (result.success) {
          setBills(result.data);
          setFilteredBills(result.data);
        } else {
          toast.error(result.error || "Failed to fetch estimate bills");
          setBills([]);
        }
      } catch {
        toast.error("An unexpected error occurred");
        setBills([]);
      }
    };

    fetchBills();
  }, [filters.doctor, fromDate, toDate, HMSURL]); // eslint-disable-line

  // ── Client-side filtering: patientType, billType, unified search ─────────────
  useEffect(() => {
    const term = searchTerm.trim().toLowerCase();
    const tokens = term ? term.split(/\s+/).filter(Boolean) : [];

    setFilteredBills(
      bills.filter((bill) => {
        if (filters.patientType === "IP" && !(bill.uhid && bill.ipNumber)) return false;
        if (filters.patientType === "OP" && !(bill.uhid && !bill.ipNumber)) return false;

        if (term) {
          const fullName = [bill.salutation, bill.firstName, bill.middleName, bill.lastName]
            .filter(Boolean).join(" ").toLowerCase();
          const uhid = String(bill.uhid || "").toLowerCase();
          const ipNo = String(bill.ipNumber || "").toLowerCase();
          const estBillNo = String(bill.EstBillNo || "").toLowerCase();
          const matchesIdOrBill = uhid.includes(term) || ipNo.includes(term) || estBillNo.includes(term);
          const matchesName = tokens.length > 0 && tokens.every((t) => fullName.includes(t));
          if (!matchesIdOrBill && !matchesName) return false;
        }

        if (Array.isArray(filters.billType) && filters.billType.length > 0) {
          const bt = String(bill.bill_type ?? "");
          if (!filters.billType.map(String).includes(bt)) return false;
        }

        return true;
      }),
    );
  }, [bills, filters.patientType, filters.billType, searchTerm]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (date, type) => {
    if (!date) return;
    type === "from" ? setFromDate(date) : setToDate(date);
  };

  // ── Helpers ──────────────────────────────────────────────────────────────────

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "";
    const normalized =
      dateStr.endsWith("Z") || dateStr.includes("+") ? dateStr : dateStr + "Z";
    return new Date(normalized)
      .toLocaleString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      })
      .toUpperCase();
  };

  const fmtName = (s, f, m, l) =>
    `${s || ""} ${f || ""} ${m ? m + " " : ""}${l || ""}`.trim();

  // ── Print ─────────────────────────────────────────────────────────────────────
  const handlePrint = (bill) => {
    const raw = bill.EstBillDate || "";
    const normalized = raw.endsWith("Z") || raw.includes("+") ? raw : raw + "Z";
    const d = normalized ? new Date(normalized) : null;
    const pad = (n) => String(n).padStart(2, "0");
    const dateOnly = d
      ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
      : "";
    const timeOnly = d
      ? `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
      : "";

    setPrintJob({
      bill: {
        ...bill,
        investBillDate: dateOnly,
        EstBillDate: dateOnly,
        time: timeOnly,
        firstName: [bill.firstName, bill.middleName].filter(Boolean).join(" "),
        ageType: bill.age_type || bill.ageType || "Y",
        billType: bill.bill_name || bill.billType || "",
        item: Array.isArray(bill.item) ? bill.item : [],
      },
      isEstimate: true,
    });
  };

  const handleConvert = (bill) => {
    navigate("/InvestigationBilling", { state: { patientData: bill } });
  };

  // ─── JSX ──────────────────────────────────────────────────────────────────────

  return (
    <PageContainer>
      <HeaderContainer>
        <PageTitle>📊 Estimate Bills</PageTitle>
        <BackButton onClick={() => navigate("/InvestigationBilling")}>
          ← Back to Billing
        </BackButton>
      </HeaderContainer>

      <ContentCard>
        <FilterGrid>
          <InputWrapper>
            <Label>From Date</Label>
            <StyledDatePicker
              value={fromDate}
              onChange={(d) => handleDateChange(d, "from")}
              format="DD-MM-YYYY"
              allowClear={false}
            />
          </InputWrapper>

          <InputWrapper>
            <Label>To Date</Label>
            <StyledDatePicker
              value={toDate}
              onChange={(d) => handleDateChange(d, "to")}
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
                if (action === "input-change") setBillTypeSearch(newVal);
                else if (action === "menu-close") setBillTypeSearch("");
              }}
              components={{ Option: CheckboxOption }}
              placeholder="Select Bill Type(s)"
              options={billTypeOptions}
              value={
                Array.isArray(filters.billType) && filters.billType.length > 0
                  ? billTypeOptions.filter((o) => filters.billType.includes(o.value))
                  : []
              }
              onChange={(selected, actionMeta) => {
                setFilters((prev) => ({
                  ...prev,
                  billType: selected ? selected.map((o) => o.value) : [],
                }));
                if (actionMeta?.action === "clear") setBillTypeSearch("");
              }}
              styles={multiSearchableSelectStyles}
              menuPortalTarget={typeof document !== "undefined" ? document.body : null}
            />
          </InputWrapper>

          <InputWrapper>
            <Label>Doctor</Label>
            <ReactSelect
              isClearable
              isSearchable
              placeholder="Select Doctor"
              options={doctorOptions}
              value={
                filters.doctor
                  ? doctorOptions.find((o) => o.value === String(filters.doctor)) || null
                  : null
              }
              onChange={(selected) => {
                setFilters((prev) => ({
                  ...prev,
                  doctor: selected ? selected.value : "",
                }));
              }}
              styles={searchableSelectStyles}
              menuPortalTarget={typeof document !== "undefined" ? document.body : null}
            />
          </InputWrapper>

          <InputWrapper style={{ gridColumn: "span 2" }}>
            <Label>Search (UHID / IP / Patient / Bill No)</Label>
            <Input
              type="text"
              name="search"
              placeholder="Search by UHID, IP Number, Patient Name, Est. Bill No..."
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

        {filteredBills.length > 0 ? (
          <TableWrapper>
            <Table>
              <thead>
                <tr>
                  <Th>Sl.No</Th>
                  <Th>Date / Time</Th>
                  <Th>Est.Bill No</Th>
                  <Th>UHID</Th>
                  <Th>IP No</Th>
                  <Th>Patient Name</Th>
                  <Th>Age</Th>
                  <Th>Room No</Th>
                  <Th>Bill Type</Th>
                  <Th>Estimate Amount</Th>
                  <Th>Doctor</Th>
                  <Th>Billed By</Th>
                  <StickyActionsTh>Actions</StickyActionsTh>
                </tr>
              </thead>
              <tbody>
                {filteredBills.map((bill, index) => (
                  <Tr key={index}>
                    <Td>{index + 1}</Td>
                    <Td>{formatDateTime(bill.EstBillDate)}</Td>
                    <Td>{bill.EstBillNo}</Td>
                    <Td>{bill.uhid}</Td>
                    <Td>{bill.ipNumber}</Td>
                    <Td>
                      {fmtName(
                        bill.salutation,
                        bill.firstName,
                        bill.middleName,
                        bill.lastName,
                      )}
                    </Td>
                    <Td>
                      {bill.age && bill.age_type
                        ? `${bill.age}/${bill.age_type}`
                        : "-"}
                    </Td>
                    <Td>{bill.roomNo}</Td>
                    <Td>{bill.bill_name}</Td>
                    <Td>₹ {bill.finalPrice}</Td>
                    <Td>{bill.doctorName}</Td>
                    <Td>{bill.created_by}</Td>
                    <StickyActionsTd>
                      <ActionsEyeBtn
                        type="button"
                        title="View Actions"
                        onClick={() => setActionsBill(bill)}
                      >
                        <EyeSVG />
                      </ActionsEyeBtn>
                    </StickyActionsTd>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </TableWrapper>
        ) : (
          <EmptyState>
            <p>No matching records found</p>
          </EmptyState>
        )}
      </ContentCard>
      {/* ── Actions Modal (eye icon) ── */}
      {actionsBill && (() => {
        const b = actionsBill;
        const close = () => setActionsBill(null);
        const run = (fn) => {
          close();
          fn(b);
        };

        const tiles = [
          {
            key: "print",
            icon: <PrintSVG />,
            title: "Print Estimate",
            sub: "Print or export PDF",
            theme: { bg: "#f0f9ff", border: "#bae6fd", color: "#0369a1", iconBg: "rgba(2,132,199,0.15)" },
            onClick: () => run(handlePrint),
          },
          {
            key: "items",
            icon: "👁",
            title: "View Items",
            sub: "See estimated investigations",
            theme: { bg: "#f5f3ff", border: "#ddd6fe", color: "#6d28d9", iconBg: "rgba(124,58,237,0.15)" },
            onClick: () => run(setViewBill),
          },
          {
            key: "convert",
            icon: "🔄",
            title: "Convert to Bill",
            sub: "Open in Investigation Billing",
            theme: { bg: "#fffbeb", border: "#fde68a", color: "#b45309", iconBg: "rgba(245,158,11,0.18)" },
            onClick: () => run(handleConvert),
          },
        ];

        return (
          <ModalOverlay onClick={close}>
            <ModalBox style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
              <ModalHeader>
                <ModalTitle>👁 Estimate Actions — {b.EstBillNo}</ModalTitle>
                <ModalClose onClick={close}>✕</ModalClose>
              </ModalHeader>

              <ModalBody>
                <ActionsInfoCard>
                  <strong style={{ fontSize: "0.9rem", color: colors.textMain }}>
                    {fmtName(b.salutation, b.firstName, b.middleName, b.lastName) || "Patient"}
                  </strong>
                  <ActionsInfoGrid>
                    <div>
                      <InfoLabel>Estimate No</InfoLabel>
                      <strong>{b.EstBillNo}</strong>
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
                      <strong style={{ color: colors.primary }}>₹ {b.finalPrice}</strong>
                    </div>
                    <div>
                      <InfoLabel>Date</InfoLabel>
                      <strong>{formatDateTime(b.EstBillDate)}</strong>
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
                      onClick={t.onClick}
                      $bg={t.theme.bg}
                      $border={t.theme.border}
                      $color={t.theme.color}
                    >
                      <ActionTileIcon $bg={t.theme.iconBg} $color={t.theme.color}>
                        {t.icon}
                      </ActionTileIcon>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "0.82rem" }}>{t.title}</div>
                        <div style={{ fontSize: "0.68rem", color: "#64748b", marginTop: 2 }}>
                          {t.sub}
                        </div>
                      </div>
                    </ActionTile>
                  ))}
                </ActionsGrid>
              </ModalBody>

              <ActionsModalFooter>
                <CloseBtn type="button" onClick={close}>
                  Close
                </CloseBtn>
              </ActionsModalFooter>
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
                🔬 Items — Estimate No: {viewBill.EstBillNo}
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
                  {Array.isArray(viewBill.item) && viewBill.item.length > 0 ? (
                    viewBill.item.map((item, idx) => (
                      <tr key={idx}>
                        <ModalTd>{idx + 1}</ModalTd>
                        <ModalTd>{item.itemName}</ModalTd>
                        <ModalTd>{item.quantity || 1}</ModalTd>
                        <ModalTd>₹ {parseFloat(item.price).toFixed(2)}</ModalTd>
                        <ModalTd>
                          ₹{" "}
                          {(
                            parseFloat(item.price) *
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
                  )}
                </tbody>
              </ModalTable>
              <ModalTotalRow>
                <span>
                  Total: ₹ {parseFloat(viewBill.total || 0).toFixed(2)}
                </span>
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
      {printJob && (
        <PrintModal
          bill={printJob.bill}
          doctors={doctors}
          isEstimate={printJob.isEstimate}
          onClose={() => setPrintJob(null)}
        />
      )}
    </PageContainer>
  );
};

export default EstimateBillsReport;
