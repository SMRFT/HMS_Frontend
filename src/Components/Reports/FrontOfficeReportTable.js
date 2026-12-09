import React, { useState, useEffect, useCallback, useMemo } from "react";
import styled from "styled-components";
import dayjs from "dayjs";
import { Spin } from "antd";
import apiRequest from "../../Auth/apiRequest";
import { toast } from "react-toastify";

const ReportWrap = styled.div`
  background: #ffffff;
  color: #0f172a;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
  padding: 12px 14px;
  width: 100%;
  box-sizing: border-box;
  overflow-x: auto;

  @media print {
    padding: 0;
    overflow: visible;
  }
`;

const PrintHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  border-bottom: 2px solid #0d9488;
  padding-bottom: 8px;
  margin-bottom: 12px;

  h2 {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 800;
    color: #0f172a;
  }
  .meta {
    font-size: 0.75rem;
    color: #475569;
    margin-top: 2px;
  }
  .right-meta {
    text-align: right;
    font-size: 0.72rem;
    color: #64748b;
  }
`;

const SummaryStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 8px;
  margin-bottom: 12px;
`;

const KpiBox = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-left: 3px solid ${p => p.$color || "#0d9488"};
  border-radius: 6px;
  padding: 6px 10px;

  .lbl {
    font-size: 0.65rem;
    font-weight: 700;
    text-transform: uppercase;
    color: #64748b;
    letter-spacing: 0.04em;
  }
  .val {
    font-size: 0.95rem;
    font-weight: 800;
    color: #0f172a;
    margin-top: 2px;
  }
`;

const StyledTable = styled.table`
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 0.7rem;

  th {
    background: #f1f5f9;
    color: #0f172a;
    font-weight: 700;
    text-align: left;
    padding: 5px 6px;
    border: 1px solid #94a3b8;
    line-height: 1.2;
    white-space: normal;
    overflow-wrap: break-word;
  }
  td {
    padding: 4px 6px;
    border: 1px solid #cbd5e1;
    color: #0f172a;
    vertical-align: middle;
    overflow-wrap: anywhere;
    word-break: break-word;
    line-height: 1.25;
  }
`;

const Pill = styled.span`
  display: inline-block;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.66rem;
  font-weight: 700;
  background: ${p => p.$bg || "#f1f5f9"};
  color: ${p => p.$color || "#334155"};
