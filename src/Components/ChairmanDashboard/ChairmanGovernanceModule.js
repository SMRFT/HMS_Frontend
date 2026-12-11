import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Save,
  Settings,
  ShieldAlert,
} from "lucide-react";
import apiRequest from "../../Auth/apiRequest";
import {
  ActionBtn,
  EmptyState,
  IconBadge,
  LoadingBox,
  ModuleHeader,
  Panel,
  SearchInput,
  SectionHeader,
  StatusPill,
  Table,
} from "./ChairmanStyles";

const ChairmanGovernanceModule = ({ HmsBaseUrl, refreshKey = 0, onBack }) => {
  const [targets, setTargets] = useState({});
  const [dictionary, setDictionary] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveBanner, setSaveBanner] = useState(null);
  const [dictSearch, setDictSearch] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      apiRequest(`${HmsBaseUrl}chairman/targets/`, "GET"),
      apiRequest(`${HmsBaseUrl}chairman/dictionary/`, "GET"),
      apiRequest(`${HmsBaseUrl}chairman/growth-board/`, "GET"),
    ])
      .then(([tRes, dRes, gRes]) => {
        if (!active) return;
        if (tRes?.success) setTargets(tRes.data?.targets || tRes.targets || {});
        if (dRes?.success) setDictionary(dRes.data?.dictionary || dRes.dictionary || []);
        const gPayload = gRes?.data?.reports ? gRes.data : gRes;
        if (gPayload?.reports?.alerts) setAlerts(gPayload.reports.alerts);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [HmsBaseUrl, refreshKey]);

  const handleSaveTargets = async () => {
    setSaving(true);
    setSaveBanner(null);
    try {
      const res = await apiRequest(`${HmsBaseUrl}chairman/targets/`, "POST", targets);
      if (res?.success) {
        setSaveBanner({ ok: true, text: "Targets saved successfully to database." });
      } else {
        setSaveBanner({ ok: false, text: res?.error || "Failed to save targets." });
      }
    } catch (e) {
      setSaveBanner({ ok: false, text: "Network error while saving targets." });
    } finally {
      setSaving(false);
    }
  };

  const q = dictSearch.trim().toLowerCase();
  const filteredDict = dictionary.filter(
    (d) => !q || [d.metric, d.formula, d.owner].some((v) => String(v ?? "").toLowerCase().includes(q))
  );

  return (
    <>
      <ModuleHeader>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <ActionBtn onClick={onBack}>
            <ArrowLeft size={14} /> Home
          </ActionBtn>
          <IconBadge $bg="rgba(51,65,85,0.12)" $color="#334155">
            <Settings size={18} />
          </IconBadge>
          <div>
            <h3>Target Master, Data Dictionary &amp; Live Alerts</h3>
            <p>Threshold rules, management annual/monthly targets &amp; single source of truth formulas</p>
          </div>
        </div>
        <ActionBtn $primary onClick={handleSaveTargets} disabled={saving || loading}>
          <Save size={14} /> {saving ? "Saving..." : "Save Targets"}
        </ActionBtn>
      </ModuleHeader>

      {saveBanner && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 14px",
            borderRadius: "12px",
            marginBottom: "14px",
            fontSize: "0.84rem",
            fontWeight: 700,
            background: saveBanner.ok ? "#ecfdf5" : "#fef2f2",
            border: `1px solid ${saveBanner.ok ? "#a7f3d0" : "#fecaca"}`,
            color: saveBanner.ok ? "#065f46" : "#b91c1c",
          }}
        >
          <CheckCircle2 size={16} />
          {saveBanner.text}
        </div>
      )}

      {loading ? (
        <LoadingBox>Loading Governance Rules, Targets &amp; Dictionary...</LoadingBox>
      ) : (
        <>
          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4><ShieldAlert size={16} color="#dc2626" /> Active Automated Alerts ({alerts.length})</h4>
            </SectionHeader>
            {alerts.length === 0 ? (
              <EmptyState>No active red/amber exceptions right now.</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>Alert Type</th><th>Severity</th><th>Details</th></tr></thead>
                <tbody>
                  {alerts.map((a, i) => (
                    <tr key={i}>
                      <td><strong>{a.type}</strong></td>
                      <td><StatusPill $status={a.severity}>{a.severity}</StatusPill></td>
                      <td>{a.message}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>

          <Panel>
            <h4>Target Master (Management Editable)</h4>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: "12px" }}>
              {Object.entries(targets).map(([k, v]) => (
                <div
                  key={k}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "5px",
                    background: "#f8fafc",
                    padding: "10px 12px",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <label style={{ fontSize: "0.72rem", fontWeight: 800, color: "#475569", textTransform: "uppercase" }}>
                    {k.replace(/_/g, " ")}
                  </label>
                  <input
                    type="text"
                    value={v ?? ""}
                    onChange={(e) => setTargets((prev) => ({ ...prev, [k]: e.target.value }))}
                    style={{
                      padding: "7px 10px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "0.85rem",
                      fontWeight: 700,
                      color: "#0f172a",
                      background: "#ffffff",
                    }}
                  />
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4><BookOpen size={16} color="#0f766e" /> Metric Data Dictionary ({filteredDict.length})</h4>
              <SearchInput
                placeholder="Search metric, formula, owner..."
                value={dictSearch}
                onChange={(e) => setDictSearch(e.target.value)}
              />
            </SectionHeader>
            {filteredDict.length === 0 ? (
              <EmptyState>No matching metrics found.</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>Metric</th><th>Formula / Definition</th><th>Owner</th></tr></thead>
                <tbody>
                  {filteredDict.map((d, i) => (
                    <tr key={i}><td><strong>{d.metric}</strong></td><td>{d.formula}</td><td><StatusPill $status="green">{d.owner}</StatusPill></td></tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>
        </>
      )}
    </>
  );
};

export default ChairmanGovernanceModule;
