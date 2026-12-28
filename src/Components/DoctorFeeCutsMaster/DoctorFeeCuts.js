import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
    Table, Button, Select, Input, message, Row, Col, Card, Checkbox, Pagination, Spin, Empty, Tooltip, Popover
} from "antd";
import {
    FaSearch, FaShieldAlt, FaCheck, FaSync, FaPrint, FaSave, FaUserMd, FaEdit, FaClock, FaPaperPlane, FaCheckCircle
} from "react-icons/fa";
import styled from "styled-components";
import Swal from "sweetalert2";
import dayjs from "dayjs";
import apiRequest from "../../Auth/apiRequest";
import {
    PageWrapper, Container, SectionTitle, colors, fadeIn
} from "../GlobalStyles";

const { Option } = Select;

// Styled Components
const FilterSection = styled.div`
    background: #fff;
    padding: 16px 20px;
    border-radius: 10px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.06);
    margin-bottom: 20px;
    animation: ${fadeIn} 0.3s ease-out;
`;

const FormLabel = styled.label`
    display: block;
    margin-bottom: 6px;
    font-weight: 600;
    color: ${colors.textMain};
    font-size: 0.85rem;
`;

const ActionButton = styled(Button)`
    border-radius: 6px;
    font-weight: 600;
    height: 38px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
`;

const StatusBadge = styled.span`
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    background: ${props =>
        props.$status === "Approved" ? "#dcfce7" :
            props.$status === "Requested" ? "#dbeafe" : "#fef3c7"};
    color: ${props =>
        props.$status === "Approved" ? "#15803d" :
            props.$status === "Requested" ? "#1d4ed8" : "#b45309"};
    border: 1px solid ${props =>
        props.$status === "Approved" ? "#86efac" :
            props.$status === "Requested" ? "#bfdbfe" : "#fde68a"};
`;

const DoctorBreakdownBox = styled.div`
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    padding: 6px 10px;
    margin-bottom: 8px;
`;

const getRowHighlightColors = (customerType) => {
    const ct = String(customerType || "").trim().toUpperCase();
    if (ct.includes("INSURANCE")) {
        return { className: "row-insurance", bg: "#ffedd5", hoverBg: "#fed7aa", border: "#fdba74", accent: "#ea580c" };
    }
    if (ct === "GENERAL IP") {
        return { className: "row-general-ip", bg: "#ede9fe", hoverBg: "#ddd6fe", border: "#c4b5fd", accent: "#7c3aed" };
    }
    if (ct === "GENERAL" || ct === "SELF" || ct.includes("SELF PACKAGE")) {
        return { className: "row-general", bg: "#d1fae5", hoverBg: "#a7f3d0", border: "#6ee7b7", accent: "#059669" };
    }
    return { className: "", bg: "#ffffff", hoverBg: "#fafafa", border: "#e2e8f0", accent: "#cbd5e1" };
};

const StyledTableWrapper = styled.div`
    .ant-table-tbody > tr.row-insurance > td,
    .ant-table-tbody > tr.row-insurance > td.ant-table-cell-fix-right {
        background: #ffedd5 !important;
        border-bottom-color: #fed7aa !important;
    }
    .ant-table-tbody > tr.row-insurance > td:first-child {
        border-left: 4px solid #ea580c !important;
    }
    .ant-table-tbody > tr.row-insurance:hover > td,
    .ant-table-tbody > tr.row-insurance:hover > td.ant-table-cell-fix-right {
        background: #fed7aa !important;
    }

    .ant-table-tbody > tr.row-general > td,
    .ant-table-tbody > tr.row-general > td.ant-table-cell-fix-right {
        background: #d1fae5 !important;
        border-bottom-color: #a7f3d0 !important;
    }
    .ant-table-tbody > tr.row-general > td:first-child {
        border-left: 4px solid #059669 !important;
    }
    .ant-table-tbody > tr.row-general:hover > td,
    .ant-table-tbody > tr.row-general:hover > td.ant-table-cell-fix-right {
        background: #a7f3d0 !important;
    }

    .ant-table-tbody > tr.row-general-ip > td,
    .ant-table-tbody > tr.row-general-ip > td.ant-table-cell-fix-right {
        background: #ede9fe !important;
        border-bottom-color: #ddd6fe !important;
    }
    .ant-table-tbody > tr.row-general-ip > td:first-child {
        border-left: 4px solid #7c3aed !important;
    }
    .ant-table-tbody > tr.row-general-ip:hover > td,
    .ant-table-tbody > tr.row-general-ip:hover > td.ant-table-cell-fix-right {
        background: #ddd6fe !important;
    }
`;

const MobilePatientCard = styled.div`
    background: ${props => props.$bg || "#fff"};
    border: 1px solid ${props => props.$border || "#e2e8f0"};
    border-left: 4px solid ${props => props.$accent || "#cbd5e1"};
    border-radius: 10px;
    padding: 12px;
    margin-bottom: 12px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
`;

const MobileSectionLabel = styled.div`
    font-size: 0.75rem;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    margin: 10px 0 6px 0;
`;

