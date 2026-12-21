import React, { useState, useEffect, useCallback, useMemo } from "react";
import styled, { keyframes } from "styled-components";
import { toast } from "react-toastify";
import ABDMNavShell from "./ABDMNavShell";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`;

const Page = styled.div`
  padding: 28px 32px;
  background: #f8fafc;
  min-height: calc(100vh - 60px);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  color: #1e293b;
  @media (max-width: 768px) {
    padding: 16px;
  }
`;

const TopBanner = styled.div`
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 60%, #14b8a6 100%);
  border-radius: 18px;
  padding: 24px 28px;
  color: #ffffff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  box-shadow: 0 12px 30px rgba(13, 148, 136, 0.22);
  margin-bottom: 22px;
  @media (max-width: 768px) {
    padding: 18px;
    border-radius: 14px;
  }
  h2 {
    margin: 0 0 4px 0;
    font-size: 1.55rem;
    font-weight: 700;
  }
  p {
    margin: 0;
    font-size: 0.9rem;
    opacity: 0.9;
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 22px;
  animation: ${fadeIn} 0.3s ease;
`;

const StatCard = styled.div`
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 16px 20px;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
  .label {
    font-size: 0.78rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #64748b;
  }
  .value {
    margin-top: 6px;
    font-size: 1.65rem;
    font-weight: 700;
    color: ${(p) => p.$color || "#0f172a"};
  }
`;

const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;
`;

const PillTabs = styled.div`
  display: inline-flex;
  background: #e2e8f0;
  padding: 4px;
  border-radius: 12px;
  gap: 4px;
`;

const PillTab = styled.button`
  padding: 9px 18px;
  border-radius: 10px;
  border: none;
  background: ${(p) => (p.$active ? "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)" : "transparent")};
  color: ${(p) => (p.$active ? "#ffffff" : "#475569")};
  font-weight: 600;
  font-size: 0.86rem;
  cursor: pointer;
  box-shadow: ${(p) => (p.$active ? "0 6px 14px -5px rgba(13, 148, 136, 0.45)" : "none")};
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  &:hover {
    color: ${(p) => (p.$active ? "#ffffff" : "#0f766e")};
    transform: translateY(-1px);
  }
`;

const Card = styled.div`
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 22px;
  box-shadow: 0 6px 22px rgba(15, 23, 42, 0.05);
  margin-bottom: 20px;
  animation: ${fadeIn} 0.3s ease;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 14px;
  align-items: end;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 0.82rem;
  font-weight: 600;
  color: #475569;
`;

const Input = styled.input`
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  font-size: 0.9rem;
  outline: none;
  &:focus {
    border-color: #0d9488;
    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.14);
  }
`;

const Select = styled.select`
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  font-size: 0.9rem;
  background: #ffffff;
`;

const HiTypeGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
`;

const HiTypeChip = styled.button`
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$selected ? "#0d9488" : "#cbd5e1")};
  background: ${(p) => (p.$selected ? "#ccfbf1" : "#ffffff")};
  color: ${(p) => (p.$selected ? "#115e59" : "#475569")};
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
`;

const Button = styled.button`
  padding: 10px 18px;
  border-radius: 10px;
  border: none;
  background: ${(p) =>
    p.$variant === "ghost"
      ? "#f8fafc"
      : "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)"};
  color: ${(p) => (p.$variant === "ghost" ? "#0f172a" : "#ffffff")};
  border: ${(p) => (p.$variant === "ghost" ? "1px solid #cbd5e1" : "none")};
  font-weight: 600;
  font-size: 0.88rem;
  cursor: pointer;
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const TableWrap = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
  th,
  td {
    text-align: left;
    padding: 12px 14px;
    border-bottom: 1px solid #f1f5f9;
  }
  th {
    color: #475569;
    font-weight: 600;
    font-size: 0.78rem;
    text-transform: uppercase;
    background: #f8fafc;
  }
`;

const Badge = styled.span`
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
  background: ${(p) =>
    p.$status === "GRANTED"
      ? "#dcfce7"
      : p.$status === "DENIED" || p.$status === "REVOKED"
      ? "#fee2e2"
      : "#fef3c7"};
  color: ${(p) =>
    p.$status === "GRANTED"
      ? "#15803d"
      : p.$status === "DENIED" || p.$status === "REVOKED"
      ? "#b91c1c"
      : "#b45309"};
`;

const Pre = styled.pre`
  background: #0f172a;
  color: #e2e8f0;
  padding: 12px;
  border-radius: 10px;
  font-size: 0.78rem;
  max-height: 260px;
  overflow: auto;
