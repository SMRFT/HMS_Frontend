import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Modal, DatePicker, Button } from "antd";
import dayjs from "dayjs";
import styled from "styled-components";
import apiRequest from "../../Auth/apiRequest";
import { fetchMyReportPermissions } from "../../Auth/reportConfigApi";
import {
  Users,
  FileText,
  IndianRupee,
  Search,
  Baby,
  LogOut,
  UserPlus,
  UserCheck,
  BedDouble,
  History,
  ShieldCheck,
  ArrowRight,
  Activity,
  Wallet,
  Pill,
  Inbox,
} from "lucide-react";
import {
  colors,
  PageWrapper,
  fadeIn,
  FormRow,
  InputWrapper,
  Label,
  Select,
} from "../GlobalStyles";
import A4MultiPageViewer from "./A4MultiPageViewer";
import FrontOfficeReportTable from "./FrontOfficeReportTable";
import { fetchCachedOutlets, cachedApiRequest } from "../MasterAccounts/masterAccountsHelper";

// ─── STYLED COMPONENTS (Matching Accounts Reports / ReportsDashboard) ─────────

const Container = styled(PageWrapper)`
  min-height: 100vh;
  padding: 24px;
`;

const Header = styled.div`
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  animation: ${fadeIn} 0.5s ease-out;

  .title-section {
    h1 {
      font-size: 1.875rem;
      font-weight: 800;
      color: ${colors.textMain};
      margin: 0;
      letter-spacing: -0.025em;
    }
    p {
      color: ${colors.textMuted};
      margin-top: 4px;
      font-size: 1rem;
    }
  }
`;

const SearchBox = styled.div`
  position: relative;
  width: 320px;
  max-width: 100%;

  svg {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: ${colors.textMuted};
  }

  input {
    width: 100%;
    height: 44px;
    border-radius: 12px;
    border: 1px solid ${colors.border};
    background: ${colors.surface};
    padding: 0 14px 0 40px;
    font-size: 0.9rem;
    font-weight: 500;
    color: ${colors.textMain};
    transition: all 0.2s ease;

    &:focus {
      outline: none;
      border-color: ${colors.primary};
      box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.1);
    }
  }

  @media (max-width: 640px) {
    width: 100%;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
  animation: ${fadeIn} 0.6s ease-out;
`;

const ReportCard = styled.div`
  background: ${colors.surface};
  border-radius: 12px;
  padding: 20px;
  border: 1px solid ${colors.border};
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 16px;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 4px;
    background: ${(props) => props.color || colors.primary};
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    border-color: ${(props) => props.color || colors.primary};

    &::before {
      opacity: 1;
    }

    .icon-wrapper {
      background: ${colors.tabBg};
      color: ${colors.primary};
      transform: scale(1.1);
    }

    .arrow-icon {
      transform: translateX(5px);
      opacity: 1;
    }
  }

  .card-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  .kpi-pill {
    font-size: 0.72rem;
    font-weight: 700;
    padding: 3px 9px;
    border-radius: 999px;
    background: #f1f5f9;
    color: #334155;
  }

  .icon-wrapper {
    width: 48px;
    height: 48px;
    border-radius: 14px;
    background: ${colors.background};
    color: ${colors.textMuted};
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;
  }

  .content {
    h3 {
      font-size: 1.125rem;
      font-weight: 700;
      color: ${colors.textMain};
      margin: 0;
    }
    p {
      font-size: 0.875rem;
      color: ${colors.textMuted};
      margin-top: 6px;
      line-height: 1.5;
    }
  }

  .footer {
    margin-top: auto;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .view-text {
      font-size: 0.875rem;
      font-weight: 600;
      color: ${(props) => props.color || colors.primary};
    }

    .arrow-icon {
      color: ${(props) => props.color || colors.primary};
      opacity: 0.5;
      transition: all 0.3s ease;
    }
  }
`;

const NoResults = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  text-align: center;
  color: ${colors.textMuted};
  grid-column: 1 / -1;

  svg { margin-bottom: 14px; opacity: 0.5; }
  .title { font-weight: 700; color: ${colors.textMain}; font-size: 1.05rem; margin-bottom: 6px; }
  .sub { font-size: 0.88rem; }
