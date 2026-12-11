import React, { useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Cpu,
  Download,
  FileSpreadsheet,
  FlaskConical,
  HeartPulse,
  Scan,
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
  SectionHeader,
  StatusPill,
  TabGroup,
  TabPill,
  Table,
  TileGrid,
} from "./ChairmanStyles";

const COLORS = ["#be123c", "#0f766e", "#0284c7", "#7c3aed", "#d97706"];

const ChairmanSpecialtyModule = ({ HmsBaseUrl, mode, initialTab = "dashboard", refreshKey = 0, onBack }) => {
  const [tab, setTab] = useState(initialTab);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`${HmsBaseUrl}chairman/specialty/?mode=${mode}`, "GET")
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

  return (
    <>
      <ModuleHeader>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <ActionBtn onClick={onBack}>
            <ArrowLeft size={14} /> Home
          </ActionBtn>
          <IconBadge $bg="rgba(190,18,60,0.12)" $color="#be123c">
            <HeartPulse size={18} />
          </IconBadge>
          <div>
            <h3>Specialty Service Lines &amp; Equipment ROI</h3>
            <p>Cardiac Cathlab, Da Vinci Robotic, OT surgeries, Lab &amp; Radiology modalities</p>
          </div>
        </div>
        <TabGroup>
          <TabPill $active={tab === "dashboard"} onClick={() => setTab("dashboard")}>
            <BarChart3 size={14} /> Dashboard
          </TabPill>
          <TabPill $active={tab === "reports"} onClick={() => setTab("reports")}>
            <FileSpreadsheet size={14} /> Equipment &amp; Logs
          </TabPill>
        </TabGroup>
      </ModuleHeader>

      {loading ? (
        <LoadingBox>Loading Specialty &amp; Equipment metrics...</LoadingBox>
      ) : tab === "dashboard" ? (
        <>
          <TileGrid>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>OT Surgeries Done (MTD)</span>
                <Activity size={15} color="#0f766e" />
              </div>
              <h2>{d.ot_done_mtd || 0}</h2>
              <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "4px" }}>
                Cancelled: <strong>{d.ot_cancelled_mtd || 0}</strong>
              </div>
            </KpiCard>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Da Vinci Robotic Cases</span>
                <Cpu size={15} color="#7c3aed" />
              </div>
              <h2>{d.robotic_cases_mtd || 0}</h2>
            </KpiCard>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Cathlab Procedures</span>
                <HeartPulse size={15} color="#be123c" />
              </div>
              <h2>{d.cathlab_cases_mtd || 0}</h2>
            </KpiCard>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Lab Revenue (MTD)</span>
                <FlaskConical size={15} color="#0284c7" />
              </div>
              <h2>{fmtINR(d.lab_revenue_mtd)}</h2>
              <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "4px" }}>
                Bills: <strong>{d.lab_bills_mtd || 0}</strong>
              </div>
            </KpiCard>
            <KpiCard $status="green">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>Radiology Revenue (MTD)</span>
                <Scan size={15} color="#0f766e" />
              </div>
              <h2>{fmtINR(d.radiology_revenue_mtd)}</h2>
              <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "4px" }}>
                Bills: <strong>{d.radiology_bills_mtd || 0}</strong>
              </div>
            </KpiCard>
          </TileGrid>

          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Radiology Modality Breakdown</h4>
              <ActionBtn onClick={() => exportRowsToCSV("radiology_modalities.csv", d.radiology_modalities || [])}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {(d.radiology_modalities || []).length === 0 ? (
              <EmptyState>No radiology modality activity recorded.</EmptyState>
            ) : (
              <>
                <div style={{ width: "100%", height: 240, marginBottom: "16px" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={d.radiology_modalities || []} margin={{ top: 10, right: 16, left: 10, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="modality" tick={{ fontSize: 11, fill: "#475569" }} />
                      <YAxis tickFormatter={(v) => fmtINR(v)} tick={{ fontSize: 11, fill: "#475569" }} width={80} />
                      <Tooltip formatter={(v) => fmtINR(v)} />
                      <Bar dataKey="revenue" name="Revenue" radius={[8, 8, 0, 0]}>
                        {(d.radiology_modalities || []).map((_, idx) => (
                          <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <Table>
                  <thead><tr><th>Modality</th><th>Scan Count</th><th>Revenue</th></tr></thead>
                  <tbody>
                    {(d.radiology_modalities || []).map((m, i) => (
                      <tr key={i}><td><strong>{m.modality}</strong></td><td>{m.count}</td><td>{fmtINR(m.revenue)}</td></tr>
                    ))}
                  </tbody>
                </Table>
              </>
            )}
          </Panel>
        </>
      ) : (
        <>
          <Panel>
            <SectionHeader style={{ marginTop: 0 }}>
              <h4>Equipment ROI Tracker (Robot, Cathlab, CT, MRI)</h4>
              <ActionBtn onClick={() => exportRowsToCSV("equipment_roi.csv", rep.equipment_roi || [])}>
                <Download size={14} /> Export CSV
              </ActionBtn>
            </SectionHeader>
            {(rep.equipment_roi || []).length === 0 ? (
              <EmptyState>No equipment ROI entries configured.</EmptyState>
            ) : (
              <Table>
                <thead><tr><th>Equipment</th><th>Capex Cost</th><th>Monthly Revenue</th><th>Running Cost</th><th>Downtime (hrs)</th></tr></thead>
                <tbody>
                  {(rep.equipment_roi || []).map((e, i) => (
                    <tr key={i}>
                      <td><strong>{e.name}</strong></td>
                      <td>{fmtINR(e.capex)}</td>
                      <td>{fmtINR(e.monthly_revenue)}</td>
                      <td>{fmtINR(e.running_cost)}</td>
                      <td><StatusPill $status={Number(e.downtime_hrs) > 10 ? "red" : "green"}>{e.downtime_hrs} hrs</StatusPill></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>

          {(rep.ot_cancellations || []).length > 0 && (
            <Panel>
              <SectionHeader style={{ marginTop: 0 }}>
                <h4>OT Cancellations Log</h4>
                <ActionBtn onClick={() => exportRowsToCSV("ot_cancellations.csv", rep.ot_cancellations || [])}>
                  <Download size={14} /> Export CSV
                </ActionBtn>
              </SectionHeader>
              <Table>
                <thead><tr><th>OT / Procedure</th><th>Patient / IP</th><th>Reason</th></tr></thead>
                <tbody>
                  {(rep.ot_cancellations || []).map((c, i) => (
                    <tr key={i}>
                      <td><strong>{c.procedure || c.surgery_name || "OT Case"}</strong></td>
                      <td>{c.ipNumber || c.uhid || "—"}</td>
                      <td>{c.reason || c.remarks || "Cancelled"}</td>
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

export default ChairmanSpecialtyModule;
