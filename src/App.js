import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import styled from "styled-components";
import Sidebar from "./Components/Sidebar";
import Header from "./Components/Header";

// Import all HMS components
import "./App.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { hasPagePermission } from "./Auth/FrontendPageMapping";
import { fetchMyReportPermissions } from "./Auth/reportConfigApi";
import {
  fetchSidebarMapping,
  fetchUserPermissions,
  fetchOutlets,
} from "./Auth/apiRequest";
import UserPermissionManager from "./Auth/UserPermissionManager";
import OutletSelectionModal from "./Components/OutletSelectionModal";
import Admission from "./Components/NursingStation/Admission";
import RoomShifting from "./Components/NursingStation/RoomShifting";
import Vaccination from "./Components/NursingStation/Vaccination";
import RoomEnquiry from "./Components/Rooms/EnquiryRoom";
import RoomDischargeCleaningChecklist from "./Components/Rooms/RoomDischargeCleaningChecklist";
import RoomCategory from "./Components/Rooms/RoomCategory";
import Room from "./Components/Rooms/Room";
import Block from "./Components/Rooms/Block";
import PharmacyItemMaster from "./Components/InventoryMaster/PharmacyItem";
import PharmacyStockList from "./Components/InventoryMaster/PharmacyStockList";
import GRNGeneration from "./Components/InventoryMaster/GRNGeneration";
import PatientRegistrationForm from "./Components/Register/PatientRegistrationForm";
import PatientsMaster from "./Components/Register/PatientsMaster";

import Summary from "./Components/Summary/Summary";
import SummaryPrint from "./Components/Summary/SummaryPrint";
// Doctor Master
import DoctorList from "./Components/DoctorMaster/DoctorList";
import DoctorSchedule from "./Components/DoctorMaster/DoctorSchedule";

// Investigation Billing
import InvestigationBilling from "./Components/InvestigationBilling/InvestigationBilling";
import ViewBills from "./Components/InvestigationBilling/ViewBills";
import ViewEstimate from "./Components/InvestigationBilling/ViewEstimate";

// Investigation Reports
import RDList from "./Components/InvestigationReports/RDList";
import RDReportForm from "./Components/InvestigationReports/RDReportForm";
import TumourBoardCertificaiton from "./Components/InvestigationReports/TumourBoardCertificaiton";
import MHCList from "./Components/MHC/MHCList";
import MHCReportForm from "./Components/MHC/MHCReportForm";
import Masterhealthcheck from "./Components/MHC/Masterhealthcheck";
import MasterHealthcheckupReport from "./Components/MHC/MasterHealthcheckupReport";
import MasterHealthcheckupDashboard from "./Components/MHC/MasterHealthcheckupDashboard";
import MHCBillAnalysis from "./Components/MHC/MHCBillAnalysis";
import MHCReviewList from "./Components/MHC/MHCReviewList";
import Masterhealthcheckupfollowup from "./Components/MHC/Masterhealthcheckupfollowup";
import Masterhealthcheckupfollowupreport from "./Components/MHC/Masterhealthcheckupfollowupreport";

import ABHAPatients from "./Components/ABDM/ABHAPatients";

import Enquiry from "./Components/Register/Enquiry";

import VendorManagement from "./Components/InventoryMaster/VendorManagement";

// Insurance
import InsuranceProvider from "./Components/Insurance/InsuranceProvider";

import InsuranceMemberMaster from "./Components/Insurance/InsuranceMemberMaster";
import InsuranceMemberVisit from "./Components/Insurance/InsuranceMemberVisit";
import InsurancePackages from "./Components/Insurance/InsurancePackages";

// Discharge
import DischargeReport from "./Components/Discharge/DischargeReport";
import DischargeBilling from "./Components/Discharge/DischargeBilling";
import GatePass from "./Components/Discharge/GatePass";
import MRDTracking from "./Components/MRD/MRDTracking";
import GRNAnalysis from "./Components/InventoryMaster/GRNAnalysis";
import GRNReceive from "./Components/InventoryMaster/GRNReceive";
import PurchaseReturn from "./Components/InventoryMaster/PurchaseReturn";
import Internship from "./Components/HR/Internship";
import InternshipDashboard from "./Components/HR/InternshipDashboard";


// Billing Master
import Package from "./Components/BillingMaster/Package";
import MedicinePackage from "./Components/BillingMaster/MedicinePackage";
import Investigationprice from "./Components/BillingMaster/Investigationprice";
import BillType from "./Components/BillingMaster/BillType";
import DeptBUDReport from "./Components/InvestigationBilling/DeptBUDReport";
import InvoiceGeneration from "./Components/Velavan/InvoiceGeneration";
import InvoiceReport from "./Components/Velavan/InvoiceReport";
import AddVelavanItems from "./Components/Velavan/AddVelavanItems";
import AddVelavanVendors from "./Components/Velavan/AddVelavanVendors";
import VelavanItemList from "./Components/Velavan/VelavanItemList";
import VelavanVendorList from "./Components/Velavan/VelavanVendorList";
import VelavanDashboard from "./Components/Velavan/velavanDashboard";

import Dashboard from "./Components/Dashboard/Dashboard";
import AdvancedDashboard from "./Components/Dashboard/AdvancedDashboard";
import ChairmanHome from "./Components/ChairmanDashboard/ChairmanHome";
import DoctorDashboard from "./Components/Dashboard/DoctorDashboard";
import DepartmentDashboard from "./Components/Dashboard/DepartmentDashboard";
import OPEMRDesk from "./Components/EMR/OPEMRDesk";
import VitalWaitingList from "./Components/OPEMR/VitalWaitingList";
import Vitaldashboard from "./Components/OPEMR/Vitaldashboard";
import Doctordashboard from "./Components/OPEMR/Doctordashboard";
import Patientlivetracking from "./Components/OPEMR/Patientlivetracking";
import OPDoctorlogin from "./Components/OPEMR/OPDoctorlogin";
import IPEMRDesk from "./Components/IPEMR/IPEMRDesk";
import IPNursingDesk from "./Components/IPEMR/IPNursingDesk";
import IPPatientHistory from "./Components/IPEMR/IPPatientHistory";
import IPDoctorDashboard from "./Components/IPEMR/IPDoctorDashboard";
import RegistrationBills from "./Components/Register/RegistrationBills";
import MobileRegistration from "./Components/Register/MobileRegistration";
import SidebarEditor from "./Components/Admin/SidebarEditor";
import CommunicationLog from "./Components/Accounts/CommunicationLog";
import ABDMSettings from "./Components/ABDM/ABDMSettings";
import ABDMConsents from "./Components/ABDM/ABDMConsents";
import ABDMHIURecords from "./Components/ABDM/ABDMHIURecords";
import ABDMRegistry from "./Components/ABDM/ABDMRegistry";
import ABDMScanAndPay from "./Components/ABDM/ABDMScanAndPay";
import EmployeeMaster from "./Components/Admin/EmployeeMaster";
import LabWardRequest from "./Components/NursingStation/LabWardRequest";
import Wardrequest from "./Components/NursingStation/wardrequest";
import LaundryAdmin from "./Components/NursingStation/LaundryAdmin";

import Items from "./Components/Stores/Items";
import StoresGRNGeneration from "./Components/Stores/StoresGRNGeneration";
import StoresGRNReport from "./Components/Stores/StoresGRNReport";
import StoresGRNGeneralReport from "./Components/Stores_report/StoresGRNGeneralReport";
import StoresIntentReturnReport from "./Components/Stores_report/StoresIntentReturnReport";
import StoresIntent from "./Components/Stores/StoresIntent";
import CathLabIndent from "./Components/Stores/CathLabIndent";
import StoreIntentApproval from "./Components/Stores/StoreIntentApproval";
import StoresIntentHODApproval from "./Components/Stores/StoresIntentHODApproval";
import Generalstorevendor from "./Components/Stores/Generalstorevendor";
import LabDailyUsage from "./Components/Stores/Labdailyusage";
import LabRequest from "./Components/Stores/LabRequest";
import LabRequirements from "./Components/Stores/LabRequirements";
import LabInventoryReport from "./Components/Stores/LabInventoryReport";
import StoresAbcVedReport from "./Components/Stores_report/StoresAbcVedReport";
import VendingMachineReport from "./Components/Stores_report/VendingMachineReport";
import StoresReportsDashboard from "./Components/Stores/StoresReportsDashboard";
import StoresSupplierGrnReport from "./Components/Stores_report/StoresSupplierGrnReport";
import StoresDateGrnReport from "./Components/Stores_report/StoresDateGrnReport";
import StoresDepartmentIndentReport from "./Components/Stores_report/StoresDepartmentIndentReport";
import StoresPurchaseOrderFormat from "./Components/Stores/StoresPurchaseOrderFormat";
import StoresPurchaseReturn from "./Components/Stores/StoresPurchaseReturn";
import StoresPurchaseAnalysisReport from "./Components/Stores_report/StoresPurchaseAnalysisReport";
import StoresPreviousDayStockReport from "./Components/Stores_report/StoresPreviousDayStockReport";
import StoresSupplierWiseReport from "./Components/Stores_report/StoresSupplierWiseReport";
import StoresNonMovingReport from "./Components/Stores_report/StoresNonMovingReport";
import StoresShortExpiryReport from "./Components/Stores_report/StoresShortExpiryReport";
import StoresReorderLevelReport from "./Components/Stores_report/StoresReorderLevelReport";
import StoresRackClassification from "./Components/Stores/StoresRackClassification";
import StoresOpeningStockReport from "./Components/Stores_report/StoresOpeningStockReport";
import StoresItemMasterStockReport from "./Components/Stores_report/StoresItemMasterStockReport";
import OutletWiseStockReport from "./Components/Reports/OutletWiseStockReport";
import StoresPurchaseOrderReport from "./Components/Stores_report/StoresPurchaseOrderReport";
import StoresPurchaseReturnReport from "./Components/Stores_report/StoresPurchaseReturnReport";
import StoresRackClassificationReport from "./Components/Stores_report/StoresRackClassificationReport";
import AssetsManagement from "./Components/AssetsManagement/AssetsManagement";
import AssetsMaintainance from "./Components/AssetsManagement/AssetsMaintenance";
import RecycleManagement from "./Components/AssetsManagement/RecycleManagement";
import AssetInchargeAssign from "./Components/AssetsManagement/AssetInchargeAssign";
import AssetMaintenanceRequest from "./Components/AssetsManagement/AssetMaintenanceRequest";
import AssetMaintenanceApproval from "./Components/AssetsManagement/AssetMaintenanceApproval";
import AnesNameMaster from "./Components/OT/AnesNameMaster";
import OTLabBilling from "./Components/OT/OTLabBilling";
import OTMaster from "./Components/OT/OTMaster";
import SurgerySchedule from "./Components/OT/SurgerySchedule";
import OTMedicineBilling from "./Components/OT/OTMedicineBilling";
import OTImplantRequest from "./Components/OT/OTImplantRequest";
import PharmacyTabs from "./Components/Pharmacy/pharmacytabs";
import PharmacyBillAnalysis from "./Components/Pharmacy/PharmacyBillAnalysis";

// import CustomerType from "./Components/BillingMaster/CustomerType";
import CentralCashCounter from "./Components/CentralCashCounter/CentralCashCounter";
import CashCounterManager from "./Components/CentralCashCounter/CashCounterManager";
import CashCounterShiftManagement from "./Components/CentralCashCounter/CashCounterShiftManagement";

import CustomerType from "./Components/BillingMaster/CustomerType";
// import DoctorSchedule from "./Components/DoctorMaster/DoctorSchedule";
import DoctorReport from "./Components/DoctorMaster/DoctorReport";
import CrashCartChecklist from "./Components/NursingStation/CrashCartChecklist";
import NursingStation from "./Components/Rooms/NursingStation";
import RoomServiceDescription from "./Components/Rooms/RoomServiceDescription";
import RoomKitItems from "./Components/Rooms/RoomKitItems";
import IPAdvance from "./Components/NursingStation/IPAdvance";
import PharmacyCategory from "./Components/InventoryMaster/PharmacyCategory";
import ChemicalComposition from "./Components/InventoryMaster/ChemicalComposition";
import StockTransfer from "./Components/InventoryMaster/StockTransfer";
import ExpiryMedicines from "./Components/InventoryMaster/ExpiryMedicines";
import IPAdvanceReport from "./Components/Accounts/IPAdvanceReport";
import DietOrderReport from "./Components/NursingStation/DietOrderReport";
import DietOrder from "./Components/NursingStation/DietMaster";
import ShiftBasisReport from "./Components/Accounts/ShiftBasisReport";
import PurchaseGSTReport, {
  DrugB2BReport,
  DrugHSNReport,
  DrugDocsReport,
  StoreB2BReport,
  StoreHSNReport,
  StoreDocsReport,
} from "./Components/Accounts/PurchaseGSTReport";
import OPPharmacySalesReport, {
  OPPharmacyB2BReport,
  OPPharmacyHSNReport,
  OPPharmacyDocsReport,
} from "./Components/Accounts/OPPharmacySalesReport";
import SalesReturn from "./Components/Pharmacy/SalesReturn";
import FrontOfficeReports from "./Components/Reports/FrontOfficeReports";
import MarketingReport from "./Components/Reports/MarketingReport";
import BillWiseReport from "./Components/Accounts/BillWiseReport";
import DialysisDischargeSummary from "./Components/Discharge/Dialysisdischargesummary";
import PrintDialysisDischargeSummary from "./Components/Discharge/PrintDialysisDischargeSummary";

