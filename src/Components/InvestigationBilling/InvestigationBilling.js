import { useState, useEffect, useRef, useMemo } from "react";
import styled from "styled-components";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import apiRequest from "../../Auth/apiRequest";
import PrintModal from "./PrintModal"; // ← fast in-page print modal
import PatientSearchModal from "../Common/PatientSearchModal";
import {
  PageWrapper,
  FormRow,
  InputWrapper,
  Label,
  Input,
  Select,
  Button,
  SectionHeader,
  Table,
  Th,
  Td,
  Tr,
  TableWrapper,
  ButtonContainer,
  colors,
} from "../GlobalStyles";

// ─── Page Layout ──────────────────────────────────────────────────────────────

const PageContainer = styled(PageWrapper)`
  background: #f0f2f5;
  padding: 12px;
`;

const ContentCard = styled.div`
  background: white;
  border-radius: 8px;
  padding: 10px 14px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  margin-bottom: 8px;
`;

const PageTitle = styled.h1`
  font-size: 1rem;
  font-weight: 700;
  color: ${colors.primary};
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 6px;
  border-bottom: 2px solid ${colors.primary};
  padding-bottom: 6px;
`;

const NavigationLinks = styled.div`
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
`;

const NavLink = styled.span`
  color: ${colors.primary};
  font-weight: 600;
  cursor: pointer;
  font-size: 0.78rem;
  padding: 3px 8px;
  border-radius: 4px;
  border: 1px solid ${colors.primary};
  transition: all 0.2s;

  &:hover {
    background: ${colors.primary};
    color: white;
  }
`;

// ─── Edit Remarks Banner ──────────────────────────────────────────────────────

const EditRemarksBanner = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  background: #fffbeb;
  border: 1px solid #f59e0b;
  border-left: 4px solid #f59e0b;
  border-radius: 6px;
  padding: 8px 12px;
  margin-bottom: 8px;
  font-size: 0.8rem;
  color: #92400e;

  strong {
    white-space: nowrap;
  }
`;

// ─── Section header text wrapper ─────────────────────────────────────────────

const SectionLabel = styled.span`
  font-size: 0.82rem;
  font-weight: 600;
  color: ${colors.primary};
`;

// ─── Searchable Dropdown ──────────────────────────────────────────────────────

const DropdownWrapper = styled.div`
  position: relative;
`;

const DropdownList = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  min-width: 100%;
  width: max-content;
  max-width: min(650px, 90vw);
  max-height: 240px;
  overflow-y: auto;
  background: white;
  border: 1px solid ${colors.primary};
  border-radius: 6px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  margin-top: 2px;
`;

const DropdownItem = styled.div`
  padding: 5px 8px;
  cursor: pointer;
  font-size: 0.82rem;
  color: ${(props) => (props.$isHighlighted ? colors.primaryDark : colors.textMain)};
  background: ${(props) => (props.$isHighlighted ? colors.tabBg : "transparent")};
  font-weight: ${(props) => (props.$isHighlighted ? "600" : "normal")};

  &:hover {
    background: ${colors.tabBg};
  }

  &:not(:last-child) {
    border-bottom: 1px solid ${colors.border};
  }
`;

// ─── Items section card ───────────────────────────────────────────────────────

const ProductSection = styled(ContentCard)`
  background: #fafbfc;
  padding: 8px 12px;
`;

// ─── Responsive Grid Rows for Billing Details & Items ────────────────────────

const BillingDetailsGrid = styled(FormRow)`
  grid-template-columns: minmax(130px, 1fr) minmax(120px, 1fr) minmax(240px, 2fr) minmax(200px, 1.5fr) minmax(200px, 1.5fr);
  gap: 10px 14px;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const ItemSelectionGrid = styled(FormRow)`
  grid-template-columns: minmax(300px, 3.5fr) minmax(100px, 1fr) minmax(120px, 1fr) auto;
  gap: 10px 14px;
  align-items: end;

  @media (max-width: 768px) {
    grid-template-columns: 1fr 1fr;
    gap: 8px 10px;

    /* Item Name takes full width on mobile */
    > div:first-child {
      grid-column: 1 / -1;
    }

    /* Add Item button takes full width on mobile */
    > button {
      grid-column: 1 / -1;
      width: 100%;
      margin-top: 6px;
    }
  }
`;

// ─── Inline search button below field ────────────────────────────────────────

const InlineSearchBtn = styled(Button)`
  margin-top: 3px;
  padding: 3px 10px;
  font-size: 0.75rem;
  height: auto;
`;

// ─── Add item button ──────────────────────────────────────────────────────────

const AddBtn = styled(Button)`
  background: ${colors.success};
  margin-top: 18px;

  &:hover {
    background: #16a34a;
  }
