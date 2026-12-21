import React, { useState, useEffect, useCallback } from "react";
import ReactDOM from "react-dom";
import styled, { keyframes } from "styled-components";
import { toast } from "react-toastify";
import apiRequest from "../../Auth/apiRequest";

const Hmsbaseurl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

const getToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const inr = (v) =>
  `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const PageWrapper = styled.div`
  min-height: 100vh;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
  background: linear-gradient(135deg, #f0fdfa 0%, #f8fafc 55%, #ecfdf5 100%);
  padding: clamp(0.75rem, 1.5vw, 1.5rem);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
`;

const HeaderCard = styled.div`
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 55%, #065f46 100%);
  border-radius: 16px;
  padding: clamp(0.9rem, 1.6vw, 1.35rem) clamp(1rem, 2vw, 1.75rem);
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
  box-shadow: 0 10px 26px rgba(13, 148, 136, 0.22);
`;

const FilterCard = styled.div`
  background: #fff;
  border-radius: 14px;
  padding: 0.9rem 1rem;
  margin-bottom: 1rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.75rem;
  box-sizing: border-box;
  width: 100%;
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  label {
    font-size: 0.7rem;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  input, select {
    padding: 8px 10px;
    border-radius: 8px;
    border: 1.5px solid #cbd5e1;
    font-size: 0.85rem;
    color: #0f172a;
    background: #fff;
    outline: none;
    width: 100%;
    box-sizing: border-box;
    &:focus {
      border-color: #0d9488;
      box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.12);
    }
  }
`;

const PrimaryBtn = styled.button`
  padding: 9px 18px;
  border-radius: 9px;
  border: none;
  background: linear-gradient(135deg, #0d9488, #0f766e);
  color: #fff;
  font-weight: 700;
  font-size: 0.875rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  &:hover:not(:disabled) {
    opacity: 0.92;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const StatsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(155px, 1fr));
  gap: 0.85rem;
  margin-bottom: 1rem;
  width: 100%;
`;

const StatCard = styled.div`
  background: #fff;
  border-radius: 14px;
  padding: 0.85rem 1rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
  min-width: 0;
  .val {
    font-size: clamp(1.05rem, 1.5vw, 1.4rem);
    font-weight: 800;
    color: ${(p) => p.$color || "#0f766e"};
    word-break: break-word;
  }
  .lbl {
    font-size: 0.7rem;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    margin-top: 4px;
  }
`;

const TableCard = styled.div`
  background: #fff;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  animation: ${fadeIn} 0.3s ease;
`;

const Th = styled.th`
  background: #f8fafc;
  color: #334155;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 10px 10px;
  border-bottom: 1.5px solid #e2e8f0;
  text-align: ${(p) => (p.$right ? "right" : "left")};
  white-space: nowrap;
  @media (max-width: 1366px) {
    padding: 9px 7px;
    font-size: 0.68rem;
  }
`;

const Td = styled.td`
  padding: 10px 10px;
  border-bottom: 1px solid #f1f5f9;
  font-size: 0.82rem;
  color: #1e293b;
  vertical-align: top;
  text-align: ${(p) => (p.$right ? "right" : "left")};
  @media (max-width: 1366px) {
    padding: 8px 7px;
    font-size: 0.78rem;
  }
`;

const Pill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: ${(p) => (p.$wrap ? "8px" : "9999px")};
  font-size: 0.7rem;
  font-weight: 700;
  line-height: 1.25;
  background: ${(p) => p.$bg || "#f1f5f9"};
  color: ${(p) => p.$fg || "#334155"};
  border: 1px solid ${(p) => p.$border || "#e2e8f0"};
  margin: 2px 4px 2px 0;
  max-width: 100%;
  white-space: ${(p) => (p.$wrap ? "normal" : "nowrap")};
  word-break: ${(p) => (p.$wrap ? "break-word" : "normal")};
`;

export default function MHCBillAnalysis() {
  const [fromDate, setFromDate] = useState(getToday);
  const [toDate, setToDate] = useState(getToday);
  const [searchText, setSearchText] = useState("");
  const [patientTypeFilter, setPatientTypeFilter] = useState("All");
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [journeyYears, setJourneyYears] = useState([]);
  const [journeySummaryLoading, setJourneySummaryLoading] = useState(false);
  const [expandedYears, setExpandedYears] = useState({});
  const [selectedJourneyMonth, setSelectedJourneyMonth] = useState(null);
  const [monthActivities, setMonthActivities] = useState([]);
  const [monthLoading, setMonthLoading] = useState(false);

  const loadMonthActivities = useCallback(async (uhid, monthObj) => {
    if (!uhid || !monthObj?.ym) return;
    setSelectedJourneyMonth(monthObj);
    setMonthLoading(true);
    try {
      const params = new URLSearchParams({ uhid, journey_month: monthObj.ym });
      const res = await apiRequest(`${Hmsbaseurl}MHCBillAnalysis/?${params}`, "GET");
      if (res.success && res.data?.success) {
        setMonthActivities(Array.isArray(res.data.activities) ? res.data.activities : []);
      } else {
        setMonthActivities([]);
        toast.error(res.error || res.data?.error || "Failed to load month journey");
      }
    } catch {
      setMonthActivities([]);
      toast.error("Error loading month journey");
    } finally {
      setMonthLoading(false);
    }
  }, []);

  const openPatientJourney = useCallback(async (patient) => {
    setSelectedPatient(patient);
    setJourneyYears([]);
    setExpandedYears({});
    setSelectedJourneyMonth(null);
    setMonthActivities([]);
    setJourneySummaryLoading(true);
    try {
      const params = new URLSearchParams({ uhid: patient.uhid, journey_summary: "1" });
      const res = await apiRequest(`${Hmsbaseurl}MHCBillAnalysis/?${params}`, "GET");
      if (res.success && res.data?.success) {
        const yrs = Array.isArray(res.data.years) ? res.data.years : [];
        setJourneyYears(yrs);
        if (yrs.length > 0) {
          const targetYm = (fromDate || "").slice(0, 7);
          let matchedYear = yrs[0];
          let matchedMonth = yrs[0].months?.[0] || null;
          for (const y of yrs) {
            const found = (y.months || []).find((m) => m.ym === targetYm);
            if (found) {
              matchedYear = y;
              matchedMonth = found;
              break;
            }
          }
          setExpandedYears({ [matchedYear.year]: true });
          if (matchedMonth) {
            loadMonthActivities(patient.uhid, matchedMonth);
          }
        }
      } else {
        toast.error(res.error || res.data?.error || "Failed to load patient journey summary");
      }
    } catch {
      toast.error("Error loading patient journey summary");
    } finally {
      setJourneySummaryLoading(false);
    }
  }, [fromDate, loadMonthActivities]);

  const fetchAnalysis = useCallback(async (fd = fromDate, td = toDate, uhid = searchText) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ from_date: fd, to_date: td });
      if (uhid && uhid.trim()) params.set("uhid", uhid.trim());
      const res = await apiRequest(`${Hmsbaseurl}MHCBillAnalysis/?${params}`, "GET");
      if (res.success && res.data?.success) {
        setPatients(Array.isArray(res.data.data) ? res.data.data : []);
        setCurrentPage(1);
      } else {
        toast.error(res.error || res.data?.error || "Failed to load MHC Bill Analysis");
        setPatients([]);
      }
    } catch (err) {
      toast.error("Error loading MHC Bill Analysis");
      setPatients([]);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, searchText]);

  useEffect(() => {
    fetchAnalysis(fromDate, toDate, "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredPatients = patients.filter((p) => {
    if (patientTypeFilter !== "All" && p.patient_type !== patientTypeFilter) {
      return false;
    }
    const q = searchText.trim().toLowerCase();
    if (!q) return true;
    return (
      String(p.uhid || "").toLowerCase().includes(q) ||
      String(p.patient_name || "").toLowerCase().includes(q) ||
      String(p.mobile || "").toLowerCase().includes(q)
    );
  });

  const totalPatients = filteredPatients.length;
  const totalPages = Math.max(1, Math.ceil(totalPatients / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * rowsPerPage;
  const paginatedPatients = filteredPatients.slice(startIdx, startIdx + rowsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, rowsPerPage, patientTypeFilter]);
  const newPatientsCount = filteredPatients.filter((p) => p.patient_type === "New").length;
  const oldPatientsCount = filteredPatients.filter((p) => p.patient_type === "Old").length;
  const ipConvertedCount = filteredPatients.filter((p) => p.converted_to_ip).length;
  const totalInvestAmt = filteredPatients.reduce((s, p) => s + Number(p.totals?.investigations || 0), 0);
  const totalPharmAmt = filteredPatients.reduce((s, p) => s + Number(p.totals?.pharmacy || 0), 0);
  const grandTotal = filteredPatients.reduce((s, p) => s + Number(p.totals?.grand_total || 0), 0);

  return (
    <PageWrapper>
      <HeaderCard>
        <div>
          <h2 style={{ margin: 0, color: "#fff", fontWeight: 800, fontSize: "1.45rem" }}>
            🩺 MHC Bill Analysis
          </h2>
          <p style={{ margin: "4px 0 0", color: "rgba(255,255,255,0.88)", fontSize: "0.86rem" }}>
            Complete MHC patient journey — doctors seen, sections visited, lab/package, pharmacy & IP conversion
          </p>
        </div>
      </HeaderCard>

      <FilterCard>
        <FieldGroup>
          <label>From Date</label>
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
        </FieldGroup>
        <FieldGroup>
          <label>To Date</label>
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
        </FieldGroup>
        <FieldGroup style={{ minWidth: 150 }}>
          <label>Patient Type</label>
          <select value={patientTypeFilter} onChange={(e) => setPatientTypeFilter(e.target.value)}>
            <option value="All">All</option>
            <option value="New">New Patient</option>
            <option value="Old">Old Patient</option>
          </select>
        </FieldGroup>
        <FieldGroup style={{ flex: 1, minWidth: 220 }}>
          <label>UHID / Patient Name / Phone</label>
          <input
            type="text"
            placeholder="Search UHID, name, or phone..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchAnalysis(fromDate, toDate, searchText)}
          />
        </FieldGroup>
        <PrimaryBtn onClick={() => fetchAnalysis(fromDate, toDate, searchText)} disabled={loading}>
          {loading ? "Loading..." : "🔍 Search"}
        </PrimaryBtn>
      </FilterCard>

      <StatsRow>
        <StatCard $color="#0f766e">
          <div className="val">{totalPatients}</div>
          <div className="lbl">MHC Patients</div>
        </StatCard>
        <StatCard $color="#059669">
          <div className="val">{newPatientsCount}</div>
          <div className="lbl">New Patients</div>
        </StatCard>
        <StatCard $color="#0284c7">
          <div className="val">{oldPatientsCount}</div>
          <div className="lbl">Old Patients</div>
        </StatCard>
        <StatCard $color="#1d4ed8">
          <div className="val">{inr(totalInvestAmt)}</div>
          <div className="lbl">Lab / Package Bills</div>
        </StatCard>
        <StatCard $color="#7c3aed">
          <div className="val">{inr(totalPharmAmt)}</div>
          <div className="lbl">Pharmacy Bills</div>
        </StatCard>
        <StatCard $color="#b45309">
          <div className="val">{ipConvertedCount}</div>
          <div className="lbl">Converted to IP</div>
        </StatCard>
        <StatCard $color="#047857">
          <div className="val">{inr(grandTotal)}</div>
          <div className="lbl">Grand Total</div>
        </StatCard>
      </StatsRow>

      <TableCard>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <Th>#</Th>
                <Th>Patient & UHID</Th>
                <Th>Doctors Seen</Th>
                <Th>Sections Visited</Th>
                <Th>IP Status</Th>
                <Th $right>Lab / Pack</Th>
                <Th $right>Pharmacy</Th>
                <Th $right>Total</Th>
                <Th>Action</Th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <Td colSpan={9} style={{ textAlign: "center", padding: "36px", color: "#64748b" }}>
                    Loading MHC patient analysis...
                  </Td>
                </tr>
              ) : filteredPatients.length === 0 ? (
                <tr>
                  <Td colSpan={9} style={{ textAlign: "center", padding: "36px", color: "#94a3b8" }}>
                    No MHC patient records found for this date range.
                  </Td>
                </tr>
              ) : (
                paginatedPatients.map((p, idx) => (
                  <tr key={p.uhid || idx}>
                    <Td style={{ color: "#94a3b8", fontWeight: 700 }}>{startIdx + idx + 1}</Td>
                    <Td>
                      <div style={{ fontWeight: 700, color: "#0f172a" }}>{p.patient_name}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginTop: 2 }}>
                        <span style={{ fontSize: "0.78rem", color: "#0f766e", fontWeight: 700 }}>{p.uhid}</span>
                        {p.patient_type && (
                          <Pill
                            $bg={p.patient_type === "New" ? "#dcfce7" : "#e0f2fe"}
                            $fg={p.patient_type === "New" ? "#166534" : "#0369a1"}
                            $border={p.patient_type === "New" ? "#86efac" : "#7dd3fc"}
                          >
                            {p.patient_type}
                          </Pill>
                        )}
                      </div>
                      <div style={{ fontSize: "0.74rem", color: "#64748b" }}>
                        {p.gender}{p.age ? `, ${p.age}y` : ""}{p.mobile ? ` • ${p.mobile}` : ""}
                      </div>
                    </Td>
                    <Td>
                      {p.doctors_seen?.length > 0 ? (
                        p.doctors_seen.map((d, i) => (
                          <Pill key={i} $wrap $bg="#eff6ff" $fg="#1d4ed8" $border="#bfdbfe">
                            👨‍⚕️ {d}
                          </Pill>
                        ))
                      ) : (
                        <span style={{ color: "#94a3b8" }}>—</span>
                      )}
                    </Td>
                    <Td>
                      {p.sections_visited?.length > 0 ? (
                        p.sections_visited.map((sec, i) => (
                          <Pill key={i} $bg="#f0fdfa" $fg="#0f766e" $border="#99f6e4">
                            {sec}
                          </Pill>
                        ))
                      ) : (
                        <span style={{ color: "#94a3b8" }}>—</span>
                      )}
                    </Td>
                    <Td>
                      {p.converted_to_ip ? (
                        <div>
                          <Pill $bg="#fef3c7" $fg="#b45309" $border="#fde68a">
                            🏥 {p.is_currently_admitted ? "Admitted (IP)" : "Converted to IP"}
                          </Pill>
                          {p.admissions?.[0]?.ipNumber && (
                            <div style={{ fontSize: "0.73rem", color: "#475569", marginTop: 3, fontWeight: 600, whiteSpace: "nowrap" }}>
                              IP: {p.admissions[0].ipNumber}
                            </div>
                          )}
                        </div>
                      ) : (
                        <Pill $bg="#f1f5f9" $fg="#475569" $border="#cbd5e1">OP Only</Pill>
                      )}
                    </Td>
                    <Td $right style={{ fontWeight: 600 }}>{inr(p.totals?.investigations)}</Td>
                    <Td $right style={{ fontWeight: 600 }}>{inr(p.totals?.pharmacy)}</Td>
                    <Td $right style={{ fontWeight: 800, color: "#0f766e" }}>{inr(p.totals?.grand_total)}</Td>
                    <Td>
                      <PrimaryBtn
                        type="button"
                        style={{ padding: "6px 10px", fontSize: "0.75rem", whiteSpace: "nowrap" }}
                        onClick={() => openPatientJourney(p)}
                      >
                        👁️ View Journey
                      </PrimaryBtn>
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!loading && totalPatients > 0 && (
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            flexWrap: "wrap", gap: 12, padding: "12px 16px",
            borderTop: "1px solid #e2e8f0", background: "#f8fafc",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.82rem", color: "#475569", fontWeight: 600 }}>
              <span>Show</span>
              <select
                value={rowsPerPage}
                onChange={(e) => setRowsPerPage(Number(e.target.value))}
                style={{
                  padding: "5px 10px", borderRadius: 7, border: "1.5px solid #cbd5e1",
                  fontSize: "0.82rem", fontWeight: 700, color: "#0f172a", background: "#fff", cursor: "pointer",
                }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span>entries • Showing {startIdx + 1} to {Math.min(startIdx + rowsPerPage, totalPatients)} of {totalPatients}</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                style={{
                  padding: "6px 12px", borderRadius: 7, border: "1px solid #cbd5e1",
                  background: safePage <= 1 ? "#f1f5f9" : "#fff",
                  color: safePage <= 1 ? "#94a3b8" : "#0f172a",
                  fontWeight: 700, fontSize: "0.8rem",
                  cursor: safePage <= 1 ? "not-allowed" : "pointer",
                }}
              >
                ‹ Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((pg) => pg === 1 || pg === totalPages || Math.abs(pg - safePage) <= 2)
                .reduce((acc, pg, idx, arr) => {
                  if (idx > 0 && pg - arr[idx - 1] > 1) acc.push("...");
                  acc.push(pg);
                  return acc;
                }, [])
                .map((pg, idx) =>
                  pg === "..." ? (
                    <span key={`e-${idx}`} style={{ padding: "0 4px", color: "#64748b", fontWeight: 700 }}>…</span>
                  ) : (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => setCurrentPage(pg)}
                      style={{
                        padding: "6px 11px", borderRadius: 7, fontSize: "0.8rem", fontWeight: 700, cursor: "pointer",
                        border: pg === safePage ? "1.5px solid #0d9488" : "1px solid #cbd5e1",
                        background: pg === safePage ? "#0d9488" : "#fff",
                        color: pg === safePage ? "#fff" : "#0f172a",
                      }}
                    >
                      {pg}
                    </button>
                  )
                )}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                style={{
                  padding: "6px 12px", borderRadius: 7, border: "1px solid #cbd5e1",
                  background: safePage >= totalPages ? "#f1f5f9" : "#fff",
                  color: safePage >= totalPages ? "#94a3b8" : "#0f172a",
                  fontWeight: 700, fontSize: "0.8rem",
                  cursor: safePage >= totalPages ? "not-allowed" : "pointer",
                }}
              >
                Next ›
              </button>
            </div>
          </div>
        )}
      </TableCard>

      {selectedPatient && ReactDOM.createPortal(
        <div
          onClick={() => setSelectedPatient(null)}
          style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 999999,
            background: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "20px 14px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff", borderRadius: 16, width: "100%", maxWidth: 1080,
              maxHeight: "90vh", display: "flex", flexDirection: "column", overflow: "hidden",
              boxShadow: "0 24px 60px rgba(0,0,0,0.28)",
            }}
          >
            <div style={{
              background: "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)",
              padding: "16px 22px", color: "#fff",
              display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0,
            }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: "1.1rem", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span>{selectedPatient.patient_name} ({selectedPatient.uhid})</span>
                  {selectedPatient.patient_type && (
                    <span style={{
                      fontSize: "0.72rem", padding: "2px 9px", borderRadius: 9999, fontWeight: 700,
                      background: "rgba(255,255,255,0.22)", color: "#fff", border: "1px solid rgba(255,255,255,0.4)",
                    }}>
                      {selectedPatient.patient_type} Patient
                    </span>
                  )}
                </div>
                <div style={{ fontSize: "0.8rem", opacity: 0.92, marginTop: 3 }}>
                  {selectedPatient.gender}{selectedPatient.age ? `, ${selectedPatient.age}y` : ""} • {selectedPatient.mobile || "—"}
                  {selectedPatient.first_mhc_date ? ` • First MHC Visit: ${selectedPatient.first_mhc_date}` : ""}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <div style={{
                  padding: "6px 14px", borderRadius: 10,
                  background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.35)",
                  textAlign: "right",
                }}>
                  <div style={{ fontSize: "0.66rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", opacity: 0.9 }}>
                    Total Amount
                  </div>
                  <div style={{ fontSize: "1.05rem", fontWeight: 800 }}>
                    ₹{Number(selectedPatient.totals?.grand_total || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedPatient(null)}
                  style={{
                    padding: "6px 14px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.35)",
                    background: "rgba(255,255,255,0.18)", color: "#fff", fontWeight: 700, cursor: "pointer",
                  }}
                >
                  ✕ Close
                </button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "minmax(250px, 300px) 1fr", flex: 1, minHeight: 0, overflow: "hidden" }}>
              {/* Left Panel: Year & Month Navigation */}
              <div style={{ borderRight: "1px solid #e2e8f0", background: "#f8fafc", padding: 14, overflowY: "auto" }}>
                <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>
                  📅 Journey Timeline (Year / Month)
                </div>

                {journeySummaryLoading ? (
                  <div style={{ color: "#64748b", fontSize: "0.84rem", padding: "12px 4px" }}>Loading timeline...</div>
                ) : journeyYears.length === 0 ? (
                  <div style={{ color: "#94a3b8", fontSize: "0.84rem", padding: "12px 4px" }}>No journey history found.</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {journeyYears.map((yrObj) => {
                      const isExpanded = !!expandedYears[yrObj.year];
                      return (
                        <div key={yrObj.year} style={{ border: "1px solid #e2e8f0", borderRadius: 10, background: "#fff", overflow: "hidden" }}>
                          <button
                            type="button"
                            onClick={() => setExpandedYears((prev) => ({ ...prev, [yrObj.year]: !prev[yrObj.year] }))}
                            style={{
                              width: "100%", padding: "9px 12px", border: "none",
                              background: isExpanded ? "#f0fdfa" : "#fff",
                              display: "flex", justifyContent: "space-between", alignItems: "center",
                              cursor: "pointer", fontWeight: 800, fontSize: "0.9rem", color: "#0f766e",
                            }}
                          >
                            <span>{isExpanded ? "▾" : "▸"} {yrObj.year}</span>
                            <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700 }}>
                              {yrObj.months?.length || 0} month(s)
                            </span>
                          </button>

                          {isExpanded && (
                            <div style={{ padding: "6px 8px 8px", display: "flex", flexDirection: "column", gap: 6, borderTop: "1px solid #f1f5f9" }}>
                              {(yrObj.months || []).map((mo) => {
                                const isActive = selectedJourneyMonth?.ym === mo.ym;
                                return (
                                  <button
                                    key={mo.ym}
                                    type="button"
                                    onClick={() => loadMonthActivities(selectedPatient.uhid, mo)}
                                    style={{
                                      textAlign: "left", padding: "8px 10px", borderRadius: 8, cursor: "pointer",
                                      border: isActive ? "1.5px solid #0d9488" : "1px solid #e2e8f0",
                                      background: isActive ? "#ccfbf1" : "#fff",
                                    }}
                                  >
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                                      <span style={{ fontWeight: 700, fontSize: "0.84rem", color: "#0f172a" }}>{mo.month_name}</span>
                                    </div>
                                    {mo.is_first_mhc && (
                                      <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#166534", marginTop: 2 }}>
                                        ★ First MHC Visit
                                      </div>
                                    )}
                                    <div style={{ fontSize: "0.69rem", color: "#475569", marginTop: 3, lineHeight: 1.3 }}>
                                      {(mo.modules || []).join(" • ")}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Panel: Selected Month Activities */}
              <div style={{ padding: "16px 20px", overflowY: "auto" }}>
                {!selectedJourneyMonth ? (
                  <div style={{ color: "#94a3b8", fontSize: "0.9rem", padding: "24px 0", textAlign: "center" }}>
                    Select a year and month on the left to view activity details.
                  </div>
                ) : (
                  <>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
                      <div>
                        <h4 style={{ margin: 0, color: "#0f766e", fontSize: "1.02rem", fontWeight: 800 }}>
                          {selectedJourneyMonth.month_name} {selectedJourneyMonth.year}
                        </h4>
                        <div style={{ fontSize: "0.78rem", color: "#64748b", marginTop: 2 }}>
                          {monthActivities.length} activity record(s) sorted chronologically
                        </div>
                      </div>
                      {selectedJourneyMonth.is_first_mhc && (
                        <Pill $bg="#dcfce7" $fg="#166534" $border="#86efac">★ First MHC Visit Month</Pill>
                      )}
                    </div>

                    {monthLoading ? (
                      <div style={{ color: "#64748b", fontSize: "0.86rem", padding: "20px 0" }}>Loading {selectedJourneyMonth.month_name} activities...</div>
                    ) : monthActivities.length === 0 ? (
                      <div style={{ color: "#94a3b8", fontSize: "0.86rem", padding: "20px 0" }}>No activities recorded in this month.</div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {monthActivities.map((act, idx) => {
                          const modColors =
                            act.module === "Master Health Checkup" ? { bg: "#dcfce7", fg: "#166534", border: "#86efac" } :
                            act.module === "MHC Follow-up" ? { bg: "#e0f2fe", fg: "#0369a1", border: "#7dd3fc" } :
                            act.module === "Lab Investigation" ? { bg: "#eff6ff", fg: "#1d4ed8", border: "#bfdbfe" } :
                            act.module === "Pharmacy Billing" ? { bg: "#f3e8ff", fg: "#7e22ce", border: "#d8b4fe" } :
                            act.module === "IP Admission" ? { bg: "#fef3c7", fg: "#b45309", border: "#fde68a" } :
                            { bg: "#f0fdfa", fg: "#0f766e", border: "#99f6e4" };
                          return (
                            <div key={idx} style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: "11px 14px", background: "#fff" }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                                  <Pill $bg={modColors.bg} $fg={modColors.fg} $border={modColors.border}>{act.module}</Pill>
                                  <span style={{ fontWeight: 700, fontSize: "0.83rem", color: "#0f172a" }}>#{act.bill_no}</span>
                                  <span style={{ fontSize: "0.76rem", color: "#64748b" }}>{act.datetime}</span>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                  {act.payment_status && (
                                    <Pill $bg="#f8fafc" $fg="#334155" $border="#cbd5e1">{act.payment_status}</Pill>
                                  )}
                                  {act.amount != null && (
                                    <strong style={{ fontSize: "0.88rem", color: "#0f766e" }}>{inr(act.amount)}</strong>
                                  )}
                                </div>
                              </div>
                              <div style={{ fontSize: "0.8rem", color: "#334155", marginTop: 6 }}>{act.details}</div>
                              {Array.isArray(act.items) && act.items.length > 0 && (
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
                                  {act.items.map((it, j) => (
                                    <Pill
                                      key={j}
                                      $wrap
                                      $bg={it.status === "Printed" || it.status === "Received" || it.status === "Dispatched" ? "#f0fdf4" : "#fffbeb"}
                                      $fg={it.status === "Printed" || it.status === "Received" || it.status === "Dispatched" ? "#166534" : "#92400e"}
                                      $border={it.status === "Printed" || it.status === "Received" || it.status === "Dispatched" ? "#bbf7d0" : "#fde68a"}
                                    >
                                      {it.name} ({it.status})
                                    </Pill>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </PageWrapper>
  );
}
