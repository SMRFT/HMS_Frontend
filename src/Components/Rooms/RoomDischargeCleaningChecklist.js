import React, { useState, useEffect, useCallback } from "react";
import styled from "styled-components";
import { toast } from "react-toastify";
import apiRequest from "../../Auth/apiRequest";
import { PageWrapper, Container, colors } from "../GlobalStyles";

const PageHeader = styled.div`
  background: linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%);
  color: white;
  padding: 16px 22px;
  border-radius: 10px 10px 0 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
`;

const PageTitle = styled.h1`
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
`;

const PageSubtitle = styled.p`
  margin: 3px 0 0;
  font-size: 0.78rem;
  opacity: 0.85;
`;

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 18px;
  background: #f8fafc;
  border: 1px solid ${colors.border};
  border-top: none;
`;

const FilterTabGroup = styled.div`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
`;

const FilterTab = styled.button`
  padding: 7px 14px;
  border-radius: 7px;
  border: 1.5px solid ${(p) => (p.$active ? colors.primary : "#cbd5e1")};
  background: ${(p) => (p.$active ? colors.primary : "white")};
  color: ${(p) => (p.$active ? "white" : "#334155")};
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
`;

const SearchInput = styled.input`
  padding: 8px 12px;
  border-radius: 7px;
  border: 1.5px solid #cbd5e1;
  font-size: 0.84rem;
  min-width: 260px;
  outline: none;
  &:focus {
    border-color: ${colors.primary};
  }
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: white;
  font-size: 0.82rem;
`;

const Th = styled.th`
  background: ${colors.primary};
  color: white;
  text-align: left;
  padding: 10px 12px;
  font-weight: 600;
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  white-space: nowrap;
`;

const Td = styled.td`
  padding: 10px 12px;
  border-bottom: 1px solid #e2e8f0;
  color: #1e293b;
  vertical-align: middle;
`;

const Badge = styled.span`
  display: inline-block;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  background: ${(p) => p.$bg || "#e2e8f0"};
  color: ${(p) => p.$fg || "#334155"};
  white-space: nowrap;
`;

const ActionBtn = styled.button`
  padding: 6px 12px;
  border-radius: 6px;
  border: none;
  background: ${(p) => p.$bg || colors.primary};
  color: white;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  &:hover {
    opacity: 0.9;
  }
`;

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
`;

const ModalBox = styled.div`
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 920px;
  max-height: 92vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
  overflow: hidden;
`;

const ModalHeader = styled.div`
  background: linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%);
  color: white;
  padding: 14px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const ModalBody = styled.div`
  padding: 18px 22px;
  overflow-y: auto;
  flex: 1;
`;

const ModalFooter = styled.div`
  padding: 12px 22px;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
`;

const SectionTitle = styled.div`
  font-size: 0.85rem;
  font-weight: 700;
  color: ${colors.primaryDark};
  margin: 16px 0 8px;
  padding-bottom: 4px;
  border-bottom: 2px solid #ccfbf1;
  text-transform: uppercase;
  letter-spacing: 0.03em;
`;

const FieldInput = styled.input`
  width: 100%;
  padding: 7px 10px;
  border-radius: 6px;
  border: 1.5px solid #cbd5e1;
  font-size: 0.84rem;
  box-sizing: border-box;
  outline: none;
  &:focus {
    border-color: ${colors.primary};
  }