const DoctorFeeCuts = () => {
    const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

    // State
    const [admittedPatients, setAdmittedPatients] = useState([]);
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [savingIp, setSavingIp] = useState(null);
    const [approvingIp, setApprovingIp] = useState(null);
    const [expandedDiagIps, setExpandedDiagIps] = useState({});
    const [isMobile, setIsMobile] = useState(() => (typeof window !== "undefined" ? window.innerWidth < 992 : false));
    const [mobilePage, setMobilePage] = useState(1);
    const [mobilePageSize, setMobilePageSize] = useState(10);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 992);
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // Filters
    const [fromDate, setFromDate] = useState(dayjs().format("YYYY-MM-DD"));
    const [toDate, setToDate] = useState(dayjs().format("YYYY-MM-DD"));
    const [filterCustomerType, setFilterCustomerType] = useState("ALL");
    const [filterCompany, setFilterCompany] = useState("ALL");
    const [filterStatus, setFilterStatus] = useState("ALL");
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
    const requestSeqRef = useRef(0);

    const statusCounts = useMemo(() => {
        let pending = 0;
        let requested = 0;
        let approved = 0;
        for (const r of admittedPatients) {
            const st = String(r.status || "Pending").trim().toLowerCase();
            if (st === "approved") approved += 1;
            else if (st === "requested") requested += 1;
            else pending += 1;
        }
        return { pending, requested, approved };
    }, [admittedPatients]);

    const filteredPatients = useMemo(() => {
        const list = (!filterStatus || filterStatus === "ALL")
            ? admittedPatients
            : admittedPatients.filter(r => String(r.status || "Pending").trim().toLowerCase() === filterStatus.toLowerCase());
        return [...list].sort((a, b) => {
            const nameA = String(a.patient_name || "").trim();
            const nameB = String(b.patient_name || "").trim();
            const cmp = nameA.localeCompare(nameB, undefined, { sensitivity: "base" });
            if (cmp !== 0) return cmp;
            return String(a.ipNumber || "").localeCompare(String(b.ipNumber || ""), undefined, { sensitivity: "base" });
        });
    }, [admittedPatients, filterStatus]);

    useEffect(() => {
        setMobilePage(1);
    }, [filterStatus]);

    useEffect(() => {
        const maxPage = Math.max(1, Math.ceil(filteredPatients.length / mobilePageSize));
        if (mobilePage > maxPage) {
            setMobilePage(maxPage);
        }
    }, [filteredPatients.length, mobilePage, mobilePageSize]);

    // Debounce search input to avoid redundant API hits while typing
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Fetch Providers Master
    const fetchProviders = useCallback(async () => {
        try {
            const provRes = await apiRequest(`${HmsBaseUrl}insurance-providers/`, "GET");
            if (provRes.success) {
                setProviders(provRes.data.data || provRes.data || []);
            }
        } catch (error) {
            console.error("Error fetching insurance providers:", error);
        }
    }, [HmsBaseUrl]);

    // Fetch Admitted Patients (is_admitted = True)
    const fetchAdmittedPatients = useCallback(async (overrideSearch = null) => {
        setLoading(true);
        const currentSeq = ++requestSeqRef.current;
        try {
            const activeSearch = overrideSearch !== null ? overrideSearch : debouncedSearchQuery;
            const url = `${HmsBaseUrl}doctor-fee-admitted-patients/?from_date=${fromDate}&to_date=${toDate}&customer_type=${encodeURIComponent(filterCustomerType)}&company=${encodeURIComponent(filterCompany)}&status=ALL&search=${encodeURIComponent(activeSearch)}`;
            const res = await apiRequest(url, "GET");
            if (currentSeq !== requestSeqRef.current) {
                // Ignore stale response
                return;
            }
            let rawData = [];
            if (res.success && Array.isArray(res.data)) {
                rawData = res.data;
            } else if (res.success && Array.isArray(res.data?.data)) {
                rawData = res.data.data;
            }

            // Map row defaults (e.g., same_as_requested checkbox state)
            const mapped = rawData.map(p => {
                const req = parseFloat(p.doctor_fee_requested || 0);
                const app = parseFloat(p.doctor_fee_approved || 0);
                const same = app === req && req > 0;
                return { ...p, same_as_requested: same };
            });
            setAdmittedPatients(mapped);
            setMobilePage(1);
        } catch (error) {
            if (currentSeq === requestSeqRef.current) {
                message.error("Failed to fetch admitted patients");
                console.error(error);
            }
        } finally {
            if (currentSeq === requestSeqRef.current) {
                setLoading(false);
            }
        }
    }, [HmsBaseUrl, fromDate, toDate, filterCustomerType, filterCompany, debouncedSearchQuery]);

    useEffect(() => {
        fetchProviders();
    }, [fetchProviders]);

    useEffect(() => {
        fetchAdmittedPatients();
    }, [fetchAdmittedPatients]);

    // Update global row input state
    const handleAmountChange = (ipNumber, field, value) => {
        const numVal = value === "" ? "" : parseFloat(value) || 0;
        setAdmittedPatients(prev =>
            prev.map(p => {
                if (p.ipNumber === ipNumber) {
                    const updated = { ...p, [field]: numVal };
                    if (field === "doctor_fee_requested" && p.same_as_requested) {
                        updated.doctor_fee_approved = numVal;
                    }
                    return updated;
                }
                return p;
            })
        );
    };

    // Update per-doctor input state
    const handleDoctorAmountChange = (ipNumber, doctorId, role, field, value) => {
        const numVal = value === "" ? "" : parseFloat(value) || 0;
        setAdmittedPatients(prev =>
            prev.map(p => {
                if (p.ipNumber === ipNumber) {
                    const breakdown = (p.doctor_breakdown && p.doctor_breakdown.length > 0) ? p.doctor_breakdown : [];
                    const updatedBreakdown = breakdown.map(doc => {
                        if (doc.doctor_id === doctorId && doc.role === role) {
                            const updatedDoc = { ...doc, [field]: numVal };
                            if (field === "requested_amount" && p.same_as_requested) {
                                updatedDoc.approved_amount = numVal;
                            }
                            return updatedDoc;
                        }
                        return doc;
                    });

                    const sumReq = updatedBreakdown.reduce((sum, d) => sum + (parseFloat(d.requested_amount || 0)), 0);
                    const sumApp = updatedBreakdown.reduce((sum, d) => sum + (parseFloat(d.approved_amount || 0)), 0);

                    return {
                        ...p,
                        doctor_breakdown: updatedBreakdown,
                        doctor_fee_requested: sumReq,
                        doctor_fee_approved: sumApp
                    };
                }
                return p;
            })
        );
    };

    // Toggle Same as Requested Checkbox
    const handleSameAsRequestedToggle = (ipNumber, checked) => {
        setAdmittedPatients(prev =>
            prev.map(p => {
                if (p.ipNumber === ipNumber) {
                    const breakdown = p.doctor_breakdown || [];
                    const updatedBreakdown = breakdown.map(doc => ({
                        ...doc,
                        approved_amount: checked ? (doc.requested_amount === "" || doc.requested_amount === undefined ? 0 : doc.requested_amount) : doc.approved_amount
                    }));
                    const sumApp = updatedBreakdown.reduce((sum, d) => sum + (parseFloat(d.approved_amount || 0)), 0);

                    return {
                        ...p,
                        same_as_requested: checked,
                        doctor_breakdown: updatedBreakdown,
                        doctor_fee_approved: checked ? (p.doctor_fee_requested === "" || p.doctor_fee_requested === undefined ? 0 : p.doctor_fee_requested) : sumApp
                    };
                }
                return p;
            })
        );
    };

    // Save Requested Doctor Fee
    const handleSaveRequested = async (record) => {
        setSavingIp(record.ipNumber);
        try {
            const payload = {
                ipNumber: record.ipNumber,
                uhid: record.uhid,
                doctor_breakdown: record.doctor_breakdown || [],
                doctor_fee_requested: parseFloat(record.doctor_fee_requested || 0),
                doctor_fee_approved: parseFloat(record.doctor_fee_approved || 0),
                company_code: record.company_code || "",
                company_name: record.company_name || "",
                customer_type: record.customer_type || "",
                hospital_code: localStorage.getItem("hospital_code") || localStorage.getItem("hospitalCode") || "SH001",
                branch_code: localStorage.getItem("branch_code") || localStorage.getItem("branchCode") || "SHB001",
                "auth-user-id": localStorage.getItem("employee_id") || localStorage.getItem("employeeId") || localStorage.getItem("user_id") || "system",
                action: "save_requested",
                status: "Requested"
            };

            const url = `${HmsBaseUrl}doctor-fee-cuts/approve-doctor-fee/`;
            const res = await apiRequest(url, "POST", payload);

            if (res.success) {
                Swal.fire({
                    icon: "success",
                    title: "Requested Amount Saved!",
                    text: `Requested doctor fee stored for management approval.`,
                    timer: 2000,
                    showConfirmButton: false
                });

                setAdmittedPatients(prev =>
                    prev.map(p => p.ipNumber === record.ipNumber ? { ...p, status: "Requested" } : p)
                );
            } else {
                Swal.fire("Error", res.error || "Failed to save requested amount", "error");
            }
        } catch (error) {
            Swal.fire("Error", "Server error while saving requested doctor fee", "error");
            console.error(error);
        } finally {
            setSavingIp(null);
        }
    };

    // Approve Doctor Fee Cut
    const handleApprove = async (record) => {
        const breakdown = record.doctor_breakdown || [];
        let invalidNegative = false;

        const normalizeVal = (raw) => {
            if (raw === undefined || raw === null || raw === "") return 0;
            const parsed = parseFloat(raw);
            return isNaN(parsed) ? 0 : parsed;
        };

        const normalizedBreakdown = breakdown.map(doc => {
            const val = normalizeVal(doc.approved_amount);
            if (val < 0) invalidNegative = true;
            return { ...doc, approved_amount: val };
        });

        const normalizedTotalApproved = normalizedBreakdown.length > 0
            ? normalizedBreakdown.reduce((sum, d) => sum + d.approved_amount, 0)
            : normalizeVal(record.doctor_fee_approved);

        if (normalizedTotalApproved < 0) {
            invalidNegative = true;
        }

        if (invalidNegative) {
            Swal.fire({
                icon: "warning",
                title: "Invalid Approved Amount",
                text: "Approved amount must be 0 or greater for each doctor.",
                confirmButtonColor: "#0284c7"
            });
            return;
        }

        const hasZeroApproved = normalizedBreakdown.length > 0
            ? normalizedBreakdown.some(doc => doc.approved_amount === 0)
            : normalizedTotalApproved === 0;

        if (hasZeroApproved) {
            const confirmZero = await Swal.fire({
                icon: "question",
                title: "Approve with 0 Amount?",
                text: "Are you sure you want to approve with ₹0 amount?",
                showCancelButton: true,
                confirmButtonText: "OK",
                cancelButtonText: "Cancel",
                confirmButtonColor: colors.primary,
                cancelButtonColor: "#64748b"
            });
            if (!confirmZero.isConfirmed) {
                return;
            }
        }

        setApprovingIp(record.ipNumber);
        try {
            const payload = {
                ipNumber: record.ipNumber,
                uhid: record.uhid,
                doctor_breakdown: normalizedBreakdown,
                doctor_fee_requested: parseFloat(record.doctor_fee_requested || 0),
                doctor_fee_approved: normalizedTotalApproved,
                company_code: record.company_code || "",
                company_name: record.company_name || "",
                customer_type: record.customer_type || "",
                hospital_code: localStorage.getItem("hospital_code") || localStorage.getItem("hospitalCode") || "SH001",
                branch_code: localStorage.getItem("branch_code") || localStorage.getItem("branchCode") || "SHB001",
                "auth-user-id": localStorage.getItem("employee_id") || localStorage.getItem("employeeId") || localStorage.getItem("user_id") || "system",
                action: "approve",
                status: "Approved"
            };

            const url = `${HmsBaseUrl}doctor-fee-cuts/approve-doctor-fee/`;
            const res = await apiRequest(url, "POST", payload);

            if (res.success) {
                Swal.fire({
                    icon: "success",
                    title: "Fee Approved!",
                    text: `Doctor Fee Cut for IP ${record.ipNumber} approved successfully with ₹${normalizedTotalApproved.toFixed(2)}.`,
                    timer: 2000,
                    showConfirmButton: false
                });

                setAdmittedPatients(prev =>
                    prev.map(p => p.ipNumber === record.ipNumber
                        ? {
                            ...p,
                            status: "Approved",
                            doctor_breakdown: normalizedBreakdown,
                            doctor_fee_approved: normalizedTotalApproved
                        }
                        : p)
                );
            } else {
                Swal.fire("Error", res.error || "Failed to approve fee cut", "error");
            }
        } catch (error) {
            Swal.fire("Error", "Server error while approving doctor fee cut", "error");
            console.error(error);
        } finally {
            setApprovingIp(null);
        }
    };

    const handlePrint = (record) => {
        const printWindow = window.open('', '_blank');

        const fmtMoney = (val) => parseFloat(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const printSalesReturn = parseFloat(record.package_amount || 0) > 0 ? 0 : parseFloat(record.sales_return || 0);
        const printNetAmount = parseFloat(record.total_amount || 0) - parseFloat(record.discount_amount || 0) - printSalesReturn;
        const isInsurancePrint = String(record.customer_type || "").toUpperCase().includes("INSURANCE");
        const statusText = record.status || 'Pending';
        const statusBg = statusText === 'Approved' ? '#dcfce7' : statusText === 'Requested' ? '#dbeafe' : '#fef3c7';
        const statusColor = statusText === 'Approved' ? '#15803d' : statusText === 'Requested' ? '#1d4ed8' : '#b45309';

        const doctorsHtml = (record.doctor_breakdown && record.doctor_breakdown.length > 0)
            ? `
                <table class="fee-table">
                    <thead>
                        <tr>
                            <th>Doctor Name</th>
                            <th>Role</th>
                            <th style="text-align:right;">Billed Fee</th>
                            <th style="text-align:right;">Requested Fee</th>
                            <th style="text-align:right;">Approved Fee</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${record.doctor_breakdown.map(d => `
                            <tr>
                                <td style="font-weight:600; color:#0f172a;">${d.doctor_name}</td>
                                <td style="color:#475569;">${d.role}</td>
                                <td style="text-align:right;">₹${fmtMoney(d.doctor_fee)}</td>
                                <td style="text-align:right; color:#0369a1; font-weight:600;">₹${fmtMoney(d.requested_amount)}</td>
                                <td style="text-align:right; font-weight:700; color:#15803d;">₹${fmtMoney(d.approved_amount)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `
            : '<div class="empty-note">No individual doctor fee breakdown recorded</div>';

        printWindow.document.write(`
            <html>
                <head>
                    <title>Doctor Fee Cuts Summary - ${record.ipNumber}</title>
                    <style>
                        @page { size: A4; margin: 12mm; }
                        * { box-sizing: border-box; }
                        body {
                            font-family: 'Segoe UI', Arial, sans-serif;
                            padding: 18px 22px;
                            margin: 0;
                            color: #1e293b;
                            font-size: 12.5px;
                            line-height: 1.4;
                            background: #ffffff;
                            -webkit-print-color-adjust: exact;
                            print-color-adjust: exact;
                        }
                        .header {
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                            border-bottom: 2.5px solid #0d9488;
                            padding-bottom: 10px;
                            margin-bottom: 16px;
                        }
                        .header-left h2 {
                            margin: 0;
                            font-size: 19px;
                            letter-spacing: 0.4px;
                            color: #0f172a;
                        }
                        .header-left p {
                            margin: 2px 0 0 0;
                            font-size: 11.5px;
                            font-weight: 700;
                            color: #0d9488;
                            letter-spacing: 0.8px;
                        }
                        .header-right {
                            text-align: right;
                            font-size: 11px;
                            color: #64748b;
                        }
                        .status-pill {
                            display: inline-block;
                            padding: 3px 10px;
                            border-radius: 999px;
                            font-size: 11px;
                            font-weight: 700;
                            text-transform: uppercase;
                            background: ${statusBg};
                            color: ${statusColor};
                            margin-bottom: 4px;
                        }
                        .two-col-grid {
                            display: grid;
                            grid-template-columns: 1fr 1fr;
                            gap: 14px;
                            margin-bottom: 16px;
                            align-items: stretch;
                        }
                        .card {
                            border: 1px solid #cbd5e1;
                            border-radius: 8px;
                            overflow: hidden;
                            background: #ffffff;
                        }
                        .card-title {
                            background: #f1f5f9;
                            border-bottom: 1px solid #cbd5e1;
                            border-left: 4px solid #0d9488;
                            padding: 7px 11px;
                            font-size: 11.5px;
                            font-weight: 700;
                            color: #0f172a;
                            letter-spacing: 0.4px;
                            text-transform: uppercase;
                        }
                        .card-body {
                            padding: 10px 12px;
                        }
                        .kv-row {
                            display: flex;
                            justify-content: space-between;
                            align-items: flex-start;
                            gap: 10px;
                            padding: 4px 0;
                            border-bottom: 1px dashed #e2e8f0;
                            font-size: 12px;
                        }
                        .kv-row:last-child {
                            border-bottom: none;
                        }
                        .kv-label {
                            color: #475569;
                            font-weight: 600;
                            flex-shrink: 0;
                        }
                        .kv-value {
                            font-weight: 600;
                            color: #0f172a;
                            text-align: right;
                            word-break: break-word;
                        }
                        .net-row {
                            margin-top: 6px;
                            padding: 6px 8px;
                            background: #eff6ff;
                            border: 1px solid #bfdbfe;
                            border-radius: 6px;
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                            font-weight: 700;
                            font-size: 12.5px;
                            color: #1d4ed8;
                        }
                        .ins-box {
                            margin-top: 8px;
                            padding: 6px 8px;
                            background: #fff7ed;
                            border: 1px solid #fed7aa;
                            border-radius: 6px;
                        }
                        .section-block {
                            margin-bottom: 16px;
                        }
                        .fee-table {
                            width: 100%;
                            border-collapse: collapse;
                            font-size: 12px;
                        }
                        .fee-table th {
                            background: #f8fafc;
                            color: #334155;
                            font-weight: 700;
                            padding: 7px 9px;
                            border: 1px solid #cbd5e1;
                            text-align: left;
                        }
                        .fee-table td {
                            padding: 7px 9px;
                            border: 1px solid #cbd5e1;
                        }
                        .empty-note {
                            padding: 10px 12px;
                            color: #64748b;
                            font-style: italic;
                            font-size: 12px;
                        }
                        .approval-grid {
                            display: grid;
                            grid-template-columns: 1fr 1fr;
                            gap: 14px;
                            padding: 10px 12px;
                        }
                        .approval-box {
                            padding: 8px 10px;
                            border-radius: 6px;
                            border: 1px solid #e2e8f0;
                            background: #f8fafc;
                        }
                        .signatures {
                            margin-top: 42px;
                            display: flex;
                            justify-content: space-between;
                            padding: 0 12px;
                            font-size: 12px;
                            font-weight: 600;
                            color: #475569;
                        }
                        .sig-item {
                            text-align: center;
                            min-width: 150px;
                            border-top: 1px solid #94a3b8;
                            padding-top: 6px;
                        }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="header-left">
                            <h2>SHANMUGA HOSPITAL</h2>
                            <p>DOCTOR FEE CUTS SUMMARY</p>
                        </div>
                        <div class="header-right">
                            <div class="status-pill">${statusText}</div>
                            <div>Printed: ${dayjs().format('DD/MM/YYYY hh:mm A')}</div>
                        </div>
                    </div>

                    <div class="two-col-grid">
                        <div class="card">
                            <div class="card-title">Patient &amp; Admission Details</div>
                            <div class="card-body">
                                <div class="kv-row"><span class="kv-label">Patient Name</span><span class="kv-value">${record.patient_name || '-'}</span></div>
                                <div class="kv-row"><span class="kv-label">UHID</span><span class="kv-value">${record.uhid || '-'}</span></div>
                                <div class="kv-row"><span class="kv-label">IP Number</span><span class="kv-value">${record.ipNumber || '-'}</span></div>
                                <div class="kv-row"><span class="kv-label">DOA</span><span class="kv-value">${(record.doa || record.admission_date) ? dayjs(record.doa || record.admission_date).format('DD/MM/YYYY') : '-'}</span></div>
                                <div class="kv-row"><span class="kv-label">DOD</span><span class="kv-value">${(record.dod || record.discharge_date || record.bill_date) ? dayjs(record.dod || record.discharge_date || record.bill_date).format('DD/MM/YYYY') : '-'}</span></div>
                                ${record.surgery_name ? `<div class="kv-row"><span class="kv-label">Surgery</span><span class="kv-value" style="color:#c026d3; font-weight:700;">${record.surgery_name}</span></div>` : ''}
                                ${record.diagnosis ? `<div class="kv-row"><span class="kv-label">Diagnosis</span><span class="kv-value">${String(record.diagnosis).split(/\r?\n+/).map(s => s.trim()).filter(Boolean).map(s => `<div>• ${s}</div>`).join('')}</span></div>` : ''}
                                ${record.disease ? `<div class="kv-row"><span class="kv-label">Disease</span><span class="kv-value" style="color:#9f1239;">${record.disease}</span></div>` : ''}
                                <div class="kv-row"><span class="kv-label">Customer Type</span><span class="kv-value">${record.customer_type || '-'}</span></div>
                                <div class="kv-row"><span class="kv-label">Company / Insurer</span><span class="kv-value">${record.company_name || '-'} (${record.company_code || 'N/A'})</span></div>
                            </div>
                        </div>

                        <div class="card">
                            <div class="card-title">Billing &amp; Expense Details</div>
                            <div class="card-body">
                                <div class="kv-row"><span class="kv-label">Total Bill</span><span class="kv-value">₹${fmtMoney(record.total_amount)}</span></div>
                                <div class="kv-row"><span class="kv-label">Discount</span><span class="kv-value" style="color:#dc2626;">₹${fmtMoney(record.discount_amount)}</span></div>
                                <div class="kv-row"><span class="kv-label">Sales Return</span><span class="kv-value" style="color:#dc2626;">₹${fmtMoney(printSalesReturn)}</span></div>
                                <div class="kv-row"><span class="kv-label">Medicines Expense</span><span class="kv-value" style="color:#6d28d9;">₹${fmtMoney(record.medicines_amount)}</span></div>
                                <div class="kv-row"><span class="kv-label">Implant Expense</span><span class="kv-value" style="color:#b45309;">₹${fmtMoney(record.implant_amount)}</span></div>
                                <div class="net-row">
                                    <span>Net Bill Amount</span>
                                    <span>₹${fmtMoney(printNetAmount)}</span>
                                </div>
                                ${isInsurancePrint ? `
                                    <div class="ins-box">
                                        <div class="kv-row"><span class="kv-label" style="color:#c2410c;">Insurance Advance</span><span class="kv-value" style="color:#c2410c;">₹${fmtMoney(record.insurance_advance)}</span></div>
                                        <div class="kv-row"><span class="kv-label" style="color:#15803d;">Approved Amount</span><span class="kv-value" style="color:#15803d;">₹${fmtMoney(record.insurance_approved_amount)}</span></div>
                                        <div class="kv-row"><span class="kv-label" style="color:#dc2626;">Refund</span><span class="kv-value" style="color:#dc2626;">₹${fmtMoney(record.insurance_refund)}</span></div>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                    </div>

                    <div class="card section-block">
                        <div class="card-title">Doctors Fee Breakdown</div>
                        <div class="card-body" style="padding: 10px;">
                            ${doctorsHtml}
                        </div>
                    </div>

                    <div class="card section-block">
                        <div class="card-title">Management Approval Summary</div>
                        <div class="approval-grid">
                            <div class="approval-box" style="border-color:#bae6fd; background:#f0f9ff;">
                                <div class="kv-row"><span class="kv-label">Total Fee Requested</span><span class="kv-value" style="color:#0369a1; font-size:13px;">₹${fmtMoney(record.doctor_fee_requested)}</span></div>
                                <div class="kv-row"><span class="kv-label">Requested By</span><span class="kv-value">${record.requested_by_name || record.created_by || '-'}</span></div>
                            </div>
                            <div class="approval-box" style="border-color:#bbf7d0; background:#f0fdf4;">
                                <div class="kv-row"><span class="kv-label">Total Fee Approved</span><span class="kv-value" style="color:#15803d; font-size:13px;">₹${fmtMoney(record.doctor_fee_approved)}</span></div>
                                <div class="kv-row"><span class="kv-label">Approved By</span><span class="kv-value">${record.approved_by_name || record.approved_by || '-'}</span></div>
                            </div>
                        </div>
                    </div>

                    <div class="signatures">
                        <div class="sig-item">Prepared By</div>
                        <div class="sig-item">Verified By</div>
                        <div class="sig-item">Authorized Signatory</div>
                    </div>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    // Permission checks for HMS-P-DFCA (Approve) and HMS-P-DFCE (Edit)
    const allowedActions = JSON.parse(
        localStorage.getItem("allowedActions") || "[]"
    );
    const canApprove = allowedActions.includes("HMS-P-DFCA") ||
        allowedActions.includes("HMS-P-DFCA-RW") ||
        allowedActions.includes("HMS-P-DFCA-R") ||
        allowedActions.some(a => typeof a === 'string' && a.startsWith("HMS-P-DFCA"));

    const canEdit = allowedActions.includes("HMS-P-DFCE") ||
        allowedActions.includes("HMS-P-DFCE-RW") ||
        allowedActions.includes("HMS-P-DFCE-R") ||
        allowedActions.some(a => typeof a === 'string' && a.startsWith("HMS-P-DFCE"));

    const renderPatientDetails = (record, showStatus = false) => {
        const isDiagExpanded = Boolean(expandedDiagIps[record.ipNumber]);
        const diagLines = String(record.diagnosis || "").split(/\r?\n+/).map(s => s.trim()).filter(Boolean);
        const hasMoreDiag = diagLines.length > 2 || diagLines.some(l => l.length > 32);
        const visibleDiagLines = (!isDiagExpanded && diagLines.length > 2) ? diagLines.slice(0, 2) : diagLines;
        const diagPopoverContent = (
            <div style={{ maxWidth: 420, maxHeight: 280, overflowY: 'auto', paddingRight: 4 }}>
                {diagLines.map((line, idx) => (
                    <div
                        key={idx}
                        style={{
                            fontSize: '0.78rem',
                            color: '#1e293b',
                            lineHeight: 1.45,
                            marginBottom: idx < diagLines.length - 1 ? 5 : 0,
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 6,
                            wordBreak: 'break-word'
                        }}
                    >
                        <span style={{ color: '#d97706', fontWeight: 700, flexShrink: 0 }}>•</span>
                        <span>{line}</span>
                    </div>
                ))}
            </div>
        );
        return (
            <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                <div style={{ fontWeight: 700, color: colors.primary, fontSize: '0.92rem', lineHeight: 1.25 }}>
                    {record.patient_name || "N/A"}
                </div>
                {showStatus && (
                    <StatusBadge $status={record.status} style={{ padding: '2px 8px', fontSize: '0.66rem', flexShrink: 0 }}>
                        {record.status || "Pending"}
                    </StatusBadge>
                )}
            </div>
            <div style={{ fontSize: '0.8rem', color: colors.textMuted }}>
                UHID: <strong>{record.uhid}</strong>
            </div>
            <div style={{ fontSize: '0.8rem', color: colors.textMain }}>
                IP No: <strong>{record.ipNumber}</strong>
            </div>
            {record.company_name ? (
                <div style={{ fontSize: '0.78rem', color: '#0369a1', fontWeight: 600, marginTop: 2 }}>
                    🏢 {record.company_name}
                </div>
            ) : record.customer_type ? (
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 2 }}>
                    {record.customer_type}
                </div>
            ) : null}
            {(record.doa || record.admission_date || record.dod || record.discharge_date || record.bill_date) && (
                <div style={{ fontSize: '0.76rem', color: '#475569', marginTop: 3, display: 'flex', flexWrap: 'wrap', gap: '4px 10px' }}>
                    {(record.doa || record.admission_date) && (
                        <span><strong>DOA:</strong> {dayjs(record.doa || record.admission_date).format('DD/MM/YYYY')}</span>
                    )}
                    {(record.dod || record.discharge_date || record.bill_date) && (
                        <span><strong>DOD:</strong> {dayjs(record.dod || record.discharge_date || record.bill_date).format('DD/MM/YYYY')}</span>
                    )}
                </div>
            )}
            {record.surgery_name ? (
                <div style={{
                    fontSize: '0.79rem',
                    color: '#a21caf',
                    background: '#fdf4ff',
                    border: '1px solid #f0abfc',
                    borderRadius: 6,
                    padding: '3px 7px',
                    marginTop: 4,
                    lineHeight: 1.35,
                    fontWeight: 600
                }}>
                    <span style={{ fontWeight: 700, color: '#c026d3' }}>🩺 Surgery:</span> {record.surgery_name}
                </div>
            ) : null}
            {diagLines.length > 0 ? (() => {
                const diagCard = (
                    <div style={{
                        background: '#fffbeb',
                        border: '1px solid #fde68a',
                        borderLeft: '3px solid #d97706',
                        borderRadius: 6,
                        padding: '4px 8px',
                        marginTop: 4,
                        maxWidth: '100%'
                    }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#b45309', marginBottom: 2 }}>
                            📋 Diagnosis
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {visibleDiagLines.map((line, idx) => (
                                <div
                                    key={idx}
                                    style={{
                                        fontSize: '0.73rem',
                                        color: '#78350f',
                                        lineHeight: 1.32,
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: 4,
                                        minWidth: 0
                                    }}
                                >
                                    <span style={{ color: '#d97706', fontWeight: 700, flexShrink: 0 }}>•</span>
                                    <span style={isDiagExpanded ? { wordBreak: 'break-word' } : {
                                        flex: 1,
                                        minWidth: 0,
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis'
                                    }}>
                                        {line}
                                    </span>
                                </div>
                            ))}
                        </div>
                        {hasMoreDiag && (
                            <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setExpandedDiagIps(prev => ({ ...prev, [record.ipNumber]: !prev[record.ipNumber] }));
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setExpandedDiagIps(prev => ({ ...prev, [record.ipNumber]: !prev[record.ipNumber] }));
                                    }
                                }}
                                style={{
                                    display: 'inline-block',
                                    marginTop: 3,
                                    fontSize: '0.7rem',
                                    fontWeight: 700,
                                    color: '#d97706',
                                    cursor: 'pointer'
                                }}
                            >
                                {isDiagExpanded ? 'Show less' : 'Show more'}
                            </span>
                        )}
                    </div>
                );
                return isDiagExpanded ? diagCard : (
                    <Popover
                        trigger="hover"
                        placement="rightTop"
                        title={<span style={{ color: '#b45309', fontWeight: 700 }}>📋 Diagnosis — {record.patient_name || record.ipNumber}</span>}
                        content={diagPopoverContent}
                        overlayInnerStyle={{ borderRadius: 10, border: '1px solid #fde68a', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.16)' }}
                    >
                        {diagCard}
                    </Popover>
                );
            })() : null}
            {record.disease ? (
                <div style={{
                    fontSize: '0.76rem',
                    color: '#9f1239',
                    background: '#fff1f2',
                    border: '1px solid #fecdd3',
                    borderRadius: 6,
                    padding: '3px 7px',
                    marginTop: 4,
                    lineHeight: 1.3,
                    fontWeight: 600
                }}>
                    <span style={{ fontWeight: 700 }}>🦠 Disease:</span> {record.disease}
                </div>
            ) : null}
        </div>
        );
    };

    const renderBillingExpenses = (record) => {
        const totalBilledDoctorFee = (record.discharge_doctor_fees || []).reduce((sum, d) => sum + (parseFloat(d.doctor_fee) || 0), 0);
        const totalBillAmount = parseFloat(record.total_amount || 0);
        const discountAmount = parseFloat(record.discount_amount || 0);
        const salesReturnAmount = parseFloat(record.package_amount || 0) > 0 ? 0 : parseFloat(record.sales_return || 0);
        const netBillAmount = totalBillAmount - discountAmount - salesReturnAmount;
        const isInsurance = String(record.customer_type || "").toUpperCase().includes("INSURANCE");
        return (
            <div style={{ fontSize: '0.82rem', background: '#fafafa', padding: '8px 10px', borderRadius: 8, border: '1px solid #f0f0f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                    <span style={{ color: colors.textMuted }}>Total Bill:</span>
                    <span style={{ fontWeight: 600, textAlign: 'right' }}>₹{totalBillAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                    <span style={{ color: colors.textMuted }}>Discount:</span>
                    <span style={{ fontWeight: 600, color: '#dc2626', textAlign: 'right' }}>₹{discountAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                    <span style={{ color: colors.textMuted }}>Sales Return:</span>
                    <span style={{ fontWeight: 600, color: '#dc2626', textAlign: 'right' }}>₹{salesReturnAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2, background: '#f5f3ff', padding: '2px 6px', borderRadius: 4 }}>
                    <span style={{ color: '#6d28d9', fontWeight: 600 }}>💊 Medicines:</span>
                    <span style={{ fontWeight: 700, color: '#6d28d9', textAlign: 'right' }}>₹{parseFloat(record.medicines_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2, background: '#fffbeb', padding: '2px 6px', borderRadius: 4 }}>
                    <span style={{ color: '#b45309', fontWeight: 600 }}>⚙️ Implants:</span>
                    <span style={{ fontWeight: 700, color: '#b45309', textAlign: 'right' }}>₹{parseFloat(record.implant_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, paddingTop: 4, borderTop: '1px dashed #cbd5e1' }}>
                    <span style={{ fontWeight: 700, color: colors.textMain }}>Net Bill:</span>
                    <span style={{ fontWeight: 700, color: '#2563eb', textAlign: 'right' }}>₹{netBillAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>

                {isInsurance && (
                    <div style={{ marginTop: 6, paddingTop: 6, borderTop: '1px dashed #fed7aa', background: '#fff7ed', padding: '5px 6px', borderRadius: 6 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                            <span style={{ color: '#c2410c', fontWeight: 600 }}>Insurance Advance:</span>
                            <span style={{ fontWeight: 700, color: '#c2410c', textAlign: 'right' }}>₹{parseFloat(record.insurance_advance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                            <span style={{ color: '#15803d', fontWeight: 600 }}>Approved Amount:</span>
                            <span style={{ fontWeight: 700, color: '#15803d', textAlign: 'right' }}>₹{parseFloat(record.insurance_approved_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: '#dc2626', fontWeight: 600 }}>Refund:</span>
                            <span style={{ fontWeight: 700, color: '#dc2626', textAlign: 'right' }}>₹{parseFloat(record.insurance_refund || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                    </div>
                )}

                {record.discharge_doctor_fees && record.discharge_doctor_fees.length > 0 && (
                    <div style={{ marginTop: 6, paddingTop: 6, borderTop: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0f766e', marginBottom: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span><FaUserMd color="#0f766e" /> Billed Doctor Fees:</span>
                            <strong style={{ color: '#0f766e', fontSize: '0.76rem', textAlign: 'right', whiteSpace: 'nowrap' }}>Total: ₹{totalBilledDoctorFee.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
                        </div>
                        {record.discharge_doctor_fees.map((doc, idx) => (
                            <div key={idx} style={{ fontSize: '0.73rem', color: '#334155', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 3, gap: 8 }}>
                                <span style={{ flex: 1, paddingRight: 4 }}>{doc.doctor_name} <span style={{ color: '#94a3b8', fontSize: '0.68rem' }}>({doc.role})</span></span>
                                <strong style={{ color: '#0f766e', textAlign: 'right', whiteSpace: 'nowrap' }}>₹{parseFloat(doc.doctor_fee || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    const renderRequestedFee = (record) => (
        <div>
            {record.doctor_breakdown && record.doctor_breakdown.length > 0 ? (
                <DoctorBreakdownBox style={{ borderColor: '#bae6fd', background: '#f0f9ff' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0284c7', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <FaUserMd color="#0284c7" /> Per-Doctor Requested Fees:
                    </div>
                    {record.doctor_breakdown.map((doc, idx) => (
                        <div key={idx} style={{ marginBottom: 6, background: '#fff', padding: '4px 8px', borderRadius: 6, border: '1px solid #bae6fd' }}>
                            <div style={{ fontSize: '0.76rem', fontWeight: 600, color: '#334155', display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 2 }}>
                                <span style={{ wordBreak: 'break-word' }}>{doc.doctor_name} <span style={{ color: '#64748b', fontSize: '0.7rem' }}>({doc.role})</span></span>
                                {parseFloat(doc.doctor_fee || 0) > 0 ? (
                                    <span style={{ color: '#0284c7', fontSize: '0.7rem', fontWeight: 700, whiteSpace: 'nowrap' }}>Bill: ₹{parseFloat(doc.doctor_fee).toFixed(0)}</span>
                                ) : (
                                    <span style={{ color: '#64748b', fontSize: '0.68rem', fontWeight: 600, whiteSpace: 'nowrap' }}>Surgery Schedule</span>
                                )}
                            </div>
                            <Input
                                type="number"
                                prefix={<span style={{ color: '#0284c7', fontWeight: 700 }}>₹</span>}
                                min={0}
                                placeholder="0.00"
                                disabled={!canEdit || record.status === "Approved"}
                                value={doc.requested_amount !== undefined ? doc.requested_amount : ""}
                                onChange={e => handleDoctorAmountChange(record.ipNumber, doc.doctor_id, doc.role, "requested_amount", e.target.value)}
                                style={{
                                    borderRadius: 4,
                                    height: 32,
                                    fontSize: '0.88rem',
                                    fontWeight: 700,
                                    color: '#0284c7',
                                    WebkitTextFillColor: '#0284c7',
                                    opacity: 1,
                                    background: '#f0f9ff',
                                    borderColor: '#93c5fd'
                                }}
                            />
                        </div>
                    ))}
                </DoctorBreakdownBox>
            ) : (
                <Input
                    type="number"
                    prefix={<span style={{ color: '#0284c7', fontWeight: 700 }}>₹</span>}
                    min={0}
                    placeholder="0.00"
                    disabled={!canEdit || record.status === "Approved"}
                    value={record.doctor_fee_requested !== undefined ? record.doctor_fee_requested : ""}
                    onChange={e => handleAmountChange(record.ipNumber, "doctor_fee_requested", e.target.value)}
                    style={{
                        borderRadius: 6,
                        fontWeight: 700,
                        marginBottom: 6,
                        color: '#0284c7',
                        WebkitTextFillColor: '#0284c7',
                        opacity: 1,
                        background: '#f0f9ff',
                        borderColor: '#93c5fd'
                    }}
                />
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0284c7' }}>
                    Total Req: ₹{parseFloat(record.doctor_fee_requested || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                {canEdit && (
                    record.status === "Approved" ? (
                        <Button
                            disabled
                            icon={<FaEdit />}
                            style={{
                                borderRadius: 6,
                                background: '#e2e8f0',
                                borderColor: '#cbd5e1',
                                color: '#94a3b8',
                                fontWeight: 600,
                                height: 32
                            }}
                        >
                            Edit
                        </Button>
                    ) : record.status === "Requested" ? (
                        <Button
                            icon={<FaEdit />}
                            loading={savingIp === record.ipNumber}
                            onClick={() => handleSaveRequested(record)}
                            style={{
                                borderRadius: 6,
                                background: '#d97706',
                                borderColor: '#d97706',
                                color: '#fff',
                                fontWeight: 600,
                                height: 32
                            }}
                        >
                            Edit
                        </Button>
                    ) : (
                        <Button
                            icon={<FaSave />}
                            loading={savingIp === record.ipNumber}
                            onClick={() => handleSaveRequested(record)}
                            style={{
                                borderRadius: 6,
                                background: '#0284c7',
                                borderColor: '#0284c7',
                                color: '#fff',
                                fontWeight: 600,
                                height: 32
                            }}
                        >
                            Save
                        </Button>
                    )
                )}
            </div>
            {(record.requested_by_name || record.created_by) && (
                <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: 4 }}>
                    <span style={{ color: colors.textMuted }}>Requested By: </span>
                    <strong style={{ color: '#0369a1' }}>{record.requested_by_name || record.created_by}</strong>
                </div>
            )}
        </div>
    );

    const renderApprovedFee = (record) => {
        const isApproved = record.status === "Approved";
        return (
            <div>
                <div style={{ marginBottom: 6 }}>
                    <Checkbox
                        checked={record.same_as_requested}
                        disabled={isApproved}
                        onChange={e => handleSameAsRequestedToggle(record.ipNumber, e.target.checked)}
                        style={{ fontSize: '0.78rem', fontWeight: 700, color: isApproved ? '#94a3b8' : '#15803d' }}
                    >
                        Sanction Same as Requested
                    </Checkbox>
                </div>

                {record.doctor_breakdown && record.doctor_breakdown.length > 0 ? (
                    <DoctorBreakdownBox style={{ borderColor: '#bbf7d0', background: '#f0fdf4' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#15803d', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <FaUserMd color="#15803d" /> Per-Doctor Approved Fees:
                        </div>
                        {record.doctor_breakdown.map((doc, idx) => (
                            <div key={idx} style={{ marginBottom: 6, background: '#fff', padding: '4px 8px', borderRadius: 6, border: '1px solid #bbf7d0' }}>
                                <div style={{ fontSize: '0.76rem', fontWeight: 600, color: '#334155', display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 2 }}>
                                    <span style={{ wordBreak: 'break-word' }}>{doc.doctor_name} <span style={{ color: '#64748b', fontSize: '0.7rem' }}>({doc.role})</span></span>
                                    <span style={{ color: '#0284c7', fontSize: '0.7rem', fontWeight: 700, whiteSpace: 'nowrap' }}>Req: ₹{parseFloat(doc.requested_amount || 0).toFixed(0)}</span>
                                </div>
                                <Input
                                    type="number"
                                    prefix={<span style={{ color: '#15803d', fontWeight: 700 }}>₹</span>}
                                    min={0}
                                    placeholder="0.00"
                                    disabled={record.same_as_requested || isApproved}
                                    value={doc.approved_amount !== undefined ? doc.approved_amount : ""}
                                    onChange={e => handleDoctorAmountChange(record.ipNumber, doc.doctor_id, doc.role, "approved_amount", e.target.value)}
                                    style={{
                                        borderRadius: 4,
                                        height: 32,
                                        fontSize: '0.88rem',
                                        fontWeight: 700,
                                        color: '#15803d',
                                        WebkitTextFillColor: '#15803d',
                                        opacity: 1,
                                        background: '#f0fdf4',
                                        borderColor: '#86efac'
                                    }}
                                />
                            </div>
                        ))}
                    </DoctorBreakdownBox>
                ) : (
                    <Input
                        type="number"
                        prefix={<span style={{ color: '#15803d', fontWeight: 700 }}>₹</span>}
                        min={0}
                        placeholder="0.00"
                        disabled={record.same_as_requested || isApproved}
                        value={record.doctor_fee_approved !== undefined ? record.doctor_fee_approved : ""}
                        onChange={e => handleAmountChange(record.ipNumber, "doctor_fee_approved", e.target.value)}
                        style={{
                            borderRadius: 6,
                            fontWeight: 700,
                            color: '#15803d',
                            WebkitTextFillColor: '#15803d',
                            opacity: 1,
                            background: '#f0fdf4',
                            borderColor: '#86efac'
                        }}
                    />
                )}

                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#15803d', marginTop: 4 }}>
                    Total Approved: ₹{parseFloat(record.doctor_fee_approved || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                {(record.approved_by_name || record.approved_by) && (
                    <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: 4 }}>
                        <span style={{ color: colors.textMuted }}>Approved By: </span>
                        <strong style={{ color: '#15803d' }}>{record.approved_by_name || record.approved_by}</strong>
                    </div>
                )}
            </div>
        );
    };

    const renderActionButtons = (record, fullWidth = false) => {
        const isApproved = record.status === "Approved";
        if (!fullWidth) {
            return (
                <div
                    style={{
                        display: 'inline-flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 8,
                        padding: '6px',
                        borderRadius: 12,
                        background: 'rgba(255, 255, 255, 0.72)',
                        border: '1px solid rgba(148, 163, 184, 0.28)',
                        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.06)'
                    }}
                >
                    {canApprove && (
                        <Tooltip title={isApproved ? "Already Approved" : "Approve Fee Cut"} placement="left">
                            <Button
                                type="primary"
                                icon={<FaCheck />}
                                disabled={isApproved}
                                loading={approvingIp === record.ipNumber}
                                onClick={() => handleApprove(record)}
                                aria-label="Approve"
                                style={{
                                    width: 36,
                                    height: 36,
                                    padding: 0,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: isApproved ? '#cbd5e1' : colors.primary,
                                    borderColor: isApproved ? '#cbd5e1' : colors.primary,
                                    color: isApproved ? '#64748b' : '#fff',
                                    borderRadius: 9,
                                    boxShadow: isApproved ? 'none' : '0 2px 4px rgba(13, 148, 136, 0.25)'
                                }}
                            />
                        </Tooltip>
                    )}
                    <Tooltip title="Print Summary" placement="left">
                        <Button
                            icon={<FaPrint />}
                            onClick={() => handlePrint(record)}
                            aria-label="Print Summary"
                            style={{
                                width: 36,
                                height: 36,
                                padding: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: 9,
                                color: '#475569',
                                borderColor: '#cbd5e1',
                                background: '#fff'
                            }}
                        />
                    </Tooltip>
                </div>
            );
        }

        return (
            <div style={{ display: 'flex', gap: 8, width: '100%', justifyContent: 'center' }}>
                {canApprove && (
                    <Button
                        type="primary"
                        icon={<FaCheck />}
                        disabled={isApproved}
                        loading={approvingIp === record.ipNumber}
                        onClick={() => handleApprove(record)}
                        style={{
                            flex: 1,
                            height: 38,
                            background: isApproved ? '#cbd5e1' : colors.primary,
                            borderColor: isApproved ? '#cbd5e1' : colors.primary,
                            color: isApproved ? '#64748b' : '#fff',
                            borderRadius: 6,
                            fontWeight: 600
                        }}
                    >
                        {isApproved ? "Approved" : "Approve"}
                    </Button>
                )}
                <Button
                    icon={<FaPrint />}
                    onClick={() => handlePrint(record)}
                    style={{
                        height: 38,
                        minWidth: 44,
                        borderRadius: 6,
                        color: '#64748b'
                    }}
                    title="Print Summary"
                >
                    Print
                </Button>
            </div>
        );
    };

    const columns = [
        {
            title: "Patient Details",
            key: "patient",
            width: 215,
            render: (text, record) => renderPatientDetails(record, true)
        },
        {
            title: "Billing & Expense Details",
            key: "billing_expenses",
            width: 250,
            render: (text, record) => renderBillingExpenses(record)
        },
        {
            title: "Doctor Fee Requested (₹)",
            key: "doctor_fee_requested",
            width: 265,
            render: (text, record) => renderRequestedFee(record)
        },
        ...(canApprove ? [{
            title: "Doctor Fee Approved (₹)",
            key: "doctor_fee_approved",
            width: 265,
            render: (text, record) => renderApprovedFee(record)
        }] : []),
        {
            title: "Action",
            key: "action",
            align: 'center',
            fixed: isMobile ? undefined : 'right',
            width: 68,
            render: (text, record) => renderActionButtons(record, false)
        }
    ];

    const pagedMobilePatients = filteredPatients.slice(
        (mobilePage - 1) * mobilePageSize,
        mobilePage * mobilePageSize
    );

    return (
        <PageWrapper>
            <Container>
                <SectionTitle>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <FaShieldAlt size={26} color={colors.primary} />
                        <div>
                            <h3 style={{ margin: 0 }}>Doctor Fee Cuts Management</h3>
                            <p style={{ margin: 0, fontSize: '0.82rem', color: colors.textMuted }}>
                                Fix & Approve Admitted Patients Doctor Fee Cuts
                            </p>
                        </div>
                    </div>
                </SectionTitle>

                {/* Top Filter Section */}
                <FilterSection className="no-print">
                    <Row gutter={[12, 12]} align="bottom">
                        <Col xs={24} sm={12} md={3}>
                            <FormLabel>From Date (DOD)</FormLabel>
                            <Input
                                type="date"
                                value={fromDate}
                                onChange={e => setFromDate(e.target.value)}
                                style={{ height: 38, borderRadius: 6 }}
                            />
                        </Col>
                        <Col xs={24} sm={12} md={3}>
                            <FormLabel>To Date (DOD)</FormLabel>
                            <Input
                                type="date"
                                value={toDate}
                                onChange={e => setToDate(e.target.value)}
                                style={{ height: 38, borderRadius: 6 }}
                            />
                        </Col>
                        <Col xs={24} sm={12} md={3}>
                            <FormLabel>Customer Type</FormLabel>
                            <Select
                                style={{ width: '100%', height: 38 }}
                                value={filterCustomerType}
                                onChange={(val) => setFilterCustomerType(val)}
                            >
                                <Option value="ALL">ALL TYPES</Option>
                                <Option value="General">General</Option>
                                <Option value="General IP">General IP</Option>
                                <Option value="Self Package">Self Package</Option>
                                <Option value="Insurance">Insurance</Option>
                                <Option value="Corporate">Corporate</Option>
                            </Select>
                        </Col>
                        <Col xs={24} sm={12} md={4}>
                            <FormLabel>Company Name</FormLabel>
                            <Select
                                style={{ width: '100%', height: 38 }}
                                value={filterCompany}
                                onChange={setFilterCompany}
                                showSearch
                                optionFilterProp="children"
                            >
                                <Option value="ALL">ALL COMPANIES</Option>
                                {providers.map(p => (
                                    <Option key={p.company_code || p.id} value={p.company_name}>
                                        {p.company_name} ({p.company_code})
                                    </Option>
                                ))}
                            </Select>
                        </Col>
                        <Col xs={24} sm={12} md={3}>
                            <FormLabel>Status</FormLabel>
                            <Select
                                style={{ width: '100%', height: 38 }}
                                value={filterStatus}
                                onChange={setFilterStatus}
                            >
                                <Option value="ALL">ALL STATUSES</Option>
                                <Option value="Pending">Pending</Option>
                                <Option value="Requested">Requested</Option>
                                <Option value="Approved">Approved</Option>
                            </Select>
                        </Col>
                        <Col xs={24} sm={16} md={5}>
                            <FormLabel>Search Patient</FormLabel>
                            <Input
                                placeholder="Search by IP Number, UHID, Name…"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                onPressEnter={() => {
                                    setDebouncedSearchQuery(searchQuery);
                                    fetchAdmittedPatients(searchQuery);
                                }}
                                prefix={<FaSearch style={{ color: '#94a3b8' }} />}
                                allowClear
                                style={{ height: 38, borderRadius: 6 }}
                            />
                        </Col>
                        <Col xs={24} sm={8} md={3} style={{ textAlign: 'right' }}>
                            <ActionButton
                                type="primary"
                                icon={<FaSync />}
                                onClick={() => fetchAdmittedPatients()}
                                loading={loading}
                                style={{ width: '100%', background: colors.primary }}
                            >
                                Refresh
                            </ActionButton>
                        </Col>
                    </Row>
                </FilterSection>

                {/* Status Count Cards */}
                <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
                    {[
                        {
                            key: "Pending",
                            label: "Pending",
                            count: statusCounts.pending,
                            color: "#b45309",
                            bg: "#fffbeb",
                            border: "#fde68a",
                            accent: "#d97706",
                            icon: <FaClock size={18} color="#d97706" />,
                        },
                        {
                            key: "Requested",
                            label: "Requested",
                            count: statusCounts.requested,
                            color: "#1d4ed8",
                            bg: "#eff6ff",
                            border: "#bfdbfe",
                            accent: "#2563eb",
                            icon: <FaPaperPlane size={18} color="#2563eb" />,
                        },
                        {
                            key: "Approved",
                            label: "Approved",
                            count: statusCounts.approved,
                            color: "#15803d",
                            bg: "#f0fdf4",
                            border: "#bbf7d0",
                            accent: "#16a34a",
                            icon: <FaCheckCircle size={18} color="#16a34a" />,
                        },
                    ].map(cardItem => {
                        const isActive = filterStatus === cardItem.key;
                        return (
                            <Col xs={24} sm={8} key={cardItem.key}>
                                <Card
                                    hoverable
                                    onClick={() => setFilterStatus(isActive ? "ALL" : cardItem.key)}
                                    style={{
                                        borderRadius: 10,
                                        background: cardItem.bg,
                                        border: `1.5px solid ${isActive ? cardItem.accent : cardItem.border}`,
                                        boxShadow: isActive
                                            ? `0 0 0 2px ${cardItem.accent}25, 0 4px 10px rgba(0,0,0,0.06)`
                                            : "0 2px 6px rgba(0,0,0,0.04)",
                                        cursor: "pointer",
                                        transition: "all 0.2s ease",
                                    }}
                                    styles={{ body: { padding: "12px 16px" } }}
                                >
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                        <div>
                                            <div style={{ fontSize: "0.78rem", fontWeight: 700, color: cardItem.color, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                                                {cardItem.label}
                                            </div>
                                            <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "#0f172a", lineHeight: 1.2, marginTop: 2 }}>
                                                {cardItem.count}
                                            </div>
                                        </div>
                                        <div style={{
                                            width: 42,
                                            height: 42,
                                            borderRadius: 10,
                                            background: "#ffffff",
                                            border: `1px solid ${cardItem.border}`,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}>
                                            {cardItem.icon}
                                        </div>
                                    </div>
                                </Card>
                            </Col>
                        );
                    })}
                </Row>

                {/* Admitted Patients Table / Mobile Cards */}
                <Card
                    style={{ borderRadius: 12, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}
                    styles={{ body: { padding: isMobile ? 12 : 24 } }}
                >
                    <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                        <span style={{ fontWeight: 700, fontSize: '1rem', color: colors.textMain }}>
                            Discharged Patient List ({filteredPatients.length})
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', fontSize: '0.78rem', fontWeight: 600 }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#ffedd5', border: '1px solid #fdba74', color: '#9a3412', padding: '2px 10px', borderRadius: 20 }}>
                                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#ea580c', display: 'inline-block' }} />
                                Insurance
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#d1fae5', border: '1px solid #6ee7b7', color: '#065f46', padding: '2px 10px', borderRadius: 20 }}>
                                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#059669', display: 'inline-block' }} />
                                General / Self Package
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#ede9fe', border: '1px solid #c4b5fd', color: '#5b21b6', padding: '2px 10px', borderRadius: 20 }}>
                                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#7c3aed', display: 'inline-block' }} />
                                General IP
                            </span>
                        </div>
                    </div>
                    {isMobile ? (
                        <Spin spinning={loading}>
                            {filteredPatients.length === 0 ? (
                                <Empty description="No matching patients found" style={{ padding: '24px 0' }} />
                            ) : (
                                <>
                                    {pagedMobilePatients.map(record => {
                                        const rowTheme = getRowHighlightColors(record.customer_type);
                                        return (
                                            <MobilePatientCard key={record.ipNumber} $bg={rowTheme.bg} $border={rowTheme.border} $accent={rowTheme.accent}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        {renderPatientDetails(record)}
                                                    </div>
                                                    <StatusBadge $status={record.status} style={{ flexShrink: 0 }}>
                                                        {record.status || "Pending"}
                                                    </StatusBadge>
                                                </div>

                                                <MobileSectionLabel>Billing &amp; Expense Details</MobileSectionLabel>
                                                {renderBillingExpenses(record)}

                                                <MobileSectionLabel>Doctor Fee Requested (₹)</MobileSectionLabel>
                                                {renderRequestedFee(record)}

                                                {canApprove && (
                                                    <>
                                                        <MobileSectionLabel>Doctor Fee Approved (₹)</MobileSectionLabel>
                                                        {renderApprovedFee(record)}
                                                    </>
                                                )}

                                                <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #e2e8f0' }}>
                                                    {renderActionButtons(record, true)}
                                                </div>
                                            </MobilePatientCard>
                                        );
                                    })}
                                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: 12 }}>
                                        <Pagination
                                            current={mobilePage}
                                            pageSize={mobilePageSize}
                                            total={filteredPatients.length}
                                            size="small"
                                            showSizeChanger
                                            onChange={(page, size) => {
                                                setMobilePage(page);
                                                setMobilePageSize(size);
                                            }}
                                        />
                                    </div>
                                </>
                            )}
                        </Spin>
                    ) : (
                        <StyledTableWrapper>
                            <Table
                                dataSource={filteredPatients}
                                columns={columns}
                                rowKey="ipNumber"
                                rowClassName={(record) => getRowHighlightColors(record.customer_type).className}
                                loading={loading}
                                pagination={{ pageSize: 10, showSizeChanger: true }}
                                scroll={{ x: 1063 }}
                            />
                        </StyledTableWrapper>
                    )}
                </Card>
            </Container>
        </PageWrapper>
    );
};

export default DoctorFeeCuts;