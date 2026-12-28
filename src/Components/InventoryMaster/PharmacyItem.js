import React, { useState, useEffect, useRef, useCallback } from "react";
import styled from "styled-components";
import apiRequest from "../../Auth/apiRequest";
import {
  InvTheme,
  InvPageHeader,
  InvPageTitle,
  InvPageSubtitle,
  InvAddBtn,
  InvToolbarWrapper,
  InvToolbarLeft,
  InvToolbarRight,
  InvCustomFiltersWrapper,
  InvNativeSelect,
  InvCountBadge,
  InvPagination,
  InvTableWrapper,
  InvTable,
  InvTh,
  InvTd,
  InvTr,
  InvBadge,
  InvActionGroup,
  InvEditBtn,
  InvDeleteBtn,
  InvHistoryBtn,
  InvModalOverlay,
  InvSlideFormPanel,
  InvSlideFormHead,
  InvSlideFormTitle,
  InvSlideFormCloseBtn,
  InvSlideFormBody,
  InvSlideFormFooter,
  InvFormGrid,
  InvFormField,
  InvFormLabel,
  InvFormError,
  InvInput,
  InvSelect,
  InvFieldGroup,
  InvFieldLabel,
  InvPillBtn,
  InvEmptyState,
  InvToast,
} from "./InventoryUIHelper";

const PageContainer = styled.div`
  padding: 18px 24px;
  background: ${InvTheme.background};
  min-height: calc(100vh - 70px);
  font-family: ${InvTheme.font};
`;

const ContentCard = styled.div`
  background: #ffffff;
  border-radius: 8px;
  box-shadow: ${InvTheme.shadowSm};
  overflow: hidden;
  border: 1px solid ${InvTheme.border};
`;

const FormSectionTitle = styled.h4`
  font-size: 0.84rem;
  font-weight: 700;
  color: ${InvTheme.primaryDark};
  margin: 16px 0 10px;
  padding-bottom: 6px;
  border-bottom: 1px solid ${InvTheme.border};
  display: flex;
  align-items: center;
  gap: 6px;
`;

const OutletGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 12px;
  margin-bottom: 14px;
  width: 100%;
  box-sizing: border-box;
`;

const OutletCard = styled.div`
  background: ${p => p.active ? "#f0fdfa" : "#f8fafc"};
  border: 1px solid ${p => p.active ? "#99f6e4" : InvTheme.border};
  border-radius: 8px;
  padding: 12px 14px;
  box-sizing: border-box;
  min-width: 0;
  transition: all 0.2s ease;
  ${p => p.active && `
    box-shadow: 0 2px 6px rgba(13, 148, 136, 0.08);
  `}
`;

const CheckboxLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.8rem;
  font-weight: 600;
  color: ${InvTheme.textMain};
  cursor: pointer;
  user-select: none;
  input[type="checkbox"] {
    accent-color: ${InvTheme.primary};
    width: 15px;
    height: 15px;
    cursor: pointer;
  }
`;

const FlagsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 10px;
  margin: 10px 0 14px;
  width: 100%;
  box-sizing: border-box;
`;

const FlagCard = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 7px;
  cursor: pointer;
  user-select: none;
  font-size: 0.77rem;
  font-weight: 600;
  border: 1px solid ${p => (p.checked ? p.borderColor || "#cbd5e1" : "#e2e8f0")};
  background: ${p => (p.checked ? p.bgColor || "#f8fafc" : "#ffffff")};
  color: ${p => (p.checked ? p.textColor || InvTheme.textMain : "#64748b")};
  transition: all 0.16s ease;
  box-sizing: border-box;
  min-width: 0;

  &:hover {
    border-color: ${p => p.borderColor || InvTheme.borderMedium};
    transform: translateY(-1px);
  }

  input[type="checkbox"] {
    accent-color: ${p => p.accentColor || InvTheme.primary};
    width: 15px;
    height: 15px;
    cursor: pointer;
  }
`;

// Searchable Composition Selector
const ComboWrapper = styled.div`
  position: relative;
`;

const ComboDropdown = styled.ul`
  position: absolute;
  z-index: 1050;
  top: calc(100% + 3px);
  left: 0;
  right: 0;
  max-height: 180px;
  overflow-y: auto;
  background: #ffffff;
  border: 1px solid ${InvTheme.borderMedium};
  border-radius: 6px;
  box-shadow: ${InvTheme.shadowMd};
  list-style: none;
  margin: 0;
  padding: 4px 0;
`;

const ComboOption = styled.li`
  padding: 7px 12px;
  font-size: 0.8rem;
  cursor: pointer;
  color: ${InvTheme.textMain};
  background: ${(p) => (p.highlighted ? InvTheme.primaryLight : "transparent")};
  &:hover {
    background: ${InvTheme.primaryLight};
    color: ${InvTheme.primaryDark};
  }
`;

const SearchableCompositionSelect = ({ compositions, value, onChange }) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedComp = compositions.find((c) => String(c.composition_id) === String(value));

  useEffect(() => {
    if (selectedComp) setQuery(selectedComp.composition_name);
    else if (!value) setQuery("");
  }, [value, selectedComp]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        if (selectedComp) setQuery(selectedComp.composition_name);
        else setQuery("");
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [selectedComp]);

  const filtered = compositions.filter((c) =>
    c.composition_name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <ComboWrapper ref={containerRef}>
      <InvInput
        style={{ width: "100%" }}
        value={query}
        placeholder="Type to search generic salt..."
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
      />
      {open && (
        <ComboDropdown>
          {filtered.length === 0 ? (
            <li style={{ padding: "8px 12px", color: InvTheme.textMuted, fontSize: "0.8rem" }}>
              No matching composition
            </li>
          ) : (
            filtered.map((c) => (
              <ComboOption
                key={c.composition_id}
                highlighted={String(c.composition_id) === String(value)}
                onMouseDown={() => {
                  onChange(String(c.composition_id));
                  setQuery(c.composition_name);
                  setOpen(false);
                }}
              >
                {String(c.composition_name || "").toUpperCase()}
              </ComboOption>
            ))
          )}
        </ComboDropdown>
      )}
    </ComboWrapper>
  );
};

const baseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

