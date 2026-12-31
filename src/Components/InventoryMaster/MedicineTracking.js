import React, { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "react-toastify";
import apiRequest from "../../Auth/apiRequest";
import {
  PageWrapper,
  Container,
  TableWrapper,
  Table,
  Th,
  Td,
  Tr,
} from "../GlobalStyles";
import styled from "styled-components";
import SearchSelect from "../Common/SearchSelect";

// ─── Styled Components ────────────────────────────────────────────────────────
const PageHeader = styled.div`
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 55%, #14b8a6 100%);
  color: white;
  padding: 20px 24px;
  border-radius: 12px 12px 0 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 4px 16px rgba(13, 148, 136, 0.16);
  flex-wrap: wrap;
  gap: 12px;
`;

const PageTitle = styled.h1`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.015em;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const PageSubtitle = styled.p`
  margin: 4px 0 0;
  font-size: 0.8rem;
  opacity: 0.9;
`;

const OutletBadgeHeader = styled.span`
  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: white;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  display: inline-flex;
  align-items: center;
  gap: 6px;
`;

const FilterBar = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
  padding: 16px 20px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
`;

const FilterGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 300px;
  flex: 1 1 340px;
`;

const FilterLabel = styled.label`
  font-size: 0.72rem;
  font-weight: 800;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  white-space: nowrap;
`;

const SearchBtn = styled.button`
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
  color: white;
  border: none;
  padding: 0 20px;
  height: 36px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(13, 148, 136, 0.25);
  transition: all 0.15s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 4px 10px rgba(13, 148, 136, 0.3);
  }
  &:disabled {
    background: #94a3b8;
    box-shadow: none;
    cursor: not-allowed;
  }
`;

const ClearBtn = styled.button`
  background: white;
  color: #475569;
  border: 1px solid #cbd5e1;
  padding: 0 14px;
  height: 36px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s ease;
  &:hover {
    background: #f1f5f9;
    border-color: #94a3b8;
    color: #0f172a;
  }
`;

const OutletTabGroup = styled.div`
  display: inline-flex;
  gap: 4px;
  background: #e2e8f0;
  padding: 3px;
  border-radius: 9px;
  white-space: nowrap;
`;

const OutletTab = styled.button`
  padding: 6px 12px;
  font-size: 0.74rem;
  font-weight: 700;
  border: none;
  border-radius: 7px;
  cursor: pointer;
  background: ${(p) => (p.$active ? "#ffffff" : "transparent")};
  color: ${(p) => (p.$active ? "#0f766e" : "#475569")};
  box-shadow: ${(p) => (p.$active ? "0 1px 3px rgba(0,0,0,0.1)" : "none")};
  transition: all 0.15s ease;
  &:hover {
    color: ${(p) => (p.$active ? "#0f766e" : "#0f172a")};
  }
