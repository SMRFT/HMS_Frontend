import React, { useEffect, useState, useCallback, useMemo } from "react";
import styled from "styled-components";
import { toast } from "react-toastify";
import apiRequest from "../../Auth/apiRequest";
import { PageWrapper, Container, colors } from "../GlobalStyles";
import smrftLogo from "../Images/smrft_logo.png";

// ─── Styled Components ────────────────────────────────────────────────────────
const PageHeader = styled.div`
  background: linear-gradient(135deg, ${colors.primary} 0%, #0d9488 100%);
  color: #fff;
  padding: 20px 26px;
  border-radius: 12px;
  margin-bottom: 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  box-shadow: 0 4px 14px rgba(15, 118, 110, 0.18);
`;

const HeaderTitle = styled.div`
  h2 {
    margin: 0;
    font-size: 1.4rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  p {
    margin: 4px 0 0 0;
    font-size: 0.85rem;
    opacity: 0.9;
  }
`;

const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
  background: #fff;
  padding: 14px 18px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
`;

const FilterGroup = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
`;

const FilterTab = styled.button`
  padding: 7px 14px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  border: 1.5px solid ${(p) => (p.$active ? colors.primary : "#cbd5e1")};
  background: ${(p) => (p.$active ? colors.primary : "#fff")};
  color: ${(p) => (p.$active ? "#fff" : "#475569")};
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: ${colors.primary};
    color: ${(p) => (p.$active ? "#fff" : colors.primary)};
  }
`;

const SearchBox = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
`;

const SearchInput = styled.input`
  padding: 8px 12px;
  border: 1.5px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.85rem;
  min-width: 240px;
  outline: none;

  &:focus {
    border-color: ${colors.primary};
  }
`;

const SelectControl = styled.select`
  padding: 8px 10px;
  border: 1.5px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.84rem;
  background: #fff;
  color: #334155;
  outline: none;

  &:focus {
    border-color: ${colors.primary};
  }
`;

const RefreshBtn = styled.button`
  padding: 8px 14px;
  border-radius: 8px;
  border: 1.5px solid ${colors.primary};
  background: #fff;
  color: ${colors.primary};
  font-weight: 600;
  font-size: 0.84rem;
  cursor: pointer;

  &:hover {
    background: #f0fdfa;
  }
`;

const TableCard = styled.div`
  background: #fff;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  overflow-x: auto;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;

  thead {
    background: #f8fafc;
    border-bottom: 2px solid #e2e8f0;
  }

  th {
    padding: 12px 14px;
    text-align: left;
    font-weight: 700;
    color: #334155;
    white-space: nowrap;
  }

  td {
    padding: 11px 14px;
    border-bottom: 1px solid #f1f5f9;
    color: #1e293b;
    vertical-align: middle;
  }

  tbody tr:hover {
    background: #f8fafc;
  }
`;

const StatusBadge = styled.span`
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  background: ${(p) =>
    p.$variant === "issued"
      ? "#dcfce7"
      : p.$variant === "paid"
      ? "#dbeafe"
      : p.$variant === "billed"
      ? "#e0f2fe"
      : "#fef3c7"};
  color: ${(p) =>
    p.$variant === "issued"
      ? "#166534"
      : p.$variant === "paid"
      ? "#1e40af"
      : p.$variant === "billed"
      ? "#0369a1"
      : "#92400e"};
`;

const ActionBtn = styled.button`
  padding: 6px 12px;
  border-radius: 7px;
  border: none;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  background: ${(p) => (p.$secondary ? "#0284c7" : colors.primary)};
  color: #fff;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;

  &:hover {
    opacity: 0.92;
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

const PaginationBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fff;
  border-top: 1px solid #e2e8f0;
  font-size: 0.83rem;
  color: #475569;
  flex-wrap: wrap;
  gap: 10px;
`;

const PageBtn = styled.button`
  padding: 5px 12px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #334155;
  font-weight: 600;
  cursor: pointer;

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

// ─── Modal Styles ─────────────────────────────────────────────────────────────
const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1200;
  padding: 16px;
`;

const ModalBox = styled.div`
  background: #fff;
  border-radius: 12px;
  width: 100%;
  max-width: 540px;
  overflow: hidden;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
`;

const ModalHeader = styled.div`
  background: ${colors.primary};
  color: #fff;
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 700;
  }

  button {
    background: transparent;
    border: none;
    color: #fff;
    font-size: 1.3rem;
    cursor: pointer;
    line-height: 1;
  }
