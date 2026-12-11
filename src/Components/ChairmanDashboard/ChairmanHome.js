import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BedDouble,
  Building2,
  Clock,
  CreditCard,
  FileBarChart2,
  HeartPulse,
  IndianRupee,
  Printer,
  RefreshCw,
  Settings,
  ShieldAlert,
  Stethoscope,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import apiRequest from "../../Auth/apiRequest";
import {
  ActionBtn,
  fmtINR,
  KpiCard,
  LiveBadge,
  PageShell,
  Panel,
  ProgressFill,
  ProgressTrack,
  SectionHeader,
  StatusPill,
  TargetBar,
  TargetCard,
  TileGrid,
  TopBar,
} from "./ChairmanStyles";
import ChairmanRevenueModule from "./ChairmanRevenueModule";
import ChairmanBedsFlowModule from "./ChairmanBedsFlowModule";
import ChairmanSpecialtyModule from "./ChairmanSpecialtyModule";
import ChairmanInsuranceModule from "./ChairmanInsuranceModule";
import ChairmanDoctorModule from "./ChairmanDoctorModule";
import ChairmanFinanceOpsModule from "./ChairmanFinanceOpsModule";
import ChairmanMarketingProjectsModule from "./ChairmanMarketingProjectsModule";
import ChairmanGovernanceModule from "./ChairmanGovernanceModule";

const TILE_ICONS = {
  revenue: IndianRupee,
  collections: CreditCard,
  bed_census: BedDouble,
  admissions_discharges: UserPlus,
  opd_footfall: Users,
  surgeries: Activity,
  cathlab: HeartPulse,
  emergency: AlertTriangle,
  insurance_outstanding: Building2,
  stuck_discharges: Clock,
  time_to_treatment: Stethoscope,
  critical_events: ShieldAlert,
};

const MODULE_CARDS = [
  { key: "revenue", icon: IndianRupee, color: "#0f766e", title: "Revenue & Billing", dashboard: "Gross/Net, ARPOB, Unbilled IP, Deposits", report: "Discounts, Package vs Actual, Leakage, Bill Audit" },
  { key: "beds", icon: BedDouble, color: "#0369a1", title: "Beds, Census & Flow", dashboard: "Live Bed Board, Occupancy %, Stuck Discharges", report: "ALOS, Bed Turnover, Before-Noon %, LAMA/DAMA" },
  { key: "specialty", icon: HeartPulse, color: "#be123c", title: "Specialty & Equipment", dashboard: "Cardiac, Robotic Da Vinci, OT, ICU, Lab/Rad", report: "Equipment ROI, OT Cancellations, Cathlab Log" },
  { key: "insurance", icon: Building2, color: "#7c3aed", title: "Insurance & Receivables", dashboard: "Ageing Buckets, 90+ Alert, Pre-auth & Queries", report: "Payer Realisation %, Under-Query Ageing, DSO" },
  { key: "doctors", icon: Stethoscope, color: "#0d9488", title: "Doctors & Referrals", dashboard: "Consultant Summary, OPD-to-IP %, Dormant 60d", report: "Doctor Scorecard, Incentive & Referrer ROI" },
  { key: "finance_ops", icon: FileBarChart2, color: "#b45309", title: "Costs, Inventory & NABH", dashboard: "Monthly P&L, Stock Value, 90d Expiry, Licences", report: "Expiring 90d Items, Licence Alerts, Complaints" },
  { key: "growth", icon: TrendingUp, color: "#1d4ed8", title: "Marketing, Investor & Projects", dashboard: "Patient Funnel, Catchment, Expansion Cards", report: "5-Year History Pack & Daily Data Quality" },
  { key: "governance", icon: Settings, color: "#334155", title: "Targets & Data Dictionary", dashboard: "Live Alert Feed (11 Rules)", report: "Target Master & Metric Formula Dictionary" },
];

