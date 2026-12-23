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
  p {
    margin: 6px 0 0;
    color: rgba(255, 255, 255, 0.85);
    font-size: clamp(0.8rem, 1vw, 0.9rem);
  }
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
`;

const Btn = styled.button`
  padding: 10px 18px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.85rem;
  white-space: nowrap;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
  ${(p) =>
    p.primary
      ? "background:#fff;color:#0d9488;"
      : "background:rgba(255,255,255,0.15);color:#fff;border:1px solid rgba(255,255,255,0.4);"}
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
    transform: none;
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
  .sub {
    font-size: 0.75rem;
    color: #94a3b8;
    margin-top: 4px;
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

const SelectInput = styled.select`
  padding: 10px 14px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.88rem;
  color: #0f172a;
  background: #fff;
  outline: none;
  &:focus {
    border-color: #0d9488;
  }
`;

const TableCard = styled.div`
  margin: 0 clamp(16px, 2.5vw, 32px) 32px;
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

const PaginationBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 18px;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
  font-size: 0.82rem;
  color: #475569;
`;

const LabRequest = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const loadItems = async () => {
    setLoading(true);
    try {
      const base = (Hmsbaseurl || "").replace(/\/$/, "");
      const res = await apiRequest(`${base}/stores_get_lab_items/`, "GET");
      if (res.success) {
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.data)
            ? res.data.data
            : [];
        setItems(list);
      } else {
        toast.error(res.error || "Failed to load lab items");
      }
    } catch (err) {
      toast.error("Error loading lab items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((it) => {
      const avail = Number(it.available_stock ?? 0);
      if (stockFilter === "IN_STOCK" && avail <= 0) return false;
      if (stockFilter === "OUT_OF_STOCK" && avail > 0) return false;
      if (!q) return true;
      return (
        String(it.itemName || it.name || "").toLowerCase().includes(q) ||
        String(it.item_id || "").toLowerCase().includes(q) ||
        String(it.hsn || "").toLowerCase().includes(q) ||
        String(it.department || "").toLowerCase().includes(q)
      );
    });
  }, [items, search, stockFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, stockFilter, rowsPerPage]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * rowsPerPage;
  const paginatedItems = filteredItems.slice(startIdx, startIdx + rowsPerPage);

  const inStockCount = useMemo(
    () => items.filter((it) => Number(it.available_stock ?? 0) > 0).length,
    [items]
  );
  const outOfStockCount = items.length - inStockCount;
  const totalAvailableUnits = useMemo(
    () => items.reduce((s, it) => s + Number(it.available_stock ?? 0), 0),
    [items]
  );

  return (
    <PageWrapper>
      <Header>
        <div>
          <h1>Lab Request Items</h1>
          <p>Active Lab items from Item Master (is_active: true)</p>
        </div>
        <HeaderActions>
          <Btn primary onClick={loadItems} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </Btn>
        </HeaderActions>
      </Header>

      <StatsRow>
        <StatCard>
          <div className="lbl">Total Active Items</div>
          <div className="val" style={{ color: "#0f766e" }}>{items.length}</div>
          <div className="sub">hospital_itemmaster</div>
        </StatCard>
        <StatCard>
          <div className="lbl">In Stock</div>
          <div className="val" style={{ color: "#16a34a" }}>{inStockCount}</div>
          <div className="sub">Available stock &gt; 0</div>
        </StatCard>
        <StatCard>
          <div className="lbl">Out of Stock</div>
          <div className="val" style={{ color: "#dc2626" }}>{outOfStockCount}</div>
          <div className="sub">Available stock = 0</div>
        </StatCard>
        <StatCard>
          <div className="lbl">Total Available Qty</div>
          <div className="val" style={{ color: "#0284c7" }}>{totalAvailableUnits}</div>
          <div className="sub">Across active lab items</div>
        </StatCard>
      </StatsRow>

      <FilterBar>
        <SearchInput
          type="text"
          placeholder="Search by Item Name, Item ID, or HSN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <SelectInput
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
        >
          <option value="ALL">All Stock Status</option>
          <option value="IN_STOCK">In Stock Only</option>
          <option value="OUT_OF_STOCK">Out of Stock Only</option>
        </SelectInput>
      </FilterBar>

      <TableCard>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <Th>#</Th>
              <Th>Item ID</Th>
              <Th>Item Name</Th>
              <Th>HSN</Th>
              <Th>Department</Th>
              <Th>Total Qty</Th>
              <Th>Approved Qty</Th>
              <Th>Available Stock</Th>
              <Th>Created Date</Th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <Td colSpan={9} style={{ textAlign: "center", padding: 36, color: "#64748b" }}>
                  Loading active lab items...
                </Td>
              </tr>
            ) : paginatedItems.length === 0 ? (
              <tr>
                <Td colSpan={9} style={{ textAlign: "center", padding: 36, color: "#94a3b8" }}>
                  No active lab items found.
                </Td>
              </tr>
            ) : (
              paginatedItems.map((item, idx) => {
                const avail = Number(item.available_stock ?? 0);
                return (
                  <Tr key={item.id || item.item_id || idx}>
                    <Td style={{ color: "#64748b", fontWeight: 600 }}>{startIdx + idx + 1}</Td>
                    <Td style={{ fontWeight: 700, color: "#0f766e" }}>{item.item_id || "—"}</Td>
                    <Td style={{ fontWeight: 600, color: "#0f172a" }}>{item.itemName || item.name || "—"}</Td>
                    <Td>{item.hsn || "—"}</Td>
                    <Td>{item.department || "—"}</Td>
                    <Td>{item.total_quantity ?? 0}</Td>
                    <Td>{item.approved_quantity ?? 0}</Td>
                    <Td>
                      <Badge
                        $bg={avail > 0 ? "#dcfce7" : "#fee2e2"}
                        $fg={avail > 0 ? "#166534" : "#991b1b"}
                      >
                        {avail}
                      </Badge>
                    </Td>
                    <Td>
                      {item.created_date
                        ? dayjs(item.created_date).format("DD-MM-YYYY")
                        : "—"}
                    </Td>
                  </Tr>
                );
              })
            )}
          </tbody>
        </table>

        {filteredItems.length > 0 && (
          <PaginationBar>
            <div>
              Showing <strong>{startIdx + 1}</strong>–
              <strong>{Math.min(startIdx + rowsPerPage, filteredItems.length)}</strong> of{" "}
              <strong>{filteredItems.length}</strong> items
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <SelectInput
                value={rowsPerPage}
                onChange={(e) => setRowsPerPage(Number(e.target.value))}
                style={{ padding: "5px 10px", fontSize: "0.8rem" }}
              >
                <option value={10}>10 / page</option>
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
                <option value={100}>100 / page</option>
              </SelectInput>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                style={{
                  padding: "6px 12px",
                  borderRadius: 7,
                  border: "1px solid #cbd5e1",
                  background: safePage <= 1 ? "#f1f5f9" : "#fff",
                  cursor: safePage <= 1 ? "not-allowed" : "pointer",
                  fontWeight: 600,
                }}
              >
                Prev
              </button>
              <span style={{ fontWeight: 700 }}>
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                style={{
                  padding: "6px 12px",
                  borderRadius: 7,
                  border: "1px solid #cbd5e1",
                  background: safePage >= totalPages ? "#f1f5f9" : "#fff",
                  cursor: safePage >= totalPages ? "not-allowed" : "pointer",
                  fontWeight: 600,
                }}
              >
                Next
              </button>
            </div>
          </PaginationBar>
        )}
      </TableCard>
    </PageWrapper>
  );
};

export default LabRequest;
