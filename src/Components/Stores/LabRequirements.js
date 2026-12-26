import React, { useState, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import styled, { keyframes } from "styled-components";
import dayjs from "dayjs";
import apiRequest from "../../Auth/apiRequest";

const Hmsbaseurl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`;

const PageWrapper = styled.div`
  min-height: 100vh;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #f0fdf4 100%);
  font-family: "Inter", "Segoe UI", sans-serif;
`;

const Header = styled.div`
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
  padding: clamp(18px, 2.2vw, 28px) clamp(16px, 3vw, 40px);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  box-shadow: 0 4px 20px rgba(13, 148, 136, 0.3);
  h1 {
    margin: 0;
    font-size: clamp(1.3rem, 2vw, 1.8rem);
    font-weight: 800;
    color: #fff;
  }
`;

const Btn = styled.button`
  padding: 10px 18px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.85rem;
  white-space: nowrap;
  cursor: pointer;
  border: none;
  background: #fff;
  color: #0d9488;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

const StatsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: clamp(12px, 1.5vw, 18px);
  padding: clamp(16px, 2vw, 24px) clamp(16px, 2.5vw, 32px);
  animation: ${fadeIn} 0.4s ease;
`;

const StatCard = styled.div`
  background: white;
  border-radius: 14px;
  padding: clamp(16px, 1.8vw, 22px);
  border: 1px solid #e2e8f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  .lbl {
    font-size: 0.75rem;
    color: #64748b;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .val {
    font-size: clamp(1.5rem, 2.2vw, 2rem);
    font-weight: 800;
    margin-top: 6px;
  }
`;

const FilterBar = styled.div`
  background: white;
  margin: 0 clamp(16px, 2.5vw, 32px) 20px;
  padding: clamp(14px, 1.5vw, 20px) clamp(14px, 2vw, 24px);
  border-radius: 14px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  display: flex;
  gap: 14px;
  align-items: center;
  flex-wrap: wrap;
`;

const SearchInput = styled.input`
  flex: 1;
  min-width: 220px;
  padding: 10px 16px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.9rem;
  outline: none;
  &:focus {
    border-color: #0d9488;
    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.1);
  }
`;

const TableCard = styled.div`
  margin: 0 clamp(16px, 2.5vw, 32px) 32px;
  max-width: 1120px;
  background: white;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  overflow-x: auto;
  animation: ${fadeIn} 0.4s ease;
`;

const Th = styled.th`
  padding: 12px clamp(10px, 1.1vw, 16px);
  font-size: 0.75rem;
  font-weight: 700;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  border-bottom: 2px solid #e2e8f0;
  text-align: left;
  white-space: nowrap;
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
`;

const Td = styled.td`
  padding: 12px clamp(10px, 1.1vw, 16px);
  font-size: 0.875rem;
  color: #334155;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
`;

const Tr = styled.tr`
  transition: background 0.15s;
  &:hover {
    background: #f8fffd;
  }
  &:last-child td {
    border-bottom: none;
  }
`;

const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 0.78rem;
  font-weight: 700;
  background: ${(p) => p.$bg || "#e2e8f0"};
  color: ${(p) => p.$fg || "#334155"};
`;

const ApproveBtn = styled.button`
  padding: 6px 14px;
  border-radius: 8px;
  border: none;
  background: linear-gradient(135deg, #16a34a, #15803d);
  color: #fff;
  font-weight: 700;
  font-size: 0.8rem;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(22, 163, 74, 0.25);
  transition: all 0.15s ease;
  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 4px 10px rgba(22, 163, 74, 0.35);
  }
  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

const QtyInput = styled.input`
  width: 84px;
  padding: 6px 10px;
  border: 1.5px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.88rem;
  font-weight: 700;
  color: #0f766e;
  text-align: center;
  background: #fff;
  outline: none;
  &:focus {
    border-color: #0d9488;
    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.12);
  }
`;

const TabBar = styled.div`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin: 0 clamp(16px, 2.5vw, 32px) 16px;
`;

const TabBtn = styled.button`
  padding: 10px 18px;
  border-radius: 10px;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  border: 1.5px solid ${(p) => (p.$active ? "#0d9488" : "#cbd5e1")};
  background: ${(p) => (p.$active ? "#0d9488" : "#fff")};
  color: ${(p) => (p.$active ? "#fff" : "#334155")};
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.15s ease;
  &:hover {
    border-color: #0d9488;
  }
`;

const TabCount = styled.span`
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 800;
  background: ${(p) => (p.$active ? "rgba(255,255,255,0.22)" : "#e2e8f0")};
  color: ${(p) => (p.$active ? "#fff" : "#0f172a")};
`;

const DateInput = styled.input`
  padding: 9px 12px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.88rem;
  color: #0f172a;
  background: #fff;
  outline: none;
  &:focus {
    border-color: #0d9488;
    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.1);
  }
