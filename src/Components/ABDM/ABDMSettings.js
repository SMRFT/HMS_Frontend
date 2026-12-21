import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { toast } from "react-toastify";
import ABDMNavShell from "./ABDMNavShell";

const BentoGrid = styled.div`
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: 18px;
  align-items: start;
  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

const Panel = styled.div`
  background: #ffffff;
  border-radius: 18px;
  padding: 22px 24px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 6px 20px -10px rgba(15, 23, 42, 0.08);
`;

const PanelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f1f5f9;
  h3 {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 700;
    color: #0f172a;
  }
  span {
    font-size: 0.78rem;
    color: #64748b;
  }
`;

const FieldsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  &.full {
    grid-column: 1 / -1;
  }
`;

const Label = styled.label`
  font-size: 0.78rem;
  font-weight: 600;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.4px;
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 13px;
  border: 1.5px solid #e2e8f0;
  border-radius: 11px;
  font-size: 0.9rem;
  color: #0f172a;
  background: #f8fafc;
  box-sizing: border-box;
  &:focus {
    outline: none;
    background: #ffffff;
    border-color: #0d9488;
    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.12);
  }
`;

const ButtonGroup = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 18px;
  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const ActionButton = styled.button`
  padding: 10px 14px;
  background: ${(p) => (p.$secondary ? "#0f172a" : "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)")};
  color: #ffffff;
  border: none;
  border-radius: 11px;
  font-weight: 600;
  font-size: 0.84rem;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 14px -6px rgba(13, 148, 136, 0.5);
  }
  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

const ResponseBox = styled.pre`
  background: #0f172a;
  color: #a7f3d0;
  padding: 14px;
  border-radius: 12px;
  margin-top: 16px;
  overflow-x: auto;
  font-size: 0.8rem;
  max-height: 220px;
`;

const LogRow = styled.div`
  padding: 11px 13px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  font-size: 0.82rem;
`;

const StatusPill = styled.span`
  padding: 3px 9px;
  border-radius: 999px;
  font-family: monospace;
  font-size: 0.75rem;
  font-weight: 700;
  background: ${(p) => (p.$err ? "#fee2e2" : "#dcfce7")};
  color: ${(p) => (p.$err ? "#b91c1c" : "#15803d")};
`;

const ABDMSettings = () => {
  const [formData, setFormData] = useState({
    clientId: process.env.REACT_APP_ABDM_CLIENT_ID || "SBXID_057691",
    clientSecret: "",
    serviceId: process.env.REACT_APP_ABDM_SERVICE_ID || "",
    bridgeUrl: process.env.REACT_APP_ABDM_BRIDGE_URL || "",
  });
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);

  const Hmsbaseurl = process.env.REACT_APP_BACKEND_HMS_BASE_URL || "/";

  const fetchAuditLogs = async () => {
    try {
      const res = await fetch(`${Hmsbaseurl}abdm/audit-logs/?limit=12`, {
        headers: { Authorization: localStorage.getItem("access_token") || "" },
      });
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(Array.isArray(data.logs) ? data.logs : []);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAction = async (endpoint, actionName) => {
    setLoading(true);
    setResponse(null);
    try {
      const res = await fetch(`${Hmsbaseurl}abdm/${endpoint}/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: localStorage.getItem("access_token") || "",
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      setResponse(data);
      if (res.ok) {
        toast.success(`${actionName} completed`);
      } else {
        toast.error(data.error || `${actionName} failed`);
      }
      fetchAuditLogs();
    } catch {
      toast.error(`Network error during ${actionName}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ABDMNavShell
      eyebrow="Gateway & Audit"
      title="Bridge Configuration & Audit Stream"
      subtitle="Configure NHA Gateway Bridge Webhook, manage HIP/HIU services, and monitor live API handshakes"
    >
      <BentoGrid>
        <Panel>
          <PanelHeader>
            <h3>Gateway Bridge &amp; Service Setup</h3>
            <span>Uses .env defaults if left blank</span>
          </PanelHeader>
          <FieldsGrid>
            <FormGroup>
              <Label>Client ID (Sandbox / Prod)</Label>
              <Input name="clientId" value={formData.clientId} onChange={handleChange} placeholder="SBXID_057691" />
            </FormGroup>
            <FormGroup>
              <Label>Client Secret</Label>
              <Input type="password" name="clientSecret" value={formData.clientSecret} onChange={handleChange} placeholder="Leave blank to use .env" />
            </FormGroup>
            <FormGroup>
              <Label>Service ID (HFR HIP/HIU)</Label>
              <Input name="serviceId" value={formData.serviceId} onChange={handleChange} placeholder="IN3310000001" />
            </FormGroup>
            <FormGroup>
              <Label>Bridge Webhook URL (HTTPS)</Label>
              <Input name="bridgeUrl" value={formData.bridgeUrl} onChange={handleChange} placeholder="https://your-domain.com" />
            </FormGroup>
          </FieldsGrid>

          <ButtonGroup>
            <ActionButton disabled={loading} onClick={() => handleAction("update-bridge-url", "Update Bridge URL")}>
              1. Update Bridge URL
            </ActionButton>
            <ActionButton disabled={loading} onClick={() => handleAction("add-service", "Add Service")}>
              2. Add / Update Service
            </ActionButton>
            <ActionButton $secondary disabled={loading} onClick={() => handleAction("get-services", "Fetch Services")}>
              3. Fetch Services
            </ActionButton>
          </ButtonGroup>

          {response && <ResponseBox>{JSON.stringify(response, null, 2)}</ResponseBox>}
        </Panel>

        <Panel>
          <PanelHeader>
            <h3>Recent ABDM Audit Logs ({auditLogs.length})</h3>
            <ActionButton type="button" onClick={fetchAuditLogs} style={{ padding: "6px 12px", fontSize: "0.78rem" }}>
              Refresh
            </ActionButton>
          </PanelHeader>
          {auditLogs.length === 0 ? (
            <div style={{ color: "#64748b", fontSize: "0.88rem", padding: "20px 0", textAlign: "center" }}>
              No ABDM gateway audit events recorded yet.
            </div>
          ) : (
            <div style={{ display: "grid", gap: 8, maxHeight: 420, overflowY: "auto" }}>
              {auditLogs.map((l, i) => (
                <LogRow key={i}>
                  <div>
                    <div style={{ fontWeight: 700, color: "#0f172a" }}>
                      {l.module} · {l.action}
                    </div>
                    <div style={{ fontSize: "0.74rem", color: "#64748b" }}>
                      {l.direction} {l.timestamp ? `· ${new Date(l.timestamp).toLocaleString()}` : ""}
                    </div>
                  </div>
                  <StatusPill $err={(l.status_code || 0) >= 400}>
                    HTTP {l.status_code || "OK"}
                  </StatusPill>
                </LogRow>
              ))}
            </div>
          )}
        </Panel>
      </BentoGrid>
    </ABDMNavShell>
  );
};

export default ABDMSettings;
