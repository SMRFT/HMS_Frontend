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
`;

const TitleBlock = styled.div`
  h2 {
    margin: 0 0 4px 0;
    font-size: 1.55rem;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
  p {
    margin: 0;
    font-size: 0.9rem;
    opacity: 0.88;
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
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(226, 232, 240, 0.9);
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

const SearchInput = styled.input`
  padding: 9px 14px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  font-size: 0.9rem;
  min-width: 240px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
  &:focus {
    border-color: #0d9488;
    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.14);
  }
  @media (max-width: 768px) {
    width: 100%;
    min-width: 0;
  }
`;

const Card = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 22px;
  box-shadow: 0 6px 22px rgba(15, 23, 42, 0.05);
  margin-bottom: 20px;
  animation: ${fadeIn} 0.3s ease;
  @media (max-width: 768px) {
    padding: 16px;
  }
`;

const InfoNote = styled.div`
  background: #f0fdfa;
  border: 1px solid #99f6e4;
  color: #115e59;
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 0.84rem;
  margin-bottom: 16px;
  line-height: 1.45;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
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

const Button = styled.button`
  padding: 10px 18px;
  border-radius: 10px;
  border: none;
  background: ${(p) =>
    p.$variant === "ghost"
      ? "#f8fafc"
      : p.$variant === "secondary"
      ? "#334155"
      : "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)"};
  color: ${(p) => (p.$variant === "ghost" ? "#0f172a" : "#ffffff")};
  border: ${(p) => (p.$variant === "ghost" ? "1px solid #cbd5e1" : "none")};
  font-weight: 600;
  font-size: 0.88rem;
  cursor: pointer;
  transition: transform 0.15s ease, opacity 0.15s ease;
  &:hover:not(:disabled) {
    transform: translateY(-1px);
  }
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
    letter-spacing: 0.04em;
    background: #f8fafc;
  }
  tbody tr:hover {
    background: #f8fafc;
  }
`;

const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
  background: ${(p) =>
    p.$status === "GRANTED" || p.$status === "CONFIRMED"
      ? "#dcfce7"
      : p.$status === "REVOKED" || p.$status === "FAILED"
      ? "#fee2e2"
      : "#fef3c7"};
  color: ${(p) =>
    p.$status === "GRANTED" || p.$status === "CONFIRMED"
      ? "#15803d"
      : p.$status === "REVOKED" || p.$status === "FAILED"
      ? "#b91c1c"
      : "#b45309"};
`;

const Chip = styled.span`
  display: inline-block;
  background: #f0fdfa;
  color: #0f766e;
  border: 1px solid #99f6e4;
  border-radius: 8px;
  padding: 4px 9px;
  font-size: 0.78rem;
  font-weight: 500;
  margin: 2px 5px 2px 0;
`;

const PreviewBox = styled.div`
  margin-top: 16px;
  padding: 14px 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
`;

const ABDMConsents = () => {
  const [activeTab, setActiveTab] = useState("consents");
  const [consents, setConsents] = useState([]);
  const [links, setLinks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [uhid, setUhid] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [patientPreview, setPatientPreview] = useState(null);
  const [showAuthHelper, setShowAuthHelper] = useState(false);
  const [authAbhaAddr, setAuthAbhaAddr] = useState("");
  const [authReqId, setAuthReqId] = useState("");
  const [authTxnId, setAuthTxnId] = useState("");
  const [authOtp, setAuthOtp] = useState("");

  const Hmsbaseurl = process.env.REACT_APP_BACKEND_HMS_BASE_URL || "/";

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: localStorage.getItem("access_token") || "",
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, lRes] = await Promise.all([
        fetch(`${Hmsbaseurl}abdm/m2/consents/`, { headers: authHeaders() }),
        fetch(`${Hmsbaseurl}abdm/m2/links/`, { headers: authHeaders() }),
      ]);
      if (cRes.ok) setConsents(await cRes.json());
      if (lRes.ok) setLinks(await lRes.json());
    } catch {
      toast.error("Failed to fetch ABDM M2 data");
    } finally {
      setLoading(false);
    }
  }, [Hmsbaseurl]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const grantedCount = useMemo(
    () => consents.filter((c) => c.status === "GRANTED").length,
    [consents]
  );

  const filteredConsents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return consents;
    return consents.filter(
      (c) =>
        (c.consent_id || "").toLowerCase().includes(q) ||
        (c.patient_abha || "").toLowerCase().includes(q) ||
        (c.status || "").toLowerCase().includes(q)
    );
  }, [consents, search]);

  const filteredLinks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return links;
    return links.filter(
      (l) =>
        (l.uhid || "").toLowerCase().includes(q) ||
        (l.abha_address || "").toLowerCase().includes(q) ||
        (l.status || "").toLowerCase().includes(q)
    );
  }, [links, search]);

  const handleLookupPatient = async () => {
    if (!uhid.trim()) {
      toast.warning("Enter Patient UHID");
      return;
    }
    try {
      const res = await fetch(
        `${Hmsbaseurl}abdm/m2/patient-contexts/?uhid=${encodeURIComponent(uhid.trim())}`,
        { headers: authHeaders() }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Patient not found");
        setPatientPreview(null);
        return;
      }
      setPatientPreview(data);
    } catch {
      toast.error("Failed to lookup patient care contexts");
    }
  };

  const handleHipAuthInit = async () => {
    const addr = (authAbhaAddr || "").trim();
    if (!addr) {
      toast.warning("Enter patient ABHA Address (e.g. name@sbx)");
      return;
    }
    try {
      const res = await fetch(`${Hmsbaseurl}abdm/m2/auth-init/`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ abhaAddress: addr, authMode: "MOBILE_OTP" }),
      });
      const data = await res.json();
      if (res.ok) {
        setAuthReqId(data.requestId || "");
        toast.success("Auth OTP requested! Click 'Check Status' after callback arrives.");
      } else {
        toast.error(data.error || "Failed to send auth init");
      }
    } catch {
      toast.error("Error requesting HIP auth init");
    }
  };

  const handleCheckAuthStatus = async () => {
    if (!authReqId && !authTxnId) return;
    try {
      const q = authTxnId ? `transactionId=${encodeURIComponent(authTxnId)}` : `requestId=${encodeURIComponent(authReqId)}`;
      const res = await fetch(`${Hmsbaseurl}abdm/m2/auth-status/?${q}`, { headers: authHeaders() });
      const data = await res.json();
      if (data.transactionId) setAuthTxnId(data.transactionId);
      if (data.accessToken) {
        setAccessToken(data.accessToken);
        toast.success("Link Token received and auto-filled!");
      } else {
        toast.info(`Auth Status: ${data.status || "PENDING"}`);
      }
    } catch {
      toast.error("Failed to check auth status");
    }
  };

  const handleHipAuthConfirm = async () => {
    if (!authTxnId.trim() || !authOtp.trim()) {
      toast.warning("Transaction ID and OTP are required");
      return;
    }
    try {
      const res = await fetch(`${Hmsbaseurl}abdm/m2/auth-confirm/`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ transactionId: authTxnId.trim(), authCode: authOtp.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("OTP confirmed! Click 'Check Token' to fetch linkToken.");
      } else {
        toast.error(data.error || "Auth confirm failed");
      }
    } catch {
      toast.error("Error confirming auth OTP");
    }
  };

  const handlePushCareContexts = async () => {
    if (!uhid.trim() || !accessToken.trim()) {
      toast.warning("UHID and ABHA Link Token (accessToken) are required");
      return;
    }
    try {
      const res = await fetch(`${Hmsbaseurl}abdm/m2/add-contexts/`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          uhid: uhid.trim(),
          accessToken: accessToken.trim(),
          careContexts: patientPreview?.care_contexts || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || "Care contexts pushed to ABDM");
        fetchData();
      } else {
        toast.error(data.error || "Failed to push care contexts");
      }
    } catch {
      toast.error("Error pushing care contexts");
    }
  };

  return (
    <ABDMNavShell
      eyebrow="Milestone 2 · Health Information Provider"
      title="HIP Consents & Care Contexts"
      subtitle="Manage patient consent artefacts, generate link tokens, and push OP/IP care contexts"
      actions={
        <Button $variant="ghost" onClick={fetchData} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh Data"}
        </Button>
      }
    >

      <StatsGrid>
        <StatCard>
          <div className="label">Total Consents</div>
          <div className="value">{consents.length}</div>
        </StatCard>
        <StatCard $color="#15803d">
          <div className="label">Granted Consents</div>
          <div className="value">{grantedCount}</div>
        </StatCard>
        <StatCard $color="#0d9488">
          <div className="label">Care Context Links</div>
          <div className="value">{links.length}</div>
        </StatCard>
      </StatsGrid>

      <Toolbar>
        <PillTabs>
          <PillTab
            $active={activeTab === "consents"}
            onClick={() => setActiveTab("consents")}
          >
            Consents ({consents.length})
          </PillTab>
          <PillTab
            $active={activeTab === "links"}
            onClick={() => setActiveTab("links")}
          >
            Link Care Contexts ({links.length})
          </PillTab>
        </PillTabs>
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search UHID, ABHA, Consent ID..."
        />
      </Toolbar>

      {activeTab === "consents" && (
        <Card>
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <th>Consent ID</th>
                  <th>Patient ABHA</th>
                  <th>Status</th>
                  <th>HI Types</th>
                  <th>Care Contexts</th>
                  <th>Date Range</th>
                </tr>
              </thead>
              <tbody>
                {filteredConsents.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", color: "#64748b", padding: 28 }}>
                      No ABDM consent notifications found.
                    </td>
                  </tr>
                ) : (
                  filteredConsents.map((c) => (
                    <tr key={c.consent_id}>
                      <td style={{ fontWeight: 600 }}>{c.consent_id}</td>
                      <td>{c.patient_abha || "-"}</td>
                      <td>
                        <Badge $status={c.status}>{c.status}</Badge>
                      </td>
                      <td>{(c.hi_types || []).join(", ") || "-"}</td>
                      <td>
                        {(c.care_contexts || []).map((ctx, i) => (
                          <Chip key={i}>{ctx.careContextReference}</Chip>
                        ))}
                      </td>
                      <td>
                        {c.date_from
                          ? `${c.date_from.slice(0, 10)} → ${(c.date_to || "").slice(0, 10)}`
                          : "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </TableWrap>
        </Card>
      )}

      {activeTab === "links" && (
        <>
          <Card>
            <h3 style={{ margin: "0 0 10px 0", fontSize: "1.08rem" }}>
              Push / Link Patient Care Contexts (HIP)
            </h3>
            <InfoNote>
              <strong>What is ABHA Link Token (accessToken)?</strong> Patient ABHA app-la / OTP-la
              verify pannum pothu ABDM kudukura <em>patient-specific linkToken</em>. (Gateway
              session token backend <code>.env</code>-lendhu automatic-aa eduthukum.)
            </InfoNote>

            <FormGrid>
              <Field>
                <Label>Patient UHID</Label>
                <Input
                  value={uhid}
                  onChange={(e) => setUhid(e.target.value)}
                  placeholder="e.g. S025/011900"
                />
              </Field>
              <Button $variant="secondary" onClick={handleLookupPatient}>
                Preview Care Contexts
              </Button>
              <Field>
                <Label>ABHA Link Token (accessToken)</Label>
                <Input
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  placeholder="Patient ABHA linkToken"
                />
              </Field>
              <Button onClick={handlePushCareContexts}>Link Care Context</Button>
              <Button $variant="outline" type="button" onClick={() => setShowAuthHelper((v) => !v)}>
                {showAuthHelper ? "Hide Token Helper" : "Get Link Token"}
              </Button>
            </FormGrid>

            {showAuthHelper && (
              <PreviewBox style={{ marginTop: 12, background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <div style={{ fontWeight: 600, fontSize: "0.86rem", color: "#166534", marginBottom: 8 }}>
                  Generate Patient ABHA Link Token (v0.5/users/auth)
                </div>
                <FormGrid>
                  <Field>
                    <Label>Patient ABHA Address</Label>
                    <Input value={authAbhaAddr} onChange={(e) => setAuthAbhaAddr(e.target.value)} placeholder="e.g. 91488782574450@sbx" />
                  </Field>
                  <Button type="button" onClick={handleHipAuthInit}>1. Send Auth OTP</Button>
                  <Field>
                    <Label>OTP</Label>
                    <Input value={authOtp} onChange={(e) => setAuthOtp(e.target.value)} placeholder="6-digit OTP" />
                  </Field>
                  <Button type="button" onClick={handleHipAuthConfirm}>2. Confirm OTP</Button>
                  <Button $variant="outline" type="button" onClick={handleCheckAuthStatus}>3. Fetch Token</Button>
                </FormGrid>
              </PreviewBox>
            )}

            {patientPreview && (
              <PreviewBox>
                <div style={{ fontWeight: 600 }}>
                  {patientPreview.name} ({patientPreview.uhid}) — ABHA:{" "}
                  {patientPreview.abha_number || "Not linked"}
                </div>
                <div style={{ marginTop: 8 }}>
                  {(patientPreview.care_contexts || []).length === 0 ? (
                    <span style={{ color: "#64748b", fontSize: "0.86rem" }}>
                      No OP/IP/Summary records found.
                    </span>
                  ) : (
                    patientPreview.care_contexts.map((ctx) => (
                      <Chip key={ctx.referenceNumber}>{ctx.display}</Chip>
                    ))
                  )}
                </div>
              </PreviewBox>
            )}
          </Card>

          <Card>
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <th>UHID</th>
                    <th>ABHA Address</th>
                    <th>Status</th>
                    <th>Care Contexts</th>
                    <th>Reference Number</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLinks.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", color: "#64748b", padding: 28 }}>
                        No care context link requests yet.
                      </td>
                    </tr>
                  ) : (
                    filteredLinks.map((l) => (
                      <tr key={l.reference_number}>
                        <td style={{ fontWeight: 600 }}>{l.uhid}</td>
                        <td>{l.abha_address || "-"}</td>
                        <td>
                          <Badge $status={l.status}>{l.status}</Badge>
                        </td>
                        <td>
                          {(l.care_contexts || []).map((ctx, i) => (
                            <Chip key={i}>{ctx.referenceNumber}</Chip>
                          ))}
                        </td>
                        <td style={{ fontSize: "0.8rem", color: "#64748b" }}>
                          {l.reference_number}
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
    </ABDMNavShell>
  );
};

export default ABDMConsents;
