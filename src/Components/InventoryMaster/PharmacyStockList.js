import React, { useState, useEffect, useCallback, useRef } from "react";
import styled from "styled-components";
import apiRequest from "../../Auth/apiRequest";
import {
  InvTheme,
  InvPageHeader,
  InvPageTitle,
  InvPageSubtitle,
  InvTopToolbar,
  InvPagination,
  InvTableWrapper,
  InvTable,
  InvTh,
  InvTd,
  InvTr,
  InvEmptyState,
  InvNativeSelect,
  InvPillBtn,
  InvFieldGroup,
  InvFieldLabel,
  InvToast,
} from "./InventoryUIHelper";

const baseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL || "/_b_a_c_k_e_n_d/HMS/";

const PageWrap = styled.div`
  padding: 18px 22px;
  min-height: 100vh;
  background: ${InvTheme.bg};
`;

const OutletTabBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
  margin-bottom: 14px;
`;

const OutletTabBtn = styled.button`
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
  border: 1.5px solid ${p => (p.$active ? "#0d9488" : "#cbd5e1")};
  background: ${p => (p.$active ? "#0d9488" : "#ffffff")};
  color: ${p => (p.$active ? "#ffffff" : "#475569")};
  box-shadow: ${p => (p.$active ? "0 2px 6px rgba(13, 148, 136, 0.28)" : "none")};

  &:hover {
    border-color: #0d9488;
    color: ${p => (p.$active ? "#ffffff" : "#0d9488")};
  }
`;

const TopScrollBar = styled.div`
  overflow-x: auto;
  overflow-y: hidden;
  width: 100%;
  margin-bottom: 4px;
  &::-webkit-scrollbar {
    height: 10px;
  }
  &::-webkit-scrollbar-thumb {
    background: #94a3b8;
    border-radius: 6px;
  }
  &::-webkit-scrollbar-track {
    background: #e2e8f0;
    border-radius: 6px;
  }
`;

const TableNoBottomScroll = styled(InvTableWrapper)`
  overflow-x: auto;
  &::-webkit-scrollbar {
    height: 0px;
  }
  scrollbar-width: none;
