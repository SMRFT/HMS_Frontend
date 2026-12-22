import React, { useState, useEffect, useCallback } from "react";
import styled from "styled-components";
import { toast } from "react-toastify";
import apiRequest from "../../Auth/apiRequest";
import smrftLogo from "../Images/smrft_logo.png";

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.58);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1300;
  padding: 16px;
`;

const Box = styled.div`
  background: #fff;
  border-radius: 12px;
  width: 100%;
  max-width: 560px;
  overflow: hidden;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.28);
`;

const Head = styled.div`
  background: #0f766e;
  color: #fff;
  padding: 14px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-size: 1rem;
    font-weight: 700;
  }

  button {
    background: transparent;
    border: none;
    color: #fff;
    font-size: 1.3rem;
    cursor: pointer;
    line-height: 1;
  }
`;

const Body = styled.div`
  padding: 16px 18px;
  max-height: 75vh;
  overflow-y: auto;
`;

const Foot = styled.div`
  padding: 12px 18px;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
`;

const Btn = styled.button`
  padding: 8px 16px;
  border-radius: 7px;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  border: ${(p) => (p.$ghost ? "1px solid #cbd5e1" : "none")};
  background: ${(p) => (p.$ghost ? "#fff" : "#0f766e")};
  color: ${(p) => (p.$ghost ? "#475569" : "#fff")};

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

const numberToWords = (num) => {
  const n = Math.round(Math.abs(parseFloat(num) || 0));
  if (n === 0) return "ZERO";
  const a = [
    "", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE",
    "TEN", "ELEVEN", "TWELVE", "THIRTEEN", "FOURTEEN", "FIFTEEN", "SIXTEEN",
    "SEVENTEEN", "EIGHTEEN", "NINETEEN",
  ];
  const b = ["", "", "TWENTY", "THIRTY", "FORTY", "FIFTY", "SIXTY", "SEVENTY", "EIGHTY", "NINETY"];
  const two = (x) => (x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? " " + a[x % 10] : ""));
  const three = (x) => {
    const h = Math.floor(x / 100);
    const rem = x % 100;
    return (h ? a[h] + " HUNDRED" + (rem ? " " : "") : "") + (rem ? two(rem) : "");
  };
  let out = "";
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thou = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  if (crore) out += three(crore) + " CRORE ";
  if (lakh) out += two(lakh) + " LAKH ";
  if (thou) out += two(thou) + " THOUSAND ";
  if (rest) out += three(rest);
  return out.trim();
};

const sanitizeAmount = (val) => {
  const s = String(val ?? "").replace(/[^0-9.]/g, "");
  const parts = s.split(".");
  return parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : s;
};

const fmtDate = (val) => {
  const d = val ? new Date(val) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Kolkata" });
};

