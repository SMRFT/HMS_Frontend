import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  Briefcase,
  Download,
  FileSpreadsheet,
  MapPin,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import apiRequest from "../../Auth/apiRequest";
import {
  ActionBtn,
  ChartGrid,
  EmptyState,
  exportRowsToCSV,
  fmtINR,
  IconBadge,
  KpiCard,
  LoadingBox,
  ModuleHeader,
  Panel,
  ProgressFill,
  ProgressTrack,
  SectionHeader,
  StatusPill,
  TabGroup,
  TabPill,
  Table,
  TileGrid,
} from "./ChairmanStyles";

const ChairmanMarketingProjectsModule = ({ HmsBaseUrl, mode, initialTab = "dashboard", refreshKey = 0, onBack }) => {
  const [tab, setTab] = useState(initialTab);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`${HmsBaseUrl}chairman/growth-board/?mode=${mode}`, "GET")
      .then((r) => {
        if (active && r?.success) setData(r.data?.dashboard ? r.data : r);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [HmsBaseUrl, mode, refreshKey]);

  const d = data?.dashboard || {};
  const rep = data?.reports || {};
  const dq = rep.data_quality_exceptions || {};

  return (
    <>
      <ModuleHeader>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <ActionBtn onClick={onBack}>
            <ArrowLeft size={14} /> Home
          </ActionBtn>
          <IconBadge $bg="rgba(29,78,216,0.12)" $color="#1d4ed8">
            <TrendingUp size={18} />
          </IconBadge>
          <div>
            <h3>Marketing Funnel, Investor View &amp; Expansion Projects</h3>
            <p>OPD→IP→OT funnel, catchment areas, capex milestones &amp; 5-year investor pack</p>
          </div>
        </div>
        <TabGroup>
          <TabPill $active={tab === "dashboard"} onClick={() => setTab("dashboard")}>
            <BarChart3 size={14} /> Dashboard
          </TabPill>
          <TabPill $active={tab === "reports"} onClick={() => setTab("reports")}>
            <FileSpreadsheet size={14} /> Investor &amp; Quality
          </TabPill>
        </TabGroup>
      </ModuleHeader>

      {loading ? (
        <LoadingBox>Loading Growth, Projects &amp; Investor View...</LoadingBox>
      ) : tab === "dashboard" ? (
        <>
          <TileGrid>
            {(d.funnel || []).map((f, i) => (
              <KpiCard key={i} $status="green">
                <div>{f.stage}</div>
                <h2>{f.count}</h2>
              </KpiCard>
            ))}
            <KpiCard $status={d.data_quality_issues_count > 0 ? "amber" : "green"}>
              <div>Daily Data Quality Exceptions</div>
              <h2>{d.data_quality_issues_count || 0}</h2>
            </KpiCard>
          </TileGrid>

          <ChartGrid>
            <Panel style={{ marginBottom: 0 }}>
              <h4>Patient Conversion Funnel (MTD)</h4>
              {(d.funnel || []).length === 0 ? (
                <EmptyState>No funnel counts available.</EmptyState>
              ) : (
                <div style={{ width: "100%", height: 240 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={d.funnel || []} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="stage" tick={{ fontSize: 11, fill: "#475569" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Patients" fill="#1d4ed8" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Panel>

            <Panel style={{ marginBottom: 0 }}>
              <h4>5-Year Investor Trajectory (₹ Cr)</h4>
              <div style={{ width: "100%", height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rep.five_year_history || []} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="fy" tick={{ fontSize: 11, fill: "#475569" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="revenue_cr" name="Revenue (₹ Cr)" fill="#0f766e" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="pat_cr" name="PAT (₹ Cr)" fill="#0284c7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </ChartGrid>

          <SectionHeader>
            <h4><Briefcase size={16} color="#1d4ed8" /> Expansion Projects Tracker</h4>
          </SectionHeader>
          <TileGrid>
            {(rep.projects || []).map((p, i) => (
              <KpiCard key={i} $status={Number(p.pct_complete) >= 75 ? "green" : "amber"}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.9rem" }}>{p.name}</span>
                  <StatusPill $status={Number(p.pct_complete) >= 75 ? "green" : "amber"}>{p.pct_complete}%</StatusPill>
                </div>
                <div style={{ fontSize: "0.78rem", color: "#475569", marginTop: "8px" }}>
                  Budget: <strong>{fmtINR(p.budget)}</strong> · Spent: <strong>{fmtINR(p.spent)}</strong>
                </div>
                <ProgressTrack>
                  <ProgressFill $pct={p.pct_complete} $color="linear-gradient(90deg, #1d4ed8, #38bdf8)" />
                </ProgressTrack>
                <div style={{ fontSize: "0.75rem", color: "#0f766e", marginTop: "8px", fontWeight: 600 }}>
                  Next: {p.next_milestone} · Owner: {p.owner}
                </div>
              </KpiCard>
            ))}
          </TileGrid>
        </>
      ) : (
        <>
          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Investor 5-Year History &amp; Target</h4>
              <ActionBtn onClick={() => exportRowsToCSV("investor_history.csv", rep.five_year_history || [])}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            <Table>
              <thead><tr><th>Financial Year</th><th>Revenue (₹ Cr)</th><th>PAT (₹ Cr)</th></tr></thead>
              <tbody>
                {(rep.five_year_history || []).map((h, i) => (
                  <tr key={i}><td><strong>{h.fy}</strong></td><td>₹{h.revenue_cr} Cr</td><td>₹{h.pat_cr} Cr</td></tr>
                ))}
              </tbody>
            </Table>
          </Panel>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4><MapPin size={15} color="#0f766e" /> Catchment Areas (Top Cities / Taluks MTD)</h4>
              <ActionBtn onClick={() => exportRowsToCSV("catchment_areas.csv", d.catchment_top || [])}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {(d.catchment_top || []).length === 0 ? (
              <EmptyState>No catchment location records for this period.</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>Location</th><th>Patients</th></tr></thead>
                <tbody>
                  {(d.catchment_top || []).map((c, i) => (
                    <tr key={i}><td><strong>{c.location}</strong></td><td>{c.patients}</td></tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>

          <Panel>
            <h4>Daily Data Quality Exception Summary</h4>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "12px" }}>
              <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700 }}>Missing Payer Type</div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a" }}>{(dq.missing_payer_type || []).length}</div>
              </div>
              <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700 }}>Missing Discharge Timestamp</div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a" }}>{(dq.missing_discharge_timestamp || []).length}</div>
              </div>
              <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700 }}>Unbilled Ward Requests</div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a" }}>{dq.unbilled_ward_requests_count || 0}</div>
              </div>
            </div>
          </Panel>
        </>
      )}
    </>
  );
};

export default ChairmanMarketingProjectsModule;