`;

const groupByDateAndSubHead = (rows, getDateVal, getSubHead) => {
  const dateMap = new Map();
  rows.forEach((r) => {
    const rawDt = getDateVal(r);
    const dtKey = rawDt ? dayjs(rawDt).format("DD-MM-YYYY") : "Undated";
    const subKey = String(getSubHead(r) || "General").trim() || "General";

    if (!dateMap.has(dtKey)) dateMap.set(dtKey, new Map());
    const secMap = dateMap.get(dtKey);
    if (!secMap.has(subKey)) secMap.set(subKey, []);
    secMap.get(subKey).push(r);
  });

  return Array.from(dateMap.entries()).map(([date, secMap]) => ({
    date,
    sections: Array.from(secMap.entries()).map(([subHead, items]) => ({
      subHead,
      items,
    })),
  }));
};

const groupByDateHeadSubHead = (rows, getDateVal) => {
  const dateMap = new Map();
  rows.forEach((r) => {
    const rawDt = getDateVal(r);
    const dtKey = rawDt ? dayjs(rawDt).format("DD/MM/YYYY") : "Undated";
    const head =
      r.head ||
      (String(r.payment_mode || "").trim().toLowerCase() === "cash" && Number(r.credit_amount || 0) <= 0
        ? "Cash Bills"
        : "Credit Bills");
    const subHead =
      head === "Cash Bills"
        ? "Cash Bills"
        : String(r.sub_head || r.payment_mode || "CREDIT").trim().toUpperCase();

    if (!dateMap.has(dtKey)) {
      dateMap.set(dtKey, { cash: [], creditMap: new Map() });
    }
    const entry = dateMap.get(dtKey);
    if (head === "Cash Bills") {
      entry.cash.push(r);
    } else {
      if (!entry.creditMap.has(subHead)) entry.creditMap.set(subHead, []);
      entry.creditMap.get(subHead).push(r);
    }
  });

  return Array.from(dateMap.entries()).map(([date, entry]) => {
    const creditSections = Array.from(entry.creditMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([subHead, items]) => ({ subHead, items }));
    const creditTotal = creditSections.reduce((s, sec) => s + sec.items.length, 0);
    return {
      date,
      cashItems: entry.cash,
      creditSections,
      creditTotal,
      dayTotal: entry.cash.length + creditTotal,
    };
  });
};

const FrontOfficeReportTable = ({
  reportType,
  title,
  dateRange,
  doctorName = "all",
  visitType = "all",
  deptType = "all",
  patientCategory = "all",
  itemFilter = "all",
  patientTypeFilter = "all",
  companyFilter = "all",
  stream = "all",
  paymentMode = "all",
  billType = "all",
  outlet = "all",
  onBillTypesLoaded,
  onItemsLoaded,
  onCompaniesLoaded,
}) => {
  const HMS_BASE_URL = process.env.REACT_APP_BACKEND_HMS_BASE_URL;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const startStr = dateRange?.[0] ? dayjs(dateRange[0]).format("YYYY-MM-DD") : dayjs().startOf("month").format("YYYY-MM-DD");
  const endStr = dateRange?.[1] ? dayjs(dateRange[1]).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD");

  const fetchData = useCallback(async () => {
    if (!reportType) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        report_type: reportType,
        start_date: startStr,
        end_date: endStr,
        doctor_name: doctorName || "all",
        visit_type: visitType || "all",
        dept_type: deptType || "all",
        patient_category: patientCategory || "all",
        stream: stream || "all",
        outlet_code: outlet || "all",
        payment_mode: paymentMode === "cash" || paymentMode === "credit" ? paymentMode : "all",
      });
      const res = await apiRequest(`${HMS_BASE_URL}front-office-reports/?${params.toString()}`, "GET");
      if (res.success && Array.isArray(res.data)) {
        setRows(res.data);
      } else if (Array.isArray(res)) {
        setRows(res);
      } else {
        setRows([]);
        if (res.error) toast.error(res.error);
      }
    } catch (err) {
      console.error("FrontOfficeReportTable fetch error:", err);
      toast.error("Failed to fetch report data");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [HMS_BASE_URL, reportType, startStr, endStr, doctorName, visitType, deptType, patientCategory, stream, outlet, paymentMode]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (typeof onBillTypesLoaded !== "function") return;
    if (!["cash_and_credit_records", "op_pharmacy_bills", "investigation_patient_register"].includes(reportType)) {
      onBillTypesLoaded([]);
      return;
    }
    const set = new Set();
    rows.forEach((r) => {
      const bt = String(r.bill_type || "").trim();
      const sh = String(r.sub_head || "").trim();
      if (bt) set.add(bt);
      if (sh && sh !== "Cash Bills") set.add(sh);
    });
    onBillTypesLoaded(Array.from(set).sort((a, b) => a.localeCompare(b)));
  }, [rows, reportType, onBillTypesLoaded]);

  useEffect(() => {
    if (typeof onItemsLoaded !== "function") return;
    if (reportType !== "investigation_patient_register") {
      onItemsLoaded([]);
      return;
    }
    const set = new Set();
    rows.forEach((r) => {
      const it = String(r.item_name || "").trim();
      if (it && it !== "-") set.add(it);
    });
    onItemsLoaded(Array.from(set).sort((a, b) => a.localeCompare(b)));
  }, [rows, reportType, onItemsLoaded]);

  useEffect(() => {
    if (typeof onCompaniesLoaded !== "function") return;
    if (!["op_patients", "admission_register", "doctor_wise_admission", "discharge_register"].includes(reportType)) {
      onCompaniesLoaded([]);
      return;
    }
    const set = new Set();
    rows.forEach((r) => {
      const pt = String(r.patient_type || "").trim();
      const match = pt.match(/^Credit\s*\((.+)\)$/i);
      if (match && match[1]) {
        set.add(match[1].trim());
      }
    });
    onCompaniesLoaded(Array.from(set).sort((a, b) => a.localeCompare(b)));
  }, [rows, reportType, onCompaniesLoaded]);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (reportType === "investigation_patient_register" && itemFilter && itemFilter !== "all") {
        const targetItem = itemFilter.trim().toLowerCase();
        const rowItem = String(r.item_name || "").trim().toLowerCase();
        if (rowItem !== targetItem) return false;
      }
      if (["op_patients", "admission_register", "doctor_wise_admission", "discharge_register"].includes(reportType)) {
        const ptStr = String(r.patient_type || "Cash").trim();
        const isCredit = ptStr.toLowerCase().startsWith("credit");
        if (patientTypeFilter === "cash" && isCredit) return false;
        if (patientTypeFilter === "credit" && !isCredit) return false;
        if (companyFilter && companyFilter !== "all") {
          const match = ptStr.match(/^Credit\s*\((.+)\)$/i);
          const rowComp = match && match[1] ? match[1].trim().toLowerCase() : "";
          if (rowComp !== companyFilter.trim().toLowerCase()) return false;
        }
      }
      if (paymentMode && paymentMode !== "all") {
        const pm = String(r.payment_mode || "").trim().toLowerCase();
        if (paymentMode === "cash") {
          if (!(Number(r.cash_amount || 0) > 0 || pm === "cash")) return false;
        } else if (paymentMode === "credit") {
          if (!(Number(r.credit_amount || 0) > 0 || (pm && pm !== "cash"))) return false;
        } else if (pm !== paymentMode) {
          return false;
        }
      }
      if (billType && billType !== "all") {
        const head =
          r.head ||
          (String(r.payment_mode || "").trim().toLowerCase() === "cash" && Number(r.credit_amount || 0) <= 0
            ? "Cash Bills"
            : "Credit Bills");
        if (billType === "Cash Bills" && head !== "Cash Bills") return false;
        if (billType === "Credit Bills" && head !== "Credit Bills") return false;
        if (billType !== "Cash Bills" && billType !== "Credit Bills") {
          const target = billType.trim().toLowerCase();
          const sh = String(r.sub_head || "").trim().toLowerCase();
          const bt = String(r.bill_type || "").trim().toLowerCase();
          const btNo = String(r.bill_type_no || "").trim().toLowerCase();
          const st = String(r.stream || "").trim().toLowerCase();
          if (sh !== target && bt !== target && btNo !== target && st !== target) return false;
        }
      }
      return true;
    });
  }, [rows, reportType, itemFilter, patientTypeFilter, companyFilter, paymentMode, billType]);

  const kpis = useMemo(() => {
    if (reportType === "investigation_patient_register") {
      const ipCnt = filtered.filter((r) => r.patient_category === "IP").length;
      const opCnt = filtered.length - ipCnt;
      return [
        { label: "Total Items", value: filtered.length, color: "#0f766e" },
        { label: "IP Items", value: ipCnt, color: "#2563eb" },
        { label: "OP Items", value: opCnt, color: "#059669" },
      ];
    }
    if (reportType === "daily_investigation_count") {
      const bills = filtered.reduce((s, r) => s + Number(r.bill_count || 0), 0);
      const tests = filtered.reduce((s, r) => s + Number(r.test_count || 0), 0);
      const lab = filtered.reduce((s, r) => s + Number(r.lab_count || 0), 0);
      const rad = filtered.reduce((s, r) => s + Number(r.radiology_count || 0), 0);
      const other = filtered.reduce((s, r) => s + Number(r.other_count || 0), 0);
      return [
        { label: "Total Bills", value: bills, color: "#0d9488" },
        { label: "Total Tests", value: tests, color: "#2563eb" },
        { label: "Lab Tests", value: lab, color: "#059669" },
        { label: "Radiology Tests", value: rad, color: "#7c3aed" },
        { label: "Other Tests", value: other, color: "#475569" },
      ];
    }
    if (reportType === "cash_and_credit_records") {
      const cashCnt = filtered.filter((r) => Number(r.cash_amount || 0) > 0 || String(r.payment_mode || "").toLowerCase() === "cash").length;
      const nonCashCnt = filtered.length - cashCnt;
      return [
        { label: "Total Bills", value: filtered.length, color: "#0d9488" },
        { label: "Cash Bills", value: cashCnt, color: "#059669" },
        { label: "Non-Cash Bills", value: nonCashCnt, color: "#7c3aed" },
      ];
    }
    if (reportType === "op_pharmacy_bills") {
      const cashCnt = filtered.filter((r) => Number(r.cash_amount || 0) > 0 || String(r.payment_mode || "").toLowerCase() === "cash").length;
      const nonCashCnt = filtered.length - cashCnt;
      return [
        { label: "OP Pharmacy Bills", value: filtered.length, color: "#0d9488" },
        { label: "Cash Bills", value: cashCnt, color: "#059669" },
        { label: "Non-Cash Bills", value: nonCashCnt, color: "#7c3aed" },
      ];
    }
    if (reportType === "op_patients") {
      const newCnt = filtered.filter((r) => r.reg_type === "NEW" || r.is_new).length;
      return [
        { label: "Total Visits", value: filtered.length, color: "#0d9488" },
        { label: "New Visits", value: newCnt, color: "#059669" },
        { label: "Renew Visits", value: filtered.length - newCnt, color: "#2563eb" },
      ];
    }
    if (reportType === "discharge_register") {
      return [{ label: "Total Discharges", value: filtered.length, color: "#e11d48" }];
    }
    if (reportType === "doctor_wise_ip_collection") {
      const pats = filtered.reduce((s, r) => s + Number(r.patient_count || 0), 0);
      const bills = filtered.reduce((s, r) => s + Number(r.bill_count || 0), 0);
      return [
        { label: "Doctors", value: filtered.length, color: "#059669" },
        { label: "Total Patients", value: pats, color: "#2563eb" },
        { label: "Total Bills", value: bills, color: "#7c3aed" },
      ];
    }
    return [{ label: "Total Records", value: filtered.length, color: "#0d9488" }];
  }, [reportType, filtered]);

  const renderGroupedRows = (groups, colSpan, unitLabel, renderCells) => {
    let runningSno = 0;
    return (
      <>
        {groups.map((dg) => (
          <React.Fragment key={dg.date}>
            <tr className="DateGroup date-group-header no-excel-subhead">
              <td colSpan={colSpan} style={{ background: "#f1f5f9", fontWeight: 800, padding: "5px 8px" }}>
                Date : {dg.date}
              </td>
            </tr>
            {dg.sections.map((sec) => (
              <React.Fragment key={`${dg.date}-${sec.subHead}`}>
                <tr className="SectionHeader section-header no-excel-subhead">
                  <td colSpan={colSpan} style={{ background: "#e2e8f0", fontWeight: 700, padding: "4px 8px" }}>
                    {sec.subHead}
                  </td>
                </tr>
                {sec.items.map((r, idx) => {
                  runningSno += 1;
                  return renderCells(r, runningSno, idx);
                })}
                <tr className="SubtotalRow subtotal-row no-excel-subhead">
                  <td colSpan={colSpan} style={{ textAlign: "right", fontWeight: 700, background: "#f8fafc", padding: "4px 8px" }}>
                    Subtotal ({sec.subHead}) : {sec.items.length} {unitLabel}
                  </td>
                </tr>
              </React.Fragment>
            ))}
          </React.Fragment>
        ))}
        <tr className="GrandTotal grand-total-row">
          <td colSpan={colSpan} style={{ textAlign: "right", fontWeight: 800, background: "#f0fdfa", padding: "6px 8px" }}>
            Grand Total -&gt; {filtered.length} {unitLabel}
          </td>
        </tr>
      </>
    );
  };

  const renderTable = () => {
    if (loading) {
      return (
        <div style={{ textAlign: "center", padding: "60px 0" }}>
          <Spin size="large" />
          <div style={{ marginTop: 10, color: "#64748b", fontSize: "0.85rem" }}>Loading report data...</div>
        </div>
      );
    }

    if (!filtered.length) {
      return (
        <div style={{ textAlign: "center", padding: "48px 0", color: "#64748b", fontSize: "0.9rem" }}>
          No records found for the selected date range and filters.
        </div>
      );
    }

    if (reportType === "investigation_patient_register") {
      return (
        <StyledTable>
          <thead>
            <tr>
              <th style={{ width: "4%" }}>Sl.No</th>
              <th style={{ width: "9%" }}>NUMBER</th>
              <th style={{ width: "14%" }}>PATIENTNAME</th>
              <th style={{ width: "4%" }}>AGE</th>
              <th style={{ width: "6%" }}>GENDER</th>
              <th style={{ width: "22%" }}>PATIENTADDRESS1</th>
              <th style={{ width: "10%" }}>LOCATION</th>
              <th style={{ width: "10%" }}>PATIENTPHONE</th>
              <th style={{ width: "13%" }}>ITEMNAME</th>
              <th style={{ width: "8%" }}>BILLDATE</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={`${r.bill_no}-${r.item_name}-${i}`}>
                <td>{i + 1}</td>
                <td style={{ fontFamily: "monospace", fontWeight: 600 }}>{r.number || "-"}</td>
                <td style={{ fontWeight: 600 }}>{r.patient_name || "N/A"}</td>
                <td>{r.age || "-"}</td>
                <td>{r.gender || "-"}</td>
                <td>{r.patient_address1 || "-"}</td>
                <td>{r.location || "-"}</td>
                <td style={{ fontFamily: "monospace" }}>{r.patient_phone || "-"}</td>
                <td style={{ fontWeight: 600 }}>{r.item_name || "-"}</td>
                <td>{r.bill_date ? dayjs(r.bill_date).format("DD.MM.YYYY") : "-"}</td>
              </tr>
            ))}
            <tr className="GrandTotal grand-total-row">
              <td colSpan={10} style={{ textAlign: "right", fontWeight: 800, background: "#f0fdfa", padding: "6px 8px" }}>
                Total Records : {filtered.length}
              </td>
            </tr>
          </tbody>
        </StyledTable>
      );
    }

    if (reportType === "daily_investigation_count") {
      const totBills = filtered.reduce((s, r) => s + Number(r.bill_count || 0), 0);
      const totTests = filtered.reduce((s, r) => s + Number(r.test_count || 0), 0);
      const totLab = filtered.reduce((s, r) => s + Number(r.lab_count || 0), 0);
      const totRad = filtered.reduce((s, r) => s + Number(r.radiology_count || 0), 0);
      const totOther = filtered.reduce((s, r) => s + Number(r.other_count || 0), 0);

      return (
        <StyledTable>
          <thead>
            <tr>
              <th style={{ width: "6%" }}>Sl.No</th>
              <th style={{ width: "22%" }}>Date</th>
              <th style={{ width: "14%", textAlign: "right" }}>Bills</th>
              <th style={{ width: "16%", textAlign: "right" }}>Total Tests</th>
              <th style={{ width: "14%", textAlign: "right" }}>Lab</th>
              <th style={{ width: "14%", textAlign: "right" }}>Radiology</th>
              <th style={{ width: "14%", textAlign: "right" }}>Other</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={r.date || i}>
                <td>{i + 1}</td>
                <td style={{ fontWeight: 700 }}>{r.date ? dayjs(r.date).format("DD-MM-YYYY") : "-"}</td>
                <td style={{ textAlign: "right" }}>{r.bill_count}</td>
                <td style={{ textAlign: "right", fontWeight: 700 }}>{r.test_count}</td>
                <td style={{ textAlign: "right" }}>{r.lab_count}</td>
                <td style={{ textAlign: "right" }}>{r.radiology_count}</td>
                <td style={{ textAlign: "right" }}>{r.other_count}</td>
              </tr>
            ))}
            <tr className="GrandTotal grand-total-row">
              <td colSpan={2} style={{ fontWeight: 800 }}>Grand Total -&gt;</td>
              <td style={{ textAlign: "right", fontWeight: 800 }}>{totBills}</td>
              <td style={{ textAlign: "right", fontWeight: 800 }}>{totTests}</td>
              <td style={{ textAlign: "right", fontWeight: 800 }}>{totLab}</td>
              <td style={{ textAlign: "right", fontWeight: 800 }}>{totRad}</td>
              <td style={{ textAlign: "right", fontWeight: 800 }}>{totOther}</td>
            </tr>
          </tbody>
        </StyledTable>
      );
    }

    if (reportType === "cash_and_credit_records" || reportType === "op_pharmacy_bills") {
      const isCashCred = reportType === "cash_and_credit_records";
      const groups = groupByDateHeadSubHead(filtered, (r) => (isCashCred ? r.date : r.bill_date));
      const colCount = 7;
      let runningSno = 0;

      return (
        <StyledTable>
          <thead>
            <tr>
              <th style={{ width: "6%" }}>Sl no</th>
              <th style={{ width: "25%" }}>Patient Name</th>
              <th style={{ width: "14%" }}>OP No</th>
              <th style={{ width: "13%" }}>IP No</th>
              <th style={{ width: "17%" }}>{isCashCred ? "Bill Type" : "Doctor"}</th>
              <th style={{ width: "16%" }}>BillNumber</th>
              <th style={{ width: "9%" }}>Cashier</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((dg) => (
              <React.Fragment key={dg.date}>
                <tr className="DateGroup date-group-header no-excel-subhead">
                  <td
                    colSpan={colCount}
                    style={{
                      color: "#1e40af",
                      fontWeight: 800,
                      padding: "8px 6px 4px",
                      borderTop: "1.5px solid #334155",
                      background: "#ffffff",
                    }}
                  >
                    Billdate : {dg.date}
                  </td>
                </tr>

                {dg.cashItems.length > 0 && (
                  <>
                    <tr className="SectionHeader section-header no-excel-subhead">
                      <td
                        colSpan={colCount}
                        style={{
                          color: "#991b1b",
                          fontWeight: 800,
                          textDecoration: "underline",
                          padding: "4px 6px",
                          background: "#ffffff",
                        }}
                      >
                        Cash Bills
                      </td>
                    </tr>
                    {dg.cashItems.map((r) => {
                      runningSno += 1;
                      return (
                        <tr key={`cash-${r.bill_no}-${runningSno}`}>
                          <td>{runningSno}</td>
                          <td style={{ fontWeight: 600 }}>{r.patient_name || "N/A"}</td>
                          <td style={{ fontFamily: "monospace" }}>{r.uhid || "-"}</td>
                          <td style={{ fontFamily: "monospace" }}>{r.ip_no || "-"}</td>
                          <td>{isCashCred ? r.bill_type || "-" : r.doctor_name || "-"}</td>
                          <td style={{ fontFamily: "monospace", fontWeight: 700 }}>{r.bill_no || "-"}</td>
                          <td>{r.cashier || "-"}</td>
                        </tr>
                      );
                    })}
                    <tr className="SubtotalRow subtotal-row no-excel-subhead">
                      <td
                        colSpan={colCount}
                        style={{
                          textAlign: "right",
                          fontWeight: 700,
                          color: "#991b1b",
                          background: "#f8fafc",
                          padding: "4px 8px",
                          borderTop: "1px solid #94a3b8",
                          borderBottom: "1px solid #94a3b8",
                        }}
                      >
                        Cash Bills — Bills : {dg.cashItems.length}
                      </td>
                    </tr>
                  </>
                )}

                {dg.creditSections.length > 0 && (
                  <>
                    <tr className="SectionHeader section-header no-excel-subhead">
                      <td
                        colSpan={colCount}
                        style={{
                          color: "#991b1b",
                          fontWeight: 800,
                          textDecoration: "underline",
                          padding: "6px 6px 2px",
                          background: "#ffffff",
                        }}
                      >
                        Credit Bills
                      </td>
                    </tr>
                    {dg.creditSections.map((sec) => (
                      <React.Fragment key={`${dg.date}-${sec.subHead}`}>
                        <tr className="SectionHeader section-header no-excel-subhead">
                          <td
                            colSpan={colCount}
                            style={{
                              color: "#0f172a",
                              fontWeight: 800,
                              textDecoration: "underline",
                              padding: "4px 6px 4px 12px",
                              background: "#f8fafc",
                            }}
                          >
                            {sec.subHead}
                          </td>
                        </tr>
                        {sec.items.map((r) => {
                          runningSno += 1;
                          return (
                            <tr key={`cred-${sec.subHead}-${r.bill_no}-${runningSno}`}>
                              <td>{runningSno}</td>
                              <td style={{ fontWeight: 600 }}>{r.patient_name || "N/A"}</td>
                              <td style={{ fontFamily: "monospace" }}>{r.uhid || "-"}</td>
                              <td style={{ fontFamily: "monospace" }}>{r.ip_no || "-"}</td>
                              <td>{isCashCred ? r.bill_type || "-" : r.doctor_name || "-"}</td>
                              <td style={{ fontFamily: "monospace", fontWeight: 700 }}>{r.bill_no || "-"}</td>
                              <td>{r.cashier || "-"}</td>
                            </tr>
                          );
                        })}
                        <tr className="SubtotalRow subtotal-row no-excel-subhead">
                          <td
                            colSpan={colCount}
                            style={{
                              textAlign: "right",
                              fontWeight: 700,
                              background: "#f8fafc",
                              padding: "4px 8px",
                            }}
                          >
                            {sec.subHead} — Bills : {sec.items.length}
                          </td>
                        </tr>
                      </React.Fragment>
                    ))}
                    <tr className="SubtotalRow subtotal-row no-excel-subhead">
                      <td
                        colSpan={colCount}
                        style={{
                          textAlign: "right",
                          fontWeight: 800,
                          color: "#991b1b",
                          background: "#f8fafc",
                          padding: "4px 8px",
                          borderTop: "1px solid #64748b",
                        }}
                      >
                        Credit Bills — Bills : {dg.creditTotal}
                      </td>
                    </tr>
                  </>
                )}

                <tr className="SubtotalRow subtotal-row no-excel-subhead">
                  <td
                    colSpan={colCount}
                    style={{
                      textAlign: "right",
                      fontWeight: 800,
                      color: "#1e40af",
                      background: "#eff6ff",
                      padding: "5px 8px",
                      borderTop: "1.5px solid #1e40af",
                      borderBottom: "1.5px solid #1e40af",
                    }}
                  >
                    Day Total ({dg.date}) — Bills : {dg.dayTotal}
                  </td>
                </tr>
              </React.Fragment>
            ))}

            <tr className="GrandTotal grand-total-row">
              <td
                colSpan={colCount}
                style={{
                  textAlign: "right",
                  fontWeight: 800,
                  background: "#f0fdfa",
                  padding: "6px 8px",
                  borderTop: "2px solid #0f172a",
                  borderBottom: "2px solid #0f172a",
                }}
              >
                Total Bills : {filtered.length}
              </td>
            </tr>
          </tbody>
        </StyledTable>
      );
    }

    if (reportType === "op_patients") {
      const groups = groupByDateAndSubHead(filtered, (r) => r.created_date, (r) => r.doctorName || "General Consultation");
      return (
        <StyledTable>
          <thead>
            <tr>
              <th style={{ width: "4%" }}>#</th>
              <th style={{ width: "9%" }}>UHID</th>
              <th style={{ width: "6%" }}>Type</th>
              <th style={{ width: "9%" }}>Bill No</th>
              <th style={{ width: "14%" }}>Patient Name</th>
              <th style={{ width: "8%" }}>Age/Gen</th>
              <th style={{ width: "9%" }}>Mobile</th>
              <th style={{ width: "10%" }}>Visit Date</th>
              <th style={{ width: "12%" }}>Doctor</th>
              <th style={{ width: "9%" }}>Referred By</th>
              <th style={{ width: "10%" }}>Patient Type</th>
            </tr>
          </thead>
          <tbody>
            {renderGroupedRows(groups, 11, "Visits", (r, sno) => (
              <tr key={r._id || `${r.bill_number}-${sno}`}>
                <td>{sno}</td>
                <td style={{ fontFamily: "monospace" }}>{r.uhid || "-"}</td>
                <td><Pill $bg={r.reg_type === "NEW" ? "#dcfce7" : "#dbeafe"} $color={r.reg_type === "NEW" ? "#15803d" : "#1d4ed8"}>{r.reg_type || (r.is_new ? "NEW" : "RENEW")}</Pill></td>
                <td style={{ fontFamily: "monospace" }}>{r.bill_number || "-"}</td>
                <td style={{ fontWeight: 600 }}>{r.patient_name || `${r.firstName || ""} ${r.lastName || ""}`.trim() || "N/A"}</td>
                <td>{`${r.age || "-"}/${r.gender || "-"}`}</td>
                <td>{r.mobilePhone || "-"}</td>
                <td>{r.created_date ? dayjs(r.created_date).format("DD-MM-YYYY HH:mm") : "-"}</td>
                <td>{r.doctorName || "N/A"}</td>
                <td>{r.referredBy || "Direct"}</td>
                <td>
                  <Pill $bg={String(r.patient_type || "").startsWith("Credit") ? "#fef3c7" : "#f1f5f9"} $color={String(r.patient_type || "").startsWith("Credit") ? "#92400e" : "#334155"}>
                    {r.patient_type || "Cash"}
                  </Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </StyledTable>
      );
    }

    if (reportType === "referred_patients") {
      const groups = groupByDateAndSubHead(filtered, (r) => r.created_date || r.registration_date, (r) => r.referredBy || "Direct");
      return (
        <StyledTable>
          <thead>
            <tr>
              <th style={{ width: "5%" }}>#</th>
              <th style={{ width: "11%" }}>UHID</th>
              <th style={{ width: "8%" }}>Type</th>
              <th style={{ width: "18%" }}>Patient Name</th>
              <th style={{ width: "10%" }}>Age/Gen</th>
              <th style={{ width: "11%" }}>Mobile</th>
              <th style={{ width: "10%" }}>Reg Date</th>
              <th style={{ width: "13%" }}>Referred By</th>
              <th style={{ width: "14%" }}>Doctor</th>
            </tr>
          </thead>
          <tbody>
            {renderGroupedRows(groups, 9, "Patients", (r, sno) => (
              <tr key={r._id || sno}>
                <td>{sno}</td>
                <td style={{ fontFamily: "monospace" }}>{r.uhid || "-"}</td>
                <td>{r.reg_type || (r.is_new ? "NEW" : "RENEW")}</td>
                <td style={{ fontWeight: 600 }}>{r.patient_name || `${r.firstName || ""} ${r.lastName || ""}`.trim() || "N/A"}</td>
                <td>{`${r.age || "-"}/${r.gender || "-"}`}</td>
                <td>{r.mobilePhone || "-"}</td>
                <td>{r.created_date ? dayjs(r.created_date).format("DD-MM-YYYY") : r.registration_date || "-"}</td>
                <td>{r.referredBy || "Direct"}</td>
                <td>{r.doctorName || "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </StyledTable>
      );
    }

    if (reportType === "admission_register" || reportType === "doctor_wise_admission") {
      const groups = groupByDateAndSubHead(filtered, (r) => r.admissionDateTime, (r) => r.admittingDoctor || "General");
      return (
        <StyledTable>
          <thead>
            <tr>
              <th style={{ width: "4%" }}>#</th>
              <th style={{ width: "10%" }}>IP Number</th>
              <th style={{ width: "9%" }}>UHID</th>
              <th style={{ width: "13%" }}>Patient Name</th>
              <th style={{ width: "10%" }}>Admit Date</th>
              <th style={{ width: "8%" }}>Room / Bed</th>
              <th style={{ width: "9%" }}>Room Category</th>
              <th style={{ width: "11%" }}>Doctor</th>
              <th style={{ width: "9%" }}>Doctor Dept</th>
              <th style={{ width: "8%" }}>Reason</th>
              <th style={{ width: "9%" }}>Patient Type</th>
            </tr>
          </thead>
          <tbody>
            {renderGroupedRows(groups, 11, "Admissions", (r, sno) => (
              <tr key={r._id || sno}>
                <td>{sno}</td>
                <td style={{ fontFamily: "monospace", fontWeight: 700 }}>{r.ipNumber || "-"}</td>
                <td style={{ fontFamily: "monospace" }}>{r.uhid || "-"}</td>
                <td style={{ fontWeight: 600 }}>{r.patient_name || `${r.firstName || ""} ${r.lastName || ""}`.trim() || "N/A"}</td>
                <td>{r.admissionDateTime ? dayjs(r.admissionDateTime).format("DD-MM-YYYY HH:mm") : "-"}</td>
                <td>{r.roomNo || "-"} / {r.bedNo || "-"}</td>
                <td>{r.room_category || "-"}</td>
                <td>{r.admittingDoctor || "N/A"}</td>
                <td>{r.doctor_department || "-"}</td>
                <td>{r.reasonForAdmission || "-"}</td>
                <td>
                  <Pill $bg={String(r.patient_type || "").startsWith("Credit") ? "#fef3c7" : "#f1f5f9"} $color={String(r.patient_type || "").startsWith("Credit") ? "#92400e" : "#334155"}>
                    {r.patient_type || "Cash"}
                  </Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </StyledTable>
      );
    }

    if (reportType === "discharge_register") {
      const groups = groupByDateAndSubHead(filtered, (r) => r.dod, (r) => r.admitting_doctor || "General");
      return (
        <StyledTable>
          <thead>
            <tr>
              <th style={{ width: "3%" }}>#</th>
              <th style={{ width: "9%" }}>IP No</th>
              <th style={{ width: "8%" }}>UHID</th>
              <th style={{ width: "12%" }}>Patient Name</th>
              <th style={{ width: "7%" }}>Age/Gen</th>
              <th style={{ width: "8%" }}>Mobile</th>
              <th style={{ width: "7%" }}>Admit</th>
              <th style={{ width: "8%" }}>Discharge</th>
              <th style={{ width: "8%" }}>Room Category</th>
              <th style={{ width: "9%" }}>Doctor</th>
              <th style={{ width: "8%" }}>Doctor Dept</th>
              <th style={{ width: "6%" }}>Bill No</th>
              <th style={{ width: "7%" }}>Patient Type</th>
            </tr>
          </thead>
          <tbody>
            {renderGroupedRows(groups, 13, "Discharges", (r, sno) => (
              <tr key={`${r.ipNo}-${sno}`}>
                <td>{sno}</td>
                <td style={{ fontFamily: "monospace", fontWeight: 700 }}>{r.ipNo || "-"}</td>
                <td style={{ fontFamily: "monospace" }}>{r.uhid || "-"}</td>
                <td style={{ fontWeight: 600 }}>{r.patient_name || "N/A"}</td>
                <td>{`${r.age || "-"}/${r.gender || "-"}`}</td>
                <td>{r.mobile || "-"}</td>
                <td>{r.admission_date ? dayjs(r.admission_date).format("DD-MM-YYYY") : "-"}</td>
                <td>{r.dod ? dayjs(r.dod).format("DD-MM-YYYY HH:mm") : "-"}</td>
                <td>{r.room_category || "-"}</td>
                <td>{r.admitting_doctor || "N/A"}</td>
                <td>{r.doctor_department || "-"}</td>
                <td style={{ fontFamily: "monospace" }}>{r.bill_no || "-"}</td>
                <td>
                  <Pill $bg={String(r.patient_type || "").startsWith("Credit") ? "#fef3c7" : "#f1f5f9"} $color={String(r.patient_type || "").startsWith("Credit") ? "#92400e" : "#334155"}>
                    {r.patient_type || "Cash"}
                  </Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </StyledTable>
      );
    }

    if (reportType === "doctor_wise_ip_collection") {
      const totPats = filtered.reduce((s, r) => s + Number(r.patient_count || 0), 0);
      const totBills = filtered.reduce((s, r) => s + Number(r.bill_count || 0), 0);
      return (
        <StyledTable>
          <thead>
            <tr>
              <th style={{ width: "8%" }}>#</th>
              <th style={{ width: "52%" }}>Doctor Name</th>
              <th style={{ width: "20%", textAlign: "right" }}>Patient Count</th>
              <th style={{ width: "20%", textAlign: "right" }}>Bill Count</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={`${r.doctor_name}-${i}`}>
                <td>{i + 1}</td>
                <td style={{ fontWeight: 700 }}>{r.doctor_name || "N/A"}</td>
                <td style={{ textAlign: "right" }}>{r.patient_count || 0}</td>
                <td style={{ textAlign: "right" }}>{r.bill_count || 0}</td>
              </tr>
            ))}
            <tr className="GrandTotal grand-total-row">
              <td colSpan={2} style={{ fontWeight: 800 }}>Grand Total -&gt; ({filtered.length} Doctors)</td>
              <td style={{ textAlign: "right", fontWeight: 800 }}>{totPats}</td>
              <td style={{ textAlign: "right", fontWeight: 800 }}>{totBills}</td>
            </tr>
          </tbody>
        </StyledTable>
      );
    }

    if (reportType === "new_born_babies") {
      const groups = groupByDateAndSubHead(filtered, (r) => r.created_date || r.registration_date, (r) => r.pediatrician_responsible || "Pediatrician");
      return (
        <StyledTable>
          <thead>
            <tr>
              <th style={{ width: "5%" }}>#</th>
              <th style={{ width: "12%" }}>Baby UHID</th>
              <th style={{ width: "18%" }}>Baby Name</th>
              <th style={{ width: "12%" }}>Mother UHID</th>
              <th style={{ width: "11%" }}>Birth Date</th>
              <th style={{ width: "10%" }}>Time</th>
              <th style={{ width: "9%" }}>Weight</th>
              <th style={{ width: "8%" }}>Gender</th>
              <th style={{ width: "15%" }}>Pediatrician</th>
            </tr>
          </thead>
          <tbody>
            {renderGroupedRows(groups, 9, "Newborns", (r, sno) => (
              <tr key={r._id || sno}>
                <td>{sno}</td>
                <td style={{ fontFamily: "monospace" }}>{r.uhid || "-"}</td>
                <td style={{ fontWeight: 600 }}>{`${r.firstName || ""} ${r.lastName || ""}`.trim() || `Baby of ${r.mothers_uhid_no || "Mother"}`}</td>
                <td style={{ fontFamily: "monospace" }}>{r.mothers_uhid_no || "-"}</td>
                <td>{r.created_date ? dayjs(r.created_date).format("DD-MM-YYYY") : r.registration_date || "-"}</td>
                <td>{`${r.birth_time || ""} ${r.birth_time_am_pm || ""}`.trim() || "-"}</td>
                <td>{r.weight ? `${r.weight} kg` : "-"}</td>
                <td>{r.gender || "-"}</td>
                <td>{r.pediatrician_responsible || "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </StyledTable>
      );
    }

    return null;
  };

  return (
    <ReportWrap>
      <PrintHeader className="no-print">
        <div>
          <h2>{title}</h2>
          <div className="meta">
            Period: <strong>{dayjs(startStr).format("DD/MM/YYYY")}</strong> to <strong>{dayjs(endStr).format("DD/MM/YYYY")}</strong>
          </div>
        </div>
        <div className="right-meta">
          <div>Generated: {dayjs().format("DD/MM/YYYY HH:mm")}</div>
          <div>Records: {filtered.length}</div>
        </div>
      </PrintHeader>

      <SummaryStrip className="no-print">
        {kpis.map((k, idx) => (
          <KpiBox key={idx} $color={k.color}>
            <div className="lbl">{k.label}</div>
            <div className="val">{k.value}</div>
          </KpiBox>
        ))}
      </SummaryStrip>

      {renderTable()}
    </ReportWrap>
  );
};

export default FrontOfficeReportTable;
