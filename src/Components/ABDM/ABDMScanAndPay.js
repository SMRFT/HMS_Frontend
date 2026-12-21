import React, { useCallback, useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { toast } from "react-toastify";
import ABDMNavShell from "./ABDMNavShell";

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 14px;
  margin-bottom: 20px;
`;

const StatCard = styled.div`
  background: #ffffff;
  border-radius: 14px;
  padding: 16px 20px;
  border: 1px solid #e2e8f0;
  .label {
    font-size: 0.78rem;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
  }
  .value {
    margin-top: 6px;
    font-size: 1.65rem;
    font-weight: 700;
    color: ${(p) => p.$color || "#0f172a"};
  }
`;

const Card = styled.div`
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  padding: 20px 22px;
  margin-bottom: 20px;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  align-items: end;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
`;

const Label = styled.label`
  font-size: 0.8rem;
  font-weight: 600;
  color: #334155;
`;

const Input = styled.input`
  padding: 9px 12px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.9rem;
  &:focus {
    outline: none;
    border-color: #0d9488;
  }
`;

const Button = styled.button`
  padding: 10px 18px;
  border-radius: 10px;
  border: ${(p) => (p.$ghost ? "1px solid #cbd5e1" : "none")};
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  background: ${(p) => (p.$ghost ? "#f8fafc" : "#0d9488")};
  color: ${(p) => (p.$ghost ? "#0f172a" : "#ffffff")};
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  th {
    text-align: left;
    padding: 11px 14px;
    font-size: 0.78rem;
    text-transform: uppercase;
    color: #64748b;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
  }
  td {
    padding: 12px 14px;
    font-size: 0.88rem;
    color: #0f172a;
    border-bottom: 1px solid #f1f5f9;
  }
`;

const Badge = styled.span`
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  background: ${(p) =>
    p.$status === "PAID" ? "#dcfce7" : p.$status === "FAILED" ? "#fee2e2" : "#e0f2fe"};
  color: ${(p) =>
    p.$status === "PAID" ? "#15803d" : p.$status === "FAILED" ? "#b91c1c" : "#0369a1"};
`;

const ABDMScanAndPay = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uhid, setUhid] = useState("");
  const [billNumber, setBillNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [counterId, setCounterId] = useState("OPD-1");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const Hmsbaseurl = process.env.REACT_APP_BACKEND_HMS_BASE_URL || "/";
  const base = Hmsbaseurl.endsWith("/") ? Hmsbaseurl : `${Hmsbaseurl}/`;

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: localStorage.getItem("access_token") || "",
  });

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${base}abdm/scan-pay/orders/`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      }
    } catch {
      toast.error("Failed to fetch Scan & Pay orders");
    } finally {
      setLoading(false);
    }
  }, [base]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCreateOrder = async () => {
    if (!uhid.trim() || Number(amount) <= 0) {
      toast.warning("Enter valid Patient UHID and Amount");
      return;
    }
    try {
      const res = await fetch(`${base}abdm/scan-pay/create-order/`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          uhid: uhid.trim(),
          billNumber: billNumber.trim(),
          amount: Number(amount),
          counterId: counterId.trim() || "OPD-1",
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Open order ${data.order?.orderId || ""} created`);
        setBillNumber("");
        setAmount("");
        fetchOrders();
      } else {
        toast.error(data.error || "Failed to create order");
      }
    } catch {
      toast.error("Error creating Scan & Pay order");
    }
  };

  const filteredOrders = useMemo(() => {
    const q = search.toLowerCase();
    return orders.filter((o) => {
      const matchStatus = statusFilter === "ALL" || (o.status || "RECEIVED") === statusFilter;
      const matchQ = !q || (o.orderId || "").toLowerCase().includes(q) || (o.uhid || "").toLowerCase().includes(q) || (o.billNumber || "").toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [orders, search, statusFilter]);

  const paidCount = orders.filter((o) => o.status === "PAID").length;
  const openCount = orders.filter((o) => o.status === "OPEN" || o.status === "SELECTED").length;

  return (
    <ABDMNavShell
      eyebrow="ABDM Scan & Pay"
      title="Scan & Pay Console"
      subtitle="Manage open counter payment orders and track PHR Scan & Pay notifications"
      actions={
        <Button $ghost onClick={fetchOrders} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh Orders"}
        </Button>
      }
    >

      <StatsGrid>
        <StatCard>
          <div className="label">Total Orders</div>
          <div className="value">{orders.length}</div>
        </StatCard>
        <StatCard $color="#0369a1">
          <div className="label">Open / Selected</div>
          <div className="value">{openCount}</div>
        </StatCard>
        <StatCard $color="#15803d">
          <div className="label">Paid Orders</div>
          <div className="value">{paidCount}</div>
        </StatCard>
      </StatsGrid>

      <Card>
        <div style={{ fontWeight: 700, marginBottom: 12, color: "#0f172a" }}>
          Create Counter Open Order
        </div>
        <FormGrid>
          <Field>
            <Label>Patient UHID</Label>
            <Input value={uhid} onChange={(e) => setUhid(e.target.value)} placeholder="e.g. S023/005486" />
          </Field>
          <Field>
            <Label>Bill Number (Optional)</Label>
            <Input value={billNumber} onChange={(e) => setBillNumber(e.target.value)} placeholder="OP / Lab Bill No" />
          </Field>
          <Field>
            <Label>Amount (₹)</Label>
            <Input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="500" />
          </Field>
          <Field>
            <Label>Counter ID</Label>
            <Input value={counterId} onChange={(e) => setCounterId(e.target.value)} placeholder="OPD-1" />
          </Field>
          <Button onClick={handleCreateOrder}>Create Open Order</Button>
        </FormGrid>
      </Card>

      <Card>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14, alignItems: "center", justifyContent: "space-between" }}>
          <Input
            style={{ minWidth: 240, flex: 1, maxWidth: 340 }}
            placeholder="Search Order ID, UHID, Bill No..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["ALL", "OPEN", "SELECTED", "PAID"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                style={{
                  padding: "6px 12px",
                  borderRadius: 999,
                  border: "1px solid #cbd5e1",
                  background: statusFilter === st ? "#0d9488" : "#f8fafc",
                  color: statusFilter === st ? "#fff" : "#334155",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
        <Table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>UHID</th>
              <th>Bill No</th>
              <th>Amount</th>
              <th>Counter</th>
              <th>Status</th>
              <th>Updated At</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", color: "#64748b", padding: 28 }}>
                  No Scan &amp; Pay orders match your filter.
                </td>
              </tr>
            ) : (
              filteredOrders.map((o, i) => (
                <tr key={o.orderId || o.requestId || i}>
                  <td style={{ fontWeight: 600, fontFamily: "monospace" }}>{o.orderId || o.requestId || "-"}</td>
                  <td>{o.uhid || "-"}</td>
                  <td>{o.billNumber || "-"}</td>
                  <td>{o.amount ? `₹${o.amount}` : "-"}</td>
                  <td>{o.counterId || "-"}</td>
                  <td>
                    <Badge $status={o.status}>{o.status || "RECEIVED"}</Badge>
                  </td>
                  <td style={{ fontSize: "0.8rem", color: "#64748b" }}>
                    {o.updatedAt ? new Date(o.updatedAt).toLocaleString() : "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </Card>
    </ABDMNavShell>
  );
};

export default ABDMScanAndPay;