`;

const SelectedBanner = styled.div`
  background: linear-gradient(90deg, #f0fdfa 0%, #ffffff 100%);
  border: 1px solid #99f6e4;
  border-left: 4px solid #0d9488;
  border-radius: 10px;
  padding: 12px 18px;
  margin: 16px 20px 6px;
  display: flex;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 12px;
  padding: 12px 20px 18px;
  background: white;
`;

const StatCard = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-top: 3px solid ${(p) => p.$borderColor || "#0d9488"};
  border-radius: 10px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.07);
  }
`;

const StatLabel = styled.div`
  font-size: 0.69rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.045em;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const StatValue = styled.div`
  font-size: 1.5rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: ${(p) => p.$color || "#0f172a"};
  line-height: 1.15;
`;

const StatSub = styled.div`
  font-size: 0.71rem;
  color: #64748b;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const SectionHeader = styled.div`
  margin: 8px 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
`;

const SectionHeading = styled.h4`
  color: #0f172a;
  margin: 0;
  font-size: 0.92rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const BatchSearchInput = styled.input`
  height: 32px;
  padding: 0 10px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  font-size: 0.78rem;
  color: #0f172a;
  outline: none;
  width: 220px;
  &:focus {
    border-color: #0d9488;
    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.12);
  }
`;

const TypePillBar = styled.div`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  align-items: center;
`;

const TypeFilterPill = styled.button`
  padding: 4px 10px;
  font-size: 0.71rem;
  font-weight: 700;
  border-radius: 999px;
  cursor: pointer;
  border: 1px solid ${(p) => (p.$active ? "#0d9488" : "#cbd5e1")};
  background: ${(p) => (p.$active ? "#0d9488" : "#ffffff")};
  color: ${(p) => (p.$active ? "#ffffff" : "#475569")};
  transition: all 0.15s ease;
  &:hover {
    border-color: #0d9488;
    color: ${(p) => (p.$active ? "#ffffff" : "#0f766e")};
  }
`;

const TypeBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.69rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  white-space: nowrap;
  background: ${(p) => p.$bg || "#f1f5f9"};
  color: ${(p) => p.$color || "#334155"};
`;

const OutletTag = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 700;
  white-space: nowrap;
  background: ${(p) => (p.$type === "OP" ? "#eff6ff" : p.$type === "IP" ? "#fdf2f8" : "#f1f5f9")};
  color: ${(p) => (p.$type === "OP" ? "#1d4ed8" : p.$type === "IP" ? "#be185d" : "#475569")};
  border: 1px solid ${(p) => (p.$type === "OP" ? "#bfdbfe" : p.$type === "IP" ? "#fbcfe8" : "#e2e8f0")};
`;

const BatchPill = styled.span`
  display: inline-block;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.74rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 5px;
  background: #f1f5f9;
  color: #1e293b;
  border: 1px solid #e2e8f0;
`;

const StockBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
  background: ${(p) => (p.$status === "IN" ? "#dcfce7" : p.$status === "LOW" ? "#fef3c7" : "#fee2e2")};
  color: ${(p) => (p.$status === "IN" ? "#166534" : p.$status === "LOW" ? "#92400e" : "#991b1b")};
`;

const MoveCountBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  background: ${(p) => (p.$active ? "#0d9488" : "#f1f5f9")};
  color: ${(p) => (p.$active ? "#ffffff" : "#334155")};
  border: 1px solid ${(p) => (p.$active ? "#0d9488" : "#cbd5e1")};
`;

const ExpandedPanel = styled.div`
  background: #f8fafc;
  border-top: 1px solid #cbd5e1;
  border-bottom: 2px solid #0d9488;
  padding: 12px 16px 14px;
`;

const EmptyHero = styled.div`
  margin: 24px 20px;
  padding: 44px 24px;
  text-align: center;
  background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
  border: 1.5px dashed #cbd5e1;
  border-radius: 12px;
  color: #475569;
`;

const TYPE_META = {
  PURCHASE: { label: "Purchase (GRN)", icon: "📦", bg: "#ecfdf5", color: "#065f46", sign: "+" },
  STOCK_TRANSFER_IN: { label: "Transfer In", icon: "📥", bg: "#d1fae5", color: "#065f46", sign: "+" },
  STOCK_TRANSFER_OUT: { label: "Transfer Out", icon: "📤", bg: "#fee2e2", color: "#991b1b", sign: "-" },
  STOCK_TRANSFER_TRANSFER: { label: "Stock Transfer", icon: "🔄", bg: "#e0e7ff", color: "#3730a3", sign: "" },
  SALE: { label: "Sale", icon: "💊", bg: "#dbeafe", color: "#1e40af", sign: "-" },
  SALES_RETURN: { label: "Sales Return", icon: "↩️", bg: "#ffedd5", color: "#9a3412", sign: "+" },
  PURCHASE_RETURN: { label: "Purchase Return", icon: "🔙", bg: "#fce7f3", color: "#831843", sign: "-" },
};

const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL || "http://127.0.0.1:2609/_b_a_c_k_e_n_d/HMS/";

function MedicineTracking() {
  const [selectedItemId, setSelectedItemId] = useState("");
  const [expandedKey, setExpandedKey] = useState(null);
  const [drawerTypeFilter, setDrawerTypeFilter] = useState("ALL");
  const [batchSearch, setBatchSearch] = useState("");
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedName, setSelectedName] = useState("");
  const [medicines, setMedicines] = useState([]);
  const [results, setResults] = useState(null);
  const [loggedOutlet, setLoggedOutlet] = useState("");
  const [selectedOutletTab, setSelectedOutletTab] = useState("ALL");

  const isLockedIP = loggedOutlet === "OLET001";
  const isLockedOP = loggedOutlet === "OLET002";

  const fetchMedicines = useCallback(async () => {
    try {
      const r = await apiRequest(`${HmsBaseUrl}pharmacy_items/?page=all&unlimited=true`, "GET");
      const payload = r?.data;
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload?.results)
        ? payload.results
        : [];
      const sorted = (Array.isArray(list) ? list : [])
        .map((m) => ({
          ...m,
          item_name: m.item_name ? String(m.item_name).toUpperCase() : m.item_name,
          brand_name: m.brand_name ? String(m.brand_name).toUpperCase() : m.brand_name,
        }))
        .sort((a, b) => String(a.item_name || "").localeCompare(String(b.item_name || ""), undefined, { sensitivity: "base" }));
      setMedicines(sorted);
    } catch {
      setMedicines([]);
    }
  }, []);

  useEffect(() => {
    const selectedOutlet = localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code") || "";
    setLoggedOutlet(selectedOutlet);
    if (selectedOutlet === "OLET001") {
      setSelectedOutletTab("OLET001");
    } else if (selectedOutlet === "OLET002") {
      setSelectedOutletTab("OLET002");
    } else {
      setSelectedOutletTab("ALL");
    }
    fetchMedicines();
  }, [fetchMedicines]);

  const handleSearch = async (outletOverride, itemIdOverride) => {
    const targetId = itemIdOverride !== undefined ? itemIdOverride : selectedItemId;
    if (!String(targetId || "").trim()) {
      toast.warn("Please select a medicine from the dropdown");
      return;
    }
    const med = medicines.find((m) => String(m.item_id) === String(targetId));
    setLoading(true);
    setResults(null);
    setExpandedKey(null);
    try {
      const activeOutletParam = outletOverride !== undefined ? outletOverride : selectedOutletTab;
      const params = new URLSearchParams();
      params.append("item_id", String(targetId).trim());
      if (med?.item_name) params.append("item_name", med.item_name);

      if (isLockedIP) {
        params.append("outlet_code", "OLET001");
      } else if (isLockedOP) {
        params.append("outlet_code", "OLET002");
      } else if (activeOutletParam && activeOutletParam !== "ALL") {
        params.append("outlet_code", activeOutletParam);
      }

      const r = await apiRequest(`${HmsBaseUrl}medicine-tracking/?${params.toString()}`, "GET");
      if (r?.success) {
        setResults(r.data || null);
        setSelectedName(r.data?.item_name || med?.item_name || "");
        setBatchSearch("");
        setDrawerTypeFilter("ALL");
      } else {
        toast.error(r?.error || "Failed to load tracking data");
        setResults(null);
      }
    } catch {
      toast.error("Failed to connect to server");
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSelectedItemId("");
    setExpandedKey(null);
    setDrawerTypeFilter("ALL");
    setBatchSearch("");
    setOnlyInStock(false);
    setResults(null);
    setSelectedName("");
  };

  const summary = results?.summary || {};
  const rawTimeline = useMemo(() => results?.data || [], [results]);
  const rawBatches = useMemo(() => results?.batches || [], [results]);

  const filteredBatches = useMemo(() => {
    const q = batchSearch.trim().toLowerCase();
    return rawBatches.filter((b) => {
      if (selectedOutletTab !== "ALL" && b.outlet_code && b.outlet_code !== selectedOutletTab) {
        return false;
      }
      if (onlyInStock && Number(b.available || 0) <= 0) {
        return false;
      }
      if (q) {
        const hay = `${b.batch_number || ""} ${b.outlet_name || ""} ${b.outlet_code || ""} ${b.expiry_date || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rawBatches, selectedOutletTab, onlyInStock, batchSearch]);

  const getMovementsForBatch = useCallback(
    (batch) => {
      const bNo = String(batch.batch_number || "").trim();
      const bOut = String(batch.outlet_code || "").trim();
      return rawTimeline.filter((row) => {
        const rBatch = String(row.batch_no || "").trim();
        if (!bNo || bNo === "-") return false;
        if (rBatch !== bNo) return false;
        if (bOut) {
          const rOut = String(row.outlet_code || "").trim();
          const rFrom = String(row.from_outlet || "").trim();
          const rTo = String(row.to_outlet || "").trim();
          if (rOut && rOut !== bOut && rFrom !== bOut && rTo !== bOut) return false;
        }
        return true;
      });
    },
    [rawTimeline]
  );

  const formatDateParts = (val) => {
    if (!val) return { date: "-", time: "" };
    const d = new Date(val);
    if (isNaN(d)) return { date: String(val), time: "" };
    return {
      date: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      time: d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }),
    };
  };

  const getOutletBadgeType = (outletCode) => {
    if (outletCode === "OLET002") return "OP";
    if (outletCode === "OLET001") return "IP";
    return "STORE";
  };

  return (
    <PageWrapper>
      <Container style={{ padding: 0, overflow: "hidden", borderRadius: 12, boxShadow: "0 4px 20px rgba(15, 23, 42, 0.06)" }}>
        <PageHeader>
          <div>
            <PageTitle>💊 Medicine Movement & Stock Tracking</PageTitle>
            <PageSubtitle>
              Click any batch row to expand its GRN purchases, transfers, OP/IP sales & returns inline
            </PageSubtitle>
          </div>
          {isLockedIP ? (
            <OutletBadgeHeader>🏥 IP Pharmacy (OLET001)</OutletBadgeHeader>
          ) : isLockedOP ? (
            <OutletBadgeHeader>💊 OP Pharmacy (OLET002)</OutletBadgeHeader>
          ) : (
            <OutletBadgeHeader>🏢 Central / All Outlets</OutletBadgeHeader>
          )}
        </PageHeader>

        <FilterBar>
          <FilterGroup>
            <FilterLabel>Medicine</FilterLabel>
            <SearchSelect
              value={selectedItemId}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedItemId(id);
                if (id) {
                  handleSearch(selectedOutletTab, id);
                }
              }}
              placeholder="Select a medicine..."
              style={{ minWidth: 260, width: "100%" }}
            >
              <option value="">Select Medicine...</option>
              {medicines.map((m) => (
                <option key={m.item_id} value={String(m.item_id)}>
                  {m.item_name}{m.brand_name ? ` (${m.brand_name})` : ""}
                </option>
              ))}
            </SearchSelect>
          </FilterGroup>

          {!isLockedIP && !isLockedOP && (
            <OutletTabGroup>
              <OutletTab
                $active={selectedOutletTab === "ALL"}
                onClick={() => {
                  setSelectedOutletTab("ALL");
                  if (selectedItemId) handleSearch("ALL");
                }}
              >
                All Outlets
              </OutletTab>
              <OutletTab
                $active={selectedOutletTab === "OLET002"}
                onClick={() => {
                  setSelectedOutletTab("OLET002");
                  if (selectedItemId) handleSearch("OLET002");
                }}
              >
                OP Pharmacy
              </OutletTab>
              <OutletTab
                $active={selectedOutletTab === "OLET001"}
                onClick={() => {
                  setSelectedOutletTab("OLET001");
                  if (selectedItemId) handleSearch("OLET001");
                }}
              >
                IP Pharmacy
              </OutletTab>
              <OutletTab
                $active={selectedOutletTab === "OLET003"}
                onClick={() => {
                  setSelectedOutletTab("OLET003");
                  if (selectedItemId) handleSearch("OLET003");
                }}
              >
                Main Store
              </OutletTab>
            </OutletTabGroup>
          )}

          <SearchBtn onClick={() => handleSearch()} disabled={loading}>
            {loading ? "Loading..." : "🔍 Track"}
          </SearchBtn>

          {(results || selectedItemId) && (
            <ClearBtn onClick={reset}>
              Reset
            </ClearBtn>
          )}
        </FilterBar>

        <div style={{ paddingBottom: 24, background: "#ffffff" }}>
          {!results && !loading && (
            <EmptyHero>
              <div style={{ fontSize: "2rem", marginBottom: 8 }}>📦</div>
              <div style={{ fontSize: "1rem", fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>
                Select a Medicine to View Batch Stock & Movement History
              </div>
              <div style={{ fontSize: "0.82rem", color: "#64748b", maxWidth: 520, margin: "0 auto" }}>
                Choose any item from the dropdown above, then click any batch row to expand its movement trail right underneath.
              </div>
            </EmptyHero>
          )}

          {selectedName && results && (
            <SelectedBanner>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", color: "#0f766e", background: "#ccfbf1", padding: "3px 8px", borderRadius: 6 }}>
                  Tracking
                </span>
                <strong style={{ fontSize: "1rem", color: "#0f172a" }}>{selectedName}</strong>
                {results.item_id && (
                  <span style={{ fontSize: "0.74rem", color: "#64748b", fontWeight: 600 }}>
                    Item ID: #{results.item_id}
                  </span>
                )}
              </div>
              <OutletTag $type={getOutletBadgeType(results?.outlet_code)}>
                {results?.outlet_name || (selectedOutletTab === "ALL" ? "All Outlets" : selectedOutletTab)}
              </OutletTag>
            </SelectedBanner>
          )}

          {summary && results && (
            <StatsGrid>
              <StatCard $borderColor="#0d9488">
                <StatLabel><span>Procured (GRN)</span><span>📦</span></StatLabel>
                <StatValue $color="#0d9488">{summary.purchased || "0"}</StatValue>
                <StatSub>Total inward from vendors</StatSub>
              </StatCard>

              <StatCard $borderColor="#2563eb">
                <StatLabel><span>OP Pharmacy Sold</span><span>💊</span></StatLabel>
                <StatValue $color="#2563eb">{summary.sold_op || "0"}</StatValue>
                <StatSub>Outpatient sales (OLET002)</StatSub>
              </StatCard>

              <StatCard $borderColor="#9333ea">
                <StatLabel><span>IP Pharmacy Sold</span><span>🏥</span></StatLabel>
                <StatValue $color="#9333ea">{summary.sold_ip || "0"}</StatValue>
                <StatSub>Inpatient sales (OLET001)</StatSub>
              </StatCard>

              <StatCard $borderColor="#0284c7">
                <StatLabel><span>Stock Transfers</span><span>🔄</span></StatLabel>
                <StatValue $color="#0284c7">{summary.stock_transfer || "0"}</StatValue>
                <StatSub>In: <b>{summary.stock_transfer_in || "0"}</b> · Out: <b>{summary.stock_transfer_out || "0"}</b></StatSub>
              </StatCard>

              <StatCard $borderColor="#ea580c">
                <StatLabel><span>Returns</span><span>↩️</span></StatLabel>
                <StatValue $color="#ea580c">{summary.sales_return || "0"}</StatValue>
                <StatSub>Sales Ret: <b>{summary.sales_return || "0"}</b> · Pur Ret: <b>{summary.purchase_return || "0"}</b></StatSub>
              </StatCard>

              <StatCard $borderColor="#059669" style={{ background: "#f0fdf4" }}>
                <StatLabel><span>Available Stock</span><span>✅</span></StatLabel>
                <StatValue $color="#059669">{summary.current_stock || "0"}</StatValue>
                <StatSub>
                  OP: <b>{summary.current_stock_op || "0"}</b> · IP: <b>{summary.current_stock_ip || "0"}</b> · Store: <b>{summary.current_stock_main || "0"}</b>
                </StatSub>
              </StatCard>
            </StatsGrid>
          )}

          {/* Batches with Inline Dropdown Movement History */}
          {results && (
            <div style={{ padding: "0 20px" }}>
              <SectionHeader>
                <SectionHeading>
                  <span>Batches & Movement History</span>
                  <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 600 }}>
                    (Click any batch row to expand movements)
                  </span>
                </SectionHeading>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.76rem", fontWeight: 600, color: "#475569", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={onlyInStock}
                      onChange={(e) => setOnlyInStock(e.target.checked)}
                      style={{ accentColor: "#0d9488", cursor: "pointer" }}
                    />
                    In Stock Only
                  </label>
                  <BatchSearchInput
                    type="text"
                    placeholder="Filter batch no or outlet..."
                    value={batchSearch}
                    onChange={(e) => setBatchSearch(e.target.value)}
                  />
                  <span style={{ fontSize: "0.74rem", color: "#475569", fontWeight: 700, background: "#f1f5f9", padding: "4px 10px", borderRadius: 999 }}>
                    {filteredBatches.length} batch(es)
                  </span>
                </div>
              </SectionHeader>

              {filteredBatches.length === 0 ? (
                <EmptyHero style={{ margin: "8px 0" }}>
                  <div style={{ fontSize: "1.5rem", marginBottom: 6 }}>🔍</div>
                  <div style={{ fontWeight: 800, color: "#0f172a" }}>No batches found for this selection</div>
                  <div style={{ fontSize: "0.8rem", marginTop: 4, color: "#64748b" }}>
                    Try clearing filters or switching to "All Outlets".
                  </div>
                </EmptyHero>
              ) : (
                <TableWrapper style={{ border: "1px solid #e2e8f0", borderRadius: 10, overflow: "hidden" }}>
                  <Table>
                    <thead>
                      <tr>
                        <Th style={{ background: "#f8fafc", color: "#475569", padding: "10px 12px", fontSize: "0.74rem", width: 34 }}></Th>
                        <Th style={{ background: "#f8fafc", color: "#475569", padding: "10px 12px", fontSize: "0.74rem" }}>Batch No</Th>
                        <Th style={{ background: "#f8fafc", color: "#475569", padding: "10px 12px", fontSize: "0.74rem" }}>Expiry Date</Th>
                        <Th style={{ background: "#f8fafc", color: "#475569", padding: "10px 12px", fontSize: "0.74rem" }}>Outlet</Th>
                        <Th style={{ background: "#f8fafc", color: "#475569", padding: "10px 12px", fontSize: "0.74rem", textAlign: "right" }}>Available Qty</Th>
                        <Th style={{ background: "#f8fafc", color: "#475569", padding: "10px 12px", fontSize: "0.74rem", textAlign: "right" }}>Procured Qty</Th>
                        <Th style={{ background: "#f8fafc", color: "#475569", padding: "10px 12px", fontSize: "0.74rem", textAlign: "center" }}>Movements</Th>
                        <Th style={{ background: "#f8fafc", color: "#475569", padding: "10px 12px", fontSize: "0.74rem", textAlign: "center" }}>Stock Status</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBatches.map((b, idx) => {
                        const rowKey = `${b.batch_number || "NA"}-${b.outlet_code || "NA"}-${idx}`;
                        const isOpen = expandedKey === rowKey;
                        const availNum = Number(b.available || 0);
                        const statusKey = availNum <= 0 ? "OUT" : availNum <= 10 ? "LOW" : "IN";
                        const batchMoves = getMovementsForBatch(b);
                        const filteredMoves =
                          drawerTypeFilter === "ALL"
                            ? batchMoves
                            : batchMoves.filter((m) => {
                                if (drawerTypeFilter === "TRANSFER") return String(m.type || "").startsWith("STOCK_TRANSFER");
                                return m.type === drawerTypeFilter;
                              });

                        return (
                          <React.Fragment key={rowKey}>
                            <Tr
                              onClick={() => {
                                setExpandedKey(isOpen ? null : rowKey);
                                setDrawerTypeFilter("ALL");
                              }}
                              style={{
                                cursor: "pointer",
                                background: isOpen ? "#f0fdfa" : undefined,
                              }}
                            >
                              <Td style={{ padding: "9px 12px", textAlign: "center", fontWeight: 800, color: isOpen ? "#0d9488" : "#64748b" }}>
                                {isOpen ? "▾" : "▸"}
                              </Td>
                              <Td style={{ padding: "9px 12px" }}><BatchPill>{b.batch_number}</BatchPill></Td>
                              <Td style={{ padding: "9px 12px", fontSize: "0.8rem", color: "#334155" }}>{b.expiry_date}</Td>
                              <Td style={{ padding: "9px 12px" }}>
                                <OutletTag $type={getOutletBadgeType(b.outlet_code)}>{b.outlet_name || b.outlet_code}</OutletTag>
                              </Td>
                              <Td style={{ padding: "9px 12px", fontWeight: 800, color: availNum > 0 ? "#059669" : "#dc2626", fontSize: "0.85rem", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                                {b.available}
                              </Td>
                              <Td style={{ padding: "9px 12px", color: "#64748b", fontSize: "0.8rem", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                                {b.total_stock}
                              </Td>
                              <Td style={{ padding: "9px 12px", textAlign: "center" }}>
                                <MoveCountBadge $active={isOpen}>
                                  {batchMoves.length} {batchMoves.length === 1 ? "move" : "moves"}
                                </MoveCountBadge>
                              </Td>
                              <Td style={{ padding: "9px 12px", textAlign: "center" }}>
                                <StockBadge $status={statusKey}>
                                  {statusKey === "IN" ? "In Stock" : statusKey === "LOW" ? "Low Stock" : "Out of Stock"}
                                </StockBadge>
                              </Td>
                            </Tr>

                            {isOpen && (
                              <tr>
                                <Td colSpan={8} style={{ padding: 0 }}>
                                  <ExpandedPanel onClick={(e) => e.stopPropagation()}>
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                                      <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "#0f766e" }}>
                                        Movement Trail — Batch <BatchPill>{b.batch_number}</BatchPill> ({b.outlet_name || b.outlet_code})
                                      </div>
                                      <TypePillBar>
                                        {[
                                          { key: "ALL", label: `All (${batchMoves.length})` },
                                          { key: "PURCHASE", label: "Purchase" },
                                          { key: "TRANSFER", label: "Transfers" },
                                          { key: "SALE", label: "Sales" },
                                          { key: "SALES_RETURN", label: "Sales Ret" },
                                          { key: "PURCHASE_RETURN", label: "Pur Ret" },
                                        ].map((f) => (
                                          <TypeFilterPill
                                            key={f.key}
                                            $active={drawerTypeFilter === f.key}
                                            onClick={() => setDrawerTypeFilter(f.key)}
                                          >
                                            {f.label}
                                          </TypeFilterPill>
                                        ))}
                                      </TypePillBar>
                                    </div>

                                    {filteredMoves.length === 0 ? (
                                      <div style={{ padding: "16px", textAlign: "center", color: "#64748b", fontSize: "0.8rem", background: "#ffffff", borderRadius: 8, border: "1px dashed #cbd5e1" }}>
                                        No movements found for this batch.
                                      </div>
                                    ) : (
                                      <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 8, overflowX: "auto" }}>
                                        <Table>
                                          <thead>
                                            <tr>
                                              <Th style={{ background: "#f1f5f9", color: "#475569", padding: "7px 10px", fontSize: "0.71rem" }}>Date & Time</Th>
                                              <Th style={{ background: "#f1f5f9", color: "#475569", padding: "7px 10px", fontSize: "0.71rem" }}>Type</Th>
                                              <Th style={{ background: "#f1f5f9", color: "#475569", padding: "7px 10px", fontSize: "0.71rem" }}>Ref / Document</Th>
                                              <Th style={{ background: "#f1f5f9", color: "#475569", padding: "7px 10px", fontSize: "0.71rem" }}>Outlet / Route</Th>
                                              <Th style={{ background: "#f1f5f9", color: "#475569", padding: "7px 10px", fontSize: "0.71rem", textAlign: "right" }}>Qty</Th>
                                              <Th style={{ background: "#f1f5f9", color: "#475569", padding: "7px 10px", fontSize: "0.71rem" }}>Details</Th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            {filteredMoves.map((row, mIdx) => {
                                              const meta = TYPE_META[row.type] || { label: row.type, icon: "•", bg: "#f1f5f9", color: "#475569", sign: "" };
                                              const dt = formatDateParts(row.date);
                                              const refNo = row.ref_no || "-";
                                              const subRefs = [
                                                row.bill_ref ? `Inv: ${row.bill_ref}` : "",
                                                row.grn_number ? `GRN: ${row.grn_number}` : "",
                                                row.bill_no ? `Bill: ${row.bill_no}` : "",
                                                row.uhid ? `UHID: ${row.uhid}` : "",
                                              ].filter(Boolean).join(" · ");
                                              const isTransfer = String(row.type || "").startsWith("STOCK_TRANSFER");
                                              const outletText = isTransfer && row.from_outlet_name && row.to_outlet_name
                                                ? `${row.from_outlet_name} → ${row.to_outlet_name}`
                                                : (row.outlet_name || row.outlet_code || "-");

                                              return (
                                                <Tr key={`${row.type}-${refNo}-${mIdx}`}>
                                                  <Td style={{ padding: "7px 10px", whiteSpace: "nowrap" }}>
                                                    <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#1e293b" }}>{dt.date}</div>
                                                    {dt.time && <div style={{ fontSize: "0.68rem", color: "#64748b" }}>{dt.time}</div>}
                                                  </Td>
                                                  <Td style={{ padding: "7px 10px" }}>
                                                    <TypeBadge $bg={meta.bg} $color={meta.color}>
                                                      <span>{meta.icon}</span>
                                                      <span>{meta.label}</span>
                                                    </TypeBadge>
                                                  </Td>
                                                  <Td style={{ padding: "7px 10px" }}>
                                                    <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "0.78rem" }}>{refNo}</div>
                                                    {subRefs && <div style={{ fontSize: "0.69rem", color: "#64748b" }}>{subRefs}</div>}
                                                    {row.vendor_name && <div style={{ fontSize: "0.69rem", color: "#0f766e", fontWeight: 600 }}>{row.vendor_name}</div>}
                                                  </Td>
                                                  <Td style={{ padding: "7px 10px" }}>
                                                    <OutletTag $type={getOutletBadgeType(row.outlet_code)}>{outletText}</OutletTag>
                                                  </Td>
                                                  <Td style={{
                                                    padding: "7px 10px",
                                                    fontWeight: 800,
                                                    color: meta.sign === "-" ? "#dc2626" : meta.sign === "+" ? "#059669" : "#0f766e",
                                                    fontSize: "0.82rem",
                                                    textAlign: "right",
                                                    whiteSpace: "nowrap",
                                                    fontVariantNumeric: "tabular-nums"
                                                  }}>
                                                    {meta.sign}{row.quantity || "0"}
                                                  </Td>
                                                  <Td style={{ padding: "7px 10px" }}>
                                                    <div style={{ fontSize: "0.75rem", color: "#334155" }}>{row.details || "-"}</div>
                                                    {row.patient_name && (
                                                      <div style={{ fontSize: "0.69rem", color: "#64748b" }}>
                                                        Patient: <strong>{row.patient_name}</strong>
                                                      </div>
                                                    )}
                                                  </Td>
                                                </Tr>
                                              );
                                            })}
                                          </tbody>
                                        </Table>
                                      </div>
                                    )}
                                  </ExpandedPanel>
                                </Td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </Table>
                </TableWrapper>
              )}
            </div>
          )}
        </div>
      </Container>
    </PageWrapper>
  );
}

export default MedicineTracking;
