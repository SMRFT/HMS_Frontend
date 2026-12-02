import React, { useState, useEffect, useMemo } from "react";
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

/* ─── Design tokens ─────────────────────────────────────────────────── */
const tokens = {
  navy: "#0d9488",
  slate: "#1E2D45",
  sky: "#2563EB",
  teal: "#0EA5E9",
  green: "#10B981",
  red: "#EF4444",
  muted: "#64748B",
  border: "#E2E8F0",
  bg: "#F0F4F8",
  white: "#FFFFFF",
  card: "#FFFFFF",
  text: "#0F172A",
  amber: "#F59E0B",
};

const css = {
  pageHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: 700,
    color: tokens.navy,
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  titleDot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: `linear-gradient(135deg, ${tokens.sky}, ${tokens.teal})`,
  },
  card: {
    background: tokens.card,
    borderRadius: 16,
    border: `1px solid ${tokens.border}`,
    boxShadow: "0 4px 24px rgba(10,22,40,.07)",
    marginBottom: 24,
    padding: "24px 28px",
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: 700,
    textTransform: "uppercase",
    color: tokens.sky,
    marginBottom: 18,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  sectionLine: {
    width: 24,
    height: 3,
    borderRadius: 2,
    background: `linear-gradient(90deg, ${tokens.sky}, ${tokens.teal})`,
  },
  grid3: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "14px 18px",
  },
  fieldWrap: { display: "flex", flexDirection: "column", gap: 5 },
  label: {
    fontSize: 11,
    fontWeight: 600,
    textTransform: "uppercase",
    color: tokens.muted,
  },
  input: {
    height: 38,
    padding: "0 12px",
    fontSize: 14,
    border: `1.5px solid ${tokens.border}`,
    borderRadius: 8,
    width: "100%",
    boxSizing: "border-box",
    outline: "none",
  },
  select: {
    height: 38,
    padding: "0 12px",
    fontSize: 14,
    border: `1.5px solid ${tokens.border}`,
    borderRadius: 8,
    width: "100%",
    cursor: "pointer",
    background: tokens.white,
    boxSizing: "border-box",
    outline: "none",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    padding: "8px",
    borderRadius: 6,
    background: tokens.bg,
  },
  btn: (variant = "primary") => {
    const map = {
      primary: {
        bg: `linear-gradient(135deg, ${tokens.sky}, ${tokens.teal})`,
        color: tokens.white,
      },
      danger: {
        bg: `linear-gradient(135deg, ${tokens.red}, #F87171)`,
        color: tokens.white,
      },
      ghost: { bg: tokens.slate, color: tokens.white },
      outline: {
        bg: tokens.white,
        color: tokens.sky,
      },
    };
    const v = map[variant] || map.primary;
    return {
      padding: "8px 18px",
      fontSize: 13,
      fontWeight: 600,
      background: v.bg,
      color: v.color,
      border: variant === "outline" ? `1.5px solid ${tokens.sky}` : "none",
      borderRadius: 9,
      cursor: "pointer",
      whiteSpace: "nowrap",
    };
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(10,22,40,.6)",
    backdropFilter: "blur(4px)",
    zIndex: 1050,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  modalBox: {
    background: tokens.white,
    borderRadius: 16,
    width: "min(980px, 96vw)",
    maxHeight: "92vh",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  modalHead: {
    padding: "18px 24px",
    background: `linear-gradient(135deg, ${tokens.navy}, ${tokens.slate})`,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalBody: { padding: "24px", overflowY: "auto" },
  statusBadge: (active) => ({
    padding: "3px 10px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 700,
    background: active ? `${tokens.green}18` : `${tokens.red}18`,
    color: active ? tokens.green : tokens.red,
    border: `1px solid ${active ? tokens.green : tokens.red}40`,
  }),
  priceInput: {
    height: 34,
    padding: "0 10px",
    fontSize: 13,
    border: `1.5px solid ${tokens.border}`,
    borderRadius: 7,
    width: "100%",
    boxSizing: "border-box",
    textAlign: "right",
    outline: "none",
  },
};

const Field = ({ label, children }) => (
  <div style={css.fieldWrap}>
    <span style={css.label}>{label}</span>
    {children}
  </div>
);

const ItemSearchBar = ({ value, onChange, shownCount, totalCount }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 10,
      marginBottom: 12,
    }}
  >
    <div style={{ position: "relative", flex: 1 }}>
      <input
        type="text"
        style={{
          ...css.input,
          height: 35,
          fontSize: 13,
          paddingRight: value ? 30 : 12,
        }}
        placeholder="🔍 Search items by name..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          title="Clear item search"
          style={{
            position: "absolute",
            right: 8,
            top: "50%",
            transform: "translateY(-50%)",
            background: "transparent",
            border: "none",
            color: tokens.muted,
            cursor: "pointer",
            fontSize: 13,
            lineHeight: 1,
          }}
        >
          ✕
        </button>
      )}
    </div>
    <span
      style={{
        fontSize: 12,
        fontWeight: 600,
        color: value.trim() ? tokens.sky : tokens.muted,
        whiteSpace: "nowrap",
      }}
    >
      {value.trim() ? `${shownCount} / ${totalCount} items` : `${totalCount} items`}
    </span>
  </div>
);

const EMPTY_FORM = {
  bill_name: "",

  payment_mode: "both",
  centralCash: false,
  is_edit: false,
  is_allowAdvance: false,
  is_active: true,
  is_allowDiscount: false,
  sales_return: false,
  GST_export: false,
  IP_billType: false,
  ward_request: false,
  ward_medicine: false,
  ward_lab: false,
  ward_radiology: false,
  med_wise_discount: false,
  med_dispatch: false,
  outlet_code: "",
  billTypeNo: "",
};

