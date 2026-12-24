import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import SummaryHead from "../Images/SummaryHead.png";
import apiRequest from "../../Auth/apiRequest";

const Hmsbaseurl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

// ─── helpers ────────────────────────────────────────────────
const fmt = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const monthAgo = () => {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
};

// ─── Print stylesheet injected once ─────────────────────────
const PRINT_STYLES = `
  @media print {
    html, body {
      height: auto !important;
      overflow: visible !important;
      background: #fff !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body * { visibility: hidden !important; }
    .dds-modal-overlay {
      position: static !important;
      inset: auto !important;
      overflow: visible !important;
      height: auto !important;
      background: #fff !important;
      padding: 0 !important;
      display: block !important;
    }
    .dds-modal-card {
      box-shadow: none !important;
      border-radius: 0 !important;
      max-width: none !important;
      display: block !important;
    }
    .dds-no-print { display: none !important; }
    #dds-print-area, #dds-print-area * { visibility: visible !important; }
    #dds-print-area {
      position: static !important;
      inset: auto !important;
      width: 100% !important;
      height: auto !important;
      overflow: visible !important;
      background: #fff !important;
      padding: 0 !important;
    }
    @page { size: A4; margin: 12mm; }
  }
`;

export default function PrintDialysisDischargeSummary() {
  const navigate = useNavigate();
  const [fromDate, setFromDate] = useState(today());
  const [toDate, setToDate] = useState(today());
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [printRecord, setPrintRecord] = useState(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [toast, setToast] = useState(null);
  const printRef = useRef(null);

  // inject print styles once
  useEffect(() => {
    const tag = document.createElement("style");
    tag.id = "dds-print-style-tag";
    tag.innerHTML = PRINT_STYLES;
    document.head.appendChild(tag);
    return () => document.head.removeChild(tag);
  }, []);

  // auto-fetch today's records on mount
  useEffect(() => {
    fetchRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchRecords = async () => {
    if (!fromDate || !toDate) {
      showToast("Please select both From and To dates.", "error");
      return;
    }
    setLoading(true);
    setError(null);
    setRecords([]);
    try {
      const res = await apiRequest(
        `${Hmsbaseurl}Print_dialysis_dischargesummary/?from_date=${fromDate}&to_date=${toDate}`,
        "GET"
      );
      const body = res?.data || res;
      const list = Array.isArray(body?.data) ? body.data : Array.isArray(body) ? body : [];
      setRecords(list);
      if (list.length === 0) showToast("No records found for the selected date range.", "info");
    } catch (err) {
      setError(err?.message || "Failed to fetch records.");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = (record) => {
    setPrintRecord(record);
    setShowPrintModal(true);
  };

  const handleEdit = (record) => {
    navigate("/DialysisDischargeSummary", { state: { editRecord: record } });
  };

  const handleModalPrint = () => {
    const el = printRef.current;
    if (!el) {
      window.print();
      return;
    }
    const win = window.open("", "", "width=960,height=750");
    if (!win) {
      window.print();
      return;
    }
    const compStyleEl = document.getElementById("dds-component-styles");
    const previewStyleEl = document.getElementById("dds-summary-preview-styles");
    const rawCss = [
      compStyleEl ? compStyleEl.innerHTML.replace(/@import[^;]+;/g, "") : "",
      previewStyleEl ? previewStyleEl.innerHTML : "",
    ].join("\n");
    const stylesHtml = rawCss ? `<style>${rawCss}</style>` : "";

    win.document.open();
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Dialysis Discharge Summary</title>
          ${stylesHtml}
          <style>
            @page { size: A4; margin: 12mm; }
            * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; font-family: 'DM Sans','Segoe UI',sans-serif; height: auto !important; overflow: visible !important; }
            #dds-print-area { display: block !important; position: static !important; width: 100% !important; height: auto !important; overflow: visible !important; padding: 0 !important; }
            .dds-sp-page-scaler { width: 100% !important; height: auto !important; }
            .dds-sp-preview-page { width: 100% !important; box-shadow: none !important; transform: none !important; }
            .rpt-card { overflow: visible !important; }
            .rpt-card-body, .rpt-card-body > div { overflow: visible !important; }
            table { page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
            thead { display: table-header-group; }
          </style>
        </head>
        <body>
          <table style="width: 100%; border-collapse: collapse;">
            <tbody>
              <tr>
                <td style="padding: 0;">
                  <div id="dds-print-area" class="active">${el.innerHTML}</div>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td style="padding: 0;">
                  <div class="dds-sp-footer">
                    <div>In case of Emergency contact 0427 - 2706666 in Casualty OP</div>
                    <div>அவசர உதவிக்கு அழைக்கவும் : 0427 - 2706666</div>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.onafterprint = () => {

      try { win.close(); } catch (e) {}

    };
    win.requestAnimationFrame(() => {
      setTimeout(() => {
        win.print();
      }, 150);
    });
  };

  const handleCloseModal = () => {
    setShowPrintModal(false);
    setPrintRecord(null);
  };

  useEffect(() => {
    if (!showPrintModal) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") handleCloseModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showPrintModal]);

  return (
    <div style={{ fontFamily: "'DM Sans','Segoe UI',sans-serif", minHeight: "100vh", background: "#f0f4f8" }}>
      <style id="dds-component-styles">{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }

        /* ── inputs ── */
        .p-input {
          padding: 9px 12px;
          border: 1.5px solid #d1d9e6;
          border-radius: 8px;
          font-size: 13.5px;
          font-family: inherit;
          color: #1a2233;
          background: #fff;
          outline: none;
          transition: border-color .18s, box-shadow .18s;
        }
        .p-input:focus { border-color: #0d9488; box-shadow: 0 0 0 3px rgba(13,148,136,.13); }
        .p-label {
          display: block;
          font-size: 11.5px;
          font-weight: 700;
          color: #6b7a99;
          letter-spacing: .04em;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        /* ── search btn ── */
        .btn-search {
          padding: 10px 24px;
          background: linear-gradient(135deg, #0f766e 0%, #0d9488 55%, #14b8a6 100%);
          color: #fff;
          border: none;
          border-radius: 9px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: opacity .18s, transform .12s;
          box-shadow: 0 4px 14px rgba(13,148,136,.3);
          align-self: flex-end;
        }
        .btn-search:hover:not(:disabled) { opacity: .92; transform: translateY(-1px); }
        .btn-search:disabled { opacity: .6; cursor: not-allowed; }

        /* ── print / view / edit btns ── */
        .action-btns { display: flex; align-items: center; gap: 6px; flex-wrap: nowrap; }
        .btn-print {
          padding: 6px 12px;
          background: linear-gradient(135deg, #0f766e 0%, #0d9488 55%, #14b8a6 100%);
          color: #fff;
          border: none;
          border-radius: 7px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          transition: opacity .15s;
          box-shadow: 0 2px 8px rgba(13,148,136,.28);
          white-space: nowrap;
        }
        .btn-view {
          padding: 6px 12px;
          background: #eff6ff;
          color: #1d4ed8;
          border: 1px solid #bfdbfe;
          border-radius: 7px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          transition: all .15s;
          white-space: nowrap;
        }
        .btn-view:hover { background: #dbeafe; }
        .btn-edit {
          padding: 6px 12px;
          background: #fffbeb;
          color: #b45309;
          border: 1px solid #fde68a;
          border-radius: 7px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          transition: all .15s;
          white-space: nowrap;
        }
        .btn-edit:hover { background: #fef3c7; }
        .btn-print:hover { opacity: .88; }

        /* ── table ── */
        .rec-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
        .rec-table th {
          background: #f0f9f8;
          color: #0f766e;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .06em;
          text-transform: uppercase;
          padding: 11px 14px;
          text-align: left;
          border-bottom: 2px solid #ccede9;
        }
        .rec-table td {
          padding: 12px 14px;
          border-bottom: 1px solid #f0f4f8;
          color: #334155;
          vertical-align: middle;
        }
        .rec-table tr:last-child td { border-bottom: none; }
        .rec-table tr:hover td { background: #f7fffe; }

        /* ── badge ── */
        .badge {
          display: inline-block;
          padding: 2px 9px;
          border-radius: 20px;
          font-size: 11.5px;
          font-weight: 700;
          background: #e0f7f5;
          color: #0f766e;
        }

        /* ── toast ── */
        .toast {
          position: fixed;
          top: 24px; right: 24px;
          padding: 13px 20px;
          border-radius: 10px;
          font-size: 13.5px;
          font-weight: 600;
          color: #fff;
          z-index: 9999;
          box-shadow: 0 4px 20px rgba(0,0,0,.15);
          animation: slideUp .22s ease;
        }
        @keyframes slideUp {
          from { transform: translateY(-14px); opacity: 0; }
          to   { transform: translateY(0);     opacity: 1; }
        }

        /* ── spinner ── */
        .spin {
          width: 16px; height: 16px;
          border: 2.5px solid rgba(255,255,255,.35);
          border-top-color: #fff;
          border-radius: 50%;
          animation: rotate .65s linear infinite;
          display: inline-block;
        }
        @keyframes rotate { to { transform: rotate(360deg); } }

        /* ─────────────────────────────────────────────
           PRINT REPORT STYLES
        ───────────────────────────────────────────── */
        .rpt-page {
          background: #fff;
          padding: 28px 32px;
          font-family: 'DM Sans', 'Segoe UI', sans-serif;
          color: #0f172a;
          font-size: 12px;
          line-height: 1.55;
          max-width: 860px;
          margin: 0 auto;
        }

        /* header band */
        .rpt-header {
          background: linear-gradient(135deg, #0f766e 0%, #0d9488 55%, #14b8a6 100%);
          border-radius: 12px;
          padding: 20px 26px;
          color: #fff;
          margin-bottom: 22px;
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .rpt-header-icon {
          width: 48px; height: 48px;
          border-radius: 10px;
          background: rgba(255,255,255,.18);
          display: flex; align-items: center; justify-content: center;
          font-size: 26px;
          flex-shrink: 0;
        }
        .rpt-dept {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: rgba(255,255,255,.7);
          margin-bottom: 3px;
        }
        .rpt-title { font-size: 20px; font-weight: 700; }

        /* patient info card */
        .rpt-card {
          border: 1.5px solid #e2e8f0;
          border-radius: 10px;
          overflow: hidden;
          margin-bottom: 18px;
        }
        .rpt-card-head {
          background: linear-gradient(90deg, #0f766e, #14b8a6);
          color: #fff;
          padding: 9px 16px;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: .04em;
          text-transform: uppercase;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .rpt-card-body { padding: 16px; }

        .rpt-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 28px; }
        .rpt-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px 20px; }
        .rpt-field { margin-bottom: 4px; }
        .rpt-field-label {
          font-size: 10px;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: .06em;
        }
        .rpt-field-value { font-size: 13px; font-weight: 600; color: #0f172a; margin-top: 1px; }

        /* tables inside report */
        .rpt-table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 4px; }
        .rpt-table th {
          background: #f0f9f8;
          color: #0f766e;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: .05em;
          padding: 8px 10px;
          text-align: left;
          border: 1px solid #ccede9;
        }
        .rpt-table td {
          padding: 7px 10px;
          border: 1px solid #e8f4f3;
          color: #1e293b;
          vertical-align: top;
        }
        .rpt-table tr:nth-child(even) td { background: #f7fffe; }

        /* advice list */
        .rpt-advice-list { padding-left: 0; list-style: none; margin-top: 4px; }
        .rpt-advice-list li {
          padding: 5px 0 5px 20px;
          position: relative;
          border-bottom: 1px dashed #e2e8f0;
          font-size: 12.5px;
          color: #1e293b;
        }
        .rpt-advice-list li:last-child { border-bottom: none; }
        .rpt-advice-list li::before {
          content: "✦";
          position: absolute;
          left: 0;
          color: #0d9488;
          font-size: 10px;
          top: 7px;
        }

        /* footer */
        .rpt-footer {
          margin-top: 28px;
          padding-top: 16px;
          border-top: 1.5px solid #e2e8f0;
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: #94a3b8;
        }
        .rpt-sig-line {
          border-top: 1.5px solid #334155;
          width: 160px;
          padding-top: 5px;
          font-size: 11px;
          font-weight: 600;
          color: #334155;
          text-align: center;
        }

        /* screen-only: hide print area from normal view until needed */
        #dds-print-area { display: none; }
        #dds-print-area.active { display: block; }

        @media (max-width: 700px) {
          .rpt-grid-2, .rpt-grid-3 { grid-template-columns: 1fr 1fr; }
        }
      `}</style>

      {/* ── Header ── */}
      <div style={{ background: "linear-gradient(135deg, #0f766e 0%, #0d9488 55%, #14b8a6 100%)", padding: "26px 32px 22px", color: "#fff" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, background: "rgba(255,255,255,.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🖨️</div>
          <div>
            <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase", color: "rgba(255,255,255,.65)", marginBottom: 2 }}>Nephrology Department</div>
            <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-.01em" }}>Dialysis Discharge — Print Records</h1>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 20px" }}>

        {/* ── Filter Bar ── */}
        <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e4eaf4", boxShadow: "0 2px 12px rgba(30,60,120,.05)", padding: "22px 24px", marginBottom: 28, display: "flex", gap: 18, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div>
            <label className="p-label">From Date</label>
            <input className="p-input" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
          <div>
            <label className="p-label">To Date</label>
            <input className="p-input" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>
          <button className="btn-search" onClick={fetchRecords} disabled={loading}>
            {loading ? <><span className="spin" /> Searching…</> : <><span>🔍</span> Search Records</>}
          </button>
        </div>

        {/* ── Error ── */}
        {error && (
          <div style={{ background: "#fef2f2", border: "1.5px solid #fca5a5", borderRadius: 10, padding: "14px 18px", color: "#dc2626", fontWeight: 600, fontSize: 13.5, marginBottom: 20 }}>
            ❌ {error}
          </div>
        )}

        {/* ── Records Table ── */}
        {records.length > 0 && (
          <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #e4eaf4", boxShadow: "0 2px 12px rgba(30,60,120,.05)", overflow: "hidden" }}>
            {/* table header bar */}
            <div style={{ background: "linear-gradient(135deg, #0f766e 0%, #0d9488 55%, #14b8a6 100%)", padding: "14px 20px", color: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 14 }}>
                <span>📋</span> Discharge Records
              </div>
              <span style={{ background: "rgba(255,255,255,.2)", borderRadius: 20, padding: "3px 12px", fontSize: 12, fontWeight: 700 }}>
                {records.length} record{records.length !== 1 ? "s" : ""}
              </span>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table className="rec-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Patient Name</th>
                    <th>UHID</th>
                    <th>ICD</th>
                    <th>Insurance</th>
                    <th>Next HD Date</th>
                    <th>Discharged On</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r, i) => (
                    <tr key={r._id?.$oid || r.id || i}>
                      <td style={{ color: "#94a3b8", fontFamily: "'DM Mono',monospace", fontSize: 12 }}>{i + 1}</td>
                      <td>
                        <div style={{ fontWeight: 700, color: "#0f172a" }}>{r.name || "—"}</div>
                        <div style={{ fontSize: 11.5, color: "#94a3b8", marginTop: 1 }}>{r.gender || ""}{r.age ? `, ${r.age}y` : ""}</div>
                      </td>
                      <td>
                        <span className="badge">{r.uhid || "—"}</span>
                      </td>
                      <td style={{ fontFamily: "'DM Mono',monospace", fontSize: 12.5 }}>{r.icd || r.id_no || "—"}</td>
                      <td>{r.insurance || <span style={{ color: "#cbd5e1" }}>—</span>}</td>
                      <td>{fmt(r.next_hd_session_on?.$date || r.next_hd_session_on)}</td>
                      <td>{fmt(r.created_date?.$date || r.created_date)}</td>
                      <td>
                        <div className="action-btns">
                          <button className="btn-print" onClick={() => handlePrint(r)}>
                            🖨️ Print
                          </button>
                          <button className="btn-edit" onClick={() => handleEdit(r)}>
                            ✏️ Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && records.length === 0 && !error && (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8" }}>
            <div style={{ fontSize: 44, marginBottom: 12 }}>📭</div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>No records loaded yet</div>
            <div style={{ fontSize: 13, marginTop: 6 }}>Select a date range and click Search Records</div>
          </div>
        )}
      </div>

      {/* ── Print Preview Modal (SummaryPrint style) ── */}
      {showPrintModal && printRecord && (
        <DialysisSummaryPreviewOverlay
          record={printRecord}
          onClose={handleCloseModal}
          onPrint={handleModalPrint}
          printRef={printRef}
        />
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className="toast" style={{ background: toast.type === "error" ? "#ef4444" : toast.type === "info" ? "#6366f1" : "#22c55e" }}>
          {toast.type === "error" ? "❌ " : toast.type === "info" ? "ℹ️ " : "✅ "}{toast.msg}
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════
// SummaryPrint-style CSS & Preview Overlay
// ════════════════════════════════════════════════════
export const SUMMARY_PREVIEW_CSS = `
  .dds-sp-overlay {
    position: fixed; inset: 0; z-index: 99999;
    background: #d6dce5; overflow-y: auto; overflow-x: hidden;
    font-family: 'Source Sans 3', Arial, sans-serif;
  }
  .dds-sp-bar {
    position: sticky; top: 0; z-index: 999; background: #fff;
    border-bottom: 2px solid #2563a8; padding: 10px 24px;
    display: flex; align-items: center; justify-content: space-between;
    box-shadow: 0 2px 12px rgba(0,0,0,0.12);
  }
  .dds-sp-bar-left { display: flex; align-items: center; gap: 14px; }
  .dds-sp-bar-title { font-size: 20px; font-weight: 700; color: #1a3a6e; }
  .dds-sp-bar-sub { font-size: 14px; color: #6b7a99; margin-top: 2px; }
  .dds-sp-bar-actions { display: flex; align-items: center; gap: 10px; }

  .dds-sp-btn {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 9px 22px; border: none; border-radius: 5px;
    font-size: 15px; font-weight: 700; cursor: pointer;
    font-family: inherit; transition: background .15s, box-shadow .15s, transform .15s;
  }
  .dds-sp-btn-primary { background: #2563a8; color: #fff; box-shadow: 0 2px 8px rgba(37,99,168,.28); }
  .dds-sp-btn-primary:hover:not(:disabled) { background: #1a4d8a; transform: translateY(-1px); }
  .dds-sp-btn-back { background: #f8fafc; color: #334155; border: 1.5px solid #cbd5e1; }
  .dds-sp-btn-back:hover:not(:disabled) { background: #e2e8f0; color: #0f172a; transform: translateY(-1px); }
  .dds-sp-btn:disabled { opacity: .55; cursor: not-allowed; }
  .dds-sp-spinner {
    display: inline-block; width: 13px; height: 13px;
    border: 2px solid rgba(255,255,255,.35); border-top-color: #fff;
    border-radius: 50%; animation: dds-spin .7s linear infinite;
  }
  @keyframes dds-spin { to { transform: rotate(360deg); } }

  .dds-sp-zoom-toolbar {
    display: flex; align-items: center; gap: 6px; background: #fff;
    padding: 5px 12px; border-radius: 20px; border: 1.5px solid #cbd5e1;
    box-shadow: 0 4px 14px rgba(0,0,0,0.08);
    margin: 14px auto 6px; position: sticky; top: 68px; z-index: 990;
    width: fit-content;
  }
  .dds-sp-zoom-btn {
    border: 1px solid #cbd5e1; background: #f8fafc; color: #1e293b;
    font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 12px;
    cursor: pointer; font-family: inherit;
  }
  .dds-sp-zoom-btn:hover { background: #e2e8f0; color: #0f172a; }
  .dds-sp-zoom-btn.active { background: #2563a8; color: #fff; border-color: #2563a8; }
  .dds-sp-zoom-text { font-size: 12px; font-weight: 700; color: #334155; min-width: 44px; text-align: center; user-select: none; }

  .dds-sp-pages {
    padding: 16px 8px 40px; display: flex !important; flex-direction: column;
    align-items: center; width: 100%; box-sizing: border-box; overflow-x: auto;
  }
  .dds-sp-page-scaler { position: relative; overflow: visible; flex-shrink: 0; transition: width 0.15s ease, height 0.15s ease; }
  .dds-sp-preview-page { width: 794px; background: #fff; box-shadow: 0 4px 28px rgba(0,0,0,.20); border-radius: 2px; padding: 1px 0; }

  .dds-sp-outer-border { margin: 19px; border: 1px solid #aab4c6; display: flex; flex-direction: column; background: #fff; }
  .dds-sp-header-img {
    width: 100%; display: block; height: 106px;
    object-fit: contain; object-position: center;
    border-bottom: 1px solid #aab4c6; padding: 6px 12px; background: #fff;
  }
  .dds-sp-doc-title {
    text-align: center; font-size: 15px; font-weight: 700; color: #1a3a6e;
    letter-spacing: 2px; padding: 5px 0; text-transform: uppercase;
    border-bottom: 1px solid #c8d0de; background: #f4f6fb; text-decoration: underline;
  }
  .dds-sp-info-grid { display: grid; grid-template-columns: 1fr 1fr; font-size: 13px; border-bottom: 1px solid #aab4c6; }
  .dds-sp-info-row { display: flex; align-items: baseline; padding: 4px 10px; border-bottom: 1px solid #e2e8f2; }
  .dds-sp-info-row:nth-child(odd) { border-right: 1px solid #e2e8f2; }
  .dds-sp-info-label { color: #444; min-width: 96px; flex-shrink: 0; font-size: 11.5px; font-weight: 700; text-transform: uppercase; }
  .dds-sp-info-colon { margin: 0 6px; color: #999; flex-shrink: 0; }
  .dds-sp-info-value { color: #111; flex: 1; font-size: 12.5px; word-break: break-word; }
  .dds-sp-icd {
    font-size: 12px; padding: 4px 10px; background: #f4f6fb;
    border-bottom: 1px solid #c8d0de; display: flex; gap: 5px; color: #111; align-items: baseline;
  }
  .dds-sp-icd-label { font-weight: 700; color: #444; text-transform: uppercase; }
  .dds-sp-page-no-bar {
    display: flex; justify-content: flex-end; align-items: center;
    height: 22px; line-height: 22px; padding: 0 10px;
    font-size: 11px; font-weight: 700; color: #475569;
    background: #f8fafc; border-bottom: 1px solid #c8d0de; letter-spacing: 0.3px;
  }
  .dds-sp-body { padding: 8px 12px 16px; font-size: 12px; color: #111; line-height: 1.5; }
  .dds-sp-section { margin-bottom: 6px; }
  .dds-sp-section-title {
    font-size: 12px; font-weight: 700; color: #1a3a6e; text-transform: uppercase;
    letter-spacing: .5px; padding: 3px 8px; border-left: 3px solid #2563a8;
    margin: 7px 0 4px; background: #f4f6fb; text-decoration: underline;
  }
  .dds-sp-section-content { font-size: 12px; line-height: 1.55; padding: 2px 10px 4px; white-space: pre-wrap; color: #222; text-align: justify; }
  .dds-sp-table { width: 100%; border-collapse: collapse; font-size: 11.5px; border: 1px solid #b8c6de; margin-top: 4px; }
  .dds-sp-table thead tr { background: #f0f4fb; border-bottom: 1px solid #b8c6de; }
  .dds-sp-table th { padding: 4px 7px; text-align: left; font-weight: 700; color: #1a3a6e; font-size: 11px; text-transform: uppercase; letter-spacing: .2px; border-right: 1px solid #dbe4f3; }
  .dds-sp-table td { padding: 4px 7px; border-bottom: 1px dashed #cdd8ec; border-right: 1px solid #eef2f9; vertical-align: top; color: #111; }
  .dds-sp-table tbody tr:last-child td { border-bottom: none; }
  .dds-sp-end-marker { text-align: center; font-size: 12px; font-weight: 700; color: #444; margin: 14px 0 8px; letter-spacing: 1px; }
  .dds-sp-signoff { display: flex; justify-content: flex-end; margin-top: 24px; font-size: 12px; padding: 0 10px 10px; }
  .dds-sp-signoff-box { min-width: 220px; text-align: center; }
  .dds-sp-signoff-sigspace { height: 48px; }
  .dds-sp-signoff-line { border-top: 1px solid #334155; padding-top: 4px; font-weight: 700; color: #1a3a6e; text-transform: uppercase; font-size: 11.5px; }
  .dds-sp-signoff-name { font-size: 11.5px; color: #334155; margin-top: 2px; }
  .dds-sp-footer {
    background: #fff;
    font-size: 10px;
    text-align: center;
    color: #777;
    line-height: 1.7;
    border-top: 1px solid #dde3ec;
    padding: 5px 8px 8px;
    font-family: 'Source Sans 3', Arial, sans-serif;
  }

  @media print {
    .dds-sp-overlay { position: static !important; background: #fff !important; overflow: visible !important; }
    .dds-sp-bar, .dds-sp-zoom-toolbar, .dds-sp-inpage-footer { display: none !important; }
    .dds-sp-pages { padding: 0 !important; overflow: visible !important; }
    .dds-sp-page-scaler { width: 100% !important; height: auto !important; }
    .dds-sp-preview-page { width: 100% !important; box-shadow: none !important; transform: none !important; }
  }
`;

function computeSafePageSlices(el, canvasHeight, canvasWidth, usableW, maxContentH) {
  const elRect = el.getBoundingClientRect();
  const scaleFactor = canvasWidth / Math.max(1, elRect.width || 794);
  const sliceH = Math.max(1, Math.floor((maxContentH * canvasWidth) / usableW));

  // Collect atomic blocks that should NOT be sliced through
  const atomicNodes = el.querySelectorAll(
    ".dds-sp-section, .dds-sp-table tr, .dds-sp-end-marker, .dds-sp-signoff"
  );
  const blocks = [];
  atomicNodes.forEach((node) => {
    const r = node.getBoundingClientRect();
    const topPx = Math.round((r.top - elRect.top) * scaleFactor);
    const botPx = Math.round((r.bottom - elRect.top) * scaleFactor);
    if (botPx > topPx && (botPx - topPx) < sliceH * 0.85) {
      blocks.push({ top: topPx, bot: botPx });
    }
  });

  const slices = [];
  let yPx = 0;
  while (yPx < canvasHeight) {
    let endPx = Math.min(canvasHeight, yPx + sliceH);
    if (endPx < canvasHeight) {
      // If any atomic block straddles endPx, move the break to just before that block's top
      let safeEnd = endPx;
      for (const b of blocks) {
        if (b.top > yPx + 20 && b.top < safeEnd && b.bot > safeEnd) {
          safeEnd = b.top;
        }
      }
      if (safeEnd > yPx + sliceH * 0.3) {
        endPx = safeEnd;
      }
    }
    slices.push({ y: yPx, h: endPx - yPx });
    yPx = endPx;
  }
  return slices;
}

export function DialysisPaginatedPreview({ record, zoomScale = 1, printRef }) {
  const sourceRef = useRef(null);
  const ftrRef = useRef(null);
  const [pageUrls, setPageUrls] = useState([]);
  const [rendering, setRendering] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const buildPages = async () => {
      setRendering(true);
      await new Promise((r) => setTimeout(r, 60));
      if (cancelled || !sourceRef.current) return;
      try {
        const el = sourceRef.current;
        const inPageFooter = el.querySelector(".dds-sp-inpage-footer");
        if (inPageFooter) inPageFooter.style.display = "none";

        const [canvas, ftrCanvas] = await Promise.all([
          html2canvas(el, {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            logging: false,
            x: 0,
            y: 0,
            scrollX: 0,
            scrollY: 0,
            width: el.offsetWidth || 794,
            height: el.scrollHeight,
          }),
          ftrRef.current
            ? html2canvas(ftrRef.current, {
                scale: 2,
                useCORS: true,
                backgroundColor: "#ffffff",
                logging: false,
                x: 0,
                y: 0,
                scrollX: 0,
                scrollY: 0,
                width: ftrRef.current.offsetWidth || 756,
                height: ftrRef.current.scrollHeight,
              })
            : Promise.resolve(null),
        ]);

        if (inPageFooter) inPageFooter.style.display = "";
        if (cancelled) return;

        // A4 proportions at scale 2 (794px -> 1588px wide, 1123px -> 2246px tall)
        const pageW = canvas.width;
        const pageH = Math.round((pageW * 297) / 210);
        const padX = Math.round(pageW * 0.024);
        const usableW = pageW - padX * 2;
        const ftrH = ftrCanvas ? Math.round((ftrCanvas.height * usableW) / ftrCanvas.width) : 0;
        const ftrBottom = Math.round(pageH * 0.014);
        const padTop = Math.round(pageH * 0.01);
        const contentMaxH = pageH - padTop - (ftrH > 0 ? ftrH + ftrBottom + Math.round(pageH * 0.008) : 0);
        const slices = computeSafePageSlices(el, canvas.height, canvas.width, usableW, contentMaxH);

        const urls = [];
        for (const sl of slices) {
          const currSliceH = sl.h;
          const pCanvas = document.createElement("canvas");
          pCanvas.width = pageW;
          pCanvas.height = pageH;
          const ctx = pCanvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, pageW, pageH);

          const destH = Math.round((currSliceH * usableW) / canvas.width);
          ctx.drawImage(canvas, 0, sl.y, canvas.width, currSliceH, padX, padTop, usableW, destH);

          if (ftrCanvas && ftrH > 0) {
            ctx.drawImage(ftrCanvas, 0, 0, ftrCanvas.width, ftrCanvas.height, padX, pageH - ftrH - ftrBottom, usableW, ftrH);
          }
          urls.push(pCanvas.toDataURL("image/jpeg", 0.92));
        }
        if (!cancelled) setPageUrls(urls);
      } catch (err) {
        console.error("Preview pagination failed:", err);
      } finally {
        if (!cancelled) setRendering(false);
      }
    };
    buildPages();
    return () => {
      cancelled = true;
    };
  }, [record]);

  const pageWidthPx = Math.round(794 * zoomScale);
  const pageHeightPx = Math.round(1123 * zoomScale);

  return (
    <>
      {/* Hidden source DOM used for html2canvas pagination & browser print */}
      <div style={{ position: "fixed", top: "0px", left: "-99999px", zIndex: -1, width: "794px", background: "#fff", pointerEvents: "none" }}>
        <div id="dds-print-area" className="active" ref={printRef}>
          <div ref={sourceRef} className="dds-sp-preview-page">
            <PrintReport record={record} />
          </div>
        </div>
        <div
          ref={ftrRef}
          style={{
            width: "756px",
            background: "#fff",
            fontSize: 10,
            textAlign: "center",
            color: "#777",
            lineHeight: 1.7,
            borderTop: "1px solid #dde3ec",
            padding: "5px 8px 8px",
            fontFamily: "'Source Sans 3', Arial, sans-serif",
          }}
        >
          <div>In case of Emergency contact 0427 - 2706666 in Casualty OP</div>
          <div>அவசர உதவிக்கு அழைக்கவும் : 0427 - 2706666</div>
        </div>
      </div>

      {/* Visible A4 Paginated Preview Pages */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, width: "100%" }}>
        {rendering && pageUrls.length === 0 ? (
          <div
            className="dds-sp-preview-page"
            style={{ width: pageWidthPx, padding: 24, textAlign: "center", color: "#475569", fontWeight: 600 }}
          >
            Rendering A4 pages…
          </div>
        ) : (
          pageUrls.map((url, idx) => (
            <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#475569",
                  marginBottom: 4,
                  letterSpacing: "0.3px",
                }}
              >
                Page {idx + 1} of {pageUrls.length}
              </div>
              <img
                src={url}
                alt={`Page ${idx + 1}`}
                style={{
                  width: pageWidthPx,
                  height: pageHeightPx,
                  background: "#fff",
                  boxShadow: "0 4px 24px rgba(0,0,0,0.18)",
                  borderRadius: 2,
                  display: "block",
                }}
              />
            </div>
          ))
        )}
      </div>
    </>
  );
}

function DialysisSummaryPreviewOverlay({ record, onClose, onPrint, printRef }) {
  const computeFitScale = () => {
    const availW = Math.max(300, window.innerWidth - 36);
    return availW >= 794 ? 1 : +(availW / 794).toFixed(2);
  };

  const [zoomScale, setZoomScale] = useState(computeFitScale);
  const [isAutoFit, setIsAutoFit] = useState(true);
  const [pageHeight, setPageHeight] = useState(0);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const pageRef = useRef(null);

  useEffect(() => {
    const onResize = () => {
      if (isAutoFit) setZoomScale(computeFitScale());
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isAutoFit]);

  useEffect(() => {
    if (!pageRef.current) return;
    const measure = () => setPageHeight(pageRef.current?.scrollHeight || 0);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(pageRef.current);
    return () => ro.disconnect();
  }, [record]);

  const handleOpenPdf = async () => {
    if (!pageRef.current) return;
    setGeneratingPdf(true);
    try {
      const el = pageRef.current;
      const prevTransform = el.style.transform;
      el.style.transform = "none";
      const inPageFooter = el.querySelector(".dds-sp-inpage-footer");
      if (inPageFooter) inPageFooter.style.display = "none";

      const ftrEl = document.getElementById("dds-cap-ftr");
      const [canvas, ftrCanvas] = await Promise.all([
        html2canvas(el, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
          x: 0,
          y: 0,
          scrollX: 0,
          scrollY: 0,
          width: el.offsetWidth || 794,
          height: el.scrollHeight,
        }),
        ftrEl
          ? html2canvas(ftrEl, {
              scale: 2,
              useCORS: true,
              backgroundColor: "#ffffff",
              logging: false,
              x: 0,
              y: 0,
              scrollX: 0,
              scrollY: 0,
              width: ftrEl.offsetWidth || 756,
              height: ftrEl.scrollHeight,
            })
          : Promise.resolve(null),
      ]);

      if (inPageFooter) inPageFooter.style.display = "";
      el.style.transform = prevTransform;

      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeightMm = pdf.internal.pageSize.getHeight();
      const marginX = 5;
      const usableW = pageWidth - marginX * 2;
      const ftrH = ftrCanvas ? (ftrCanvas.height * usableW) / ftrCanvas.width : 0;
      const ftrBottomPad = 4;
      const contentMaxH = pageHeightMm - (ftrH > 0 ? ftrH + ftrBottomPad + 2 : 0);

      const slices = computeSafePageSlices(el, canvas.height, canvas.width, usableW, contentMaxH);
      const ftrImgData = ftrCanvas ? ftrCanvas.toDataURL("image/png") : null;

      slices.forEach((sl, pageIdx) => {
        if (pageIdx > 0) pdf.addPage();
        const currSlicePxH = sl.h;
        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = canvas.width;
        pageCanvas.height = currSlicePxH;
        const ctx = pageCanvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        ctx.drawImage(canvas, 0, sl.y, canvas.width, currSlicePxH, 0, 0, canvas.width, currSlicePxH);

        const sliceMmH = (currSlicePxH * usableW) / canvas.width;
        pdf.addImage(pageCanvas.toDataURL("image/png"), "PNG", marginX, 2, usableW, sliceMmH);

        if (ftrImgData && ftrH > 0) {
          pdf.addImage(ftrImgData, "PNG", marginX, pageHeightMm - ftrH - ftrBottomPad, usableW, ftrH);
        }
      });

      const blobUrl = pdf.output("bloburl");
      window.open(blobUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      console.error("Failed to generate PDF:", err);
      window.print();
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <div className="dds-sp-overlay">
      <style id="dds-summary-preview-styles">{SUMMARY_PREVIEW_CSS}</style>

      {/* ── Top Action Bar ── */}
      <div className="dds-sp-bar dds-no-print">
        <div className="dds-sp-bar-left">
          <button type="button" className="dds-sp-btn dds-sp-btn-back" onClick={onClose}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M19 12H5" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back
          </button>
          <div>
            <div className="dds-sp-bar-title">Dialysis Discharge Summary Preview</div>
            <div className="dds-sp-bar-sub">
              {record.name || "—"}&nbsp;&nbsp;·&nbsp;&nbsp;UHID: {record.uhid || "—"}
              {record.ip_number ? `\u00A0\u00A0·\u00A0\u00A0IP No: ${record.ip_number}` : ""}
            </div>
          </div>
        </div>

        <div className="dds-sp-bar-actions">
          <button
            type="button"
            className="dds-sp-btn dds-sp-btn-primary"
            onClick={handleOpenPdf}
            disabled={generatingPdf}
          >
            {generatingPdf ? (
              <>
                <span className="dds-sp-spinner" /> Generating…
              </>
            ) : (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="12" y1="18" x2="12" y2="12" />
                  <polyline points="9 15 12 18 15 15" />
                </svg>
                Open PDF
              </>
            )}
          </button>
          <button
            type="button"
            className="dds-sp-btn dds-sp-btn-primary"
            onClick={onPrint}
            disabled={generatingPdf}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            Print
          </button>
        </div>
      </div>

      {/* ── Zoom Controls ── */}
      <div className="dds-sp-zoom-toolbar dds-no-print">
        <button
          type="button"
          className="dds-sp-zoom-btn"
          onClick={() => {
            setIsAutoFit(false);
            setZoomScale((s) => Math.max(0.3, +(s - 0.1).toFixed(2)));
          }}
        >
          −
        </button>
        <button
          type="button"
          className={`dds-sp-zoom-btn ${isAutoFit ? "active" : ""}`}
          onClick={() => {
            setIsAutoFit(true);
            setZoomScale(computeFitScale());
          }}
        >
          Fit Screen
        </button>
        <span className="dds-sp-zoom-text">{Math.round(zoomScale * 100)}%</span>
        <button
          type="button"
          className={`dds-sp-zoom-btn ${zoomScale === 1 && !isAutoFit ? "active" : ""}`}
          onClick={() => {
            setIsAutoFit(false);
            setZoomScale(1);
          }}
        >
          100%
        </button>
        <button
          type="button"
          className="dds-sp-zoom-btn"
          onClick={() => {
            setIsAutoFit(false);
            setZoomScale((s) => Math.min(2.0, +(s + 0.1).toFixed(2)));
          }}
        >
          +
        </button>
      </div>

      {/* ── A4 Paper Preview ── */}
      <div className="dds-sp-pages active">
        <DialysisPaginatedPreview record={record} zoomScale={zoomScale} printRef={printRef} />
      </div>

      {/* Hidden pageRef & footer strip for Open PDF */}
      <div style={{ position: "fixed", top: "0px", left: "-99999px", zIndex: -1, width: "794px", background: "#fff", pointerEvents: "none" }}>
        <div ref={pageRef} className="dds-sp-preview-page">
          <PrintReport record={record} />
        </div>
      </div>

      {/* Hidden footer strip for PDF capture on every page */}
      <div
        id="dds-cap-ftr"
        style={{
          position: "fixed",
          top: "0px",
          left: "-99999px",
          zIndex: -1,
          pointerEvents: "none",
          width: "756px",
          background: "#fff",
          fontSize: 10,
          textAlign: "center",
          color: "#777",
          lineHeight: 1.7,
          borderTop: "1px solid #dde3ec",
          padding: "5px 8px 8px",
          fontFamily: "'Source Sans 3', Arial, sans-serif",
        }}
      >
        <div>In case of Emergency contact 0427 - 2706666 in Casualty OP</div>
        <div>அவசர உதவிக்கு அழைக்கவும் : 0427 - 2706666</div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════
// PrintReport — SummaryPrint A4 Discharge Summary body
// ════════════════════════════════════════════════════
export function PrintReport({ record: r }) {
  const hdSessions =
    typeof r.hd_sessions === "string"
      ? r.hd_sessions
      : typeof r.hdsessions === "string"
        ? r.hdsessions
        : Array.isArray(r.hd_sessions)
          ? r.hd_sessions
          : Array.isArray(r.hdsessions)
            ? r.hdsessions
            : "";
  const complications =
    typeof r.complications_during_hd === "string"
      ? r.complications_during_hd
      : typeof r.complications === "string"
        ? r.complications
        : Array.isArray(r.complications_during_hd)
          ? r.complications_during_hd
          : Array.isArray(r.complications)
            ? r.complications
            : "";
  const labList =
    Array.isArray(r.lab_reports) && r.lab_reports.length > 0
      ? r.lab_reports
      : Array.isArray(r.testdetails) && r.testdetails.length > 0
        ? r.testdetails
        : Array.isArray(r.blood_investigations)
          ? r.blood_investigations
          : [];
  const printDate = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });

  const insClean = String(r.insurance || "").trim();
  const docTitle =
    insClean && !["-", "—", "none", "general", "cash"].includes(insClean.toLowerCase())
      ? `DIALYSIS DISCHARGE SUMMARY (${insClean.toUpperCase()})`
      : "DIALYSIS DISCHARGE SUMMARY";

  const DEFAULT_ADVICE_TEXT =
    "Chronic Kidney Disease: In case of breathlessness, chest pain, fever, decreased urine output, sudden weight gain, swelling of legs, persistent vomiting, or AV fistula/catheter-related complications, contact 0427–2706666 or report to Casualty OP immediately.";
  const hasArrayAdvice = Array.isArray(r.advice_on_discharge) && r.advice_on_discharge.length > 0;
  const adviceText = !Array.isArray(r.advice_on_discharge)
    ? (String(r.advice_on_discharge || "").trim() || DEFAULT_ADVICE_TEXT)
    : "";

  return (
    <div className="dds-sp-outer-border">
      <img src={SummaryHead} alt="Hospital Header" className="dds-sp-header-img" />
      <div className="dds-sp-doc-title">{docTitle}</div>

      <div className="dds-sp-info-grid">
        <SpInfoRow label="Name" value={r.name || "—"} />
        <SpInfoRow
          label="Age / Gender"
          value={`${r.age ? `${r.age} Yrs` : "—"} / ${String(r.gender || "—").toUpperCase()}`}
        />
        <SpInfoRow label="UHID" value={r.uhid || "—"} />
        <SpInfoRow label="Consultant" value={r.consultant || "—"} />
        <SpInfoRow label={r.ip_number ? "IP No" : "ID No"} value={r.ip_number || r.id_no || "—"} />
        <SpInfoRow label="First Dialysis" value={fmt(r.date_of_first_dialysis)} />
        <SpInfoRow label="Address" value={r.address || "—"} />
        <SpInfoRow label="Last Dialysis" value={fmt(r.date_of_last_dialysis)} />
        <SpInfoRow label="Insurance" value={r.insurance || "—"} />
        <SpInfoRow label="Next HD" value={fmt(r.next_hd_session_on?.$date || r.next_hd_session_on)} />
      </div>

      {r.icd && (
        <div className="dds-sp-icd">
          <span className="dds-sp-icd-label">ICD :</span>
          <span>{r.icd}</span>
        </div>
      )}

      <div className="dds-sp-page-no-bar">
        <span>Printed: {printDate}</span>
      </div>

      <div className="dds-sp-body">
        <div className="dds-sp-section">
          <div className="dds-sp-section-title">Dialysis Period</div>
          <div className="dds-sp-section-content">
            {`Date of First Dialysis : ${fmt(r.date_of_first_dialysis)}\nDate of Last Dialysis  : ${fmt(r.date_of_last_dialysis)}`}
          </div>
        </div>

        {r.consultant && (
          <div className="dds-sp-section">
            <div className="dds-sp-section-title">Consultant</div>
            <div className="dds-sp-section-content">{r.consultant}</div>
          </div>
        )}

        {r.diagnosis && (
          <div className="dds-sp-section">
            <div className="dds-sp-section-title">Diagnosis</div>
            <div className="dds-sp-section-content">{r.diagnosis}</div>
          </div>
        )}

        {typeof hdSessions === "string" ? (
          hdSessions.trim() ? (
            <div className="dds-sp-section">
              <div className="dds-sp-section-title">HD Sessions</div>
              <div className="dds-sp-section-content">{hdSessions}</div>
            </div>
          ) : null
        ) : (
          Array.isArray(hdSessions) && hdSessions.length > 0 && (() => {
            const standardKeys = new Set(["session_no", "date", "bp_pre_hd", "bp_post_hd", "weight_gain", "uf_removed", "complications", "is_custom", "_id"]);
            const customHdColumns = Array.from(
              new Set(hdSessions.flatMap((s) => Object.keys(s).filter((k) => !standardKeys.has(k) && !k.startsWith("_"))))
            );
            return (
              <div className="dds-sp-section">
                <div className="dds-sp-section-title">HD Sessions</div>
                <table className="dds-sp-table">
                  <thead>
                    <tr>
                      <th>Session</th>
                      <th>Date</th>
                      <th>BP Pre-HD</th>
                      <th>BP Post-HD</th>
                      <th>Weight Gain</th>
                      <th>UF Removed</th>
                      <th>Complications</th>
                      {customHdColumns.map((col) => <th key={col}>{col}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {hdSessions.map((s, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 700, color: "#1a3a6e" }}>{s.session_no}</td>
                        <td>{fmt(s.date)}</td>
                        <td>{s.bp_pre_hd || "—"}</td>
                        <td>{s.bp_post_hd || "—"}</td>
                        <td>{s.weight_gain || "—"}</td>
                        <td>{s.uf_removed || "—"}</td>
                        <td>{s.complications || "—"}</td>
                        {customHdColumns.map((col) => <td key={col}>{s[col] || "—"}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })()
        )}

        {typeof complications === "string" ? (
          complications.trim() ? (
            <div className="dds-sp-section">
              <div className="dds-sp-section-title">Complications During HD</div>
              <div className="dds-sp-section-content">{complications}</div>
            </div>
          ) : null
        ) : (
          Array.isArray(complications) && complications.length > 0 && (
            <div className="dds-sp-section">
              <div className="dds-sp-section-title">Complications During HD</div>
              <table className="dds-sp-table">
                <thead>
                  <tr>
                    <th>Complication</th>
                    <th>Date</th>
                    <th>IV / Oral</th>
                    <th>Medications</th>
                  </tr>
                </thead>
                <tbody>
                  {complications.map((c, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>{c.type || "—"}</td>
                      <td>{fmt(c.date)}</td>
                      <td>{c.medication_type || "—"}</td>
                      <td>{c.medications || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {labList.length > 0 && (
          <div className="dds-sp-section">
            <div className="dds-sp-section-title">Blood Investigations & Laboratory Reports</div>
            <table className="dds-sp-table">
              <thead>
                <tr>
                  <th style={{ width: "22%" }}>Test Name</th>
                  <th style={{ width: "20%" }}>Parameter</th>
                  <th style={{ width: "16%" }}>Observed Value</th>
                  <th style={{ width: "12%" }}>Units</th>
                  <th style={{ width: "16%" }}>Reference Range</th>
                  <th style={{ width: "14%" }}>Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {labList.map((t, tIdx) => {
                  const params =
                    Array.isArray(t.parameters) && t.parameters.length > 0
                      ? t.parameters
                      : [{ name: t.testname || "Result", value: t.value || "-", unit: t.unit || "", reference_range: t.reference_range || "-" }];
                  return params.map((p, pIdx) => (
                    <tr key={`${tIdx}-${pIdx}`}>
                      {pIdx === 0 && (
                        <td rowSpan={params.length} style={{ fontWeight: 700, background: "#f4f7fc", color: "#1a3a6e" }}>
                          <div>{t.testname || "Lab Test"}</div>
                          {t.department && <div style={{ fontSize: "9.5px", color: "#64748b", fontWeight: 400 }}>{t.department}</div>}
                          {t.verified_by && <div style={{ fontSize: "9.5px", color: "#1a3a6e", fontWeight: 600, marginTop: 2 }}>✓ {t.verified_by}</div>}
                        </td>
                      )}
                      <td>{p.name || "-"}</td>
                      <td style={{ fontWeight: 700, color: "#1a3a6e" }}>{p.value || "-"}</td>
                      <td style={{ color: "#475569" }}>{p.unit || "-"}</td>
                      <td style={{ color: "#475569" }}>{p.reference_range || "-"}</td>
                      {pIdx === 0 && (
                        <td rowSpan={params.length} style={{ fontSize: "10.5px", color: "#475569", background: "#f8fafc" }}>
                          {t.test_date || t.date || "—"}
                        </td>
                      )}
                    </tr>
                  ));
                })}
              </tbody>
            </table>
          </div>
        )}

        {r.condition_on_discharge && (
          <div className="dds-sp-section">
            <div className="dds-sp-section-title">Condition on Discharge</div>
            <div className="dds-sp-section-content">{r.condition_on_discharge}</div>
          </div>
        )}

        <div className="dds-sp-section">
          <div className="dds-sp-section-title">Advice on Discharge</div>
          <div className="dds-sp-section-content">
            {hasArrayAdvice
              ? r.advice_on_discharge.map((a, i) => `${i + 1}. ${typeof a === "string" ? a : a.text || "—"}`).join("\n")
              : adviceText}
          </div>
        </div>

        <div className="dds-sp-section">
          <div className="dds-sp-section-title">Next HD Session</div>
          <div className="dds-sp-section-content" style={{ fontWeight: 700, color: "#1a3a6e" }}>
            Scheduled On : {fmt(r.next_hd_session_on?.$date || r.next_hd_session_on)}
          </div>
        </div>

        <div className="dds-sp-end-marker">*** END OF REPORT ***</div>

        <div className="dds-sp-signoff">
          <div className="dds-sp-signoff-box">
            <div className="dds-sp-signoff-sigspace" />
            <div className="dds-sp-signoff-line">Consultant Signature</div>
            {r.consultant && <div className="dds-sp-signoff-name">{r.consultant}</div>}
          </div>
        </div>
      </div>

      <div className="dds-sp-footer dds-sp-inpage-footer">
        <div>In case of Emergency contact 0427 - 2706666 in Casualty OP</div>
        <div>அவசர உதவிக்கு அழைக்கவும் : 0427 - 2706666</div>
      </div>
    </div>
  );
}

function SpInfoRow({ label, value }) {
  return (
    <div className="dds-sp-info-row">
      <span className="dds-sp-info-label">{label}</span>
      <span className="dds-sp-info-colon">:</span>
      <span className="dds-sp-info-value">{value || "—"}</span>
    </div>
  );
}