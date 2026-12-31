import React, { useState, useEffect, useMemo, useCallback } from "react";
import { X, History, Search } from "lucide-react";
import apiRequest from "../../Auth/apiRequest";

const PurchaseHistoryModal = ({
  item,
  baseUrl,
  endpoint = "outlet-stock-purchase-history/",
  inStockBatches = null,
  onClose,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [records, setRecords] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState("ALL");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [sortField, setSortField] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [onlyStockedBatches, setOnlyStockedBatches] = useState(
    Array.isArray(inStockBatches) && inStockBatches.length > 0
  );

  const itemId = item?.item_id ?? item?.id ?? item?.medicine_id;

  const fetchHistory = useCallback(
    async (supplier = "ALL", page = 1, size = 10) => {
      if (!itemId) return;
      setLoading(true);
      setError("");
      try {
        const cleanBase = String(baseUrl || "").replace(/\/?$/, "/");
        const cleanEp = String(endpoint || "").replace(/^\//, "");
        const q = new URLSearchParams({
          item_id: String(itemId),
          supplier: supplier === "ALL" ? "" : supplier,
          page: String(page),
          page_size: String(size),
        });
        const res = await apiRequest(`${cleanBase}${cleanEp}?${q.toString()}`, "GET");
        let payload = res?.data !== undefined ? res.data : res;
        if (typeof payload === "string") {
          try {
            payload = JSON.parse(payload);
          } catch {
            // ignore
          }
        }
        const isSuccess = res?.success || payload?.success;
        if (isSuccess && payload) {
          const list = payload.records || payload.data || (Array.isArray(payload) ? payload : []);
          setRecords(Array.isArray(list) ? list : []);
          setTotalRecords(
            payload.total_records ??
              payload.count ??
              res?.total_records ??
              res?.count ??
              (Array.isArray(list) ? list.length : 0)
          );
          setTotalPages(payload.total_pages ?? res?.total_pages ?? 1);
          const supList = payload.suppliers || res?.suppliers;
          if (Array.isArray(supList)) {
            setSuppliers(supList);
          }
        } else {
          setError(res?.error || payload?.error || "Failed to fetch purchase history");
          setRecords([]);
        }
      } catch {
        setError("Error fetching purchase history");
        setRecords([]);
      } finally {
        setLoading(false);
      }
    },
    [itemId, baseUrl, endpoint]
  );

  useEffect(() => {
    if (!item) return;
    const hasStocked = Array.isArray(inStockBatches) && inStockBatches.length > 0;
    setOnlyStockedBatches(hasStocked);
    setSelectedSupplier("ALL");
    setSearch("");
    setCurrentPage(1);
    setPageSize(10);
    setSortField("");
    fetchHistory("ALL", 1, hasStocked ? 200 : 10);
  }, [item, inStockBatches, fetchHistory]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose && onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const stockedBatchSet = useMemo(() => {
    if (!Array.isArray(inStockBatches)) return new Set();
    return new Set(
      inStockBatches
        .map((b) => String(b || "").trim().toUpperCase())
        .filter(Boolean)
    );
  }, [inStockBatches]);

  const displayData = useMemo(() => {
    let list = records;
    if (onlyStockedBatches && stockedBatchSet.size > 0) {
      list = list.filter((r) =>
        stockedBatchSet.has(String(r.batch || "").trim().toUpperCase())
      );
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (r) =>
          String(r.ref || "").toLowerCase().includes(q) ||
          String(r.invoice_no || "").toLowerCase().includes(q) ||
          String(r.order_number || "").toLowerCase().includes(q) ||
          String(r.supplier || "").toLowerCase().includes(q) ||
          String(r.batch || "").toLowerCase().includes(q) ||
          String(r.type || "").toLowerCase().includes(q)
      );
    }
    if (sortField) {
      const numFields = new Set(["quantity", "p_rate", "p_cost", "mrp"]);
      list = [...list].sort((a, b) => {
        if (numFields.has(sortField)) {
          const av = Number(a[sortField] || 0);
          const bv = Number(b[sortField] || 0);
          return sortAsc ? av - bv : bv - av;
        }
        const av = String(a[sortField] || "").toLowerCase();
        const bv = String(b[sortField] || "").toLowerCase();
        return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
      });
    }
    return list;
  }, [records, onlyStockedBatches, stockedBatchSet, search, sortField, sortAsc]);

  if (!item) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.55)",
        backdropFilter: "blur(2px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1200,
        padding: 16,
      }}
    >
      <div
        style={{
          background: "#ffffff",
          borderRadius: 10,
          width: "min(1180px, 96vw)",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 20px 50px rgba(15, 23, 42, 0.25)",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(135deg, #0f766e 0%, #0d9488 100%)",
            color: "#ffffff",
            padding: "14px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: "rgba(255,255,255,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <History size={18} />
            </div>
            <div>
              <div style={{ fontSize: "1rem", fontWeight: 700, letterSpacing: "0.01em" }}>
                Purchase History — {item.item_name}
              </div>
              <div style={{ fontSize: "0.75rem", opacity: 0.9 }}>
                Item ID: {itemId} {item.category ? `• ${item.category}` : ""}{" "}
                {item.stock !== undefined ? `• Current Stock: ${item.stock}` : ""}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.18)",
              border: "none",
              color: "#ffffff",
              width: 32,
              height: 32,
              borderRadius: 8,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12, overflow: "hidden", flex: 1 }}>
          {/* Controls Row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <select
                value={selectedSupplier}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedSupplier(val);
                  setCurrentPage(1);
                  fetchHistory(val, 1, pageSize);
                }}
                style={{
                  height: 34,
                  padding: "0 10px",
                  borderRadius: 6,
                  border: "1px solid #cbd5e1",
                  fontSize: "0.82rem",
                  background: "#ffffff",
                  color: "#1e293b",
                  minWidth: 190,
                }}
              >
                <option value="ALL">All Suppliers</option>
                {suppliers.map((sup, idx) => {
                  const val = typeof sup === "object" && sup !== null ? (sup.vendor_id ?? sup.name ?? "") : sup;
                  const label = typeof sup === "object" && sup !== null ? (sup.name || sup.vendor_id || "") : sup;
                  return (
                    <option key={`${val}-${idx}`} value={val}>
                      {label}
                    </option>
                  );
                })}
              </select>

              <div style={{ position: "relative" }}>
                <Search size={14} style={{ position: "absolute", left: 10, top: 10, color: "#94a3b8" }} />
                <input
                  type="text"
                  placeholder="Search Ref, Inv, PO, Batch, Supplier..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    height: 34,
                    paddingLeft: 30,
                    paddingRight: 10,
                    borderRadius: 6,
                    border: "1px solid #cbd5e1",
                    fontSize: "0.82rem",
                    width: 240,
                    outline: "none",
                  }}
                />
              </div>

              {stockedBatchSet.size > 0 && (
                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    height: 34,
                    padding: "0 10px",
                    borderRadius: 6,
                    border: `1px solid ${onlyStockedBatches ? "#0d9488" : "#cbd5e1"}`,
                    background: onlyStockedBatches ? "#f0fdfa" : "#ffffff",
                    color: onlyStockedBatches ? "#0f766e" : "#475569",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    userSelect: "none",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={onlyStockedBatches}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setOnlyStockedBatches(next);
                      setCurrentPage(1);
                      fetchHistory(selectedSupplier, 1, next ? 200 : pageSize);
                    }}
                    style={{ accentColor: "#0f766e", cursor: "pointer" }}
                  />
                  In-Stock Batches Only ({stockedBatchSet.size})
                </label>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Show</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  const sz = Number(e.target.value);
                  setPageSize(sz);
                  setCurrentPage(1);
                  fetchHistory(selectedSupplier, 1, sz);
                }}
                style={{
                  height: 32,
                  padding: "0 8px",
                  borderRadius: 6,
                  border: "1px solid #cbd5e1",
                  fontSize: "0.82rem",
                  background: "#ffffff",
                  cursor: "pointer",
                  color: "#1e293b",
                }}
              >
                {[10, 25, 50, 100].map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
              <span style={{ fontSize: "0.8rem", color: "#64748b" }}>entries</span>
            </div>
          </div>

          {error && (
            <div style={{ padding: "8px 12px", background: "#fef2f2", color: "#b91c1c", borderRadius: 6, fontSize: "0.8rem", border: "1px solid #fecaca" }}>
              {error}
            </div>
          )}

          {/* Table */}
          <div style={{ overflow: "auto", border: "1px solid #e2e8f0", borderRadius: 6, background: "#ffffff", flex: 1 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "920px", fontSize: "0.8rem" }}>
              <thead>
                <tr style={{ background: "#edf5f6", borderBottom: "1px solid #d9e2ec", textAlign: "left" }}>
                  {[
                    { key: "ref", label: "Ref / Inv No", width: "14%" },
                    { key: "p_date", label: "P.Date", width: "9%" },
                    { key: "supplier", label: "Supplier", width: "18%" },
                    { key: "batch", label: "Batch", width: "10%" },
                    { key: "expiry", label: "Expiry", width: "8%" },
                    { key: "quantity", label: "Qty", width: "8%", align: "center" },
                    { key: "p_rate", label: "P.Rate", width: "8%", align: "right" },
                    { key: "p_cost", label: "P.Cost", width: "8%", align: "right", color: "#0f766e" },
                    { key: "mrp", label: "MRP", width: "8%", align: "right" },
                    { key: "", label: "GST%", width: "9%", align: "center" },
                    { key: "type", label: "Type", width: "9%", align: "center" },
                  ].map((col, idx) => (
                    <th
                      key={idx}
                      onClick={() => col.key && handleSort(col.key)}
                      style={{
                        padding: "10px 10px",
                        fontWeight: 600,
                        color: col.color || "#1e293b",
                        cursor: col.key ? "pointer" : "default",
                        userSelect: "none",
                        whiteSpace: "nowrap",
                        width: col.width,
                        textAlign: col.align || "left",
                      }}
                    >
                      {col.label}
                      {col.key && <span style={{ color: "#94a3b8", fontSize: "0.75rem", marginLeft: 4 }}>⇅</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={11} style={{ textAlign: "center", padding: 30, color: "#64748b" }}>
                      Loading purchase history...
                    </td>
                  </tr>
                ) : displayData.length === 0 ? (
                  <tr>
                    <td colSpan={11} style={{ textAlign: "center", padding: 30, color: "#94a3b8" }}>
                      No purchase history found for this item.
                    </td>
                  </tr>
                ) : (
                  displayData.map((row, idx) => (
                    <tr
                      key={`${row.ref}-${row.batch}-${idx}`}
                      style={{
                        borderBottom: "1px solid #f1f5f9",
                        background: idx % 2 === 0 ? "#ffffff" : "#fbfcfd",
                      }}
                    >
                      <td style={{ padding: "8px 10px", color: "#0e6b6e", fontWeight: 600, whiteSpace: "nowrap" }}>
                        <div>{row.ref}</div>
                        {row.invoice_no && (
                          <div style={{ fontSize: "0.72rem", color: "#475569", fontWeight: 500, marginTop: 1 }}>
                            Inv: <span style={{ color: "#0f172a" }}>{row.invoice_no}</span>
                          </div>
                        )}
                        {row.order_number && (
                          <div style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 400 }}>
                            PO: {row.order_number}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: "8px 10px", color: "#475569", whiteSpace: "nowrap" }}>
                        <div>{row.p_date}</div>
                        {row.inv_date && row.inv_date !== "—" && row.inv_date !== row.p_date && (
                          <div style={{ fontSize: "0.7rem", color: "#64748b" }}>Inv: {row.inv_date}</div>
                        )}
                      </td>
                      <td style={{ padding: "8px 10px", color: "#1e293b", fontWeight: 600, whiteSpace: "nowrap" }}>
                        {row.supplier && row.supplier !== "—" ? row.supplier : <span style={{ color: "#94a3b8" }}>—</span>}
                      </td>
                      <td style={{ padding: "8px 10px", color: "#334155", fontWeight: 600, whiteSpace: "nowrap" }}>
                        {row.batch || "—"}
                      </td>
                      <td style={{ padding: "8px 10px", color: "#475569", whiteSpace: "nowrap" }}>
                        {row.expiry || "—"}
                      </td>
                      <td style={{ padding: "8px 10px", color: "#1e293b", fontWeight: 600, textAlign: "center", whiteSpace: "nowrap" }}>
                        <div>
                          <span style={{ fontSize: "0.85rem" }}>{row.quantity}</span>
                          {row.free && Number(row.free) > 0 ? (
                            <span style={{ marginLeft: 4, fontSize: "0.7rem", color: "#16a34a", fontWeight: 500 }}>
                              +{row.free} free
                            </span>
                          ) : null}
                        </div>
                        {Number(row.packing) > 1 && (
                          <div style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 400 }}>
                            {row.unit ? `${row.unit} pk × ${row.packing}` : `Pack: ${row.packing}`}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: "8px 10px", textAlign: "right", whiteSpace: "nowrap" }}>
                        <div>
                          <span style={{ fontSize: "0.75rem", color: "#64748b", marginRight: 2 }}>₹</span>
                          <span style={{ fontWeight: 600, color: "#1e293b" }}>{row.p_rate}</span>
                        </div>
                        {Number(row.packing) > 1 && row.packing_price ? (
                          <div style={{ fontSize: "0.7rem", color: "#64748b" }}>₹{row.packing_price}/pk</div>
                        ) : null}
                      </td>
                      <td style={{ padding: "8px 10px", textAlign: "right", whiteSpace: "nowrap" }}>
                        <div>
                          <span style={{ fontSize: "0.75rem", color: "#0f766e", marginRight: 2 }}>₹</span>
                          <span style={{ fontWeight: 700, color: "#0f766e" }}>{row.p_cost}</span>
                        </div>
                        {row.total_purchase_cost && Number(row.total_purchase_cost) > 0 && Number(row.quantity) > 1 ? (
                          <div style={{ fontSize: "0.7rem", color: "#64748b" }}>Tot: ₹{row.total_purchase_cost}</div>
                        ) : null}
                      </td>
                      <td style={{ padding: "8px 10px", textAlign: "right", whiteSpace: "nowrap" }}>
                        <div>
                          <span style={{ fontSize: "0.75rem", color: "#64748b", marginRight: 2 }}>₹</span>
                          <span style={{ fontWeight: 600, color: "#1e293b" }}>{row.mrp}</span>
                        </div>
                        {Number(row.packing) > 1 && row.pack_mrp ? (
                          <div style={{ fontSize: "0.7rem", color: "#64748b" }}>₹{row.pack_mrp}/pk</div>
                        ) : null}
                      </td>
                      <td style={{ padding: "8px 10px", textAlign: "center", color: "#1e293b", fontWeight: 600, whiteSpace: "nowrap" }}>
                        {(() => {
                          const pCgst = Number(row.p_cst || 0);
                          const pSgst = Number(row.p_tps || 0);
                          const pTotal = row.tax_percent || `${Number((pCgst + pSgst).toFixed(2))}%`;
                          const sCgst = Number(row.selling_cgst || 0);
                          const sSgst = Number(row.selling_sgst || 0);
                          const sTotal = row.selling_tax_percent || (sCgst + sSgst > 0 ? `${Number((sCgst + sSgst).toFixed(2))}%` : "");
                          return (
                            <div style={{ display: "flex", flexDirection: "column", gap: 3, alignItems: "center" }}>
                              <div>
                                <span style={{ fontSize: "0.7rem", color: "#475569", fontWeight: 500 }}>Pur: </span>
                                <span>{pTotal}</span>
                                {(pCgst > 0 || pSgst > 0) && (
                                  <span style={{ fontSize: "0.68rem", color: "#64748b", fontWeight: 500, marginLeft: 4 }}>
                                    (C:{Number(pCgst.toFixed(2))}% | S:{Number(pSgst.toFixed(2))}%)
                                  </span>
                                )}
                              </div>
                              {sTotal && (
                                <div>
                                  <span style={{ fontSize: "0.7rem", color: "#0f766e", fontWeight: 500 }}>Sell: </span>
                                  <span style={{ color: "#0f766e" }}>{sTotal}</span>
                                  {(sCgst > 0 || sSgst > 0) && (
                                    <span style={{ fontSize: "0.68rem", color: "#64748b", fontWeight: 500, marginLeft: 4 }}>
                                      (C:{Number(sCgst.toFixed(2))}% | S:{Number(sSgst.toFixed(2))}%)
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </td>
                      <td style={{ padding: "8px 10px", textAlign: "center", whiteSpace: "nowrap" }}>
                        <span
                          style={{
                            background: String(row.type).toUpperCase().includes("OP")
                              ? "#eff6ff"
                              : String(row.type).toUpperCase().includes("IP")
                              ? "#f5f3ff"
                              : "#f0fdf4",
                            color: String(row.type).toUpperCase().includes("OP")
                              ? "#1d4ed8"
                              : String(row.type).toUpperCase().includes("IP")
                              ? "#6d28d9"
                              : "#15803d",
                            border: `1px solid ${
                              String(row.type).toUpperCase().includes("OP")
                                ? "#bfdbfe"
                                : String(row.type).toUpperCase().includes("IP")
                                ? "#ddd6fe"
                                : "#bbf7d0"
                            }`,
                            padding: "2px 8px",
                            borderRadius: 12,
                            fontSize: "0.72rem",
                            fontWeight: 600,
                          }}
                        >
                          {row.type || "MEDICINE PURCHASE"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <span style={{ fontSize: "0.82rem", color: "#334155" }}>
              {onlyStockedBatches && stockedBatchSet.size > 0
                ? `Showing ${displayData.length} purchase record${displayData.length === 1 ? "" : "s"} for in-stock batches`
                : `Showing ${totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1} to ${Math.min(currentPage * pageSize, totalRecords)} of ${totalRecords} entries`}
            </span>
            <div style={{ display: "inline-flex", alignItems: "center" }}>
              <button
                type="button"
                disabled={currentPage === 1 || loading}
                onClick={() => {
                  const prev = currentPage - 1;
                  setCurrentPage(prev);
                  fetchHistory(selectedSupplier, prev, pageSize);
                }}
                style={{
                  height: 32,
                  padding: "0 14px",
                  fontSize: "0.8rem",
                  fontWeight: 500,
                  border: "1px solid #d1d5db",
                  borderRight: "none",
                  borderRadius: "4px 0 0 4px",
                  background: "#ffffff",
                  color: currentPage === 1 ? "#9ca3af" : "#334155",
                  cursor: currentPage === 1 ? "not-allowed" : "pointer",
                }}
              >
                Previous
              </button>
              {Array.from({ length: Math.min(10, totalPages) }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setCurrentPage(p);
                    fetchHistory(selectedSupplier, p, pageSize);
                  }}
                  style={{
                    height: 32,
                    minWidth: 32,
                    padding: "0 8px",
                    fontSize: "0.8rem",
                    fontWeight: currentPage === p ? 700 : 500,
                    border: "1px solid #d1d5db",
                    borderRight: "none",
                    background: currentPage === p ? "#0f766e" : "#ffffff",
                    color: currentPage === p ? "#ffffff" : "#334155",
                    cursor: "pointer",
                  }}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages || loading}
                onClick={() => {
                  const next = currentPage + 1;
                  setCurrentPage(next);
                  fetchHistory(selectedSupplier, next, pageSize);
                }}
                style={{
                  height: 32,
                  padding: "0 14px",
                  fontSize: "0.8rem",
                  fontWeight: 500,
                  border: "1px solid #d1d5db",
                  borderRadius: "0 4px 4px 0",
                  background: "#ffffff",
                  color: currentPage >= totalPages ? "#9ca3af" : "#334155",
                  cursor: currentPage >= totalPages ? "not-allowed" : "pointer",
                }}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PurchaseHistoryModal;