`;

const INSPECTION_ITEMS = [
  { key: "room_cleaning", sno: 1, label: "Room cleaning completed", options: ["Done", "Not Done"] },
  { key: "restroom_cleaning", sno: 2, label: "Restroom cleaning completed", options: ["Done", "Not Done"] },
  { key: "furniture_cleaning", sno: 3, label: "Furniture cleaning completed", options: ["Done", "Not Done"] },
  { key: "tv_working", sno: 4, label: "TV working condition", options: ["Working", "Not Working"] },
  { key: "lights_fan_working", sno: 5, label: "Lights and Fan working condition", options: ["Working", "Not Working"] },
  { key: "patient_cot_condition", sno: 6, label: "Patient cot condition", options: ["Not Damaged", "Damaged"] },
  { key: "attender_cot_condition", sno: 7, label: "Attender cot condition", options: ["Not Damaged", "Damaged"] },
  { key: "tv_remote_available", sno: 8, label: "TV Remote availability", options: ["Available", "Not Available"] },
  { key: "stb_remote_available", sno: 9, label: "Set-Top Box Remote availability", options: ["Available", "Not Available"] },
  { key: "ac_remote_available", sno: 10, label: "AC Remote availability", options: ["Available", "Not Available"] },
  { key: "equipment_missing_damaged", sno: 11, label: "Any equipment missing / damaged", options: ["No", "Yes"] },
];

const buildInitialForm = (row) => {
  const existing = row?.checklist;
  const todayStr = new Date().toISOString().split("T")[0];
  const defaultInsp = {};
  INSPECTION_ITEMS.forEach((it) => {
    defaultInsp[it.key] = existing?.inspection_details?.[it.key] || "";
  });

  const formatTimeFromIso = (isoStr) => {
    if (!isoStr) return "";
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return "";
      return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
    } catch {
      return "";
    }
  };

  return {
    checklist_id: existing?.checklist_id || null,
    uhid: row?.uhid || "",
    ip_number: row?.ip_number || "",
    patient_name: row?.patient_name || "",
    room_no: existing?.room_no || row?.room_no || "",
    bed_no: existing?.bed_no || row?.bed_no || "",
    floor: existing?.floor || row?.floor || "",
    block: existing?.block || row?.block || "",
    room_category: existing?.room_category || row?.room_category || "",
    inspection_details: defaultInsp,
    missing_damaged_details: existing?.missing_damaged_details || "",
    time_details: {
      patient_discharge_time: existing?.time_details?.patient_discharge_time || formatTimeFromIso(row?.discharge_date),
      cleaning_started_time: existing?.time_details?.cleaning_started_time || "",
      cleaning_completed_time: existing?.time_details?.cleaning_completed_time || "",
    },
    verification: {
      cleaning_done_by: existing?.verification?.cleaning_done_by || "",
      cleaning_verified_by: existing?.verification?.cleaning_verified_by || "",
      supervisor_signature: existing?.verification?.supervisor_signature || "",
      date: existing?.verification?.date || todayStr,
    },
    final_room_status: existing?.final_room_status || "Ready for Next Patient",
    remarks: existing?.remarks || "",
  };
};

const RoomDischargeCleaningChecklist = () => {
  const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("admitted");
  const [searchQ, setSearchQ] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [modalRow, setModalRow] = useState(null);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status_filter: statusFilter,
        page: String(page),
        page_size: String(pageSize),
      });
      if (searchQ.trim()) params.append("search", searchQ.trim());
      const res = await apiRequest(`${HmsBaseUrl}room-cleaning-checklist/?${params.toString()}`, "GET");
      const payload = res?.data && res.data.success !== undefined ? res.data : res;
      if (payload?.success) {
        setRows(Array.isArray(payload.data) ? payload.data : []);
        setTotalCount(payload.count || 0);
        setTotalPages(payload.total_pages || 1);
      } else {
        toast.error(payload?.error || "Failed to load patient list");
      }
    } catch {
      toast.error("Failed to fetch room cleaning checklist data");
    } finally {
      setLoading(false);
    }
  }, [HmsBaseUrl, statusFilter, searchQ, page, pageSize]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const openChecklistModal = (row) => {
    setModalRow(row);
    setForm(buildInitialForm(row));
  };

  const closeModal = () => {
    setModalRow(null);
    setForm(null);
  };

  const handleSaveChecklist = async () => {
    if (!form) return;
    setSaving(true);
    try {
      const isEdit = Boolean(form.checklist_id);
      const url = isEdit
        ? `${HmsBaseUrl}room-cleaning-checklist/${encodeURIComponent(form.checklist_id)}/`
        : `${HmsBaseUrl}room-cleaning-checklist/`;
      const method = isEdit ? "PUT" : "POST";
      const res = await apiRequest(url, method, form);
      const payload = res?.data && res.data.success !== undefined ? res.data : res;
      if (res?.success && payload?.success) {
        toast.success(isEdit ? "Room cleaning checklist updated" : "Room cleaning checklist saved");
        closeModal();
        fetchList();
      } else {
        toast.error(payload?.error || res?.error || "Failed to save checklist");
      }
    } catch {
      toast.error("Failed to save checklist");
    } finally {
      setSaving(false);
    }
  };

  const handlePrintChecklist = (data) => {
    if (!data) return;
    const inspRows = INSPECTION_ITEMS.map((it) => {
      const val = data.inspection_details?.[it.key] || "";
      const opts = it.options
        .map((opt) => `${val === opt ? "☑" : "☐"} ${opt}`)
        .join(" &nbsp;&nbsp; ");
      return `<tr>
        <td style="text-align:center;">${it.sno}</td>
        <td>${it.label}</td>
        <td>${opts}</td>
      </tr>`;
    }).join("");

    const readyCheck = data.final_room_status === "Ready for Next Patient" ? "☑" : "☐";
    const notReadyCheck = data.final_room_status === "Not Ready" ? "☑" : "☐";

    const html = `<!DOCTYPE html>
