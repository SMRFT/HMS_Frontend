import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Download,
  FileBarChart2,
  FileSpreadsheet,
  Package,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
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

const ChairmanFinanceOpsModule = ({ HmsBaseUrl, mode, initialTab = "dashboard", refreshKey = 0, onBack }) => {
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
    apiRequest(`${HmsBaseUrl}chairman/finance-ops/?mode=${mode}`, "GET")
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
  const pl = d.monthly_pl || {};
  const q = search.trim().toLowerCase();

  const licenceRows = (rep.licences_alerts || []).filter((l) =>
    !q || String(l.licence ?? "").toLowerCase().includes(q)
  );
  const expiryRows = (rep.expiring_90d_items || []).filter((it) =>
    !q || [it.item_id, it.batch, it.outlet].some((v) => String(v ?? "").toLowerCase().includes(q))
  );
  const complaintRows = (rep.open_complaints || []).filter((c) =>
    !q || [c.subject, c.department, c.uhid, c.status].some((v) => String(v ?? "").toLowerCase().includes(q))
  );

  return (
    <>
      <ModuleHeader>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <ActionBtn onClick={onBack}>
            <ArrowLeft size={14} /> Home
          </ActionBtn>
          <IconBadge $bg="rgba(180,83,9,0.12)" $color="#b45309">
            <FileBarChart2 size={18} />
          </IconBadge>
          <div>
            <h3>Costs, Inventory, NABH Quality &amp; Licences</h3>
            <p>Pharmacy valuation, 90-day expiry batches, statutory licences &amp; complaints</p>
          </div>
        </div>
        <TabGroup>
          <TabPill $active={tab === "dashboard"} onClick={() => setTab("dashboard")}>
            <BarChart3 size={14} /> Dashboard
          </TabPill>
          <TabPill $active={tab === "reports"} onClick={() => setTab("reports")}>
            <FileSpreadsheet size={14} /> Expiry &amp; Compliance Reports
          </TabPill>
        </TabGroup>
      </ModuleHeader>

      {loading ? (
        <LoadingBox>Loading Inventory, NABH &amp; Compliance data...</LoadingBox>
      ) : tab === "dashboard" ? (
        <>
          <TileGrid>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Pharmacy Stock Value</span>
                <Package size={15} color="#0f766e" />
              </div>
              <h2>{fmtINR(d.pharmacy_stock_value)}</h2>
            </KpiCard>
            <KpiCard $status={d.pharmacy_expiring_90d_count > 0 ? "amber" : "green"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Items Expiring in 90 Days</span>
                <AlertTriangle size={15} color="#d97706" />
              </div>
              <h2>{d.pharmacy_expiring_90d_count || 0}</h2>
            </KpiCard>
            <KpiCard $status={d.pharmacy_stockouts_count > 0 ? "amber" : "green"}>
              <div>Zero-Stock Batches</div>
              <h2>{d.pharmacy_stockouts_count || 0}</h2>
            </KpiCard>
            <KpiCard $status={d.licences_expiring_90d > 0 ? "red" : "green"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Licences Expiring (&lt;=90d)</span>
                <ShieldCheck size={15} color={d.licences_expiring_90d > 0 ? "#dc2626" : "#059669"} />
              </div>
              <h2>{d.licences_expiring_90d || 0}</h2>
            </KpiCard>
            <KpiCard $status={d.open_complaints_count > 0 ? "red" : "green"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Open Patient Complaints</span>
                <ShieldAlert size={15} color={d.open_complaints_count > 0 ? "#dc2626" : "#059669"} />
              </div>
              <h2>{d.open_complaints_count || 0}</h2>
            </KpiCard>
          </TileGrid>

          {Object.keys(pl).length > 0 && (
            <Panel>
              <h4>Monthly P&amp;L Snapshot</h4>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                {Object.entries(pl).map(([k, v]) => (
                  <div key={k} style={{ background: "#f8fafc", padding: "10px 12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                    <div style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>{k.replace(/_/g, " ")}</div>
                    <div style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", marginTop: "4px" }}>
                      {typeof v === "number" ? fmtINR(v) : String(v ?? "—")}
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </>
      ) : (
        <>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "12px" }}>
            <SearchInput
              placeholder="Filter licence, item, batch, outlet..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Licence &amp; Renewal Alerts (90 / 30 / 7 Days)</h4>
              <ActionBtn onClick={() => exportRowsToCSV("licence_alerts.csv", licenceRows)}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {licenceRows.length === 0 ? (
              <EmptyState>All statutory licences are current (no renewals within 90 days).</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>Licence</th><th>Expiry Date</th><th>Days Left</th><th>Severity</th></tr></thead>
                <tbody>
                  {licenceRows.map((l, i) => (
                    <tr key={i}>
                      <td><strong>{l.licence}</strong></td>
                      <td>{l.expiry_date}</td>
                      <td>{l.days_left}</td>
                      <td><StatusPill $status={l.severity}>{l.severity}</StatusPill></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Pharmacy Batches Expiring in 90 Days ({expiryRows.length})</h4>
              <ActionBtn onClick={() => exportRowsToCSV("expiring_90d.csv", expiryRows)}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {expiryRows.length === 0 ? (
              <EmptyState>No pharmacy batches expiring in the next 90 days.</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>Item ID</th><th>Batch</th><th>Outlet</th><th>Expiry</th><th>Avail Qty</th></tr></thead>
                <tbody>
                  {expiryRows.map((it, i) => (
                    <tr key={i}><td><strong>{it.item_id}</strong></td><td>{it.batch}</td><td>{it.outlet}</td><td>{it.expiry}</td><td>{it.qty}</td></tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>

          {complaintRows.length > 0 && (
            <Panel>
              <SectionHeader style={{ marginTop: 0 }}>
                <h4>Open Patient Complaints / NABH Quality</h4>
                <ActionBtn onClick={() => exportRowsToCSV("open_complaints.csv", complaintRows)}>
                  <Download size={14} /> Export CSV
                </ActionBtn>
              </SectionHeader>
              <Table>
                <thead><tr><th>UHID / Ref</th><th>Department</th><th>Subject</th><th>Status</th></tr></thead>
                <tbody>
                  {complaintRows.map((c, i) => (
                    <tr key={i}>
                      <td><strong>{c.uhid || c.complaint_id || "—"}</strong></td>
                      <td>{c.department || "—"}</td>
                      <td>{c.subject || c.remarks || "—"}</td>
                      <td><StatusPill $status="red">{c.status || "Open"}</StatusPill></td>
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

export default ChairmanFinanceOpsModule;