`;

// ─── Delete button ────────────────────────────────────────────────────────────

const DelBtn = styled(Button)`
  background: ${colors.danger};
  padding: 3px 8px;
  font-size: 0.72rem;

  &:hover {
    background: #dc2626;
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

// ─── Quantity input ───────────────────────────────────────────────────────────

const QuantityControl = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid ${colors.border};
  border-radius: 6px;
  overflow: hidden;

  input {
    border: none;
    text-align: center;
    width: 60px;
    font-size: 0.82rem;
    padding: 5px 0;
    color: ${colors.textMain};

    &:focus {
      outline: none;
    }
  }
`;

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = styled.div`
  text-align: center;
  padding: 20px;
  color: ${colors.textMuted};
  font-size: 0.82rem;
  background: #f8fafc;
  border-radius: 6px;
  margin-top: 8px;
`;

// ─── Summary grid ─────────────────────────────────────────────────────────────

const SummaryGrid = styled(FormRow)`
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  margin-top: 8px;
  padding: 8px 10px;
  background: #f7f9fc;
  border-radius: 6px;
  border: 1px solid ${colors.border};
`;

// ─── Company info text (blue, no input) ──────────────────────────────────────

const CompanyInfoText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 3px 0;

  span {
    font-size: 0.82rem;
    font-weight: 700;
    color: #1565c0;
  }

  small {
    font-size: 0.75rem;
    color: #1976d2;
    font-weight: 500;
  }
`;

// ─── Action row ───────────────────────────────────────────────────────────────

const ActionRow = styled(ButtonContainer)`
  justify-content: flex-end;
  margin-top: 8px;
  padding-top: 8px;
`;

const ResetBtn = styled(Button)`
  background: ${colors.textMuted};
  &:hover {
    background: #475569;
  }
`;

const EstimateBtn = styled(Button)`
  background: ${colors.secondary};
  &:hover {
    background: #d97706;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    filter: grayscale(0.5);
  }
`;

const SubmitBtn = styled(Button)`
  background: ${colors.primary};
  &:hover {
    background: ${colors.primaryDark};
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    filter: grayscale(0.5);
  }
`;

// ─── Focus Navigation Helper ──────────────────────────────────────────────────

const moveToNextField = (currentElement) => {
  if (!currentElement) return;
  const form = currentElement.closest("form");
  if (!form) return;

  const selector = [
    'input:not([type="hidden"]):not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'button:not([disabled])',
  ].join(", ");

  const allElements = Array.from(form.querySelectorAll(selector));

  const focusable = allElements.filter((el) => {
    // Skip readOnly text/date inputs so focus advances directly to editable fields
    if (el.tagName === "INPUT" && el.readOnly) return false;

    // Skip utility buttons with data-skip-enter
    if (el.getAttribute("data-skip-enter") === "true") return false;

    // Skip elements explicitly marked with tabIndex -1
    if (el.tabIndex === -1) return false;

    // Must be visible
    return el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0;
  });

  const currentIndex = focusable.indexOf(currentElement);
  if (currentIndex > -1 && currentIndex + 1 < focusable.length) {
    const nextElement = focusable[currentIndex + 1];
    nextElement.focus();
    if (
      typeof nextElement.select === "function" &&
      nextElement.tagName === "INPUT" &&
      nextElement.type !== "date" &&
      nextElement.type !== "time"
    ) {
      nextElement.select();
    }
  }
};

// ─── Searchable Dropdown Component ───────────────────────────────────────────

const getDropdownOptionLabel = (o, displayKey) =>
  String(typeof o === "string" ? o : o?.[displayKey] || "").trim();

const getDropdownOptionShortcut = (o) =>
  typeof o === "string" ? "" : String(o?.shortcut || "").trim();

const SearchableDropdown = ({
  value,
  onChange,
  options,
  placeholder = "Select...",
  displayKey = "name",
  valueKey = "id",
  disabled = false,
  lockWhenSelected = false, // when true: once a value is selected, it can only be cleared via ×
  sortAlphabetically = false,
  prioritizePrefix = true,
}) => {
  const getLabel = (val) => {
    if (!val) return "";
    const cleanVal = String(val).trim().toLowerCase();
    const found = options.find((o) => {
      if (typeof o === "string") return o.trim().toLowerCase() === cleanVal;
      if (o[valueKey] && String(o[valueKey]).trim().toLowerCase() === cleanVal) return true;
      if (o[displayKey] && String(o[displayKey]).trim().toLowerCase() === cleanVal) return true;
      return false;
    });
    return found
      ? typeof found === "string"
        ? found
        : found[displayKey]
      : val;
  };

  const [inputValue, setInputValue] = useState(() => getLabel(value));
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapperRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const isSearchingRef = useRef(false);

  // Locked = a value is selected and the field must only be cleared with ×
  const locked = lockWhenSelected && !!value;

  // Only sync from outside when NOT actively typing
  useEffect(() => {
    if (!isSearchingRef.current) {
      setInputValue(getLabel(value));
    }
  }, [value, options]); // eslint-disable-line

  // Close on outside click, restore label
  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        isSearchingRef.current = false;
        setIsOpen(false);
        setHighlightedIndex(-1);
        setInputValue(getLabel(value)); // restore on blur without selection
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [value, options]); // eslint-disable-line

  const sortedOptions = useMemo(() => {
    if (!sortAlphabetically) return options;
    return [...options].sort((a, b) =>
      getDropdownOptionLabel(a, displayKey).localeCompare(
        getDropdownOptionLabel(b, displayKey),
        undefined,
        { numeric: true, sensitivity: "base" },
      ),
    );
  }, [options, sortAlphabetically, displayKey]);

  const filtered = useMemo(() => {
    const q = inputValue.trim().toLowerCase();
    const matches = sortedOptions.filter((o) => {
      const label = getDropdownOptionLabel(o, displayKey).toLowerCase();
      const sc = getDropdownOptionShortcut(o).toLowerCase();
      return label.includes(q) || sc.includes(q);
    });
    if (!q || !prioritizePrefix) return matches;

    const getMatchRank = (o) => {
      const label = getDropdownOptionLabel(o, displayKey).toLowerCase();
      if (label.startsWith(q)) return 0;
      const sc = getDropdownOptionShortcut(o).toLowerCase();
      if (sc.startsWith(q)) return 1;
      return 2;
    };

    return [...matches].sort((a, b) => getMatchRank(a) - getMatchRank(b));
  }, [sortedOptions, inputValue, prioritizePrefix, displayKey]);

  // Ensure highlightedIndex stays in bounds when filtered options change
  useEffect(() => {
    if (isOpen && filtered.length > 0) {
      if (highlightedIndex < 0 || highlightedIndex >= filtered.length) {
        setHighlightedIndex(-1);
      }
    } else {
      setHighlightedIndex(-1);
    }
  }, [isOpen, filtered.length]); // eslint-disable-line

  // Scroll active item into view
  useEffect(() => {
    if (isOpen && listRef.current && highlightedIndex >= 0) {
      const items = listRef.current.children;
      if (items && items[highlightedIndex]) {
        items[highlightedIndex].scrollIntoView({ block: "nearest" });
      }
    }
  }, [isOpen, highlightedIndex]);

  const handleInputChange = (e) => {
    if (locked) return; // locked: no typing, only × can clear
    const typed = e.target.value;
    isSearchingRef.current = true;
    setInputValue(typed);
    setIsOpen(true);
    setHighlightedIndex(0);
    if (typed === "") {
      isSearchingRef.current = false;
      onChange("");
      return;
    }

    // Exact shortcut typed → show the test name in the field and select it
    const t = typed.trim().toLowerCase();
    const sc = (o) => (typeof o === "string" ? "" : String(o.shortcut || "").trim().toLowerCase());
    const exact = options.filter((o) => sc(o) === t);
    const longerExists = options.some((o) => sc(o) && sc(o) !== t && sc(o).startsWith(t));
    if (exact.length === 1 && !longerExists) {
      handleSelect(exact[0]);
    }
  };

  const handleClear = () => {
    isSearchingRef.current = false;
    setInputValue("");
    setIsOpen(false);
    setHighlightedIndex(-1);
    onChange(""); // clear parent
  };

  const handleSelect = (option) => {
    const sv = typeof option === "string" ? option : option[valueKey];
    const dv = typeof option === "string" ? option : option[displayKey];
    isSearchingRef.current = false;
    setInputValue(dv);
    setIsOpen(false);
    setHighlightedIndex(-1);
    onChange(sv);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleFocus = () => {
    if (locked) return; // locked: keep the label, don't open the list
    isSearchingRef.current = true;
    setInputValue(""); // clear text so user sees all options
    setIsOpen(true);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (locked) {
      // locked: Enter just advances to the next field; everything else is ignored
      if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        moveToNextField(e.target);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(0);
      } else if (filtered.length > 0) {
        setHighlightedIndex((prev) =>
          prev < 0 ? 0 : (prev + 1) % filtered.length
        );
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(filtered.length > 0 ? filtered.length - 1 : 0);
      } else if (filtered.length > 0) {
        setHighlightedIndex((prev) =>
          prev <= 0 ? filtered.length - 1 : prev - 1
        );
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      // If dropdown is open and user highlighted an option, select it
      if (
        isOpen &&
        filtered.length > 0 &&
        highlightedIndex >= 0 &&
        highlightedIndex < filtered.length
      ) {
        handleSelect(filtered[highlightedIndex]);
        // Focus stays on input so next Enter moves to the next field
      } else {
        // Dropdown closed or no option highlighted: close and advance to next field
        setIsOpen(false);
        setHighlightedIndex(-1);
        moveToNextField(e.target);
      }
    } else if (e.key === "Tab") {
      if (
        isOpen &&
        filtered.length > 0 &&
        highlightedIndex >= 0 &&
        highlightedIndex < filtered.length
      ) {
        handleSelect(filtered[highlightedIndex]);
      }
      setIsOpen(false);
      setHighlightedIndex(-1);
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setHighlightedIndex(-1);
      setInputValue(getLabel(value));
    }
  };

  return (
    <DropdownWrapper ref={wrapperRef} style={{ position: "relative" }}>
      <div
        style={{ position: "relative", display: "flex", alignItems: "center" }}
      >
        <Input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={locked}
          style={{
            paddingRight: value ? "28px" : undefined,
            ...(locked ? { cursor: "default", background: "#f1f5f9" } : {}),
          }}
        />
        {value && !disabled && (
          <span
            onMouseDown={(e) => {
              e.preventDefault();
              handleClear();
            }}
            style={{
              position: "absolute",
              right: "8px",
              cursor: "pointer",
              color: "#888",
              fontSize: "14px",
              lineHeight: 1,
              userSelect: "none",
            }}
          >
            ×
          </span>
        )}
      </div>
      {isOpen && filtered.length > 0 && (
        <DropdownList ref={listRef}>
          {filtered.map((option, index) => (
            <DropdownItem
              key={index}
              $isHighlighted={index === highlightedIndex}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setHighlightedIndex(index)}
              onClick={() => handleSelect(option)}
            >
              {typeof option === "string" ? (
                option
              ) : (
                <>
                  {option[displayKey]}
                  {option.price !== undefined &&
                    option.price !== null &&
                    String(option.price).trim() !== "" &&
                    !isNaN(Number(option.price)) && (
                      <span
                        style={{
                          marginLeft: 6,
                          color: "#16a34a",
                          fontWeight: 600,
                        }}
                      >
                        (₹{Number(option.price).toFixed(2)})
                      </span>
                    )}
                </>
              )}
            </DropdownItem>
          ))}
        </DropdownList>
      )}
    </DropdownWrapper>
  );
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const normalizeGender = (g) => {
  if (!g) return "";
  const s = String(g).trim().toUpperCase();
  if (s === "FEMALE" || s === "F") return "Female";
  if (s === "MALE" || s === "M") return "Male";
  if (s === "OTHER" || s === "O" || s === "TRANSGENDER") return "Other";
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};

// SYRINGE (SYG01) is identified by name or billTypeNo ONLY — never by item_id or test_id.
const isSyringeItem = (p) =>
  String(p?.billTypeNo || "").trim().toUpperCase() === "SYG01" ||
  String(p?.itemName || "").trim().toUpperCase() === "SYRINGE";

// Clean up item objects before storing: omit rate, nabh_rate, non_nabh_rate, no_nabh_rate.
// Only SYG01 billTypeNo has status "Printed", otherwise status MUST be "Result Pending".
// SYRINGE carries item_id only — no test_id.
const sanitizeBillItem = (it) => {
  const { rate, nabh_rate, non_nabh_rate, no_nabh_rate, ...clean } = it || {};
  const isSyringe = isSyringeItem(clean);
  if (isSyringe) {
    clean.billTypeNo = "SYG01";
    clean.status = "Printed";
    delete clean.test_id;
    if (!clean.item_id) clean.item_id = 1;
  } else {
    if (!clean.status || clean.status === "Printed") {
      clean.status = "Result Pending";
    }
  }
  return clean;
};

const resolveAdmittedFlag = (data) => {
  if (!data) return false;
  if (data.admitted !== undefined) return Boolean(data.admitted);
  if (data.is_admitted !== undefined) {
    return Boolean(data.is_admitted) && !Boolean(data.is_discharged);
  }
  return false;
};

const fetchPatientMembershipStatus = async (hmsUrl, uhid, ipNumber = "") => {
  const uhidClean = String(uhid || "").trim();
  const ipClean = String(ipNumber || "").trim();
  if (!uhidClean && !ipClean) return null;

  const url = uhidClean
    ? `${hmsUrl}op-patient/search/?search=1&uhid=${encodeURIComponent(uhidClean)}`
    : `${hmsUrl}ip-patient/search/?search=1&ip_number=${encodeURIComponent(ipClean)}`;
  const res = await apiRequest(url, "GET");
  if (!res?.success) return null;
  const raw = res.data || res;
  const list = Array.isArray(raw?.data)
    ? raw.data
    : Array.isArray(raw?.results)
      ? raw.results
      : [];
  const match = uhidClean
    ? list.find(
      (p) =>
        String(p.uhid || "").trim().toUpperCase() === uhidClean.toUpperCase(),
    ) || list[0]
    : list.find(
      (p) =>
        String(p.ipNumber || p.ip_number || "").trim().toUpperCase() ===
        ipClean.toUpperCase(),
    ) || list[0];
  if (!match) return null;
  return {
    member: match.member === true,
    admitted: resolveAdmittedFlag(match),
  };
};

// ─── Main Component ───────────────────────────────────────────────────────────

const InvestigationBilling = () => {
  const HMSURL = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

  const [formData, setFormData] = useState({
    investBillNo: "",
    investBillDate: "",
    time: "",
    uhid: "",
    ipNumber: "",
    doctor: "",
    bill_type: "",
    billTypeNo: "",
    billType: "",
    salutation: "",
    firstName: "",
    lastName: "",
    age: "",
    age_type: "",
    gender: "",
    item: JSON.stringify([]),
    referredBy: "",
    discountPercent: "",
    discount: "",
    discountRemarks: "",
    total: 0,
    finalPrice: 0,
    paymentMethod: "",
    paymentStatus: "Pending",
    customer_type: "",
    company_name: "",
    company_code: "",
    editRemarks: "",
    package_id: "",
    admitted: false,
    member: undefined,
  });

  const [doctors, setDoctors] = useState([]);
  const [billTypes, setBillTypes] = useState([]);
  const [packages, setPackages] = useState([]);
  const [items, setItems] = useState([]);
  const [isDiscountAllowed, setIsDiscountAllowed] = useState(true);
  const [selectedBillTypeNo, setSelectedBillTypeNo] = useState("");
  const [selectedPackageNo, setSelectedPackageNo] = useState("");
  const [selectedItem, setSelectedItem] = useState("");
  const [selectedPrice, setSelectedPrice] = useState("");
  const [productList, setProductList] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [isEditMode, setIsEditMode] = useState(false);
  const [billHistory, setBillHistory] = useState([]);
  const [showHistoryAccordion, setShowHistoryAccordion] = useState(false);
  const [isPriceEditable, setIsPriceEditable] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEstimating, setIsEstimating] = useState(false);

  // ── Print modal state: { bill, isEstimate, toastMsg } ──────────────────────
  const [printJob, setPrintJob] = useState(null);
  const billTypeInitialized = useRef(false);

  const navigate = useNavigate();
  const location = useLocation();

  const isPatientFetched = !!(
    formData.firstName &&
    (formData.uhid || formData.ipNumber)
  );

  // ── Initialization ──────────────────────────────────────────────────────────

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const updateTime = () => {
      const now = new Date();
      const h = now.getHours().toString().padStart(2, "0");
      const m = now.getMinutes().toString().padStart(2, "0");
      const s = now.getSeconds().toString().padStart(2, "0");
      setFormData((prev) => ({
        ...prev,
        investBillDate: today,
        time: `${h}:${m}:${s}`,
      }));
    };
    updateTime();
    const id = setInterval(updateTime, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const fetchBillTypes = async () => {
      const result = await apiRequest(`${HMSURL}invest-bill-types/`, "GET");
      if (result.success) {
        const normalized = (result.data.billTypes || []).map((bt) => ({
          ...bt,
          billTypeNo: bt.billTypeNo ?? bt.BillTypeNo ?? 0,
        }));
        setBillTypes(normalized);
      }
    };
    fetchBillTypes();
  }, [HMSURL]);

  useEffect(() => {
    const fetchDoctors = async () => {
      const result = await apiRequest(
        `${HMSURL}doctor_list_diagnostics/`,
        "GET",
      );
      if (result.success) setDoctors(result.data);
    };
    fetchDoctors();
  }, [HMSURL]);

  useEffect(() => {
    if (doctors.length > 0 && formData.doctor) {
      const resolved = resolveDoctorId(formData.doctor, doctors);
      if (resolved && resolved !== formData.doctor) {
        setFormData((prev) => ({ ...prev, doctor: resolved }));
      }
    }
  }, [doctors]);

  // ── Handle incoming navigation data ────────────────────────────────────────

  useEffect(() => {
    if (!location.state?.patientData) return;
    const data = location.state.patientData;
    const isEstimate = Boolean(data.EstBillNo) && !data.investBillNo;

    setIsEditMode(Boolean(data.investBillNo) && Boolean(data.editRemarks));
    if (Array.isArray(data.history)) {
      setBillHistory(data.history);
    } else {
      setBillHistory([]);
    }

    let itemsArray = [];
    if (typeof data.item === "string") {
      try {
        let parsed = JSON.parse(data.item);
        if (typeof parsed === "string") parsed = JSON.parse(parsed);
        itemsArray = Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        itemsArray = [];
      }
    } else if (Array.isArray(data.item)) {
      itemsArray = data.item;
    }

    // Normalize items to ensure itemName, price, quantity, status are well-formed.
    // Omit rate, nabh_rate, non_nabh_rate, no_nabh_rate.
    // Only SYG01 has status "Printed"; all other bill types must be "Result Pending".
    itemsArray = itemsArray.map((it) => {
      const { test_id, rate, nabh_rate, non_nabh_rate, no_nabh_rate, ...clean } = it;
      const isSyringe = isSyringeItem(it);
      const base = isSyringe ? clean : { ...clean, ...(test_id && { test_id }) };
      return {
        ...base,
        itemName: it.itemName || it.name || it.test_name || "",
        price: it.price !== undefined ? it.price : 0,
        quantity: it.quantity || 1,
        status: isSyringe ? "Printed" : (it.status || "Result Pending"),
      };
    });

    const resolvedBillName = data.bill_name || data.billType || "";

    setFormData({
      investBillNo: data.investBillNo || "",
      investBillDate: data.investBillDate || data.EstBillDate || "",
      time: data.time || "",
      uhid: data.uhid || "",
      ipNumber: data.ipNumber || "",
      doctor: data.doctor || "",
      bill_type: data.bill_type || "",
      billTypeNo: data.billTypeNo || "",
      billType: resolvedBillName,
      salutation: data.salutation || "",
      firstName: data.firstName || "",
      lastName: data.lastName || "",
      age: data.age || "",
      gender: normalizeGender(data.gender),
      referredBy: data.referredBy || "",
      discountPercent: data.discountPercent || "",
      discount: data.discount || "",
      discountRemarks: data.discountRemarks || "",
      total: data.total || 0,
      finalPrice: data.finalPrice || 0,
      paymentMethod: data.paymentMethod || "",
      paymentStatus: data.paymentStatus || "Pending",
      item: JSON.stringify(itemsArray),
      EstBillNo: data.EstBillNo || "",
      roomNo: data.roomNo || "",
      is_ward_request: Boolean(data.is_ward_request),
      ward_request_type: data.ward_request_type || "",
      customer_type: data.customer_type || "",
      company_name: data.company_name || "",
      company_code: data.company_code || "",
      editRemarks: data.editRemarks || "",
      calculatedAge: data.calculatedAge || String(data.age || ""),
      ageType: data.ageType || data.age_type || "",
      package_id: data.package_id || data.Package_id || data.packageNo || "",
      admitted:
        data.admitted !== undefined || data.is_admitted !== undefined
          ? resolveAdmittedFlag(data)
          : undefined,
      member: data.member !== undefined ? Boolean(data.member) : undefined,
    });

    if (data.package_id || data.Package_id || data.packageNo) {
      setSelectedPackageNo(
        data.package_id || data.Package_id || data.packageNo,
      );
    }

    setProductList(itemsArray);

    if (data.dob) {
      const { calculatedAge, ageType } = calculateAgeFromDOB(data.dob);
      setFormData((prev) => ({ ...prev, calculatedAge, ageType }));
    }
  }, [location.state]); // eslint-disable-line

  useEffect(() => {
    const pat = location.state?.patientData;
    if (!pat) return;
    const uhidVal = String(pat.uhid || "").trim();
    if (!uhidVal) return;
    if (pat.member !== undefined && pat.admitted !== undefined) return;

    let cancelled = false;
    (async () => {
      try {
        const status = await fetchPatientMembershipStatus(HMSURL, uhidVal);
        if (!cancelled && status) {
          setFormData((prev) => ({
            ...prev,
            member: status.member,
            admitted: status.admitted,
          }));
        }
      } catch (err) {
        // ignore background lookup errors
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [location.state, HMSURL]);

  useEffect(() => {
    if (!location.state?.patientData) return;
    if (!billTypes.length) return;
    if (billTypeInitialized.current) return; // ← bail if already ran
    billTypeInitialized.current = true; // ← mark as done

    const data = location.state.patientData;

    const bt =
      (data.bill_type &&
        billTypes.find(
          (b) => String(b.bill_type) === String(data.bill_type),
        )) ||
      (data.bill_name &&
        billTypes.find((b) => b.bill_name === data.bill_name)) ||
      (data.billType && billTypes.find((b) => b.bill_name === data.billType)) ||
      (data.billTypeNo &&
        billTypes.find((b) => b.billTypeNo === data.billTypeNo));

    if (bt) {
      const billTypeNo = bt.billTypeNo ?? bt.BillTypeNo ?? 0;
      handleBillTypeChange(bt.bill_name, bt.bill_type, billTypeNo,
        bt.is_allowDiscount ?? true, false, bt.is_edit ?? false);
    }
  }, [billTypes, location.state]); // eslint-disable-line

  // ── Bill type & item handlers ───────────────────────────────────────────────

  const isLabBillType = (billName, billTypeNo) => {
    const name = String(billName || "").trim().toUpperCase();
    const no = String(billTypeNo || "").trim().toUpperCase();
    return name.startsWith("LAB") || no.startsWith("LAB");
  };

  const isShBillType = (billName) =>
    /\(SH\)\s*$/i.test(String(billName || ""));

  const handleBillTypeChange = async (
    billName,
    billType,
    billTypeNo,
    allowDiscount = true,
    clearProducts = true,
    isEdit = false,
  ) => {
    setIsDiscountAllowed(allowDiscount);
    setIsPriceEditable(Boolean(isEdit));

    const isLab = isLabBillType(billName, billTypeNo);
    // SYRINGE (SYG01): item_id only — no test_id, default status "Printed"
    const syringeProduct = {
      item_id: 1,
      itemName: "SYRINGE",
      billTypeNo: "SYG01",
      price: 10,
      quantity: Number(quantity) > 0 ? Number(quantity) : 1,
      nabh_code: "",
      status: "Printed",
    };

    if (clearProducts) {
      if (isLab) {
        setProductList([syringeProduct]);
      } else {
        setProductList([]);
      }
    } else {
      if (isLab) {
        const isInitialPatientLoad =
          Boolean(location.state?.patientData?.investBillNo) &&
          !billTypeInitialized.current;
        if (!isInitialPatientLoad) {
          setProductList((prev) => {
            const hasSyringe = prev.some(
              (p) =>
                (p.itemName && p.itemName.trim().toUpperCase() === "SYRINGE") ||
                p.billTypeNo === "SYG01",
            );
            if (!hasSyringe) {
              const updated = [...prev, syringeProduct];
              setFormData((fPrev) => ({ ...fPrev, item: JSON.stringify(updated) }));
              return updated;
            }
            return prev;
          });
        }
      } else {
        // If switching from Lab to non-Lab, remove auto-included SYRINGE
        setProductList((prev) => {
          const filtered = prev.filter(
            (p) =>
              !(
                (p.itemName && p.itemName.trim().toUpperCase() === "SYRINGE") ||
                p.billTypeNo === "SYG01"
              ),
          );
          if (filtered.length !== prev.length) {
            setFormData((fPrev) => ({ ...fPrev, item: JSON.stringify(filtered) }));
          }
          return filtered;
        });
      }
    }

    const payLaterDisabled = isShBillType(billName);
    setFormData((prev) => ({
      ...prev,
      billType: billName,
      bill_type: billType,
      billTypeNo: billTypeNo,
      ...(payLaterDisabled &&
        String(prev.paymentMethod || "").trim().toLowerCase() === "credit"
        ? { paymentMethod: "", paymentStatus: "Pending" }
        : {}),
      ...(billTypeNo !== "PACK" ? { package_id: "" } : {}),
      ...(clearProducts && {
        item: JSON.stringify(isLab ? [syringeProduct] : []),
        ...(billTypeNo === "PACK" ? { total: 0 } : {}),
      }),
      ...(!allowDiscount && {
        discountPercent: "",
        discount: "",
        discountRemarks: "",
      }),
    }));
    setSelectedBillTypeNo(billTypeNo);
    setSelectedPackageNo("");

    if (billTypeNo === "PACK") {
      const result = await apiRequest(`${HMSURL}packages/`, "GET");
      if (result.success) setPackages(result.data.packages || []);
      else setPackages([]);
      setItems([]);
      setSelectedItem("");
      setSelectedPrice("");
      return;
    }

    setPackages([]);
    const result = await apiRequest(
      `${HMSURL}investigation-items/?billTypeNo=${billTypeNo}&billType=${billType}`,
      "GET",
    );
    let fetchedItems = result.success ? (result.data.items || []) : [];
    if (isLab) {
      // For lab bills, do not include tests with null, empty, or 0 price
      fetchedItems = fetchedItems.filter(
        (it) =>
          it.price !== null &&
          it.price !== undefined &&
          String(it.price).trim() !== "" &&
          !isNaN(Number(it.price)) &&
          Number(it.price) > 0,
      );
      const hasSyringeInItems = fetchedItems.some(
        (it) =>
          (it.itemName && it.itemName.trim().toUpperCase() === "SYRINGE") ||
          it.billTypeNo === "SYG01",
      );
      if (!hasSyringeInItems) {
        fetchedItems = [
          {
            item_id: 1,
            itemName: "SYRINGE",
            billTypeNo: "SYG01",
            price: 10,
          },
          ...fetchedItems,
        ];
      }
    }
    setItems(fetchedItems);
    setSelectedItem("");
    setSelectedPrice("");
  };

  const handlePackageChange = async (packageName) => {
    const selectedPackage = packages.find(
      (pkg) => pkg.packageName === packageName,
    );
    if (!selectedPackage) {
      setSelectedPackageNo("");
      setProductList([]);
      setFormData((prev) => ({
        ...prev,
        package_id: "",
        total: 0,
        item: JSON.stringify([]),
      }));
      return;
    }
    const pkgId = selectedPackage.packageNo ?? selectedPackage.package_id ?? "";
    setSelectedPackageNo(selectedPackage.packageNo);

    const result = await apiRequest(
      `${HMSURL}package-items/?packageNo=${selectedPackage.packageNo}`,
      "GET",
    );
    if (result.success) {
      const packageItems = (result.data.items || []).map((item) => {
        const { rate, nabh_rate, non_nabh_rate, no_nabh_rate, ...cleanItem } = item;
        const isSyringe = isSyringeItem(item);
        return {
          ...cleanItem,
          price: item.price || 0,
          quantity: item.quantity || 1,
          status: isSyringe ? "Printed" : "Result Pending",
          ...(pkgId ? { package_id: pkgId } : {}),
        };
      });
      const packageTotalPrice = result.data.totalPrice || "0.00";
      if (packageItems.length > 0) {
        setProductList(packageItems);
        setFormData((prev) => ({
          ...prev,
          package_id: pkgId,
          item: JSON.stringify(packageItems),
          total: parseFloat(packageTotalPrice),
        }));
      } else {
        setProductList([]);
        setFormData((prev) => ({
          ...prev,
          package_id: pkgId,
          item: JSON.stringify([]),
          total: parseFloat(packageTotalPrice),
        }));
      }
    }
  };

  const handleItemChange = (selectedItemName) => {
    setSelectedItem(selectedItemName);
    const obj = items.find((item) => item.itemName === selectedItemName);
    setSelectedPrice(obj ? obj.price : "");
  };

  // ── Product list management ─────────────────────────────────────────────────

  const addProduct = () => {
    if (!selectedItem) {
      toast.warning("Please select an item!");
      return;
    }
    if (!selectedPrice && selectedPrice !== 0) {
      toast.warning("Selected item price is missing!");
      return;
    }
    if (selectedPrice === "" || isNaN(Number(selectedPrice)) || Number(selectedPrice) < 0) {
      toast.warning("Please enter a valid price!");
      return;
    }
    const obj = items.find((item) => item.itemName === selectedItem);

    // Validate if the same item is already added to the product list
    const isDuplicate = productList.some((p) => {
      const matchName =
        p.itemName &&
        selectedItem &&
        p.itemName.trim().toLowerCase() === selectedItem.trim().toLowerCase();
      const matchTestId =
        p.test_id && obj?.test_id && String(p.test_id) === String(obj.test_id);
      const matchItemId =
        p.item_id && obj?.item_id && String(p.item_id) === String(obj.item_id);
      return matchName || matchTestId || matchItemId;
    });

    if (isDuplicate) {
      const isSyringe =
        (selectedItem && selectedItem.trim().toUpperCase() === "SYRINGE") ||
        isSyringeItem(obj);
      if (isSyringe) {
        const updatedList = productList.map((p) => {
          const matchName =
            p.itemName &&
            selectedItem &&
            p.itemName.trim().toLowerCase() === selectedItem.trim().toLowerCase();
          const matchTestId =
            p.test_id && obj?.test_id && String(p.test_id) === String(obj.test_id);
          const matchItemId =
            p.item_id && obj?.item_id && String(p.item_id) === String(obj.item_id);
          if (matchName || matchTestId || matchItemId) {
            return {
              ...p,
              quantity: quantity,
              price: selectedPrice !== "" ? selectedPrice : p.price,
            };
          }
          return p;
        });
        setProductList(updatedList);
        setFormData((prev) => ({ ...prev, item: JSON.stringify(updatedList) }));
        toast.success(`Updated "${selectedItem}" quantity to ${quantity}.`);
        setSelectedItem("");
        setSelectedPrice("");
        setQuantity(1);
        return;
      }
      toast.error(`"${selectedItem}" is already added to the list!`);
      return;
    }

    const isSyringe =
      (selectedItem && selectedItem.trim().toUpperCase() === "SYRINGE") ||
      (obj?.billTypeNo && String(obj.billTypeNo).trim().toUpperCase() === "SYG01");
    const newProduct = {
      itemName: selectedItem,
      price: selectedPrice,
      quantity: quantity,
      billTypeNo: isSyringe ? "SYG01" : formData.billTypeNo,
      nabh_code: isSyringe ? "" : (obj?.nabh_code || ""),
      status: isSyringe ? "Printed" : "Result Pending",
      ...(isSyringe
        ? { item_id: 1 }
        : {
          ...(obj?.test_id && { test_id: obj.test_id }),
          ...(obj?.item_id && { item_id: obj.item_id }),
        }),
    };
    const updatedList = [...productList, newProduct];
    setProductList(updatedList);
    setFormData((prev) => ({ ...prev, item: JSON.stringify(updatedList) }));
    toast.success(`"${selectedItem}" added to bill.`);
    setSelectedItem("");
    setSelectedPrice("");
    setQuantity(1);
  };

  const deleteProduct = (index) => {
    const itemToDelete = productList[index];
    const updatedList = productList.filter((_, i) => i !== index);
    setProductList(updatedList);
    setFormData((prev) => ({ ...prev, item: JSON.stringify(updatedList) }));
    if (itemToDelete?.itemName) {
      toast.info(`"${itemToDelete.itemName}" removed.`);
    }
  };

  // ── Patient search modal state & handlers ──────────────────────────────────
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [patientSearchMode, setPatientSearchMode] = useState("uhid");
  const [patientSearchQuery, setPatientSearchQuery] = useState("");

  const openUhidSearch = () => {
    setPatientSearchMode("uhid");
    setPatientSearchQuery(formData.uhid || "");
    setShowPatientModal(true);
  };

  const openIpSearch = () => {
    setPatientSearchMode("ip");
    setPatientSearchQuery(formData.ipNumber || "");
    setShowPatientModal(true);
  };

  // Helper to match doctor string (from UHID / IP record) to doctor employee list
  const resolveDoctorId = (docVal, doctorList = []) => {
    if (!docVal) return "";
    const clean = String(docVal).trim();
    if (!clean) return "";
    if (clean.toUpperCase() === "SELF") return "SELF";

    // 1. Direct match by employeeId
    const byId = doctorList.find(
      (d) => String(d.employeeId).trim().toLowerCase() === clean.toLowerCase()
    );
    if (byId) return byId.employeeId;

    // 2. Strip parentheses e.g. "DR.KATHIRVEL KUMARAN (SURGICAL ONCOLOGIST)"
    const cleanWithoutParen = clean.replace(/\s*\([^)]*\)/g, "").trim();

    // 3. Exact match by employeeName
    const byName = doctorList.find(
      (d) =>
        (d.employeeName || "").trim().toLowerCase() === clean.toLowerCase() ||
        (d.employeeName || "").trim().toLowerCase() === cleanWithoutParen.toLowerCase()
    );
    if (byName) return byName.employeeId;

    // 4. Normalized comparison (ignoring "Dr.", dots, special characters)
    const normalize = (s) =>
      String(s || "")
        .toLowerCase()
        .replace(/^dr\.?\s*/i, "")
        .replace(/[^a-z0-9]/g, "");

    const cleanNorm = normalize(cleanWithoutParen || clean);
    if (cleanNorm) {
      const byNorm = doctorList.find((d) => {
        const dNorm = normalize(d.employeeName || "");
        return (
          dNorm === cleanNorm ||
          (dNorm && cleanNorm.includes(dNorm)) ||
          (cleanNorm && dNorm.includes(cleanNorm))
        );
      });
      if (byNorm) return byNorm.employeeId;

      // 5. Match by word tokens
      const words = (cleanWithoutParen || clean)
        .toLowerCase()
        .replace(/^dr\.?\s*/i, "")
        .split(/[\s,.-]+/)
        .filter((w) => w.length > 2);
      if (words.length > 0) {
        const byWords = doctorList.find((d) => {
          const dLower = (d.employeeName || "").toLowerCase();
          return words.every((w) => dLower.includes(w));
        });
        if (byWords) return byWords.employeeId;
      }
    }

    // 6. Return as-is if no ID match (will display as raw doctor name)
    return clean;
  };

  const handlePatientSelect = (data) => {
    let { calculatedAge, ageType } = calculateAgeFromDOB(data.dob);
    if (!calculatedAge && (data.age || data.calculatedAge)) {
      calculatedAge = String(data.age || data.calculatedAge || "");
      ageType = data.ageType || data.age_type || "Y";
    }

    const patientUhid = data.uhid || data.UHID || "";
    const patientIp = data.ipNumber || data.ip_number || "";
    const patientSalutation = data.salutation || "";
    const patientFirstName = data.firstName || data.first_name || "";
    const patientLastName = data.lastName || data.last_name || "";
    const patientGender = normalizeGender(data.gender);
    const patientCustType = data.customer_type || data.customerType || "";
    const patientCompName = data.company_name || data.insuranceCompanyName || "";
    const patientCompCode = data.company_code || "";
    const patientRoomNo = data.roomNo || data.room_no || "";
    const patientAdmitted = resolveAdmittedFlag(data);
    const patientMember =
      data.member !== undefined ? Boolean(data.member) : undefined;

    // For IP search: prioritize admittingDoctor; for UHID: prioritize doctorName
    const rawDoctor =
      patientSearchMode === "ip"
        ? (data.admittingDoctor || data.doctorName || data.doctor || data.consultingDoctor || "")
        : (data.doctorName || data.admittingDoctor || data.doctor || data.consultingDoctor || "");

    const matchedDoctor = resolveDoctorId(rawDoctor, doctors);

    const effectiveIp = patientIp || formData.ipNumber;
    const isCreditSelected =
      String(formData.paymentMethod || "").trim().toLowerCase() === "credit";
    const creditValid =
      (Boolean(String(effectiveIp || "").trim()) && patientAdmitted) ||
      patientMember === true;

    if (isCreditSelected && !creditValid) {
      toast.error("This UHID is not a valid member!");
    }

    setFormData((prev) => ({
      ...prev,
      uhid: patientUhid || prev.uhid,
      ipNumber: patientIp || prev.ipNumber,
      doctor: matchedDoctor || prev.doctor,
      salutation: patientSalutation,
      firstName: patientFirstName,
      lastName: patientLastName,
      dob: data.dob || "",
      calculatedAge: calculatedAge || "",
      ageType: ageType || "Y",
      gender: patientGender,
      customer_type: patientCustType,
      company_name: patientCompName,
      company_code: patientCompCode,
      roomNo: patientRoomNo,
      admitted: patientAdmitted,
      member: patientMember,
      ...(isCreditSelected && !creditValid
        ? { paymentMethod: "", paymentStatus: "Pending" }
        : {}),
    }));
  };

  const fetchPatientDetails = () => {
    openUhidSearch();
  };

  const fetchIpPatient = () => {
    openIpSearch();
  };

  // ── Form actions ────────────────────────────────────────────────────────────

  const handleReset = () => {
    navigate(location.pathname, { replace: true, state: {} });
    window.location.reload();
  };

  const validateForm = () => {
    const ageVal = String(formData.calculatedAge || formData.age || "").trim();
    if (!ageVal) {
      toast.warning("Age is required!");
      return false;
    }
    const ageTypeVal = String(formData.ageType || formData.age_type || "").trim();
    if (!ageTypeVal) {
      toast.warning("Age Type is required!");
      return false;
    }
    if (!formData.doctor?.trim()) {
      toast.warning("Doctor is required!");
      return false;
    }
    if (!formData.total || parseFloat(formData.total) <= 0) {
      toast.warning("Total amount is required!");
      return false;
    }
    const finalPriceNum = parseFloat(formData.finalPrice);
    if (isNaN(finalPriceNum) || finalPriceNum < 0) {
      toast.warning("Final Price is invalid!");
      return false;
    }
    if (!formData.paymentMethod?.trim()) {
      toast.warning("Please select a Payment Method!");
      const pmSelect = document.querySelector('select[name="paymentMethod"]');
      if (pmSelect) pmSelect.focus();
      return false;
    }
    if (
      isShBillType(formData.billType) &&
      String(formData.paymentMethod || "").trim().toLowerCase() === "credit"
    ) {
      toast.warning("Pay Later is disabled for (SH) bill types. Please select Pay Now!");
      const pmSelect = document.querySelector('select[name="paymentMethod"]');
      if (pmSelect) pmSelect.focus();
      return false;
    }
    if (String(formData.paymentMethod || "").trim().toLowerCase() === "credit") {
      const hasAdmittedIp =
        Boolean(String(formData.ipNumber || "").trim()) &&
        Boolean(formData.admitted);
      const isOriginalEditCredit =
        isEditMode &&
        String(location.state?.patientData?.paymentMethod || "").trim().toLowerCase() === "credit";
      if (!hasAdmittedIp && formData.member !== true && !isOriginalEditCredit) {
        toast.error("This UHID is not a valid member!");
        const pmSelect = document.querySelector('select[name="paymentMethod"]');
        if (pmSelect) pmSelect.focus();
        return false;
      }
    }
    if (!productList?.length) {
      toast.warning("Please add at least one item!");
      return false;
    }
    const seenItems = new Set();
    for (const p of productList) {
      const key = (p.itemName || "").trim().toLowerCase();
      if (seenItems.has(key)) {
        toast.error(`Duplicate item "${p.itemName}" found in the product list. Please remove duplicates!`);
        return false;
      }
      seenItems.add(key);
    }
    const discountVal = parseFloat(formData.discount || 0);
    const discountPercentVal = parseFloat(formData.discountPercent || 0);
    if ((discountVal > 0 || discountPercentVal > 0) && !formData.discountRemarks?.trim()) {
      toast.warning("Discount Remarks is required!");
      const drInput = document.querySelector('input[name="discountRemarks"]');
      if (drInput) drInput.focus();
      return false;
    }
    if (isEditMode && !formData.editRemarks?.trim()) {
      toast.warning("Edit Remarks is required!");
      return false;
    }
    return true;
  };

  // ── Build patient-identity fields for submission ───────────────────────────
  // When the patient was fetched via UHID/IP search, the backend already has
  // salutation/firstName/lastName/gender on record (looked up via uhid /
  // ipNumber), so we omit these from the payload entirely to avoid storing
  // stale/duplicate copies. When the user typed them manually (no UHID/IP
  // match), we still send them since they're the only source of truth.
  const getPatientIdentityFields = () => {
    if (isPatientFetched) return {};
    return {
      salutation: formData.salutation || "",
      firstName: formData.firstName || "",
      lastName: formData.lastName || "",
      gender: formData.gender || "",
    };
  };

  const handleEstimate = async (e) => {
    e.preventDefault();
    if (isEstimating || isSubmitting) return;
    if (!validateForm()) return;

    setIsEstimating(true);
    try {
      const formPayload = {
        EstBillNo: formData.investBillNo,
        uhid: formData.uhid,
        ipNumber: formData.ipNumber,
        doctor: resolveDoctorId(formData.doctor, doctors) || formData.doctor,
        bill_type: formData.bill_type,
        billTypeNo: formData.billTypeNo,
        package_id:
          formData.package_id ||
          (selectedBillTypeNo === "PACK" ? selectedPackageNo : "") ||
          "",
        referredBy: formData.referredBy,
        discountPercent: formData.discountPercent
          ? parseFloat(formData.discountPercent)
          : 0,
        discount: formData.discount ? parseFloat(formData.discount) : 0,
        discountRemarks: formData.discountRemarks,
        total: formData.total,
        finalPrice: formData.finalPrice,
        paymentMethod: formData.paymentMethod,
        item: productList.map(sanitizeBillItem),
        age: formData.calculatedAge || formData.age || "",
        age_type: formData.ageType || "",
        roomNo: formData.roomNo || "",
        is_ward_request: Boolean(formData.is_ward_request),
        ward_request_type: formData.ward_request_type || "",
        ...getPatientIdentityFields(),
      };

      const result = await apiRequest(
        `${HMSURL}estimateBilling/`,
        "POST",
        formPayload,
      );
      if (result.success) {
        const estBillNo = result.data?.EstBillNo;
        if (estBillNo) {
          // ── Open print modal with an in-modal toast instead of alert(). ──
          // ── The modal stays open until the user explicitly closes it — ──
          // ── form reset/reload happens on that close, not on a timer.  ──
          setPrintJob({
            bill: {
              ...formData,
              EstBillNo: estBillNo,
              EstBillDate: formData.investBillDate,
              item: productList.map(sanitizeBillItem),
            },
            isEstimate: true,
            toastMsg: "Estimate generated successfully!",
          });
        } else {
          toast.error(
            "Estimate generated but estimate number not received from server!",
          );
        }
      } else {
        Swal.fire({
          icon: "error",
          title: "Failed to Save Estimate",
          text: result.error || "An error occurred while saving the estimate.",
        });
      }
    } catch (err) {
      console.error("Error saving estimate:", err);
      toast.error("An unexpected error occurred while saving the estimate.");
    } finally {
      setIsEstimating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const formPayload = {
        investBillNo: formData.investBillNo,
        uhid: formData.uhid,
        ipNumber: formData.ipNumber,
        doctor: resolveDoctorId(formData.doctor, doctors) || formData.doctor,
        bill_type: formData.bill_type,
        billTypeNo: formData.billTypeNo,
        package_id:
          formData.package_id ||
          (selectedBillTypeNo === "PACK" ? selectedPackageNo : "") ||
          "",
        referredBy: formData.referredBy,
        discountPercent: formData.discountPercent
          ? parseFloat(formData.discountPercent)
          : 0,
        discount: formData.discount ? parseFloat(formData.discount) : 0,
        discountRemarks: formData.discountRemarks,
        total: formData.total,
        finalPrice: formData.finalPrice,
        paymentMethod: formData.paymentMethod,
        paymentStatus: formData.paymentStatus,
        item: productList.map(sanitizeBillItem),
        is_emergency: !!formData.is_emergency,
        EstBillNo: formData.EstBillNo,
        age: formData.calculatedAge || formData.age || "",
        age_type: formData.ageType || "",
        roomNo: formData.roomNo || "",
        is_ward_request: Boolean(formData.is_ward_request),
        ward_request_type: formData.ward_request_type || "",
        ...getPatientIdentityFields(),
        ...(isEditMode && formData.editRemarks
          ? { editRemarks: formData.editRemarks }
          : {}),
      };

      const result = await apiRequest(
        `${HMSURL}investBilling/`,
        "POST",
        formPayload,
      );
      if (result.success) {
        const billNo = result.data?.investBillNo;
        if (billNo) {
          if (isEditMode) {
            toast.success("Bill updated successfully!");
            navigate("/ViewBills");
            return;
          }
          // ── Open print modal with an in-modal toast instead of alert(). ──
          // ── The modal stays open until the user explicitly closes it — ──
          // ── form reset/reload happens on that close, not on a timer.  ──
          setPrintJob({
            bill: {
              ...formData,
              investBillNo: billNo,
              investBillDate: formData.investBillDate,
              item: productList.map(sanitizeBillItem),
            },
            isEstimate: false,
            toastMsg: "Bill generated successfully!",
          });
        } else {
          toast.error("Bill generated but bill number not received from server!");
        }
      } else {
        Swal.fire({
          icon: "error",
          title: "Failed to Save Bill",
          text: result.error || "An error occurred while saving the bill.",
        });
      }
    } catch (err) {
      console.error("Error saving bill:", err);
      toast.error("An unexpected error occurred while saving the bill.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Automatic calculations ──────────────────────────────────────────────────

  useEffect(() => {
    if (selectedBillTypeNo === "PACK" || formData.package_id) return;
    const totalPrice = productList.reduce(
      (acc, item) => acc + Number(item.price) * Number(item.quantity),
      0,
    );
    setFormData((prev) => ({ ...prev, total: totalPrice }));
  }, [productList, selectedBillTypeNo, formData.package_id]);

  useEffect(() => {
    const pct = Math.min(100, Math.max(0, Number(formData.discountPercent) || 0));
    const discountAmount = (Number(formData.total) * pct) / 100;
    setFormData((prev) => ({
      ...prev,
      discount: discountAmount.toFixed(2),
      finalPrice: (Number(formData.total) - discountAmount).toFixed(2),
    }));
  }, [formData.total, formData.discountPercent]);

  const handleInputChange = async (e) => {
    const { name, value, type, checked, files } = e.target;

    if (
      name === "paymentMethod" &&
      String(value || "").trim().toLowerCase() === "credit"
    ) {
      const hasIp = Boolean(String(formData.ipNumber || "").trim());
      let hasAdmittedIp = hasIp && Boolean(formData.admitted);
      let isMember = formData.member === true;

      if (
        !hasAdmittedIp &&
        ((formData.member === undefined && formData.uhid?.trim()) ||
          (formData.admitted === undefined && hasIp))
      ) {
        try {
          const status = await fetchPatientMembershipStatus(
            HMSURL,
            formData.uhid,
            formData.ipNumber,
          );
          if (status) {
            isMember = status.member;
            hasAdmittedIp = hasIp && status.admitted;
            setFormData((prev) => ({
              ...prev,
              member: status.member,
              admitted: status.admitted,
            }));
          }
        } catch (err) {
          console.error("Failed to verify UHID member status:", err);
        }
      }

      if (!hasAdmittedIp && !isMember) {
        toast.error("This UHID is not a valid member!");
        return;
      }
    }

    setFormData((prev) => {
      const updated = {
        ...prev,
        [name]:
          type === "file" ? files[0] : type === "checkbox" ? checked : value,
      };
      if (name === "paymentMethod") updated.paymentStatus = "Pending";
      if (name === "uhid") {
        updated.member = undefined;
        updated.admitted = undefined;
        if (String(prev.paymentMethod || "").trim().toLowerCase() === "credit") {
          updated.paymentMethod = "";
          updated.paymentStatus = "Pending";
        }
      }
      if (name === "ipNumber") {
        updated.admitted = undefined;
      }
      return updated;
    });
  };

  const calculateAgeFromDOB = (dob) => {
    if (!dob) return { calculatedAge: "", ageType: "" };

    const birth = new Date(dob);
    const today = new Date();

    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    if (days < 0) {
      months -= 1;
      days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    if (years >= 1) return { calculatedAge: `${years}`, ageType: "Y" };
    if (months >= 1) return { calculatedAge: `${months}`, ageType: "M" };
    return { calculatedAge: `${days}`, ageType: "D" };
  };

  const handleFormKeyDown = (e) => {
    if (e.key === "Enter") {
      // 1. Textarea: allow Enter to create newline
      if (e.target.tagName === "TEXTAREA") {
        return;
      }
      // 2. Button: allow pressing Enter to trigger that button
      if (e.target.tagName === "BUTTON") {
        return;
      }
      // 3. Prevent default form submission
      e.preventDefault();
      moveToNextField(e.target);
    }
  };

  // ── JSX ─────────────────────────────────────────────────────────────────────

  return (
    <PageContainer>
      <PageTitle>💉 Investigation Billing</PageTitle>

      <NavigationLinks>
        <NavLink onClick={() => navigate("/ViewEstimate")}>
          📊 View Estimate
        </NavLink>
        <NavLink onClick={() => navigate("/ViewBills")}>📄 View Bills</NavLink>
      </NavigationLinks>

      {/* ── Edit mode banner showing the remarks & history ── */}
      {isEditMode && formData.editRemarks && (
        <EditRemarksBanner
          style={{
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 8,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              width: "100%",
              justifyContent: "space-between",
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span>✏️</span>
              <div>
                <strong>Edit Mode — Remarks:</strong> {formData.editRemarks}
                <span
                  style={{
                    marginLeft: 10,
                    padding: "2px 6px",
                    borderRadius: 4,
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    background:
                      String(formData.paymentMethod).toLowerCase() === "cash"
                        ? "#ecfdf5"
                        : "#eff6ff",
                    color:
                      String(formData.paymentMethod).toLowerCase() === "cash"
                        ? "#047857"
                        : "#1d4ed8",
                    border: `1px solid ${String(formData.paymentMethod).toLowerCase() === "cash"
                      ? "#a7f3d0"
                      : "#bfdbfe"
                      }`,
                  }}
                >
                  {formData.paymentMethod || "—"}
                </span>
                {String(formData.paymentMethod).toLowerCase() === "cash" && (
                  <span
                    style={{
                      marginLeft: 8,
                      fontSize: "0.75rem",
                      color: "#b45309",
                      fontWeight: 600,
                    }}
                  >
                    (Requires Dept BUD Report approval on save)
                  </span>
                )}
              </div>
            </div>
            {billHistory.length > 0 && (
              <button
                type="button"
                style={{
                  background: "#fff",
                  border: "1px solid #d97706",
                  color: "#b45309",
                  padding: "4px 10px",
                  borderRadius: 6,
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
                onClick={() => setShowHistoryAccordion((prev) => !prev)}
              >
                📜 {showHistoryAccordion ? "Hide Previous Edits" : `View Previous Edits (${billHistory.length})`}
              </button>
            )}
          </div>

          {/* Previous Edit History List */}
          {showHistoryAccordion && billHistory.length > 0 && (
            <div
              style={{
                width: "100%",
                marginTop: 6,
                background: "#fff",
                borderRadius: 6,
                padding: 10,
                border: "1px solid #fde68a",
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  fontSize: "0.8rem",
                  color: "#92400e",
                  marginBottom: 6,
                }}
              >
                Previous Edit History for this Bill:
              </div>
              {[...billHistory].reverse().map((h, hi) => (
                <div
                  key={hi}
                  style={{
                    padding: "6px 8px",
                    background: "#fefce8",
                    borderRadius: 4,
                    marginBottom: 6,
                    border: "1px solid #fef08a",
                    fontSize: "0.74rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontWeight: 600,
                      color: "#854d0e",
                      flexWrap: "wrap",
                      gap: 4,
                    }}
                  >
                    <span>
                      Edit #{billHistory.length - hi} by{" "}
                      {h.modified_by_name || h.modified_by || "—"}
                    </span>
                    <span>
                      🕒{" "}
                      {h.modified_date
                        ? new Date(
                          h.modified_date.endsWith("Z")
                            ? h.modified_date
                            : h.modified_date + "Z",
                        ).toLocaleString("en-IN")
                        : ""}
                    </span>
                  </div>
                  {h.editRemarks && (
                    <div style={{ marginTop: 2, color: "#78350f" }}>
                      Remarks: <em>{h.editRemarks}</em>
                    </div>
                  )}
                  {h.changes && Object.keys(h.changes).length > 0 && (
                    <div
                      style={{
                        marginTop: 4,
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 6,
                      }}
                    >
                      {Object.entries(h.changes).map(([k, val]) => (
                        <span
                          key={k}
                          style={{
                            background: "#fff",
                            border: "1px solid #cbd5e1",
                            borderRadius: 3,
                            padding: "1px 5px",
                            fontSize: "0.7rem",
                          }}
                        >
                          <strong>{k}:</strong>{" "}
                          {typeof val === "object" && val !== null
                            ? `${JSON.stringify(val.old ?? val)} ➔ ${JSON.stringify(val.new ?? "")}`
                            : String(val)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </EditRemarksBanner>
      )}

      <ContentCard>
        <form onSubmit={handleSubmit} onKeyDown={handleFormKeyDown}>
          {/* ── Patient Information ── */}
          <SectionHeader>
            <SectionLabel>👤 Patient Information</SectionLabel>
          </SectionHeader>

          <FormRow>
            <InputWrapper>
              <Label>UHID</Label>
              <Input
                type="text"
                name="uhid"
                placeholder="UHID (e.g. 022 or 22)"
                value={formData.uhid}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (!isPatientFetched && formData.uhid && formData.uhid.trim()) {
                      openUhidSearch();
                    } else {
                      moveToNextField(e.target);
                    }
                  }
                }}
              />
              <InlineSearchBtn type="button" data-skip-enter="true" onClick={fetchPatientDetails}>
                🔍 Search
              </InlineSearchBtn>
            </InputWrapper>

            <InputWrapper>
              <Label>IP Number</Label>
              <Input
                type="text"
                name="ipNumber"
                placeholder="IP No (e.g. 022 or 22)"
                value={formData.ipNumber}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (!isPatientFetched && formData.ipNumber && formData.ipNumber.trim()) {
                      openIpSearch();
                    } else {
                      moveToNextField(e.target);
                    }
                  }
                }}
              />
              <InlineSearchBtn type="button" data-skip-enter="true" onClick={fetchIpPatient}>
                🔍 Search
              </InlineSearchBtn>
            </InputWrapper>

            <InputWrapper>
              <Label>Salutation</Label>
              <Input
                type="text"
                name="salutation"
                value={formData.salutation}
                onChange={handleInputChange}
                readOnly={isPatientFetched}
              />
            </InputWrapper>

            <InputWrapper>
              <Label>First Name</Label>
              <Input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                readOnly={isPatientFetched}
              />
            </InputWrapper>

            <InputWrapper>
              <Label>Last Name</Label>
              <Input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                readOnly={isPatientFetched}
              />
            </InputWrapper>

            <InputWrapper>
              <Label>DOB</Label>
              <Input
                type="date"
                name="dob"
                value={formData.dob || ""}
                onChange={(e) => {
                  handleInputChange(e);
                  if (e.target.value) {
                    const { calculatedAge, ageType } = calculateAgeFromDOB(
                      e.target.value,
                    );
                    setFormData((prev) => ({
                      ...prev,
                      calculatedAge,
                      ageType,
                    }));
                  }
                }}
                readOnly={isPatientFetched}
                disabled={!formData.uhid && !formData.ipNumber}
              />
            </InputWrapper>

            <InputWrapper>
              <Label required>Age</Label>
              <Input
                type="text"
                name="calculatedAge"
                value={formData.calculatedAge || formData.age || ""}
                onChange={handleInputChange}
                readOnly={isPatientFetched}
              />
            </InputWrapper>

            <InputWrapper>
              <Label required>Age Type</Label>
              <Select
                name="ageType"
                value={formData.ageType || ""}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    moveToNextField(e.target);
                  }
                }}
                disabled={isPatientFetched}
              >
                <option value="">Select</option>
                <option value="Y">Years</option>
                <option value="M">Months</option>
                <option value="D">Days</option>
              </Select>
            </InputWrapper>

            <InputWrapper>
              <Label>Gender</Label>
              <Select
                name="gender"
                value={normalizeGender(formData.gender)}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    moveToNextField(e.target);
                  }
                }}
                disabled={isPatientFetched}
              >
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </Select>
            </InputWrapper>

            {formData.ipNumber && formData.roomNo && (
              <InputWrapper>
                <Label>Room No</Label>
                <Input
                  type="text"
                  name="roomNo"
                  value={formData.roomNo}
                  readOnly
                />
              </InputWrapper>
            )}
          </FormRow>

          {/* ── Billing Details ── */}
          <SectionHeader>
            <SectionLabel>📋 Billing Details</SectionLabel>
          </SectionHeader>

          <BillingDetailsGrid>
            <InputWrapper>
              <Label>Bill Date</Label>
              <Input
                type="date"
                name="investBillDate"
                value={formData.investBillDate}
                onChange={handleInputChange}
              />
            </InputWrapper>

            <InputWrapper>
              <Label>Bill Time</Label>
              <Input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleInputChange}
              />
            </InputWrapper>

            <InputWrapper>
              <Label required>Bill Type</Label>
              <SearchableDropdown
                value={formData.billType}
                lockWhenSelected
                sortAlphabetically
                onChange={(billName) => {
                  if (!billName) {
                    // Cleared via × → reset all bill type state.
                    setFormData((prev) => ({
                      ...prev,
                      billType: "",
                      bill_type: "",
                      billTypeNo: "",
                      package_id: "",
                      discountPercent: "",
                      discount: "",
                      discountRemarks: "",
                      item: JSON.stringify([]),
                    }));
                    setProductList([]);
                    setSelectedBillTypeNo("");
                    setSelectedPackageNo("");
                    setItems([]);
                    setPackages([]);
                    setSelectedItem("");
                    setSelectedPrice("");
                    setIsDiscountAllowed(true);
                    return;
                  }
                  const bt = billTypes.find((b) => b.bill_name === billName);
                  if (bt) {
                    const billTypeNo = bt.billTypeNo ?? bt.BillTypeNo ?? 0;
                    handleBillTypeChange(bt.bill_name, bt.bill_type, billTypeNo,
                      bt.is_allowDiscount ?? true, false, bt.is_edit ?? false);
                  }
                }}
                options={billTypes.map((bt) => bt.bill_name)}
                placeholder="Select bill type..."
              />
            </InputWrapper>

            {selectedBillTypeNo === "PACK" && (
              <InputWrapper>
                <Label required>Package</Label>
                <SearchableDropdown
                  value={
                    packages.find((pkg) => pkg.packageNo === selectedPackageNo)
                      ?.packageName || ""
                  }
                  sortAlphabetically
                  onChange={handlePackageChange}
                  options={packages.map((pkg) => pkg.packageName)}
                  placeholder="Select package..."
                />
              </InputWrapper>
            )}

            <InputWrapper>
              <Label required>Doctor</Label>
              <SearchableDropdown
                value={formData.doctor}
                sortAlphabetically
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, doctor: value }))
                }
                options={(() => {
                  const opts = [
                    { id: "SELF", name: "SELF" },
                    ...doctors.map((d) => ({
                      id: d.employeeId,
                      name: d.employeeName.trim(),
                    })),
                  ];
                  if (
                    formData.doctor &&
                    formData.doctor !== "SELF" &&
                    !opts.some(
                      (o) =>
                        o.id === formData.doctor ||
                        o.name?.toLowerCase() === formData.doctor?.toLowerCase()
                    )
                  ) {
                    opts.push({ id: formData.doctor, name: formData.doctor });
                  }
                  return opts;
                })()}
                displayKey="name"
                valueKey="id"
                placeholder="Select doctor..."
              />
            </InputWrapper>

            <InputWrapper>
              <Label>Referred By</Label>
              <SearchableDropdown
                value={formData.referredBy}
                sortAlphabetically
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, referredBy: value }))
                }
                options={[
                  { id: "SELF", name: "SELF" },
                  ...doctors.map((d) => ({
                    id: d.employeeId,
                    name: d.employeeName.trim(),
                  })),
                ]}
                displayKey="name"
                valueKey="id"
                placeholder="Select doctor..."
              />
            </InputWrapper>
          </BillingDetailsGrid>

          {/* ── Investigation Items ── */}
          <ProductSection>
            <SectionHeader>
              <SectionLabel>
                🔬{" "}
                {selectedBillTypeNo === "PACK"
                  ? "Package Items"
                  : "Investigation Items"}
              </SectionLabel>
            </SectionHeader>

            {selectedBillTypeNo !== "PACK" && (
              <ItemSelectionGrid>
                <InputWrapper>
                  <Label required>Item</Label>
                  <SearchableDropdown
                    value={selectedItem}
                    onChange={handleItemChange}
                    options={items.map((item) => ({
                      id: item.itemName,
                      name: item.itemName,
                      shortcut: item.shortcut || "",
                      price: item.price,
                    }))}
                    displayKey="name"
                    valueKey="id"
                    placeholder="Select item..."
                    disabled={!selectedBillTypeNo}
                  />
                </InputWrapper>

                <InputWrapper>
                  <Label required>Quantity</Label>
                  <QuantityControl>
                    <input
                      type="number"
                      value={quantity}
                      min="1"
                      onChange={(e) =>
                        setQuantity(Math.max(1, Number(e.target.value)))
                      }
                      onWheel={(e) => {
                        e.preventDefault();
                        setQuantity((prev) =>
                          Math.max(1, prev + (e.deltaY > 0 ? -1 : 1)),
                        );
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          e.stopPropagation();
                          if (selectedItem && !isPriceEditable) {
                            addProduct();
                            setTimeout(() => document.querySelector('input[placeholder="Select item..."]')?.focus(), 50);
                          } else {
                            moveToNextField(e.target);
                          }
                        }
                      }}
                    />
                  </QuantityControl>
                </InputWrapper>

                <InputWrapper>
                  <Label required>Price</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={selectedPrice}
                    readOnly={!isPriceEditable}
                    onChange={(e) => setSelectedPrice(e.target.value)}
                    placeholder={isPriceEditable ? "Enter price" : ""}
                  />
                </InputWrapper>

                <AddBtn type="button" data-skip-enter="true" onClick={addProduct}>
                  + Add Item
                </AddBtn>
              </ItemSelectionGrid>
            )}

            {productList.length > 0 ? (
              <TableWrapper>
                <Table>
                  <thead>
                    <tr>
                      <Th>Product</Th>
                      <Th>Quantity</Th>
                      {selectedBillTypeNo !== "PACK" && <Th>Price</Th>}
                      <Th>Action</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {productList.map((product, index) => (
                      <Tr key={index}>
                        <Td>{product.itemName}</Td>
                        <Td>
                          {selectedBillTypeNo === "PACK" ? (
                            product.quantity
                          ) : (
                            <input
                              type="number"
                              min="1"
                              value={product.quantity}
                              onChange={(e) => {
                                const val = Math.max(1, parseInt(e.target.value, 10) || 1);
                                const updatedList = productList.map((p, i) =>
                                  i === index ? { ...p, quantity: val } : p
                                );
                                setProductList(updatedList);
                                setFormData((prev) => ({
                                  ...prev,
                                  item: JSON.stringify(updatedList),
                                }));
                              }}
                              style={{
                                width: "60px",
                                padding: "3px 6px",
                                border: "1px solid #cbd5e1",
                                borderRadius: "4px",
                                textAlign: "center",
                                fontSize: "13px",
                              }}
                            />
                          )}
                        </Td>
                        {selectedBillTypeNo !== "PACK" && (
                          <Td>
                            ₹ {(product.price * product.quantity).toFixed(2)}
                          </Td>
                        )}
                        <Td>
                          <DelBtn
                            type="button"
                            data-skip-enter="true"
                            tabIndex={-1}
                            onClick={() => deleteProduct(index)}
                            disabled={selectedBillTypeNo === "PACK"}
                          >
                            🗑 Delete
                          </DelBtn>
                        </Td>
                      </Tr>
                    ))}
                  </tbody>
                </Table>
              </TableWrapper>
            ) : (
              <EmptyState>📋 No items added yet</EmptyState>
            )}

            {/* ── Summary & Payment ── */}
            <SummaryGrid>
              <InputWrapper>
                <Label>Total</Label>
                <Input
                  type="text"
                  name="total"
                  value={formData.total}
                  readOnly
                />
              </InputWrapper>

              <InputWrapper>
                <Label>Discount (%)</Label>
                <Input
                  type="text"
                  name="discountPercent"
                  value={formData.discountPercent}
                  onChange={handleInputChange}
                  disabled={!isDiscountAllowed}
                  placeholder={!isDiscountAllowed ? "Not allowed" : ""}
                />
              </InputWrapper>

              <InputWrapper>
                <Label>Discount Amount</Label>
                <Input
                  type="text"
                  name="discount"
                  value={formData.discount}
                  readOnly
                  disabled={!isDiscountAllowed}
                />
              </InputWrapper>

              <InputWrapper>
                <Label>
                  Discount Remarks
                  {(parseFloat(formData.discount || 0) > 0 ||
                    parseFloat(formData.discountPercent || 0) > 0) && (
                      <span style={{ color: "#ef4444", marginLeft: 4 }}>*</span>
                    )}
                </Label>
                <Input
                  type="text"
                  name="discountRemarks"
                  value={formData.discountRemarks}
                  onChange={handleInputChange}
                  disabled={!isDiscountAllowed}
                  placeholder={
                    !isDiscountAllowed
                      ? "Not allowed"
                      : (parseFloat(formData.discount || 0) > 0 ||
                        parseFloat(formData.discountPercent || 0) > 0)
                        ? "Remarks required"
                        : ""
                  }
                />
              </InputWrapper>

              <InputWrapper>
                <Label>Final Price</Label>
                <Input
                  type="text"
                  name="finalPrice"
                  value={formData.finalPrice}
                  readOnly
                />
              </InputWrapper>

              {(formData.customer_type || formData.company_name) && (
                <InputWrapper>
                  <Label>Patient Type</Label>
                  <CompanyInfoText>
                    {formData.customer_type && (
                      <span>🏷 {formData.customer_type}</span>
                    )}
                    {formData.company_name && (
                      <small>🏢 {formData.company_name}</small>
                    )}
                  </CompanyInfoText>
                </InputWrapper>
              )}

              <InputWrapper>
                <Label required>Payment Method</Label>
                <Select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleInputChange}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      moveToNextField(e.target);
                    }
                  }}
                >
                  <option value="">Select Payment Method</option>
                  <option value="Cash">Pay Now</option>
                  <option value="Credit" disabled={isShBillType(formData.billType)}>
                    Pay Later
                  </option>
                </Select>
              </InputWrapper>
            </SummaryGrid>

            <ActionRow>
              <ResetBtn type="button" data-skip-enter="true" onClick={handleReset}>
                🔄 Reset
              </ResetBtn>
              <EstimateBtn
                type="button"
                data-skip-enter="true"
                onClick={handleEstimate}
                disabled={isEstimating || isSubmitting}
              >
                {isEstimating ? "⏳ Estimating..." : "📊 Make Estimate"}
              </EstimateBtn>
              <SubmitBtn type="submit" disabled={isSubmitting || isEstimating}>
                {isSubmitting
                  ? "⏳ Saving..."
                  : isEditMode
                    ? "💾 Update Bill"
                    : "💾 Save Bill"}
              </SubmitBtn>
            </ActionRow>
          </ProductSection>
        </form>
      </ContentCard>

      {/* ── Patient Search Suggestions Modal ── */}
      <PatientSearchModal
        isOpen={showPatientModal}
        onClose={() => setShowPatientModal(false)}
        onSelect={(patientData) => {
          handlePatientSelect(patientData);
          setTimeout(() => {
            const startEl =
              patientSearchMode === "ip"
                ? document.querySelector('input[name="ipNumber"]')
                : document.querySelector('input[name="uhid"]');
            if (startEl) {
              moveToNextField(startEl);
            }
          }, 80);
        }}
        initialQuery={patientSearchQuery}
        mode={patientSearchMode}
      />

      {/* ── Fast in-page print modal (replaces window.open) ── */}
      {/* Reset/reload only happens when the user explicitly closes the  */}
      {/* modal (× or "Close & Reset") — never on an automatic timer, so */}
      {/* the modal can't disappear out from under the user.            */}
      {printJob && (
        <PrintModal
          bill={printJob.bill}
          doctors={doctors}
          isEstimate={printJob.isEstimate}
          isDuplicate={printJob.isDuplicate ?? false}
          toastMsg={printJob.toastMsg}
          onClose={() => {
            setPrintJob(null);
            if (!printJob.isEstimate) {
              navigate(location.pathname, { replace: true, state: {} });
            }
            window.location.reload();
          }}
        />
      )}
    </PageContainer>
  );
};

export default InvestigationBilling;