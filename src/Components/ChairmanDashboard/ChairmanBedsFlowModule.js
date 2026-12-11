import React, { useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  BedDouble,
  Clock,
  Download,
  FileSpreadsheet,
  RefreshCw,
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
  IconBadge,
  KpiCard,
  LoadingBox,
  ModuleHeader,
  Panel,
  ProgressFill,
  ProgressTrack,
  SearchInput,
  SectionHeader,
  StatusPill,
  TabGroup,
  TabPill,
  Table,
  TileGrid,
} from "./ChairmanStyles";

const ChairmanBedsFlowModule = ({ HmsBaseUrl, mode, initialTab = "dashboard", refreshKey = 0, onBack }) => {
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
    apiRequest(`${HmsBaseUrl}chairman/beds-flow/?mode=${mode}`, "GET")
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

  const bedBoardRows = (rep.bed_board || []).filter((b) =>
    !q || [b.roomNo, b.category, b.status, b.ipNumber].some((v) => String(v ?? "").toLowerCase().includes(q))
  );
  const stuckRows = (rep.stuck_discharges || []).filter((s) =>
    !q || [s.ipNumber, s.uhid, s.roomNo, s.severity].some((v) => String(v ?? "").toLowerCase().includes(q))
  );
  const lamaRows = (rep.lama_dama || []).filter((l) =>
    !q || [l.ipNumber, l.uhid, l.reason, l.type].some((v) => String(v ?? "").toLowerCase().includes(q))
  );

  const occPct = Number(d.occupancy_pct || 0);

  return (
    <>
      <ModuleHeader>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <ActionBtn onClick={onBack}>
            <ArrowLeft size={14} /> Home
          </ActionBtn>
          <IconBadge $bg="rgba(3,105,161,0.12)" $color="#0369a1">
            <BedDouble size={18} />
          </IconBadge>
          <div>
            <h3>Beds, Census &amp; Patient Flow</h3>
            <p>Live bed occupancy, ALOS, bed turnover, before-noon &amp; stuck discharges</p>
          </div>
        </div>
        <TabGroup>
          <TabPill $active={tab === "dashboard"} onClick={() => setTab("dashboard")}>
            <BarChart3 size={14} /> Dashboard
          </TabPill>
          <TabPill $active={tab === "reports"} onClick={() => setTab("reports")}>
            <FileSpreadsheet size={14} /> Live Board &amp; Reports
          </TabPill>
        </TabGroup>
      </ModuleHeader>

      {loading ? (
        <LoadingBox>Loading live Bed Census &amp; Patient Flow...</LoadingBox>
      ) : tab === "dashboard" ? (
        <>
          <TileGrid>
            <KpiCard $status={occPct < 60 ? "red" : "green"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Occupied / Total Beds</span>
                <BedDouble size={15} color="#0369a1" />
              </div>
              <h2>{d.occupied_beds || 0} / {d.total_beds || 110} ({occPct}%)</h2>
              <ProgressTrack>
                <ProgressFill $pct={occPct} $color="linear-gradient(90deg, #0369a1, #38bdf8)" />
              </ProgressTrack>
            </KpiCard>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>ALOS (Avg Length of Stay)</span>
                <Activity size={15} color="#0f766e" />
              </div>
              <h2>{d.alos || 0} Days</h2>
            </KpiCard>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Discharges Before Noon</span>
                <Clock size={15} color="#059669" />
              </div>
              <h2>{d.discharges_before_noon_pct || 0}%</h2>
              <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "4px" }}>
                Total MTD Discharges: <strong>{d.discharges_mtd || 0}</strong> · Turnover: <strong>{d.bed_turnover || 0}x</strong>
              </div>
            </KpiCard>
            <KpiCard $status={d.stuck_discharges_count > 0 ? "red" : "green"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Stuck Discharges (&gt;3h)</span>
                <RefreshCw size={15} color={d.stuck_discharges_count > 0 ? "#dc2626" : "#059669"} />
              </div>
              <h2>{d.stuck_discharges_count || 0}</h2>
            </KpiCard>
          </TileGrid>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Room Category Occupancy</h4>
              <ActionBtn onClick={() => exportRowsToCSV("category_occupancy.csv", d.category_occupancy || [])}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {(d.category_occupancy || []).length === 0 ? (
              <EmptyState>No room category occupancy data available.</EmptyState>
            ) : (
              <>
                <div style={{ width: "100%", height: 250, marginBottom: "16px" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={d.category_occupancy || []} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="category" tick={{ fontSize: 11, fill: "#475569" }} />
                      <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="occupied" name="Occupied" fill="#0f766e" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="total" name="Total Rooms" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <Table>
                  <thead><tr><th>Category</th><th>Occupied</th><th>Total Rooms</th><th>Occupancy %</th></tr></thead>
                  <tbody>
                    {(d.category_occupancy || []).map((c, i) => {
                      const pct = c.total ? Math.round((c.occupied / c.total) * 100) : 0;
                      return (
                        <tr key={i}>
                          <td><strong>{c.category}</strong></td>
                          <td>{c.occupied}</td>
                          <td>{c.total}</td>
                          <td><StatusPill $status={pct >= 80 ? "green" : pct >= 50 ? "amber" : "red"}>{pct}%</StatusPill></td>
                        </tr>
                      );
                    })}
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
              placeholder="Search room, category, IP, UHID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Live Bed Board ({bedBoardRows.length})</h4>
              <ActionBtn onClick={() => exportRowsToCSV("live_bed_board.csv", bedBoardRows)}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {bedBoardRows.length === 0 ? (
              <EmptyState>No beds match the current filter.</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>Room No</th><th>Category</th><th>Status</th><th>IP Number</th></tr></thead>
                <tbody>
                  {bedBoardRows.map((b, i) => (
                    <tr key={i}>
                      <td><strong>{b.roomNo}</strong></td>
                      <td>{b.category}</td>
                      <td>
                        <StatusPill $status={String(b.status).toLowerCase().includes("occup") ? "amber" : "green"}>
                          {b.status}
                        </StatusPill>
                      </td>
                      <td>{b.ipNumber || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Stuck Discharges (&gt;3 Hours)</h4>
              <ActionBtn onClick={() => exportRowsToCSV("stuck_discharges.csv", stuckRows)}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {stuckRows.length === 0 ? (
              <EmptyState>No stuck discharges right now.</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>IP Number</th><th>UHID</th><th>Room</th><th>Hours Waiting</th><th>Severity</th></tr></thead>
                <tbody>
                  {stuckRows.map((s, i) => (
                    <tr key={i}>
                      <td><strong>{s.ipNumber}</strong></td>
                      <td>{s.uhid}</td>
                      <td>{s.roomNo}</td>
                      <td>{s.hours_waiting}h</td>
                      <td><StatusPill $status={s.severity}>{s.severity}</StatusPill></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>

          {lamaRows.length > 0 && (
            <Panel>
              <SectionHeader style={{ marginTop: 0 }}>
                <h4>LAMA / DAMA Discharges (MTD)</h4>
                <ActionBtn onClick={() => exportRowsToCSV("lama_dama.csv", lamaRows)}>
                  <Download size={14} /> Export CSV
                </ActionBtn>
              </SectionHeader>
              <Table>
                <thead><tr><th>IP Number</th><th>UHID</th><th>Type</th><th>Reason</th></tr></thead>
                <tbody>
                  {lamaRows.map((l, i) => (
                    <tr key={i}>
                      <td><strong>{l.ipNumber}</strong></td>
                      <td>{l.uhid}</td>
                      <td><StatusPill $status="red">{l.type || "LAMA"}</StatusPill></td>
                      <td>{l.reason || "—"}</td>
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

export default ChairmanBedsFlowModule;
