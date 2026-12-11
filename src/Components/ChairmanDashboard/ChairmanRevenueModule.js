import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  Download,
  FileSpreadsheet,
  IndianRupee,
  Percent,
  ShieldAlert,
  TrendingUp,
  Users,
  Wallet,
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

const CHART_COLORS = ["#0f766e", "#0284c7", "#7c3aed", "#d97706", "#059669", "#be123c"];

const ChairmanRevenueModule = ({ HmsBaseUrl, mode, initialTab = "dashboard", refreshKey = 0, onBack }) => {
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
    apiRequest(`${HmsBaseUrl}chairman/revenue/?mode=${mode}`, "GET")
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

  const serviceData = useMemo(
    () => (d.service_type_split || []).map((s) => ({ ...s, amountNum: Number(s.amount || 0) })),
    [d.service_type_split]
  );

  const filterRows = (rows, fields) => {
    if (!q) return rows || [];
    return (rows || []).filter((r) =>
      fields.some((f) => String(r[f] ?? "").toLowerCase().includes(q))
    );
  };

  const leakageRows = filterRows(rep.revenue_leakage, ["request_no", "ipNumber", "status", "dispatch_status"]);
  const discountRows = filterRows(rep.discounts_audit, ["bill_no", "ipNumber", "reason", "approver"]);
  const changeRows = filterRows(rep.bill_changes_audit, ["bill_no", "ipNumber", "action", "user", "reason"]);
  const packageRows = filterRows(rep.package_vs_actual, ["bill_no", "ipNumber", "package_name"]);
  const roboticRows = filterRows(rep.robotic_realisation, ["bill_no", "ipNumber", "procedure"]);

  return (
    <>
      <ModuleHeader>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <ActionBtn onClick={onBack}>
            <ArrowLeft size={14} /> Home
          </ActionBtn>
          <IconBadge $bg="rgba(15,118,110,0.12)" $color="#0f766e">
            <IndianRupee size={18} />
          </IconBadge>
          <div>
            <h3>Revenue &amp; Billing</h3>
            <p>Gross/Net revenue, ARPOB, unbilled IP exposure, discounts &amp; leakage audit</p>
          </div>
        </div>
        <TabGroup>
          <TabPill $active={tab === "dashboard"} onClick={() => setTab("dashboard")}>
            <BarChart3 size={14} /> Dashboard
          </TabPill>
          <TabPill $active={tab === "reports"} onClick={() => setTab("reports")}>
            <FileSpreadsheet size={14} /> Audit Reports
          </TabPill>
        </TabGroup>
      </ModuleHeader>

      {loading ? (
        <LoadingBox>Loading live Revenue &amp; Billing analytics...</LoadingBox>
      ) : tab === "dashboard" ? (
        <>
          <TileGrid>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Gross Revenue (MTD)</span>
                <IndianRupee size={15} color="#0f766e" />
              </div>
              <h2>{fmtINR(d.gross_revenue)}</h2>
            </KpiCard>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Net Revenue (MTD)</span>
                <TrendingUp size={15} color="#059669" />
              </div>
              <h2>{fmtINR(d.net_revenue)}</h2>
            </KpiCard>
            <KpiCard $status="amber">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Discounts Given</span>
                <Percent size={15} color="#d97706" />
              </div>
              <h2>{fmtINR(d.discounts)}</h2>
            </KpiCard>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>ARPOB (Net IP / Bed Day)</span>
                <TrendingUp size={15} color="#0284c7" />
              </div>
              <h2>{fmtINR(d.arpob)}</h2>
            </KpiCard>
            <KpiCard $status="green">
              <div>Avg Revenue / IP Discharge</div>
              <h2>{fmtINR(d.avg_rev_per_ip)}</h2>
            </KpiCard>
            <KpiCard $status={Number(d.unbilled_revenue_live || 0) > 0 ? "amber" : "green"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Live Unbilled IP Revenue</span>
                <ShieldAlert size={15} color="#d97706" />
              </div>
              <h2>{fmtINR(d.unbilled_revenue_live)}</h2>
            </KpiCard>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Live Deposits Held</span>
                <Wallet size={15} color="#0f766e" />
              </div>
              <h2>{fmtINR(d.deposits_held_live)}</h2>
            </KpiCard>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>IP / OP / Day-Care</span>
                <Users size={15} color="#0284c7" />
              </div>
              <h3>{d.ip_count || 0} / {d.op_count || 0} / {d.day_care_count || 0}</h3>
            </KpiCard>
          </TileGrid>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Revenue by Service Type</h4>
              <ActionBtn onClick={() => exportRowsToCSV("service_type_split.csv", serviceData)}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {serviceData.length === 0 ? (
              <EmptyState>No service revenue records for this period.</EmptyState>
            ) : (
              <>
                <div style={{ width: "100%", height: 260, marginBottom: "16px" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={serviceData} margin={{ top: 10, right: 16, left: 10, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="service" tick={{ fontSize: 11, fill: "#475569" }} />
                      <YAxis tickFormatter={(v) => fmtINR(v)} tick={{ fontSize: 11, fill: "#475569" }} width={80} />
                      <Tooltip formatter={(v) => fmtINR(v)} />
                      <Bar dataKey="amountNum" radius={[8, 8, 0, 0]}>
                        {serviceData.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <Table>
                  <thead><tr><th>Service Type</th><th>Amount</th></tr></thead>
                  <tbody>
                    {serviceData.map((s, i) => (
                      <tr key={i}><td><strong>{s.service}</strong></td><td>{fmtINR(s.amount)}</td></tr>
                    ))}
                  </tbody>
                </Table>
              </>
            )}
          </Panel>
        </>
      ) : (
        <>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "12px" }}>
            <SearchInput
              placeholder="Filter bill no, IP number, user, reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Revenue Leakage (Pending / Unbilled Ward Requests)</h4>
              <ActionBtn onClick={() => exportRowsToCSV("revenue_leakage.csv", leakageRows)}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {leakageRows.length === 0 ? (
              <EmptyState>No unbilled ward request leakage found.</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>Request No</th><th>IP Number</th><th>Status</th><th>Dispatch</th><th>Items</th></tr></thead>
                <tbody>
                  {leakageRows.map((r, i) => (
                    <tr key={i}>
                      <td><strong>{r.request_no}</strong></td>
                      <td>{r.ipNumber}</td>
                      <td><StatusPill $status="amber">{r.status}</StatusPill></td>
                      <td>{r.dispatch_status}</td>
                      <td>{r.items_count}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Discounts &amp; Concessions Audit</h4>
              <ActionBtn onClick={() => exportRowsToCSV("discounts_audit.csv", discountRows)}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {discountRows.length === 0 ? (
              <EmptyState>No discount audit entries found.</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>Bill No</th><th>IP Number</th><th>Gross</th><th>Discount</th><th>%</th><th>Reason</th><th>Approver</th></tr></thead>
                <tbody>
                  {discountRows.map((r, i) => (
                    <tr key={i}>
                      <td><strong>{r.bill_no}</strong></td>
                      <td>{r.ipNumber}</td>
                      <td>{fmtINR(r.gross)}</td>
                      <td>{fmtINR(r.discount)}</td>
                      <td><StatusPill $status={Number(r.pct) > 15 ? "red" : "amber"}>{r.pct}%</StatusPill></td>
                      <td>{r.reason}</td>
                      <td>{r.approver}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Bill Changes &amp; Cancellations Audit</h4>
              <ActionBtn onClick={() => exportRowsToCSV("bill_changes_audit.csv", changeRows)}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {changeRows.length === 0 ? (
              <EmptyState>No bill edits or cancellations recorded.</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>Bill No</th><th>IP Number</th><th>Action</th><th>Amount</th><th>User</th><th>Reason</th></tr></thead>
                <tbody>
                  {changeRows.map((r, i) => (
                    <tr key={i}>
                      <td><strong>{r.bill_no}</strong></td>
                      <td>{r.ipNumber}</td>
                      <td><StatusPill $status="red">{r.action}</StatusPill></td>
                      <td>{fmtINR(r.amount)}</td>
                      <td>{r.user}</td>
                      <td>{r.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>

          {packageRows.length > 0 && (
            <Panel>
              <SectionHeader style={{ marginTop: 0 }}>
                <h4>Package vs Actual Realisation</h4>
                <ActionBtn onClick={() => exportRowsToCSV("package_vs_actual.csv", packageRows)}>
                  <Download size={14} /> Export CSV
                </ActionBtn>
              </SectionHeader>
              <Table>
                <thead><tr><th>Bill No</th><th>IP Number</th><th>Package</th><th>Package Amt</th><th>Actual Amt</th><th>Variance</th></tr></thead>
                <tbody>
                  {packageRows.map((r, i) => (
                    <tr key={i}>
                      <td><strong>{r.bill_no}</strong></td>
                      <td>{r.ipNumber}</td>
                      <td>{r.package_name || "—"}</td>
                      <td>{fmtINR(r.package_amount)}</td>
                      <td>{fmtINR(r.actual_amount)}</td>
                      <td><StatusPill $status={Number(r.variance) < 0 ? "red" : "green"}>{fmtINR(r.variance)}</StatusPill></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Panel>
          )}

          {roboticRows.length > 0 && (
            <Panel>
              <SectionHeader style={{ marginTop: 0 }}>
                <h4>Robotic Procedure Realisation</h4>
                <ActionBtn onClick={() => exportRowsToCSV("robotic_realisation.csv", roboticRows)}>
                  <Download size={14} /> Export CSV
                </ActionBtn>
              </SectionHeader>
              <Table>
                <thead><tr><th>Bill No</th><th>IP Number</th><th>Procedure</th><th>Amount</th></tr></thead>
                <tbody>
                  {roboticRows.map((r, i) => (
                    <tr key={i}>
                      <td><strong>{r.bill_no}</strong></td>
                      <td>{r.ipNumber}</td>
                      <td>{r.procedure || "Robotic Surgery"}</td>
                      <td>{fmtINR(r.amount)}</td>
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

export default ChairmanRevenueModule;