`;

const StyledModal = styled(Modal)`
  .ant-modal-content {
    border-radius: 24px;
    overflow: hidden;
    padding: 0;
  }
  .ant-modal-header {
    padding: 24px 32px;
    border-bottom: 1px solid ${colors.background};
    margin: 0;
  }
  .ant-modal-title {
    font-size: 1.25rem;
    font-weight: 800;
    color: ${colors.textMain};
  }
  .ant-modal-body {
    padding: 32px;
  }
  .ant-modal-footer {
    padding: 20px 32px;
    border-top: 1px solid ${colors.background};
  }
`;

const ReportModal = styled(Modal)`
  .ant-modal-content {
    border-radius: 6px;
    padding: 0;
    overflow: hidden;
    background: #323639;
    box-shadow: 0 12px 48px rgba(0, 0, 0, 0.45);
    border: 1px solid #1e293b;
  }
  .ant-modal-body {
    padding: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: ${(props) => (props.$isMaximized ? "96vh" : "88vh")};
  }
`;

const PresetRow = styled.div`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 16px;
`;

const PresetChip = styled.button`
  border: 1px solid ${(p) => (p.$active ? colors.primary : "#cbd5e1")};
  background: ${(p) => (p.$active ? colors.primary : "#f8fafc")};
  color: ${(p) => (p.$active ? "#fff" : "#475569")};
  border-radius: 8px;
  padding: 5px 12px;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