const EMPTY_FORM = {
  item_name: "",
  item_last_name: "",
  category: "",
  hsn: "",
  brand_name: "",
  chemical_composition: "",
  high_risk: false,
  look_alike: false,
  sound_alike: false,
  reorder_level: "",
  IP_available: true,
  IP_shelf_no: "",
  IP_rack_no: "",
  OP_available: true,
  OP_shelf_no: "",
  OP_rack_no: "",
  G_available: true,
  G_shelf_no: "",
  G_rack_no: "",
  is_blocked: false,
  blocked_reason: "",
};

const PharmacyItem = () => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [compositions, setCompositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Filters & Pagination State
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [compositionFilter, setCompositionFilter] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});

  // Purchase History Modal State
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyItem, setHistoryItem] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [historySuppliers, setHistorySuppliers] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState("ALL");
  const [historySearch, setHistorySearch] = useState("");
  const [historyPageSize, setHistoryPageSize] = useState(10);
  const [historyCurrentPage, setHistoryCurrentPage] = useState(1);
  const [historyTotalRecords, setHistoryTotalRecords] = useState(0);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historySortCol, setHistorySortCol] = useState("p_date");
  const [historySortDir, setHistorySortDir] = useState("desc");

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchItems = useCallback(
    async (p = currentPage, size = pageSize, q = search, cat = categoryFilter, comp = compositionFilter) => {
      setLoading(true);
      try {
        const query = new URLSearchParams({
          page: String(p),
          page_size: String(size),
        });
        if (q && q.trim()) query.append("search", q.trim());
        if (cat && cat.trim()) query.append("category", cat.trim());
        if (comp && comp.trim()) query.append("chemical_composition", comp.trim());

        const res = await apiRequest(`${baseUrl}pharmacy_items/?${query.toString()}`, "GET");
        if (res && res.success) {
          const payload = res.data;
          const list = Array.isArray(payload)
            ? payload
            : Array.isArray(payload?.data)
            ? payload.data
            : Array.isArray(payload?.results)
            ? payload.results
            : [];
          const total =
            payload?.total_records ??
            payload?.count ??
            res?.count ??
            (Array.isArray(payload) ? payload.length : list.length);
          const pages = payload?.total_pages ?? res?.total_pages ?? Math.max(1, Math.ceil(total / size));

          const sortedItems = list.map((it) => ({
            ...it,
            item_name: it.item_name ? String(it.item_name).toUpperCase() : it.item_name,
            item_last_name: it.item_last_name ? String(it.item_last_name).toUpperCase() : it.item_last_name,
            brand_name: it.brand_name ? String(it.brand_name).toUpperCase() : it.brand_name,
            category_name: it.category_name ? String(it.category_name).toUpperCase() : it.category_name,
            chemical_composition_name: it.chemical_composition_name ? String(it.chemical_composition_name).toUpperCase() : it.chemical_composition_name,
          })).sort((a, b) => String(a.item_name || "").localeCompare(String(b.item_name || ""), undefined, { sensitivity: "base" }));

          setItems(sortedItems);
          setTotalCount(total);
          setTotalPages(pages);
          setCurrentPage(payload?.current_page || p);
        } else {
          setItems([]);
          setTotalCount(0);
          setTotalPages(1);
        }
      } catch (err) {
        console.error("Failed to fetch pharmacy items:", err);
        showToast("Failed to fetch items", "error");
      } finally {
        setLoading(false);
      }
    },
    [currentPage, pageSize, search, categoryFilter]
  );

  const fetchCategories = async () => {
    try {
      const res = await apiRequest(`${baseUrl}pharmacy-category/?page=all`, "GET");
      const payload = res?.data;
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload?.results)
        ? payload.results
        : [];
      const sorted = list.map((c) => ({
        ...c,
        category_name: c.category_name ? String(c.category_name).toUpperCase() : c.category_name,
      })).sort((a, b) => String(a.category_name || "").localeCompare(String(b.category_name || ""), undefined, { sensitivity: "base" }));
      setCategories(sorted);
    } catch {
      console.error("Failed to load categories");
    }
  };

  const fetchCompositions = async () => {
    try {
      const res = await apiRequest(`${baseUrl}chemical-composition/?page=all`, "GET");
      const payload = res?.data;
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload?.results)
        ? payload.results
        : [];
      const sorted = list.map((c) => ({
        ...c,
        composition_name: c.composition_name ? String(c.composition_name).toUpperCase() : c.composition_name,
      })).sort((a, b) => String(a.composition_name || "").localeCompare(String(b.composition_name || ""), undefined, { sensitivity: "base" }));
      setCompositions(sorted);
    } catch {
      console.error("Failed to load compositions");
    }
  };

  useEffect(() => {
    fetchItems(currentPage, pageSize, search, categoryFilter);
  }, [currentPage, pageSize, search, categoryFilter, compositionFilter, fetchItems]);

  useEffect(() => {
    fetchCategories();
    fetchCompositions();
  }, []);

  const fetchPurchaseHistory = useCallback(async (itemId, supplier = "ALL", page = 1, pageSize = 10) => {
    if (!itemId) return;
    setHistoryLoading(true);
    try {
      const q = new URLSearchParams({
        item_id: String(itemId),
        supplier: supplier === "ALL" ? "" : supplier,
        page: String(page),
        page_size: String(pageSize),
      });
      const res = await apiRequest(`${baseUrl}pharmacy_item_purchase_history/?${q.toString()}`, "GET");
      let payload = res?.data !== undefined ? res.data : res;
      if (typeof payload === "string") {
        try { payload = JSON.parse(payload); } catch {}
      }
      const isSuccess = res?.success || payload?.success;
      if (isSuccess && payload) {
        const records = payload.records || payload.data || (Array.isArray(payload) ? payload : []);
        setHistoryData(Array.isArray(records) ? records : []);
        setHistoryTotalRecords(
          payload.total_records ?? payload.count ?? res?.total_records ?? res?.count ?? (Array.isArray(records) ? records.length : 0)
        );
        setHistoryTotalPages(payload.total_pages ?? res?.total_pages ?? 1);
        const suppliersList = payload.suppliers || res?.suppliers;
        if (Array.isArray(suppliersList)) {
          setHistorySuppliers(suppliersList);
        }
      } else {
        showToast(res?.error || payload?.error || "Failed to fetch purchase history", "error");
      }
    } catch {
      showToast("Error fetching purchase history", "error");
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const handleOpenPurchaseHistory = (item) => {
    const itmId = item?.item_id ?? item?.id ?? item?.medicine_id;
    setHistoryItem(item);
    setSelectedSupplier("ALL");
    setHistorySearch("");
    setHistoryCurrentPage(1);
    setHistoryPageSize(10);
    setHistoryModalOpen(true);
    fetchPurchaseHistory(itmId, "ALL", 1, 10);
  };

  const getCompositionName = (id) => {
    if (id === null || id === undefined || id === "") return "—";
    const strId = String(id).trim();
    if (!strId) return "—";
    const comp = compositions.find(
      (c) =>
        String(c.composition_id).trim() === strId ||
        String(c.composition_name || "").trim().toLowerCase() === strId.toLowerCase()
    );
    if (!comp) return /^\d+$/.test(strId) ? "—" : strId;
    const cname = String(comp.composition_name || "").trim();
    return !cname || cname.toUpperCase() === "NONE" ? "—" : cname;
  };

  const getCategoryName = (id) => {
    if (id === null || id === undefined || id === "") return "—";
    const strId = String(id).trim();
    if (!strId) return "—";
    const cat = categories.find(
      (c) =>
        String(c.category_id).trim() === strId ||
        String(c.category_name || "").trim().toLowerCase() === strId.toLowerCase()
    );
    return cat ? cat.category_name : String(id);
  };

  const handleOpenAdd = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setErrors({});
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setForm({
      item_name: item.item_name || "",
      item_last_name: item.item_last_name || "",
      category: item.category != null ? String(item.category) : "",
      hsn: item.hsn || "",
      brand_name: item.brand_name || "",
      chemical_composition: item.chemical_composition != null ? String(item.chemical_composition) : "",
      high_risk: !!item.high_risk,
      look_alike: !!item.look_alike,
      sound_alike: !!item.sound_alike,
      reorder_level: item.reorder_level ?? "",
      IP_available: item.IP_available !== false,
      IP_shelf_no: item.IP_shelf_no || "",
      IP_rack_no: item.IP_rack_no || "",
      OP_available: item.OP_available !== false,
      OP_shelf_no: item.OP_shelf_no || "",
      OP_rack_no: item.OP_rack_no || "",
      G_available: item.G_available !== false,
      G_shelf_no: item.G_shelf_no || "",
      G_rack_no: item.G_rack_no || "",
      is_blocked: !!item.is_blocked,
      blocked_reason: item.blocked_reason || "",
    });
    setEditId(item.item_id);
    setErrors({});
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this medicine / item?")) return;
    try {
      const response = await apiRequest(`${baseUrl}pharmacy_items/${id}/`, "DELETE");
      if (response && response.success) {
        showToast("Item deleted successfully");
        fetchItems();
      } else {
        showToast(response?.error || "Delete failed", "error");
      }
    } catch {
      showToast("Delete failed", "error");
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (!form.item_name.trim()) errs.item_name = "Item name is required";
    if (!form.category) errs.category = "Category is required";
    if (form.is_blocked && !form.blocked_reason.trim())
      errs.blocked_reason = "Reason required when item is blocked";
    return errs;
  };

  const handleSubmit = async () => {
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setLoading(true);
    try {
      const url = editId ? `${baseUrl}pharmacy_items/${editId}/` : `${baseUrl}pharmacy_items/`;
      const method = editId ? "PUT" : "POST";

      const payload = {
        ...form,
        is_active: true,
        reorder_level: Number(form.reorder_level) || 0,
        category: form.category ? Number(form.category) : null,
        brand_name: form.brand_name,
        chemical_composition: form.chemical_composition || null,
        IP_shelf_no: form.IP_available ? form.IP_shelf_no : "",
        IP_rack_no: form.IP_available ? form.IP_rack_no : "",
        OP_shelf_no: form.OP_available ? form.OP_shelf_no : "",
        OP_rack_no: form.OP_available ? form.OP_rack_no : "",
        G_shelf_no: form.G_available ? form.G_shelf_no : "",
        G_rack_no: form.G_available ? form.G_rack_no : "",
        blocked_reason: form.is_blocked ? form.blocked_reason : "",
      };

      const res = await apiRequest(url, method, payload);
      if (res && res.success) {
        showToast(editId ? "Item updated successfully" : "Item added successfully");
        setShowModal(false);
        fetchItems();
      } else {
        showToast(JSON.stringify(res?.data || res?.error || "Save failed"), "error");
      }
    } catch {
      showToast("Network error", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleHistorySort = (col) => {
    if (historySortCol === col) {
      setHistorySortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setHistorySortCol(col);
      setHistorySortDir("asc");
    }
  };

  const displayHistoryData = [...(historyData || [])]
    .filter((r) => {
      if (!historySearch.trim()) return true;
      const q = historySearch.toLowerCase();
      return (
        (r.ref || "").toLowerCase().includes(q) ||
        (r.invoice_no || "").toLowerCase().includes(q) ||
        (r.draft_no || "").toLowerCase().includes(q) ||
        (r.batch || "").toLowerCase().includes(q) ||
        (r.supplier || "").toLowerCase().includes(q) ||
        (r.type || "").toLowerCase().includes(q) ||
        (r.order_number || "").toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (!historySortCol) return 0;
      let vA = a[historySortCol] != null ? a[historySortCol] : "";
      let vB = b[historySortCol] != null ? b[historySortCol] : "";
      if (historySortCol === "p_date") {
        vA = a.p_date_sort || a.p_date || "";
        vB = b.p_date_sort || b.p_date || "";
      } else if (["p_rate", "packing_price", "mrp", "pack_mrp", "p_cost", "total_purchase_cost", "cst", "tps", "quantity", "unit", "packing", "free"].includes(historySortCol)) {
        const numA = parseFloat(vA) || 0;
        const numB = parseFloat(vB) || 0;
        return historySortDir === "asc" ? numA - numB : numB - numA;
      }
      const cmp = String(vA).localeCompare(String(vB), undefined, { numeric: true });
      return historySortDir === "asc" ? cmp : -cmp;
    });

  const startIdx = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;

  return (
    <PageContainer>
      {toast && <InvToast error={toast.type === "error"}>{toast.msg}</InvToast>}

      <ContentCard>
        {/* ── Header ── */}
        <InvPageHeader>
          <div>
            <InvPageTitle>💊 Pharmacy Item Master</InvPageTitle>
            <InvPageSubtitle>Master catalogue for medicines, formulations, generic compositions, and outlets</InvPageSubtitle>
          </div>
          <InvAddBtn
            secondary={showModal}
            onClick={() => {
              if (showModal) {
                setShowModal(false);
                setEditId(null);
              } else {
                handleOpenAdd();
              }
            }}
          >
            {showModal ? "✕ Close Form" : "+ Add Pharmacy Item"}
          </InvAddBtn>
        </InvPageHeader>

        {/* ── Slide-Down Add / Edit Item Form ── */}
        {showModal && (
          <InvSlideFormPanel>
            <InvSlideFormHead>
              <InvSlideFormTitle>
                💊 {editId ? "Edit Pharmacy Item" : "Add Pharmacy Item"}
              </InvSlideFormTitle>
              <InvSlideFormCloseBtn
                onClick={() => {
                  setShowModal(false);
                  setEditId(null);
                }}
                title="Close Form"
              >
                ✕
              </InvSlideFormCloseBtn>
            </InvSlideFormHead>

            <InvSlideFormBody>
              <FormSectionTitle>📋 Basic Information</FormSectionTitle>
              <InvFormGrid minWidth="240px">
                <InvFormField>
                  <InvFormLabel required>Item Name</InvFormLabel>
                  <InvInput
                    name="item_name"
                    value={form.item_name}
                    onChange={handleChange}
                    placeholder="Brand / Trade Name"
                    style={errors.item_name ? { borderColor: InvTheme.danger } : {}}
                  />
                  {errors.item_name && <InvFormError>{errors.item_name}</InvFormError>}
                </InvFormField>

                <InvFormField>
                  <InvFormLabel>Item Extended / Last Name</InvFormLabel>
                  <InvInput
                    name="item_last_name"
                    value={form.item_last_name}
                    onChange={handleChange}
                    placeholder="e.g. 500mg Strip, 100ml Syrup"
                  />
                </InvFormField>

                <InvFormField>
                  <InvFormLabel required>Category</InvFormLabel>
                  <InvSelect
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    style={errors.category ? { borderColor: InvTheme.danger } : {}}
                  >
                    <option value="">-- Select Category --</option>
                    {categories.map((c) => (
                      <option key={c.category_id} value={c.category_id}>
                        {String(c.category_name || "").toUpperCase()}
                      </option>
                    ))}
                  </InvSelect>
                  {errors.category && <InvFormError>{errors.category}</InvFormError>}
                </InvFormField>

                <InvFormField>
                  <InvFormLabel>Chemical / Generic Composition</InvFormLabel>
                  <SearchableCompositionSelect
                    compositions={compositions}
                    value={form.chemical_composition}
                    onChange={(val) => setForm((p) => ({ ...p, chemical_composition: val }))}
                  />
                </InvFormField>

                <InvFormField>
                  <InvFormLabel>Brand / Manufacturer</InvFormLabel>
                  <InvInput
                    name="brand_name"
                    value={form.brand_name}
                    onChange={handleChange}
                    placeholder="e.g. Cipla, Sun Pharma, Abbott"
                  />
                </InvFormField>

                <InvFormField>
                  <InvFormLabel>HSN Code</InvFormLabel>
                  <InvInput
                    name="hsn"
                    value={form.hsn}
                    onChange={handleChange}
                    placeholder="e.g. 3004"
                  />
                </InvFormField>

                <InvFormField>
                  <InvFormLabel>Reorder Level (Min Qty)</InvFormLabel>
                  <InvInput
                    name="reorder_level"
                    value={form.reorder_level}
                    onChange={handleChange}
                    placeholder="e.g. 50"
                  />
                </InvFormField>
              </InvFormGrid>

              <FormSectionTitle>🏬 Outlet Availability & Storage Location (Shelf / Rack)</FormSectionTitle>
              <OutletGrid>
                <OutletCard active={form.IP_available}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: form.IP_available ? 8 : 0 }}>
                    <CheckboxLabel>
                      <input
                        type="checkbox"
                        name="IP_available"
                        checked={form.IP_available}
                        onChange={handleChange}
                      />
                      Available in IP Pharmacy
                    </CheckboxLabel>
                    <span style={{ fontSize: "0.72rem", fontWeight: 700, color: form.IP_available ? "#0d9488" : "#94a3b8" }}>
                      {form.IP_available ? "Active" : "Disabled"}
                    </span>
                  </div>
                  {form.IP_available && (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8, minWidth: 0 }}>
                      <InvFormField style={{ minWidth: 0 }}>
                        <InvFormLabel style={{ fontSize: "0.72rem" }}>Shelf No.</InvFormLabel>
                        <InvInput
                          name="IP_shelf_no"
                          value={form.IP_shelf_no}
                          onChange={handleChange}
                          placeholder="e.g. S-12"
                        />
                      </InvFormField>
                      <InvFormField style={{ minWidth: 0 }}>
                        <InvFormLabel style={{ fontSize: "0.72rem" }}>Rack No.</InvFormLabel>
                        <InvInput
                          name="IP_rack_no"
                          value={form.IP_rack_no}
                          onChange={handleChange}
                          placeholder="e.g. R-04"
                        />
                      </InvFormField>
                    </div>
                  )}
                </OutletCard>

                <OutletCard active={form.OP_available}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: form.OP_available ? 8 : 0 }}>
                    <CheckboxLabel>
                      <input
                        type="checkbox"
                        name="OP_available"
                        checked={form.OP_available}
                        onChange={handleChange}
                      />
                      Available in OP Pharmacy
                    </CheckboxLabel>
                    <span style={{ fontSize: "0.72rem", fontWeight: 700, color: form.OP_available ? "#0d9488" : "#94a3b8" }}>
                      {form.OP_available ? "Active" : "Disabled"}
                    </span>
                  </div>
                  {form.OP_available && (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8, minWidth: 0 }}>
                      <InvFormField style={{ minWidth: 0 }}>
                        <InvFormLabel style={{ fontSize: "0.72rem" }}>Shelf No.</InvFormLabel>
                        <InvInput
                          name="OP_shelf_no"
                          value={form.OP_shelf_no}
                          onChange={handleChange}
                          placeholder="e.g. S-02"
                        />
                      </InvFormField>
                      <InvFormField style={{ minWidth: 0 }}>
                        <InvFormLabel style={{ fontSize: "0.72rem" }}>Rack No.</InvFormLabel>
                        <InvInput
                          name="OP_rack_no"
                          value={form.OP_rack_no}
                          onChange={handleChange}
                          placeholder="e.g. R-01"
                        />
                      </InvFormField>
                    </div>
                  )}
                </OutletCard>

                <OutletCard active={form.G_available}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: form.G_available ? 8 : 0 }}>
                    <CheckboxLabel>
                      <input
                        type="checkbox"
                        name="G_available"
                        checked={form.G_available}
                        onChange={handleChange}
                      />
                      Available in General Store
                    </CheckboxLabel>
                    <span style={{ fontSize: "0.72rem", fontWeight: 700, color: form.G_available ? "#0d9488" : "#94a3b8" }}>
                      {form.G_available ? "Active" : "Disabled"}
                    </span>
                  </div>
                  {form.G_available && (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8, minWidth: 0 }}>
                      <InvFormField style={{ minWidth: 0 }}>
                        <InvFormLabel style={{ fontSize: "0.72rem" }}>Shelf No.</InvFormLabel>
                        <InvInput
                          name="G_shelf_no"
                          value={form.G_shelf_no}
                          onChange={handleChange}
                          placeholder="e.g. G-05"
                        />
                      </InvFormField>
                      <InvFormField style={{ minWidth: 0 }}>
                        <InvFormLabel style={{ fontSize: "0.72rem" }}>Rack No.</InvFormLabel>
                        <InvInput
                          name="G_rack_no"
                          value={form.G_rack_no}
                          onChange={handleChange}
                          placeholder="e.g. GR-02"
                        />
                      </InvFormField>
                    </div>
                  )}
                </OutletCard>
              </OutletGrid>

              <FormSectionTitle>⚠️ Safety & Compliance Flags</FormSectionTitle>
              <FlagsGrid>
                <FlagCard
                  checked={form.high_risk}
                  bgColor="#fef2f2"
                  borderColor="#fca5a5"
                  textColor="#b91c1c"
                  accentColor="#dc2626"
                >
                  <input
                    type="checkbox"
                    name="high_risk"
                    checked={form.high_risk}
                    onChange={handleChange}
                  />
                  🚨 High Risk (High Alert)
                </FlagCard>

                <FlagCard
                  checked={form.look_alike}
                  bgColor="#fffbeb"
                  borderColor="#fde68a"
                  textColor="#92400e"
                  accentColor="#d97706"
                >
                  <input
                    type="checkbox"
                    name="look_alike"
                    checked={form.look_alike}
                    onChange={handleChange}
                  />
                  👁️ Look-Alike (LASA)
                </FlagCard>

                <FlagCard
                  checked={form.sound_alike}
                  bgColor="#fffbeb"
                  borderColor="#fde68a"
                  textColor="#92400e"
                  accentColor="#d97706"
                >
                  <input
                    type="checkbox"
                    name="sound_alike"
                    checked={form.sound_alike}
                    onChange={handleChange}
                  />
                  🔊 Sound-Alike (LASA)
                </FlagCard>

                <FlagCard
                  checked={form.is_blocked}
                  bgColor="#fef2f2"
                  borderColor="#fca5a5"
                  textColor="#991b1b"
                  accentColor="#dc2626"
                >
                  <input
                    type="checkbox"
                    name="is_blocked"
                    checked={form.is_blocked}
                    onChange={handleChange}
                  />
                  ⛔ Block / Restrict Item
                </FlagCard>
              </FlagsGrid>

              {form.is_blocked && (
                <InvFormField style={{ marginTop: 10 }}>
                  <InvFormLabel required>Blocked / Restriction Reason</InvFormLabel>
                  <InvInput
                    name="blocked_reason"
                    value={form.blocked_reason}
                    onChange={handleChange}
                    placeholder="Explain why this medicine is blocked / banned..."
                    style={errors.blocked_reason ? { borderColor: InvTheme.danger } : {}}
                  />
                  {errors.blocked_reason && <InvFormError>{errors.blocked_reason}</InvFormError>}
                </InvFormField>
              )}
            </InvSlideFormBody>

            <InvSlideFormFooter>
              <InvAddBtn
                secondary
                onClick={() => {
                  setShowModal(false);
                  setEditId(null);
                }}
              >
                Cancel
              </InvAddBtn>
              <InvAddBtn onClick={handleSubmit} disabled={loading}>
                {loading ? "Saving..." : editId ? "Update Item" : "Save Item"}
              </InvAddBtn>
            </InvSlideFormFooter>
          </InvSlideFormPanel>
        )}

        {/* ── Top Toolbar (Row 1: Category, Chemical Composition, Show, Records; Row 2: Search right-aligned) ── */}
        <InvToolbarWrapper style={{ flexDirection: "column", alignItems: "stretch", padding: "6px 10px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", flexWrap: "nowrap", gap: 8 }}>
            <InvToolbarLeft style={{ flex: "1 1 auto", gap: 10 }}>
              <InvCustomFiltersWrapper style={{ gap: 10 }}>
                <InvFieldGroup>
                  <InvFieldLabel>Category:</InvFieldLabel>
                  <InvSelect
                    style={{ width: "auto", minWidth: 150, maxWidth: 210 }}
                    value={categoryFilter}
                    onChange={(e) => {
                      setCategoryFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.category_id} value={c.category_id}>
                        {String(c.category_name || "").toUpperCase()}
                      </option>
                    ))}
                  </InvSelect>
                  {categoryFilter && (
                    <InvPillBtn
                      onClick={() => {
                        setCategoryFilter("");
                        setCurrentPage(1);
                      }}
                      title="Clear category filter"
                    >
                      ✕
                    </InvPillBtn>
                  )}
                </InvFieldGroup>

                <InvFieldGroup>
                  <InvFieldLabel>Chemical Composition:</InvFieldLabel>
                  <InvSelect
                    style={{ width: "auto", minWidth: 165, maxWidth: 230 }}
                    value={compositionFilter}
                    onChange={(e) => {
                      setCompositionFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="">All Compositions</option>
                    {compositions.map((c) => (
                      <option key={c.composition_id} value={c.composition_id}>
                        {String(c.composition_name || "").toUpperCase()}
                      </option>
                    ))}
                  </InvSelect>
                  {compositionFilter && (
                    <InvPillBtn
                      onClick={() => {
                        setCompositionFilter("");
                        setCurrentPage(1);
                      }}
                      title="Clear composition filter"
                    >
                      ✕
                    </InvPillBtn>
                  )}
                </InvFieldGroup>
              </InvCustomFiltersWrapper>

              <InvFieldGroup>
                <InvFieldLabel>Show:</InvFieldLabel>
                <InvNativeSelect
                  style={{ width: 54, minWidth: 54, height: 28 }}
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  {[10, 25, 50, 100].map((sz) => (
                    <option key={sz} value={sz}>{sz}</option>
                  ))}
                </InvNativeSelect>
              </InvFieldGroup>
            </InvToolbarLeft>

            <InvToolbarRight>
              <InvCountBadge>
                {totalCount} record{totalCount === 1 ? "" : "s"}
              </InvCountBadge>
            </InvToolbarRight>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              width: "100%",
              paddingTop: 6,
              marginTop: 2,
              borderTop: "1px dashed #e2e8f0",
            }}
          >
            <div style={{ position: "relative", width: 320, maxWidth: "100%" }}>
              <InvInput
                style={{ width: "100%", height: 30, fontSize: "0.78rem", paddingLeft: 28, paddingRight: search ? 26 : 8 }}
                type="text"
                placeholder="Search Item name, composition, brand, HSN..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
              <span style={{ position: "absolute", left: 9, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", fontSize: "0.85rem", pointerEvents: "none" }}>
                🔍
              </span>
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCurrentPage(1);
                  }}
                  style={{
                    position: "absolute",
                    right: 8,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "#94a3b8",
                    cursor: "pointer",
                    fontSize: "0.85rem",
                    padding: 2,
                  }}
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </InvToolbarWrapper>

        {/* ── Table ── */}
        <InvTableWrapper>
          <InvTable>
            <thead>
              <tr>
                <InvTh style={{ width: 50 }}>#</InvTh>
                <InvTh>Item Name</InvTh>
                <InvTh>Category</InvTh>
                <InvTh>Brand Name</InvTh>
                <InvTh>Chemical Composition</InvTh>
                <InvTh>HSN</InvTh>
                <InvTh>Reorder</InvTh>
                <InvTh style={{ textAlign: "center", width: 120 }}>Action</InvTh>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <InvTd colSpan={8} style={{ textAlign: "center", padding: "40px" }}>
                    Loading pharmacy items...
                  </InvTd>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <InvTd colSpan={8}>
                    <InvEmptyState>
                      No pharmacy items found for the selected filter.
                    </InvEmptyState>
                  </InvTd>
                </tr>
              ) : (
                items.map((item, idx) => (
                  <InvTr key={item.item_id || item._id || idx}>
                    <InvTd>{startIdx + idx}</InvTd>
                    <InvTd style={{ fontWeight: 700, color: InvTheme.primaryDark, textTransform: "uppercase" }}>
                      {String(item.item_name || "").toUpperCase()}
                      {item.item_last_name && (
                        <span style={{ color: InvTheme.textMuted, fontWeight: 400, marginLeft: 4 }}>
                          ({String(item.item_last_name).toUpperCase()})
                        </span>
                      )}
                    </InvTd>
                    <InvTd>
                      <InvBadge bg="#f1f5f9" color="#334155" border="#cbd5e1" style={{ textTransform: "uppercase" }}>
                        {String(item.category_name || getCategoryName(item.category) || "").toUpperCase()}
                      </InvBadge>
                    </InvTd>
                    <InvTd style={{ textTransform: "uppercase" }}>{String(item.brand_name || "—").toUpperCase()}</InvTd>
                    <InvTd style={{ fontSize: "0.8rem", maxWidth: 240, textTransform: "uppercase" }}>
                      {String(
                        item.chemical_composition_name && item.chemical_composition_name !== "NONE"
                          ? item.chemical_composition_name
                          : getCompositionName(item.chemical_composition) || "—"
                      ).toUpperCase()}
                    </InvTd>
                    <InvTd style={{ fontFamily: "monospace", fontSize: "0.8rem" }}>{item.hsn || "—"}</InvTd>
                    <InvTd style={{ fontWeight: 700, color: InvTheme.accent }}>
                      {item.reorder_level ?? "0"}
                    </InvTd>
                    <InvTd style={{ textAlign: "center" }}>
                      <InvActionGroup>
                        <InvEditBtn onClick={() => handleEdit(item)} title="Edit Pharmacy Item" />
                        <InvDeleteBtn onClick={() => handleDelete(item.item_id)} title="Delete Item" />
                        <InvHistoryBtn onClick={() => handleOpenPurchaseHistory(item)} title="Purchase History" />
                      </InvActionGroup>
                    </InvTd>
                  </InvTr>
                ))
              )}
            </tbody>
          </InvTable>
        </InvTableWrapper>

        {/* ── Bottom Pagination ── */}
        <InvPagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalRecords={totalCount}
          onPageChange={setCurrentPage}
        />
      </ContentCard>

      {/* ── Purchase History Modal ── */}
      {historyModalOpen && (
        <InvModalOverlay onClick={() => setHistoryModalOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#ffffff",
              borderRadius: 8,
              width: "92vw",
              maxWidth: "1100px",
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div
              style={{
                background: "linear-gradient(135deg, #0e6b6e 0%, #115e59 100%)",
                color: "#ffffff",
                padding: "12px 20px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontSize: "1.05rem", fontWeight: 700, letterSpacing: "0.2px" }}>
                  Purchase History
                </div>
                {historyItem && (
                  <div style={{ fontSize: "0.78rem", color: "#ccfbf1", marginTop: 2, fontWeight: 500 }}>
                    {historyItem.item_name} {historyItem.item_id ? `(#${historyItem.item_id})` : ""}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setHistoryModalOpen(false)}
                style={{
                  background: "rgba(255,255,255,0.15)",
                  border: "none",
                  color: "#ffffff",
                  fontSize: "1.2rem",
                  cursor: "pointer",
                  borderRadius: "50%",
                  width: 30,
                  height: 30,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  lineHeight: 1,
                  padding: 0,
                }}
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div
              style={{
                padding: "16px 20px 20px 20px",
                overflowY: "auto",
                flex: 1,
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Controls bar: Supplier filter, Search & Show entries */}
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-end", gap: 14, flexWrap: "wrap" }}>
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "0.78rem",
                        fontWeight: 600,
                        color: "#475569",
                        marginBottom: 4,
                      }}
                    >
                      Supplier
                    </label>
                    <select
                      value={selectedSupplier}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedSupplier(val);
                        setHistoryCurrentPage(1);
                        fetchPurchaseHistory(historyItem?.item_id ?? historyItem?.id, val, 1, historyPageSize);
                      }}
                      style={{
                        minWidth: 220,
                        height: 34,
                        padding: "0 10px",
                        borderRadius: 6,
                        border: "1px solid #cbd5e1",
                        fontSize: "0.82rem",
                        color: "#1e293b",
                        background: "#ffffff",
                        cursor: "pointer",
                        outline: "none",
                      }}
                    >
                      <option value="ALL">All Suppliers</option>
                      {historySuppliers.map((s) => (
                        <option key={s.vendor_id} value={String(s.vendor_id)}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "0.78rem",
                        fontWeight: 600,
                        color: "#475569",
                        marginBottom: 4,
                      }}
                    >
                      Quick Search
                    </label>
                    <input
                      type="text"
                      placeholder="Search batch, GRN, Inv..."
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      style={{
                        width: 180,
                        height: 34,
                        padding: "0 10px",
                        borderRadius: 6,
                        border: "1px solid #cbd5e1",
                        fontSize: "0.82rem",
                        color: "#1e293b",
                        outline: "none",
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Show</span>
                  <select
                    value={historyPageSize}
                    onChange={(e) => {
                      const sz = Number(e.target.value);
                      setHistoryPageSize(sz);
                      setHistoryCurrentPage(1);
                      fetchPurchaseHistory(historyItem?.item_id ?? historyItem?.id, selectedSupplier, 1, sz);
                    }}
                    style={{
                      height: 32,
                      padding: "0 8px",
                      borderRadius: 6,
                      border: "1px solid #cbd5e1",
                      fontSize: "0.82rem",
                      background: "#ffffff",
                      cursor: "pointer",
                      outline: "none",
                      color: "#1e293b",
                    }}
                  >
                    {[10, 25, 50, 100].map((sz) => (
                      <option key={sz} value={sz}>{sz}</option>
                    ))}
                  </select>
                  <span style={{ fontSize: "0.8rem", color: "#64748b" }}>entries</span>
                </div>
              </div>

              {/* Data Table */}
              <div
                style={{
                  overflowX: "auto",
                  border: "1px solid #e2e8f0",
                  borderRadius: 6,
                  background: "#ffffff",
                  flex: 1,
                }}
              >
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    minWidth: "900px",
                    fontSize: "0.8rem",
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        background: "#edf5f6",
                        borderBottom: "1px solid #d9e2ec",
                        textAlign: "left",
                      }}
                    >
                      <th
                        onClick={() => handleHistorySort("ref")}
                        style={{
                          padding: "10px 10px",
                          fontWeight: 600,
                          color: "#1e293b",
                          cursor: "pointer",
                          userSelect: "none",
                          whiteSpace: "nowrap",
                          width: "14%",
                        }}
                      >
                        Ref / Inv No <span style={{ color: "#94a3b8", fontSize: "0.75rem", marginLeft: 4 }}>⇅</span>
                      </th>
                      <th
                        onClick={() => handleHistorySort("p_date")}
                        style={{
                          padding: "10px 10px",
                          fontWeight: 600,
                          color: "#1e293b",
                          cursor: "pointer",
                          userSelect: "none",
                          whiteSpace: "nowrap",
                          width: "9%",
                        }}
                      >
                        P.Date <span style={{ color: "#94a3b8", fontSize: "0.75rem", marginLeft: 4 }}>⇅</span>
                      </th>
                      <th
                        onClick={() => handleHistorySort("supplier")}
                        style={{
                          padding: "10px 10px",
                          fontWeight: 600,
                          color: "#1e293b",
                          cursor: "pointer",
                          userSelect: "none",
                          whiteSpace: "nowrap",
                          width: "18%",
                        }}
                      >
                        Supplier <span style={{ color: "#94a3b8", fontSize: "0.75rem", marginLeft: 4 }}>⇅</span>
                      </th>
                      <th
                        onClick={() => handleHistorySort("batch")}
                        style={{
                          padding: "10px 10px",
                          fontWeight: 600,
                          color: "#1e293b",
                          cursor: "pointer",
                          userSelect: "none",
                          whiteSpace: "nowrap",
                          width: "10%",
                        }}
                      >
                        Batch <span style={{ color: "#94a3b8", fontSize: "0.75rem", marginLeft: 4 }}>⇅</span>
                      </th>
                      <th
                        onClick={() => handleHistorySort("expiry")}
                        style={{
                          padding: "10px 10px",
                          fontWeight: 600,
                          color: "#1e293b",
                          cursor: "pointer",
                          userSelect: "none",
                          whiteSpace: "nowrap",
                          width: "8%",
                        }}
                      >
                        Expiry <span style={{ color: "#94a3b8", fontSize: "0.75rem", marginLeft: 4 }}>⇅</span>
                      </th>
                      <th
                        onClick={() => handleHistorySort("quantity")}
                        style={{
                          padding: "10px 10px",
                          fontWeight: 600,
                          color: "#1e293b",
                          cursor: "pointer",
                          userSelect: "none",
                          whiteSpace: "nowrap",
                          width: "8%",
                          textAlign: "center",
                        }}
                      >
                        Qty <span style={{ color: "#94a3b8", fontSize: "0.75rem", marginLeft: 4 }}>⇅</span>
                      </th>
                      <th
                        onClick={() => handleHistorySort("p_rate")}
                        style={{
                          padding: "10px 10px",
                          fontWeight: 600,
                          color: "#1e293b",
                          cursor: "pointer",
                          userSelect: "none",
                          textAlign: "right",
                          whiteSpace: "nowrap",
                          width: "8%",
                        }}
                      >
                        P.Rate <span style={{ color: "#94a3b8", fontSize: "0.75rem", marginLeft: 4 }}>⇅</span>
                      </th>
                      <th
                        onClick={() => handleHistorySort("p_cost")}
                        style={{
                          padding: "10px 10px",
                          fontWeight: 600,
                          color: "#0f766e",
                          cursor: "pointer",
                          userSelect: "none",
                          textAlign: "right",
                          whiteSpace: "nowrap",
                          width: "8%",
                        }}
                      >
                        P.Cost <span style={{ color: "#94a3b8", fontSize: "0.75rem", marginLeft: 4 }}>⇅</span>
                      </th>
                      <th
                        onClick={() => handleHistorySort("mrp")}
                        style={{
                          padding: "10px 10px",
                          fontWeight: 600,
                          color: "#1e293b",
                          cursor: "pointer",
                          userSelect: "none",
                          textAlign: "right",
                          whiteSpace: "nowrap",
                          width: "8%",
                        }}
                      >
                        MRP <span style={{ color: "#94a3b8", fontSize: "0.75rem", marginLeft: 4 }}>⇅</span>
                      </th>
                      <th
                        style={{
                          padding: "10px 10px",
                          fontWeight: 600,
                          color: "#1e293b",
                          whiteSpace: "nowrap",
                          textAlign: "center",
                          width: "9%",
                        }}
                      >
                        GST%
                      </th>
                      <th
                        onClick={() => handleHistorySort("type")}
                        style={{
                          padding: "10px 10px",
                          fontWeight: 600,
                          color: "#1e293b",
                          cursor: "pointer",
                          userSelect: "none",
                          whiteSpace: "nowrap",
                          width: "9%",
                          textAlign: "center",
                        }}
                      >
                        Type <span style={{ color: "#94a3b8", fontSize: "0.75rem", marginLeft: 4 }}>⇅</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyLoading ? (
                      <tr>
                        <td colSpan={11} style={{ textAlign: "center", padding: 30, color: "#64748b" }}>
                          Loading purchase history...
                        </td>
                      </tr>
                    ) : displayHistoryData.length === 0 ? (
                      <tr>
                        <td colSpan={11} style={{ textAlign: "center", padding: 30, color: "#94a3b8" }}>
                          No purchase history found for this item.
                        </td>
                      </tr>
                    ) : (
                      displayHistoryData.map((row, idx) => (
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
                            {row.supplier && row.supplier !== "—" ? (
                              row.supplier
                            ) : (
                              <span style={{ color: "#94a3b8" }}>—</span>
                            )}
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
                              <div style={{ fontSize: "0.7rem", color: "#64748b" }}>
                                ₹{row.packing_price}/pk
                              </div>
                            ) : null}
                          </td>
                          <td style={{ padding: "8px 10px", textAlign: "right", whiteSpace: "nowrap" }}>
                            <div>
                              <span style={{ fontSize: "0.75rem", color: "#0f766e", marginRight: 2 }}>₹</span>
                              <span style={{ fontWeight: 700, color: "#0f766e" }}>{row.p_cost}</span>
                            </div>
                            {row.total_purchase_cost && Number(row.total_purchase_cost) > 0 && Number(row.quantity) > 1 ? (
                              <div style={{ fontSize: "0.7rem", color: "#64748b" }}>
                                Tot: ₹{row.total_purchase_cost}
                              </div>
                            ) : null}
                          </td>
                          <td style={{ padding: "8px 10px", textAlign: "right", whiteSpace: "nowrap" }}>
                            <div>
                              <span style={{ fontSize: "0.75rem", color: "#64748b", marginRight: 2 }}>₹</span>
                              <span style={{ fontWeight: 600, color: "#1e293b" }}>{row.mrp}</span>
                            </div>
                            {Number(row.packing) > 1 && row.pack_mrp ? (
                              <div style={{ fontSize: "0.7rem", color: "#64748b" }}>
                                ₹{row.pack_mrp}/pk
                              </div>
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
                                background:
                                  String(row.type).toUpperCase().includes("OP")
                                    ? "#eff6ff"
                                    : String(row.type).toUpperCase().includes("IP")
                                    ? "#f5f3ff"
                                    : "#f0fdf4",
                                color:
                                  String(row.type).toUpperCase().includes("OP")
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

              {/* Footer Pagination matching screenshot */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 14,
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <span style={{ fontSize: "0.82rem", color: "#334155" }}>
                  Showing {historyTotalRecords === 0 ? 0 : (historyCurrentPage - 1) * historyPageSize + 1} to{" "}
                  {Math.min(historyCurrentPage * historyPageSize, historyTotalRecords)} of {historyTotalRecords} entries
                </span>

                <div style={{ display: "inline-flex", alignItems: "center" }}>
                  <button
                    disabled={historyCurrentPage === 1 || historyLoading}
                    onClick={() => {
                      const prev = historyCurrentPage - 1;
                      setHistoryCurrentPage(prev);
                      fetchPurchaseHistory(historyItem?.item_id ?? historyItem?.id, selectedSupplier, prev, historyPageSize);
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
                      color: historyCurrentPage === 1 ? "#9ca3af" : "#334155",
                      cursor: historyCurrentPage === 1 ? "not-allowed" : "pointer",
                    }}
                  >
                    Previous
                  </button>

                  {Array.from({ length: Math.min(10, historyTotalPages) }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => {
                        setHistoryCurrentPage(p);
                        fetchPurchaseHistory(historyItem?.item_id ?? historyItem?.id, selectedSupplier, p, historyPageSize);
                      }}
                      style={{
                        height: 32,
                        minWidth: 34,
                        padding: "0 10px",
                        fontSize: "0.8rem",
                        fontWeight: p === historyCurrentPage ? 700 : 500,
                        border: p === historyCurrentPage ? "1px solid #0e6b6e" : "1px solid #d1d5db",
                        borderRight: p === historyTotalPages ? "1px solid #d1d5db" : "none",
                        background: p === historyCurrentPage ? "#0e6b6e" : "#ffffff",
                        color: p === historyCurrentPage ? "#ffffff" : "#334155",
                        cursor: "pointer",
                      }}
                    >
                      {p}
                    </button>
                  ))}

                  <button
                    disabled={historyCurrentPage >= historyTotalPages || historyLoading}
                    onClick={() => {
                      const next = historyCurrentPage + 1;
                      setHistoryCurrentPage(next);
                      fetchPurchaseHistory(historyItem?.item_id ?? historyItem?.id, selectedSupplier, next, historyPageSize);
                    }}
                    style={{
                      height: 32,
                      padding: "0 14px",
                      fontSize: "0.8rem",
                      fontWeight: 500,
                      border: "1px solid #d1d5db",
                      borderLeft: "none",
                      borderRadius: "0 4px 4px 0",
                      background: "#ffffff",
                      color: historyCurrentPage >= historyTotalPages ? "#9ca3af" : "#334155",
                      cursor: historyCurrentPage >= historyTotalPages ? "not-allowed" : "pointer",
                    }}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </InvModalOverlay>
      )}
    </PageContainer>
  );
};

export default PharmacyItem;