`;

const LabRequirements = () => {
  const [requests, setRequests] = useState([]);
  const [activeTab, setActiveTab] = useState("pending"); // "pending" | "approved"
  const [loading, setLoading] = useState(false);
  const [approvingId, setApprovingId] = useState(null);
  const [editedReqs, setEditedReqs] = useState({});
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const loadRequirements = async () => {
    setLoading(true);
    try {
      const base = (Hmsbaseurl || "").replace(/\/$/, "");
      const res = await apiRequest(`${base}/get_labitems_requirements/`, "GET");
      if (res.success) {
        const raw = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.data)
            ? res.data.data
            : [];
        setRequests(raw);
      } else {
        toast.error(res.error || "Failed to load lab requirements");
      }
    } catch (err) {
      toast.error("Error loading lab requirements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequirements();
  }, []);

  const handleApprove = async (req) => {
    const requestId = req?.request_id;
    if (!requestId) return;
    const updatedItems = (Array.isArray(req.items) ? req.items : []).map((it, i) => {
      const key = `${requestId}-${i}`;
      const approvedVal =
        editedReqs[key] !== undefined
          ? Number(editedReqs[key] || 0)
          : Number(it.requirements ?? it.quantity ?? 0);
      return {
        ...it,
        approved_qty: approvedVal,
        received: approvedVal,
      };
    });
    setApprovingId(requestId);
    try {
      const base = (Hmsbaseurl || "").replace(/\/$/, "");
      const res = await apiRequest(`${base}/get_labitems_requirements/`, "PATCH", {
        request_id: requestId,
        status: "Approved",
        items: updatedItems,
      });
      if (res.success) {
        toast.success(`Approved ${requestId}`);
        const savedDoc = res.data?.data;
        setRequests((prev) =>
          prev.map((r) =>
            r.request_id === requestId
              ? savedDoc || { ...r, status: "Approved", items: updatedItems }
              : r
          )
        );
      } else {
        toast.error(res.error || res.data?.error || "Failed to approve request");
      }
    } catch (err) {
      toast.error("Error approving request");
    } finally {
      setApprovingId(null);
    }
  };

  const pendingRequests = useMemo(
    () =>
      requests.filter(
        (r) => String(r.status || "Pending").trim().toLowerCase() === "pending"
      ),
    [requests]
  );

  const approvedRequests = useMemo(
    () =>
      requests.filter(
        (r) => String(r.status || "").trim().toLowerCase() === "approved"
      ),
    [requests]
  );

  const tabRequests = activeTab === "approved" ? approvedRequests : pendingRequests;

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tabRequests.filter((req) => {
      const reqDate = String(req.date || "").slice(0, 10);
      if (fromDate && (!reqDate || reqDate < fromDate)) return false;
      if (toDate && (!reqDate || reqDate > toDate)) return false;
      if (!q) return true;
      if (String(req.request_id || "").toLowerCase().includes(q)) return true;
      if (String(req.date || "").toLowerCase().includes(q)) return true;
      return (req.items || []).some((it) =>
        String(it.name || it.itemName || it.item_id || "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [tabRequests, search, fromDate, toDate]);

  const totalPendingItems = useMemo(
    () => pendingRequests.reduce((sum, r) => sum + (Array.isArray(r.items) ? r.items.length : 0), 0),
    [pendingRequests]
  );

  const totalRequestedQty = useMemo(
    () =>
      tabRequests.reduce(
        (sum, r) =>
          sum +
          (Array.isArray(r.items)
            ? r.items.reduce((s, it) => s + Number(it.requirements ?? it.quantity ?? 0), 0)
            : 0),
        0
      ),
    [tabRequests]
  );

  return (
    <PageWrapper>
      <Header>
        <div>
          <h1>Lab Requirements</h1>
        </div>
        <Btn onClick={loadRequirements} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </Btn>
      </Header>

      <StatsRow>
        <StatCard>
          <div className="lbl">Pending Requests</div>
          <div className="val" style={{ color: "#d97706" }}>{pendingRequests.length}</div>
        </StatCard>
        <StatCard>
          <div className="lbl">Approved Requests</div>
          <div className="val" style={{ color: "#16a34a" }}>{approvedRequests.length}</div>
        </StatCard>
        <StatCard>
          <div className="lbl">Pending Items</div>
          <div className="val" style={{ color: "#0f766e" }}>{totalPendingItems}</div>
        </StatCard>
        <StatCard>
          <div className="lbl">Total Requested Qty</div>
          <div className="val" style={{ color: "#0284c7" }}>{totalRequestedQty}</div>
        </StatCard>
      </StatsRow>

      <TabBar>
        <TabBtn $active={activeTab === "pending"} onClick={() => setActiveTab("pending")}>
          Pending
          <TabCount $active={activeTab === "pending"}>{pendingRequests.length}</TabCount>
        </TabBtn>
        <TabBtn $active={activeTab === "approved"} onClick={() => setActiveTab("approved")}>
          Approved
          <TabCount $active={activeTab === "approved"}>{approvedRequests.length}</TabCount>
        </TabBtn>
      </TabBar>

      <FilterBar>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#475569" }}>From</label>
          <DateInput
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
          <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#475569" }}>To</label>
          <DateInput
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={() => {
                setFromDate("");
                setToDate("");
              }}
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                background: "#f8fafc",
                color: "#475569",
                fontWeight: 600,
                fontSize: "0.8rem",
                cursor: "pointer",
              }}
            >
              Clear
            </button>
          )}
        </div>
        <SearchInput
          type="text"
          placeholder="Search by Request ID, Date, or Item Name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </FilterBar>

      <TableCard>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <Th>#</Th>
              <Th>Request ID</Th>
              <Th>Date</Th>
              <Th>Item Name</Th>
              <Th>Available Stock</Th>
              <Th>Requirements</Th>
              <Th>Approved Qty</Th>
              <Th>Status</Th>
              {activeTab === "pending" && <Th>Action</Th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <Td colSpan={activeTab === "pending" ? 9 : 8} style={{ textAlign: "center", padding: 36, color: "#64748b" }}>
                  Loading lab requirements...
                </Td>
              </tr>
            ) : filteredRequests.length === 0 ? (
              <tr>
                <Td colSpan={activeTab === "pending" ? 9 : 8} style={{ textAlign: "center", padding: 36, color: "#94a3b8" }}>
                  No {activeTab} lab requirements found.
                </Td>
              </tr>
            ) : (
              filteredRequests.flatMap((req, idx) => {
                const reqItems = Array.isArray(req.items) && req.items.length > 0 ? req.items : [{}];
                return reqItems.map((it, i) => (
                  <Tr key={`${req.request_id || req.id || idx}-${i}`}>
                    {i === 0 && (
                      <>
                        <Td rowSpan={reqItems.length} style={{ verticalAlign: "top" }}>
                          {idx + 1}
                        </Td>
                        <Td
                          rowSpan={reqItems.length}
                          style={{ fontWeight: 700, color: "#0f766e", verticalAlign: "top" }}
                        >
                          {req.request_id || "—"}
                        </Td>
                        <Td rowSpan={reqItems.length} style={{ verticalAlign: "top" }}>
                          {req.date ? dayjs(req.date).format("DD-MM-YYYY") : "—"}
                        </Td>
                      </>
                    )}
                    <Td style={{ fontWeight: 600, color: "#0f172a" }}>
                      {it.name || it.itemName || it.item_id || "—"}
                    </Td>
                    <Td>
                      <Badge $bg="#e0f2fe" $fg="#0369a1">
                        {it.available_stock ?? 0}
                      </Badge>
                    </Td>
                    <Td style={{ fontWeight: 700, color: "#0f766e" }}>
                      {it.requirements ?? it.quantity ?? 0}
                    </Td>
                    <Td style={{ fontWeight: 700, color: "#15803d" }}>
                      {activeTab === "pending" ? (
                        <QtyInput
                          type="number"
                          min="0"
                          value={
                            editedReqs[`${req.request_id}-${i}`] !== undefined
                              ? editedReqs[`${req.request_id}-${i}`]
                              : (it.requirements ?? it.quantity ?? 0)
                          }
                          onChange={(e) =>
                            setEditedReqs((prev) => ({
                              ...prev,
                              [`${req.request_id}-${i}`]: e.target.value,
                            }))
                          }
                        />
                      ) : (
                        it.approved_qty ?? it.received ?? it.requirements ?? 0
                      )}
                    </Td>
                    {i === 0 && (
                      <>
                        <Td rowSpan={reqItems.length} style={{ verticalAlign: "top" }}>
                          <Badge
                            $bg={activeTab === "approved" ? "#dcfce7" : "#fef3c7"}
                            $fg={activeTab === "approved" ? "#166534" : "#92400e"}
                          >
                            {req.status || "Pending"}
                          </Badge>
                        </Td>
                        {activeTab === "pending" && (
                          <Td rowSpan={reqItems.length} style={{ verticalAlign: "top" }}>
                            <ApproveBtn
                              type="button"
                              disabled={approvingId === req.request_id}
                              onClick={() => handleApprove(req)}
                            >
                              {approvingId === req.request_id ? "Approving..." : "Approve"}
                            </ApproveBtn>
                          </Td>
                        )}
                      </>
                    )}
                  </Tr>
                ));
              })
            )}
          </tbody>
        </table>
      </TableCard>
    </PageWrapper>
  );
};

export default LabRequirements;