const ChairmanHome = () => {
  const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;
  const [mode, setMode] = useState("fy");
  const [unit, setUnit] = useState("ALL");
  const [activeModule, setActiveModule] = useState("home");
  const [initialTab, setInitialTab] = useState("dashboard");
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await apiRequest(
        `${HmsBaseUrl}chairman/home-snapshot/?mode=${mode}&unit=${unit}`,
        "GET"
      );
      if (res?.success) {
        setSnapshot(res.data?.tiles ? res.data : res);
      } else if (res?.error) {
        setErrorMsg(res.error);
      }
    } catch (e) {
      console.error("Failed loading Chairman snapshot:", e);
      setErrorMsg("Unable to sync live hospital data.");
    } finally {
      setLoading(false);
    }
  }, [HmsBaseUrl, mode, unit]);

  useEffect(() => {
    loadSnapshot();
  }, [loadSnapshot]);

  const openModule = (modKey, tab = "dashboard") => {
    setInitialTab(tab);
    setActiveModule(modKey);
  };

  const bar = snapshot?.annual_target_bar || {};
  const tiles = snapshot?.tiles || [];

  const revPct = bar.annual_revenue_target ? Math.round((Number(bar.ytd_revenue || 0) / bar.annual_revenue_target) * 100) : 0;
  const patPct = bar.annual_pat_target ? Math.round((Number(bar.ytd_pat || 0) / bar.annual_pat_target) * 100) : 0;
  const runPct = bar.monthly_revenue_target ? Math.round((Number(bar.monthly_run_rate || 0) / bar.monthly_revenue_target) * 100) : 0;

  const renderActiveModule = () => {
    const props = {
      key: `${activeModule}-${initialTab}-${refreshKey}`,
      HmsBaseUrl,
      mode,
      initialTab,
      refreshKey,
      onBack: () => setActiveModule("home"),
    };
    switch (activeModule) {
      case "revenue":
        return <ChairmanRevenueModule {...props} />;
      case "beds":
        return <ChairmanBedsFlowModule {...props} />;
      case "specialty":
        return <ChairmanSpecialtyModule {...props} />;
      case "insurance":
        return <ChairmanInsuranceModule {...props} />;
      case "doctors":
        return <ChairmanDoctorModule {...props} />;
      case "finance_ops":
        return <ChairmanFinanceOpsModule {...props} />;
      case "growth":
        return <ChairmanMarketingProjectsModule {...props} />;
      case "governance":
        return <ChairmanGovernanceModule {...props} />;
      default:
        return null;
    }
  };

  return (
    <PageShell>
      <TopBar>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "1.3rem", fontWeight: 800, letterSpacing: "-0.3px" }}>
              Shanmuga Hospital — Chairman's Command
            </span>
            <LiveBadge>LIVE</LiveBadge>
          </div>
          <div style={{ fontSize: "0.8rem", opacity: 0.85, marginTop: "4px" }}>
            As of {snapshot?.as_of || "Today"} · {mode === "fy" ? "Financial Year (Apr–Mar)" : "Calendar Year"}
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            style={{
              padding: "7px 12px",
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.25)",
              background: "rgba(255,255,255,0.14)",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.8rem",
            }}
          >
            <option value="ALL" style={{ color: "#0f172a" }}>All Units (Salem + Expansion)</option>
            <option value="SALEM" style={{ color: "#0f172a" }}>Salem Main Hospital</option>
          </select>
          <ActionBtn onClick={() => setMode(mode === "fy" ? "calendar" : "fy")}>
            {mode === "fy" ? "Calendar View" : "FY (Apr–Mar)"}
          </ActionBtn>
          <ActionBtn onClick={() => openModule("governance", "dashboard")}>
            <Settings size={14} /> Targets &amp; Rules
          </ActionBtn>
          <ActionBtn onClick={() => window.print()}>
            <Printer size={14} /> Print / PDF
          </ActionBtn>
          <ActionBtn
            $primary
            onClick={() => {
              loadSnapshot();
              setRefreshKey((k) => k + 1);
            }}
          >
            <RefreshCw size={14} /> Refresh
          </ActionBtn>
        </div>
      </TopBar>

      {errorMsg && (
        <div
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#b91c1c",
            padding: "10px 14px",
            borderRadius: "12px",
            fontSize: "0.83rem",
            fontWeight: 600,
            marginBottom: "16px",
          }}
        >
          {errorMsg}
        </div>
      )}

      {activeModule !== "home" ? (
        <>
          <div
            style={{
              display: "flex",
              gap: "6px",
              flexWrap: "wrap",
              marginBottom: "14px",
              background: "#ffffff",
              padding: "8px 10px",
              borderRadius: "14px",
              border: "1px solid #e2e8f0",
            }}
          >
            <ActionBtn
              $primary={activeModule === "home"}
              onClick={() => setActiveModule("home")}
              style={{ padding: "5px 11px", fontSize: "0.75rem" }}
            >
              Overview
            </ActionBtn>
            {MODULE_CARDS.map((m) => {
              const ModIcon = m.icon;
              const isAct = activeModule === m.key;
              return (
                <ActionBtn
                  key={m.key}
                  $primary={isAct}
                  onClick={() => openModule(m.key, initialTab)}
                  style={{ padding: "5px 11px", fontSize: "0.75rem" }}
                >
                  <ModIcon size={13} /> {m.title}
                </ActionBtn>
              );
            })}
          </div>
          {renderActiveModule()}
        </>
      ) : (
        <>
          {/* Annual Target Bar */}
          <TargetBar>
            <TargetCard>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.73rem", color: "#64748b", fontWeight: 800, letterSpacing: "0.4px" }}>YTD REVENUE VS ₹80 CR</span>
                <StatusPill $status={revPct >= 80 ? "green" : revPct >= 50 ? "amber" : "red"}>{revPct}%</StatusPill>
              </div>
              <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0f766e", marginTop: "6px", fontVariantNumeric: "tabular-nums" }}>
                {fmtINR(bar.ytd_revenue)} <span style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: 600 }}>/ {fmtINR(bar.annual_revenue_target || 800000000)}</span>
              </div>
              <ProgressTrack><ProgressFill $pct={revPct} $color="linear-gradient(90deg, #0f766e, #14b8a6)" /></ProgressTrack>
            </TargetCard>

            <TargetCard>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.73rem", color: "#64748b", fontWeight: 800, letterSpacing: "0.4px" }}>YTD NET PROFIT VS ₹12 CR</span>
                <StatusPill $status={patPct >= 80 ? "green" : patPct >= 50 ? "amber" : "red"}>{patPct}%</StatusPill>
              </div>
              <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0369a1", marginTop: "6px", fontVariantNumeric: "tabular-nums" }}>
                {fmtINR(bar.ytd_pat)} <span style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: 600 }}>/ {fmtINR(bar.annual_pat_target || 120000000)}</span>
              </div>
              <ProgressTrack><ProgressFill $pct={patPct} $color="linear-gradient(90deg, #0369a1, #38bdf8)" /></ProgressTrack>
            </TargetCard>

            <TargetCard>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.73rem", color: "#64748b", fontWeight: 800, letterSpacing: "0.4px" }}>MONTHLY RUN-RATE VS ₹6 CR</span>
                <StatusPill $status={runPct >= 85 ? "green" : runPct >= 60 ? "amber" : "red"}>{runPct}%</StatusPill>
              </div>
              <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#6d28d9", marginTop: "6px", fontVariantNumeric: "tabular-nums" }}>
                {fmtINR(bar.monthly_run_rate)} <span style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: 600 }}>/ {fmtINR(bar.monthly_revenue_target || 60000000)}</span>
              </div>
              <ProgressTrack><ProgressFill $pct={runPct} $color="linear-gradient(90deg, #6d28d9, #a78bfa)" /></ProgressTrack>
            </TargetCard>
          </TargetBar>

          {/* 12 Daily Snapshot Tiles */}
          <SectionHeader>
            <h3>Chairman's Daily Snapshot (12 Live KPIs)</h3>
            {loading && <span style={{ fontSize: "0.8rem", color: "#0f766e", fontWeight: 600 }}>Syncing live hospital data...</span>}
          </SectionHeader>
          <TileGrid>
            {tiles.map((t) => {
              const IconComp = TILE_ICONS[t.id] || Activity;
              return (
                <KpiCard key={t.id} $status={t.status} onClick={() => openModule(t.module, "dashboard")}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "7px", fontWeight: 800, fontSize: "0.84rem", color: "#334155" }}>
                      <IconComp size={15} color="#0f766e" />
                      {t.title}
                    </span>
                    <StatusPill $status={t.status}>{t.status}</StatusPill>
                  </div>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#0f172a", fontVariantNumeric: "tabular-nums" }}>
                    {t.is_currency ? fmtINR(t.today) : t.today}
                  </div>
                  <div style={{ fontSize: "0.76rem", color: "#475569", marginTop: "4px", minHeight: "18px" }}>{t.subtitle}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px", fontSize: "0.71rem", color: "#64748b", marginTop: "10px", background: "#f8fafc", padding: "6px 8px", borderRadius: "8px" }}>
                    <div>MTD <strong style={{ color: "#0f172a", display: "block" }}>{t.is_currency ? fmtINR(t.mtd) : t.mtd}</strong></div>
                    <div>YTD <strong style={{ color: "#0f172a", display: "block" }}>{t.is_currency ? fmtINR(t.ytd) : t.ytd}</strong></div>
                    <div>LY <strong style={{ color: "#0f172a", display: "block" }}>{t.is_currency ? fmtINR(t.ly_mtd) : t.ly_mtd}</strong></div>
                  </div>
                </KpiCard>
              );
            })}
          </TileGrid>

          {/* Dashboard vs Reports Hub Cards */}
          <SectionHeader>
            <h3>Modules — Dashboard Cards vs. Audit Reports</h3>
          </SectionHeader>
          <TileGrid>
            {MODULE_CARDS.map((m) => {
              const ModIcon = m.icon;
              return (
                <Panel key={m.key} style={{ marginBottom: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", transition: "transform 0.15s ease" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                      <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: `${m.color}15`, color: m.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <ModIcon size={18} />
                      </div>
                      <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#0f172a" }}>{m.title}</div>
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#334155", marginBottom: "6px", background: "#f0fdfa", padding: "6px 9px", borderRadius: "8px", border: "1px solid #ccfbf1" }}>
                      <strong style={{ color: "#0f766e" }}>Dashboard:</strong> {m.dashboard}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#475569", marginBottom: "14px", background: "#f8fafc", padding: "6px 9px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                      <strong style={{ color: "#334155" }}>Reports:</strong> {m.report}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <ActionBtn $primary style={{ flex: 1, justifyContent: "center" }} onClick={() => openModule(m.key, "dashboard")}>Dashboard</ActionBtn>
                    <ActionBtn style={{ flex: 1, justifyContent: "center" }} onClick={() => openModule(m.key, "reports")}>Reports</ActionBtn>
                  </div>
                </Panel>
              );
            })}
          </TileGrid>
        </>
      )}
    </PageShell>
  );
};

export default ChairmanHome;