import RDPrint from "./Components/InvestigationReports/RDPrint";
import JRDReport from "./Components/InvestigationReports/JRDReport";

import DischargeBills from "./Components/Accounts/DischargeBills";
import DischargeBillsDetailed from "./Components/Accounts/DischargeBillsDetailed";
import CashierWiseReport from "./Components/Accounts/CashierWiseReport";
import CashierWiseDetailedReport from "./Components/Accounts/CashierWiseDetailedReport";
import AdvanceRegistrationInsurence from "./Components/Accounts/AdvanceRegistrationInsurence";
import AdvanceRegistration from "./Components/Accounts/AdvanceRegistration";
import BillCancelReport from "./Components/Accounts/BillCancelReport";
import AccountsReports from "./Components/Reports/AccountsReports";
import UnifiedAccountsReport from "./Components/Accounts/UnifiedAccountsReport";
import MasterAccountsDashboard from "./Components/MasterAccounts/MasterAccountsDashboard";
import MasterShiftBasisReport from "./Components/MasterAccounts/MasterShiftBasisReport";
import MasterCashBillsReport from "./Components/MasterAccounts/MasterCashBillsReport";
import MasterDailyCashReport from "./Components/MasterAccounts/MasterDailyCashReport";
import MasterCashierWiseReport from "./Components/MasterAccounts/MasterCashierWiseReport";
import MasterCashierDetailedReport from "./Components/MasterAccounts/MasterCashierDetailedReport";
import MasterCreditCardReport from "./Components/MasterAccounts/MasterCreditCardReport";
import MasterDatewiseSummaryReport from "./Components/MasterAccounts/MasterDatewiseSummaryReport";
import MasterDepartmentWiseReport from "./Components/MasterAccounts/MasterDepartmentWiseReport";
import MasterBillTypeWiseReport from "./Components/MasterAccounts/MasterBillTypeWiseReport";
import MasterDoctorRevenueReport from "./Components/MasterAccounts/MasterDoctorRevenueReport";
import MasterDoctorWiseIPCollection from "./Components/MasterAccounts/MasterDoctorWiseIPCollection";
import MasterDoctorWiseOPCollection from "./Components/MasterAccounts/MasterDoctorWiseOPCollection";
import MasterAdvanceRegistration from "./Components/MasterAccounts/MasterAdvanceRegistration";
import MasterInsuranceAdvanceReport from "./Components/MasterAccounts/MasterInsuranceAdvanceReport";
import MasterIPAdvanceReport from "./Components/MasterAccounts/MasterIPAdvanceReport";
import MasterAdmissionVsDischargeReport from "./Components/MasterAccounts/MasterAdmissionVsDischargeReport";
import MasterDischargeBillsReport from "./Components/MasterAccounts/MasterDischargeBillsReport";
import MasterDischargeDetailedReport from "./Components/MasterAccounts/MasterDischargeDetailedReport";
import MasterDebitDueBillsReport from "./Components/MasterAccounts/MasterDebitDueBillsReport";
import MasterDiscountBillsReport from "./Components/MasterAccounts/MasterDiscountBillsReport";
import MasterBillCancelReport from "./Components/MasterAccounts/MasterBillCancelReport";
import MasterAccountsAuditReport from "./Components/MasterAccounts/MasterAccountsAuditReport";
import MasterBillWiseReport from "./Components/MasterAccounts/MasterBillWiseReport";
import MasterAllConsolidatedBillReport from "./Components/MasterAccounts/MasterAllConsolidatedBillReport";
import ConsolidatedBillAnalysis from "./Components/InvestigationBilling/ConsolidatedBillAnalysis";
import MasterMiscPaymentReport from "./Components/MasterAccounts/MasterMiscPaymentReport";
import MasterSalesTaxRegister from "./Components/MasterAccounts/MasterSalesTaxRegister";
import MasterDaywiseSalesTaxRegister from "./Components/MasterAccounts/MasterDaywiseSalesTaxRegister";
import MasterOPPharmacyGSTReport from "./Components/MasterAccounts/MasterOPPharmacyGSTReport";
import MasterPurchaseGSTReport from "./Components/MasterAccounts/MasterPurchaseGSTReport";
import MasterStockReportIpOp from "./Components/MasterAccounts/MasterStockReportIpOp";
import MasterSalesReturnReport from "./Components/MasterAccounts/MasterSalesReturnReport";
import DrugPurchaseReportsDashboard from "./Components/Reports/DrugPurchaseReportsDashboard";
import InsuranceReportsDashboard from "./Components/Reports/InsuranceReportsDashboard";
import InsuranceBillsDueList from "./Components/Insurance_report/InsuranceBillsDueList";
import InsuranceBillsStatus from "./Components/Insurance_report/InsuranceBillsStatus";
import InsuranceBillsStatusReport from "./Components/Insurance_report/InsuranceBillsStatusReport";
import PatientWisePharmacyIpBillReport from "./Components/Insurance_report/PatientWisePharmacyIpBillReport";
import PatientWisePharmacyIpBillOldReport from "./Components/Insurance_report/PatientWisePharmacyIpBillOldReport";
import LabAbstractReportDetailed from "./Components/Insurance_report/LabAbstractReportDetailed";
import MedicineAbstractReport from "./Components/Insurance_report/MedicineAbstractReport";
import MedicineAbstractOldReport from "./Components/Insurance_report/MedicineAbstractOldReport";
import OccupancyListCompanyWiseReport from "./Components/Insurance_report/OccupancyListCompanyWiseReport";
import InsuranceBillsStatusReportPage from "./Components/Insurance_report/InsuranceBillsStatusReportPage";
import InsuranceBillsStatusBranchDuesReport from "./Components/Insurance_report/InsuranceBillsStatusBranchDuesReport";
import CompanywiseRegistrationReport from "./Components/Insurance_report/CompanywiseRegistrationReport";
import InsuranceDischargeBillAllReport from "./Components/Insurance_report/InsuranceDischargeBillAllReport";
import InsuranceDischargeBillsSummaryReport from "./Components/Insurance_report/InsuranceDischargeBillsSummaryReport";
import PrescriptionDetailsReport from "./Components/Insurance_report/PrescriptionDetailsReport";
import {
  DrugPurchaseReturnReport,
  DrugPurchaseAnalysisReport,
  DrugPreviousDayStockReport,
  DrugSupplierWiseReport,
  DrugNonMovingReport,
  DrugShortExpiryReport,
  DrugReorderLevelReport,
  DrugRackClassificationReport,
  DrugSupplierGrnReport,
  DrugDateGrnReport,
  DrugDepartmentIndentReport,
  DrugGRNGeneralReport,
  DrugIntentReturnReport,
  DrugAbcVedReport,
  DrugOpeningStockReport,
  DrugStockAndSaleReport
} from "./Components/Drug_purchase_report";
import DiscountBillsReport from "./Components/Accounts/DiscountBillsReport";
import InsuranceClaim from "./Components/Insurance/InsuranceClaim";
import PharmacyExpiryReport from "./Components/Reports/PharmacyExpiryReport";
import PharmacyStockDashboard from "./Components/Reports/PharmacyStockDashboard";
import PharmacyNotification from "./Components/InventoryMaster/PharmacyNotification";
import MedicineRequisition from "./Components/InventoryMaster/MedicineRequisitionForm";
import MedicineRequisitionApproval from "./Components/InventoryMaster/Medicinerequisitionapproval";
import PurchaseOrder from "./Components/InventoryMaster/PurchaseOrder";
import PurchaseOrderApproval from "./Components/InventoryMaster/PurchaseOrderApproval";
import PurchaseRequisition from "./Components/InventoryMaster/PurchaseRequisitionForm";
import PurchaseRequisitionApproval from "./Components/InventoryMaster/PurchaseRequisitionApproval";
import PhysicalStockEntry from "./Components/InventoryMaster/PhysicalStockEntry";
import PhysicalStockApproval from "./Components/InventoryMaster/PhysicalStockEntryApproval";
import MedicineTracking from "./Components/InventoryMaster/MedicineTracking";
import Medicinechart from "./Components/Pharmacy/Medicinechart";

import RoomOccupencyReport from "./Components/Reports/RoomOccupencyReport";
import PreDayRoomOccupancyReport from "./Components/Reports/PreDayRoomOccupancyReport";
import InsuranceCreditReport from "./Components/Reports/InsuranceCreditReport";
import SalesReturnReport from "./Components/Reports/SalesReturnReport";
import AdmissionVsDischargeReport from "./Components/Accounts/AdmissionVsDischargeReport";
import IPPatientAnalysis from "./Components/INPatientcare/IPPatientAnalysis";

import Complaints from "./Components/ComplaintsTickets/complaints";
import ComplaintsAdmin from "./Components/ComplaintsTickets/complaintsadmin";
import ComplaintsHOD from "./Components/ComplaintsTickets/complaintshod";
import PrintModal from "./Components/InvestigationBilling/PrintModal";
import LicenceMaster from "./Components/companysecretary/LicenceMaster";
import CreateLicinecename from "./Components/companysecretary/CreateLicinecename";
import ImplantRequestReport from "./Components/Velavan/ImplantRequestReport";
import PendingImplantRequestNotifier from "./Components/Velavan/PendingImplantRequestNotifier";
import SalesBilling from "./Components/Velavan/SalesBilling";
import SalesReport from "./Components/Velavan/SalesReport";
import AddVelavanCustomers from "./Components/Velavan/AddVelavanCustomers";
import VelavanCustomerList from "./Components/Velavan/VelavanCustomerList";
import DealerItems from "./Components/LabInventory/Dealeritems";
import RaiseIndentPage from "./Components/LabInventory/raiseindent";
import DoctorFeeCuts from "./Components/DoctorFeeCutsMaster/DoctorFeeCuts";
import DoctorFeeCutsReport from "./Components/DoctorFeeCutsMaster/DoctorFeeCutsReport";
import InPatientFeedbackForm from "./Components/QRScan/InPatientFeedbackForm";
import OutPatientfeedForm from "./Components/QRScan/OutPatientfeedForm";
import Feedbackreports from "./Components/QRScan/Feedbackreports";
import OutpatientFeedbackreports from "./Components/QRScan/OutpatientFeedbackreports";
import InpatientQRScan from "./Components/QRScan/InpatientQRScan";
import OutPatientQRScan from "./Components/QRScan/OutPatientQRScan";
import Registration360 from "./Components/Shanmuga360/360Registration";
import Reports360 from "./Components/Shanmuga360/Reports";
import Shanmuga360Bills from "./Components/Pharmacy/Shanmuga360Bills";
import BreastCancerScreening from "./Components/TANUH/BreastCancerScreening";




// Layout wrapper
const ContentWrapper = styled.div`
  margin-top: 15px;
  padding: 20px;
  margin-left: ${(props) => (props.$collapsed ? "0" : "260px")};
  transition: margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  padding-top: 62px;
  @media (max-width: 1024px) {
    margin-left: ${(props) => (props.$collapsed ? "0" : "260px")};
  }
  @media (max-width: 768px) {
    margin-left: 0;
    padding: 15px;
  }
  @media print {
    margin: 0 !important;
    padding: 0 !important;
    margin-left: 0 !important;
    padding-top: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
  }
`;

// Determine user role based on allowed actions
function getUserRole(allowedActions) {
  if (!allowedActions || !Array.isArray(allowedActions)) return "Super Admin";
  if (allowedActions.includes("HMS-R-SA")) return "Super Admin";
  return "Employee";
}

