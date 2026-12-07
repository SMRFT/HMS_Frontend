import React, { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import styled from "styled-components";
import { DatePicker, ConfigProvider, Modal } from "antd";
import dayjs from "dayjs";
import apiRequest from "../../Auth/apiRequest";
import * as S from "../GlobalStyles";

const Hmsbaseurl = (process.env.REACT_APP_BACKEND_HMS_BASE_URL || "").replace(/\/$/, "");

const DashboardGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  margin-top: 16px;

  @media (min-width: 1024px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const HodCard = styled.div`
  background: white;
  border-radius: 12px;
  border: 1px solid #edf2f7;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const CardHeader = styled.div`
  background: ${props => props.$bg || "#f8fafc"};
  padding: 16px 20px;
  border-bottom: 1px solid #edf2f7;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 700;
    color: ${props => props.$color || "#0f172a"};
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .count-badge {
    background: ${props => props.$badgeBg || "#0d9488"};
    color: white;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 700;
  }
`;

const StatusBadge = styled.span`
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  display: inline-block;
  background-color: ${props => {
    const st = (props.$status || "").toLowerCase();
    if (st.includes("approved")) return "#f0fdf4";
    if (st.includes("rejected")) return "#fef2f2";
    return "#fffbeb";
  }};
  color: ${props => {
    const st = (props.$status || "").toLowerCase();
    if (st.includes("approved")) return "#16a34a";
    if (st.includes("rejected")) return "#dc2626";
    return "#d97706";
  }};
  border: 1px solid ${props => {
    const st = (props.$status || "").toLowerCase();
    if (st.includes("approved")) return "#bbf7d0";
    if (st.includes("rejected")) return "#fecaca";
    return "#fde68a";
  }};
`;

const DetailLabel = styled.span`
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #64748b;
  display: block;
  margin-bottom: 2px;
`;

const DetailValue = styled.div`
  font-size: 0.85rem;
  color: #1e293b;
  background: #f8fafc;
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid #edf2f7;
  white-space: pre-wrap;
`;

const ComplaintsHOD = () => {
  const employeeId = localStorage.getItem("employeeId") || "";
  const [fromDate, setFromDate] = useState(dayjs().subtract(15, "day").format("YYYY-MM-DD"));
  const [toDate, setToDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [pendingTickets, setPendingTickets] = useState([]);
  const [historyTickets, setHistoryTickets] = useState([]);
  const [assignedDepts, setAssignedDepts] = useState([]);
  const [loading, setLoading] = useState(false);

  const [pendingSearch, setPendingSearch] = useState("");
  const [historySearch, setHistorySearch] = useState("");

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [hodRemarks, setHodRemarks] = useState("");
  const [updating, setUpdating] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);

  const loadData = useCallback(async (fDate = fromDate, tDate = toDate) => {
    setLoading(true);
    try {
      const url = `${Hmsbaseurl}/complaints/hod-list/?employee_id=${encodeURIComponent(employeeId)}&from_date=${fDate}&to_date=${tDate}`;
      const res = await apiRequest(url, "GET");
      if (res.success && res.data) {
        setPendingTickets(res.data.pending || []);
        setHistoryTickets([...(res.data.approved || []), ...(res.data.rejected || [])]);
        setAssignedDepts(res.data.assigned_departments || []);
      } else {
        toast.error(res.error || "Failed to load HOD complaints");
      }
    } catch (err) {
      toast.error("Error loading HOD complaints");
    } finally {
      setLoading(false);
    }
  }, [employeeId, fromDate, toDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openModal = (ticket) => {
    setSelectedTicket(ticket);
    setHodRemarks(ticket.hod_remarks || "");
  };

  const handleHodDecision = async (decision) => {
    if (!selectedTicket) return;
    if (decision === "HOD Rejected" && !hodRemarks.trim()) {
      toast.warning("Please enter remarks when rejecting a ticket.");
      return;
    }
    setUpdating(true);
    try {
      const payload = {
        hod_approval_status: decision,
        hod_remarks: hodRemarks,
        ...(decision === "HOD Rejected" ? { status: "Rejected" } : {})
      };
      const res = await apiRequest(`${Hmsbaseurl}/complaints/${selectedTicket.issue_id}/`, "PATCH", payload);
      if (res.success) {
        toast.success(`Ticket ${selectedTicket.issue_id} marked as ${decision}`);
        setSelectedTicket(null);
        loadData();
      } else {
        toast.error(res.error || "Failed to update HOD decision");
      }
    } catch (err) {
      toast.error("Error updating HOD decision");
    } finally {
      setUpdating(false);
    }
  };

  const filterList = (list, q) => {
    if (!q.trim()) return list;
    const ql = q.toLowerCase();
    return list.filter(t =>
      (t.issue_id || "").toLowerCase().includes(ql) ||
      (t.title || "").toLowerCase().includes(ql) ||
      (t.department || "").toLowerCase().includes(ql) ||
      (t.reporter_name || t.reporter || "").toLowerCase().includes(ql)
    );
  };

  const filteredPending = filterList(pendingTickets, pendingSearch);
  const filteredHistory = filterList(historyTickets, historySearch);

  return (
    <ConfigProvider theme={{ token: { colorPrimary: "#0d9488" } }}>
      <S.PageWrapper>
        <S.Container style={{ maxWidth: "100%", padding: "16px 24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
            <div>
              <h2 style={{ margin: 0, color: "#0f172a", fontWeight: 800 }}>Complaints HOD Approval</h2>
              <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "0.85rem" }}>
                Review and approve department complaints before final Admin action (/complaintsadmin).
                {assignedDepts.length > 0 && (
                  <span style={{ marginLeft: "8px", color: "#0d9488", fontWeight: 600 }}>
                    Assigned Departments: {assignedDepts.includes("ALL") ? "All Departments" : assignedDepts.join(", ")}
                  </span>
                )}
              </p>
            </div>
            <S.Button onClick={() => loadData()} disabled={loading}>
              Refresh
            </S.Button>
          </div>

          {assignedDepts.length === 0 && !loading && (
            <div style={{ background: "#fffbeb", border: "1px solid #fde68a", color: "#92400e", padding: "12px 16px", borderRadius: "10px", marginBottom: "16px", fontSize: "0.85rem" }}>
              No departments are assigned to your Employee ID (<strong>{employeeId || "Unknown"}</strong>) for Complaint HOD Approval. Please configure them in <strong>Employee Master &rarr; Complaint HOD Approval</strong>.
            </div>
          )}

          <DashboardGrid>
            <HodCard>
              <CardHeader $bg="#fffbeb" $color="#b45309" $badgeBg="#d97706">
                <h3>Pending HOD Approval</h3>
                <span className="count-badge">{filteredPending.length}</span>
              </CardHeader>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid #edf2f7", background: "#f8fafc" }}>
                <S.Input
                  placeholder="Search ID, title, department, reporter..."
                  value={pendingSearch}
                  onChange={e => setPendingSearch(e.target.value)}
                  style={{ width: "100%", height: "34px" }}
                />
              </div>
              <S.TableWrapper style={{ border: "none", borderRadius: 0 }}>
                <S.Table>
                  <thead>
                    <tr>
                      <S.Th width="105">ID</S.Th>
                      <S.Th>TITLE / REPORTER</S.Th>
                      <S.Th width="120">DEPARTMENT</S.Th>
                      <S.Th width="110">REPORTED</S.Th>
                      <S.Th width="90" style={{ textAlign: "center" }}>ACTION</S.Th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><S.Td colSpan="5" style={{ textAlign: "center", padding: "24px" }}>Loading...</S.Td></tr>
                    ) : filteredPending.length === 0 ? (
                      <tr><S.Td colSpan="5" style={{ textAlign: "center", padding: "30px", color: "#94a3b8" }}>No tickets awaiting HOD approval.</S.Td></tr>
                    ) : (
                      filteredPending.map(t => (
                        <S.Tr key={t.issue_id} style={{ cursor: "pointer" }} onClick={() => openModal(t)}>
                          <S.Td style={{ fontWeight: 700, color: "#0d9488" }}>{t.issue_id}</S.Td>
                          <S.Td>
                            <div style={{ fontWeight: 600, fontSize: "0.82rem" }}>{t.title}</div>
                            <div style={{ fontSize: "0.72rem", color: "#64748b" }}>By: {t.reporter_name || t.reporter}</div>
                          </S.Td>
                          <S.Td style={{ fontSize: "0.78rem", fontWeight: 600 }}>{t.department || "-"}</S.Td>
                          <S.Td style={{ fontSize: "0.78rem" }}>{dayjs(t.reported_date).format("DD/MM/YYYY")}</S.Td>
                          <S.Td style={{ textAlign: "center" }}>
                            <S.Button onClick={(e) => { e.stopPropagation(); openModal(t); }} style={{ padding: "4px 10px", fontSize: "0.75rem" }}>
                              Review
                            </S.Button>
                          </S.Td>
                        </S.Tr>
                      ))
                    )}
                  </tbody>
                </S.Table>
              </S.TableWrapper>
            </HodCard>

            <HodCard>
              <CardHeader $bg="#f0fdf4" $color="#15803d" $badgeBg="#16a34a">
                <h3>HOD Approved / Rejected</h3>
                <span className="count-badge">{filteredHistory.length}</span>
              </CardHeader>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid #edf2f7", background: "#f8fafc", display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                <DatePicker value={dayjs(fromDate)} onChange={d => d && setFromDate(d.format("YYYY-MM-DD"))} format="DD/MM/YYYY" style={{ height: "34px" }} />
                <DatePicker value={dayjs(toDate)} onChange={d => d && setToDate(d.format("YYYY-MM-DD"))} format="DD/MM/YYYY" style={{ height: "34px" }} />
                <S.Button onClick={() => loadData(fromDate, toDate)} style={{ height: "34px", padding: "0 14px", fontSize: "0.8rem" }}>Filter</S.Button>
                <S.Input
                  placeholder="Search history..."
                  value={historySearch}
                  onChange={e => setHistorySearch(e.target.value)}
                  style={{ flex: 1, minWidth: "160px", height: "34px" }}
                />
              </div>
              <S.TableWrapper style={{ border: "none", borderRadius: 0 }}>
                <S.Table>
                  <thead>
                    <tr>
                      <S.Th width="105">ID</S.Th>
                      <S.Th>TITLE / DEPARTMENT</S.Th>
                      <S.Th width="125">HOD STATUS</S.Th>
                      <S.Th width="110">ADMIN STATUS</S.Th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><S.Td colSpan="4" style={{ textAlign: "center", padding: "24px" }}>Loading...</S.Td></tr>
                    ) : filteredHistory.length === 0 ? (
                      <tr><S.Td colSpan="4" style={{ textAlign: "center", padding: "30px", color: "#94a3b8" }}>No HOD-reviewed tickets in range.</S.Td></tr>
                    ) : (
                      filteredHistory.map(t => (
                        <S.Tr key={t.issue_id} style={{ cursor: "pointer" }} onClick={() => openModal(t)}>
                          <S.Td style={{ fontWeight: 700, color: "#0d9488" }}>{t.issue_id}</S.Td>
                          <S.Td>
                            <div style={{ fontWeight: 600, fontSize: "0.82rem" }}>{t.title}</div>
                            <div style={{ fontSize: "0.72rem", color: "#64748b" }}>{t.department || "-"} &bull; {t.reporter_name || t.reporter}</div>
                          </S.Td>
                          <S.Td><StatusBadge $status={t.hod_approval_status}>{t.hod_approval_status || "Pending HOD"}</StatusBadge></S.Td>
                          <S.Td style={{ fontSize: "0.78rem", fontWeight: 600 }}>{t.status}</S.Td>
                        </S.Tr>
                      ))
                    )}
                  </tbody>
                </S.Table>
              </S.TableWrapper>
            </HodCard>
          </DashboardGrid>

          <Modal
            open={!!selectedTicket}
            onCancel={() => setSelectedTicket(null)}
            title={`HOD Review - ${selectedTicket?.issue_id || ""}`}
            width={720}
            centered
            footer={
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", gap: "8px" }}>
                  <S.Button
                    onClick={() => handleHodDecision("HOD Approved")}
                    disabled={updating}
                    style={{ background: "#16a34a", color: "#fff" }}
                  >
                    Approve (Send to Admin)
                  </S.Button>
                  <S.Button
                    onClick={() => handleHodDecision("HOD Rejected")}
                    disabled={updating}
                    style={{ background: "#dc2626", color: "#fff" }}
                  >
                    Reject
                  </S.Button>
                </div>
                <S.Button secondary onClick={() => setSelectedTicket(null)}>Close</S.Button>
              </div>
            }
          >
            {selectedTicket && (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "10px" }}>
                <div>
                  <DetailLabel>Title</DetailLabel>
                  <DetailValue style={{ fontWeight: 700 }}>{selectedTicket.title}</DetailValue>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
                  <div>
                    <DetailLabel>Reporter</DetailLabel>
                    <DetailValue>{selectedTicket.reporter_name || selectedTicket.reporter}</DetailValue>
                  </div>
                  <div>
                    <DetailLabel>Department</DetailLabel>
                    <DetailValue>{selectedTicket.department || "-"}</DetailValue>
                  </div>
                  <div>
                    <DetailLabel>HOD Status</DetailLabel>
                    <DetailValue>{selectedTicket.hod_approval_status || "Pending HOD"}</DetailValue>
                  </div>
                </div>
                <div>
                  <DetailLabel>Description</DetailLabel>
                  <DetailValue>{selectedTicket.description || "-"}</DetailValue>
                </div>
                {selectedTicket.attachments?.length > 0 && (
                  <div>
                    <DetailLabel>Attachments ({selectedTicket.attachments.length})</DetailLabel>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {selectedTicket.attachments.map((f, i) => (
                        <S.Button key={i} secondary onClick={() => setPreviewFile(f)} style={{ padding: "4px 10px", fontSize: "0.75rem" }}>
                          {f.name || `Attachment ${i + 1}`}
                        </S.Button>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <DetailLabel>HOD Remarks</DetailLabel>
                  <S.TextArea
                    value={hodRemarks}
                    onChange={e => setHodRemarks(e.target.value)}
                    placeholder="Enter HOD approval/rejection remarks..."
                    style={{ minHeight: "75px" }}
                  />
                </div>
              </div>
            )}
          </Modal>

          <Modal
            open={!!previewFile}
            title={previewFile?.name}
            footer={null}
            onCancel={() => setPreviewFile(null)}
            width={700}
            centered
          >
            {previewFile?.file_type?.startsWith("image/") ? (
              <img src={previewFile.url} alt={previewFile.name} style={{ maxWidth: "100%" }} />
            ) : (
              <iframe src={previewFile?.url} title={previewFile?.name} style={{ width: "100%", height: "450px", border: "none" }} />
            )}
          </Modal>
        </S.Container>
      </S.PageWrapper>
    </ConfigProvider>
  );
};

export default ComplaintsHOD;
