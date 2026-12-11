import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  Download,
  FileSpreadsheet,
  Stethoscope,
  UserCheck,
  UserPlus,
  Users,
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
  EmptyState,
  exportRowsToCSV,
  fmtINR,
  IconBadge,
  KpiCard,
  LoadingBox,
  ModuleHeader,
  Panel,
  SearchInput,
  SectionHeader,
  StatusPill,
  TabGroup,
  TabPill,
  Table,
  TileGrid,
} from "./ChairmanStyles";

const ChairmanDoctorModule = ({ HmsBaseUrl, mode, initialTab = "dashboard", refreshKey = 0, onBack }) => {
  const [tab, setTab] = useState(initialTab);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`${HmsBaseUrl}chairman/doctors/?mode=${mode}`, "GET")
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
  const q = search.trim().toLowerCase();

  const scorecardRows = (rep.consultant_scorecard || []).filter((c) =>
    !q || [c.doctor_name, c.department].some((v) => String(v ?? "").toLowerCase().includes(q))
  );
  const dormantRows = (rep.dormant_referrers || []).filter((r) =>
    !q || [r.referrer, r.area].some((v) => String(v ?? "").toLowerCase().includes(q))
  );

  const topDocsChart = useMemo(
    () => (rep.consultant_scorecard || []).slice(0, 8).map((c) => ({
      name: String(c.doctor_name || "Doctor").slice(0, 16),
      opd_visits: Number(c.opd_visits || 0),
      admissions: Number(c.admissions || 0),
    })),
    [rep.consultant_scorecard]
  );

  return (
    <>
      <ModuleHeader>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <ActionBtn onClick={onBack}>
            <ArrowLeft size={14} /> Home
          </ActionBtn>
          <IconBadge $bg="rgba(13,148,136,0.12)" $color="#0d9488">
            <Stethoscope size={18} />
          </IconBadge>
          <div>
            <h3>Doctor Performance &amp; Referrals</h3>
            <p>Consultant OPD-to-IP conversion, department activity &amp; dormant referrers (60d)</p>
          </div>
        </div>
        <TabGroup>
          <TabPill $active={tab === "dashboard"} onClick={() => setTab("dashboard")}>
            <BarChart3 size={14} /> Dashboard
          </TabPill>
          <TabPill $active={tab === "reports"} onClick={() => setTab("reports")}>
            <FileSpreadsheet size={14} /> Scorecard &amp; Referrers
          </TabPill>
        </TabGroup>
      </ModuleHeader>

      {loading ? (
        <LoadingBox>Loading Consultant &amp; Referral performance...</LoadingBox>
      ) : tab === "dashboard" ? (
        <>
          <TileGrid>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Active Consultants (MTD)</span>
                <UserCheck size={15} color="#0f766e" />
              </div>
              <h2>{d.active_consultants || 0}</h2>
            </KpiCard>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>OPD Visits (MTD)</span>
                <Users size={15} color="#0284c7" />
              </div>
              <h2>{d.total_opd_mtd || 0}</h2>
            </KpiCard>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>IP Admissions (MTD)</span>
                <UserPlus size={15} color="#059669" />
              </div>
              <h2>{d.total_admissions_mtd || 0}</h2>
            </KpiCard>
            <KpiCard $status={d.dormant_referrers_count > 0 ? "amber" : "green"}>
              <div>Dormant Referrers (60d)</div>
              <h2>{d.dormant_referrers_count || 0}</h2>
            </KpiCard>
          </TileGrid>

          <Panel>
            <h4 style={{ marginBottom: "14px" }}>Top Consultants — OPD Visits vs IP Admissions</h4>
            {topDocsChart.length === 0 ? (
              <EmptyState>No consultant activity recorded for this period.</EmptyState>
            ) : (
              <div style={{ width: "100%", height: 270 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topDocsChart} margin={{ top: 10, right: 16, left: 0, bottom: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#475569" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="opd_visits" name="OPD Visits" fill="#0284c7" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="admissions" name="IP Admissions" fill="#0f766e" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Panel>
        </>
      ) : (
        <>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "12px" }}>
            <SearchInput
              placeholder="Search doctor, department, referrer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Consultant Scorecard ({scorecardRows.length})</h4>
              <ActionBtn onClick={() => exportRowsToCSV("doctor_scorecard.csv", scorecardRows)}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {scorecardRows.length === 0 ? (
              <EmptyState>No consultant records match the filter.</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>Doctor</th><th>Department</th><th>OPD Visits</th><th>Admissions</th><th>OPD→IP %</th><th>OPD Revenue</th></tr></thead>
                <tbody>
                  {scorecardRows.map((c, i) => (
                    <tr key={i}>
                      <td><strong>{c.doctor_name}</strong></td>
                      <td>{c.department}</td>
                      <td>{c.opd_visits}</td>
                      <td>{c.admissions}</td>
                      <td><StatusPill $status={Number(c.opd_to_ip_pct) >= 15 ? "green" : "amber"}>{c.opd_to_ip_pct}%</StatusPill></td>
                      <td>{fmtINR(c.opd_revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Dormant Referrers (No referrals in last 60 days)</h4>
              <ActionBtn onClick={() => exportRowsToCSV("dormant_referrers.csv", dormantRows)}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {dormantRows.length === 0 ? (
              <EmptyState>No dormant referrers found.</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>Referrer</th><th>Area</th><th>Historical Patients</th></tr></thead>
                <tbody>
                  {dormantRows.map((r, i) => (
                    <tr key={i}><td><strong>{r.referrer}</strong></td><td>{r.area}</td><td>{r.total_historical}</td></tr>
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

export default ChairmanDoctorModule;