// Main App
function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [role, setRole] = useState(null);
  const [allowedActions, setAllowedActions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dynamicPermissions, setDynamicPermissions] = useState({});
  const [userOutlets, setUserOutlets] = useState([]);
  const [showOutletModal, setShowOutletModal] = useState(false);
  const [activeOutletCode, setActiveOutletCode] = useState(
    () => localStorage.getItem("selected_outlet") || ""
  );
  const [switchingOutletName, setSwitchingOutletName] = useState("");

  // On mount: get role from localStorage or API
  useEffect(() => {
    const initPermissions = async () => {
      let actions = JSON.parse(localStorage.getItem("allowedActions")) || [];
      const employeeId = localStorage.getItem("employeeId");
      let dPerms = {};

      // Skip permission loading for public routes if not logged in
      if (location.pathname === "/MobileRegistration" && !employeeId) {
        setIsLoading(false);
        return;
      }

      try {
        const allSidebarData = await fetchSidebarMapping();

        if (allSidebarData && Array.isArray(allSidebarData)) {
          allSidebarData.forEach((group) => {
            if (group.pages) {
              group.pages.forEach((page) => {
                if (page.route) {
                  dPerms[page.route] = {
                    permissions: page.permissions || [],
                    page_id: page.page_id != null ? Number(page.page_id) : null,
                  };
                }
              });
            }
          });
        }
      } catch (error) {
        console.error("Failed to load permissions or mapping", error);
      }

      setDynamicPermissions(dPerms);
      setAllowedActions(actions);
      const userRole = getUserRole(actions);
      setRole(userRole);

      // Handle Outlet Selection
      if (employeeId) {
        try {
          const [userPerms, allOutlets, myReportPerms] = await Promise.all([
            fetchUserPermissions(employeeId),
            fetchOutlets(),
            fetchMyReportPermissions(employeeId).catch(() => null),
          ]);

          if (myReportPerms && myReportPerms.success) {
            localStorage.setItem("report_permissions", JSON.stringify(myReportPerms.report_permissions || {}));
            localStorage.setItem("allocated_reports", JSON.stringify(myReportPerms.reports || {}));
          }

          localStorage.setItem(
            "assigned_nursing_stations",
            JSON.stringify(Array.isArray(userPerms?.assigned_nursing_stations) ? userPerms.assigned_nursing_stations : [])
          );

          let assignedOutletCodes = userPerms?.hms_outlets || [];

          // Fallback to localStorage allowed-outlets if backend didn't return any
          if (!assignedOutletCodes || assignedOutletCodes.length === 0) {
            const rawAllowed = localStorage.getItem("allowed-outlets");
            if (rawAllowed) {
              try {
                const parsed = JSON.parse(rawAllowed);
                assignedOutletCodes = Array.isArray(parsed)
                  ? parsed
                  : rawAllowed.split(",").map((c) => c.trim()).filter(Boolean);
              } catch (e) {
                assignedOutletCodes = rawAllowed.split(",").map((c) => c.trim()).filter(Boolean);
              }
            }
          }

          if (!Array.isArray(allOutlets) || allOutlets.length === 0) {
            // Server down or network offline: keep existing localStorage outlet selection intact
            try {
              const cachedOutlets = JSON.parse(localStorage.getItem("cached_user_outlets") || "[]");
              if (Array.isArray(cachedOutlets) && cachedOutlets.length > 0) {
                setUserOutlets(cachedOutlets);
              }
            } catch (_) {}
          } else {
            // Map codes to full outlet objects
            const userAssignedOutlets = (assignedOutletCodes.length > 0)
              ? allOutlets.filter((o) => assignedOutletCodes.includes(o.outlet_code))
              : allOutlets;

            const effectiveOutlets = userAssignedOutlets.length > 0 ? userAssignedOutlets : allOutlets;
            setUserOutlets(effectiveOutlets);
            try {
              localStorage.setItem("cached_user_outlets", JSON.stringify(effectiveOutlets));
            } catch (_) {}

            const storedOutlet = localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code");
            const isValidStoredOutlet =
              storedOutlet &&
              effectiveOutlets.some((o) => o.outlet_code === storedOutlet);

            if (!isValidStoredOutlet) {
              localStorage.removeItem("selected_outlet");
              localStorage.removeItem("outlet_code");
              localStorage.removeItem("selected_outlet_name");
              localStorage.removeItem("is_stock_outlet");

              if (effectiveOutlets.length === 1) {
                // Auto-select if only one
                const outlet = effectiveOutlets[0];
                localStorage.setItem("selected_outlet", outlet.outlet_code);
                localStorage.setItem("outlet_code", outlet.outlet_code);
                localStorage.setItem(
                  "selected_outlet_name",
                  outlet.outlet_name,
                );
                localStorage.setItem(
                  "is_stock_outlet",
                  String(Boolean(outlet.is_stock_outlet) || outlet.outlet_code === "OLET006"),
                );
              } else if (effectiveOutlets.length > 1) {
                setShowOutletModal(true);
              }
            } else {
              // Keep selected_outlet, outlet_code, selected_outlet_name and is_stock_outlet in sync
              const currentOutletObj = effectiveOutlets.find((o) => o.outlet_code === storedOutlet);
              if (currentOutletObj) {
                localStorage.setItem("selected_outlet", currentOutletObj.outlet_code);
                localStorage.setItem("outlet_code", currentOutletObj.outlet_code);
                localStorage.setItem("selected_outlet_name", currentOutletObj.outlet_name);
                localStorage.setItem("is_stock_outlet", String(Boolean(currentOutletObj.is_stock_outlet) || currentOutletObj.outlet_code === "OLET006"));
              }
            }
          }
        } catch (error) {
          console.error("Error initializing outlets:", error);
        }
      }

      // Auto-navigate to default route
      if (location.pathname === "/") {
        if (userRole === "Pharmacist") navigate("/Pharmacy");
        else navigate("/Dashboard");
      }
      setIsLoading(false);
    };

    initPermissions();
  }, [location.pathname, navigate]);

  // Update page title based on route
  useEffect(() => {
    const routeTitles = {
      "/": "Login",
      "/Dashboard": "Dashboard",
      "/AdvancedDashboard": "Advanced Dashboard",
      "/ChairmanDashboard": "Chairman's Dashboard",
      "/DoctorDashboard": "Doctor Dashboard",
      "/DepartmentDashboard": "Department Dashboard",
      "/OPEMRDesk": "OP EMR Consultation",
      "/VitalWaitingList": "Vital Waiting List",
      "/Vitaldashboard": "Vital Dashboard",
      "/Doctordashboard": "Doctor Dashboard",
      "/Patientlivetracking": "Patient Live Tracking",
      "/vitalwaitinglist": "Vital Waiting List",
      "/OPDoctorlogin": "OP Doctor Consultation",
      "/IPEMRDesk": "IP EMR Consultation & Clinical Notes",
      "/ipemrdesk": "IP EMR Consultation & Clinical Notes",
      "/IPEMR": "IP EMR Consultation & Clinical Notes",
      "/ipemr": "IP EMR Consultation & Clinical Notes",
      "/IPDoctorNotes": "Inpatient Doctor Clinical Notes",
      "/ipdoctornotes": "Inpatient Doctor Clinical Notes",
      "/IPNursingDesk": "Inpatient Nursing Desk & Vitals",
      "/ipnursingdesk": "Inpatient Nursing Desk & Vitals",
      "/IPNursingNotes": "Inpatient Nursing Notes & Vitals",
      "/ipnursingnotes": "Inpatient Nursing Notes & Vitals",
      "/IPDoctorLogin": "IP Doctor Workspace",
      "/ipdoctorlogin": "IP Doctor Workspace",
      "/IPDoctorDashboard": "Inpatient Doctor Dashboard & Analytics",
      "/ipdoctordashboard": "Inpatient Doctor Dashboard & Analytics",
      "/IPDoctorReport": "Inpatient Doctor Clinical Reports",
      "/ipdoctorreport": "Inpatient Doctor Clinical Reports",
      "/PatientRegistrationForm": "Patient Registration",
      "/PatientsMaster": "Patients Master",
      "/patientsmaster": "Patients Master",
      "/Admission": "Admission",
      "/IPAdvance": "IPAdvance",
      "/RoomShifting": "Room Shifting",
      "/RoomEnquiry": "Room Enquiry",
      "/RoomCleaningChecklist": "Room Discharge Cleaning Checklist",
      "/RoomDischargeCleaningChecklist": "Room Discharge Cleaning Checklist",
      "/RoomCategory": "Room Category",
      "/Room": "Room Master",
      "/Block": "Block Master",
      "/VendorManagement": "Vendor Management",
      "/IPPharmacy": "IP Pharmacy",
      "/OPPharmacy": "OP Pharmacy",
      "/Summary": "Discharge Summary",
      "/DoctorList": "Doctor List",
      "/DoctorSchedule": "Doctor Schedule",
      "/InvestigationBilling": "Investigation Billing",
      "/ViewBills": "View Bills",
      "/ViewEstimate": "View Estimates",
      "/RDList": "RD Reports",
      "/TumourBoardCertificaiton": "Tumour Board Certification",
      "/TumourBoardCertification": "Tumour Board Certification",
      "/MHCList": "MHC Reports",
      "/MHCReviewList": "MHC Review & Due List",
      "/Masterhealthcheck": "Master Health Check",
      "/MasterHealthcheckupReport": "MHC Report",
      "/MasterHealthcheckupDashboard": "MHC Dashboard",
      "/MHCBillAnalysis": "MHC Bill Analysis",
      "/Masterhealthcheckupfollowup": "MHC Follow-up",
      "/Masterhealthcheckupfollowupreport": "MHC Follow-up Report",
      "/JRDReport": "JRD Report",
      "/DischargeReport": "Discharge Report",
      "/Enquiry": "Patient Inquiry",
      "/PatientInquiry": "Patient Inquiry",
      "/PatientEnquiry": "Patient Inquiry",
      "/Package": "Package",
      "/MedicinePackage": "MedicinePackage",
      "/Investigationprice": "Investigation Price",
      "/SidebarConfiguration": "Sidebar Editor",
      "/CommunicationLog": "Communication Log",
      "/communicationlog": "Communication Log",
      "/CommunicationLogs": "Communication Log",
      "/communicationlogs": "Communication Log",
      "/GRNGeneration": "GRN Generation",
      "/GRNAnalysis": "GRN Analysis",
      "/GRNReceive": "GRN Stock Receipt",
      "/Pharmacystock": "Pharmacy Stock",
      "/PharmacyExpiryReport": "Pharmacy Expiry Report",
      "/ExpiryMedicines": "Expiry Medicines",
      "/ExpiryMedicine": "Expiry Medicines",
      "/PharmacyStockDashboard": "Pharmacy Stock Dashboard",
      "/PharmacyBillAnalysis": "Pharmacy Bill Analysis",
      "/pharmacybillanalysis": "Pharmacy Bill Analysis",
      "/SalesReturnReport": "Sales Return Report",
      "/AdmissionVsDischargeReport": "Admission vs Discharge Report",
      "/Items": "Items",
      "/StoresGRNGeneration": "Stores GRN Generation",
      "/StoresGRNReport": "Stores GRN Report",
      "/StoresGRNGeneralReport": "Stores GRN General Report",
      "/StoresIntentReturnReport": "Stores Intent Approval Report",
      "/StoresPurchaseOrderReport": "Purchase Order Report",
      "/StoresPurchaseReturnReport": "Purchase Return & Debit Notes Report",
      "/StoresRackClassificationReport": "Barcode Entry & Rack Classification Report",
      "/StoresIntent": "Stores Intent",
      "/StoresIntentApproval": "Store Intent Approval",
      "/StoresIntentHODApproval": "Department Intent Admin Approval",
      "/Generalstorevendor": "General Store Vendor",
      "/GeneralStoresVendor": "General Store Vendor",
      "/StoresAbcVedReport": "Stores ABC & VED Analysis Report",
      "/VendingMachineReport": "Vending Machine Sales & Stock Reconciliation Report",
      "/StoresReportsDashboard": "Stores Reports Dashboard",
      "/StoresItemMasterStockReport": "Stores Item Master Stock Listing",
      "/OutletWiseStockReport": "Outlet Wise Stock Listing",
      "/DrugPurchaseReportsDashboard": "Drug Purchase Report Dashboard",
      "/DrugPurchaseReports": "Drug Purchase Report Dashboard",
      "/DrugPurchaseReturnReport": "Drug Purchase Return & Debit Notes",
      "/DrugPurchaseAnalysisReport": "Drug Purchase Analysis Report",
      "/DrugPreviousDayStockReport": "Drug Previous Day / Daily Stock Report",
      "/DrugSupplierWiseReport": "Drug Supplier-Wise List & Ledger",
      "/DrugNonMovingReport": "Drug Non-Moving Items Report (Dead Stock)",
      "/DrugShortExpiryReport": "Drug Short Expiry & Expired List",
      "/DrugReorderLevelReport": "Drug Reorder Level Indication",
      "/DrugRackClassificationReport": "Drug Barcode Entry & Rack Classification",
      "/DrugSupplierGrnReport": "Drug Supplier-Based GRN Report",
      "/DrugDateGrnReport": "Drug Date-Based GRN Report",
      "/DrugDepartmentIndentReport": "Drug Department-Based Indent Report",
      "/DrugGRNGeneralReport": "Drug Purchase GRN General Report",
      "/DrugIntentReturnReport": "Drug Purchase Intent Approval Report",
      "/DrugAbcVedReport": "Drug Purchase ABC & VED Analysis Report",
      "/DrugOpeningStockReport": "Drug Opening Stock Audit Report",
      "/DrugStockAndSaleReport": "Stock and Sale Report",
      "/complaintshod": "Complaints HOD Approval",
      "/InsuranceReportsDashboard": "Insurance Report Dashboard",
      "/InsuranceReports": "Insurance Report Dashboard",
      "/InsuranceBillsDueList": "Insurance Bills Due List",
      "/InsuranceBillsDueListReport": "Insurance Bills Due List",
      "/InsuranceBillsStatus": "Insurance Bills Status",
      "/InsuranceBillsStatusReport": "Insurance Bills Status Report",
      "/PatientWisePharmacyIpBillReport": "Patient Wise Pharmacy IP Bill Detailed",
      "/PatientWisePharmacyIpBillOldReport": "Patient Wise Pharmacy IP Bill Detailed (Old)",
      "/LabAbstractReportDetailed": "Lab Abstract Report Detailed",
      "/MedicineAbstractReport": "Medicine Abstract Report",
      "/MedicineAbstractOldReport": "Medicine Abstract Report (Old)",
      "/OccupancyListCompanyWiseReport": "Current Occupancy List (Company Wise)",
      "/InsuranceBillsStatusReportPage": "Insurance Bills Status Report",
      "/InsuranceBillsStatusBranchDuesReport": "Insurance Bills Status (Branch Wise) Dues",
      "/CompanywiseRegistrationReport": "Company Wise Patient Registration",
      "/InsuranceDischargeBillAllReport": "Insurance Discharge Bill (All)",
      "/InsuranceDischargeBillsSummaryReport": "Insurance Discharge Patient Bills Summary",
      "/PrescriptionDetailsReport": "Prescription Details Report",
      "/StoresSupplierGrnReport": "Supplier-Based Stores GRN Report",
      "/StoresDateGrnReport": "Date-Based Stores GRN Report",
      "/StoresDepartmentIndentReport": "Department-Based Stores Indent Report",
      "/StoresPurchaseOrderFormat": "Stores Purchase Order Format",
      "/StoresPurchaseReturn": "Stores Purchase Return & Debit Note",
      "/StoresPurchaseAnalysisReport": "Stores Purchase Analysis Report",
      "/StoresPreviousDayStockReport": "Stores Previous Day Stock Report",
      "/StoresSupplierWiseReport": "Stores Supplier-Wise Report",
      "/StoresNonMovingReport": "Stores Non-Moving Items Report",
      "/StoresShortExpiryReport": "Stores Short Expiry Report",
      "/StoresReorderLevelReport": "Stores Reorder Level Indication Report",
      "/StoresRackClassification": "Stores Barcode & Rack Classification",
      "/StoresOpeningStockReport": "Stores Opening Stock Audit Report",
      "/storesopeningstockreport": "Stores Opening Stock Audit Report",
      "/AssetsManagement": "Assets Management",
      "/AssetsMaintainance": "Assets maintenance",
      "/RecycleManagement": "Recycle Management",
      "/AssetInchargeAssign": "Asset Incharge Assigning",
      "/AssetMaintenanceRequest": "Asset Maintenance Request",
      "/AssetMaintenanceApproval": "Asset Maintenance Request Approval",
      "/DischargeBilling": "Discharge Billing",
      "/GatePass": "Patient Gate Pass",
      "/DoctorReport": "Doctor Day/Month Report",
      "/pharmacytabs": "OP Pharmacy Tabs",
      "/ShiftBasisReport": "Shift Basis Report",
      "/DrugB2BReport": "Drug Purchase B2B Invoices Report",
      "/DrugHSNReport": "Drug Purchase HSN Wise Summary Report",
      "/DrugDocsReport": "Drug Purchase Document Summary Report",
      "/StoreB2BReport": "General Stores B2B Invoices Report",
      "/StoreHSNReport": "General Stores HSN Wise Summary Report",
      "/StoreDocsReport": "General Stores Document Summary Report",
      "/PurchaseGSTReport": "Purchase GST Register (GSTR-1 Format)",
      "/OPPharmacySalesReport": "OP Pharmacy Sales GST Register (GSTR-1)",
      "/OPPharmacyB2BReport": "OP Pharmacy Sales - B2B Invoices Report",
      "/OPPharmacyHSNReport": "OP Pharmacy Sales - HSN Wise Summary Report",
      "/OPPharmacyDocsReport": "OP Pharmacy Sales - Document Summary Report",
      "/CashCounterManager": "Cash Counter Manager",
      "/CashCounterShiftManagement": "Cash Counter Shift Management",
      "/BillWiseReport": "BillWiseReport",
      "/DischargeBills": "Discharge Bills",
      "/DischargeBillsDetailed": "Discharge Bills Detailed",
      "/CashierWiseReport": "Cashier Wise Report",
      "/CashierWiseDetailedReport": "Cashier Wise Detailed Report",
      "/InsurancePackages": "Insurance Packages Master",
      "/AdvanceRegistrationInsurence": "Advance Registration (Insurance)",
      "/AdvanceRegistration": "Advance Registration",

      "/BillCancelReport": "Bill Cancel Report",
      "/DiscountBillsReport": "Discount Bills Report",
      "/Feedbackreports": "InPatient Feedback Reports",
      "/FeedbackReports": "InPatient Feedback Reports",
      "/Masteraccountsdashboard": "Master Accounts Reports Dashboard",
      "/MasterAccountsDashboard": "Master Accounts Reports Dashboard",
      "/MasterUnifiedAccountsReport": "Master Unified Accounts Report",
      "/MasterShiftBasisReport": "Master Shift Basis Report",
      "/MasterCashBillsReport": "Master Cash Bills Summary",
      "/MasterDailyCashReport": "Master Daily Cash Report",
      "/MasterCashierWiseReport": "Master Cashier Wise Summary",
      "/MasterCashierDetailedReport": "Master Cashier Detailed Report",
      "/MasterCreditCardReport": "Master Credit Card Report",
      "/MasterDatewiseSummaryReport": "Master Date-Wise Summary",
      "/MasterDepartmentWiseReport": "Master Department-Wise Report",
      "/MasterBillTypeWiseReport": "Master Bill Type-Wise Report",
      "/MasterAdvanceRegistration": "Master Advance Registration",
      "/MasterInsuranceAdvanceReport": "Master Insurance Advance",
      "/MasterIPAdvanceReport": "Master IP Advance Report",
      "/MasterAdmissionVsDischargeReport": "Master Admission vs Discharge Report",
      "/MasterDischargeBillsReport": "Master Discharge Bills Summary",
      "/MasterDischargeDetailedReport": "Master Discharge Detailed",
      "/MasterDebitDueBillsReport": "Master Debit Due Bills",
      "/MasterDiscountBillsReport": "Master Discount Bills Report",
      "/MasterBillCancelReport": "Master Bill Cancel Report",
      "/MasterAccountsAuditReport": "Master Accounts Audit Report",
      "/MasterBillWiseReport": "Master Bill Wise Report",
      "/MasterMiscPaymentReport": "Master Misc Payment Report",
      "/MasterSalesTaxRegister": "Master Sales Tax Register",
      "/MasterDaywiseSalesTaxRegister": "Master Day-wise Sales Tax Register",
      "/MasterOPPharmacyGSTReport": "Master OP Pharmacy Sales GST",
      "/MasterPurchaseGSTReport": "Master Purchase GST Report",
      "/MasterStockReportIpOp": "Master Stock Report IP vs OP",
      "/MasterSalesReturnReport": "Master Sales Return Report",
      "/ConsolidatedBillAnalysis": "Consolidated Bill Analysis",
    };


    const path = location.pathname;
    if (path.startsWith("/SummaryPrint/")) {
      document.title = "Print Summary - Shanmuga Hospital";
    } else if (path.startsWith("/RDReportForm/")) {
      document.title = "RD Report Form - Shanmuga Hospital";
    } else if (path.startsWith("/MHCReportForm/")) {
      document.title = "MHC Report Form - Shanmuga Hospital";
    } else {
      const title = routeTitles[path] || "Shanmuga Hospital Management System";
      document.title = `${title} - Shanmuga Hospital`;
    }
  }, [location.pathname]);

  // Global hotkey to open Outlet Selection Modal on F12
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "F12") {
        e.preventDefault();
        if (userOutlets && userOutlets.length > 1) {
          setShowOutletModal(true);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [userOutlets]);

  // Routes where sidebar is hidden (login page, mobile reg, feedback form, QR scan)
  const publicRoutesList = [
    "/MobileRegistration",
    "/mobileregistration",
    "/self-register",
    "/InPatientFeedbackForm",
    "/OutPatientfeedForm",
    "/outpatientfeedform",
    "/OutPatientFeedbackForm",
    "/outpatientfeedbackform",
    "/InpatientQRScan",
    "/inpatientqrscan",
    "/OutPatientQRScan",
    "/outpatientqrscan",
    "/QRScan",
    "/qrscan",
    "/BreastCancerScreening"
  ];

  const normalizedPath = location.pathname.toLowerCase().replace(/\/$/, "");

  const isPublicPage = publicRoutesList.some((route) => {
    const r = route.toLowerCase();
    return normalizedPath === r || normalizedPath.endsWith(r);
  });

  const hasToken = Boolean(
    localStorage.getItem("access_token") &&
    localStorage.getItem("access_token").trim() !== ""
  );

  const isBreastCancerScreening =
    normalizedPath === "/breastcancerscreening" ||
    normalizedPath.endsWith("/breastcancerscreening");

  const isNoSidebarRoute =
    location.pathname === "/" ||
    (!hasToken && isPublicPage) ||
    (isPublicPage && !isBreastCancerScreening);

  if (isLoading)
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          background: "#f8fafc",
          gap: "14px",
        }}
      >
        <style>{`@keyframes hmsSpin { to { transform: rotate(360deg); } }`}</style>
        <div
          style={{
            width: "42px",
            height: "42px",
            borderRadius: "50%",
            border: "3.5px solid #ccfbf1",
            borderTopColor: "#0f766e",
            animation: "hmsSpin 0.75s linear infinite",
          }}
        />
        <div style={{ fontSize: "0.92rem", fontWeight: 700, color: "#0f172a" }}>
          Loading Shanmuga HMS...
        </div>
      </div>
    );

  // Allow public access to MobileRegistration, Feedback forms, and QR scan pages
  if (!role && !isPublicPage) {
    return (
      <div style={{ color: "red", textAlign: "center", marginTop: "50px" }}>
        Authentication error. Refresh the page.
      </div>
    );
  }

  return (
    <div>
      <ToastContainer position="top-right" autoClose={2000} hideProgressBar={false} closeOnClick pauseOnHover={false} limit={3} />

      {switchingOutletName && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.35)",
            backdropFilter: "blur(3px)",
            WebkitBackdropFilter: "blur(3px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10001,
          }}
        >
          <style>{`@keyframes hmsOutletSpin { to { transform: rotate(360deg); } }`}</style>
          <div
            style={{
              background: "#ffffff",
              padding: "20px 28px",
              borderRadius: "16px",
              boxShadow: "0 20px 40px rgba(15, 23, 42, 0.18)",
              display: "flex",
              alignItems: "center",
              gap: "14px",
              border: "1px solid #e2e8f0",
            }}
          >
            <div
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                border: "3px solid #ccfbf1",
                borderTopColor: "#0f766e",
                animation: "hmsOutletSpin 0.7s linear infinite",
                flexShrink: 0,
              }}
            />
            <div>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#0d9488", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Switching Outlet
              </div>
              <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#0f172a" }}>
                {switchingOutletName}
              </div>
            </div>
          </div>
        </div>
      )}

      {showOutletModal && (
        <OutletSelectionModal
          outlets={userOutlets}
          currentOutletCode={localStorage.getItem("selected_outlet")}
          onClose={
            localStorage.getItem("selected_outlet")
              ? () => setShowOutletModal(false)
              : undefined
          }
          onSelect={(outlet) => {
            localStorage.setItem("selected_outlet", outlet.outlet_code);
            localStorage.setItem("outlet_code", outlet.outlet_code);
            localStorage.setItem("selected_outlet_name", outlet.outlet_name);
            localStorage.setItem("is_stock_outlet", String(Boolean(outlet.is_stock_outlet) || outlet.outlet_code === "OLET006"));
            setShowOutletModal(false);
            setSwitchingOutletName(outlet.outlet_name || outlet.outlet_code);

            const dashboardCandidates = [
              "/Dashboard",
              "/PharmacyStockDashboard",
              "/DoctorDashboard",
              "/DepartmentDashboard",
              "/OPPharmacy",
            ];
            const targetPath =
              dashboardCandidates.find((r) =>
                hasPagePermission(r, allowedActions, dynamicPermissions)
              ) || "/Dashboard";

            setActiveOutletCode(outlet.outlet_code);
            navigate(targetPath, { replace: true });
            setTimeout(() => {
              setSwitchingOutletName("");
            }, 400);
          }}
        />
      )}

      {isNoSidebarRoute ? (
        <div
          style={
            location.pathname === "/"
              ? {
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100vh",
              }
              : {}
          }
        >
          {location.pathname === "/" ? (
            <div>Redirecting based on your role...</div>
          ) : (
            <Routes key={activeOutletCode}>
              <Route
                path="/MobileRegistration"
                element={<MobileRegistration />}
              />
              <Route
                path="/mobileregistration"
                element={<MobileRegistration />}
              />
              <Route
                path="/self-register"
                element={<MobileRegistration />}
              />
              <Route
                path="/InPatientFeedbackForm"
                element={<InPatientFeedbackForm />}
              />
              <Route
                path="/OutPatientfeedForm"
                element={<OutPatientfeedForm />}
              />
              <Route
                path="/outpatientfeedform"
                element={<OutPatientfeedForm />}
              />
              <Route
                path="/OutPatientFeedbackForm"
                element={<OutPatientfeedForm />}
              />
              <Route
                path="/InpatientQRScan"
                element={<InpatientQRScan />}
              />
              <Route
                path="/inpatientqrscan"
                element={<InpatientQRScan />}
              />
              <Route
                path="/OutPatientQRScan"
                element={<OutPatientQRScan />}
              />
              <Route
                path="/outpatientqrscan"
                element={<OutPatientQRScan />}
              />
              <Route
                path="/QRScan"
                element={<InpatientQRScan />}
              />
              <Route
                path="/qrscan"
                element={<InpatientQRScan />}
              />
              <Route
                path="/BreastCancerScreening"
                element={<BreastCancerScreening isPublic={true} />}
              />
            </Routes>


          )}
        </div>

      ) : (
        <>
          <Sidebar
            role={role}
            allowedActions={allowedActions}
            isCollapsed={sidebarCollapsed}
            setIsCollapsed={setSidebarCollapsed}
          />
          <ContentWrapper $collapsed={sidebarCollapsed}>
            <Header
              isSidebarCollapsed={sidebarCollapsed}
              setIsSidebarCollapsed={setSidebarCollapsed}
              onSwitchOutlet={() => setShowOutletModal(true)}
              hasMultipleOutlets={userOutlets.length > 1}
              isStockOutlet={(() => {
                const activeCode = localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code") || "";
                if (activeCode === "OLET006") return true;
                const activeObj = userOutlets.find((o) => o.outlet_code === activeCode);
                if (activeObj) return Boolean(activeObj.is_stock_outlet);
                return localStorage.getItem("is_stock_outlet") === "true";
              })()}
            />
            <Routes key={activeOutletCode}>
              {/* Dashboard */}
              {hasPagePermission(
                "/Dashboard",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/Dashboard" element={<Dashboard />} />}
              {hasPagePermission(
                "/AdvancedDashboard",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/AdvancedDashboard"
                    element={<AdvancedDashboard />}
                  />
                )}
              {hasPagePermission(
                "/ChairmanDashboard",
                allowedActions,
                dynamicPermissions,
              ) && (
                <Route path="/ChairmanDashboard" element={<ChairmanHome />} />
              )}
              {hasPagePermission(
                "/DoctorDashboard",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/DoctorDashboard" element={<DoctorDashboard />} />
                )}

              <Route path="/DepartmentDashboard" element={<DepartmentDashboard />} />

              <Route path="/OPEMRDesk" element={<OPEMRDesk />} />
              <Route path="/VitalWaitingList" element={<VitalWaitingList />} />
              <Route path="/vitalwaitinglist" element={<VitalWaitingList />} />
              <Route path="/Vitaldashboard" element={<Vitaldashboard />} />
              <Route path="/Doctordashboard" element={<Doctordashboard />} />
              <Route path="/Patientlivetracking" element={<Patientlivetracking />} />
              <Route path="/OPDoctorlogin" element={<OPDoctorlogin />} />
              <Route path="/opdoctorlogin" element={<OPDoctorlogin />} />
              <Route path="/OPDoctorLogin" element={<OPDoctorlogin />} />

              {/* Inpatient EMR Desk & Clinical Notes */}
              <Route path="/IPEMRDesk" element={<IPEMRDesk />} />
              <Route path="/ipemrdesk" element={<IPEMRDesk />} />
              <Route path="/IPEMR" element={<IPEMRDesk />} />
              <Route path="/ipemr" element={<IPEMRDesk />} />
              <Route path="/IPDoctorNotes" element={<IPEMRDesk />} />
              <Route path="/ipdoctornotes" element={<IPEMRDesk />} />
              <Route path="/IPDoctorLogin" element={<IPEMRDesk />} />
              <Route path="/ipdoctorlogin" element={<IPEMRDesk />} />
              <Route path="/IPDoctorlogin" element={<IPEMRDesk />} />

              {/* Inpatient Nursing Desk & Notes */}
              <Route path="/IPNursingDesk" element={<IPNursingDesk />} />
              <Route path="/ipnursingdesk" element={<IPNursingDesk />} />
              <Route path="/IPNursingNotes" element={<IPNursingDesk />} />
              <Route path="/ipnursingnotes" element={<IPNursingDesk />} />

              {/* Inpatient Patient Clinical History */}
              <Route path="/IPPatientHistory" element={<IPPatientHistory />} />
              <Route path="/ippatienthistory" element={<IPPatientHistory />} />

              {/* Inpatient Doctor Dashboard & Analytics Report */}
              <Route path="/IPDoctorDashboard" element={<IPDoctorDashboard />} />
              <Route path="/ipdoctordashboard" element={<IPDoctorDashboard />} />
              <Route path="/IPDoctorReport" element={<IPDoctorDashboard defaultTab="report" />} />
              <Route path="/ipdoctorreport" element={<IPDoctorDashboard defaultTab="report" />} />
              {hasPagePermission(
                "/VitalWaitingList",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/VitalWaitingList" element={<VitalWaitingList />} />}

              {/* User Permission Manager */}
              {hasPagePermission(
                "/UserPermissions",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/UserPermissions"
                    element={<UserPermissionManager />}
                  />
                )}

              {/* Sidebar Configuration Editor */}
              {hasPagePermission(
                "/SidebarConfiguration",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/SidebarConfiguration"
                    element={<SidebarEditor />}
                  />
                )}

              {/* ABDM Settings */}
              {hasPagePermission(
                "/ABDMSettings",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/ABDMSettings"
                    element={<ABDMSettings />}
                  />
                )}

              {/* Employee Master */}
              <Route path="/EmployeeMaster" element={<EmployeeMaster />} />
              <Route path="/employeemaster" element={<EmployeeMaster />} />

              {/* Communication Log */}
              {hasPagePermission(
                "/CommunicationLog",
                allowedActions,
                dynamicPermissions,
              ) && (
                <>
                  <Route path="/CommunicationLog" element={<CommunicationLog />} />
                  <Route path="/communicationlog" element={<CommunicationLog />} />
                </>
              )}
              {hasPagePermission(
                "/CommunicationLogs",
                allowedActions,
                dynamicPermissions,
              ) && (
                <>
                  <Route path="/CommunicationLogs" element={<CommunicationLog />} />
                  <Route path="/communicationlogs" element={<CommunicationLog />} />
                </>
              )}

              {/* InPatient Feedback Form */}
              <Route
                path="/InPatientFeedbackForm"
                element={<InPatientFeedbackForm />}
              />


              {/* Front Office */}
              {hasPagePermission(
                "/Admission",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/Admission" element={<Admission />} />}

              {hasPagePermission(
                "/Vaccination",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/Vaccination" element={<Vaccination />} />}

              {hasPagePermission(
                "/IPAdvance",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/IPAdvance" element={<IPAdvance />} />}

              {hasPagePermission(
                "/IPAdvanceReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/IPAdvanceReport" element={<IPAdvanceReport />} />
                )}

              {hasPagePermission(
                "/PatientRegistrationForm",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <>
                    <Route
                      path="/PatientRegistrationForm"
                      element={<PatientRegistrationForm />}
                    />
                    <Route path="/ABHAPatients" element={<ABHAPatients />} />
                    <Route path="/ABDMConsents" element={<ABDMConsents />} />
                    <Route path="/ABDMHIU" element={<ABDMHIURecords />} />
                    <Route path="/ABDMRegistry" element={<ABDMRegistry />} />
                    <Route path="/ABDMScanAndPay" element={<ABDMScanAndPay />} />
                  </>
                )}
              {(hasPagePermission(
                "/Enquiry",
                allowedActions,
                dynamicPermissions,
              ) || hasPagePermission(
                "/PatientInquiry",
                allowedActions,
                dynamicPermissions,
              )) && (
                  <>
                    <Route path="/Enquiry" element={<Enquiry />} />
                    <Route path="/PatientInquiry" element={<Enquiry />} />
                    <Route path="/PatientEnquiry" element={<Enquiry />} />
                  </>
                )}
              {hasPagePermission(
                "/RegistrationBills",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/RegistrationBills"
                    element={<RegistrationBills />}
                  />
                )}

              {hasPagePermission(
                "/PatientsMaster",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/PatientsMaster"
                    element={<PatientsMaster />}
                  />
                )}

              {hasPagePermission(
                "/Summary",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/Summary" element={<Summary />} />}

              {hasPagePermission(
                "/Summary",
                allowedActions,
                dynamicPermissions,
              ) && ( // Print uses Summary permission
                  <Route path="/SummaryPrint/:ipNo" element={<SummaryPrint />} />
                )}
              {hasPagePermission(
                "/DischargeReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/DischargeReport" element={<DischargeReport />} />
                )}
              {hasPagePermission(
                "/DischargeBilling",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/DischargeBilling"
                    element={<DischargeBilling />}
                  />
                )}
              {hasPagePermission(
                "/GatePass",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <>
                    <Route path="/GatePass" element={<GatePass />} />
                    <Route path="/gatepass" element={<GatePass />} />
                  </>
                )}

              {/* Insurance */}
              {hasPagePermission(
                "/InsurancePackages",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/InsurancePackages"
                    element={<InsurancePackages />}
                  />
                )}
              {hasPagePermission(
                "/InsuranceProvider",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/InsuranceProvider"
                    element={<InsuranceProvider />}
                  />
                )}
              {hasPagePermission(
                "/InsuranceClaim",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/InsuranceClaim" element={<InsuranceClaim />} />
                )}

              {/* Nursing Station */}
              {hasPagePermission(
                "/RoomShifting",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/RoomShifting" element={<RoomShifting />} />}
              {hasPagePermission(
                "/wardrequest",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/wardrequest" element={<Wardrequest />} />}
              {hasPagePermission(
                "/LabWardRequest",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/LabWardRequest" element={<LabWardRequest />} />
                )}
              {hasPagePermission(
                "/LaundryAdmin",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/LaundryAdmin" element={<LaundryAdmin />} />}

              {/* Rooms */}
              {hasPagePermission(
                "/RoomEnquiry",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/RoomEnquiry" element={<RoomEnquiry />} />}
              <Route path="/RoomCleaningChecklist" element={<RoomDischargeCleaningChecklist />} />
              <Route path="/roomcleaningchecklist" element={<RoomDischargeCleaningChecklist />} />
              <Route path="/RoomDischargeCleaningChecklist" element={<RoomDischargeCleaningChecklist />} />
              {hasPagePermission(
                "/RoomCategory",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/RoomCategory" element={<RoomCategory />} />}
              {hasPagePermission(
                "/Room",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/Room" element={<Room />} />}
              {hasPagePermission(
                "/Block",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/Block" element={<Block />} />}
              {hasPagePermission(
                "/NursingStation",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <>
                    <Route path="/crash-cart" element={<CrashCartChecklist />} />
                    <Route path="/Medicinechart" element={<Medicinechart />} />
                    <Route path="/NursingStation" element={<NursingStation />} />
                  </>
                )}
              {hasPagePermission(
                "/RoomKitItems",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/RoomKitItems" element={<RoomKitItems />} />}
              {hasPagePermission(
                "/RoomServiceDescription",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/RoomServiceDescription"
                    element={<RoomServiceDescription />}
                  />
                )}
              {hasPagePermission(
                "/PurchaseRequisition",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/PurchaseRequisition"
                    element={<PurchaseRequisition />}

                  />
                )}
              {hasPagePermission(
                "/PurchaseRequisitionApproval",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/PurchaseRequisitionApproval"
                    element={<PurchaseRequisitionApproval />}

                  />
                )}

              {hasPagePermission(
                "/MedicineTracking",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/MedicineTracking"
                    element={<MedicineTracking />}

                  />
                )}

              {/* Inventory */}
              {hasPagePermission(
                "/VendorManagement",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/VendorManagement"
                    element={<VendorManagement />}
                  />
                )}
              {hasPagePermission(
                "/ChemicalComposition",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/ChemicalComposition"
                    element={<ChemicalComposition />}
                  />
                )}
              {hasPagePermission(
                "/PharmacyCategory",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/PharmacyCategory"
                    element={<PharmacyCategory />}
                  />
                )}

              {hasPagePermission(
                "/GRNGeneration",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/GRNGeneration" element={<GRNGeneration />} />}
              {hasPagePermission(
                "/GRNAnalysis",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/GRNAnalysis" element={<GRNAnalysis />} />}
              {(hasPagePermission("/GRNReceive", allowedActions, dynamicPermissions) ||
                hasPagePermission("/GRNAnalysis", allowedActions, dynamicPermissions)) && (
                  <Route path="/GRNReceive" element={<GRNReceive />} />
                )}

              {hasPagePermission(
                "/StockTransfer",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/StockTransfer" element={<StockTransfer />} />}

              {hasPagePermission(
                "/ExpiryMedicines",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/ExpiryMedicines" element={<ExpiryMedicines />} />}
              {hasPagePermission(
                "/ExpiryMedicine",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/ExpiryMedicine" element={<ExpiryMedicines />} />}

              {hasPagePermission(
                "/PurchaseReturn",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/PurchaseReturn" element={<PurchaseReturn />} />
                )}

              {hasPagePermission(
                "/PhysicalStockEntry",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/PhysicalStockEntry"
                    element={<PhysicalStockEntry />}
                  />
                )}

              {hasPagePermission(
                "/PhysicalStockApproval",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/PhysicalStockApproval"
                    element={<PhysicalStockApproval />}
                  />
                )}

              {hasPagePermission(
                "/PharmacyNotification",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/PharmacyNotification"
                    element={<PharmacyNotification />}
                  />
                )}

              {hasPagePermission(
                "/MedicineTracking",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/MedicineTracking"
                    element={<MedicineTracking />}
                  />
                )}

              {hasPagePermission(
                "/PharmacyItemMaster",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/PharmacyItemMaster"
                    element={<PharmacyItemMaster />}
                  />
                )}

              {(hasPagePermission(
                "/PharmacyStockList",
                allowedActions,
                dynamicPermissions,
              ) ||
                hasPagePermission(
                  "/PharmacyItemMaster",
                  allowedActions,
                  dynamicPermissions,
                )) && (
                  <Route
                    path="/PharmacyStockList"
                    element={<PharmacyStockList />}
                  />
                )}

              {hasPagePermission(
                "/MedicineRequisition",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/MedicineRequisition"
                    element={<MedicineRequisition />}
                  />
                )}

              {hasPagePermission(
                "/MedicineRequisitionApproval",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/MedicineRequisitionApproval"
                    element={<MedicineRequisitionApproval />}
                  />
                )}

              {hasPagePermission(
                "/PurchaseOrder",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/PurchaseOrder" element={<PurchaseOrder />} />}

              {hasPagePermission(
                "/PurchaseOrderApproval",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/PurchaseOrderApproval"
                    element={<PurchaseOrderApproval />}
                  />
                )}


              {/* Doctor Master */}
              {hasPagePermission(
                "/DoctorList",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/DoctorList" element={<DoctorList />} />}
              {hasPagePermission(
                "/DoctorList",
                allowedActions,
                dynamicPermissions,
              ) && ( // Schedule linked to Doctor List
                  <Route
                    path="/DoctorSchedule/:employee_id"
                    element={<DoctorSchedule />}
                  />
                )}
              {/* Doctor Fee Cuts */}
              {hasPagePermission(
                "/DoctorFeeCuts",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/DoctorFeeCuts"
                    element={<DoctorFeeCuts />}
                  />
                )}
              {hasPagePermission(
                "/DoctorFeeCuts",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/DoctorFeeCutsReport"
                    element={<DoctorFeeCutsReport />}
                  />
                )}

              {/* Investigation Billing */}
              {hasPagePermission(
                "/InvestigationBilling",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/InvestigationBilling"
                    element={<InvestigationBilling />}
                  />
                )}
              {hasPagePermission(
                "/ViewBills",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/ViewBills" element={<ViewBills />} />}
              {hasPagePermission(
                "/ViewEstimate",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/ViewEstimate" element={<ViewEstimate />} />}
              {hasPagePermission(
                "/ViewEstimate",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/PrintModal" element={<PrintModal />} />}

              {/* Investigation Reports */}
              {hasPagePermission(
                "/RDList",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/RDList" element={<RDList />} />}
              {hasPagePermission(
                "/RDList",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/RDReportForm/:uhid/:subUhid"
                    element={<RDReportForm />}
                  />
                )}
              {hasPagePermission(
                "/RDList",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/RDPrint" element={<RDPrint />} />}
              {hasPagePermission(
                "/JRDReport",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/JRDReport" element={<JRDReport />} />}
              {hasPagePermission(
                "/TumourBoardCertification",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/TumourBoardCertification" element={<TumourBoardCertificaiton />} />}

              {/* MHC Reports */}
              {(hasPagePermission(
                "/MHCList",
                allowedActions,
                dynamicPermissions,
              ) ||
                hasPagePermission(
                  "/MHCReviewList",
                  allowedActions,
                  dynamicPermissions,
                )) && (
                  <>
                    <Route path="/MHCList" element={<MHCList />} />
                    <Route path="/MHCReviewList" element={<MHCReviewList />} />
                    <Route
                      path="/MHCReportForm/:package_id/:investBillNo"
                      element={<MHCReportForm />}
                    />
                    <Route
                      path="/MHCReportForm/:uhid/:subUhid"
                      element={<MHCReportForm />}
                    />
                    <Route
                      path="/MHCReportForm"
                      element={<MHCReportForm />}
                    />
                    <Route
                      path="/mhc/report/:investBillNo"
                      element={<MHCReportForm />}
                    />
                    <Route
                      path="/Masterhealthcheck"
                      element={<Masterhealthcheck />}
                    />
                    <Route
                      path="/MasterHealthcheckupReport"
                      element={<MasterHealthcheckupReport />}
                    />
                    <Route
                      path="/MasterHealthcheckupDashboard"
                      element={<MasterHealthcheckupDashboard />}
                    />
                    <Route
                      path="/MHCBillAnalysis"
                      element={<MHCBillAnalysis />}
                    />
                    <Route
                      path="/Masterhealthcheckupfollowup"
                      element={<Masterhealthcheckupfollowup />}
                    />
                    <Route
                      path="/Masterhealthcheckupfollowupreport"
                      element={<Masterhealthcheckupfollowupreport />}
                    />
                  </>
                )}
              {/* Packages */}
              {hasPagePermission(
                "/Package",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/Package" element={<Package />} />}

              {/* Medicine Packages */}
              {hasPagePermission(
                "/Package",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/MedicinePackage" element={<MedicinePackage />} />
                )}

              {/* Investigationprice */}
              {hasPagePermission(
                "/Investigationprice",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/Investigationprice"
                    element={<Investigationprice />}
                  />
                )}
              {/* BillType */}
              {hasPagePermission(
                "/BillType",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <>
                    <Route path="/BillType" element={<BillType />} />
                    <Route path="/CustomerType" element={<CustomerType />} />
                  </>
                )}
              {/* Reports */}
              {hasPagePermission(
                "/DeptBUDReport",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/DeptBUDReport" element={<DeptBUDReport />} />}
              {hasPagePermission(
                "/DoctorReport",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/DoctorReport" element={<DoctorReport />} />}

              {hasPagePermission(
                "/FrontOfficeReports",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/FrontOfficeReports"
                    element={<FrontOfficeReports />}
                  />
                )}
              {hasPagePermission("/MarketingReport", [
                "FrontOfficeReports_read",
              ]) && (
                  <Route path="/MarketingReport" element={<MarketingReport />} />
                )}
              {hasPagePermission(
                "/AccountsReports",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <>
                    <Route path="/AccountsReports" element={<AccountsReports />} />
                    <Route path="/DiscountBillsReport" element={<DiscountBillsReport />} />
                  </>
                )}
              {hasPagePermission(
                "/PharmacyExpiryReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/PharmacyExpiryReport"
                    element={<PharmacyExpiryReport />}
                  />
                )}
              {(hasPagePermission(
                "/PharmacyStockDashboard",
                allowedActions,
                dynamicPermissions,
              ) ||
                hasPagePermission(
                  "/PharmacyExpiryReport",
                  allowedActions,
                  dynamicPermissions,
                ) ||
                ((localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code")) === "OLET006")) && (
                  <Route
                    path="/PharmacyStockDashboard"
                    element={<PharmacyStockDashboard />}
                  />
                )}

              {/* Velavan */}
              {hasPagePermission(
                "/InvoiceGeneration",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/InvoiceGeneration"
                    element={<InvoiceGeneration />}
                  />
                )}
              {hasPagePermission(
                "/InvoiceReport",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/InvoiceReport" element={<InvoiceReport />} />}
              {hasPagePermission(
                "/AddVelavanItems",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/AddVelavanItems" element={<AddVelavanItems />} />
                )}
              {hasPagePermission(
                "/VelavanItemList",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/VelavanItemList" element={<VelavanItemList />} />
                )}
              {hasPagePermission(
                "/AddVelavanVendors",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/AddVelavanVendors"
                    element={<AddVelavanVendors />}
                  />
                )}
              {hasPagePermission(
                "/VelavanVendorList",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/VelavanVendorList"
                    element={<VelavanVendorList />}
                  />
                )}
              {hasPagePermission(
                "/VelavanDashboard",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/VelavanDashboard"
                    element={<VelavanDashboard />}
                  />
                )}
              {hasPagePermission(
                "/ImplantRequestReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/ImplantRequestReport"
                    element={<ImplantRequestReport />} // Replace with the correct component
                  />
                )}
              {hasPagePermission(
                "/PendingImplantRequestNotifier",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/PendingImplantRequestNotifier"
                    element={<PendingImplantRequestNotifier />} // Replace with the correct component
                  />
                )}
              {hasPagePermission(
                "/SalesBilling",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/SalesBilling"
                    element={<SalesBilling />} // Replace with the correct component
                  />
                )}
              {hasPagePermission(
                "/SalesReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/SalesReport"
                    element={<SalesReport />} // Replace with the correct component
                  />
                )}
              {hasPagePermission(
                "/AddVelavanCustomers",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/AddVelavanCustomers"
                    element={<AddVelavanCustomers />} // Replace with the correct component
                  />
                )}
              {hasPagePermission(
                "/VelavanCustomerList",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/VelavanCustomerList"
                    element={<VelavanCustomerList />} // Replace with the correct component
                  />
                )}
              {hasPagePermission("/Items", allowedActions) && (
                <Route path="/Items" element={<Items />} />
              )}
              {hasPagePermission("/StoresGRNGeneration", allowedActions) && (
                <Route
                  path="/StoresGRNGeneration"
                  element={<StoresGRNGeneration />}
                />
              )}
              {hasPagePermission("/StoresGRNReport", allowedActions) && (
                <Route path="/StoresGRNReport" element={<StoresGRNReport />} />
              )}
              {hasPagePermission("/StoresIntent", allowedActions) && (
                <Route path="/StoresIntent" element={<StoresIntent />} />
              )}
              {hasPagePermission("/StoreIntentApproval", allowedActions) && (
                <Route
                  path="/StoreIntentApproval"
                  element={<StoreIntentApproval />}
                />
              )}
              <Route
                path="/StoresIntentHODApproval"
                element={<StoresIntentHODApproval />}
              />
              <Route
                path="/CathLabIndent"
                element={<CathLabIndent />}
              />
              {hasPagePermission("/Generalstorevendor", allowedActions) && (
                <Route
                  path="/Generalstorevendor"
                  element={<Generalstorevendor />}
                />
              )}
              {hasPagePermission("/GeneralStoresVendor", allowedActions) && (
                <Route
                  path="/GeneralStoresVendor"
                  element={<Generalstorevendor />}
                />
              )}
              <Route path="/LabDailyUsage" element={<LabDailyUsage />} />
              <Route path="/LabRequest" element={<LabRequest />} />
              <Route path="/LabRequirements" element={<LabRequirements />} />
              <Route path="/LabInventoryReport" element={<LabInventoryReport />} />
              <Route path="/StoresAbcVedReport" element={<StoresAbcVedReport />} />
              <Route path="/VendingMachineReport" element={<VendingMachineReport />} />
              <Route path="/StoresReportsDashboard" element={<StoresReportsDashboard />} />
              <Route path="/DrugPurchaseReportsDashboard" element={<DrugPurchaseReportsDashboard />} />
              <Route path="/DrugPurchaseReports" element={<DrugPurchaseReportsDashboard />} />
              <Route path="/DrugPurchaseReturnReport" element={<DrugPurchaseReturnReport />} />
              <Route path="/DrugPurchaseAnalysisReport" element={<DrugPurchaseAnalysisReport />} />
              <Route path="/DrugPreviousDayStockReport" element={<DrugPreviousDayStockReport />} />
              <Route path="/DrugSupplierWiseReport" element={<DrugSupplierWiseReport />} />
              <Route path="/DrugNonMovingReport" element={<DrugNonMovingReport />} />
              <Route path="/DrugShortExpiryReport" element={<DrugShortExpiryReport />} />
              <Route path="/DrugReorderLevelReport" element={<DrugReorderLevelReport />} />
              <Route path="/DrugRackClassificationReport" element={<DrugRackClassificationReport />} />
              <Route path="/DrugSupplierGrnReport" element={<DrugSupplierGrnReport />} />
              <Route path="/DrugDateGrnReport" element={<DrugDateGrnReport />} />
              <Route path="/DrugDepartmentIndentReport" element={<DrugDepartmentIndentReport />} />
              <Route path="/DrugGRNGeneralReport" element={<DrugGRNGeneralReport />} />
              <Route path="/DrugIntentReturnReport" element={<DrugIntentReturnReport />} />
              <Route path="/DrugAbcVedReport" element={<DrugAbcVedReport />} />
              <Route path="/DrugOpeningStockReport" element={<DrugOpeningStockReport />} />
              <Route path="/DrugStockAndSaleReport" element={<DrugStockAndSaleReport />} />
              <Route path="/InsuranceReportsDashboard" element={<InsuranceReportsDashboard />} />
              <Route path="/InsuranceReports" element={<InsuranceReportsDashboard />} />
              <Route path="/InsuranceBillsDueList" element={<InsuranceBillsDueList />} />
              <Route path="/InsuranceBillsDueListReport" element={<InsuranceBillsDueList />} />
              <Route path="/InsuranceBillsStatus" element={<InsuranceBillsStatus />} />
              <Route path="/InsuranceBillsStatusReport" element={<InsuranceBillsStatusReport />} />
              <Route path="/PatientWisePharmacyIpBillReport" element={<PatientWisePharmacyIpBillReport />} />
              <Route path="/PatientWisePharmacyIpBillOldReport" element={<PatientWisePharmacyIpBillOldReport />} />
              <Route path="/LabAbstractReportDetailed" element={<LabAbstractReportDetailed />} />
              <Route path="/MedicineAbstractReport" element={<MedicineAbstractReport />} />
              <Route path="/medicineabstractreport" element={<MedicineAbstractReport />} />
              <Route path="/MedicineAbstractOldReport" element={<MedicineAbstractOldReport />} />
              <Route path="/medicineabstractoldreport" element={<MedicineAbstractOldReport />} />
              <Route path="/OccupancyListCompanyWiseReport" element={<OccupancyListCompanyWiseReport />} />
              <Route path="/InsuranceBillsStatusReportPage" element={<InsuranceBillsStatusReportPage />} />
              <Route path="/InsuranceBillsStatusBranchDuesReport" element={<InsuranceBillsStatusBranchDuesReport />} />
              <Route path="/CompanywiseRegistrationReport" element={<CompanywiseRegistrationReport />} />
              <Route path="/InsuranceDischargeBillAllReport" element={<InsuranceDischargeBillAllReport />} />
              <Route path="/InsuranceDischargeBillsSummaryReport" element={<InsuranceDischargeBillsSummaryReport />} />
              <Route path="/PrescriptionDetailsReport" element={<PrescriptionDetailsReport />} />
              <Route path="/StoresGRNGeneralReport" element={<StoresGRNGeneralReport />} />
              <Route path="/StoresIntentReturnReport" element={<StoresIntentReturnReport />} />
              <Route path="/StoresPurchaseOrderReport" element={<StoresPurchaseOrderReport />} />
              <Route path="/StoresPurchaseReturnReport" element={<StoresPurchaseReturnReport />} />
              <Route path="/StoresRackClassificationReport" element={<StoresRackClassificationReport />} />
              <Route path="/StoresSupplierGrnReport" element={<StoresSupplierGrnReport />} />
              <Route path="/StoresDateGrnReport" element={<StoresDateGrnReport />} />
              <Route path="/StoresDepartmentIndentReport" element={<StoresDepartmentIndentReport />} />
              <Route path="/OPPharmacySalesReport" element={<OPPharmacySalesReport />} />
              <Route path="/OPPharmacyB2BReport" element={<OPPharmacyB2BReport />} />
              <Route path="/OPPharmacyHSNReport" element={<OPPharmacyHSNReport />} />
              <Route path="/OPPharmacyDocsReport" element={<OPPharmacyDocsReport />} />
              <Route path="/UnifiedAccountsReport" element={<UnifiedAccountsReport />} />
              <Route path="/Masteraccountsdashboard" element={<MasterAccountsDashboard />} />
              <Route path="/MasterAccountsDashboard" element={<MasterAccountsDashboard />} />
              <Route path="/MasterUnifiedAccountsReport" element={<UnifiedAccountsReport />} />
              <Route path="/MasterShiftBasisReport" element={<MasterShiftBasisReport />} />
              <Route path="/MasterCashBillsReport" element={<MasterCashBillsReport />} />
              <Route path="/MasterDailyCashReport" element={<MasterDailyCashReport />} />
              <Route path="/MasterCashierWiseReport" element={<MasterCashierWiseReport />} />
              <Route path="/MasterCashierDetailedReport" element={<MasterCashierDetailedReport />} />
              <Route path="/MasterCreditCardReport" element={<MasterCreditCardReport />} />
              <Route path="/MasterDatewiseSummaryReport" element={<MasterDatewiseSummaryReport />} />
              <Route path="/MasterDepartmentWiseReport" element={<MasterDepartmentWiseReport />} />
              <Route path="/MasterBillTypeWiseReport" element={<MasterBillTypeWiseReport />} />
              <Route path="/MasterDoctorRevenueReport" element={<MasterDoctorRevenueReport />} />
              <Route path="/MasterDoctorWiseIPCollection" element={<MasterDoctorWiseIPCollection />} />
              <Route path="/MasterDoctorWiseOPCollection" element={<MasterDoctorWiseOPCollection />} />
              <Route path="/MasterAdvanceRegistration" element={<MasterAdvanceRegistration />} />
              <Route path="/MasterInsuranceAdvanceReport" element={<MasterInsuranceAdvanceReport />} />
              <Route path="/MasterIPAdvanceReport" element={<MasterIPAdvanceReport />} />
              <Route path="/MasterAdmissionVsDischargeReport" element={<MasterAdmissionVsDischargeReport />} />
              <Route path="/MasterDischargeBillsReport" element={<MasterDischargeBillsReport />} />
              <Route path="/MasterDischargeDetailedReport" element={<MasterDischargeDetailedReport />} />
              <Route path="/MasterDebitDueBillsReport" element={<MasterDebitDueBillsReport />} />
              <Route path="/MasterDiscountBillsReport" element={<MasterDiscountBillsReport />} />
              <Route path="/MasterBillCancelReport" element={<MasterBillCancelReport />} />
              <Route path="/MasterAccountsAuditReport" element={<MasterAccountsAuditReport />} />
              <Route path="/MasterBillWiseReport" element={<MasterBillWiseReport />} />
              <Route path="/MasterAllConsolidatedBillReport" element={<MasterAllConsolidatedBillReport />} />
              <Route path="/ConsolidatedBillAnalysis" element={<ConsolidatedBillAnalysis />} />
              <Route path="/MasterMiscPaymentReport" element={<MasterMiscPaymentReport />} />
              <Route path="/MasterSalesTaxRegister" element={<MasterSalesTaxRegister />} />
              <Route path="/MasterDaywiseSalesTaxRegister" element={<MasterDaywiseSalesTaxRegister />} />
              <Route path="/MasterOPPharmacyGSTReport" element={<MasterOPPharmacyGSTReport />} />
              <Route path="/MasterPurchaseGSTReport" element={<MasterPurchaseGSTReport />} />
              <Route path="/MasterDrugPurchaseB2B" element={<MasterPurchaseGSTReport defaultSourceType="drug" defaultTab="b2b" lockedSourceType={true} lockedTab={true} title="Drug Purchase - B2B Invoices" />} />
              <Route path="/MasterDrugHSNReport" element={<MasterPurchaseGSTReport defaultSourceType="drug" defaultTab="hsn" lockedSourceType={true} lockedTab={true} title="Drug Purchase - HSN Wise Summary" />} />
              <Route path="/MasterDrugDocsReport" element={<MasterPurchaseGSTReport defaultSourceType="drug" defaultTab="docs" lockedSourceType={true} lockedTab={true} title="Drug Purchase - Document Summary" />} />
              <Route path="/MasterStoreB2BReport" element={<MasterPurchaseGSTReport defaultSourceType="stores" defaultTab="b2b" lockedSourceType={true} lockedTab={true} title="General Stores - B2B Invoices" />} />
              <Route path="/MasterStoreHSNReport" element={<MasterPurchaseGSTReport defaultSourceType="stores" defaultTab="hsn" lockedSourceType={true} lockedTab={true} title="General Stores - HSN Wise Summary" />} />
              <Route path="/MasterStoreDocsReport" element={<MasterPurchaseGSTReport defaultSourceType="stores" defaultTab="docs" lockedSourceType={true} lockedTab={true} title="General Stores - Document Summary" />} />
              <Route path="/MasterOPPharmacySalesInvoices" element={<MasterOPPharmacyGSTReport defaultTab="invoices" lockedTab={true} title="OP Pharmacy Sales - Invoices" />} />
              <Route path="/MasterOPPharmacySalesHSN" element={<MasterOPPharmacyGSTReport defaultTab="hsn" lockedTab={true} title="OP Pharmacy Sales - HSN Wise Summary" />} />
              <Route path="/MasterOPPharmacySalesDocs" element={<MasterOPPharmacyGSTReport defaultTab="docs" lockedTab={true} title="OP Pharmacy Sales - Document Summary" />} />
              <Route path="/MasterStockReportIpOp" element={<MasterStockReportIpOp />} />
              <Route path="/MasterSalesReturnReport" element={<MasterSalesReturnReport />} />
              <Route path="/StoresPurchaseOrderFormat" element={<StoresPurchaseOrderFormat />} />
              <Route path="/StoresPurchaseReturn" element={<StoresPurchaseReturn />} />
              <Route path="/StoresPurchaseAnalysisReport" element={<StoresPurchaseAnalysisReport />} />
              <Route path="/StoresPreviousDayStockReport" element={<StoresPreviousDayStockReport />} />
              <Route path="/StoresSupplierWiseReport" element={<StoresSupplierWiseReport />} />
              <Route path="/StoresNonMovingReport" element={<StoresNonMovingReport />} />
              <Route path="/StoresShortExpiryReport" element={<StoresShortExpiryReport />} />
              <Route path="/StoresReorderLevelReport" element={<StoresReorderLevelReport />} />
              <Route path="/StoresRackClassification" element={<StoresRackClassification />} />
              <Route path="/StoresOpeningStockReport" element={<StoresOpeningStockReport />} />
              <Route path="/StoresItemMasterStockReport" element={<StoresItemMasterStockReport />} />
              <Route path="/stores-item-master-stock-report" element={<StoresItemMasterStockReport />} />
              <Route path="/OutletWiseStockReport" element={<OutletWiseStockReport />} />
              <Route path="/outlet-wise-stock-report" element={<OutletWiseStockReport />} />
              <Route path="/storesopeningstockreport" element={<StoresOpeningStockReport />} />
              {hasPagePermission("/StoresReportsDashboard", allowedActions, dynamicPermissions) && (
                <Route path="/StoresReportsDashboard" element={<StoresReportsDashboard />} />
              )}
              {hasPagePermission("/StoresSupplierGrnReport", allowedActions, dynamicPermissions) && (
                <Route path="/StoresSupplierGrnReport" element={<StoresSupplierGrnReport />} />
              )}
              {hasPagePermission("/StoresDateGrnReport", allowedActions, dynamicPermissions) && (
                <Route path="/StoresDateGrnReport" element={<StoresDateGrnReport />} />
              )}
              {hasPagePermission("/StoresDepartmentIndentReport", allowedActions, dynamicPermissions) && (
                <Route path="/StoresDepartmentIndentReport" element={<StoresDepartmentIndentReport />} />
              )}
              {hasPagePermission("/StoresPurchaseOrderFormat", allowedActions, dynamicPermissions) && (
                <Route path="/StoresPurchaseOrderFormat" element={<StoresPurchaseOrderFormat />} />
              )}
              {hasPagePermission("/StoresPurchaseReturn", allowedActions, dynamicPermissions) && (
                <Route path="/StoresPurchaseReturn" element={<StoresPurchaseReturn />} />
              )}
              {hasPagePermission("/StoresPurchaseAnalysisReport", allowedActions, dynamicPermissions) && (
                <Route path="/StoresPurchaseAnalysisReport" element={<StoresPurchaseAnalysisReport />} />
              )}
              {hasPagePermission("/StoresPreviousDayStockReport", allowedActions, dynamicPermissions) && (
                <Route path="/StoresPreviousDayStockReport" element={<StoresPreviousDayStockReport />} />
              )}
              {hasPagePermission("/StoresSupplierWiseReport", allowedActions, dynamicPermissions) && (
                <Route path="/StoresSupplierWiseReport" element={<StoresSupplierWiseReport />} />
              )}
              {hasPagePermission("/StoresNonMovingReport", allowedActions, dynamicPermissions) && (
                <Route path="/StoresNonMovingReport" element={<StoresNonMovingReport />} />
              )}
              {hasPagePermission("/StoresShortExpiryReport", allowedActions, dynamicPermissions) && (
                <Route path="/StoresShortExpiryReport" element={<StoresShortExpiryReport />} />
              )}
              {hasPagePermission("/StoresReorderLevelReport", allowedActions, dynamicPermissions) && (
                <Route path="/StoresReorderLevelReport" element={<StoresReorderLevelReport />} />
              )}
              {hasPagePermission("/StoresRackClassification", allowedActions, dynamicPermissions) && (
                <Route path="/StoresRackClassification" element={<StoresRackClassification />} />
              )}
              {hasPagePermission("/VendingMachineReport", allowedActions, dynamicPermissions) && (
                <Route path="/VendingMachineReport" element={<VendingMachineReport />} />
              )}
              {hasPagePermission("/AssetsManagement", allowedActions) && (
                <Route
                  path="/AssetsManagement"
                  element={<AssetsManagement />}
                />
              )}

              {hasPagePermission("/AssetsMaintainance", allowedActions) && (
                <Route
                  path="/AssetsMaintainance"
                  element={<AssetsMaintainance />}
                />
              )}
              {hasPagePermission("/DietOrder", allowedActions) && (
                <Route path="/DietOrder" element={<DietOrder />} />
              )}
              {hasPagePermission("/DietOrderReport", allowedActions) && (
                <Route path="/DietOrderReport" element={<DietOrderReport />} />
              )}
              {hasPagePermission("/RecycleManagement", allowedActions) && (
                <Route
                  path="/RecycleManagement"
                  element={<RecycleManagement />}
                />
              )}
              {hasPagePermission("/AssetInchargeAssign", allowedActions) && (
                <Route
                  path="/AssetInchargeAssign"
                  element={<AssetInchargeAssign />}
                />
              )}
              {hasPagePermission("/AssetMaintenanceRequest", allowedActions) && (
                <Route
                  path="/AssetMaintenanceRequest"
                  element={<AssetMaintenanceRequest />}
                />
              )}
              {hasPagePermission("/AssetMaintenanceApproval", allowedActions) && (
                <Route
                  path="/AssetMaintenanceApproval"
                  element={<AssetMaintenanceApproval />}
                />
              )}
              {hasPagePermission(
                "/AnesNameMaster",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/AnesNameMaster" element={<AnesNameMaster />} />
                )}
              {hasPagePermission(
                "/OTLabBilling",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/OTLabBilling" element={<OTLabBilling />} />}

              {hasPagePermission(
                "/OTMedicineBilling",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/OTMedicineBilling"
                    element={<OTMedicineBilling />}
                  />
                )}
              {hasPagePermission(
                "/OTImplantRequest",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/OTImplantRequest"
                    element={<OTImplantRequest />}
                  />
                )}

              {hasPagePermission(
                "/ShiftBasisReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/ShiftBasisReport"
                    element={<ShiftBasisReport />}
                  />
                )}
              {hasPagePermission(
                "/PurchaseGSTReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/PurchaseGSTReport"
                    element={<PurchaseGSTReport />}
                  />
                )}
              {hasPagePermission(
                "/DrugB2BReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/DrugB2BReport"
                    element={<DrugB2BReport />}
                  />
                )}
              {hasPagePermission(
                "/DrugHSNReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/DrugHSNReport"
                    element={<DrugHSNReport />}
                  />
                )}
              {hasPagePermission(
                "/DrugDocsReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/DrugDocsReport"
                    element={<DrugDocsReport />}
                  />
                )}
              {hasPagePermission(
                "/StoreB2BReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/StoreB2BReport"
                    element={<StoreB2BReport />}
                  />
                )}
              {hasPagePermission(
                "/StoreHSNReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/StoreHSNReport"
                    element={<StoreHSNReport />}
                  />
                )}
              {hasPagePermission(
                "/StoreDocsReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/StoreDocsReport"
                    element={<StoreDocsReport />}
                  />
                )}
              {hasPagePermission(
                "/OPPharmacySalesReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/OPPharmacySalesReport"
                    element={<OPPharmacySalesReport />}
                  />
                )}
              {hasPagePermission(
                "/OPPharmacyB2BReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/OPPharmacyB2BReport"
                    element={<OPPharmacyB2BReport />}
                  />
                )}
              {hasPagePermission(
                "/OPPharmacyHSNReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/OPPharmacyHSNReport"
                    element={<OPPharmacyHSNReport />}
                  />
                )}
              {hasPagePermission(
                "/OPPharmacyDocsReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/OPPharmacyDocsReport"
                    element={<OPPharmacyDocsReport />}
                  />
                )}
              {hasPagePermission(
                "/BillWiseReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/BillWiseReport" element={<BillWiseReport />} />
                )}

              {hasPagePermission(
                "/SalesReturn",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/SalesReturn" element={<SalesReturn />} />}

              {hasPagePermission(
                "/OTMaster",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/OTMaster" element={<OTMaster />} />}
              {hasPagePermission(
                "/SurgerySchedule",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/SurgerySchedule" element={<SurgerySchedule />} />
                )}

              <Route path="/PharmacyTabs" element={<PharmacyTabs />} />
              <Route path="/PharmacyBillAnalysis" element={<PharmacyBillAnalysis />} />
              <Route path="/pharmacybillanalysis" element={<PharmacyBillAnalysis />} />
              {hasPagePermission(
                "/Internship",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/Internship" element={<Internship />} />
                )}
              {hasPagePermission(
                "/InternshipDashboard",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/InternshipDashboard" element={<InternshipDashboard />} />
                )}

              {hasPagePermission(
                "/CentralCashCounter",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/CentralCashCounter"
                    element={<CentralCashCounter />}
                  />
                )}
              {hasPagePermission(
                "/CashCounterManager",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/CashCounterManager"
                    element={<CashCounterManager />}
                  />
                )}
              <Route
                path="/CashCounterShiftManagement"
                element={<CashCounterShiftManagement />}
              />

              {/* Accounts Reports */}
              {hasPagePermission(
                "/DischargeBills",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/DischargeBills" element={<DischargeBills />} />
                )}
              {hasPagePermission(
                "/DischargeBillsDetailed",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/DischargeBillsDetailed"
                    element={<DischargeBillsDetailed />}
                  />
                )}
              {hasPagePermission(
                "/CashierWiseReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/CashierWiseReport"
                    element={<CashierWiseReport />}
                  />
                )}
              {hasPagePermission(
                "/BillCancelReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/BillCancelReport"
                    element={<BillCancelReport />}
                  />
                )}
              {hasPagePermission(
                "/CashierWiseDetailedReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/CashierWiseDetailedReport"
                    element={<CashierWiseDetailedReport />}
                  />
                )}
              {hasPagePermission(
                "/AdvanceRegistrationInsurence",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/AdvanceRegistrationInsurence"
                    element={<AdvanceRegistrationInsurence />}
                  />
                )}
              {hasPagePermission(
                "/AdvanceRegistration",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/AdvanceRegistration"
                    element={<AdvanceRegistration />}
                  />
                )}

              {hasPagePermission(
                "/RoomOccupencyReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/RoomOccupencyReport"
                    element={<RoomOccupencyReport />}
                  />
                )}
              <Route path="/RoomOccupencyReport" element={<RoomOccupencyReport />} />
              <Route path="/roomoccupencyreport" element={<RoomOccupencyReport />} />
              {hasPagePermission(
                "/PreDayRoomOccupancyReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/PreDayRoomOccupancyReport"
                    element={<PreDayRoomOccupancyReport />}
                  />
                )}
              <Route path="/PreDayRoomOccupancyReport" element={<PreDayRoomOccupancyReport />} />
              <Route path="/predayroomoccupancyreport" element={<PreDayRoomOccupancyReport />} />
              {hasPagePermission(
                "/InsuranceCreditReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/InsuranceCreditReport"
                    element={<InsuranceCreditReport />}
                  />
                )}
              <Route path="/InsuranceCreditReport" element={<InsuranceCreditReport />} />
              <Route path="/insurancecreditreport" element={<InsuranceCreditReport />} />

              {/* Dedicated IP Patient Analysis */}
              <Route path="/IPPatientAnalysis" element={<IPPatientAnalysis />} />
              <Route path="/ippatientanalysis" element={<IPPatientAnalysis />} />
              <Route path="/InpatientAnalysis" element={<IPPatientAnalysis />} />
              <Route path="/inpatientanalysis" element={<IPPatientAnalysis />} />
              {hasPagePermission(
                "/SalesReturnReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/SalesReturnReport"
                    element={<SalesReturnReport />}
                  />
                )}
              <Route path="/salesreturnreport" element={<SalesReturnReport />} />

              {hasPagePermission(
                "/AdmissionVsDischargeReport",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/AdmissionVsDischargeReport"
                    element={<AdmissionVsDischargeReport />}
                  />
                )}
              <Route path="/AdmissionVsDischargeReport" element={<AdmissionVsDischargeReport />} />
              <Route path="/admissionvsdischargereport" element={<AdmissionVsDischargeReport />} />

              {hasPagePermission(
                "/DialysisDischargeSummary",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route
                    path="/DialysisDischargeSummary"
                    element={<DialysisDischargeSummary />}
                  />
                )}

              {hasPagePermission(
                "/complaints",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/complaints" element={<Complaints />} />}

              {hasPagePermission(
                "/PrintDialysisDischargeSummary",
                allowedActions,
                dynamicPermissions,
              ) && <Route path="/PrintDialysisDischargeSummary" element={<PrintDialysisDischargeSummary />} />}



              {hasPagePermission(
                "/complaintsadmin",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/complaintsadmin" element={<ComplaintsAdmin />} />
                )}

              <Route path="/complaintshod" element={<ComplaintsHOD />} />

              {hasPagePermission(
                "/LicenceMaster",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/LicenceMaster" element={<LicenceMaster />} />
                )}

              {hasPagePermission(
                "/CreateLicinecename",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/CreateLicinecename" element={<CreateLicinecename />} />
                )}

              {hasPagePermission(
                "/DealerItems",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/DealerItems" element={<DealerItems />} />
                )}


              {hasPagePermission(
                "/RaiseIndentPage",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/RaiseIndentPage" element={<RaiseIndentPage />} />
                )}

              {hasPagePermission(
                "/MRDTracking",
                allowedActions,
                dynamicPermissions,
              ) && (
                  <Route path="/MRDTracking" element={<MRDTracking />} />
                )}


              {/* #shanmuga360 */}
              <Route path="/360Registration" element={<Registration360 />} />
              <Route path="/360Reports" element={<Reports360 />} />
              <Route path="/Reports" element={<Reports360 />} />
              <Route path="/reports" element={<Reports360 />} />
              <Route path="/Shanmuga360/Reports" element={<Reports360 />} />
              <Route path="/shanmuga360/reports" element={<Reports360 />} />
              <Route path="/Shanmuga360Bills" element={<Shanmuga360Bills />} />

              {/* TANUH Breast Cancer Screening */}
              <Route path="/BreastCancerScreening" element={<BreastCancerScreening isPublic={false} />} />


              <Route path="/complaintsadmin" element={<ComplaintsAdmin />} />
              <Route path="/Feedbackreports" element={<Feedbackreports />} />
              <Route path="/FeedbackReports" element={<Feedbackreports />} />
              <Route path="/InpatientQRScan" element={<InpatientQRScan />} />
              <Route path="/inpatientqrscan" element={<InpatientQRScan />} />
              <Route path="/InpatientQrScan" element={<InpatientQRScan />} />
              <Route path="/QRScan" element={<InpatientQRScan />} />
              <Route path="/qrscan" element={<InpatientQRScan />} />
              <Route path="/OutPatientfeedForm" element={<OutPatientfeedForm />} />
              <Route path="/outpatientfeedform" element={<OutPatientfeedForm />} />
              <Route path="/OutPatientFeedbackForm" element={<OutPatientfeedForm />} />
              <Route path="/outpatientfeedbackform" element={<OutPatientfeedForm />} />
              <Route path="/OutPatientQRScan" element={<OutPatientQRScan />} />
              <Route path="/outpatientqrscan" element={<OutPatientQRScan />} />
              <Route path="/OutpatientFeedbackreports" element={<OutpatientFeedbackreports />} />
              <Route path="/OutpatientFeedbackReports" element={<OutpatientFeedbackreports />} />

              {/* Insurance */}
              <Route path="/InsuranceMemberMaster" element={<InsuranceMemberMaster />} />
              <Route path="/insurancemembermaster" element={<InsuranceMemberMaster />} />
              <Route path="/InsuranceMemberVisit" element={<InsuranceMemberVisit />} />
              <Route path="/insurancemembervisit" element={<InsuranceMemberVisit />} />
              <Route path="/InsuranceMemberVisits" element={<InsuranceMemberVisit />} />
              <Route path="/insurancemembervisits" element={<InsuranceMemberVisit />} />
              <Route path="/InsuranceClaim" element={<InsuranceClaim />} />
              <Route path="/insuranceclaim" element={<InsuranceClaim />} />
              <Route path="/InsuranceProvider" element={<InsuranceProvider />} />
              <Route path="/insuranceprovider" element={<InsuranceProvider />} />
              <Route path="/InsurancePackages" element={<InsurancePackages />} />
              <Route path="/insurancepackages" element={<InsurancePackages />} />
              <Route path="/InsurancePackagesMaster" element={<InsurancePackages />} />
              <Route path="/insurancepackagesmaster" element={<InsurancePackages />} />
              <Route path="/TumourBoardCertification" element={<TumourBoardCertificaiton />} />
              <Route path="/tumourboardcertification" element={<TumourBoardCertificaiton />} />
              <Route path="/TumourBoardCertificaiton" element={<TumourBoardCertificaiton />} />
              <Route path="/tumourboardcertificaiton" element={<TumourBoardCertificaiton />} />
            </Routes>







          </ContentWrapper>
        </>
      )}
    </div>
  );
}

// Export with Router wrapper
export default function AppWrapper() {
  return (
    <Router basename={process.env.PUBLIC_URL}>
      <App />
    </Router>
  );
}