const BillType = () => {
  const HMSURL = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [isEditMode, setIsEditMode] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [filters, setFilters] = useState({ search: "", outlet: "" });
  const [invCategories, setInvCategories] = useState([]);
  const [itemPrices, setItemPrices] = useState({});
  const [selectedInvCat, setSelectedInvCat] = useState("");
  const [originalInvCat, setOriginalInvCat] = useState("");
  const [viewRec, setViewRec] = useState(null);
  const [invItemSearch, setInvItemSearch] = useState("");
  const [viewItemSearch, setViewItemSearch] = useState("");
  const [outlets, setOutlets] = useState([]);

  const filteredRecords = useMemo(() => {
    const q = (filters.search || "").trim().toLowerCase();
    const oq = (filters.outlet || "").trim().toLowerCase();
    if (!q && !oq) return records;

    const getOutletName = (code) =>
      (
        outlets.find((o) => o.outlet_code === code)?.outlet_name || ""
      ).toLowerCase();

    return records.filter((r) => {
      const outletCode = (r.outlet_code || "").toLowerCase();
      const outletName = getOutletName(r.outlet_code);

      if (oq && !outletCode.includes(oq) && !outletName.includes(oq)) {
        return false;
      }

      if (!q) return true;

      const name = (r.bill_name || "").toLowerCase();
      const code = (r.billTypeNo || "").toLowerCase();
      const id = String(r.bill_type || "");
      if (
        name.includes(q) ||
        code.includes(q) ||
        id.includes(q) ||
        outletCode.includes(q) ||
        outletName.includes(q)
      ) {
        return true;
      }

      const billTypeKey = String(r.bill_type);
      return invCategories.some(
        (cat) =>
          (cat.billTypeNo === r.billTypeNo ||
            (cat.Items || []).some((item) => item[billTypeKey] !== undefined)) &&
          (cat.Items || []).some((item) =>
            (item.itemName || "").toLowerCase().includes(q),
          ),
      );
    });
  }, [records, filters.search, filters.outlet, invCategories, outlets]);

  // ── Ward Request Matrix Modal States ──
  const [showWardMatrixModal, setShowWardMatrixModal] = useState(false);
  const [wardMatrixList, setWardMatrixList] = useState([]);
  const [initialWardMatrix, setInitialWardMatrix] = useState([]);
  const [matrixSaving, setMatrixSaving] = useState(false);
  const [matrixSearch, setMatrixSearch] = useState("");
  const [matrixOutletFilter, setMatrixOutletFilter] = useState("all");

  const openWardMatrixModal = () => {
    const cloned = records.map((r) => ({
      bill_type: r.bill_type,
      billTypeNo: r.billTypeNo,
      bill_name: r.bill_name,
      outlet_code: r.outlet_code || "",
      ward_medicine: Boolean(r.ward_medicine),
      ward_lab: Boolean(r.ward_lab),
      ward_radiology: Boolean(r.ward_radiology),
      ward_request: Boolean(r.ward_request),
    }));
    setWardMatrixList(cloned);
    setInitialWardMatrix(JSON.parse(JSON.stringify(cloned)));
    setMatrixSearch("");
    setMatrixOutletFilter("all");
    setShowWardMatrixModal(true);
  };

  const handleMatrixToggle = (billTypeInt, field) => {
    setWardMatrixList((prev) =>
      prev.map((item) => {
        if (item.bill_type === billTypeInt) {
          const updatedVal = !item[field];
          const newObj = { ...item, [field]: updatedVal };
          newObj.ward_request = newObj.ward_medicine || newObj.ward_lab || newObj.ward_radiology;
          return newObj;
        }
        return item;
      })
    );
  };

  // Only rows that were modified compared to original snapshot
  const changedItems = useMemo(() => {
    if (!initialWardMatrix.length) return [];
    return wardMatrixList.filter((item) => {
      const initial = initialWardMatrix.find((init) => init.bill_type === item.bill_type);
      if (!initial) return false;
      return (
        Boolean(initial.ward_medicine) !== Boolean(item.ward_medicine) ||
        Boolean(initial.ward_lab) !== Boolean(item.ward_lab) ||
        Boolean(initial.ward_radiology) !== Boolean(item.ward_radiology)
      );
    });
  }, [wardMatrixList, initialWardMatrix]);

  const handleSaveWardMatrix = async () => {
    if (changedItems.length === 0) {
      alert("No changes detected. Nothing to save.");
      return;
    }

    setMatrixSaving(true);
    try {
      const updates = changedItems.map((item) => ({
        bill_type: item.bill_type,
        ward_medicine: item.ward_medicine,
        ward_lab: item.ward_lab,
        ward_radiology: item.ward_radiology,
        ward_request: item.ward_request,
      }));
      const res = await apiRequest(`${HMSURL}bill-types/bulk-ward-config/`, "PATCH", { updates });
      if (res.success) {
        alert(res.data?.message || `Successfully saved ${updates.length} changed bill type(s)!`);
        setShowWardMatrixModal(false);
        fetchRecords();
      } else {
        alert(res.error || "Failed to update ward configuration.");
      }
    } catch (err) {
      console.error("Save ward matrix error:", err);
      alert("Error saving ward configuration.");
    } finally {
      setMatrixSaving(false);
    }
  };
  const allowedActions = JSON.parse(
    localStorage.getItem("allowedActions") || "[]",
  );
  const canEdit = allowedActions.includes("HMS-P-BTE-RW");
  const canDelete = allowedActions.includes("HMS-P-BTD-RW");

  const fetchRecords = async (overrideFilters = null) => {
    setLoading(true);
    const active =
      overrideFilters &&
      typeof overrideFilters === "object" &&
      !overrideFilters.nativeEvent
        ? overrideFilters
        : filters;
    const params = new URLSearchParams();
    const searchVal = (active.search || "").trim();
    const outletVal = (active.outlet || "").trim();
    if (searchVal) params.append("search", searchVal);
    if (outletVal) params.append("outlet", outletVal);
    const q = params.toString() ? `?${params.toString()}` : "";
    const result = await apiRequest(`${HMSURL}bill-types_get/${q}`, "GET");
    if (result.success) setRecords(result.data?.records || []);
    setLoading(false);
  };

  const clearFilters = () => {
    const empty = { search: "", outlet: "" };
    setFilters(empty);
    fetchRecords(empty);
  };

  const fetchInvCategories = async () => {
    const result = await apiRequest(
      `${HMSURL}investigation-prices_get/`,
      "GET",
    );
    if (result.success) setInvCategories(result.data?.records || []);
  };

  const fetchOutlets = async () => {
    const result = await apiRequest(`${HMSURL}outlets/`, "GET");
    if (result.success) setOutlets(result.data?.outlets || []);
  };

  useEffect(() => {
    fetchRecords();
    fetchInvCategories();
    fetchOutlets();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openCreate = () => {
    setFormData({ ...EMPTY_FORM });
    setItemPrices({});
    setSelectedInvCat("");
    setOriginalInvCat("");
    setInvItemSearch("");
    setIsEditMode(false);
    setShowModal(true);
  };

  const openEdit = (rec) => {
    setFormData({ ...rec });

    const billTypeKey = String(rec.bill_type);
    const matchedCat = invCategories.find((cat) =>
      (cat.Items || []).some((item) => item[billTypeKey] !== undefined),
    );

    const prices = {};
    if (matchedCat) {
      (matchedCat.Items || []).forEach((item) => {
        const key = `${matchedCat.billTypeNo}:${item.itemName}`;
        const val = item[billTypeKey];
        if (typeof val === "object" && val !== null) {
          prices[key] = {
            price: val.price !== undefined && val.price !== null ? String(val.price) : "",
            nabh_code: val.nabh_code !== undefined && val.nabh_code !== null ? String(val.nabh_code) : "",
          };
        } else if (val !== undefined && val !== null && val !== "") {
          prices[key] = { price: String(val), nabh_code: "" };
        } else {
          prices[key] = { price: "", nabh_code: "" };
        }
      });
      setSelectedInvCat(matchedCat.billTypeNo);
      setOriginalInvCat(matchedCat.billTypeNo);
    } else {
      setSelectedInvCat("");
      setOriginalInvCat("");
    }

    setItemPrices(prices);
    setInvItemSearch("");
    setIsEditMode(true);
    setShowModal(true);
  };

  const handlePriceChange = (invBillTypeNo, itemName, fieldOrValue, value) => {
    const key = `${invBillTypeNo}:${itemName}`;
    if (typeof fieldOrValue === "string" && value !== undefined) {
      const field = fieldOrValue;
      setItemPrices((prev) => {
        const current = prev[key] || { price: "", nabh_code: "" };
        const currentObj =
          typeof current === "object" && current !== null
            ? current
            : { price: String(current || ""), nabh_code: "" };
        return {
          ...prev,
          [key]: {
            ...currentObj,
            [field]: value,
          },
        };
      });
    } else {
      const val = fieldOrValue;
      setItemPrices((prev) => {
        const current = prev[key] || { price: "", nabh_code: "" };
        const currentObj =
          typeof current === "object" && current !== null
            ? current
            : { price: String(current || ""), nabh_code: "" };
        return {
          ...prev,
          [key]: {
            ...currentObj,
            price: val,
          },
        };
      });
    }
  };

  const handleSubmit = async () => {
    if (!formData.bill_name) return alert("Bill Name is required.");
    if (!formData.billTypeNo)
      return alert("Please select an Investigation Category.");

    const method = isEditMode ? "PATCH" : "POST";
    // Use bill_type integer as the unique URL param on edit — billTypeNo can repeat
    const url = isEditMode
      ? `${HMSURL}bill-types/update/${formData.bill_type}/`
      : `${HMSURL}bill-types/create/`;

    const payload = { ...formData };
    if (!isEditMode) delete payload.bill_type;

    const result = await apiRequest(url, method, payload);
    if (!result.success)
      return alert(result.error || "Failed to save bill type.");

    const billTypeInt = isEditMode
      ? String(formData.bill_type)
      : String(result.data?.bill_type ?? "");

    if (billTypeInt) {
      await apiRequest(
        `${HMSURL}investigation-price/patch-bill-type/`,
        "PATCH",
        {
          bill_type: billTypeInt,
          prices: itemPrices,
          old_inv_billTypeNo:
            isEditMode && originalInvCat !== selectedInvCat
              ? originalInvCat
              : "",
        },
      );
    }

    alert(isEditMode ? "Updated!" : "Created!");
    setShowModal(false);
    fetchRecords();
    fetchInvCategories();
  };

  const handleDelete = async (billTypeInt) => {
    if (!window.confirm("Delete record?")) return;
    const result = await apiRequest(
      `${HMSURL}bill-types/delete/${billTypeInt}/`,
      "PATCH",
    );
    if (result.success) fetchRecords();
  };

  /* ─── Print / Export helpers (operate on currently filtered rows) ──── */
  const exportColumns = [
    { label: "Code", value: (r) => r.billTypeNo },
    { label: "Bill Name", value: (r) => r.bill_name },
    { label: "Bill Type ID", value: (r) => r.bill_type },
    {
      label: "Outlet",
      value: (r) =>
        outlets.find((o) => o.outlet_code === r.outlet_code)?.outlet_name ||
        r.outlet_code ||
        "",
    },
    { label: "Status", value: (r) => (r.is_active ? "Active" : "Inactive") },
  ];

  /* ─── Helper: get all priced items for a record's bill_type ────────── */
  const getInvPricesForRecord = (rec, invCategories) => {
    const billTypeKey = String(rec.bill_type);
    const cat = invCategories.find((c) =>
      (c.Items || []).some((item) => item[billTypeKey] !== undefined),
    );
    if (!cat) return { catName: "", items: [] };
    const items = (cat.Items || [])
      .filter((item) => item[billTypeKey] !== undefined)
      .map((item) => {
        const val = item[billTypeKey];
        let price = "";
        let nabh_code = "";
        if (typeof val === "object" && val !== null) {
          price = val.price !== undefined && val.price !== null ? String(val.price) : "";
          nabh_code = val.nabh_code !== undefined && val.nabh_code !== null ? String(val.nabh_code) : "";
        } else if (val !== undefined && val !== null) {
          price = String(val);
        }
        return { name: item.itemName, price, nabh_code };
      });
    return { catName: cat.BillType, items };
  };

  /* ─── CSV export ─────────────────────────────────────────────────── */
  const handleExportCSV = () => {
    if (!records || records.length === 0) {
      alert("No data to export.");
      return;
    }

    const escapeCell = (val) => {
      const str = val === null || val === undefined ? "" : String(val);
      if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
      return str;
    };

    const header = [
      "Code",
      "Bill Name",
      "Bill Type ID",
      "Outlet",
      "Status",
      "Investigation Category",
      "Item Name",
      "NABH Code",
      "Price",
    ].join(",");

    const lines = [];
    filteredRecords.forEach((rec) => {
      const outletName =
        outlets.find((o) => o.outlet_code === rec.outlet_code)?.outlet_name ||
        rec.outlet_code ||
        "";
      const { catName, items } = getInvPricesForRecord(rec, invCategories);

      const baseCols = [
        rec.billTypeNo,
        rec.bill_name,
        rec.bill_type,
        outletName,
        rec.is_active ? "Active" : "Inactive",
      ];

      if (items.length === 0) {
        lines.push([...baseCols, "", "", "", ""].map(escapeCell).join(","));
      } else {
        items.forEach((it) => {
          lines.push(
            [...baseCols, catName, it.name, it.nabh_code, it.price].map(escapeCell).join(","),
          );
        });
      }
    });

    const csvContent = `${header}\n${lines.join("\n")}`;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "bill-types.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  /* ─── Print ──────────────────────────────────────────────────────── */
  const handlePrint = () => {
    if (!filteredRecords || filteredRecords.length === 0) {
      alert("No data to print.");
      return;
    }

    const blocksHtml = filteredRecords
      .map((rec) => {
        const outletName =
          outlets.find((o) => o.outlet_code === rec.outlet_code)?.outlet_name ||
          rec.outlet_code ||
          "—";
        const { catName, items } = getInvPricesForRecord(rec, invCategories);

        const priceRows = items.length
          ? items
            .map(
              (it) =>
                `<tr><td>${it.name}</td><td>${it.nabh_code || "—"}</td><td style="text-align:right">₹${it.price}</td></tr>`,
            )
            .join("")
          : `<tr><td colspan="3" style="text-align:center;color:#64748B;">No investigation prices set.</td></tr>`;

        return `
        <div class="bill-block">
          <table class="main-table">
            <thead>
              <tr><th>Code</th><th>Bill Name</th><th>Bill Type ID</th><th>Outlet</th><th>Status</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>${rec.billTypeNo || ""}</td>
                <td>${rec.bill_name || ""}</td>
                <td>${rec.bill_type ?? ""}</td>
                <td>${outletName}</td>
                <td>${rec.is_active ? "Active" : "Inactive"}</td>
              </tr>
            </tbody>
          </table>
          <div class="inv-title">Investigation Prices${catName ? ` — ${catName}` : ""}</div>
          <table class="price-table">
            <thead><tr><th>Item Name</th><th>NABH Code</th><th style="text-align:right">Price (₹)</th></tr></thead>
            <tbody>${priceRows}</tbody>
          </table>
        </div>`;
      })
      .join("");

    const html = `
  <html>
    <head>
      <title>Bill Types</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; color: #0F172A; }
        h2 { margin-bottom: 16px; }
        .bill-block { margin-bottom: 28px; }
        table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 8px; }
        th, td { border: 1px solid #E2E8F0; padding: 8px 10px; text-align: left; }
        th { background: #F0F4F8; }
        .main-table { page-break-inside: avoid; }
        .inv-title { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #2563EB; margin: 10px 0 6px; page-break-after: avoid; }
        .price-table tr { page-break-inside: avoid; }
        .price-table thead { display: table-header-group; }
      </style>
    </head>
    <body>
      <h2>Bill Type Configuration</h2>
      ${blocksHtml}
    </body>
  </html>
`;

    const printWindow = window.open("", "_blank");
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <PageWrapper>
      <Container>
        <div style={css.pageHeader}>
          <h1 style={css.pageTitle}>
            <span style={css.titleDot} /> Bill Type Configuration
          </h1>
          <button style={css.btn("primary")} onClick={openCreate}>
            + New Bill Type
          </button>
        </div>

        <TableWrapper>
          <div
            style={{
              padding: 15,
              borderBottom: `1px solid ${tokens.border}`,
              display: "flex",
              gap: 10,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <input
              style={{ ...css.input, maxWidth: 260 }}
              placeholder="Search by name, code or item name..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              onKeyDown={(e) => e.key === "Enter" && fetchRecords()}
            />
            <input
              style={{ ...css.input, maxWidth: 220 }}
              placeholder="Search by outlet..."
              value={filters.outlet}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, outlet: e.target.value }))
              }
              onKeyDown={(e) => e.key === "Enter" && fetchRecords()}
            />
            <button style={css.btn("ghost")} onClick={() => fetchRecords()}>
              Search
            </button>
            {(filters.search || filters.outlet) && (
              <button style={css.btn("outline")} onClick={clearFilters}>
                ✕ Clear
              </button>
            )}

            <div style={{ flex: 1 }} />

            <button style={css.btn("outline")} onClick={handlePrint}>
              🖨 Print
            </button>
            <button style={css.btn("outline")} onClick={handleExportCSV}>
              ⬇ Export CSV
            </button>
            <button
              style={{
                ...css.btn("outline"),
                borderColor: "#059669",
                color: "#059669",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
              onClick={openWardMatrixModal}
            >
              🏥 Ward Request Config
            </button>
          </div>

          <Table>
            <thead>
              <Tr>
                <Th>Code</Th>
                <Th>Bill Name</Th>
                <Th>Bill Type ID</Th>
                <Th>Outlet</Th>
                <Th>Ward Modules</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </Tr>
            </thead>
            <tbody>
              {loading ? (
                <Tr>
                  <Td
                    colSpan={7}
                    style={{ textAlign: "center", color: tokens.muted }}
                  >
                    Loading...
                  </Td>
                </Tr>
              ) : filteredRecords.length === 0 ? (
                <Tr>
                  <Td
                    colSpan={7}
                    style={{ textAlign: "center", color: tokens.muted }}
                  >
                    No records found.
                  </Td>
                </Tr>
              ) : (
                filteredRecords.map((rec) => (
                  <Tr key={rec.bill_type}>
                    <Td>
                      <strong>{rec.billTypeNo}</strong>
                    </Td>
                    <Td>{rec.bill_name}</Td>
                    <Td>
                      <span
                        style={{
                          padding: "2px 8px",
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 600,
                          background: `${tokens.sky}18`,
                          color: tokens.sky,
                          border: `1px solid ${tokens.sky}30`,
                        }}
                      >
                        {rec.bill_type}
                      </span>
                    </Td>
                    <Td>
                      {outlets.find((o) => o.outlet_code === rec.outlet_code)
                        ?.outlet_name ||
                        rec.outlet_code ||
                        "—"}
                    </Td>
                    <Td>
                      <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                        {rec.ward_medicine && (
                          <span style={{ fontSize: "10px", background: "#e0f2fe", color: "#0284c7", padding: "2px 7px", borderRadius: "10px", fontWeight: 700 }}>
                            💊 Med
                          </span>
                        )}
                        {rec.ward_lab && (
                          <span style={{ fontSize: "10px", background: "#d1fae5", color: "#059669", padding: "2px 7px", borderRadius: "10px", fontWeight: 700 }}>
                            🧪 Lab
                          </span>
                        )}
                        {rec.ward_radiology && (
                          <span style={{ fontSize: "10px", background: "#ede9fe", color: "#7c3aed", padding: "2px 7px", borderRadius: "10px", fontWeight: 700 }}>
                            🩻 Rad
                          </span>
                        )}
                        {!rec.ward_medicine && !rec.ward_lab && !rec.ward_radiology && (
                          <span style={{ fontSize: "11px", color: tokens.muted }}>—</span>
                        )}
                      </div>
                    </Td>

                    <Td>
                      <span style={css.statusBadge(rec.is_active)}>
                        {rec.is_active ? "Active" : "Inactive"}
                      </span>
                    </Td>
                    <Td>
                      <button
                        style={{
                          ...css.btn("primary"),
                          padding: "4px 8px",
                          marginRight: 5,
                        }}
                        onClick={() => {
                          setViewItemSearch("");
                          setViewRec(rec);
                        }}
                      >
                        View
                      </button>
                      {canEdit && (
                        <button
                          style={{
                            ...css.btn("ghost"),
                            padding: "4px 8px",
                            marginRight: 5,
                          }}
                          onClick={() => openEdit(rec)}
                        >
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          style={{ ...css.btn("danger"), padding: "4px 8px" }}
                          onClick={() => handleDelete(rec.bill_type)}
                        >
                          Delete
                        </button>
                      )}
                    </Td>
                  </Tr>
                ))
              )}
            </tbody>
          </Table>
        </TableWrapper>
      </Container>

      {showModal && (
        <div style={css.modalOverlay}>
          <div style={css.modalBox}>
            <div style={css.modalHead}>
              <span style={{ color: "#fff", fontWeight: 700 }}>
                {isEditMode ? "Edit Bill Type" : "Create Bill Type"}
              </span>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#fff",
                  cursor: "pointer",
                  fontSize: 18,
                }}
              >
                ✕
              </button>
            </div>

            <div style={css.modalBody}>
              {/* Primary Info */}
              <div style={css.card}>
                <div style={css.cardTitle}>
                  <div style={css.sectionLine} /> Primary Info
                </div>
                <div style={css.grid3}>
                  <Field label="Bill Name">
                    <input
                      style={css.input}
                      name="bill_name"
                      value={formData.bill_name}
                      onChange={handleInputChange}
                    />
                  </Field>
                  <Field label="Bill Type ID">
                    <input
                      style={{
                        ...css.input,
                        background: tokens.bg,
                        color: tokens.muted,
                      }}
                      value={isEditMode ? formData.bill_type : "Auto-generated"}
                      disabled
                    />
                  </Field>

                  <Field label="Payment Mode">
                    <select
                      style={css.select}
                      name="payment_mode"
                      value={formData.payment_mode}
                      onChange={handleInputChange}
                    >
                      <option value="both">Both</option>
                      <option value="cash">Cash</option>
                      <option value="credit">Credit</option>
                    </select>
                  </Field>
                  <Field label="Outlet">
                    <select
                      style={css.select}
                      value={formData.outlet_code}
                      onChange={(e) => {
                        const selected = outlets.find(
                          (o) => o.outlet_code === e.target.value,
                        );
                        setFormData((prev) => ({
                          ...prev,
                          outlet_code: selected?.outlet_code || "",
                        }));
                      }}
                    >
                      <option value="">-- Select Outlet --</option>
                      {outlets.map((outlet) => (
                        <option
                          key={outlet.outlet_code}
                          value={outlet.outlet_code}
                        >
                          {outlet.outlet_name}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </div>

              {/* Permissions */}
              <div style={css.card}>
                <div style={css.cardTitle}>
                  <div style={css.sectionLine} /> Permissions & Rules
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr 1fr",
                    gap: 10,
                  }}
                >
                  {[
                    { id: "is_active", label: "Active" },
                    { id: "centralCash", label: "Central Cash" },
                    { id: "is_allowAdvance", label: "Allow Advance" },
                    { id: "is_allowDiscount", label: "Allow Discount" },
                    { id: "is_edit", label: "Allow Edit" },
                    { id: "sales_return", label: "Sales Return" },
                    { id: "IP_billType", label: "IP Bill" },
                    { id: "GST_export", label: "GST Export" },
                    { id: "ward_request", label: "Ward Request" },
                    { id: "med_dispatch", label: "Med Dispatch" },
                    { id: "med_wise_discount", label: "Med-wise Disc" },
                  ].map((check) => (
                    <label key={check.id} style={css.checkboxLabel}>
                      <input
                        type="checkbox"
                        name={check.id}
                        checked={formData[check.id]}
                        onChange={handleInputChange}
                      />
                      {check.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Ward Request Module Visibility */}
              <div style={css.card}>
                <div style={css.cardTitle}>
                  <div style={css.sectionLine} /> 🏥 Ward Request Module Visibility
                </div>
                <div style={{ marginBottom: 12, fontSize: 12, color: tokens.muted }}>
                  Select which Inpatient Ward Request modules should display this bill type.
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: 12,
                  }}
                >
                  {[
                    { id: "ward_medicine", label: "💊 Medicine Ward Request", color: "#0284c7" },
                    { id: "ward_lab", label: "🧪 Lab Ward Request", color: "#059669" },
                    { id: "ward_radiology", label: "🩻 Radiology Ward Request", color: "#7c3aed" },
                  ].map((w) => (
                    <label
                      key={w.id}
                      style={{
                        ...css.checkboxLabel,
                        border: formData[w.id] ? `1.5px solid ${w.color}` : `1px solid ${tokens.border}`,
                        background: formData[w.id] ? `${w.color}10` : tokens.bg,
                        fontWeight: formData[w.id] ? 700 : 500,
                        color: formData[w.id] ? w.color : tokens.navy,
                      }}
                    >
                      <input
                        type="checkbox"
                        name={w.id}
                        checked={Boolean(formData[w.id])}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setFormData((prev) => ({
                            ...prev,
                            [w.id]: checked,
                            ward_request: checked || prev.ward_medicine || prev.ward_lab || prev.ward_radiology,
                          }));
                        }}
                      />
                      {w.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Investigation Prices — select category first, then enter prices */}
              <div style={css.card}>
                <div style={css.cardTitle}>
                  <div style={css.sectionLine} /> Investigation Prices
                </div>

                {/* Category dropdown */}
                <div style={{ marginBottom: 16 }}>
                  <Field label="Select Investigation Category">
                    <select
                      style={css.select}
                      value={selectedInvCat}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedInvCat(val);
                        setInvItemSearch("");
                        setFormData((prev) => ({ ...prev, billTypeNo: val }));

                        const billTypeKey = String(formData.bill_type);
                        const cat = invCategories.find((c) => c.billTypeNo === val);
                        const prices = {};
                        if (cat) {
                          (cat.Items || []).forEach((item) => {
                            const key = `${cat.billTypeNo}:${item.itemName}`;
                            const rawVal = item[billTypeKey];
                            if (typeof rawVal === "object" && rawVal !== null) {
                              prices[key] = {
                                price: rawVal.price !== undefined && rawVal.price !== null ? String(rawVal.price) : "",
                                nabh_code: rawVal.nabh_code !== undefined && rawVal.nabh_code !== null ? String(rawVal.nabh_code) : "",
                              };
                            } else if (rawVal !== undefined && rawVal !== null && rawVal !== "") {
                              prices[key] = { price: String(rawVal), nabh_code: "" };
                            } else {
                              prices[key] = { price: "", nabh_code: "" };
                            }
                          });
                        }
                        setItemPrices(prices);
                      }}
                    >
                      <option value="">-- Select Category --</option>
                      {invCategories.map((cat) => (
                        <option key={cat.billTypeNo} value={cat.billTypeNo}>
                          {cat.BillType} ({cat.billTypeNo})
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                {/* Items table — shown only after selecting a category */}
                {(() => {
                  if (!selectedInvCat)
                    return (
                      <div
                        style={{
                          textAlign: "center",
                          padding: "20px 0",
                          color: tokens.muted,
                          fontSize: 13,
                        }}
                      >
                        Select a category above to enter prices.
                      </div>
                    );

                  const cat = invCategories.find(
                    (c) => c.billTypeNo === selectedInvCat,
                  );
                  if (!cat) return null;

                  const allItems = cat.Items || [];
                  const q = invItemSearch.trim().toLowerCase();
                  const filteredCatItems = q
                    ? allItems.filter((item) =>
                        (item.itemName || "").toLowerCase().includes(q),
                      )
                    : allItems;

                  return (
                    <>
                      {allItems.length === 0 ? (
                        <div
                          style={{
                            padding: "12px",
                            color: tokens.muted,
                            fontSize: 13,
                            textAlign: "center",
                          }}
                        >
                          No items in this category.
                        </div>
                      ) : (
                        <>
                          <ItemSearchBar
                            value={invItemSearch}
                            onChange={setInvItemSearch}
                            shownCount={filteredCatItems.length}
                            totalCount={allItems.length}
                          />
                          <table
                            style={{
                              width: "100%",
                              borderCollapse: "collapse",
                              fontSize: 13,
                            }}
                          >
                            <thead>
                              <tr style={{ background: tokens.bg }}>
                                <th
                                  style={{
                                    padding: "8px 12px",
                                    textAlign: "left",
                                    fontWeight: 600,
                                    color: tokens.muted,
                                    borderBottom: `2px solid ${tokens.border}`,
                                  }}
                                >
                                  Item Name
                                </th>
                                <th
                                  style={{
                                    padding: "8px 12px",
                                    textAlign: "left",
                                    fontWeight: 600,
                                    color: tokens.muted,
                                    borderBottom: `2px solid ${tokens.border}`,
                                    width: 180,
                                  }}
                                >
                                  NABH Code
                                </th>
                                <th
                                  style={{
                                    padding: "8px 12px",
                                    textAlign: "right",
                                    fontWeight: 600,
                                    color: tokens.muted,
                                    borderBottom: `2px solid ${tokens.border}`,
                                    width: 140,
                                  }}
                                >
                                  Price (₹)
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredCatItems.length === 0 ? (
                                <tr>
                                  <td
                                    colSpan={3}
                                    style={{
                                      padding: "16px 12px",
                                      textAlign: "center",
                                      color: tokens.muted,
                                      fontSize: 13,
                                    }}
                                  >
                                    No items match "{invItemSearch}".
                                  </td>
                                </tr>
                              ) : (
                                filteredCatItems.map((item, idx) => {
                                  const key = `${cat.billTypeNo}:${item.itemName}`;
                                  const itemData = itemPrices[key];
                                  let priceVal = "";
                                  let nabhVal = "";
                                  if (typeof itemData === "object" && itemData !== null) {
                                    priceVal = itemData.price ?? "";
                                    nabhVal = itemData.nabh_code ?? "";
                                  } else if (itemData !== undefined && itemData !== null) {
                                    priceVal = itemData;
                                  }

                                  return (
                                    <tr
                                      key={item.itemName}
                                      style={{
                                        background:
                                          idx % 2 === 0 ? tokens.white : tokens.bg,
                                      }}
                                    >
                                      <td
                                        style={{
                                          padding: "8px 12px",
                                          color: tokens.text,
                                          borderBottom: `1px solid ${tokens.border}`,
                                        }}
                                      >
                                        {item.itemName}
                                      </td>
                                      <td
                                        style={{
                                          padding: "5px 12px",
                                          borderBottom: `1px solid ${tokens.border}`,
                                        }}
                                      >
                                        <input
                                          style={{ ...css.priceInput, textAlign: "left" }}
                                          type="text"
                                          placeholder="NABH Code"
                                          value={nabhVal}
                                          onChange={(e) =>
                                            handlePriceChange(
                                              cat.billTypeNo,
                                              item.itemName,
                                              "nabh_code",
                                              e.target.value,
                                            )
                                          }
                                        />
                                      </td>
                                      <td
                                        style={{
                                          padding: "5px 12px",
                                          borderBottom: `1px solid ${tokens.border}`,
                                        }}
                                      >
                                        <input
                                          style={css.priceInput}
                                          type="number"
                                          min="0"
                                          placeholder="0"
                                          value={priceVal}
                                          onChange={(e) =>
                                            handlePriceChange(
                                              cat.billTypeNo,
                                              item.itemName,
                                              "price",
                                              e.target.value,
                                            )
                                          }
                                        />
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                        </>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>

            <div
              style={{
                padding: 20,
                textAlign: "right",
                borderTop: `1px solid ${tokens.border}`,
              }}
            >
              <button
                style={{ ...css.btn("ghost"), marginRight: 10 }}
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button style={css.btn("primary")} onClick={handleSubmit}>
                {isEditMode ? "Update Changes" : "Save Bill Type"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── View Modal ─────────────────────────────────────────────── */}
      {viewRec && (
        <div style={css.modalOverlay}>
          <div style={{ ...css.modalBox, width: "min(620px, 96vw)" }}>
            <div style={css.modalHead}>
              <span style={{ color: "#fff", fontWeight: 700 }}>
                Bill Type Details
              </span>
              <button
                onClick={() => setViewRec(null)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#fff",
                  cursor: "pointer",
                  fontSize: 18,
                }}
              >
                ✕
              </button>
            </div>

            <div style={css.modalBody}>
              {/* Identity */}
              <div style={css.card}>
                <div style={css.cardTitle}>
                  <div style={css.sectionLine} /> Identity
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: "12px 18px",
                  }}
                >
                  {[
                    { label: "Bill Name", value: viewRec.bill_name },
                    { label: "Bill Type ID", value: viewRec.bill_type },
                    { label: "Bill Type No", value: viewRec.billTypeNo },
                    { label: "Payment Mode", value: viewRec.payment_mode },
                    {
                      label: "Outlet",
                      value: (() => {
                        const o = outlets.find(
                          (x) => x.outlet_code === viewRec.outlet_code,
                        );
                        return o
                          ? `${o.outlet_name} (${o.outlet_code})`
                          : viewRec.outlet_code || "—";
                      })(),
                    },
                    {
                      label: "Status",
                      value: viewRec.is_active ? "Active" : "Inactive",
                      color: viewRec.is_active ? tokens.green : tokens.red,
                    },
                  ].map(({ label, value, color }) => (
                    <div
                      key={label}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          textTransform: "uppercase",
                          color: tokens.muted,
                        }}
                      >
                        {label}
                      </span>
                      <span
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: color || tokens.text,
                        }}
                      >
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Permissions */}
              <div style={css.card}>
                <div style={css.cardTitle}>
                  <div style={css.sectionLine} /> Permissions & Rules
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr 1fr",
                    gap: 10,
                  }}
                >
                  {[
                    { id: "centralCash", label: "Central Cash" },
                    { id: "is_allowAdvance", label: "Allow Advance" },
                    { id: "is_allowDiscount", label: "Allow Discount" },
                    { id: "is_edit", label: "Allow Edit" },
                    { id: "sales_return", label: "Sales Return" },
                    { id: "IP_billType", label: "IP Bill" },
                    { id: "GST_export", label: "GST Export" },
                    { id: "ward_request", label: "Ward Request" },
                    { id: "med_dispatch", label: "Med Dispatch" },
                    { id: "med_wise_discount", label: "Med-wise Disc" },
                  ].map(({ id, label }) => (
                    <div
                      key={id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "8px 10px",
                        borderRadius: 8,
                        background: viewRec[id]
                          ? `${tokens.green}12`
                          : tokens.bg,
                        border: `1px solid ${viewRec[id] ? tokens.green + "40" : tokens.border}`,
                      }}
                    >
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          flexShrink: 0,
                          background: viewRec[id] ? tokens.green : tokens.muted,
                        }}
                      />
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: viewRec[id] ? tokens.green : tokens.muted,
                        }}
                      >
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Investigation prices for this bill_type */}
              {(() => {
                const billTypeKey = String(viewRec.bill_type);
                const cat = invCategories.find((c) =>
                  (c.Items || []).some(
                    (item) => item[billTypeKey] !== undefined,
                  ),
                );
                if (!cat) return null;
                const itemsWithPrice = (cat.Items || []).filter(
                  (item) => item[billTypeKey] !== undefined,
                );
                const q = viewItemSearch.trim().toLowerCase();
                const filteredViewItems = q
                  ? itemsWithPrice.filter((item) =>
                      (item.itemName || "").toLowerCase().includes(q),
                    )
                  : itemsWithPrice;
                return (
                  <div style={css.card}>
                    <div style={css.cardTitle}>
                      <div style={css.sectionLine} /> Investigation Prices —{" "}
                      {cat.BillType}
                    </div>
                    {itemsWithPrice.length > 0 && (
                      <ItemSearchBar
                        value={viewItemSearch}
                        onChange={setViewItemSearch}
                        shownCount={filteredViewItems.length}
                        totalCount={itemsWithPrice.length}
                      />
                    )}
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: 13,
                      }}
                    >
                      <thead>
                        <tr style={{ background: tokens.bg }}>
                          <th
                            style={{
                              padding: "8px 12px",
                              textAlign: "left",
                              fontWeight: 600,
                              color: tokens.muted,
                              borderBottom: `2px solid ${tokens.border}`,
                            }}
                          >
                            Item Name
                          </th>
                          <th
                            style={{
                              padding: "8px 12px",
                              textAlign: "left",
                              fontWeight: 600,
                              color: tokens.muted,
                              borderBottom: `2px solid ${tokens.border}`,
                              width: 140,
                            }}
                          >
                            NABH Code
                          </th>
                          <th
                            style={{
                              padding: "8px 12px",
                              textAlign: "right",
                              fontWeight: 600,
                              color: tokens.muted,
                              borderBottom: `2px solid ${tokens.border}`,
                              width: 120,
                            }}
                          >
                            Price (₹)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredViewItems.length === 0 ? (
                          <tr>
                            <td
                              colSpan={3}
                              style={{
                                padding: "16px 12px",
                                textAlign: "center",
                                color: tokens.muted,
                                fontSize: 13,
                              }}
                            >
                              No items match "{viewItemSearch}".
                            </td>
                          </tr>
                        ) : (
                          filteredViewItems.map((item, idx) => {
                            const val = item[billTypeKey];
                            let price = "";
                            let nabh_code = "";
                            if (typeof val === "object" && val !== null) {
                              price = val.price !== undefined && val.price !== null ? String(val.price) : "";
                              nabh_code = val.nabh_code !== undefined && val.nabh_code !== null ? String(val.nabh_code) : "";
                            } else if (val !== undefined && val !== null) {
                              price = String(val);
                            }
                            return (
                              <tr
                                key={item.itemName}
                                style={{
                                  background:
                                    idx % 2 === 0 ? tokens.white : tokens.bg,
                                }}
                              >
                                <td
                                  style={{
                                    padding: "8px 12px",
                                    color: tokens.text,
                                    borderBottom: `1px solid ${tokens.border}`,
                                  }}
                                >
                                  {item.itemName}
                                </td>
                                <td
                                  style={{
                                    padding: "8px 12px",
                                    color: tokens.muted,
                                    fontWeight: 500,
                                    borderBottom: `1px solid ${tokens.border}`,
                                  }}
                                >
                                  {nabh_code || "—"}
                                </td>
                                <td
                                  style={{
                                    padding: "8px 12px",
                                    textAlign: "right",
                                    fontWeight: 600,
                                    color: tokens.sky,
                                    borderBottom: `1px solid ${tokens.border}`,
                                  }}
                                >
                                  ₹{price}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>

            <div
              style={{
                padding: 16,
                textAlign: "right",
                borderTop: `1px solid ${tokens.border}`,
              }}
            >
              <button style={css.btn("ghost")} onClick={() => setViewRec(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ── Quick Ward Request Config Matrix Modal ── */}
      {showWardMatrixModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(15, 23, 42, 0.65)",
          backdropFilter: "blur(4px)",
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20
        }}>
          <div style={{
            background: "#ffffff",
            borderRadius: 16,
            width: "95%",
            maxWidth: 1050,
            maxHeight: "88vh",
            display: "flex",
            flexDirection: "column",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            overflow: "hidden",
            border: "1px solid #e2e8f0"
          }}>
            {/* Modal Header */}
            <div style={{
              padding: "18px 24px",
              background: "linear-gradient(135deg, #0f172a, #1e293b)",
              color: "#ffffff",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
                  <span>🏥</span> Ward Request Bill Type Configuration
                </h3>
                <p style={{ margin: "4px 0 0 0", fontSize: 12, color: "#94a3b8" }}>
                  Toggle which Bill Types appear in Medicine, Lab, and Radiology Ward Requests.
                </p>
              </div>
              <button
                onClick={() => setShowWardMatrixModal(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#94a3b8",
                  fontSize: 22,
                  cursor: "pointer",
                  lineHeight: 1
                }}
              >
                ✕
              </button>
            </div>

            {/* Filter Bar */}
            <div style={{
              padding: "14px 24px",
              borderBottom: "1px solid #e2e8f0",
              background: "#f8fafc",
              display: "flex",
              gap: 12,
              alignItems: "center",
              flexWrap: "wrap"
            }}>
              <input
                style={{
                  height: 36,
                  padding: "0 12px",
                  fontSize: 13,
                  border: "1px solid #cbd5e1",
                  borderRadius: 8,
                  width: 260,
                  outline: "none"
                }}
                placeholder="Search bill type or code..."
                value={matrixSearch}
                onChange={(e) => setMatrixSearch(e.target.value)}
              />
              <select
                style={{
                  height: 36,
                  padding: "0 12px",
                  fontSize: 13,
                  border: "1px solid #cbd5e1",
                  borderRadius: 8,
                  background: "#fff",
                  outline: "none",
                  cursor: "pointer"
                }}
                value={matrixOutletFilter}
                onChange={(e) => setMatrixOutletFilter(e.target.value)}
              >
                <option value="all">All Outlets / Blocks</option>
                {outlets.map((o) => (
                  <option key={o.outlet_code} value={o.outlet_code}>
                    {o.outlet_name || o.outlet_code}
                  </option>
                ))}
              </select>

              <div style={{ flex: 1 }} />

              <div style={{ display: "flex", gap: 10, fontSize: 12 }}>
                <span style={{ padding: "4px 8px", background: "#e0f2fe", color: "#0369a1", borderRadius: 6, fontWeight: 700 }}>
                  💊 Med: {wardMatrixList.filter(x => x.ward_medicine).length}
                </span>
                <span style={{ padding: "4px 8px", background: "#d1fae5", color: "#047857", borderRadius: 6, fontWeight: 700 }}>
                  🧪 Lab: {wardMatrixList.filter(x => x.ward_lab).length}
                </span>
                <span style={{ padding: "4px 8px", background: "#ede9fe", color: "#6d28d9", borderRadius: 6, fontWeight: 700 }}>
                  🩻 Rad: {wardMatrixList.filter(x => x.ward_radiology).length}
                </span>
              </div>
            </div>

            {/* Scrollable Matrix Table */}
            <div style={{ flex: 1, overflowY: "auto", padding: "0 24px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #e2e8f0", textAlign: "left", position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                    <th style={{ padding: "12px 10px", color: "#475569", fontWeight: 700 }}>Code</th>
                    <th style={{ padding: "12px 10px", color: "#475569", fontWeight: 700 }}>Bill Name</th>
                    <th style={{ padding: "12px 10px", color: "#475569", fontWeight: 700 }}>Outlet / Block</th>
                    <th style={{ padding: "12px 10px", color: "#0284c7", fontWeight: 700, textAlign: "center" }}>💊 Medicine Ward</th>
                    <th style={{ padding: "12px 10px", color: "#059669", fontWeight: 700, textAlign: "center" }}>🧪 Lab Ward</th>
                    <th style={{ padding: "12px 10px", color: "#7c3aed", fontWeight: 700, textAlign: "center" }}>🩻 Radiology Ward</th>
                  </tr>
                </thead>
                <tbody>
                  {wardMatrixList
                    .filter((item) => {
                      if (matrixOutletFilter !== "all" && item.outlet_code !== matrixOutletFilter) return false;
                      if (!matrixSearch.trim()) return true;
                      const q = matrixSearch.toLowerCase();
                      return (
                        (item.bill_name || "").toLowerCase().includes(q) ||
                        (item.billTypeNo || "").toLowerCase().includes(q)
                      );
                    })
                    .map((item) => {
                      const outletName = outlets.find((o) => o.outlet_code === item.outlet_code)?.outlet_name || item.outlet_code || "—";
                      const isMainBlock = item.outlet_code === "OLET003" || item.outlet_code === "OLET001";
                      const isRowChanged = Boolean(
                        initialWardMatrix.length &&
                        (() => {
                          const init = initialWardMatrix.find((x) => x.bill_type === item.bill_type);
                          if (!init) return false;
                          return (
                            Boolean(init.ward_medicine) !== Boolean(item.ward_medicine) ||
                            Boolean(init.ward_lab) !== Boolean(item.ward_lab) ||
                            Boolean(init.ward_radiology) !== Boolean(item.ward_radiology)
                          );
                        })()
                      );
                      return (
                        <tr
                          key={item.bill_type}
                          style={{
                            borderBottom: "1px solid #f1f5f9",
                            background: isRowChanged ? "#fefce8" : (isMainBlock ? "#fcfcfd" : "#ffffff")
                          }}
                        >
                          <td style={{ padding: "10px", fontWeight: 700, color: "#1e293b" }}>{item.billTypeNo}</td>
                          <td style={{ padding: "10px", color: "#334155" }}>
                            {item.bill_name}
                            <span style={{ fontSize: 11, color: "#94a3b8", marginLeft: 6 }}>#{item.bill_type}</span>
                            {isRowChanged && (
                              <span style={{
                                fontSize: 10,
                                fontWeight: 700,
                                padding: "2px 6px",
                                borderRadius: 4,
                                background: "#fde047",
                                color: "#854d0e",
                                marginLeft: 8
                              }}>
                                Modified
                              </span>
                            )}
                          </td>
                          <td style={{ padding: "10px", color: "#64748b" }}>
                            <span style={{
                              padding: "2px 8px",
                              borderRadius: 6,
                              fontSize: 11,
                              fontWeight: 600,
                              background: isMainBlock ? "#ecfdf5" : "#f1f5f9",
                              color: isMainBlock ? "#047857" : "#475569"
                            }}>
                              {outletName}
                            </span>
                          </td>
                          <td style={{ padding: "10px", textAlign: "center" }}>
                            <input
                              type="checkbox"
                              style={{ width: 16, height: 16, cursor: "pointer", accentColor: "#0284c7" }}
                              checked={item.ward_medicine}
                              onChange={() => handleMatrixToggle(item.bill_type, "ward_medicine")}
                            />
                          </td>
                          <td style={{ padding: "10px", textAlign: "center" }}>
                            <input
                              type="checkbox"
                              style={{ width: 16, height: 16, cursor: "pointer", accentColor: "#059669" }}
                              checked={item.ward_lab}
                              onChange={() => handleMatrixToggle(item.bill_type, "ward_lab")}
                            />
                          </td>
                          <td style={{ padding: "10px", textAlign: "center" }}>
                            <input
                              type="checkbox"
                              style={{ width: 16, height: 16, cursor: "pointer", accentColor: "#7c3aed" }}
                              checked={item.ward_radiology}
                              onChange={() => handleMatrixToggle(item.bill_type, "ward_radiology")}
                            />
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: "16px 24px",
              borderTop: "1px solid #e2e8f0",
              background: "#f8fafc",
              display: "flex",
              justifyContent: "flex-end",
              gap: 12
            }}>
              <button
                style={{
                  padding: "8px 18px",
                  fontSize: 13,
                  fontWeight: 600,
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  background: "#fff",
                  color: "#475569",
                  cursor: "pointer"
                }}
                onClick={() => setShowWardMatrixModal(false)}
                disabled={matrixSaving}
              >
                Cancel
              </button>
              <button
                style={{
                  padding: "8px 22px",
                  fontSize: 13,
                  fontWeight: 700,
                  borderRadius: 8,
                  border: "none",
                  background: changedItems.length > 0 ? "linear-gradient(135deg, #059669, #0d9488)" : "#94a3b8",
                  color: "#ffffff",
                  cursor: matrixSaving || changedItems.length === 0 ? "not-allowed" : "pointer",
                  boxShadow: changedItems.length > 0 ? "0 4px 12px rgba(13, 148, 136, 0.25)" : "none"
                }}
                onClick={handleSaveWardMatrix}
                disabled={matrixSaving || changedItems.length === 0}
              >
                {matrixSaving
                  ? "Saving Configuration..."
                  : changedItems.length > 0
                    ? `Save Changes (${changedItems.length} Modified)`
                    : "Save Ward Configuration (0 Changes)"}
              </button>
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
};

export default BillType;