`;

const ALL_HI_TYPES = [
  "OPConsultation",
  "DischargeSummary",
  "DiagnosticReport",
  "Prescription",
  "ImmunizationRecord",
  "HealthDocumentRecord",
  "WellnessRecord",
];

const renderClinicalSummary = (bundle) => {
  const entries = Array.isArray(bundle?.entry) ? bundle.entry : [];
  const resources = entries.map((e) => e?.resource).filter(Boolean);
  const comp = resources.find((r) => r.resourceType === "Composition");
  const pat = resources.find((r) => r.resourceType === "Patient");
  const clinical = resources.filter((r) =>
    ["Condition", "MedicationRequest", "DiagnosticReport", "Observation", "Immunization", "DocumentReference"].includes(r.resourceType)
  );
  if (!comp && clinical.length === 0) return null;
  return (
    <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
      {comp && (
        <div style={{ padding: "10px 12px", borderRadius: 10, background: "#f0fdfa", border: "1px solid #99f6e4", fontSize: "0.86rem" }}>
          <strong>{comp.title || comp.type?.text || "Clinical Document"}</strong>
          {pat?.name?.[0]?.text ? ` · Patient: ${pat.name[0].text}` : ""}
          {comp.date ? ` · ${new Date(comp.date).toLocaleDateString()}` : ""}
        </div>
      )}
      {clinical.map((r, i) => (
        <div key={r.id || i} style={{ padding: "8px 12px", borderRadius: 8, background: "#f8fafc", border: "1px solid #e2e8f0", fontSize: "0.84rem", display: "flex", justifyContent: "space-between", gap: 10 }}>
          <span style={{ fontWeight: 700, color: "#0f766e" }}>{r.resourceType}</span>
          <span style={{ color: "#334155", flex: 1 }}>
            {r.code?.text || r.medicationCodeableConcept?.text || r.vaccineCode?.text || r.type?.text || r.valueString || r.status || "Recorded"}
          </span>
        </div>
      ))}
    </div>
  );
};

const ABDMHIURecords = () => {
  const [activeTab, setActiveTab] = useState("requests");
  const [requests, setRequests] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rawOpenIdx, setRawOpenIdx] = useState(null);

  const [patientAbha, setPatientAbha] = useState("");
  const [purposeCode, setPurposeCode] = useState("CAREMGT");
  const [selectedHiTypes, setSelectedHiTypes] = useState(["OPConsultation", "DischargeSummary"]);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const Hmsbaseurl = process.env.REACT_APP_BACKEND_HMS_BASE_URL || "/";

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: localStorage.getItem("access_token") || "",
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [rRes, recRes] = await Promise.all([
        fetch(`${Hmsbaseurl}abdm/m3/consent-requests/`, { headers: authHeaders() }),
        fetch(`${Hmsbaseurl}abdm/m3/records/`, { headers: authHeaders() }),
      ]);
      if (rRes.ok) setRequests(await rRes.json());
      if (recRes.ok) setRecords(await recRes.json());
    } catch {
      toast.error("Failed to fetch HIU data");
    } finally {
      setLoading(false);
    }
  }, [Hmsbaseurl]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const grantedCount = useMemo(
    () => requests.filter((r) => r.status === "GRANTED").length,
    [requests]
  );

  const toggleHiType = (t) => {
    setSelectedHiTypes((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const handleCreateConsentRequest = async () => {
    if (!patientAbha.trim()) {
      toast.warning("Enter Patient ABHA Address (e.g. name@sbx)");
      return;
    }
    try {
      const res = await fetch(`${Hmsbaseurl}abdm/m3/consent-request/`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          patientAbha: patientAbha.trim(),
          purposeCode,
          hiTypes: selectedHiTypes,
          dateFrom: dateFrom ? `${dateFrom}T00:00:00.000Z` : undefined,
          dateTo: dateTo ? `${dateTo}T23:59:59.000Z` : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("HIU Consent Request sent to ABDM Gateway");
        setPatientAbha("");
        fetchData();
      } else {
        toast.error(data.error || "Failed to send consent request");
      }
    } catch {
      toast.error("Error creating consent request");
    }
  };

  const handleFetchRecords = async (consentId) => {
    try {
      const res = await fetch(`${Hmsbaseurl}abdm/m3/fetch-records/`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ consentId }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Health information fetch requested");
        fetchData();
      } else {
        toast.error(data.error || "Failed to request records");
      }
    } catch {
      toast.error("Error requesting health records");
    }
  };

  return (
    <ABDMNavShell
      eyebrow="Milestone 3 · Health Information User"
      title="HIU Clinical Records"
      subtitle="Request patient consent and view structured FHIR health records from external providers"
      actions={
        <Button $variant="ghost" onClick={fetchData} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh Data"}
        </Button>
      }
    >

      <StatsGrid>
        <StatCard>
          <div className="label">Consent Requests</div>
          <div className="value">{requests.length}</div>
        </StatCard>
        <StatCard $color="#15803d">
          <div className="label">Granted</div>
          <div className="value">{grantedCount}</div>
        </StatCard>
        <StatCard $color="#0f766e">
          <div className="label">Fetched FHIR Records</div>
          <div className="value">{records.length}</div>
        </StatCard>
      </StatsGrid>

      <Toolbar>
        <PillTabs>
          <PillTab
            $active={activeTab === "requests"}
            onClick={() => setActiveTab("requests")}
          >
            Consent Requests ({requests.length})
          </PillTab>
          <PillTab
            $active={activeTab === "records"}
            onClick={() => setActiveTab("records")}
          >
            Fetched Records ({records.length})
          </PillTab>
        </PillTabs>
      </Toolbar>

      {activeTab === "requests" && (
        <>
          <Card>
            <h3 style={{ margin: "0 0 12px 0", fontSize: "1.08rem" }}>
              Raise New HIU Consent Request
            </h3>
            <FormGrid>
              <Field>
                <Label>Patient ABHA Address</Label>
                <Input
                  value={patientAbha}
                  onChange={(e) => setPatientAbha(e.target.value)}
                  placeholder="e.g. parthiban@sbx"
                />
              </Field>
              <Field>
                <Label>Purpose</Label>
                <Select value={purposeCode} onChange={(e) => setPurposeCode(e.target.value)}>
                  <option value="CAREMGT">Care Management (CAREMGT)</option>
                  <option value="BTG">Break the Glass (BTG)</option>
                  <option value="PUBHLTH">Public Health (PUBHLTH)</option>
                </Select>
              </Field>
              <Field>
                <Label>From Date</Label>
                <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              </Field>
              <Field>
                <Label>To Date</Label>
                <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </Field>
              <Button onClick={handleCreateConsentRequest}>Send Consent Request</Button>
            </FormGrid>

            <HiTypeGroup>
              {ALL_HI_TYPES.map((t) => (
                <HiTypeChip
                  key={t}
                  type="button"
                  $selected={selectedHiTypes.includes(t)}
                  onClick={() => toggleHiType(t)}
                >
                  {t}
                </HiTypeChip>
              ))}
            </HiTypeGroup>
          </Card>

          <Card>
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <th>Patient ABHA</th>
                    <th>Purpose</th>
                    <th>HI Types</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", color: "#64748b", padding: 28 }}>
                        No HIU consent requests yet.
                      </td>
                    </tr>
                  ) : (
                    requests.map((r) => (
                      <tr key={r.request_id}>
                        <td style={{ fontWeight: 600 }}>{r.patient_abha}</td>
                        <td>{r.purpose_code}</td>
                        <td>{(r.hi_types || []).join(", ")}</td>
                        <td>
                          <Badge $status={r.status}>{r.status}</Badge>
                        </td>
                        <td>
                          {r.status === "GRANTED" && (r.consent_artefact_ids || []).length > 0 ? (
                            <Button onClick={() => handleFetchRecords(r.consent_artefact_ids[0])}>
                              Fetch Records
                            </Button>
                          ) : (
                            <span style={{ color: "#94a3b8", fontSize: "0.82rem" }}>
                              Waiting for patient approval
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </TableWrap>
          </Card>
        </>
      )}

      {activeTab === "records" && (
        <Card>
          {records.length === 0 ? (
            <div style={{ textAlign: "center", color: "#64748b", padding: 28 }}>
              No decrypted FHIR records received yet.
            </div>
          ) : (
            records.map((rec, idx) => (
              <div
                key={rec.id || idx}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 14,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                  <div style={{ fontWeight: 700 }}>
                    Care Context: {rec.care_context_ref || "Unknown"} (Consent: {rec.consent_id})
                  </div>
                  <Button
                    type="button"
                    style={{ padding: "5px 12px", fontSize: "0.78rem", background: "#334155" }}
                    onClick={() => setRawOpenIdx(rawOpenIdx === idx ? null : idx)}
                  >
                    {rawOpenIdx === idx ? "Hide Raw JSON" : "View Raw FHIR"}
                  </Button>
                </div>
                {renderClinicalSummary(rec.fhir_bundle)}
                {rawOpenIdx === idx && <Pre style={{ marginTop: 10 }}>{JSON.stringify(rec.fhir_bundle, null, 2)}</Pre>}
              </div>
            ))
          )}
        </Card>
      )}
    </ABDMNavShell>
  );
};

export default ABDMHIURecords;