const DischargeReceiptModal = ({ isOpen, bill, onClose }) => {
  const BASE = process.env.REACT_APP_BACKEND_HMS_BASE_URL;
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedReceipt, setSavedReceipt] = useState(null);
  const [nextReceiptNo, setNextReceiptNo] = useState("00001");
  const [roomNo, setRoomNo] = useState("");
  const [amount, setAmount] = useState("");
  const [remarks, setRemarks] = useState("");

  const pd = bill?.patient_details || {};
  const patientName = String(
    bill?.patient_name ||
      pd.patient_name ||
      [pd.salutation, pd.firstName, pd.middleName, pd.lastName].filter(Boolean).join(" ") ||
      "—"
  ).trim();
  const billNo = String(bill?.insurance_bill_number || bill?.bill_no || "").trim();
  const ipNumber = String(bill?.ip_number || bill?.ipNumber || pd.ip_number || pd.ipNumber || "").trim();
  const uhid = String(bill?.uhid || pd.uhid || "").trim();

  const fetchReceiptStatus = useCallback(async () => {
    if (!bill) return;
    setLoading(true);
    setSavedReceipt(null);
    setAmount("");
    setRemarks("");
    try {
      const qs = new URLSearchParams();
      if (bill.discharge_id != null) qs.set("discharge_id", String(bill.discharge_id));
      if (ipNumber) qs.set("ip_number", ipNumber);
      if (billNo) qs.set("bill_no", billNo);

      const res = await apiRequest(`${BASE}discharge-receipt/?${qs.toString()}`, "GET");
      if (res?.success) {
        const existing = res.data?.data || null;
        setSavedReceipt(existing);
        setNextReceiptNo(res.data?.next_receipt_no || "00001");
        const resolvedRoom = String(
          existing?.room_no || res.data?.room_no || bill.room_no || pd.room_no || pd.roomNo || ""
        ).trim();
        setRoomNo(resolvedRoom);
      }
    } catch {
      toast.error("Failed to check discharge receipt status");
    } finally {
      setLoading(false);
    }
  }, [BASE, bill, ipNumber, billNo, pd.room_no, pd.roomNo]);

  useEffect(() => {
    if (isOpen && bill) {
      fetchReceiptStatus();
    }
  }, [isOpen, bill, fetchReceiptStatus]);

  const printReceiptIframe = (rcpt) => {
    if (!rcpt) return;
    const rcptAmt = parseFloat(rcpt.amount) || 0;
    const words = rcpt.amount_in_words || `RUPEE(S) ${numberToWords(rcptAmt)} ONLY`;
    const dateStr = fmtDate(rcpt.receipt_date || new Date());
    const issuedBy =
      rcpt.created_by_name ||
      localStorage.getItem("name") ||
      localStorage.getItem("employeeName") ||
      rcpt.created_by ||
      "—";

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Discharge Receipt - ${rcpt.receipt_no}</title>
          <style>
            @page { size: A5 landscape; margin: 8mm; }
            * { box-sizing: border-box; }
            body { font-family: Arial, Helvetica, sans-serif; margin: 0; padding: 12px; color: #111; background: #fff; }
            .receipt-box { max-width: 620px; margin: 0 auto; border: 2px solid #0f766e; border-radius: 6px; padding: 16px 20px; }
            .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #0f766e; padding-bottom: 10px; margin-bottom: 12px; }
            .brand { display: flex; align-items: center; gap: 10px; }
            .brand img { width: 46px; height: 46px; object-fit: contain; }
            .brand h2 { margin: 0; font-size: 16px; color: #0f766e; text-transform: uppercase; }
            .brand p { margin: 2px 0 0; font-size: 11px; color: #334155; }
            .title-badge { background: #0f766e; color: #fff; font-weight: 800; font-size: 13px; padding: 5px 12px; border-radius: 4px; letter-spacing: 0.6px; }
            .meta { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 12.5px; }
            .row { display: flex; gap: 8px; margin-bottom: 9px; font-size: 12.5px; align-items: baseline; }
            .lbl { font-weight: 700; color: #334155; min-width: 125px; }
            .val { flex: 1; border-bottom: 1px solid #94a3b8; padding-bottom: 2px; font-weight: 600; }
            .amt-box { margin: 12px 0; padding: 10px 12px; background: #f0fdfa; border: 1px dashed #0f766e; border-radius: 6px; }
            .amt-num { font-size: 16px; font-weight: 800; color: #0f766e; }
            .amt-words { font-size: 11.5px; font-weight: 700; color: #1e293b; margin-top: 4px; text-transform: uppercase; }
            .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 28px; font-size: 12px; }
            .sig { border-top: 1px solid #334155; padding-top: 4px; min-width: 150px; text-align: center; font-weight: 700; }
          </style>
        </head>
        <body>
          <div class="receipt-box">
            <div class="hdr">
              <div class="brand">
                <img src="${smrftLogo}" alt="Shanmuga Logo" onerror="this.style.display='none'" />
                <div>
                  <h2>Shanmuga Hospital Limited</h2>
                  <p>51/24, Saradha College Road, Salem - 636007 &nbsp;|&nbsp; Ph: 04272706666</p>
                </div>
              </div>
              <div class="title-badge">DISCHARGE RECEIPT</div>
            </div>

            <div class="meta">
              <div><strong>Receipt No :</strong> ${rcpt.receipt_no}</div>
              <div><strong>Date :</strong> ${dateStr}</div>
            </div>

            <div class="row"><span class="lbl">Patient Name :</span><span class="val">${rcpt.patient_name || patientName}</span></div>
            <div class="row"><span class="lbl">UHID / IP No :</span><span class="val">${rcpt.uhid || uhid || "—"} &nbsp;/&nbsp; ${rcpt.ip_number || ipNumber || "—"}</span></div>
            <div class="row"><span class="lbl">Room No :</span><span class="val">${rcpt.room_no || roomNo || "—"}</span></div>
            <div class="row"><span class="lbl">Bill No :</span><span class="val">${rcpt.bill_no || billNo || "—"}</span></div>
            ${rcpt.remarks ? `<div class="row"><span class="lbl">Remarks :</span><span class="val">${rcpt.remarks}</span></div>` : ""}

            <div class="amt-box">
              <div class="amt-num">Amount Received : ₹ ${rcptAmt.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              <div class="amt-words">Rupees in Words : ${words}</div>
            </div>

            <div class="footer">
              <div><strong>Prepared By :</strong> ${issuedBy}</div>
              <div class="sig">Authorised Signature</div>
            </div>
          </div>
        </body>
      </html>
    `;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      iframe.onload = () => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 1000);
      };
    }
  };

  const handleSaveAndPrint = async () => {
    const numAmt = parseFloat(amount) || 0;
    if (numAmt <= 0) {
      toast.error("Please enter a valid receipt amount");
      return;
    }
    setSaving(true);
    try {
      const words = `RUPEE(S) ${numberToWords(numAmt)} ONLY`;
      const payload = {
        discharge_id: bill.discharge_id,
        bill_no: billNo,
        uhid,
        ip_number: ipNumber,
        patient_name: patientName,
        room_no: roomNo,
        amount: numAmt,
        amount_in_words: words,
        remarks: remarks.trim(),
        created_by_name:
          localStorage.getItem("name") ||
          localStorage.getItem("employeeName") ||
          localStorage.getItem("userName") ||
          "",
      };
      const res = await apiRequest(`${BASE}discharge-receipt/`, "POST", payload);
      if (res?.success && res.data?.data) {
        const rcpt = res.data.data;
        setSavedReceipt(rcpt);
        toast.success(`Receipt #${rcpt.receipt_no} saved`);
        printReceiptIframe(rcpt);
      } else {
        toast.error(res?.error || res?.data?.error || "Failed to save discharge receipt");
      }
    } catch {
      toast.error("Error saving discharge receipt");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !bill) return null;

  const amtNum = parseFloat(amount) || 0;
  const liveWords = amtNum > 0 ? `RUPEE(S) ${numberToWords(amtNum)} ONLY` : "";

  return (
    <Overlay onClick={onClose}>
      <Box onClick={(e) => e.stopPropagation()}>
        <Head>
          <h3>🧾 Discharge Receipt {savedReceipt ? `— #${savedReceipt.receipt_no}` : ""}</h3>
          <button onClick={onClose} aria-label="Close">×</button>
        </Head>

        <Body>
          {loading ? (
            <div style={{ textAlign: "center", padding: "24px", color: "#64748b" }}>Loading receipt details...</div>
          ) : savedReceipt ? (
            <div style={{ border: "2px solid #0f766e", borderRadius: 8, padding: "14px 16px", background: "#fff" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1.5px solid #0f766e", paddingBottom: 8, marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <img src={smrftLogo} alt="Shanmuga Logo" style={{ width: 40, height: 40, objectFit: "contain" }} />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#0f766e" }}>SHANMUGA HOSPITAL LIMITED</div>
                    <div style={{ fontSize: "0.7rem", color: "#475569" }}>51/24, Saradha College Road, Salem - 636007</div>
                  </div>
                </div>
                <div style={{ background: "#0f766e", color: "#fff", padding: "4px 10px", borderRadius: 4, fontWeight: 800, fontSize: "0.75rem" }}>
                  DISCHARGE RECEIPT
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", marginBottom: 10 }}>
                <div><strong>Receipt No :</strong> {savedReceipt.receipt_no}</div>
                <div><strong>Date :</strong> {fmtDate(savedReceipt.receipt_date)}</div>
              </div>

              <div style={{ fontSize: "0.83rem", display: "grid", gap: 6 }}>
                <div><strong>Patient Name :</strong> {savedReceipt.patient_name || patientName}</div>
                <div><strong>UHID / IP No :</strong> {savedReceipt.uhid || uhid || "—"} / {savedReceipt.ip_number || ipNumber || "—"}</div>
                <div><strong>Room No :</strong> {savedReceipt.room_no || roomNo || "—"}</div>
                <div><strong>Bill No :</strong> {savedReceipt.bill_no || billNo || "—"}</div>
                {savedReceipt.remarks && <div><strong>Remarks :</strong> {savedReceipt.remarks}</div>}
              </div>

              <div style={{ marginTop: 12, padding: "10px 12px", background: "#f0fdfa", border: "1px dashed #0f766e", borderRadius: 6 }}>
                <div style={{ fontSize: "1rem", fontWeight: 800, color: "#0f766e" }}>
                  Amount : ₹ {(parseFloat(savedReceipt.amount) || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#1e293b", marginTop: 4 }}>
                  {savedReceipt.amount_in_words || `RUPEE(S) ${numberToWords(savedReceipt.amount)} ONLY`}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: 12, fontSize: "0.82rem" }}>
                <div>
                  <div style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 700 }}>RECEIPT NO (AUTO)</div>
                  <div style={{ fontWeight: 800, color: "#0f766e" }}>{nextReceiptNo}</div>
                </div>
                <div>
                  <div style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 700 }}>DATE</div>
                  <div style={{ fontWeight: 700 }}>{fmtDate(new Date())}</div>
                </div>
                <div>
                  <div style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 700 }}>PATIENT NAME</div>
                  <div style={{ fontWeight: 700 }}>{patientName}</div>
                </div>
                <div>
                  <div style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 700 }}>ROOM NO</div>
                  <div style={{ fontWeight: 700 }}>{roomNo || "—"}</div>
                </div>
                <div>
                  <div style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 700 }}>IP NO / UHID</div>
                  <div style={{ fontWeight: 600 }}>{ipNumber || "—"} / {uhid || "—"}</div>
                </div>
                <div>
                  <div style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 700 }}>BILL NO</div>
                  <div style={{ fontWeight: 600 }}>{billNo || "—"}</div>
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "#334155", marginBottom: 4 }}>
                  Amount (₹) *
                </label>
                <input
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(sanitizeAmount(e.target.value))}
                  placeholder="Enter receipt amount..."
                  autoFocus
                  style={{ width: "100%", padding: "8px 10px", fontSize: "0.92rem", fontWeight: 700, border: "1.5px solid #0f766e", borderRadius: 7, outline: "none" }}
                />
                {liveWords && (
                  <div style={{ marginTop: 6, padding: "6px 10px", background: "#f0fdfa", border: "1px dashed #0f766e", borderRadius: 6, fontSize: "0.76rem", fontWeight: 700, color: "#0f766e" }}>
                    {liveWords}
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "#334155", marginBottom: 4 }}>
                  Remarks (Optional)
                </label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Optional receipt remarks..."
                  style={{ width: "100%", padding: "8px 10px", fontSize: "0.84rem", border: "1.5px solid #cbd5e1", borderRadius: 7, outline: "none" }}
                />
              </div>
            </div>
          )}
        </Body>

        <Foot>
          <Btn $ghost onClick={onClose} disabled={saving}>Close</Btn>
          {!loading && savedReceipt ? (
            <Btn onClick={() => printReceiptIframe(savedReceipt)}>🖨️ Print Receipt</Btn>
          ) : !loading ? (
            <Btn onClick={handleSaveAndPrint} disabled={saving || amtNum <= 0}>
              {saving ? "Saving..." : "🖨️ Save & Print Receipt"}
            </Btn>
          ) : null}
        </Foot>
      </Box>
    </Overlay>
  );
};

export default DischargeReceiptModal;