`;

// ─── MAIN FRONT OFFICE REPORTS HUB ────────────────────────────────────────────

const FrontOfficeReports = () => {
  const navigate = useNavigate();
  const HMS_BASE_URL = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);
  const [isConfigModalVisible, setIsConfigModalVisible] = useState(false);
  const [isReportModalVisible, setIsReportModalVisible] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  const [datePreset, setDatePreset] = useState("today");
  const [dateRange, setDateRange] = useState([dayjs().startOf("day"), dayjs().endOf("day")]);
  const [selectedDoctor, setSelectedDoctor] = useState("all");
  const [visitTypeFilter, setVisitTypeFilter] = useState("all");
  const [deptTypeFilter, setDeptTypeFilter] = useState("all");
  const [patientCategoryFilter, setPatientCategoryFilter] = useState("all");
  const [itemFilter, setItemFilter] = useState("all");
  const [availableItems, setAvailableItems] = useState([]);
  const [patientTypeFilter, setPatientTypeFilter] = useState("all");
  const [companyFilter, setCompanyFilter] = useState("all");
  const [availableCompanies, setAvailableCompanies] = useState([]);
  const [streamFilter, setStreamFilter] = useState("all");
  const [paymentModeFilter, setPaymentModeFilter] = useState("all");
  const [billTypeFilter, setBillTypeFilter] = useState("all");
  const [availableBillTypes, setAvailableBillTypes] = useState([]);
  const [outletsList, setOutletsList] = useState([]);
  const [selectedOutlet, setSelectedOutlet] = useState("all");
  const [billTypesList, setBillTypesList] = useState([]);

  const [doctors, setDoctors] = useState([]);
  const [summaryData, setSummaryData] = useState({});
  const [userReportPerms, setUserReportPerms] = useState({});
  const [hasCustomConfig, setHasCustomConfig] = useState(false);

  useEffect(() => {
    const loadUserPermissions = async () => {
      const empId =
        localStorage.getItem("employeeId") ||
        localStorage.getItem("user_id") ||
        localStorage.getItem("auth-user-id");
      if (!empId) return;
      try {
        const res = await fetchMyReportPermissions(empId);
        if (res && res.success) {
          setUserReportPerms(res.report_permissions || {});
          setHasCustomConfig(Boolean(res.has_custom_config));
        }
      } catch (err) {
        console.error("Error loading user report permissions:", err);
      }
    };
    loadUserPermissions();
  }, []);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await apiRequest(`${HMS_BASE_URL}doctor_list_diagnostics/`, "GET");
        if (res.success && Array.isArray(res.data)) setDoctors(res.data);
      } catch (err) {
        console.error("Error fetching doctors:", err);
      }
    };
    fetchDoctors();
  }, [HMS_BASE_URL]);

  useEffect(() => {
    const fetchOutletsAndBillTypes = async () => {
      try {
        const data = await fetchCachedOutlets(HMS_BASE_URL);
        if (Array.isArray(data)) setOutletsList(data);
      } catch (e) { }
      try {
        const res = await cachedApiRequest(`${HMS_BASE_URL}bill-types_get/`, "GET");
        const recs = res?.records || res?.data?.records || res?.data;
        if (Array.isArray(recs)) setBillTypesList(recs);
      } catch (e) { }
    };
    fetchOutletsAndBillTypes();
  }, [HMS_BASE_URL]);

  const fetchSummary = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        report_type: "summary",
        start_date: dayjs().startOf("month").format("YYYY-MM-DD"),
        end_date: dayjs().format("YYYY-MM-DD"),
      });
      const res = await apiRequest(`${HMS_BASE_URL}front-office-reports/?${params.toString()}`, "GET");
      if (res.success && res.data) {
        setSummaryData(res.data.data || res.data);
      }
    } catch (err) {
      console.error("Summary fetch error:", err);
    }
  }, [HMS_BASE_URL]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const handlePresetChange = (preset) => {
    setDatePreset(preset);
    let start = dayjs().startOf("day");
    let end = dayjs().endOf("day");
    if (preset === "yesterday") {
      start = dayjs().subtract(1, "day").startOf("day");
      end = dayjs().subtract(1, "day").endOf("day");
    } else if (preset === "last7Days") {
      start = dayjs().subtract(6, "days").startOf("day");
    } else if (preset === "thisMonth") {
      start = dayjs().startOf("month");
    }
    setDateRange([start, end]);
  };

  const reportCards = useMemo(
    () => [
      {
        id: "daily_investigation_count",
        title: "Daily Investigation Count",
        description: "Date-wise Lab, Radiology & Diagnostics test counts with Cash & Credit totals",
        icon: <Activity size={24} />,
        color: "#0d9488",
        kpiKey: "total_investigations",
        path: "/DailyInvestigationCount",
        permission: "HMS-RPT-DAILY-INVESTIGATION",
        allowWithHubAccess: true,
        hasDeptFilter: true,
      },
      {
        id: "investigation_patient_register",
        title: "Investigation Patient Register",
        description: "Item-wise patient investigation list with Number, Address, Location, Phone, Item Name & Bill Date",
        icon: <FileText size={24} />,
        color: "#0f766e",
        kpiKey: "total_investigations",
        path: "/InvestigationPatientRegister",
        permission: "HMS-RPT-INVESTIGATION-PATIENT-REGISTER",
        allowWithHubAccess: true,
        hasDeptFilter: true,
        hasPatientCategoryFilter: true,
        hasBillTypeFilter: true,
        hasItemFilter: true,
      },
      {
        id: "cash_and_credit_records",
        title: "Cash & Credit Records",
        description: "Bill-wise Cash vs. Credit (Card, UPI, Insurance) records across OP, Investigations & Pharmacy",
        icon: <Wallet size={24} />,
        color: "#7c3aed",
        kpiKey: "total_cash_collection",
        isCurrency: true,
        path: "/CashAndCreditRecords",
        permission: "HMS-RPT-CASH-CREDIT-RECORDS",
        allowWithHubAccess: true,
        hasOutletFilter: true,
        hasBillTypeFilter: true,
        hasPaymentModeFilter: true,
      },
      {
        id: "op_pharmacy_bills",
        title: "OP Pharmacy Bills",
        description: "Complete OP Pharmacy billing register with payment mode, discount, GST & net sales",
        icon: <Pill size={24} />,
        color: "#0284c7",
        kpiKey: "total_op_pharmacy_bills",
        path: "/OPPharmacyBills",
        permission: "HMS-RPT-OP-PHARMACY-BILLS",
        allowWithHubAccess: true,
        hasOutletFilter: true,
        hasBillTypeFilter: true,
        hasPaymentModeFilter: true,
      },
      {
        id: "op_patients",
        title: "OP Patient Register",
        description: "Outpatient registrations, doctors, visit classification & fee collection",
        icon: <Users size={24} />,
        color: colors.primary,
        kpiKey: "total_op",
        path: "/OPPatientRegister",
        permission: "HMS-RPT-OP-PATIENTS",
        hasDoctorFilter: true,
        hasVisitTypeFilter: true,
        hasPatientTypeFilter: true,
        hasCompanyFilter: true,
      },
      {
        id: "referred_patients",
        title: "Referred Patients",
        description: "Patients referred by outside doctors, clinics, and partner hospitals",
        icon: <UserPlus size={24} />,
        color: "#2563eb",
        kpiKey: "total_referred",
        path: "/ReferredPatientsReport",
        permission: "HMS-RPT-REFERRED-PATIENTS",
        hasDoctorFilter: true,
        hasVisitTypeFilter: true,
        hasPatientTypeFilter: true,
        hasCompanyFilter: true,
      },
      {
        id: "admission_register",
        title: "Admission Register",
        description: "Detailed inpatient admissions log with room, bed, and admitting consultant",
        icon: <FileText size={24} />,
        color: "#7c3aed",
        kpiKey: "total_admissions",
        path: "/AdmissionRegister",
        permission: "HMS-RPT-ADMISSION-REGISTER",
        hasDoctorFilter: true,
        hasPatientTypeFilter: true,
        hasCompanyFilter: true,
      },
      {
        id: "doctor_wise_admission",
        title: "Doctor Admissions",
        description: "IP admissions grouped and filtered by primary consulting doctor",
        icon: <UserCheck size={24} />,
        color: "#0284c7",
        kpiKey: "total_admissions",
        path: "/DoctorWiseAdmission",
        permission: "HMS-RPT-DOCTOR-WISE-ADMISSION",
        hasDoctorFilter: true,
        hasPatientTypeFilter: true,
        hasCompanyFilter: true,
      },
      {
        id: "discharge_register",
        title: "Discharge Register",
        description: "Discharged IP patients with mobile number, bill number, doctor & amount",
        icon: <LogOut size={24} />,
        color: "#e11d48",
        kpiKey: "total_discharges",
        path: "/DischargeRegister",
        permission: "HMS-RPT-DISCHARGE-REGISTER",
        hasDoctorFilter: true,
        hasPatientTypeFilter: true,
        hasCompanyFilter: true,
      },
      {
        id: "doctor_wise_ip_collection",
        title: "Doctor IP Collection",
        description: "Total inpatient billing revenue grouped by treating doctors",
        icon: <IndianRupee size={24} />,
        color: "#059669",
        kpiKey: "total_ip_collection",
        isCurrency: true,
        path: "/DoctorWiseIPCollection",
        permission: "HMS-RPT-DOCTOR-WISE-IP-COLLECTION",
        hasDoctorFilter: true,
      },
      {
        id: "new_born_babies",
        title: "New Born Babies",
        description: "Hospital birth registry with baby UHID, mother UHID, weight & pediatrician",
        icon: <Baby size={24} />,
        color: "#db2777",
        kpiKey: "total_newborns",
        path: "/NewBornBabiesReport",
        permission: "HMS-RPT-NEWBORN-BABIES",
      },
      {
        id: "room_occupancy",
        title: "Live Room Occupancy",
        description: "Real-time bed and room occupancy status across all hospital wards",
        icon: <BedDouble size={24} />,
        color: "#d97706",
        isExternal: true,
        path: "/RoomOccupencyReport",
        permission: "HMS-RPT-ROOM-OCCUPANCY",
      },
      {
        id: "pre_day_room_occupancy",
        title: "Previous Day Occupancy",
        description: "Historical snapshot of ward, room, and bed occupancy of previous days",
        icon: <History size={24} />,
        color: "#6366f1",
        isExternal: true,
        path: "/PreDayRoomOccupancyReport",
        permission: "HMS-RPT-PRE-DAY-ROOM-OCCUPANCY",
      },
      {
        id: "insurance_credit_report",
        title: "Insurance & Credit",
        description: "Corporate credit, TPA claims, and insurance billing reconciliation",
        icon: <ShieldCheck size={24} />,
        color: "#0891b2",
        isExternal: true,
        path: "/InsuranceCreditReport",
        permission: "HMS-RPT-INSURANCE-CREDIT",
      },
    ],
    []
  );

  const visibleCards = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return reportCards.filter((card) => {
      if (hasCustomConfig && userReportPerms && typeof userReportPerms === "object") {
        const hasHubAccess = Boolean(
          userReportPerms["/FrontOfficeReports"] ||
          userReportPerms["HMS-RPT-FRONT-OFFICE"]
        );
        const isAllowed = Boolean(
          userReportPerms[card.id] ||
          userReportPerms[card.title] ||
          userReportPerms[card.permission] ||
          userReportPerms[card.path] ||
          userReportPerms[`/${card.id}`] ||
          (card.allowWithHubAccess && hasHubAccess)
        );
        if (!isAllowed) return false;
      }
      if (!q) return true;
      return (
        card.title.toLowerCase().includes(q) ||
        card.description.toLowerCase().includes(q)
      );
    });
  }, [reportCards, hasCustomConfig, userReportPerms, searchQuery]);

  const handleCardClick = (card) => {
    if (card.isExternal && card.path) {
      navigate(card.path);
      return;
    }
    setSelectedReport(card);
    setSelectedDoctor("all");
    setVisitTypeFilter("all");
    setDeptTypeFilter("all");
    setPatientCategoryFilter("all");
    setItemFilter("all");
    setAvailableItems([]);
    setPatientTypeFilter("all");
    setCompanyFilter("all");
    setAvailableCompanies([]);
    setStreamFilter("all");
    setPaymentModeFilter("all");
    setBillTypeFilter("all");
    setAvailableBillTypes([]);
    setSelectedOutlet("all");
    setIsConfigModalVisible(true);
  };

  const handleGenerateReport = () => {
    setIsConfigModalVisible(false);
    setIsReportModalVisible(true);
  };

  const closeModal = () => {
    setIsConfigModalVisible(false);
    setIsReportModalVisible(false);
    setIsMaximized(false);
  };

  return (
    <Container>
      <Header>
        <div className="title-section">
          <h1>Front Office &amp; Operations Reports</h1>
          <p>
            Comprehensive OP/IP registers, daily investigation counts, cash &amp; credit records, and OP pharmacy billing
          </p>
        </div>
        <SearchBox>
          <Search size={18} />
          <input
            type="text"
            placeholder="Search front office reports..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </SearchBox>
      </Header>

      <Grid>
        {visibleCards.length === 0 ? (
          <NoResults>
            <Inbox size={44} />
            <div className="title">No matching reports</div>
            <div className="sub">Try a different search keyword.</div>
          </NoResults>
        ) : (
          visibleCards.map((card) => {
            const rawVal = card.kpiKey ? summaryData?.[card.kpiKey] : undefined;
            const kpiBadge =
              rawVal !== undefined
                ? card.isCurrency
                  ? `₹${Number(rawVal || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`
                  : `${Number(rawVal || 0).toLocaleString("en-IN")}`
                : null;

            return (
              <ReportCard
                key={card.id}
                color={card.color}
                onClick={() => handleCardClick(card)}
              >
                <div className="card-top">
                  <div className="icon-wrapper">{card.icon}</div>
                  {kpiBadge !== null && (
                    <span className="kpi-pill" title="This Month">
                      {kpiBadge}
                    </span>
                  )}
                </div>
                <div className="content">
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
                <div className="footer">
                  <span className="view-text">View Report</span>
                  <ArrowRight size={18} className="arrow-icon" />
                </div>
              </ReportCard>
            );
          })
        )}
      </Grid>

      {/* ── Date & Filter Configuration Modal (Accounts Style) ── */}
      <StyledModal
        title={`Configure ${selectedReport?.title || "Report"}`}
        open={isConfigModalVisible}
        onCancel={closeModal}
        footer={[
          <Button key="back" onClick={closeModal} style={{ borderRadius: "8px" }}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            onClick={handleGenerateReport}
            style={{
              borderRadius: "8px",
              background: selectedReport?.color || colors.primary,
              borderColor: selectedReport?.color || colors.primary,
            }}
          >
            View Report
          </Button>,
        ]}
        centered
        width={520}
        closable={false}
      >
        <PresetRow>
          {[
            { id: "today", label: "Today" },
            { id: "yesterday", label: "Yesterday" },
            { id: "last7Days", label: "Last 7 Days" },
            { id: "thisMonth", label: "This Month" },
          ].map((p) => (
            <PresetChip
              key={p.id}
              type="button"
              $active={datePreset === p.id}
              onClick={() => handlePresetChange(p.id)}
            >
              {p.label}
            </PresetChip>
          ))}
        </PresetRow>

        <FormRow>
          <InputWrapper>
            <Label>From Date</Label>
            <DatePicker
              value={dateRange[0]}
              onChange={(date) => date && setDateRange([date, dateRange[1]])}
              format="DD/MM/YYYY"
              allowClear={false}
              style={{ width: "100%", borderRadius: "8px", padding: "10px 12px" }}
            />
          </InputWrapper>
          <InputWrapper>
            <Label>To Date</Label>
            <DatePicker
              value={dateRange[1]}
              onChange={(date) => date && setDateRange([dateRange[0], date])}
              format="DD/MM/YYYY"
              allowClear={false}
              style={{ width: "100%", borderRadius: "8px", padding: "10px 12px" }}
            />
          </InputWrapper>
        </FormRow>

        {selectedReport?.hasDoctorFilter && (
          <FormRow style={{ marginTop: 14 }}>
            <InputWrapper style={{ width: "100%" }}>
              <Label>Doctor</Label>
              <Select
                value={selectedDoctor}
                onChange={(e) => setSelectedDoctor(e.target.value)}
                style={{ width: "100%", borderRadius: "8px", height: "42px" }}
              >
                <option value="all">All Doctors</option>
                {doctors.map((d, idx) => (
                  <option key={d.employeeId || idx} value={d.employeeName || d.employeeId}>
                    {d.employeeName || d.employeeId}
                  </option>
                ))}
              </Select>
            </InputWrapper>
          </FormRow>
        )}

        {selectedReport?.hasVisitTypeFilter && (
          <FormRow style={{ marginTop: 14 }}>
            <InputWrapper style={{ width: "100%" }}>
              <Label>Visit Type</Label>
              <Select
                value={visitTypeFilter}
                onChange={(e) => setVisitTypeFilter(e.target.value)}
                style={{ width: "100%", borderRadius: "8px", height: "42px" }}
              >
                <option value="all">All Visits (New &amp; Renew)</option>
                <option value="new">New Visits Only</option>
                <option value="renew">Renew Visits Only</option>
              </Select>
            </InputWrapper>
          </FormRow>
        )}

        {selectedReport?.hasDeptFilter && (
          <FormRow style={{ marginTop: 14 }}>
            <InputWrapper style={{ width: "100%" }}>
              <Label>Investigation Department</Label>
              <Select
                value={deptTypeFilter}
                onChange={(e) => setDeptTypeFilter(e.target.value)}
                style={{ width: "100%", borderRadius: "8px", height: "42px" }}
              >
                <option value="all">All Departments (Lab, Radiology &amp; Others)</option>
                <option value="LAB">Lab Only</option>
                <option value="RADIOLOGY">Radiology / Scans Only</option>
                <option value="OTHER">Other Diagnostics</option>
              </Select>
            </InputWrapper>
          </FormRow>
        )}

        {selectedReport?.hasPatientCategoryFilter && (
          <FormRow style={{ marginTop: 14 }}>
            <InputWrapper style={{ width: "100%" }}>
              <Label>Patient Category</Label>
              <Select
                value={patientCategoryFilter}
                onChange={(e) => setPatientCategoryFilter(e.target.value)}
                style={{ width: "100%", borderRadius: "8px", height: "42px" }}
              >
                <option value="all">All Patients (OP &amp; IP)</option>
                <option value="ip">IP Only</option>
                <option value="op">OP Only</option>
              </Select>
            </InputWrapper>
          </FormRow>
        )}

        {selectedReport?.hasPatientTypeFilter && (
          <FormRow style={{ marginTop: 14 }}>
            <InputWrapper style={{ width: "100%" }}>
              <Label>Patient Type</Label>
              <Select
                value={patientTypeFilter}
                onChange={(e) => {
                  setPatientTypeFilter(e.target.value);
                  if (e.target.value === "cash") setCompanyFilter("all");
                }}
                style={{ width: "100%", borderRadius: "8px", height: "42px" }}
              >
                <option value="all">All Types (Cash &amp; Credit)</option>
                <option value="cash">Cash Only</option>
                <option value="credit">Credit / Insurance Only</option>
              </Select>
            </InputWrapper>
          </FormRow>
        )}

        {selectedReport?.hasBillTypeFilter && (
          <FormRow style={{ marginTop: 14 }}>
            <InputWrapper style={{ width: "100%" }}>
              <Label>Bill Type</Label>
              <Select
                value={billTypeFilter}
                onChange={(e) => setBillTypeFilter(e.target.value)}
                style={{ width: "100%", borderRadius: "8px", height: "42px" }}
              >
                <option value="all">All Bill Types</option>
                <option value="Cash Bills">Cash Bills</option>
                <option value="Credit Bills">Credit Bills (All)</option>
                {Array.from(
                  new Set((billTypesList || []).map((b) => String(b.bill_name || b.bill_type || "").trim()))
                )
                  .filter((bt) => bt && bt !== "Cash Bills" && bt !== "Credit Bills")
                  .sort((a, b) => a.localeCompare(b))
                  .map((bt) => (
                    <option key={bt} value={bt}>
                      {bt}
                    </option>
                  ))}
              </Select>
            </InputWrapper>
          </FormRow>
        )}

        {selectedReport?.hasOutletFilter && outletsList.length > 0 && (
          <FormRow style={{ marginTop: 14 }}>
            <InputWrapper style={{ width: "100%" }}>
              <Label>Outlet</Label>
              <Select
                value={selectedOutlet}
                onChange={(e) => setSelectedOutlet(e.target.value)}
                style={{ width: "100%", borderRadius: "8px", height: "42px" }}
              >
                <option value="all">All Outlets</option>
                {outletsList.map((o) => (
                  <option key={o.outlet_code || o.outlet_id || o.id} value={o.outlet_code || o.outlet_id}>
                    {o.outlet_name || o.name} ({o.outlet_code || o.outlet_id})
                  </option>
                ))}
              </Select>
            </InputWrapper>
          </FormRow>
        )}

        {selectedReport?.hasPaymentModeFilter && (
          <FormRow style={{ marginTop: 14 }}>
            <InputWrapper style={{ width: "100%" }}>
              <Label>Payment Mode</Label>
              <Select
                value={paymentModeFilter}
                onChange={(e) => setPaymentModeFilter(e.target.value)}
                style={{ width: "100%", borderRadius: "8px", height: "42px" }}
              >
                <option value="all">All Modes (Cash &amp; Credit/Card/UPI)</option>
                <option value="cash">Cash Only</option>
                <option value="credit">Credit / Card / UPI / Insurance Only</option>
              </Select>
            </InputWrapper>
          </FormRow>
        )}

        <p style={{ color: colors.textMuted, fontSize: "0.75rem", marginTop: "14px" }}>
          * Report period: {dateRange[0] ? dateRange[0].format("DD/MM/YYYY") : "—"} to{" "}
          {dateRange[1] ? dateRange[1].format("DD/MM/YYYY") : "—"}.
        </p>
      </StyledModal>

      {/* ── Full-Screen A4MultiPageViewer Modal (Accounts Style) ── */}
      <ReportModal
        title={null}
        open={isReportModalVisible}
        onCancel={closeModal}
        footer={null}
        width={isMaximized ? "99vw" : "94vw"}
        style={isMaximized ? { top: 5, padding: 0 } : { top: 20 }}
        centered={!isMaximized}
        destroyOnHidden
        closable={false}
        $isMaximized={isMaximized}
      >
        <A4MultiPageViewer
          selectedReport={selectedReport}
          dateRange={dateRange}
          setDateRange={setDateRange}
          outlets={selectedReport?.hasOutletFilter ? outletsList : []}
          selectedOutlet={selectedOutlet}
          setSelectedOutlet={setSelectedOutlet}
          isMaximized={isMaximized}
          setIsMaximized={setIsMaximized}
          onClose={closeModal}
          customFilters={
            selectedReport && (
              <>
                {selectedReport.hasDoctorFilter && (
                  <div className="filter-item">
                    <span className="filter-label">Doctor:</span>
                    <select
                      value={selectedDoctor}
                      onChange={(e) => setSelectedDoctor(e.target.value)}
                    >
                      <option value="all">All Doctors</option>
                      {doctors.map((d, idx) => (
                        <option key={d.employeeId || idx} value={d.employeeName || d.employeeId}>
                          {d.employeeName || d.employeeId}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {selectedReport.hasVisitTypeFilter && (
                  <div className="filter-item">
                    <span className="filter-label">Visit Type:</span>
                    <select
                      value={visitTypeFilter}
                      onChange={(e) => setVisitTypeFilter(e.target.value)}
                    >
                      <option value="all">All Visits</option>
                      <option value="new">New Visits</option>
                      <option value="renew">Renew Visits</option>
                    </select>
                  </div>
                )}
                {selectedReport.hasDeptFilter && (
                  <div className="filter-item">
                    <span className="filter-label">Department:</span>
                    <select
                      value={deptTypeFilter}
                      onChange={(e) => setDeptTypeFilter(e.target.value)}
                    >
                      <option value="all">All Departments</option>
                      <option value="LAB">Lab Only</option>
                      <option value="RADIOLOGY">Radiology / Scans</option>
                      <option value="OTHER">Other Diagnostics</option>
                    </select>
                  </div>
                )}
                {selectedReport.hasPatientCategoryFilter && (
                  <div className="filter-item">
                    <span className="filter-label">Category:</span>
                    <select
                      value={patientCategoryFilter}
                      onChange={(e) => setPatientCategoryFilter(e.target.value)}
                    >
                      <option value="all">All (OP &amp; IP)</option>
                      <option value="ip">IP Only</option>
                      <option value="op">OP Only</option>
                    </select>
                  </div>
                )}
                {selectedReport.hasItemFilter && (
                  <div className="filter-item">
                    <span className="filter-label">Item:</span>
                    <select
                      value={itemFilter}
                      onChange={(e) => setItemFilter(e.target.value)}
                    >
                      <option value="all">All Items</option>
                      {availableItems.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {selectedReport.hasPatientTypeFilter && (
                  <div className="filter-item">
                    <span className="filter-label">Patient Type:</span>
                    <select
                      value={patientTypeFilter}
                      onChange={(e) => {
                        setPatientTypeFilter(e.target.value);
                        if (e.target.value === "cash") setCompanyFilter("all");
                      }}
                    >
                      <option value="all">All (Cash &amp; Credit)</option>
                      <option value="cash">Cash</option>
                      <option value="credit">Credit</option>
                    </select>
                  </div>
                )}
                {selectedReport.hasCompanyFilter && (
                  <div className="filter-item">
                    <span className="filter-label">Company:</span>
                    <select
                      value={companyFilter}
                      onChange={(e) => setCompanyFilter(e.target.value)}
                    >
                      <option value="all">All Companies</option>
                      {availableCompanies.map((comp) => (
                        <option key={comp} value={comp}>
                          {comp}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {selectedReport.hasBillTypeFilter && (
                  <div className="filter-item">
                    <span className="filter-label">Bill Type:</span>
                    <select
                      value={billTypeFilter}
                      onChange={(e) => setBillTypeFilter(e.target.value)}
                    >
                      <option value="all">All Bill Types</option>
                      <option value="Cash Bills">Cash Bills</option>
                      <option value="Credit Bills">Credit Bills (All)</option>
                      {Array.from(
                        new Set(
                          selectedReport.id === "investigation_patient_register" && availableBillTypes && availableBillTypes.length > 0
                            ? availableBillTypes.map((bt) => String(bt || "").trim())
                            : [
                                ...(billTypesList || []).map((b) => String(b.bill_name || b.bill_type || "").trim()),
                                ...(availableBillTypes || []).map((bt) => String(bt || "").trim()),
                              ]
                        )
                      )
                        .filter((bt) => bt && bt !== "Cash Bills" && bt !== "Credit Bills")
                        .sort((a, b) => a.localeCompare(b))
                        .map((bt) => (
                          <option key={bt} value={bt}>
                            {bt}
                          </option>
                        ))}
                    </select>
                  </div>
                )}
                {selectedReport.hasPaymentModeFilter && (
                  <div className="filter-item">
                    <span className="filter-label">Payment Type:</span>
                    <select
                      value={paymentModeFilter}
                      onChange={(e) => setPaymentModeFilter(e.target.value)}
                    >
                      <option value="all">All Payment Types</option>
                      <option value="cash">Cash</option>
                      <option value="credit">Non-Cash (Credit/Card/UPI)</option>
                      <option value="card">Card</option>
                      <option value="upi">UPI</option>
                    </select>
                  </div>
                )}
              </>
            )
          }
        >
          {selectedReport && (
            <FrontOfficeReportTable
              reportType={selectedReport.id}
              title={selectedReport.title}
              dateRange={dateRange}
              doctorName={selectedDoctor}
              visitType={visitTypeFilter}
              deptType={deptTypeFilter}
              patientCategory={patientCategoryFilter}
              itemFilter={itemFilter}
              patientTypeFilter={patientTypeFilter}
              companyFilter={companyFilter}
              stream={streamFilter}
              paymentMode={paymentModeFilter}
              billType={billTypeFilter}
              outlet={selectedOutlet}
              onBillTypesLoaded={setAvailableBillTypes}
              onItemsLoaded={setAvailableItems}
              onCompaniesLoaded={setAvailableCompanies}
            />
          )}
        </A4MultiPageViewer>
      </ReportModal>
    </Container>
  );
};

export default FrontOfficeReports;