`;

const ModalBody = styled.div`
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px;
  font-size: 0.83rem;

  div strong {
    display: block;
    font-size: 0.72rem;
    color: #64748b;
    text-transform: uppercase;
  }
`;

const FormField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;

  label {
    font-size: 0.82rem;
    font-weight: 600;
    color: #334155;
  }

  input,
  textarea {
    padding: 8px 11px;
    border: 1.5px solid #cbd5e1;
    border-radius: 8px;
    font-size: 0.86rem;
    outline: none;

    &:focus {
      border-color: ${colors.primary};
    }
  }
`;

const ModalFooter = styled.div`
  padding: 14px 20px;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
`;

const CancelBtn = styled.button`
  padding: 8px 16px;
  border-radius: 8px;
  border: 1.5px solid #cbd5e1;
  background: #fff;
  color: #475569;
  font-weight: 600;
  cursor: pointer;
`;

const formatDateTime = (val) => {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const GatePass = () => {
  const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [customerTypeFilter, setCustomerTypeFilter] = useState("ALL");
  const [customerTypes, setCustomerTypes] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [tabCounts, setTabCounts] = useState({ pending: 0, issued: 0, all: 0 });

  // Issue Modal State
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [attenderName, setAttenderName] = useState("");
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Print Receipt Modal State
  const [printModalData, setPrintModalData] = useState(null);

  // Fetch customer types (same as Admission & Discharge Billing)
  useEffect(() => {
    const fetchCustomerTypes = async () => {
      try {
        const res = await apiRequest(`${HmsBaseUrl}customer-types/`, "GET");
        const list = res?.data || res || [];
        if (Array.isArray(list)) {
          setCustomerTypes(list.filter((t) => t.is_active !== false));
        }
      } catch {
        // fallback to base options
      }
    };
    fetchCustomerTypes();
  }, [HmsBaseUrl]);

  const customerTypeOptions = useMemo(() => {
    const base = ["GENERAL", "INSURANCE"];
    const extra = customerTypes
      .filter((ct) => {
        const u = (ct.type_name || "").trim().toUpperCase();
        return u && u !== "GENERAL" && u !== "INSURANCE";
      })
      .map((ct) => (ct.type_name || "").trim().toUpperCase());
    return [...base, ...extra];
  }, [customerTypes]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchGatePassList = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status_filter: statusFilter,
        customer_type: customerTypeFilter,
        page: String(page),
        page_size: String(pageSize),
      });
      if (debouncedSearch) {
        params.append("search", debouncedSearch);
      }

      const res = await apiRequest(`${HmsBaseUrl}gate-pass/?${params.toString()}`, "GET");
      if (res?.success) {
        setRows(res.data?.data || []);
        setTotalCount(res.data?.count || 0);
        setTabCounts(res.data?.counts || { pending: 0, issued: 0, all: 0 });
        setTotalPages(res.data?.total_pages || 1);
      } else {
        toast.error(res?.error || "Failed to fetch gate pass list");
      }
    } catch (err) {
      toast.error("Error loading gate pass list");
    } finally {
      setLoading(false);
    }
  }, [HmsBaseUrl, statusFilter, customerTypeFilter, page, pageSize, debouncedSearch]);

  useEffect(() => {
    fetchGatePassList();
  }, [fetchGatePassList]);

  const openIssueModal = (row) => {
    setSelectedPatient(row);
    setAttenderName("");
    setRemarks("");
  };

  const closeIssueModal = () => {
    setSelectedPatient(null);
    setAttenderName("");
    setRemarks("");
  };

  const getReceiptMeta = (row, gatePass) => {
    const issuedDt = gatePass?.issued_date ? new Date(gatePass.issued_date) : new Date();
    const validDt = !Number.isNaN(issuedDt.getTime()) ? issuedDt : new Date();
    const dateStr = validDt.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    const outTimeStr = validDt.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const roomStr = `${row?.room_no || "—"}${row?.bed_no ? ` / ${row.bed_no}` : ""}`;
    const rawIssuedBy = String(gatePass?.issued_by || "").trim();
    const storedName = String(gatePass?.issued_by_name || "").trim();
    const localName =
      localStorage.getItem("name") ||
      localStorage.getItem("employeeName") ||
      localStorage.getItem("userName") ||
      "";
    const issuedByDisplay =
      (storedName && storedName !== rawIssuedBy ? storedName : "") ||
      localName ||
      storedName ||
      rawIssuedBy ||
      "—";
    const reasonText = String(gatePass?.remarks || "").trim() || "Discharged";
    const patientMaterials = gatePass?.attender_name
      ? `Patient (Attender: ${gatePass.attender_name})`
      : "Patient";
    return { dateStr, outTimeStr, roomStr, issuedByDisplay, reasonText, patientMaterials };
  };

  const handlePrintGatePass = (row, gp) => {
    const gatePass = gp || row?.gate_pass;
    if (!gatePass) return;
    setPrintModalData({ row, gatePass });
  };

  const handlePrintViaIframe = () => {
    if (!printModalData) return;
    const { row, gatePass } = printModalData;
    const { dateStr, outTimeStr, roomStr, issuedByDisplay, reasonText, patientMaterials } =
      getReceiptMeta(row, gatePass);

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Gate Pass - ${gatePass.gate_pass_no}</title>
          <style>
            @page { size: auto; margin: 6mm; }
            * { box-sizing: border-box; }
            body {
              font-family: Arial, Helvetica, sans-serif;
              margin: 0;
              padding: 12px;
              color: #1e293b;
              background: #fff;
            }
            .receipt {
              width: 100%;
              max-width: 410px;
              margin: 0 auto;
              border: 4px double #1e3a5f;
              padding: 12px 14px 10px;
            }
            .top-row {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              gap: 8px;
              margin-bottom: 10px;
            }
            .brand {
              display: flex;
              align-items: center;
              gap: 8px;
            }
            .brand img {
              width: 34px;
              height: 34px;
              object-fit: contain;
            }
            .brand-name {
              font-size: 14px;
              font-weight: 800;
              color: #1e3a5f;
              line-height: 1.15;
            }
            .brand-sub {
              font-size: 9.5px;
              font-style: italic;
              color: #334155;
              margin-top: 2px;
            }
            .gp-badge {
              background: #1e3a5f;
              color: #fff;
              font-size: 11px;
              font-weight: 800;
              letter-spacing: 0.6px;
              padding: 3px 8px;
              border-radius: 3px;
              white-space: nowrap;
              margin-top: 6px;
            }
            .meta-row {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 10px;
              font-size: 11.5px;
            }
            .sno-box {
              font-weight: 700;
              color: #1e3a5f;
            }
            .sno-val {
              font-size: 13px;
              font-weight: 800;
              letter-spacing: 0.5px;
              color: #0f172a;
              margin-left: 4px;
            }
            .right-meta {
              text-align: left;
              min-width: 145px;
            }
            .right-meta .line {
              display: flex;
              gap: 4px;
              margin-bottom: 4px;
            }
            .right-meta .lbl {
              font-weight: 700;
              color: #1e3a5f;
              white-space: nowrap;
            }
            .right-meta .val {
              flex: 1;
              border-bottom: 1px solid #334155;
              padding-bottom: 1px;
              font-weight: 600;
              text-align: center;
            }
            .field-line {
              display: flex;
              align-items: baseline;
              gap: 6px;
              margin-bottom: 11px;
              font-size: 11.5px;
            }
            .field-line .lbl {
              font-weight: 700;
              color: #1e3a5f;
              white-space: nowrap;
            }
            .field-line .val {
              flex: 1;
              border-bottom: 1px solid #334155;
              padding: 0 4px 2px;
              font-weight: 600;
              color: #0f172a;
              min-height: 16px;
            }
            .sub-ids {
              font-size: 10px;
              color: #475569;
              font-weight: 600;
              margin: -7px 0 9px 48px;
            }
            .footer {
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
              margin-top: 22px;
              padding-top: 4px;
              font-size: 11.5px;
            }
            .issued-by {
              color: #1e3a5f;
              font-weight: 700;
            }
            .issued-by span {
              color: #0f172a;
              font-weight: 700;
              margin-left: 3px;
            }
            .auth-sig {
              font-weight: 700;
              color: #1e3a5f;
              border-top: 1px solid #334155;
              padding-top: 3px;
              min-width: 130px;
              text-align: center;
            }
          </style>
        </head>
        <body>
          <div class="receipt">
            <div class="top-row">
              <div class="brand">
                <img src="${smrftLogo}" alt="Logo" onerror="this.style.display='none'" />
                <div>
                  <div class="brand-name">Shanmuga Hospital Ltd.,</div>
                  <div class="brand-sub">A legacy of caring</div>
                </div>
              </div>
              <div class="gp-badge">GATE PASS</div>
            </div>

            <div class="meta-row">
              <div class="sno-box">S. No. <span class="sno-val">${gatePass.gate_pass_no}</span></div>
              <div class="right-meta">
                <div class="line"><span class="lbl">Room No :</span><span class="val">${roomStr}</span></div>
                <div class="line"><span class="lbl">Date :</span><span class="val">${dateStr}</span></div>
              </div>
            </div>

            <div class="field-line">
              <span class="lbl">Name :</span>
              <span class="val">${row.patient_name || "—"}</span>
            </div>
            <div class="sub-ids">UHID: ${row.uhid || "—"} &nbsp;|&nbsp; IP No: ${row.ip_number || "—"}</div>

            <div class="field-line">
              <span class="lbl">Patient / Materials :</span>
              <span class="val">${patientMaterials}</span>
            </div>

            <div class="field-line">
              <span class="lbl">Out Time :</span>
              <span class="val">${outTimeStr}</span>
            </div>

            <div class="field-line">
              <span class="lbl">Reason :</span>
              <span class="val">${reasonText}</span>
            </div>

            <div class="footer">
              <div class="issued-by">Name :<span>${issuedByDisplay}</span></div>
              <div class="auth-sig">Authorised Signature</div>
            </div>
          </div>
        </body>
      </html>
    `;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      iframe.onload = () => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 1000);
      };
    }
  };

  const handleConfirmIssue = async () => {
    if (!selectedPatient) return;
    setSubmitting(true);
    try {
      const payload = {
        uhid: selectedPatient.uhid,
        ip_number: selectedPatient.ip_number,
        patient_name: selectedPatient.patient_name,
        room_no: selectedPatient.room_no,
        bed_no: selectedPatient.bed_no,
        floor: selectedPatient.floor,
        bill_no: selectedPatient.bill_no,
        bill_status: selectedPatient.bill_status,
        attender_name: attenderName.trim(),
        remarks: remarks.trim(),
        issued_by_name:
          localStorage.getItem("name") ||
          localStorage.getItem("employeeName") ||
          localStorage.getItem("userName") ||
          "",
      };

      const res = await apiRequest(`${HmsBaseUrl}gate-pass/`, "POST", payload);
      if (res?.success) {
        const createdGp = res.data?.data;
        toast.success(`Gate Pass issued: ${createdGp?.gate_pass_no || ""}`);
        const patientSnapshot = selectedPatient;
        closeIssueModal();
        fetchGatePassList();
        if (createdGp) {
          handlePrintGatePass(patientSnapshot, createdGp);
        }
      } else {
        toast.error(res?.error || "Failed to issue gate pass");
      }
    } catch (err) {
      toast.error("Error issuing gate pass");
    } finally {
      setSubmitting(false);
    }
  };

  const renderBillVariant = (status) => {
    if (!status) return "pending";
    const s = status.toLowerCase();
    if (s === "paid") return "paid";
    if (s === "billed") return "billed";
    return "pending";
  };

  return (
    <PageWrapper>
      <Container>
        <PageHeader>
          <HeaderTitle>
            <h2>🚪 Patient Gate Pass</h2>
            <p>Patients marked &quot;Sent for billing&quot; (Insurance: Billed, Others: Paid) — Issue and print exit Gate Pass</p>
          </HeaderTitle>
          <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>
            Total Records: {totalCount}
          </div>
        </PageHeader>

        <Toolbar>
          <FilterGroup>
            <FilterTab
              $active={statusFilter === "pending"}
              onClick={() => {
                setStatusFilter("pending");
                setPage(1);
              }}
            >
              Pending Gate Pass ({tabCounts.pending})
            </FilterTab>
            <FilterTab
              $active={statusFilter === "issued"}
              onClick={() => {
                setStatusFilter("issued");
                setPage(1);
              }}
            >
              Issued Gate Pass ({tabCounts.issued})
            </FilterTab>
            <FilterTab
              $active={statusFilter === "all"}
              onClick={() => {
                setStatusFilter("all");
                setPage(1);
              }}
            >
              All ({tabCounts.all})
            </FilterTab>
          </FilterGroup>

          <SearchBox>
            <SelectControl
              value={customerTypeFilter}
              onChange={(e) => {
                setCustomerTypeFilter(e.target.value);
                setPage(1);
              }}
              title="Filter by Customer Type"
            >
              <option value="ALL">Customer Type: ALL</option>
              {customerTypeOptions.map((ct) => (
                <option key={ct} value={ct}>
                  {ct}
                </option>
              ))}
            </SelectControl>
            <SearchInput
              type="text"
              placeholder="Search UHID, IP No, Patient Name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <SelectControl
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={10}>Show 10</option>
              <option value={25}>Show 25</option>
              <option value={50}>Show 50</option>
              <option value={100}>Show 100</option>
            </SelectControl>
            <RefreshBtn onClick={fetchGatePassList} disabled={loading}>
              {loading ? "Loading..." : "↻ Refresh"}
            </RefreshBtn>
          </SearchBox>
        </Toolbar>

        <TableCard>
          <StyledTable>
            <thead>
              <tr>
                <th>#</th>
                <th>UHID</th>
                <th>IP No.</th>
                <th>Patient Name</th>
                <th>Customer Type</th>
                <th>Room / Bed / Floor</th>
                <th>Ward Status</th>
                <th>Bill No. / Status</th>
                <th>Gate Pass Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: "center", padding: "28px", color: "#64748b" }}>
                    Loading patients...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: "center", padding: "28px", color: "#64748b" }}>
                    No records found.
                  </td>
                </tr>
              ) : (
                rows.map((row, idx) => {
                  const serial = (page - 1) * pageSize + idx + 1;
                  const gp = row.gate_pass;
                  return (
                    <tr key={`${row.ip_number}-${idx}`}>
                      <td>{serial}</td>
                      <td style={{ fontWeight: 600 }}>{row.uhid || "—"}</td>
                      <td style={{ fontWeight: 700, color: colors.primary }}>{row.ip_number || "—"}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{row.patient_name || "—"}</div>
                        <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                          {row.age ? `${row.age}Y` : ""} {row.gender ? `/ ${row.gender}` : ""}{" "}
                          {row.mobile ? `• ${row.mobile}` : ""}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, fontSize: "0.78rem", color: "#0f766e" }}>
                          {row.customer_type || "GENERAL"}
                        </div>
                        {row.insurance_company && (
                          <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                            {row.insurance_company}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          {row.room_no || "—"} {row.bed_no ? `• Bed ${row.bed_no}` : ""}
                        </div>
                        {row.floor && (
                          <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{row.floor}</div>
                        )}
                      </td>
                      <td>
                        <StatusBadge $variant="pending">{row.ward_status || "—"}</StatusBadge>
                      </td>
                      <td>
                        {row.bill_no ? (
                          <div>
                            <div style={{ fontWeight: 600 }}>{row.bill_no}</div>
                            <StatusBadge $variant={renderBillVariant(row.bill_status)}>
                              {row.bill_status || "Billed"}
                            </StatusBadge>
                          </div>
                        ) : (
                          <span style={{ color: "#94a3b8", fontSize: "0.8rem" }}>Not Billed</span>
                        )}
                      </td>
                      <td>
                        {gp ? (
                          <div>
                            <StatusBadge $variant="issued">{gp.gate_pass_no}</StatusBadge>
                            <div style={{ fontSize: "0.73rem", color: "#64748b", marginTop: "3px" }}>
                              {formatDateTime(gp.issued_date)}
                            </div>
                          </div>
                        ) : (
                          <StatusBadge $variant="pending">Pending</StatusBadge>
                        )}
                      </td>
                      <td>
                        {gp ? (
                          <ActionBtn $secondary onClick={() => handlePrintGatePass(row, gp)}>
                            🖨️ Print Gate Pass
                          </ActionBtn>
                        ) : (
                          <ActionBtn onClick={() => openIssueModal(row)}>
                            ✓ Issue Gate Pass
                          </ActionBtn>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </StyledTable>

          <PaginationBar>
            <div>
              Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalCount} total)
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <PageBtn disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                Previous
              </PageBtn>
              <PageBtn
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </PageBtn>
            </div>
          </PaginationBar>
        </TableCard>

        {selectedPatient && (
          <ModalOverlay onClick={closeIssueModal}>
            <ModalBox onClick={(e) => e.stopPropagation()}>
              <ModalHeader>
                <h3>🚪 Issue Patient Gate Pass</h3>
                <button onClick={closeIssueModal} aria-label="Close modal">
                  ×
                </button>
              </ModalHeader>
              <ModalBody>
                <div
                  style={{
                    background: "#fef3c7",
                    border: "1px solid #f59e0b",
                    color: "#92400e",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    fontSize: "0.86rem",
                    fontWeight: 600,
                  }}
                >
                  Are you sure to issue gate pass for this patient?
                </div>
                <SummaryGrid>
                  <div>
                    <strong>Patient Name</strong>
                    {selectedPatient.patient_name || "—"}
                  </div>
                  <div>
                    <strong>UHID / IP Number</strong>
                    {selectedPatient.uhid} / {selectedPatient.ip_number}
                  </div>
                  <div>
                    <strong>Room / Bed</strong>
                    {selectedPatient.room_no || "—"} {selectedPatient.bed_no ? `Bed ${selectedPatient.bed_no}` : ""}
                  </div>
                  <div>
                    <strong>Bill No. / Status</strong>
                    {selectedPatient.bill_no ? `${selectedPatient.bill_no} (${selectedPatient.bill_status || ""})` : "Not Billed"}
                  </div>
                </SummaryGrid>

                <FormField>
                  <label>Attender / Receiver Name</label>
                  <input
                    type="text"
                    placeholder="Enter attender or receiver name (optional)"
                    value={attenderName}
                    onChange={(e) => setAttenderName(e.target.value)}
                  />
                </FormField>

                <FormField>
                  <label>Reason / Remarks</label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Discharged (optional remarks)"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </FormField>
              </ModalBody>
              <ModalFooter>
                <CancelBtn onClick={closeIssueModal} disabled={submitting}>
                  Cancel
                </CancelBtn>
                <ActionBtn onClick={handleConfirmIssue} disabled={submitting}>
                  {submitting ? "Issuing..." : "✓ Yes, Issue Gate Pass"}
                </ActionBtn>
              </ModalFooter>
            </ModalBox>
          </ModalOverlay>
        )}
        {printModalData && (() => {
          const { row, gatePass } = printModalData;
          const { dateStr, outTimeStr, roomStr, issuedByDisplay, reasonText, patientMaterials } =
            getReceiptMeta(row, gatePass);
          return (
            <ModalOverlay onClick={() => setPrintModalData(null)}>
              <ModalBox onClick={(e) => e.stopPropagation()} style={{ maxWidth: "480px" }}>
                <ModalHeader>
                  <h3>🚪 Gate Pass Receipt</h3>
                  <button onClick={() => setPrintModalData(null)} aria-label="Close modal">
                    ×
                  </button>
                </ModalHeader>
                <ModalBody style={{ background: "#f8fafc", alignItems: "center" }}>
                  <div
                    style={{
                      width: "100%",
                      maxWidth: "410px",
                      background: "#fff",
                      border: "4px double #1e3a5f",
                      padding: "14px 16px 12px",
                      fontFamily: "Arial, Helvetica, sans-serif",
                      color: "#1e293b",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <img src={smrftLogo} alt="Logo" style={{ width: 34, height: 34, objectFit: "contain" }} />
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: "#1e3a5f", lineHeight: 1.15 }}>
                            Shanmuga Hospital Ltd.,
                          </div>
                          <div style={{ fontSize: 9.5, fontStyle: "italic", color: "#334155", marginTop: 2 }}>
                            A legacy of caring
                          </div>
                        </div>
                      </div>
                      <div style={{ background: "#1e3a5f", color: "#fff", fontSize: 11, fontWeight: 800, letterSpacing: "0.6px", padding: "3px 8px", borderRadius: 3, marginTop: 4 }}>
                        GATE PASS
                      </div>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10, fontSize: 11.5 }}>
                      <div style={{ fontWeight: 700, color: "#1e3a5f" }}>
                        S. No. <span style={{ fontSize: 13, fontWeight: 800, color: "#0f172a", marginLeft: 4 }}>{gatePass.gate_pass_no}</span>
                      </div>
                      <div style={{ minWidth: 150 }}>
                        <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
                          <span style={{ fontWeight: 700, color: "#1e3a5f", whiteSpace: "nowrap" }}>Room No :</span>
                          <span style={{ flex: 1, borderBottom: "1px solid #334155", fontWeight: 600, textAlign: "center" }}>{roomStr}</span>
                        </div>
                        <div style={{ display: "flex", gap: 4 }}>
                          <span style={{ fontWeight: 700, color: "#1e3a5f", whiteSpace: "nowrap" }}>Date :</span>
                          <span style={{ flex: 1, borderBottom: "1px solid #334155", fontWeight: 600, textAlign: "center" }}>{dateStr}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 10, fontSize: 11.5 }}>
                      <span style={{ fontWeight: 700, color: "#1e3a5f", whiteSpace: "nowrap" }}>Name :</span>
                      <span style={{ flex: 1, borderBottom: "1px solid #334155", padding: "0 4px 2px", fontWeight: 600 }}>{row.patient_name || "—"}</span>
                    </div>
                    <div style={{ fontSize: 10, color: "#475569", fontWeight: 600, margin: "-6px 0 9px 48px" }}>
                      UHID: {row.uhid || "—"} &nbsp;|&nbsp; IP No: {row.ip_number || "—"}
                    </div>

                    <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 10, fontSize: 11.5 }}>
                      <span style={{ fontWeight: 700, color: "#1e3a5f", whiteSpace: "nowrap" }}>Patient / Materials :</span>
                      <span style={{ flex: 1, borderBottom: "1px solid #334155", padding: "0 4px 2px", fontWeight: 600 }}>{patientMaterials}</span>
                    </div>

                    <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 10, fontSize: 11.5 }}>
                      <span style={{ fontWeight: 700, color: "#1e3a5f", whiteSpace: "nowrap" }}>Out Time :</span>
                      <span style={{ flex: 1, borderBottom: "1px solid #334155", padding: "0 4px 2px", fontWeight: 600 }}>{outTimeStr}</span>
                    </div>

                    <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 10, fontSize: 11.5 }}>
                      <span style={{ fontWeight: 700, color: "#1e3a5f", whiteSpace: "nowrap" }}>Reason :</span>
                      <span style={{ flex: 1, borderBottom: "1px solid #334155", padding: "0 4px 2px", fontWeight: 600 }}>{reasonText}</span>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 22, fontSize: 11.5 }}>
                      <div style={{ fontWeight: 700, color: "#1e3a5f" }}>
                        Name : <span style={{ color: "#0f172a" }}>{issuedByDisplay}</span>
                      </div>
                      <div style={{ fontWeight: 700, color: "#1e3a5f", borderTop: "1px solid #334155", paddingTop: 3, minWidth: 130, textAlign: "center" }}>
                        Authorised Signature
                      </div>
                    </div>
                  </div>
                </ModalBody>
                <ModalFooter>
                  <CancelBtn onClick={() => setPrintModalData(null)}>Close</CancelBtn>
                  <ActionBtn $secondary onClick={handlePrintViaIframe}>
                    🖨️ Print Gate Pass
                  </ActionBtn>
                </ModalFooter>
              </ModalBox>
            </ModalOverlay>
          );
        })()}
      </Container>
    </PageWrapper>
  );
};

export default GatePass;