`;

const OUTLETS = [
  { code: "ALL", label: "All Outlets" },
  { code: "OLET001", label: "IP Pharmacy" },
  { code: "OLET002", label: "OP Pharmacy" },
  { code: "OLET006", label: "Drug Purchase" },
];

const fmtMoney = (v) => `₹${Number(v || 0).toFixed(2)}`;

const PharmacyStockList = () => {
  const [outletCode, setOutletCode] = useState("ALL");
  const [stockFilter, setStockFilter] = useState("available");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [records, setRecords] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [tableScrollWidth, setTableScrollWidth] = useState(1200);

  const topScrollRef = useRef(null);
  const tableWrapRef = useRef(null);
  const tableElRef = useRef(null);
  const syncingRef = useRef(false);

  const showToast = (message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchStock = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        outlet_code: outletCode,
        stock_filter: stockFilter,
        search: searchQuery,
        page: String(page),
        page_size: String(pageSize),
      });
      const res = await apiRequest(`${baseUrl}outlet_stock_list/?${qs.toString()}`, "GET");
      const payload = res?.data && res.data.success !== undefined ? res.data : res;
      if (payload?.success) {
        setRecords(Array.isArray(payload.records) ? payload.records : []);
        setTotalRecords(payload.total_records || 0);
        setTotalPages(payload.total_pages || 1);
      } else {
        showToast(payload?.error || "Failed to load outlet stock", "error");
      }
    } catch {
      showToast("Network error loading outlet stock", "error");
    } finally {
      setLoading(false);
    }
  }, [outletCode, stockFilter, searchQuery, page, pageSize]);

  useEffect(() => {
    fetchStock();
  }, [fetchStock]);

  useEffect(() => {
    const updateWidth = () => {
      if (tableElRef.current) {
        setTableScrollWidth(tableElRef.current.scrollWidth || 1200);
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, [records, loading]);

  const handleTopScroll = () => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    if (tableWrapRef.current && topScrollRef.current) {
      tableWrapRef.current.scrollLeft = topScrollRef.current.scrollLeft;
    }
    syncingRef.current = false;
  };

  const handleTableScroll = () => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    if (topScrollRef.current && tableWrapRef.current) {
      topScrollRef.current.scrollLeft = tableWrapRef.current.scrollLeft;
    }
    syncingRef.current = false;
  };

  const handleExportCsv = async () => {
    try {
      const qs = new URLSearchParams({
        outlet_code: outletCode,
        stock_filter: stockFilter,
        search: searchQuery,
        page: "1",
        page_size: "500",
      });
      const res = await apiRequest(`${baseUrl}outlet_stock_list/?${qs.toString()}`, "GET");
      const payload = res?.data && res.data.success !== undefined ? res.data : res;
      const rows = Array.isArray(payload?.records) ? payload.records : records;
      if (!rows.length) {
        showToast("No records to export", "error");
        return;
      }
      const headers = [
        "Outlet", "Medicine Name", "HSN", "Batch", "Expiry", "GRN No",
        "Available Stock", "MRP", "Taxable Amount", "CGST %", "CGST Amount", "SGST %", "SGST Amount",
      ];
      const csvLines = [
        headers.join(","),
        ...rows.map(r => [
          `"${(r.outlet_name || "").replace(/"/g, '""')}"`,
          `"${(r.item_name || "").replace(/"/g, '""')}"`,
          `"${(r.hsn || "").replace(/"/g, '""')}"`,
          `"${(r.batch_number || "").replace(/"/g, '""')}"`,
          `"${(r.expiry_date || "").replace(/"/g, '""')}"`,
          `"${(r.grn_number || "").replace(/"/g, '""')}"`,
          r.available_stock,
          Number(r.mrp || 0).toFixed(2),
          Number(r.taxable_amount || 0).toFixed(2),
          Number(r.cgst_percent || 0).toFixed(2),
          Number(r.cgst_amount || 0).toFixed(2),
          Number(r.sgst_percent || 0).toFixed(2),
          Number(r.sgst_amount || 0).toFixed(2),
        ].join(",")),
      ];
      const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Outlet_Stock_${outletCode}_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      showToast("Export failed", "error");
    }
  };

  return (
    <PageWrap>
      {toast && <InvToast $type={toast.type}>{toast.message}</InvToast>}

      <InvPageHeader>
        <div>
          <InvPageTitle>📦 Outlet Stock &amp; Batch Price Listing</InvPageTitle>
          <InvPageSubtitle>
            View current stock, batches, HSN, MRP, taxable amount, and CGST / SGST across IP, OP &amp; Drug Purchase outlets
          </InvPageSubtitle>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <InvPillBtn type="button" onClick={fetchStock} disabled={loading}>
            {loading ? "⏳ Loading..." : "↻ Refresh"}
          </InvPillBtn>
          <InvPillBtn type="button" onClick={handleExportCsv}>
            ⬇ Export CSV
          </InvPillBtn>
        </div>
      </InvPageHeader>

      <OutletTabBar>
        {OUTLETS.map(o => (
          <OutletTabBtn
            key={o.code}
            type="button"
            $active={outletCode === o.code}
            onClick={() => { setOutletCode(o.code); setPage(1); }}
          >
            {outletCode === o.code ? `✓ ${o.label}` : o.label}
          </OutletTabBtn>
        ))}
      </OutletTabBar>

      <InvTopToolbar
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Search medicine name, batch, HSN, or GRN..."
        totalCount={totalRecords}
        countLabel="batches"
        customFilters={
          <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
            <InvFieldGroup>
              <InvFieldLabel>Stock Status</InvFieldLabel>
              <InvNativeSelect
                value={stockFilter}
                onChange={e => { setStockFilter(e.target.value); setPage(1); }}
              >
                <option value="available">Available (&gt; 0)</option>
                <option value="zero">Out of Stock (≤ 0)</option>
                <option value="all">All Batches</option>
              </InvNativeSelect>
            </InvFieldGroup>
            <InvFieldGroup>
              <InvFieldLabel>Show</InvFieldLabel>
              <InvNativeSelect
                value={pageSize}
                onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </InvNativeSelect>
            </InvFieldGroup>
          </div>
        }
      />

      <TopScrollBar ref={topScrollRef} onScroll={handleTopScroll}>
        <div style={{ width: tableScrollWidth, height: 1 }} />
      </TopScrollBar>

      <TableNoBottomScroll ref={tableWrapRef} onScroll={handleTableScroll}>
        <InvTable ref={tableElRef}>
          <thead>
            <tr>
              <InvTh>#</InvTh>
              <InvTh>Outlet</InvTh>
              <InvTh>Medicine Name</InvTh>
              <InvTh>HSN</InvTh>
              <InvTh>Batch</InvTh>
              <InvTh>Expiry</InvTh>
              <InvTh>GRN No</InvTh>
              <InvTh style={{ textAlign: "right" }}>Avail. Stock</InvTh>
              <InvTh style={{ textAlign: "right" }}>MRP</InvTh>
              <InvTh style={{ textAlign: "right" }}>Taxable Amt</InvTh>
              <InvTh style={{ textAlign: "right" }}>CGST %</InvTh>
              <InvTh style={{ textAlign: "right" }}>CGST Amt</InvTh>
              <InvTh style={{ textAlign: "right" }}>SGST %</InvTh>
              <InvTh style={{ textAlign: "right" }}>SGST Amt</InvTh>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <InvTd colSpan={14} style={{ textAlign: "center", padding: 36 }}>
                  Loading stock batches...
                </InvTd>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <InvTd colSpan={14}>
                  <InvEmptyState>No stock batches found for the selected outlet and filters.</InvEmptyState>
                </InvTd>
              </tr>
            ) : (
              records.map((r, idx) => (
                <InvTr key={`${r.stock_id || idx}-${r.batch_number}`}>
                  <InvTd>{(page - 1) * pageSize + idx + 1}</InvTd>
                  <InvTd>{r.outlet_name || r.outlet_code}</InvTd>
                  <InvTd style={{ fontWeight: 700 }}>{r.item_name}</InvTd>
                  <InvTd>{r.hsn}</InvTd>
                  <InvTd style={{ fontWeight: 600 }}>{r.batch_number}</InvTd>
                  <InvTd>{r.expiry_date}</InvTd>
                  <InvTd style={{ fontSize: "0.78rem", color: InvTheme.textMuted }}>{r.grn_number}</InvTd>
                  <InvTd style={{ textAlign: "right", fontWeight: 800, color: r.available_stock > 0 ? "#0f766e" : "#dc2626" }}>
                    {r.available_stock}
                  </InvTd>
                  <InvTd style={{ textAlign: "right", fontWeight: 600 }}>{fmtMoney(r.mrp)}</InvTd>
                  <InvTd style={{ textAlign: "right", fontWeight: 600 }}>{fmtMoney(r.taxable_amount)}</InvTd>
                  <InvTd style={{ textAlign: "right" }}>{Number(r.cgst_percent || 0).toFixed(2)}%</InvTd>
                  <InvTd style={{ textAlign: "right" }}>{fmtMoney(r.cgst_amount)}</InvTd>
                  <InvTd style={{ textAlign: "right" }}>{Number(r.sgst_percent || 0).toFixed(2)}%</InvTd>
                  <InvTd style={{ textAlign: "right" }}>{fmtMoney(r.sgst_amount)}</InvTd>
                </InvTr>
              ))
            )}
          </tbody>
        </InvTable>
      </TableNoBottomScroll>

      <InvPagination
        currentPage={page}
        totalPages={totalPages}
        totalRecords={totalRecords}
        pageSize={pageSize}
        onPageChange={setPage}
      />
    </PageWrap>
  );
};

export default PharmacyStockList;