<html>
<head>
  <title>Patient Room Discharge Cleaning Checklist</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 24px; color: #111827; font-size: 13px; }
    h2 { text-align: center; margin: 0 0 14px; text-decoration: underline; font-size: 16px; }
    .meta { display: flex; justify-content: space-between; margin-bottom: 8px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th, td { border: 1px solid #334155; padding: 6px 8px; text-align: left; }
    th { background: #f1f5f9; }
    .sec { margin-top: 14px; font-weight: 700; }
    .box { border: 1px solid #334155; padding: 8px; min-height: 28px; margin-top: 4px; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 8px; }
    @media print { body { padding: 8px; } }
  </style>
</head>
<body>
  <h2>PATIENT ROOM DISCHARGE CLEANING CHECKLIST</h2>
  <div class="meta">
    <span>Room No.: ${data.room_no || "___________"}${data.bed_no ? ` (Bed ${data.bed_no})` : ""}</span>
    <span>Floor: ${data.floor || "___________"}</span>
  </div>
  <div class="meta">
    <span>Patient Name / IP No.: ${data.patient_name || "—"} / ${data.ip_number || "—"}</span>
    <span>UHID: ${data.uhid || "—"}</span>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:55px;text-align:center;">S.No.</th>
        <th>Inspection Details</th>
        <th style="width:240px;">Status</th>
      </tr>
    </thead>
    <tbody>${inspRows}</tbody>
  </table>

  <div class="sec">If any equipment is missing or damaged, mention details:</div>
  <div class="box">${data.missing_damaged_details || "&nbsp;"}</div>

  <div class="sec">Time Details:</div>
  <table>
    <thead>
      <tr><th>Description</th><th>Time</th></tr>
    </thead>
    <tbody>
      <tr><td>Patient Discharge Time</td><td>${data.time_details?.patient_discharge_time || "—"}</td></tr>
      <tr><td>Cleaning Started Time</td><td>${data.time_details?.cleaning_started_time || "—"}</td></tr>
      <tr><td>Cleaning Completed Time</td><td>${data.time_details?.cleaning_completed_time || "—"}</td></tr>
    </tbody>
  </table>

  <div class="sec">Verification &amp; Approval</div>
  <div class="grid2">
    <div>Cleaning Done By (Housekeeping Staff): <strong>${data.verification?.cleaning_done_by || "__________________"}</strong></div>
    <div>Cleaning Verified By (Supervisor Name): <strong>${data.verification?.cleaning_verified_by || "__________________"}</strong></div>
    <div>Supervisor Signature: <strong>${data.verification?.supervisor_signature || "__________________"}</strong></div>
    <div>Date: <strong>${data.verification?.date || "_______________"}</strong></div>
  </div>

  <div class="sec">
    Final Room Status: &nbsp;&nbsp; ${readyCheck} Ready for Next Patient &nbsp;&nbsp;&nbsp; ${notReadyCheck} Not Ready
  </div>

  <div class="sec">Remarks (Any maintenance complaints):</div>
  <div class="box">${data.remarks || "&nbsp;"}</div>
</body>
</html>`;

    const w = window.open("", "_blank", "width=850,height=900");
    if (w) {
      w.document.write(html);
      w.document.close();
      w.focus();
      setTimeout(() => w.print(), 250);
    }
  };

  return (
    <PageWrapper>
      <Container style={{ maxWidth: "100%" }}>
        <PageHeader>
          <div>
            <PageTitle>🧹 Patient Room Discharge Cleaning Checklist</PageTitle>
            <PageSubtitle>
              Room inspection, equipment availability &amp; housekeeping verification for admitted / discharged patients
            </PageSubtitle>
          </div>
          <ActionBtn type="button" $bg="rgba(255,255,255,0.18)" onClick={fetchList}>
            🔄 Refresh
          </ActionBtn>
        </PageHeader>

        <Toolbar>
          <FilterTabGroup>
            {[
              { key: "admitted", label: "Admitted Patients" },
              { key: "discharged", label: "Discharged Patients" },
              { key: "all", label: "All Patients" },
            ].map((t) => (
              <FilterTab
                key={t.key}
                type="button"
                $active={statusFilter === t.key}
                onClick={() => {
                  setStatusFilter(t.key);
                  setPage(1);
                }}
              >
                {t.label}
              </FilterTab>
            ))}
          </FilterTabGroup>

          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <SearchInput
              value={searchQ}
              onChange={(e) => {
                setSearchQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search Patient, IP No, UHID, Room, Floor..."
            />
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              style={{ padding: "8px 10px", borderRadius: 7, border: "1.5px solid #cbd5e1", fontSize: "0.82rem" }}
            >
              {[10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>
                  Show {n}
                </option>
              ))}
            </select>
          </div>
        </Toolbar>

        <div style={{ overflowX: "auto", border: `1px solid ${colors.border}`, borderTop: "none", borderRadius: "0 0 10px 10px", background: "white" }}>
          <StyledTable>
            <thead>
              <tr>
                <Th>#</Th>
                <Th>UHID</Th>
                <Th>IP No.</Th>
                <Th>Patient Name</Th>
                <Th>Room No. / Bed</Th>
                <Th>Floor / Category</Th>
                <Th>Admission Status</Th>
                <Th>Checklist Status</Th>
                <Th style={{ textAlign: "center" }}>Action</Th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <Td colSpan={9} style={{ textAlign: "center", padding: 32, color: "#64748b" }}>
                    Loading patients...
                  </Td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <Td colSpan={9} style={{ textAlign: "center", padding: 32, color: "#64748b" }}>
                    No patients found.
                  </Td>
                </tr>
              ) : (
                rows.map((r, idx) => {
                  const cl = r.checklist;
                  const isReady = cl?.final_room_status === "Ready for Next Patient";
                  return (
                    <tr key={`${r.ip_number}-${idx}`}>
                      <Td>{(page - 1) * pageSize + idx + 1}</Td>
                      <Td style={{ fontWeight: 600 }}>{r.uhid || "—"}</Td>
                      <Td style={{ fontWeight: 700, color: colors.primaryDark }}>{r.ip_number || "—"}</Td>
                      <Td style={{ fontWeight: 600 }}>{r.patient_name || "—"}</Td>
                      <Td>
                        <strong>{r.room_no || "—"}</strong>
                        {r.bed_no ? ` · Bed ${r.bed_no}` : ""}
                      </Td>
                      <Td>
                        {r.floor ? `Floor ${r.floor}` : "—"}
                        {r.room_category ? ` · ${r.room_category}` : ""}
                      </Td>
                      <Td>
                        {r.is_discharged ? (
                          <Badge $bg="#fef3c7" $fg="#92400e">Discharged</Badge>
                        ) : (
                          <Badge $bg="#d1fae5" $fg="#065f46">Admitted</Badge>
                        )}
                      </Td>
                      <Td>
                        {cl ? (
                          <Badge $bg={isReady ? "#dcfce7" : "#fee2e2"} $fg={isReady ? "#166534" : "#991b1b"}>
                            {cl.final_room_status || "Saved"}
                          </Badge>
                        ) : (
                          <Badge $bg="#f1f5f9" $fg="#64748b">Pending</Badge>
                        )}
                      </Td>
                      <Td style={{ textAlign: "center", whiteSpace: "nowrap" }}>
                        <div style={{ display: "inline-flex", gap: 6 }}>
                          <ActionBtn type="button" onClick={() => openChecklistModal(r)}>
                            {cl ? "✏️ Edit Checklist" : "📋 Fill Checklist"}
                          </ActionBtn>
                          {cl && (
                            <ActionBtn type="button" $bg="#475569" onClick={() => handlePrintChecklist(cl)}>
                              🖨️ Print
                            </ActionBtn>
                          )}
                        </div>
                      </Td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </StyledTable>

          {/* Pagination */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 16px", background: "#f8fafc", borderTop: "1px solid #e2e8f0", fontSize: "0.8rem", color: "#475569" }}>
            <span>Total Records: {totalCount}</span>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                style={{ padding: "5px 10px", borderRadius: 6, border: "1px solid #cbd5e1", background: "white", cursor: page <= 1 ? "not-allowed" : "pointer" }}
              >
                Prev
              </button>
              <span>Page {page} of {totalPages}</span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                style={{ padding: "5px 10px", borderRadius: 6, border: "1px solid #cbd5e1", background: "white", cursor: page >= totalPages ? "not-allowed" : "pointer" }}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* ── Checklist Modal ── */}
        {modalRow && form && (
          <ModalOverlay onClick={closeModal}>
            <ModalBox onClick={(e) => e.stopPropagation()}>
              <ModalHeader>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "1rem" }}>PATIENT ROOM DISCHARGE CLEANING CHECKLIST</div>
                  <div style={{ fontSize: "0.78rem", opacity: 0.9 }}>
                    {form.patient_name || "—"} · IP: {form.ip_number || "—"} · UHID: {form.uhid || "—"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  style={{ background: "transparent", border: "none", color: "white", fontSize: "1.3rem", cursor: "pointer" }}
                >
                  ✕
                </button>
              </ModalHeader>

              <ModalBody>
                {/* Header Details */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.5fr", gap: 12, background: "#f8fafc", padding: 12, borderRadius: 8, border: "1px solid #e2e8f0" }}>
                  <div>
                    <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>Room No.</label>
                    <FieldInput
                      value={form.room_no}
                      onChange={(e) => setForm((f) => ({ ...f, room_no: e.target.value }))}
                      placeholder="Room No."
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>Floor</label>
                    <FieldInput
                      value={form.floor}
                      onChange={(e) => setForm((f) => ({ ...f, floor: e.target.value }))}
                      placeholder="Floor"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>Patient Name / IP No.</label>
                    <FieldInput readOnly value={`${form.patient_name || "—"} / ${form.ip_number || "—"}`} style={{ background: "#eef2f7" }} />
                  </div>
                </div>

                {/* Inspection Table */}
                <SectionTitle>Inspection Details</SectionTitle>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
                  <thead>
                    <tr style={{ background: "#f1f5f9" }}>
                      <th style={{ border: "1px solid #cbd5e1", padding: "7px 8px", width: 50, textAlign: "center" }}>S.No.</th>
                      <th style={{ border: "1px solid #cbd5e1", padding: "7px 10px", textAlign: "left" }}>Inspection Details</th>
                      <th style={{ border: "1px solid #cbd5e1", padding: "7px 10px", textAlign: "left", width: 250 }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {INSPECTION_ITEMS.map((it) => {
                      const val = form.inspection_details[it.key] || "";
                      return (
                        <tr key={it.key}>
                          <td style={{ border: "1px solid #e2e8f0", padding: "7px 8px", textAlign: "center", fontWeight: 600 }}>{it.sno}</td>
                          <td style={{ border: "1px solid #e2e8f0", padding: "7px 10px", fontWeight: 500 }}>{it.label}</td>
                          <td style={{ border: "1px solid #e2e8f0", padding: "7px 10px" }}>
                            <div style={{ display: "flex", gap: 16 }}>
                              {it.options.map((opt) => (
                                <label key={opt} style={{ display: "inline-flex", alignItems: "center", gap: 5, cursor: "pointer", fontWeight: val === opt ? 700 : 400 }}>
                                  <input
                                    type="radio"
                                    name={`insp_${it.key}`}
                                    checked={val === opt}
                                    onChange={() =>
                                      setForm((f) => ({
                                        ...f,
                                        inspection_details: { ...f.inspection_details, [it.key]: opt },
                                      }))
                                    }
                                  />
                                  {opt}
                                </label>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Missing / Damaged Details */}
                <div style={{ marginTop: 12 }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 4 }}>
                    If any equipment is missing or damaged, mention details:
                  </label>
                  <textarea
                    rows={2}
                    value={form.missing_damaged_details}
                    onChange={(e) => setForm((f) => ({ ...f, missing_damaged_details: e.target.value }))}
                    placeholder="Mention missing or damaged equipment details..."
                    style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1.5px solid #cbd5e1", fontSize: "0.84rem", boxSizing: "border-box", fontFamily: "inherit" }}
                  />
                </div>

                {/* Time Details */}
                <SectionTitle>Time Details</SectionTitle>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ fontSize: "0.74rem", fontWeight: 600, color: "#475569", display: "block", marginBottom: 4 }}>Patient Discharge Time</label>
                    <FieldInput
                      value={form.time_details.patient_discharge_time}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          time_details: { ...f.time_details, patient_discharge_time: e.target.value },
                        }))
                      }
                      placeholder="e.g. 11:30 AM"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.74rem", fontWeight: 600, color: "#475569", display: "block", marginBottom: 4 }}>Cleaning Started Time</label>
                    <FieldInput
                      value={form.time_details.cleaning_started_time}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          time_details: { ...f.time_details, cleaning_started_time: e.target.value },
                        }))
                      }
                      placeholder="e.g. 11:45 AM"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.74rem", fontWeight: 600, color: "#475569", display: "block", marginBottom: 4 }}>Cleaning Completed Time</label>
                    <FieldInput
                      value={form.time_details.cleaning_completed_time}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          time_details: { ...f.time_details, cleaning_completed_time: e.target.value },
                        }))
                      }
                      placeholder="e.g. 12:15 PM"
                    />
                  </div>
                </div>

                {/* Verification & Approval */}
                <SectionTitle>Verification &amp; Approval</SectionTitle>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ fontSize: "0.74rem", fontWeight: 600, color: "#475569", display: "block", marginBottom: 4 }}>Cleaning Done By (Housekeeping Staff)</label>
                    <FieldInput
                      value={form.verification.cleaning_done_by}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          verification: { ...f.verification, cleaning_done_by: e.target.value },
                        }))
                      }
                      placeholder="Housekeeping staff name"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.74rem", fontWeight: 600, color: "#475569", display: "block", marginBottom: 4 }}>Cleaning Verified By (Supervisor Name)</label>
                    <FieldInput
                      value={form.verification.cleaning_verified_by}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          verification: { ...f.verification, cleaning_verified_by: e.target.value },
                        }))
                      }
                      placeholder="Supervisor name"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.74rem", fontWeight: 600, color: "#475569", display: "block", marginBottom: 4 }}>Supervisor Signature</label>
                    <FieldInput
                      value={form.verification.supervisor_signature}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          verification: { ...f.verification, supervisor_signature: e.target.value },
                        }))
                      }
                      placeholder="Supervisor signature / initials"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.74rem", fontWeight: 600, color: "#475569", display: "block", marginBottom: 4 }}>Date</label>
                    <FieldInput
                      type="date"
                      value={form.verification.date}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          verification: { ...f.verification, date: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>

                {/* Final Room Status & Remarks */}
                <SectionTitle>Final Room Status &amp; Remarks</SectionTitle>
                <div style={{ display: "flex", gap: 20, marginBottom: 12 }}>
                  {["Ready for Next Patient", "Not Ready"].map((st) => (
                    <label key={st} style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer", fontWeight: form.final_room_status === st ? 700 : 500, fontSize: "0.86rem" }}>
                      <input
                        type="radio"
                        name="final_room_status"
                        checked={form.final_room_status === st}
                        onChange={() => setForm((f) => ({ ...f, final_room_status: st }))}
                      />
                      {st}
                    </label>
                  ))}
                </div>
                <div>
                  <label style={{ fontSize: "0.76rem", fontWeight: 700, color: "#334155", display: "block", marginBottom: 4 }}>
                    Remarks: Any maintenance complaints (example for light and fan not working)
                  </label>
                  <textarea
                    rows={2}
                    value={form.remarks}
                    onChange={(e) => setForm((f) => ({ ...f, remarks: e.target.value }))}
                    placeholder="Enter maintenance complaints or remarks..."
                    style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1.5px solid #cbd5e1", fontSize: "0.84rem", boxSizing: "border-box", fontFamily: "inherit" }}
                  />
                </div>
              </ModalBody>

              <ModalFooter>
                <button
                  type="button"
                  onClick={() => handlePrintChecklist(form)}
                  style={{ padding: "8px 16px", borderRadius: 7, border: "1.5px solid #cbd5e1", background: "white", color: "#334155", fontWeight: 600, cursor: "pointer", fontSize: "0.84rem" }}
                >
                  🖨️ Print
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  style={{ padding: "8px 18px", borderRadius: 7, border: "1.5px solid #cbd5e1", background: "white", color: "#334155", fontWeight: 600, cursor: "pointer", fontSize: "0.84rem" }}
                >
                  Cancel
                </button>
                <ActionBtn type="button" onClick={handleSaveChecklist} disabled={saving} style={{ padding: "8px 22px", fontSize: "0.85rem" }}>
                  {saving ? "Saving..." : form.checklist_id ? "💾 Update Checklist" : "💾 Save Checklist"}
                </ActionBtn>
              </ModalFooter>
            </ModalBox>
          </ModalOverlay>
        )}
      </Container>
    </PageWrapper>
  );
};

export default RoomDischargeCleaningChecklist;
