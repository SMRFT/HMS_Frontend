import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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

const ChairmanInsuranceModule = ({ HmsBaseUrl, mode, initialTab = "dashboard", refreshKey = 0, onBack }) => {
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
    apiRequest(`${HmsBaseUrl}chairman/insurance/?mode=${mode}`, "GET")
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
  const b = d.ageing_buckets || {};
  const q = search.trim().toLowerCase();

  const ageingChartData = useMemo(
    () => [
      { bucket: "0-30d", amount: Number(b["0_30"] || 0), color: "#10b981" },
      { bucket: "31-60d", amount: Number(b["31_60"] || 0), color: "#f59e0b" },
      { bucket: "61-90d", amount: Number(b["61_90"] || 0), color: "#f97316" },
      { bucket: "91-180d", amount: Number(b["91_180"] || 0), color: "#ef4444" },
      { bucket: "180+d", amount: Number(b["180_plus"] || 0), color: "#991b1b" },
    ],
    [b]
  );

  const payerRows = (rep.payer_breakdown || []).filter((p) =>
    !q || String(p.payer ?? "").toLowerCase().includes(q)
  );
  const queryRows = (rep.claims_under_query || []).filter((c) =>
    !q || [c.payer, c.claim_no, c.ipNumber, c.uhid].some((v) => String(v ?? "").toLowerCase().includes(q))
  );

  return (
    <>
      <ModuleHeader>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <ActionBtn onClick={onBack}>
            <ArrowLeft size={14} /> Home
          </ActionBtn>
          <IconBadge $bg="rgba(124,58,237,0.12)" $color="#7c3aed">
            <Building2 size={18} />
          </IconBadge>
          <div>
            <h3>Insurance, Schemes &amp; Receivables</h3>
            <p>Ageing buckets (0–180+ days), payer realisation % &amp; claims under query</p>
          </div>
        </div>
        <TabGroup>
          <TabPill $active={tab === "dashboard"} onClick={() => setTab("dashboard")}>
            <BarChart3 size={14} /> Dashboard
          </TabPill>
          <TabPill $active={tab === "reports"} onClick={() => setTab("reports")}>
            <FileSpreadsheet size={14} /> Payer &amp; Query Reports
          </TabPill>
        </TabGroup>
      </ModuleHeader>

      {loading ? (
        <LoadingBox>Loading Insurance &amp; Receivables analytics...</LoadingBox>
      ) : tab === "dashboard" ? (
        <>
          <TileGrid>
            <KpiCard $status="amber">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Total Outstanding</span>
                <Building2 size={15} color="#d97706" />
              </div>
              <h2>{fmtINR(d.total_outstanding)}</h2>
              <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "4px" }}>
                Billed: <strong>{fmtINR(d.total_billed)}</strong> · Recvd: <strong>{fmtINR(d.total_received)}</strong>
              </div>
            </KpiCard>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Realisation %</span>
                <CheckCircle2 size={15} color="#059669" />
              </div>
              <h2>{d.realisation_pct || 0}%</h2>
            </KpiCard>
            <KpiCard $status="green">
              <div>0–30 Days Bucket</div>
              <h2>{fmtINR(b["0_30"])}</h2>
            </KpiCard>
            <KpiCard $status="amber">
              <div>31–90 Days Bucket</div>
              <h2>{fmtINR((b["31_60"] || 0) + (b["61_90"] || 0))}</h2>
            </KpiCard>
            <KpiCard $status={(b["91_180"] || 0) + (b["180_plus"] || 0) > 0 ? "red" : "green"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>90+ Days Ageing</span>
                <Clock size={15} color="#dc2626" />
              </div>
              <h2>{fmtINR((b["91_180"] || 0) + (b["180_plus"] || 0))}</h2>
            </KpiCard>
            <KpiCard $status={d.claims_under_query_count > 0 ? "amber" : "green"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Claims Under Query</span>
                <AlertCircle size={15} color="#d97706" />
              </div>
              <h2>{d.claims_under_query_count || 0}</h2>
            </KpiCard>
          </TileGrid>

          <Panel>
            <h4 style={{ marginBottom: "14px" }}>Receivables Ageing Distribution</h4>
            <div style={{ width: "100%", height: 250 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ageingChartData} margin={{ top: 10, right: 16, left: 10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="bucket" tick={{ fontSize: 12, fill: "#475569" }} />
                  <YAxis tickFormatter={(v) => fmtINR(v)} tick={{ fontSize: 11, fill: "#475569" }} width={80} />
                  <Tooltip formatter={(v) => fmtINR(v)} />
                  <Bar dataKey="amount" name="Outstanding" radius={[8, 8, 0, 0]}>
                    {ageingChartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </>
      ) : (
        <>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "12px" }}>
            <SearchInput
              placeholder="Search payer, claim no, IP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Payer-Wise Receivables &amp; Realisation</h4>
              <ActionBtn onClick={() => exportRowsToCSV("insurance_payer_report.csv", payerRows)}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {payerRows.length === 0 ? (
              <EmptyState>No payer breakdown records found.</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>Payer / Scheme</th><th>Claims</th><th>Billed</th><th>Received</th><th>Outstanding</th><th>Realisation %</th><th>Query</th><th>Rejected</th></tr></thead>
                <tbody>
                  {payerRows.map((p, i) => (
                    <tr key={i}>
                      <td><strong>{p.payer}</strong></td>
                      <td>{p.claims}</td>
                      <td>{fmtINR(p.billed)}</td>
                      <td>{fmtINR(p.received)}</td>
                      <td>{fmtINR(p.outstanding)}</td>
                      <td><StatusPill $status={p.realisation_pct >= 80 ? "green" : p.realisation_pct >= 50 ? "amber" : "red"}>{p.realisation_pct}%</StatusPill></td>
                      <td>{p.under_query}</td>
                      <td>{p.rejected}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>

          {queryRows.length > 0 && (
            <Panel>
              <SectionHeader style={{ marginTop: 0 }}>
                <h4>Claims Under Query (Oldest First)</h4>
                <ActionBtn onClick={() => exportRowsToCSV("claims_under_query.csv", queryRows)}>
                  <Download size={14} /> Export CSV
                </ActionBtn>
              </SectionHeader>
              <Table>
                <thead><tr><th>Claim / Bill</th><th>IP Number</th><th>Payer</th><th>Amount</th><th>Days Pending</th></tr></thead>
                <tbody>
                  {queryRows.map((c, i) => (
                    <tr key={i}>
                      <td><strong>{c.claim_no || c.bill_no || "—"}</strong></td>
                      <td>{c.ipNumber || "—"}</td>
                      <td>{c.payer || "—"}</td>
                      <td>{fmtINR(c.amount || c.outstanding)}</td>
                      <td><StatusPill $status={Number(c.days_pending) > 30 ? "red" : "amber"}>{c.days_pending}d</StatusPill></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Panel>
          )}
        </>
      )}
    </>
  );
};

export default ChairmanInsuranceModule;
