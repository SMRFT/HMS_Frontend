import React, { useState, useEffect, useRef, useCallback } from "react";
import styled, { keyframes } from "styled-components";
import apiRequest from "../../Auth/apiRequest";
import { createClientRequestId } from "./wardRequestSubmitHelper";
import { Search, Plus, X, ChevronDown, Loader2 } from "lucide-react";

const spinAnimation = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const SpinningLoader = styled(Loader2)`
  animation: ${spinAnimation} 1s linear infinite;
`;

// --- Color Palette matching the screenshot ---
// ─── Color palette (mirrors Radiology/Lab pattern) ──────────────────────
const colors = {
  primary: "#0d9488", // IPEMR Teal
  primaryDark: "#0f766e",
  orange: "#F88C22",
  orangeHover: "#E67D1E",
  yellow: "#FFA000",
  dark: "#37474F",
  border: "#CFD8DC",
  background: "#F5F7F8",
  textMain: "#263238",
  textMuted: "#78909C",
  white: "#FFFFFF",
  rowHighlight: "#E0F2F1",
  headerBg: "#546E7A",
  // Legend Colors (Refined for better UI)
  legPending: "#F59E0B",     // Rich amber
  legSubstituted: "#8B5CF6", // Vibrant purple
  legBilled: "#10B981",      // Emerald green
  legCancelled: "#6B7280",   // Cool gray
  legStopped: "#EF4444",     // Red
  legEmergency: "#DC2626",   // Deeper Red
  legInsurance: "#3B82F6",   // Blue
  legDischarge: "#06B6D4",   // Cyan
  legRegular: "#0D9488",     // Teal
};

// ─── Styled Components ────────────────────────────────────────────────────────

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(2px);
`;

const ModalContainer = styled.div`
  background: ${colors.background};
  width: 96%;
  max-width: 1500px;
  height: 94vh;
  display: flex;
  flex-direction: column;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.25);
  font-family:
    "Inter",
    -apple-system,
    sans-serif;
  @media (max-width: 768px) {
    width: 100% !important;
    max-width: 100vw !important;
    height: 100vh !important;
    max-height: 100vh !important;
    border-radius: 0 !important;
    margin: 0 !important;
  }
`;


const ModalHeader = styled.div`
  padding: 14px 18px;
  border-bottom: 2px solid ${colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: ${(props) => props.$bg || "#546E7A"};
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.3rem;
  color: ${colors.textMuted};
  cursor: pointer;
  padding: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;

  &:hover {
    background: ${colors.border};
    color: ${colors.textMain};
  }
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 28px;
  background: linear-gradient(135deg, ${colors.primary}, ${colors.primaryDark});
  color: white;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  button {
    background: rgba(255, 255, 255, 0.15);
    border: none;
    color: white;
    font-size: 1.5rem;
    cursor: pointer;
    line-height: 1;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
    &:hover {
      background: rgba(255, 255, 255, 0.25);
      transform: scale(1.05);
    }
  }
`;

const Title = styled.h2`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
`;

const ContentBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 10px 16px;
`;

const PatientPanel = styled.div`
  background: white;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 8px 16px;
  margin-bottom: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
  display: flex;
  align-items: center;
  gap: 16px;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    width: 4px;
    background: #0d8a7a;
  }

  .patient-left {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .patient-divider {
    width: 1px;
    height: 30px;
    background: #e2e8f0;
    flex-shrink: 0;
  }

  @media (max-width: 900px) {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    padding: 8px 12px;

    .patient-divider {
      display: none;
    }
  }
`;

const PatientAvatar = styled.div`
  width: 34px;
  height: 34px;
  background: #e6f9f3;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0d8a7a;
  font-size: 0.9rem;
  font-weight: 800;
  flex-shrink: 0;
`;

const PatientIdentity = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;

  h3 {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 800;
    color: #0f172a;
    letter-spacing: -0.2px;
    line-height: 1.2;
    white-space: nowrap;
  }

  .sub-text {
    font-size: 0.72rem;
    color: #0d8a7a;
    font-weight: 600;
    white-space: nowrap;
  }
`;

const PatientGrid = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  @media (max-width: 900px) {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px 10px;
  }
`;

const FieldBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
`;

const FieldLabel = styled.span`
  font-size: 0.62rem;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.4px;
`;

const FieldValue = styled.div`
  font-size: 0.8rem;
  font-weight: 700;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 140px;
`;

const TopActionBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;

const RequestBtn = styled.button`
  background: linear-gradient(135deg, ${colors.orange}, ${colors.orangeHover});
  color: white;
  border: none;
  border-radius: 8px;
  padding: 6px 16px;
  font-weight: 700;
  font-size: 0.82rem;
  height: 32px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(248, 140, 34, 0.25);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(248, 140, 34, 0.35);
  }
  &:active {
    transform: translateY(0);
  }
`;

const RequestFormWrapper = styled.div`
  display: flex;
  flex-direction: row;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 12px;
  background: ${colors.white};
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.03);
  @media (max-width: 1024px) {
    flex-direction: column;
  }
`;

const FormPanel = styled.div`
  flex: 1;
  padding: 12px 16px;
  border-right: 1px solid #e2e8f0;
  @media (max-width: 1024px) {
    border-right: none;
    border-bottom: 1px solid #e2e8f0;
  }
`;

const SidePanel = styled.div`
  width: 290px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  @media (max-width: 1024px) {
    width: 100%;
  }
`;

const SidePanelHeader = styled.div`
  background: #f1f5f9;
  padding: 8px 14px;
  font-size: 0.82rem;
  font-weight: 700;
  color: #1e293b;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
`;

const SidePanelContent = styled.div`
  flex: 1;
  padding: 8px 10px;
  max-height: 190px;
  overflow-y: auto;
`;

const SidePanelFooter = styled.div`
  padding: 8px 12px;
  border-top: 1px solid #e2e8f0;
  background: white;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px 20px;
  margin-bottom: 20px;
`;

const FormItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  position: relative;
`;

const FormLabel = styled.label`
  font-size: 0.68rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.3px;
`;

const StyledInput = styled.input`
  border: 1px solid #cbd5e1;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 0.84rem;
  width: 100%;
  height: 34px;
  box-sizing: border-box;
  transition: all 0.2s ease;
  background: #fff;
  &:focus {
    outline: none;
    border-color: ${colors.primary};
    box-shadow: 0 0 0 2px rgba(19, 106, 99, 0.15);
  }
`;

const StyledSelect = styled.select`
  border: 1px solid #cbd5e1;
  padding: 5px 10px;
  border-radius: 6px;
  font-size: 0.84rem;
  width: 100%;
  height: 34px;
  background-color: white;
  transition: all 0.2s ease;
  &:focus {
    outline: none;
    border-color: ${colors.primary};
    box-shadow: 0 0 0 2px rgba(19, 106, 99, 0.15);
  }
`;

const RadioGroup = styled.div`
  display: flex;
  gap: 15px;
  align-items: center;
  font-size: 0.85rem;
  color: ${colors.textMain};
  margin-bottom: 5px;
`;

const CheckboxGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  font-weight: 700;
  color: #334155;
  cursor: pointer;
  user-select: none;
`;

const ActionButtons = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
`;

const AddBtn = styled.button`
  background: linear-gradient(135deg, ${colors.primary}, ${colors.primaryDark});
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 18px;
  font-weight: 700;
  font-size: 0.82rem;
  height: 34px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 6px rgba(19, 106, 99, 0.2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 10px rgba(19, 106, 99, 0.25);
  }
`;

const CancelBtn = styled.button`
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 8px 14px;
  font-weight: 700;
  font-size: 0.82rem;
  height: 34px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
  &:hover {
    background: #e2e8f0;
    color: ${colors.dark};
  }
`;

const TabsBar = styled.div`
  display: flex;
  gap: 8px;
  margin: 30px 0 20px 0;
  padding: 6px;
  background: ${colors.border}30;
  border-radius: 12px;
  width: fit-content;
`;

const Tab = styled.div`
  padding: 10px 24px;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  color: ${(props) => (props.active ? colors.primary : colors.textMuted)};
  background: ${(props) => (props.active ? "white" : "transparent")};
  border-radius: 8px;
  box-shadow: ${(props) => (props.active ? "0 4px 12px rgba(0,0,0,0.05)" : "none")};
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  &:hover {
    color: ${colors.primary};
    background: ${(props) => (props.active ? "white" : "white")};
  }
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  th {
    background: ${colors.headerBg};
    color: white;
    padding: 12px 15px;
    text-align: left;
    font-size: 0.8rem;
    font-weight: 600;
  }
  td {
    padding: 12px 15px;
    font-size: 0.88rem;
    border-bottom: 1px solid #edf2f4;
    color: ${colors.textMain};
  }
  tbody tr:last-child td {
    border-bottom: none;
  }
  tbody tr:hover {
    background: #f8fafb;
  }
`;

const SubTableWrapper = styled.div`
  padding: 12px 18px 16px 18px;
  background: #f8fafc;
`;

const SubTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

  th {
    background: #f1f5f9;
    color: #475569;
    padding: 8px 12px;
    text-align: left;
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    border-bottom: 1px solid #cbd5e1;
  }

  td {
    padding: 8px 12px;
    font-size: 0.82rem;
    border-bottom: 1px solid #f1f5f9;
    color: #334155;
  }

  tbody tr:last-child td {
    border-bottom: none;
  }

  tbody tr:hover {
    background: #f8fafc;
  }
`;

const LegendContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
  padding: 12px 16px;
  background: white;
  border-radius: 8px;
  border: 1px solid ${colors.border};
  box-shadow: 0 2px 6px rgba(0,0,0,0.02);
`;

const LegendItem = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: 20px;
  background: ${(props) => props.color};
  color: white;
  width: fit-content;
  box-shadow: 0 2px 4px ${(props) => props.color}35;
`;

// ─── Searchable Dropdown Helper ───────────────────────────────────────────────

const SearchWrapper = styled.div`
  position: relative;
  width: 100%;
`;

const DropdownList = styled.ul`
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: white;
  border: 1.5px solid #0d8a7a;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  max-height: 280px;
  overflow-y: auto;
  z-index: 9999;
  margin: 0;
  padding: 4px 0;
  list-style: none;
  border-radius: 8px;

  /* Custom scrollbar */
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
`;

const DropdownItem = styled.li`
  padding: 8px 12px;
  font-size: 0.84rem;
  cursor: pointer;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  transition: all 0.15s ease;
  &:last-child {
    border-bottom: none;
  }
  &:hover {
    background: #f0fdfa;
    color: #0d8a7a;
  }
`;

const SearchableDropdown = ({
  value,
  onChange,
  options,
  placeholder = "Select...",
  displayKey = "name",
  valueKey = "id",
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapperRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
        setIsTyping(false);
        setHighlightedIndex(-1);
        if (value) {
          const selected = options.find((opt) =>
            typeof opt === "string" ? opt === value : String(opt[valueKey]) === String(value)
          );
          if (selected) {
            setSearchTerm(typeof selected === "string" ? selected : selected[displayKey]);
          }
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [value, options, displayKey, valueKey]);

  useEffect(() => {
    if (value) {
      const selected = options.find((opt) =>
        typeof opt === "string" ? opt === value : String(opt[valueKey]) === String(value)
      );
      if (selected) {
        setSearchTerm(
          typeof selected === "string" ? selected : selected[displayKey]
        );
      }
    } else {
      setSearchTerm("");
    }
  }, [value, options, displayKey, valueKey]);

  // When user is typing, search across displayKey and badge (if present)
  const filtered = isTyping && searchTerm.trim() !== ""
    ? options.filter((opt) => {
        const q = searchTerm.toLowerCase();
        if (typeof opt === "string") return opt.toLowerCase().includes(q);
        const name = (opt[displayKey] || "").toLowerCase();
        const badge = (opt.badge || "").toLowerCase();
        return name.includes(q) || badge.includes(q);
      })
    : options;

  // Auto-scroll highlighted item into view
  useEffect(() => {
    if (isOpen && listRef.current && highlightedIndex >= 0) {
      const itemEl = listRef.current.children[highlightedIndex];
      if (itemEl && typeof itemEl.scrollIntoView === "function") {
        itemEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [highlightedIndex, isOpen]);

  return (
    <SearchWrapper ref={wrapperRef}>
      <div style={{ position: "relative", width: "100%" }}>
        <StyledInput
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsTyping(true);
            setIsOpen(true);
            setHighlightedIndex(0);
          }}
          onClick={() => {
            setIsOpen((prev) => !prev);
            setIsTyping(false);
            setHighlightedIndex(-1);
          }}
          onBlur={(e) => {
            if (!wrapperRef.current || !wrapperRef.current.contains(e.relatedTarget)) {
              setIsOpen(false);
              setIsTyping(false);
              setHighlightedIndex(-1);
              if (value) {
                const selected = options.find((opt) =>
                  typeof opt === "string" ? opt === value : String(opt[valueKey]) === String(value)
                );
                if (selected) {
                  setSearchTerm(typeof selected === "string" ? selected : selected[displayKey]);
                }
              }
            }
          }}
          onKeyDown={(e) => {
            if (!isOpen) {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setIsOpen(true);
                setIsTyping(false);
                setHighlightedIndex(0);
                return;
              }
            }

            if (e.key === "ArrowDown") {
              e.preventDefault();
              if (filtered.length === 0) return;
              setHighlightedIndex((prev) => (prev < filtered.length - 1 ? prev + 1 : 0));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              if (filtered.length === 0) return;
              setHighlightedIndex((prev) => (prev <= 0 ? filtered.length - 1 : prev - 1));
            } else if (e.key === "Enter") {
              if (isOpen && filtered.length > 0) {
                e.preventDefault();
                const opt = (highlightedIndex >= 0 && highlightedIndex < filtered.length)
                  ? filtered[highlightedIndex]
                  : filtered[0];
                const val = typeof opt === "string" ? opt : opt[valueKey];
                const txt = typeof opt === "string" ? opt : opt[displayKey];
                onChange(val);
                setSearchTerm(txt);
                setIsTyping(false);
                setIsOpen(false);
                setHighlightedIndex(-1);
              }
            } else if (e.key === "Escape") {
              setIsOpen(false);
              setIsTyping(false);
              setHighlightedIndex(-1);
            }
          }}
          placeholder={placeholder}
          style={{ paddingRight: "30px", cursor: "pointer" }}
        />
        <div
          onClick={() => {
            setIsOpen((prev) => !prev);
            setIsTyping(false);
            setHighlightedIndex(-1);
          }}
          style={{
            position: "absolute",
            right: "10px",
            top: "50%",
            transform: "translateY(-50%)",
            cursor: "pointer",
            color: "#6b7280",
            display: "flex",
            alignItems: "center"
          }}
        >
          <ChevronDown size={16} />
        </div>
      </div>
      {isOpen && (
        <DropdownList ref={listRef}>
          {filtered.length > 0 ? (
            filtered.map((opt, idx) => {
              const isSelected = typeof opt === "string" ? opt === value : String(opt[valueKey]) === String(value);
              const isHighlighted = idx === highlightedIndex;
              const txt = typeof opt === "string" ? opt : opt[displayKey];
              const badge = typeof opt === "object" ? opt.badge : null;
              return (
                <DropdownItem
                  key={idx}
                  onMouseDown={(e) => {
                    e.preventDefault(); // Prevent blur before select
                    const val = typeof opt === "string" ? opt : opt[valueKey];
                    onChange(val);
                    setSearchTerm(txt);
                    setIsTyping(false);
                    setIsOpen(false);
                    setHighlightedIndex(-1);
                  }}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  style={{
                    background: isHighlighted ? "#e6f9f3" : (isSelected ? "#f0fdf4" : "transparent"),
                    color: isHighlighted || isSelected ? "#0d8a7a" : "#1e293b",
                    outline: isHighlighted ? "1px solid #0d8a7a" : "none",
                  }}
                >
                  <span style={{ fontWeight: isHighlighted || isSelected ? 700 : 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {txt}
                  </span>
                  {badge && (
                    <span
                      style={{
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        padding: "2px 7px",
                        borderRadius: "10px",
                        background: isHighlighted || isSelected ? "#dcfce7" : "#e2e8f0",
                        color: isHighlighted || isSelected ? "#15803d" : "#475569",
                        whiteSpace: "nowrap",
                        flexShrink: 0
                      }}
                    >
                      {badge}
                    </span>
                  )}
                </DropdownItem>
              );
            })
          ) : (
            <DropdownItem style={{ color: "#9ca3af", cursor: "default", justifyContent: "center" }}>
              No options found
            </DropdownItem>
          )}
        </DropdownList>
      )}
    </SearchWrapper>
  );
};

const MedicineWardRequest = ({ patient, onClose, onBack, isNewRequestRestricted = false, restrictionMessage = "" }) => {
  const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

  // Map incoming patient prop to display fields
  const pd = patient?.patient_details || {};
  const resolvedPatient = {
    ipNo: patient?.ipNumber || patient?.ip_number || patient?.ipNo || pd.ipNumber || "-",
    ipBadge: patient?.ipserial_number || pd.ipserial_number || "",
    uhid: patient?.uhid || patient?.patient_id || pd.uhid || "-",
    name:
      patient?.patient_name ||
      patient?.patientName ||
      [
        patient?.salutation ?? pd.salutation,
        patient?.firstName ?? pd.firstName,
        patient?.middleName ?? pd.middleName,
        patient?.lastName ?? pd.lastName,
      ]
        .filter(Boolean)
        .join(" ") || "Unknown Patient",
    address: patient?.address || pd.permanent_address || "-",
    admittingDate: patient?.admissionDate || (patient?.admissionDateTime
      ? (() => {
          const s = String(patient.admissionDateTime).trim();
          const withZ = !s.endsWith("Z") && !s.includes("+") ? `${s}Z` : s;
          const d = new Date(withZ);
          return !isNaN(d.getTime())
            ? d.toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                timeZone: "Asia/Kolkata",
              })
            : "-";
        })()
      : "-"),
    admittingTime: patient?.admissionTime || (patient?.admissionDateTime
      ? (() => {
          const s = String(patient.admissionDateTime).trim();
          const withZ = !s.endsWith("Z") && !s.includes("+") ? `${s}Z` : s;
          const d = new Date(withZ);
          return !isNaN(d.getTime())
            ? d.toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
                timeZone: "Asia/Kolkata",
              })
            : "-";
        })()
      : "-"),
    admittingDr: patient?.admittingDoctor || patient?.doctor_name || patient?.doctorName || pd?.admittingDoctor || "-",
    roomBed: `${patient?.roomNo || patient?.room_no || "-"} | ${patient?.bedNo || patient?.bed_no || "-"}`,
    customerType: patient?.customerType || patient?.customer_type || pd.customer_type || "-",
    companyName:
      patient?.insurance_company ||
      patient?.insuranceCompany ||
      patient?.insurance_name ||
      patient?.insuranceName ||
      patient?.company_name ||
      patient?.companyName ||
      patient?.insurance_provider ||
      patient?.insuranceProvider ||
      pd?.insurance_company ||
      pd?.insuranceCompany ||
      pd?.insurance_name ||
      pd?.insuranceName ||
      pd?.company_name ||
      pd?.companyName ||
      pd?.company_code ||
      "-",
    isDischarged: Boolean(patient?.is_discharged || pd?.is_discharged || patient?.ward_status === "Discharged"),
    dischargeDate: patient?.dischargeDate || patient?.dischargeDateTime || pd.dischargeDate || null,
  };
  const isDischarged = resolvedPatient.isDischarged;

  // Data Arrays
  const [requests, setRequests] = useState([]);
  const [selectedMedicines, setSelectedMedicines] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [highlightedMedicineIndex, setHighlightedMedicineIndex] = useState(-1);
  const medicineTableBodyRef = useRef(null);
  const [billTypeOptions, setBillTypeOptions] = useState([]);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // UI States
  const [showForm, setShowForm] = useState(false);
  const [editingRequest, setEditingRequest] = useState(null);
  const [editSaving, setEditSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const clientRequestIdRef = useRef(createClientRequestId());
  const [expandedRow, setExpandedRow] = useState(null);
  const toggleRow = (id) => setExpandedRow((prev) => (prev === id ? null : id));

  // Form Fields
  const [pharmacyDept, setPharmacyDept] = useState("OLET001");
  const [billTypeNo, setBillTypeNo] = useState("PH01");
  const [billtype, setBilltype] = useState(18);
  const [billTypeName, setBillTypeName] = useState("PHARMACY IP BILL");
  const [drugType, setDrugType] = useState("Drug");
  const [selectedDrug, setSelectedDrug] = useState(null);
  const [doctor, setDoctor] = useState(""); // Stores employeeId
  const [doctorName, setDoctorName] = useState(""); // Stores display name
  const [dosage, setDosage] = useState("");
  const [noOfDays, setNoOfDays] = useState("");
  const [qty, setQty] = useState("");
  const [dose, setDose] = useState("");
  const [doseUnit, setDoseUnit] = useState("");
  const [route, setRoute] = useState("");
  const [remark, setRemark] = useState("");
  const [isRegular, setIsRegular] = useState(true);
  const [isDischarge, setIsDischarge] = useState(false);
  const [dosageOptions, setDosageOptions] = useState([]);
  const [showDosageModal, setShowDosageModal] = useState(false);
  const [newDosageName, setNewDosageName] = useState("");
  const [loading, setLoading] = useState(false);

  // ── Return Modal State ──────────────────────────────────────────────
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [selectedReturnReq, setSelectedReturnReq] = useState(null);
  const [returnItems, setReturnItems] = useState({});
  const [returnSaving, setReturnSaving] = useState(false);

  // ── Medicine Packages State ──────────────────────────────────────────
  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);
  const [packages, setPackages] = useState([]);
  const [packageLoading, setPackageLoading] = useState(false);
  const [packageSearch, setPackageSearch] = useState("");

  useEffect(() => {
    // Note: Patient object might have doctor name OR ID under different fields.
    // If it's the admitting doctor, it's usually an ID but maybe a name after backend formatting.
    if (patient?.admittingDoctor) {
      const docObj = doctors.find(
        (d) =>
          d.employeeId === patient.admittingDoctor ||
          d.employeeName === patient.admittingDoctor,
      );
      if (docObj) {
        setDoctor(docObj.employeeId);
        setDoctorName(docObj.employeeName);
      } else {
        setDoctor(patient.admittingDoctor);
      }
    } else if (patient?.doctor_name) {
      setDoctor(patient.doctor_name);
    } else if (pd.doctorName) {
      setDoctor(pd.doctorName);
    }
  }, [patient, pd, doctors]);

  const fetchRequests = useCallback(async () => {
    const safeIp = resolvedPatient.ipNo && resolvedPatient.ipNo !== "-" ? resolvedPatient.ipNo : "";
    const safeUhid = resolvedPatient.uhid && resolvedPatient.uhid !== "-" ? resolvedPatient.uhid : "";
    if (!safeUhid) return;
    try {
      setLoading(true);
      const url = `${HmsBaseUrl}get_medicine_ward_requests/?uhid=${encodeURIComponent(safeUhid)}${safeIp ? `&ipNumber=${encodeURIComponent(safeIp)}` : ""}`;
      const res = await apiRequest(url, "GET");
      if (res.success) {
        const list = Array.isArray(res.data) ? res.data : (res.data.data || []);
        setRequests(list);
      }
    } catch (e) {
      console.error("Error fetching requests:", e);
    } finally {
      setLoading(false);
    }
  }, [HmsBaseUrl, resolvedPatient.uhid, resolvedPatient.ipNo]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests, pharmacyDept]);

  // ── Auto-Refresh & Real-time BroadcastChannel sync ─────────────────
  useEffect(() => {
    let bc;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        bc = new BroadcastChannel("hms_billing_channel");
        bc.onmessage = (event) => {
          const data = event?.data;
          if (
            data?.type === "BILL_SAVED" ||
            data?.type === "BILL_PROCESSING" ||
            data?.type === "WARD_RETURN_APPROVED" ||
            data?.isWardRequest ||
            data?.billNo
          ) {
            fetchRequests();
          }
        };
      } catch (err) {
        console.warn("BroadcastChannel error:", err);
      }
    }

    const handleStorage = (e) => {
      if (
        e.key === "hms_last_billing_update" ||
        e.key === "hms_last_medichart_update" ||
        e.key === "hms_ward_request_updated"
      ) {
        fetchRequests();
      }
    };
    window.addEventListener("storage", handleStorage);

    const handleFocus = () => {
      fetchRequests();
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      if (bc) {
        try { bc.close(); } catch (e) {}
      }
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchRequests]);

  const resolvedMedCustomerType = String(
    patient?.customer_type ||
      patient?.customerType ||
      patient?.patient_details?.customer_type ||
      patient?.patient_details?.customerType ||
      (patient ? "General" : "")
  )
    .trim()
    .toUpperCase();

  useEffect(() => {
    fetchDoctors();
    fetchDosages();
  }, []);

  useEffect(() => {
    fetchBillTypes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedMedCustomerType, patient?.ipNumber]);

  const fetchDosages = async () => {
    try {
      const res = await apiRequest(`${HmsBaseUrl}dosage_master/`, "GET");
      if (res.success) setDosageOptions(res.data?.data || []);
    } catch (e) {
      console.error("Error fetching dosages:", e);
    }
  };

  const handleSaveDosage = async () => {
    if (!newDosageName) return alert("Enter dosage name");
    try {
      const res = await apiRequest(`${HmsBaseUrl}dosage_master/`, "POST", {
        dosage_name: newDosageName,
      });
      if (res.success) {
        setNewDosageName("");
        setShowDosageModal(false);
        fetchDosages();
      }
    } catch (e) {
      console.error("Error saving dosage:", e);
    }
  };

  const handleBillTypeChange = (val) => {
    const opt = billTypeOptions.find(
      (o) => String(o.bill_type) === String(val),
    );
    if (opt) {
      setBillTypeNo(opt.billTypeNo);
      setBilltype(val);
      setBillTypeName(opt.bill_name);
      const newOutlet = opt.outlet_code || "OLET001";
      setPharmacyDept(newOutlet);
      setSearchResults([]);
      setSelectedDrug(null);
      setSearchQuery("");
      if (isSearchModalOpen) {
        handleMedicineSearch("", newOutlet, val);
      }
    }
  };

  const fetchBillTypes = async () => {
    try {
      let currentOutletMap = {
        OLET001: "IP PHARMACY",
        OLET002: "OP PHARMACY",
        OLET003: "MAIN BLOCK",
        OLET004: "CANCER BLOCK",
        OLET005: "VELAVAN",
      };
      try {
        const outletRes = await apiRequest(`${HmsBaseUrl}get-all-outlets/`, "GET");
        const outletList = Array.isArray(outletRes)
          ? outletRes
          : (Array.isArray(outletRes?.data) ? outletRes.data : []);
        if (outletList && outletList.length > 0) {
          const map = { ...currentOutletMap };
          outletList.forEach((o) => {
            if (o.outlet_code) {
              map[o.outlet_code] = o.outlet_name || o.outlet_code;
            }
          });
          currentOutletMap = map;
        }
      } catch (oe) {
        console.warn("Using fallback outlet map:", oe);
      }

      const cType = resolvedMedCustomerType;
      const res = await apiRequest(
        `${HmsBaseUrl}ward-bill-types/?module=medicine&customer_type=${encodeURIComponent(cType)}`,
        "GET"
      );
      if (res && res.success) {
        const list =
          res.data?.billTypes ||
          (Array.isArray(res.data) ? res.data : []);

        const enriched = list.map((b) => {
          const oc = b.outlet_code || "";
          const on = currentOutletMap[oc] || (oc ? oc : "General");
          return {
            ...b,
            outlet_name: on,
            outlet_badge: oc ? `${on} • ${oc}` : "General",
          };
        });

        const isPharmacy = (b) => {
          const name = (b.bill_name || "").toUpperCase();
          const billNo = (b.billTypeNo || "").toUpperCase();
          const outlet = (b.outlet_code || "").toUpperCase();
          return (
            billNo === "PH01" ||
            name.includes("PHARMACY") ||
            name.includes("MEDICINE") ||
            outlet === "OLET001" ||
            outlet === "OLET002"
          );
        };

        // Filter bill types configured for Medicine Ward Request (ward_medicine === true)
        const configuredMedTypes = enriched
          .filter((b) => {
            if (b.ward_medicine === true) return true;
            // Fallback if ward_medicine is not explicitly set
            return b.ward_request === true && b.outlet_code === "OLET001" && isPharmacy(b);
          })
          .sort((a, b) => {
            if (a.bill_name?.includes("IP")) return -1;
            if (b.bill_name?.includes("IP")) return 1;
            return (a.bill_name || "").localeCompare(b.bill_name || "");
          });

        let allBillTypes = configuredMedTypes.length > 0 ? configuredMedTypes : enriched.filter(isPharmacy);
        if (cType === "GENERAL") {
          allBillTypes = allBillTypes.filter(
            (b) => b.IP_billType !== true && b.IP_billType !== "true" && b.IP_billType !== 1
          );
        }
        setBillTypeOptions(allBillTypes);

        if (allBillTypes.length > 0) {
          // Auto-select bill type matching admission details
          let defaultOpt = null;
          const admBt = patient?.bill_type || patient?.billType;
          const admBtNo = (patient?.billTypeNo || patient?.bill_type_no || "").toUpperCase();
          const admOutlet = (patient?.outlet_code || "").toUpperCase();

          if (admBt) {
            defaultOpt = allBillTypes.find((b) => String(b.bill_type) === String(admBt));
          }
          if (!defaultOpt && admBtNo) {
            defaultOpt = allBillTypes.find((b) => String(b.billTypeNo).toUpperCase() === admBtNo);
          }
          if (!defaultOpt) {
            defaultOpt =
              allBillTypes.find(
                (b) =>
                  b.bill_name?.toUpperCase().includes("PHARMACY IP") ||
                  (b.outlet_code === "OLET001" && b.billTypeNo === "PH01") ||
                  (admOutlet && b.outlet_code === admOutlet)
              ) || allBillTypes[0];
          }

          if (defaultOpt) {
            setBillTypeNo(defaultOpt.billTypeNo);
            setBilltype(defaultOpt.bill_type);
            setBillTypeName(defaultOpt.bill_name);
            const outlet = defaultOpt.outlet_code || "OLET001";
            setPharmacyDept(outlet);
          }
        }
      }
    } catch (e) {
      console.error("Error fetching bill types:", e);
    }
  };



  const fetchDoctors = async () => {
    try {
      const res = await apiRequest(
        `${HmsBaseUrl}doctor_list_diagnostics/`,
        "GET",
      );
      if (res.success) {
        const list =
          res.data?.data || (Array.isArray(res.data) ? res.data : []);
        setDoctors(list);
      }
    } catch (e) {
      console.error("Error fetching doctors:", e);
    }
  };

  const handleMedicineSearch = async (val = "", outletOverride, billTypeOverride) => {
    const targetOutlet = outletOverride || pharmacyDept || "OLET001";
    const targetBillType = billTypeOverride ?? billtype;
    setSearchLoading(true);
    try {
      const queryTerm = (val || "").trim();
      const params = new URLSearchParams();
      params.set("outlet_code", targetOutlet);
      if (targetBillType !== "" && targetBillType !== null && targetBillType !== undefined) {
        params.set("bill_type", String(targetBillType));
      }
      if (queryTerm) {
        params.set("search", queryTerm);
      }
      const url = `${HmsBaseUrl}get_nursing_station_pharmacy_stock/?${params.toString()}`;
      const res = await apiRequest(url, "GET");
      const list = res.success
        ? Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
            ? res.data
            : []
        : [];

      // Group by item_id so all batches of a medicine are combined into a single entry with overall total stock
      const itemMap = new Map();
      list.forEach((item) => {
        const iid = String(item.item_id);
        const avail = item.available_stock != null ? Number(item.available_stock) : Number(item.total_stock || 0);
        const stockQty = Math.max(0, isNaN(avail) ? 0 : avail);
        const p = Number(item.mrp || item.Selling_Price || item.price || 0);

        if (!itemMap.has(iid)) {
          itemMap.set(iid, {
            id: iid,
            item_id: item.item_id,
            batch_number: "", // Ward requests do not pre-assign batch
            name: item.item_name || item.name,
            price: p,
            total_stock: stockQty,
            category: item.category || "",
            shelf_no: item.shelf_no || "",
            rack_no: item.rack_no || "",
            batch_count: 1
          });
        } else {
          const existing = itemMap.get(iid);
          existing.total_stock += stockQty;
          existing.batch_count += 1;
          if (p > 0 && existing.price === 0) existing.price = p;
        }
      });
      const filtered = Array.from(itemMap.values());
      setSearchResults(filtered);
    } catch (e) {
      console.error("Search error", e);
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  useEffect(() => {
    if (searchResults && searchResults.length > 0) {
      setHighlightedMedicineIndex(0);
    } else {
      setHighlightedMedicineIndex(-1);
    }
  }, [searchResults]);

  useEffect(() => {
    if (isSearchModalOpen && medicineTableBodyRef.current && highlightedMedicineIndex >= 0) {
      const rowEl = medicineTableBodyRef.current.children[highlightedMedicineIndex];
      if (rowEl && typeof rowEl.scrollIntoView === "function") {
        rowEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [highlightedMedicineIndex, isSearchModalOpen]);

  // Debounced live search when typing inside the medicine search modal or changing bill type/outlet
  useEffect(() => {
    if (!isSearchModalOpen) return;
    const timer = setTimeout(() => {
      handleMedicineSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, isSearchModalOpen, pharmacyDept, billtype]);

  // Auto-calculate quantity based on dosage & days
  useEffect(() => {
    if (dosage && noOfDays) {
      let timesPerDay = 0;
      if (dosage.includes("-")) {
        const parts = dosage.split("-").map((p) => Number(p) || 0);
        timesPerDay = parts.reduce((acc, curr) => acc + curr, 0);
      } else {
        timesPerDay = Number(dosage) || 0;
      }
      const days = Number(noOfDays) || 0;
      if (timesPerDay > 0 && days > 0) {
        setQty(timesPerDay * days);
      }
    }
  }, [dosage, noOfDays]);

  const handleAddMedicine = () => {
    if (!selectedDrug) return alert("Select a drug from search.");
    if (!billtype) return alert("Select Medicine Bill Type.");
    if (!dosage) return alert("Enter Dosage.");
    if (!noOfDays) return alert("Enter No.of days.");
    if (!qty) return alert("Enter Quantity.");

    const newMed = {
      item_id: selectedDrug.item_id,
      name: selectedDrug.name || "",
      batch_number: "",
      qty: Number(qty),
      dispatched_qty: null,
      price: selectedDrug.price,
      noOfDays: noOfDays,
      dosage: dosage,
      dose: dose,
      doseunit: doseUnit,
      doseUnit: doseUnit,
      route: route,
      remark: remark,
    };

    setSelectedMedicines([...selectedMedicines, newMed]);
    resetForm();
  };

  const resetForm = () => {
    setSelectedDrug(null);
    setSearchQuery("");
    setSearchResults([]);
    setNoOfDays("");
    setQty("");
    setDosage("");
    setDose("");
    setDoseUnit("");
    setRoute("");
    setRemark("");
  };

  const handleOpenPackageList = async () => {
    setIsPackageModalOpen(true);
    setPackageSearch("");
    setPackageLoading(true);
    try {
      const res = await apiRequest(
        `${HmsBaseUrl}get_medicine_packages/?outlet_code=${pharmacyDept}`,
        "GET"
      );
      if (res.success) {
        const list = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
            ? res.data
            : [];
        setPackages(list.filter((p) => p.is_active !== false));
      }
    } catch (e) {
      console.error("Error fetching packages:", e);
    } finally {
      setPackageLoading(false);
    }
  };

  const handleSelectPackage = async (pkg) => {
    setPackageLoading(true);
    try {
      const pkgStockParams = new URLSearchParams({
        outlet_code: pharmacyDept || "OLET001",
        limit: "500",
      });
      if (billtype !== "" && billtype !== null && billtype !== undefined) {
        pkgStockParams.set("bill_type", String(billtype));
      }
      const res = await apiRequest(
        `${HmsBaseUrl}get_nursing_station_pharmacy_stock/?${pkgStockParams.toString()}`,
        "GET"
      );
      const stockList = res.success
        ? Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
            ? res.data
            : []
        : [];

      const items = pkg.items || [];
      const mapped = items.map((it) => {
        const match = stockList.find((s) => String(s.item_id) === String(it.item_id));
        return {
          item_id: it.item_id,
          name: it.item_name || `Item ${it.item_id}`,
          batch_number: match ? match.batch_number : "",
          qty: Number(it.qty || 1),
          dispatched_qty: null,
          price: match ? Number(match.mrp) || 0 : 0,
          noOfDays: "1",
          dosage: "1-0-0",
          dose: "1",
          doseunit: "Nos",
          doseUnit: "Nos",
          route: "",
          remark: "",
        };
      });

      setSelectedMedicines((prev) => [...prev, ...mapped]);
      setIsPackageModalOpen(false);
    } catch (err) {
      console.error("Error selecting package:", err);
      alert("Error loading package items.");
    } finally {
      setPackageLoading(false);
    }
  };

  // Load a selected medicine back into the form for editing
  const handleEditSelectedMed = (idx) => {
    const med = selectedMedicines[idx];
    // Restore the drug selector state
    setSelectedDrug({
      item_id: med.item_id,
      name: med.name || `Item ${med.item_id}`,
      batch_number: med.batch_number,
      price: med.price,
    });
    setDosage(med.dosage || "");
    setNoOfDays(med.noOfDays || "");
    setQty(String(med.qty || ""));
    setDose(med.dose || "");
    setDoseUnit(med.doseunit || med.doseUnit || "");
    setRoute(med.route || "");
    setRemark(med.remark || "");
    // Remove from list (it will be re-added on handleAddMedicine)
    setSelectedMedicines((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleConfirm = async () => {
    if (isDischarged || isNewRequestRestricted) {
      if (isNewRequestRestricted && restrictionMessage) alert(restrictionMessage);
      return;
    }
    if (isSubmittingRef.current || isSubmitting) return;
    if (selectedMedicines.length === 0) return alert("No medicines added.");

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    const payload = {
      uhid: resolvedPatient.uhid,
      ipNumber: resolvedPatient.ipNo,
      patient_name: resolvedPatient.name,
      bill_type: billtype,
      billTypeNo,
      billTypeName,
      wardName: resolvedPatient.roomBed?.split("|")[0].trim() || "-",
      roomNo: resolvedPatient.roomBed || "-",
      medicine_particulars: selectedMedicines.map((m) => ({
        item_id: m.item_id,
        qty: Number(m.qty) || 0,
        dispatched_qty: null,
        dosage: m.dosage || "",
        noOfDays: m.noOfDays || "",
        remark: m.remark || "",
        dose: m.dose || "",
        doseUnit: m.doseUnit || m.doseunit || "",
        route: m.route || "",
      })),
      total_amount: selectedMedicines.reduce(
        (acc, m) => acc + (m.price || 0) * (m.qty || 0),
        0,
      ),
      doctor: doctorName,
      doctor_id: doctor,
      billing_status: "Ward Request",
      billing_mode: "WARD REQUEST",
      outlet_code: pharmacyDept,
      is_discharge: isDischarge,
      client_request_id: clientRequestIdRef.current,
    };

    try {
      const res = await apiRequest(
        `${HmsBaseUrl}save_medicine_ward_request/`,
        "POST",
        payload,
      );
      if (res.success) {
        setSelectedMedicines([]);
        setIsDischarge(false);
        setShowForm(false);
        setEditingRequest(null);
        clientRequestIdRef.current = createClientRequestId();
        fetchRequests();
        const goBack = window.confirm("Ward Request saved successfully!\n\nDo you want to return to the Actions Menu?");
        if (goBack && onBack) {
          onBack();
        }
      } else if (res.data?.floor_mismatch) {
        alert(res.data?.error || res.error || "Pharmacy request restricted to your assigned floor.");
      } else {
        alert("Failed to save ward request: " + (res.error || res.data?.message || "Unknown error"));
      }
    } catch (e) {
      console.error("Save error", e);
      alert("An error occurred while saving the request.");
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const removeSelectedMed = (index) => {
    setSelectedMedicines((prev) => prev.filter((_, i) => i !== index));
    clientRequestIdRef.current = createClientRequestId();
  };

  // ─── Reset Edit ────────────────────────────────────────────────────────────
  const resetEdit = () => {
    setShowForm(false);
    setEditingRequest(null);
    setSelectedMedicines([]);
  };

  // ─── Return Handlers ───────────────────────────────────────────────────────
  const isReturnableMedicine = (m) => {
    if (!m || m.is_deleted) return false;
    const st = String(m.dispatch_status || "").trim().toLowerCase();
    if (["substituted", "transferred", "deleted", "cancelled", "pending"].includes(st)) {
      return false;
    }
    const disp = Number(m.dispatched_qty ?? 0);
    const alreadyRet = Number(m.returned_qty || 0);
    const maxRet = Number(m.returnable_qty ?? Math.max(0, disp - alreadyRet));
    return disp > 0 && maxRet > 0;
  };

  const handleOpenReturn = (req) => {
    setSelectedReturnReq(req);
    const initialItems = {};
    req.medicines?.filter(isReturnableMedicine).forEach((m) => {
      const key = `${m.item_id}_${m.batch_number}`;
      initialItems[key] = {
        qty: "",
        reason: ""
      };
    });
    setReturnItems(initialItems);
    setIsReturnModalOpen(true);
  };

  const handleReturnChange = (key, field, value) => {
    setReturnItems(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value
      }
    }));
  };

  const handleReturnSubmit = async () => {
    const itemsToReturn = [];
    selectedReturnReq.medicines?.filter(isReturnableMedicine).forEach(m => {
      const key = `${m.item_id}_${m.batch_number}`;
      const r = returnItems[key] || {};
      const returnQty = parseInt(r.qty) || 0;
      const maxReturnable = Number(m.returnable_qty ?? m.dispatched_qty ?? m.quantity ?? 0);
      if (returnQty > 0) {
        if (returnQty > maxReturnable) {
          alert(`Return quantity for ${m.item_name || m.name} cannot exceed returnable quantity (${maxReturnable}).`);
          throw new Error("Invalid return quantity");
        }
        itemsToReturn.push({
          item_id: m.item_id,
          item_name: m.item_name || m.name || "",
          batch_number: m.batch_number,
          qty: maxReturnable,
          returned_qty: returnQty,
          reason: r.reason || ""
        });
      }
    });

    if (itemsToReturn.length === 0) {
      alert("Please enter a return quantity for at least one item.");
      return;
    }

    setReturnSaving(true);
    try {
      const empId =
        localStorage.getItem("employeeId") ||
        localStorage.getItem("userId") ||
        localStorage.getItem("user_id") ||
        localStorage.getItem("name") ||
        "system";

      const payload = {
        ward_request_id: selectedReturnReq.ward_request_id || selectedReturnReq.Bill_id,
        Bill_id: selectedReturnReq.Bill_id || selectedReturnReq.ward_request_id,
        medicine_particulars: itemsToReturn,
        "auth-user-id": empId,
        requested_by: empId,
      };

      const res = await apiRequest(`${HmsBaseUrl}return_medicine_ward_request/`, "POST", payload);
      if (res.success || res.status === "success" || res.status === 200) {
        setIsReturnModalOpen(false);
        fetchRequests();
        alert("Return processed successfully");
      } else {
        alert(res.error || res.message || "Failed to process return");
      }
    } catch (e) {
      if (e.message !== "Invalid return quantity") {
        console.error(e);
        alert("Error processing return");
      }
    } finally {
      setReturnSaving(false);
    }
  };

  // ─── Open Edit (loads history medicines into the right side panel) ─────────
  const handleOpenEdit = (req) => {
    setEditingRequest(req);
    // Map history medicine format → side panel format
    const mapped = (req.medicines || [])
      .filter((m) => !m.is_deleted)
      .map((m) => ({
        item_id: m.item_id,
        name: m.item_name || m.name || `Item ${m.item_id}`,
        batch_number: m.batch_number || "",
        qty: m.quantity || m.qty || 0,
        dispatched_qty: m.dispatched_qty !== undefined ? m.dispatched_qty : null,
        price: m.price || 0,
        noOfDays: m.noOfDays || "",
        dosage: m.dosage || "",
        dose: m.dose || "",
        doseunit: m.doseunit || m.doseUnit || "",
        doseUnit: m.doseUnit || m.doseunit || "",
        route: m.route || "",
        remark: m.remark || "",
      }));
    setSelectedMedicines(mapped);
    setShowForm(true);   // open the form panel to show the loaded medicines
    // Scroll to top so the panel is visible
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ─── Cancel editing ────────────────────────────────────────────────────────
  const handleCancelEdit = () => {
    setEditingRequest(null);
    setSelectedMedicines([]);
    setShowForm(false);
  };

  // ─── Save edits back to server ────────────────────────────────────────────
  const handleEditSave = async () => {
    if (!editingRequest) return;
    setEditSaving(true);
    try {
      // Build the full list: non-deleted items from selectedMedicines,
      // plus mark items originally present but now removed as is_deleted
      const originalIds = new Set(
        (editingRequest.medicines || []).map(
          (m) => `${m.item_id}__${m.batch_number}`
        )
      );
      const keptIds = new Set(
        selectedMedicines.map((m) => `${m.item_id}__${m.batch_number}`)
      );

      // Kept / edited items
      const updated = selectedMedicines.map((m) => ({
        item_id: m.item_id,
        batch_number: m.batch_number,
        qty: m.qty,
        dispatched_qty: m.dispatched_qty !== undefined ? m.dispatched_qty : null,
        dosage: m.dosage,
        is_deleted: false,
      }));

      // Items that were in the original but removed in the panel → soft-delete
      const deleted = (editingRequest.medicines || [])
        .filter((m) => !keptIds.has(`${m.item_id}__${m.batch_number}`))
        .map((m) => ({
          item_id: m.item_id,
          batch_number: m.batch_number || "",
          qty: m.qty || m.quantity || 0,
          dosage: m.dosage,
          is_deleted: true,
        }));

      const res = await apiRequest(
        `${HmsBaseUrl}update_medicine_ward_request/`,
        "PATCH",
        {
          Bill_id: editingRequest.Bill_id,
          medicine_particulars: [...updated, ...deleted],
        },
      );
      if (res.success) {
        setEditingRequest(null);
        setSelectedMedicines([]);
        setShowForm(false);
        fetchRequests();
      } else {
        alert(res.error || "Failed to save changes.");
      }
    } catch (e) {
      console.error("Edit save error", e);
    } finally {
      setEditSaving(false);
    }
  };

  const handleCancelRequest = async (billId) => {
    const reason = window.prompt("Enter reason for cancelling this medicine ward request:");
    if (reason === null) return;
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      alert("Cancellation reason is required.");
      return;
    }
    try {
      const res = await apiRequest(`${HmsBaseUrl}cancel_medicine_ward_request/`, "POST", { id: billId, cancel_reason: trimmedReason });
      if (res.success) {
        alert("Medicine ward request cancelled successfully!");
        fetchRequests();
      } else {
        alert("Failed to cancel: " + (res.data?.error || res.error || res.message || "Unknown error"));
      }
    } catch (err) {
      console.error("Cancel medicine error:", err);
      alert("An error occurred while cancelling.");
    }
  };

  const handleRemoveIndividualMedicine = async (billId, med) => {
    if (!window.confirm(`Are you sure you want to remove "${med.item_name || med.name}" from this request?`)) return;
    try {
      const payload = {
        id: billId,
        item_id: med.item_id,
        item_name: med.item_name || med.name,
        batch_number: med.batch_number || ""
      };
      const res = await apiRequest(`${HmsBaseUrl}remove_individual_medicine/`, "POST", payload);
      if (res.success) {
        alert("Medicine removed successfully!");
        fetchRequests();
      } else {
        alert("Failed to remove medicine: " + (res.data?.error || res.error || res.message || "Unknown error"));
      }
    } catch (err) {
      console.error("Remove medicine error:", err);
      alert("An error occurred while removing medicine.");
    }
  };

  const getStatusColor = (status) => {
    const s = String(status || "Pending").trim().toLowerCase();
    if (s === "billed" || s === "completed" || s === "paid") return colors.legBilled;
    if (s === "processing") return "#f59e0b";
    if (s === "cancelled") return colors.legCancelled;
    if (s === "pending") return colors.legPending;
    return colors.legRegular;
  };

  const filteredPackages = packages.filter((pkg) =>
    pkg.medPackage_name?.toLowerCase().includes(packageSearch.toLowerCase())
  );

  return (
    <>
      <div style={{ padding: "10px 16px" }}>
        <PatientPanel>
          <div className="patient-left">
            <PatientAvatar>
              {resolvedPatient.name ? resolvedPatient.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase() : "P"}
            </PatientAvatar>
            <PatientIdentity>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <h3 style={{ margin: 0 }}>{resolvedPatient.name || "Unknown Patient"}</h3>
                {isDischarged && (
                  <span
                    style={{
                      background: "#dbeafe",
                      color: "#1e40af",
                      border: "1px solid #bfdbfe",
                      padding: "1px 6px",
                      borderRadius: "4px",
                      fontSize: "10px",
                      fontWeight: 800,
                    }}
                  >
                    DISCHARGED
                  </span>
                )}
              </div>
              <div className="sub-text">
                UHID: {resolvedPatient.uhid || "-"} · IP: {resolvedPatient.ipNo || "-"} {resolvedPatient.ipBadge && `(${resolvedPatient.ipBadge})`}
                {resolvedPatient.dischargeDate && (
                  <span style={{ color: "#2563eb", marginLeft: "6px", fontWeight: 600 }}>
                    · Discharged: {resolvedPatient.dischargeDate}
                  </span>
                )}
              </div>
            </PatientIdentity>
          </div>
          <div className="patient-divider" />
          <PatientGrid>
            <FieldBox>
              <FieldLabel>Admitting Dr</FieldLabel>
              <FieldValue title={resolvedPatient.admittingDr}>{resolvedPatient.admittingDr || "-"}</FieldValue>
            </FieldBox>
            <FieldBox>
              <FieldLabel>Room | Bed</FieldLabel>
              <FieldValue>{resolvedPatient.roomBed || "-"}</FieldValue>
            </FieldBox>
            <FieldBox>
              <FieldLabel>Customer Type</FieldLabel>
              <FieldValue>{resolvedPatient.customerType || "-"}</FieldValue>
            </FieldBox>
            <FieldBox>
              <FieldLabel>{isDischarged ? "Discharge Date" : "Admitting Date"}</FieldLabel>
              <FieldValue>
                {isDischarged && resolvedPatient.dischargeDate
                  ? resolvedPatient.dischargeDate
                  : `${resolvedPatient.admittingDate} ${resolvedPatient.admittingTime}`}
              </FieldValue>
            </FieldBox>
            <FieldBox>
              <FieldLabel>Company Name</FieldLabel>
              <FieldValue title={resolvedPatient.companyName}>{resolvedPatient.companyName || "-"}</FieldValue>
            </FieldBox>
          </PatientGrid>
        </PatientPanel>

        <TopActionBar>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                style={{
                  background: "#f1f5f9",
                  border: "1.5px solid #cbd5e1",
                  padding: "7px 14px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "700",
                  fontSize: "13px",
                  color: "#1e293b",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
                }}
              >
                <i className="bi bi-arrow-left"></i> Back to Actions
              </button>
            )}
            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#64748b" }}>
              {showForm ? "📝 Fill in medicine details below" : `💊 Pharmacy Medicine Requests (${requests.length} record${requests.length === 1 ? "" : "s"})`}
            </div>
          </div>
          {isDischarged ? (
            <span
              style={{
                background: "#eff6ff",
                color: "#1d4ed8",
                border: "1.5px solid #bfdbfe",
                padding: "6px 14px",
                borderRadius: "6px",
                fontSize: "0.82rem",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                boxShadow: "0 1px 2px rgba(0,0,0,0.04)"
              }}
              title="Patient is discharged. Request history is in read-only mode."
            >
              🔒 Discharged (Read-Only)
            </span>
          ) : isNewRequestRestricted ? (
            <span
              style={{
                background: "#fef3c7",
                color: "#92400e",
                border: "1.5px solid #fcd34d",
                padding: "6px 14px",
                borderRadius: "6px",
                fontSize: "0.82rem",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                boxShadow: "0 1px 2px rgba(0,0,0,0.04)"
              }}
              title={restrictionMessage || "Patient is in another floor. New requests are disabled."}
            >
              🔒 Other Floor (View-Only)
            </span>
          ) : (
            <RequestBtn onClick={() => setShowForm(!showForm)}>
              {showForm ? "✕ Close Form" : "＋ New Medicine Request"}
            </RequestBtn>
          )}
        </TopActionBar>

        {!isDischarged && !isNewRequestRestricted && showForm && (
          <RequestFormWrapper>
            <FormPanel>
              {/* Row 1: Bill Type (with Active Outlet badge) & Doctor */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.2fr 1fr",
                  gap: "14px",
                  marginBottom: "12px",
                  background: "#f8fafc",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <FormItem>
                  <FormLabel>Medicine Bill Type</FormLabel>
                  <SearchableDropdown
                    value={billtype}
                    onChange={handleBillTypeChange}
                    options={billTypeOptions.map((o) => ({
                      id: o.bill_type,
                      name: o.bill_name,
                    }))}
                    placeholder="Search bill type..."
                  />
                </FormItem>

                <FormItem>
                  <FormLabel>Doctor</FormLabel>
                  <SearchableDropdown
                    value={doctor}
                    onChange={(val) => {
                      setDoctor(val);
                      const docObj = doctors.find((d) => d.employeeId === val);
                      if (docObj) setDoctorName(docObj.employeeName);
                    }}
                    options={doctors.map((d) => ({
                      id: d.employeeId,
                      name: d.employeeName,
                    }))}
                    placeholder="Search doctor..."
                  />
                </FormItem>
              </div>

              {/* Row 2: Medicine Name with Search & Package */}
              <div style={{ marginBottom: "10px" }}>
                <FormItem>
                  <FormLabel style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>Medicine Name</span>
                    {selectedDrug && (
                      <span
                        style={{
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          color: selectedDrug.total_stock > 0 ? "#0d8a7a" : "#ef4444",
                          background: selectedDrug.total_stock > 0 ? "#e6f9f3" : "#fee2e2",
                          padding: "2px 8px",
                          borderRadius: "10px",
                          border: `1px solid ${selectedDrug.total_stock > 0 ? "#a7f3d0" : "#fca5a5"}`
                        }}
                      >
                        Total Stock: {selectedDrug.total_stock}
                      </span>
                    )}
                  </FormLabel>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <StyledInput
                      style={{ flex: 1 }}
                      placeholder="Search medicine (e.g. Dolo, NS 100, Pantop)..."
                      value={selectedDrug ? selectedDrug.name : searchQuery}
                      onChange={(e) => {
                        if (selectedDrug) setSelectedDrug(null);
                        setSearchQuery(e.target.value);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          setIsSearchModalOpen(true);
                          handleMedicineSearch(searchQuery);
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIsSearchModalOpen(true);
                        handleMedicineSearch(searchQuery);
                      }}
                      style={{
                        background: colors.primary,
                        color: "white",
                        padding: "0 14px",
                        borderRadius: "6px",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "12px",
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                        height: "34px",
                      }}
                    >
                      <Search size={14} /> Search
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenPackageList}
                      style={{
                        background: colors.secondary || "#f59e0b",
                        color: "white",
                        padding: "0 14px",
                        borderRadius: "6px",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "12px",
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                        height: "34px",
                      }}
                    >
                      🎁 Package
                    </button>
                  </div>
                </FormItem>
              </div>

              {/* Row 2: Dosage | No. of Days | Quantity | Dose | Dose Unit | Route */}
              <div style={{ display: "grid", gridTemplateColumns: "1.4fr 0.8fr 0.8fr 0.8fr 0.9fr 0.9fr", gap: "8px", marginBottom: "8px" }}>
                <FormItem>
                  <FormLabel>Dosage</FormLabel>
                  <div style={{ display: "flex", gap: "4px" }}>
                    <StyledSelect
                      value={dosage}
                      onChange={(e) => setDosage(e.target.value)}
                      style={{ flex: 1 }}
                    >
                      <option value="">Select Dosage</option>
                      <option value="1-0-0">1-0-0 (Morning)</option>
                      <option value="0-1-0">0-1-0 (Noon)</option>
                      <option value="0-0-1">0-0-1 (Night)</option>
                      <option value="1-0-1">1-0-1 (Morn-Night)</option>
                      <option value="1-1-1">1-1-1 (Thrice)</option>
                      {dosageOptions.map((opt, idx) => (
                        <option key={idx} value={opt.dosage_name}>
                          {opt.dosage_name}
                        </option>
                      ))}
                    </StyledSelect>
                    <button
                      type="button"
                      onClick={() => setShowDosageModal(true)}
                      style={{
                        background: colors.primary,
                        color: "white",
                        width: "34px",
                        height: "34px",
                        borderRadius: "6px",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                      title="Add Custom Dosage"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </FormItem>

                <FormItem>
                  <FormLabel>No. of Days</FormLabel>
                  <StyledInput
                    type="number"
                    value={noOfDays}
                    onChange={(e) => setNoOfDays(e.target.value)}
                  />
                </FormItem>

                <FormItem>
                  <FormLabel>Quantity</FormLabel>
                  <StyledInput
                    type="number"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                  />
                </FormItem>

                <FormItem>
                  <FormLabel>Dose</FormLabel>
                  <StyledInput
                    value={dose}
                    onChange={(e) => setDose(e.target.value)}
                  />
                </FormItem>

                <FormItem>
                  <FormLabel>Dose Unit</FormLabel>
                  <StyledSelect
                    value={doseUnit}
                    onChange={(e) => setDoseUnit(e.target.value)}
                  >
                    <option value="">Select Unit</option>
                    <option value="mg">mg</option>
                    <option value="ml">ml</option>
                    <option value="tab">Tablet</option>
                    <option value="cap">Capsule</option>
                  </StyledSelect>
                </FormItem>

                <FormItem>
                  <FormLabel>Route</FormLabel>
                  <StyledInput
                    value={route}
                    onChange={(e) => setRoute(e.target.value)}
                  />
                </FormItem>
              </div>

              {/* Row 3: Remark | Checkboxes | Action Buttons */}
              <div style={{ display: "flex", gap: "12px", alignItems: "flex-end", flexWrap: "wrap" }}>
                <FormItem style={{ flex: 1.8, minWidth: "180px" }}>
                  <FormLabel>Remark</FormLabel>
                  <StyledInput
                    placeholder="Instructions or remark..."
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                  />
                </FormItem>

                <div style={{ display: "flex", gap: "16px", paddingBottom: "6px", whiteSpace: "nowrap" }}>
                  <CheckboxGroup onClick={() => setIsRegular(!isRegular)}>
                    <input type="checkbox" checked={isRegular} readOnly /> Regular Medicine
                  </CheckboxGroup>
                  <CheckboxGroup onClick={() => setIsDischarge(!isDischarge)}>
                    <input type="checkbox" checked={isDischarge} readOnly /> Discharge Medicine
                  </CheckboxGroup>
                </div>

                <div style={{ display: "flex", gap: "8px", marginLeft: "auto", paddingBottom: "2px" }}>
                  <CancelBtn onClick={resetForm}>✕ Reset</CancelBtn>
                  <AddBtn onClick={handleAddMedicine}>＋ Add Medicine</AddBtn>
                </div>
              </div>
            </FormPanel>

            <SidePanel>
              <SidePanelHeader>
                <span>Selected Items ({selectedMedicines.length})</span>
                {selectedMedicines.length > 0 && <span style={{ color: "#0d8a7a", fontSize: "0.75rem" }}>Ready</span>}
              </SidePanelHeader>
              <SidePanelContent>
                {selectedMedicines.length === 0 ? (
                  <div
                    style={{
                      textAlign: "center",
                      color: colors.textMuted,
                      marginTop: "40px",
                      fontSize: "0.85rem",
                    }}
                  >
                    No medicines added yet.
                  </div>
                ) : (
                  selectedMedicines.map((m, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: "8px 10px",
                        borderBottom: "1px solid #F0F0F0",
                        position: "relative",
                        borderRadius: "6px",
                        background: "#f7fcfb",
                        marginBottom: "4px",
                        cursor: "default",
                      }}
                    >
                      {/* Medicine Name – click to load back into form */}
                      <div
                        onClick={() => handleEditSelectedMed(idx)}
                        title="Click to edit this medicine"
                        style={{
                          fontWeight: "700",
                          fontSize: "0.82rem",
                          color: colors.primary,
                          cursor: "pointer",
                          paddingRight: "36px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        ✎ {m.name || `Item ID: ${m.item_id}`}
                      </div>
                      <div
                        style={{
                          fontSize: "0.72rem",
                          color: colors.textMuted,
                          marginTop: "2px",
                          paddingRight: "36px",
                        }}
                      >
                        {m.dosage} | {m.noOfDays}d | Qty: {m.qty}
                        {m.batch_number ? ` | B: ${m.batch_number}` : ""}
                      </div>
                      {/* Remove button */}
                      <button
                        onClick={() => removeSelectedMed(idx)}
                        title="Remove"
                        style={{
                          position: "absolute",
                          right: "6px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "#ffe8e8",
                          border: "none",
                          color: "#e53935",
                          cursor: "pointer",
                          borderRadius: "4px",
                          width: "22px",
                          height: "22px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: "bold",
                          fontSize: "0.75rem",
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ))
                )}
              </SidePanelContent>
              <SidePanelFooter>
                {editingRequest ? (
                  <div style={{ display: "flex", gap: "8px", width: "100%" }}>
                    <button
                      onClick={handleCancelEdit}
                      style={{
                        flex: 1,
                        padding: "8px",
                        borderRadius: "6px",
                        border: `1px solid ${colors.border}`,
                        background: "white",
                        cursor: "pointer",
                        fontWeight: 600,
                        fontSize: "0.82rem",
                      }}
                    >
                      Cancel
                    </button>
                    <AddBtn
                      style={{ flex: 2, padding: "8px", height: "34px" }}
                      onClick={handleEditSave}
                      disabled={editSaving}
                    >
                      {editSaving ? "Saving..." : "💾 Save Edit"}
                    </AddBtn>
                  </div>
                ) : (
                  <AddBtn
                    style={{
                      width: "100%",
                      padding: "8px",
                      height: "34px",
                      opacity: isSubmitting ? 0.65 : 1,
                      cursor: isSubmitting ? "not-allowed" : "pointer",
                    }}
                    onClick={handleConfirm}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Submitting..." : "Confirm Request"}
                  </AddBtn>
                )}
              </SidePanelFooter>
            </SidePanel>
          </RequestFormWrapper>
        )}

        <TabsBar style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Tab active={true}>💊 Medicine Request History</Tab>
          <button
            type="button"
            onClick={() => fetchRequests()}
            style={{ background: "#ffffff", border: `1.5px solid ${colors.primary}`, color: colors.primary, padding: "5px 12px", borderRadius: "6px", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px", marginRight: "10px" }}
            title="Refresh Request Status"
          >
            <span style={{ fontSize: "1rem" }}>⟳</span> Refresh Status
          </button>
        </TabsBar>

        {/* ── Medicine History Table (Collapsible Accordion Design) ── */}
        <div style={{ overflowX: "auto", borderRadius: "8px", border: `1px solid ${colors.border}` }}>
          <StyledTable>
            <thead>
              <tr>
                <th style={{ width: "35px", textAlign: "center" }}></th>
                <th>Req Date & Time</th>
                <th>Req / Bill No</th>
                <th>Doctor</th>
                <th>Bill Type</th>
                <th style={{ textAlign: "center" }}>Medicines</th>
                <th style={{ textAlign: "center" }}>Status</th>
                <th style={{ textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="8"
                    style={{
                      textAlign: "center",
                      padding: "40px",
                      color: colors.primary,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", fontWeight: 600 }}>
                      <SpinningLoader size={18} />
                      <span>Loading medicine requests...</span>
                    </div>
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    style={{
                      textAlign: "center",
                      padding: "40px",
                      color: colors.textMuted,
                      fontWeight: 500,
                    }}
                  >
                    No medicine requests found.
                  </td>
                </tr>
              ) : (
                Array.isArray(requests) && requests.map((req, i) => {
                  const rowId = req.Bill_id || req.id || req.reqId || i;
                  const isExpanded = expandedRow === rowId;
                  const activeMeds = (req.medicines || []).filter((m) => !m.is_deleted);
                  const hasPendingReturn = Array.isArray(req.pending_returns) && req.pending_returns.some((pr) => pr.status === "Pending");
                  const hasApprovedReturn = Array.isArray(req.pending_returns) && req.pending_returns.some((pr) => pr.status === "Approved");
                  const hasRejectedReturn = Array.isArray(req.pending_returns) && req.pending_returns.some((pr) => pr.status === "Rejected");
                  const hasDispatchedMeds = activeMeds.some(isReturnableMedicine);
                  const canReturn = hasDispatchedMeds && !hasPendingReturn;
                  const canCancel = (req.status === "Pending" || !req.status);

                  return (
                    <React.Fragment key={rowId}>
                      <tr
                        style={{
                          cursor: "pointer",
                          background: isExpanded ? "#f0fdfa" : "transparent",
                          transition: "background 0.15s ease",
                        }}
                        onClick={() => toggleRow(rowId)}
                      >
                        <td style={{ textAlign: "center" }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleRow(rowId);
                            }}
                            style={{
                              background: isExpanded ? colors.primary : "#e2e8f0",
                              color: isExpanded ? "white" : "#475569",
                              border: "none",
                              borderRadius: "4px",
                              cursor: "pointer",
                              width: "24px",
                              height: "24px",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "12px",
                              fontWeight: "bold",
                            }}
                            title={isExpanded ? "Collapse items" : "Expand items"}
                          >
                            {isExpanded ? "▲" : "▼"}
                          </button>
                        </td>
                        <td style={{ fontWeight: 600, color: "#1e293b", whiteSpace: "nowrap" }}>
                          {req.reqDate} {req.reqTime}
                        </td>
                        <td style={{ fontWeight: 600, color: "#0d8a7a" }}>
                          {(() => {
                            const billsList = Array.isArray(req.pharmacy_bills) && req.pharmacy_bills.length > 0
                              ? req.pharmacy_bills
                              : (req.bill_no || req.billed_bill_no
                                  ? [String(req.bill_no || req.billed_bill_no).replace(/\//g, "")]
                                  : []);
                            const showBills = (req.is_converted || req.status === "Billed" || billsList.length > 0) && billsList.length > 0;
                            const firstBill = billsList[0];
                            const extraCount = billsList.length - 1;
                            return (
                              <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "flex-start" }}>
                                {req.request_no && (
                                  <span style={{
                                    background: "#ccfbf1",
                                    color: "#0f766e",
                                    padding: "2px 8px",
                                    borderRadius: "6px",
                                    border: "1px solid #99f6e4",
                                    fontSize: "0.78rem",
                                    fontWeight: 700,
                                    whiteSpace: "nowrap"
                                  }}>
                                    {req.request_no}
                                  </span>
                                )}
                                {showBills && (
                                  <div style={{ display: "inline-flex", alignItems: "center", gap: "4px", flexWrap: "wrap" }} title={billsList.join(", ")}>
                                    <span style={{
                                      background: "#f1f5f9",
                                      color: "#0f172a",
                                      padding: "2px 7px",
                                      borderRadius: "5px",
                                      border: "1px solid #cbd5e1",
                                      fontSize: "0.73rem",
                                      fontWeight: 700,
                                      whiteSpace: "nowrap"
                                    }}>
                                      🧾 {firstBill}
                                    </span>
                                    {extraCount > 0 && (
                                      <span style={{
                                        background: "#e0f2fe",
                                        color: "#0369a1",
                                        padding: "2px 6px",
                                        borderRadius: "5px",
                                        border: "1px solid #bae6fd",
                                        fontSize: "0.7rem",
                                        fontWeight: 700,
                                        whiteSpace: "nowrap",
                                        cursor: "help"
                                      }}>
                                        +{extraCount} more
                                      </span>
                                    )}
                                  </div>
                                )}
                                {!req.request_no && !showBills && (
                                  <span style={{ color: "#64748b" }}>-</span>
                                )}
                              </div>
                            );
                          })()}
                        </td>
                        <td style={{ color: "#334155" }}>
                          {req.doctorName || req.doctor || "-"}
                        </td>
                        <td>
                          <span style={{
                            padding: "4px 10px",
                            borderRadius: "6px",
                            background: "#e0f2fe",
                            color: "#0369a1",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                            display: "inline-block"
                          }}>
                            {req.billName || "PHARMACY IP BILL"}
                          </span>
                        </td>
                        <td style={{ textAlign: "center" }}>
                          <span
                            style={{
                              background: isExpanded ? colors.primary : "#f1f5f9",
                              color: isExpanded ? "white" : "#334155",
                              padding: "5px 12px",
                              borderRadius: "20px",
                              fontSize: "0.76rem",
                              fontWeight: 700,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "5px",
                              whiteSpace: "nowrap",
                              border: `1px solid ${isExpanded ? colors.primary : "#cbd5e1"}`
                            }}
                          >
                            💊 {activeMeds.length} Items {isExpanded ? "▲" : "▼"}
                          </span>
                        </td>
                        <td style={{ textAlign: "center" }}>
                          <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: "3px" }}>
                            <LegendItem color={getStatusColor(req.status)}>
                              {req.status === "Billed" ? "✓ Billed" : (req.status || "Pending")}
                            </LegendItem>
                            {req.dispatch_status === "partial" && (
                              <span
                                style={{ fontSize: "0.68rem", fontWeight: 700, background: "#fef3c7", color: "#b45309", padding: "1px 6px", borderRadius: "4px", border: "1px solid #fcd34d", whiteSpace: "nowrap" }}
                              >
                                Partial Dispatch
                              </span>
                            )}
                            {req.isDischarge && (
                              <span
                                style={{ fontSize: "0.68rem", fontWeight: 700, background: "#ecfeff", color: "#0891b2", padding: "1px 6px", borderRadius: "4px", border: "1px solid #a5f3fc", whiteSpace: "nowrap" }}
                              >
                                Discharge Med
                              </span>
                            )}
                            {hasPendingReturn && (
                              <span style={{ fontSize: "0.68rem", fontWeight: 700, background: "#fef3c7", color: "#b45309", padding: "1px 6px", borderRadius: "4px", border: "1px solid #fcd34d", display: "inline-flex", alignItems: "center", gap: "3px", whiteSpace: "nowrap" }}>
                                ⌛ Return Pending
                              </span>
                            )}
                            {!hasPendingReturn && hasApprovedReturn && (
                              <span style={{ fontSize: "0.68rem", fontWeight: 700, background: "#dcfce7", color: "#15803d", padding: "1px 6px", borderRadius: "4px", border: "1px solid #86efac", display: "inline-flex", alignItems: "center", gap: "3px", whiteSpace: "nowrap" }}>
                                ✓ Return Approved
                              </span>
                            )}
                            {!hasPendingReturn && !hasApprovedReturn && hasRejectedReturn && (
                              <span style={{ fontSize: "0.68rem", fontWeight: 700, background: "#fee2e2", color: "#b91c1c", padding: "1px 6px", borderRadius: "4px", border: "1px solid #fca5a5", display: "inline-flex", alignItems: "center", gap: "3px", whiteSpace: "nowrap" }}>
                                ✕ Return Rejected
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                          <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", whiteSpace: "nowrap" }}>
                            {(() => {
                              const editDisabled = isDischarged || req.status === "Processing" || req.status === "Billed" || req.status === "Cancelled";
                              const retDisabled = isDischarged || !canReturn;
                              return (
                                <>
                                  <button
                                    onClick={() => handleOpenEdit(req)}
                                    disabled={editDisabled}
                                    style={{
                                      background: editDisabled ? "#f1f5f9" : "#136A63",
                                      color: editDisabled ? "#94a3b8" : "white",
                                      border: editDisabled ? "1px solid #e2e8f0" : "1px solid #136A63",
                                      borderRadius: "6px",
                                      padding: "5px 11px",
                                      cursor: editDisabled ? "not-allowed" : "pointer",
                                      fontSize: "0.75rem",
                                      fontWeight: "600",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "4px",
                                      whiteSpace: "nowrap",
                                    }}
                                    title={
                                      isDischarged
                                        ? "Cannot edit request for discharged patient"
                                        : req.status === "Processing"
                                          ? "Cannot edit request while Processing in Pharmacy"
                                          : "Edit Request"
                                    }
                                  >
                                    ✎ Edit
                                  </button>
                                  <button
                                    onClick={() => handleOpenReturn(req)}
                                    disabled={retDisabled}
                                    style={{
                                      background: retDisabled ? "#f1f5f9" : colors.orange,
                                      color: retDisabled ? "#94a3b8" : "white",
                                      border: retDisabled ? "1px solid #e2e8f0" : `1px solid ${colors.orange}`,
                                      borderRadius: "6px",
                                      padding: "5px 11px",
                                      cursor: retDisabled ? "not-allowed" : "pointer",
                                      fontSize: "0.75rem",
                                      fontWeight: "600",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "4px",
                                      whiteSpace: "nowrap",
                                    }}
                                    title={isDischarged ? "Returns locked for discharged patient" : "Return Medicines"}
                                  >
                                    {hasPendingReturn ? "⌛ Return Pending" : "↺ Return"}
                                  </button>
                                </>
                              );
                            })()}
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Accordion Subtable */}
                      {isExpanded && (
                        <tr>
                          <td colSpan="8" style={{ padding: 0, background: "#f8fafc", borderBottom: `2px solid ${colors.primary}` }}>
                            <SubTableWrapper>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
                                <div style={{ fontSize: "0.82rem", fontWeight: 700, color: colors.primary, display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                                  <span>📋 Medicine Particulars ({activeMeds.length} items)</span>
                                  {req.total_amount > 0 && (
                                    <span style={{ color: "#64748b", fontWeight: 500 }}>
                                      · Total: ₹{Number(req.total_amount).toFixed(2)}
                                    </span>
                                  )}
                                  {(() => {
                                    const cnt = { dispatched: 0, transferred: 0, substituted: 0, partial: 0, pending: 0, deleted: 0 };
                                    activeMeds.forEach((m) => {
                                      const ds = String(m.dispatch_status || "pending").toLowerCase();
                                      if (cnt[ds] !== undefined) cnt[ds] += 1;
                                      else cnt.pending += 1;
                                    });
                                    return (
                                      <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", flexWrap: "wrap", marginLeft: "4px" }}>
                                        {cnt.dispatched > 0 && <span style={{ fontSize: "0.7rem", padding: "2px 7px", borderRadius: "10px", background: "#dcfce7", color: "#15803d", fontWeight: 700 }}>✓ Dispatched: {cnt.dispatched}</span>}
                                        {cnt.transferred > 0 && <span style={{ fontSize: "0.7rem", padding: "2px 7px", borderRadius: "10px", background: "#e0f2fe", color: "#0369a1", fontWeight: 700 }}>↗ Transferred: {cnt.transferred}</span>}
                                        {cnt.substituted > 0 && <span style={{ fontSize: "0.7rem", padding: "2px 7px", borderRadius: "10px", background: "#f3e8ff", color: "#7e22ce", fontWeight: 700 }}>⇄ Substituted: {cnt.substituted}</span>}
                                        {cnt.partial > 0 && <span style={{ fontSize: "0.7rem", padding: "2px 7px", borderRadius: "10px", background: "#fef3c7", color: "#b45309", fontWeight: 700 }}>Partial: {cnt.partial}</span>}
                                        {cnt.pending > 0 && <span style={{ fontSize: "0.7rem", padding: "2px 7px", borderRadius: "10px", background: "#fef9c3", color: "#854d0e", fontWeight: 700 }}>Pending: {cnt.pending}</span>}
                                        {cnt.deleted > 0 && <span style={{ fontSize: "0.7rem", padding: "2px 7px", borderRadius: "10px", background: "#fee2e2", color: "#b91c1c", fontWeight: 700 }}>✕ Deleted: {cnt.deleted}</span>}
                                      </div>
                                    );
                                  })()}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => toggleRow(rowId)}
                                  style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "#64748b",
                                    cursor: "pointer",
                                    fontSize: "0.78rem",
                                    fontWeight: 600,
                                  }}
                                >
                                  ▲ Collapse
                                </button>
                              </div>

                              <SubTable>
                                <thead>
                                  <tr>
                                    <th style={{ width: "35px", textAlign: "center" }}>#</th>
                                    <th>Medicine Name</th>
                                    <th>Dosage</th>
                                    <th style={{ textAlign: "center" }}>Days</th>
                                    <th style={{ textAlign: "center" }}>Req Qty</th>
                                    <th style={{ textAlign: "center" }}>Dispatched Qty</th>
                                    <th>Route</th>
                                    <th>Batch No</th>
                                    <th style={{ textAlign: "center" }}>Item Status</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {activeMeds.length === 0 ? (
                                    <tr>
                                      <td colSpan={9} style={{ textAlign: "center", color: "#94a3b8", padding: "16px" }}>
                                        No medicines found in this request.
                                      </td>
                                    </tr>
                                  ) : (
                                    activeMeds.map((m, mIdx) => (
                                      <tr key={mIdx}>
                                        <td style={{ textAlign: "center", color: "#94a3b8", fontSize: "0.78rem" }}>
                                          {mIdx + 1}
                                        </td>
                                        <td style={{ fontWeight: 600, color: "#0f172a" }}>
                                          {m.item_name || m.name || `Item ${m.item_id}`}
                                          {m.substitute_for && (
                                            <span style={{ display: "block", fontSize: "0.7rem", color: "#7e22ce", fontWeight: 600 }}>
                                              ↳ Substitute
                                            </span>
                                          )}
                                        </td>
                                        <td style={{ color: "#475569" }}>{m.dosage || "-"}</td>
                                        <td style={{ textAlign: "center", color: "#475569" }}>{m.noOfDays || "-"}</td>
                                        <td style={{ textAlign: "center", fontWeight: 700, color: "#0d8a7a" }}>
                                          {m.requested_qty ?? m.quantity ?? m.qty ?? 0}
                                        </td>
                                        <td style={{ textAlign: "center", fontWeight: 700, color: Number(m.dispatched_qty || 0) > 0 ? "#0284c7" : "#94a3b8" }}>
                                          {Number(m.dispatched_qty || 0) > 0 ? m.dispatched_qty : "-"}
                                        </td>
                                        <td style={{ color: "#475569" }}>{m.route || "-"}</td>
                                        <td style={{ color: "#64748b", fontSize: "0.78rem" }}>
                                          {m.batch_number ? (
                                            <div>
                                              <span style={{ fontWeight: 600, color: "#334155" }}>{m.batch_number}</span>
                                              {m.expiry_date && <span style={{ display: "block", fontSize: "0.68rem", color: "#64748b" }}>Exp: {String(m.expiry_date).slice(0, 10)}</span>}
                                            </div>
                                          ) : "-"}
                                        </td>
                                        <td style={{ textAlign: "center" }}>
                                          {(() => {
                                            const ds = String(m.dispatch_status || "").toLowerCase();
                                            const isSub = ds === "substituted";
                                            const isTrf = ds === "transferred";
                                            const isDel = ds === "deleted";
                                            const isPartial = ds === "partial";
                                            const isPend = ds === "pending";
                                            const isCanc = !ds && (m.status || req.status) === "Cancelled";
                                            const isDisp = ds === "dispatched" || (!ds && ((m.status || req.status) === "Billed" || (m.status || req.status) === "Completed"));

                                            let bg = "#fef9c3", fg = "#854d0e", bd = "#fde047", label = m.status || req.status || "Pending";
                                            if (isSub) {
                                              bg = "#f3e8ff"; fg = "#7e22ce"; bd = "#d8b4fe"; label = "⇄ Substituted";
                                            } else if (isTrf) {
                                              bg = "#e0f2fe"; fg = "#0369a1"; bd = "#7dd3fc"; label = "↗ Transferred";
                                            } else if (isDel) {
                                              bg = "#fee2e2"; fg = "#b91c1c"; bd = "#fca5a5"; label = "✕ Deleted";
                                            } else if (isDisp) {
                                              bg = "#dcfce7"; fg = "#15803d"; bd = "#86efac"; label = "✓ Dispatched";
                                            } else if (isPartial) {
                                              bg = "#fef3c7"; fg = "#b45309"; bd = "#fcd34d"; label = "Partial";
                                            } else if (isCanc) {
                                              bg = "#f1f5f9"; fg = "#64748b"; bd = "#cbd5e1"; label = "Cancelled";
                                            } else if (isPend) {
                                              bg = "#fef9c3"; fg = "#854d0e"; bd = "#fde047"; label = "Pending";
                                            }

                                            return (
                                              <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
                                                <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "10px", fontSize: "0.72rem", fontWeight: 700, background: bg, color: fg, border: `1px solid ${bd}` }}>
                                                  {label}
                                                </span>
                                                {Number(m.transferred_qty || 0) > 0 && (
                                                  <span style={{ fontSize: "0.68rem", color: "#0369a1", fontWeight: 600 }}>
                                                    Transferred: {m.transferred_qty}{m.transferred_to ? ` → ${m.transferred_to}` : ""}
                                                  </span>
                                                )}
                                                {Number(m.substituted_qty || 0) > 0 && (
                                                  <span style={{ fontSize: "0.68rem", color: "#7e22ce", fontWeight: 600 }}>
                                                    Sub Qty: {m.substituted_qty}
                                                  </span>
                                                )}
                                                {Number(m.deleted_qty || 0) > 0 && (
                                                  <span style={{ fontSize: "0.68rem", color: "#b91c1c", fontWeight: 600 }}>
                                                    Del Qty: {m.deleted_qty}
                                                  </span>
                                                )}
                                                {Array.isArray(m.pharmacy_bills) && m.pharmacy_bills.length > 0 && (
                                                  <div
                                                    style={{ display: "inline-flex", alignItems: "center", gap: "4px", marginTop: "2px" }}
                                                    title={m.pharmacy_bills.join(", ")}
                                                  >
                                                    <span style={{ fontSize: "0.68rem", color: "#0f766e", background: "#f0fdfa", border: "1px solid #ccfbf1", padding: "1px 6px", borderRadius: "4px", fontWeight: 600, whiteSpace: "nowrap" }}>
                                                      {m.pharmacy_bills[0]}
                                                    </span>
                                                    {m.pharmacy_bills.length > 1 && (
                                                      <span style={{ fontSize: "0.66rem", color: "#0369a1", background: "#e0f2fe", border: "1px solid #bae6fd", padding: "1px 5px", borderRadius: "4px", fontWeight: 700, whiteSpace: "nowrap", cursor: "help" }}>
                                                        +{m.pharmacy_bills.length - 1}
                                                      </span>
                                                    )}
                                                  </div>
                                                )}
                                              </div>
                                            );
                                          })()}
                                        </td>
                                      </tr>
                                    ))
                                  )}
                                </tbody>
                              </SubTable>

                              {/* Pharmacy Return Requests & Processing Status */}
                              {Array.isArray(req.pending_returns) && req.pending_returns.length > 0 && (
                                <div style={{ marginTop: "16px", background: "#ffffff", border: "1.5px solid #fed7aa", borderRadius: "8px", padding: "12px" }}>
                                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", borderBottom: "1px solid #ffedd5", paddingBottom: "6px" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 800, fontSize: "0.85rem", color: "#c2410c" }}>
                                      <span>↺ Ward Return Requests & Pharmacy Status ({req.pending_returns.length})</span>
                                    </div>
                                  </div>

                                  {req.pending_returns.map((ret, rIdx) => {
                                    const isApp = ret.status === "Approved";
                                    const isRej = ret.status === "Rejected";
                                    const retItems = Array.isArray(ret.items) ? ret.items : [];
                                    const reqDateStr = ret.requested_at ? new Date(ret.requested_at).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
                                    const procDateStr = ret.processed_at ? new Date(ret.processed_at).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";

                                    return (
                                      <div key={ret.return_request_id || rIdx} style={{ background: isApp ? "#f0fdf4" : isRej ? "#fef2f2" : "#fffbeb", border: `1px solid ${isApp ? "#bbf7d0" : isRej ? "#fecaca" : "#fef08a"}`, borderRadius: "6px", padding: "10px", marginBottom: rIdx < req.pending_returns.length - 1 ? "10px" : "0" }}>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "8px" }}>
                                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                                            <span style={{
                                              background: isApp ? "#dcfce7" : isRej ? "#fee2e2" : "#fef3c7",
                                              color: isApp ? "#15803d" : isRej ? "#b91c1c" : "#b45309",
                                              border: `1px solid ${isApp ? "#86efac" : isRej ? "#fca5a5" : "#fcd34d"}`,
                                              padding: "2px 8px",
                                              borderRadius: "4px",
                                              fontSize: "0.75rem",
                                              fontWeight: 800,
                                              display: "inline-flex",
                                              alignItems: "center",
                                              gap: "3px"
                                            }}>
                                              {isApp ? "✓ Return Approved" : isRej ? "✕ Return Rejected" : "⌛ Pending Pharmacy Approval"}
                                            </span>

                                            {ret.return_bill_no && (
                                              <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#15803d", background: "#ffffff", padding: "2px 8px", borderRadius: "4px", border: "1px solid #86efac" }}>
                                                Return Bill #{String(ret.return_bill_no || "").replace(/\//g, "")}
                                              </span>
                                            )}

                                            {reqDateStr && (
                                              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                                                Requested: {reqDateStr}
                                              </span>
                                            )}
                                          </div>

                                          {procDateStr && (
                                            <span style={{ fontSize: "0.75rem", color: isApp ? "#15803d" : "#b91c1c", fontWeight: 600 }}>
                                              Processed: {procDateStr} {ret.processed_by ? `(by User #${ret.processed_by})` : ""}
                                            </span>
                                          )}
                                        </div>

                                        {/* Returned Items mini-table */}
                                        <div style={{ overflowX: "auto" }}>
                                          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem", background: "#ffffff", borderRadius: "4px", overflow: "hidden" }}>
                                            <thead>
                                              <tr style={{ background: isApp ? "#dcfce7" : isRej ? "#fee2e2" : "#fef3c7", color: isApp ? "#166534" : isRej ? "#991b1b" : "#854d0e", textAlign: "left" }}>
                                                <th style={{ padding: "6px 8px", width: "30px", textAlign: "center" }}>#</th>
                                                <th style={{ padding: "6px 8px" }}>Returned Medicine</th>
                                                <th style={{ padding: "6px 8px" }}>Batch No</th>
                                                <th style={{ padding: "6px 8px", textAlign: "center" }}>Return Qty</th>
                                                <th style={{ padding: "6px 8px" }}>Reason</th>
                                                <th style={{ padding: "6px 8px", textAlign: "center" }}>Status</th>
                                              </tr>
                                            </thead>
                                            <tbody>
                                              {retItems.length === 0 ? (
                                                <tr>
                                                  <td colSpan="6" style={{ padding: "8px", textAlign: "center", color: "#94a3b8" }}>
                                                    No items recorded in this return request.
                                                  </td>
                                                </tr>
                                              ) : (
                                                retItems.map((rit, ritIdx) => (
                                                  <tr key={ritIdx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                                    <td style={{ padding: "6px 8px", textAlign: "center", color: "#94a3b8" }}>{ritIdx + 1}</td>
                                                    <td style={{ padding: "6px 8px", fontWeight: 700, color: "#0f172a" }}>
                                                      {rit.item_name || rit.name || `Item #${rit.item_id}`}
                                                    </td>
                                                    <td style={{ padding: "6px 8px", color: "#475569" }}>{rit.batch_number || "-"}</td>
                                                    <td style={{ padding: "6px 8px", textAlign: "center", fontWeight: 800, color: "#c2410c" }}>
                                                      {rit.return_qty || rit.returned_qty || rit.qty || 0}
                                                    </td>
                                                    <td style={{ padding: "6px 8px", color: "#64748b" }}>{rit.reason || "-"}</td>
                                                    <td style={{ padding: "6px 8px", textAlign: "center" }}>
                                                      <span style={{
                                                        fontSize: "0.7rem",
                                                        fontWeight: 700,
                                                        padding: "1px 6px",
                                                        borderRadius: "4px",
                                                        background: isApp ? "#dcfce7" : isRej ? "#fee2e2" : "#fef3c7",
                                                        color: isApp ? "#15803d" : isRej ? "#b91c1c" : "#b45309"
                                                      }}>
                                                        {ret.status || "Pending"}
                                                      </span>
                                                    </td>
                                                  </tr>
                                                ))
                                              )}
                                            </tbody>
                                          </table>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </SubTableWrapper>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </StyledTable>
        </div>
        <LegendContainer>
          <LegendItem color={colors.legPending}>Pending</LegendItem>
          <LegendItem color={colors.legSubstituted}>Substituted</LegendItem>
          <LegendItem color={colors.legBilled}>Billed</LegendItem>
          <LegendItem color={colors.legCancelled}>Cancelled</LegendItem>
          <LegendItem color={colors.legStopped}>Stopped</LegendItem>
          <LegendItem color={colors.legEmergency}>Emergency</LegendItem>
          <LegendItem color={colors.legInsurance}>Insurance Item</LegendItem>
          <LegendItem color={colors.legDischarge}>Discharge Med</LegendItem>
          <LegendItem color={colors.legRegular}>Regular Med</LegendItem>
        </LegendContainer>
      </div>



      {/* ─── Medicine Search Modal ────────────────────────────────────── */}
      {isSearchModalOpen && (
        <ModalOverlay style={{ zIndex: 2000 }} onClick={() => setIsSearchModalOpen(false)}>
          <ModalContainer
            style={{ width: "80%", height: "80%", maxWidth: "1000px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <Header>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <Title>Select Medicine ({billTypeName || "Pharmacy"})</Title>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, background: "rgba(255,255,255,0.2)", color: "#fff", padding: "3px 10px", borderRadius: "999px", border: "1px solid rgba(255,255,255,0.35)" }}>
                  Outlet: {pharmacyDept === "OLET001" ? "IP PHARMACY" : pharmacyDept === "OLET002" ? "OP PHARMACY" : pharmacyDept} ({pharmacyDept})
                </span>
              </div>
              <button onClick={() => setIsSearchModalOpen(false)}>×</button>
            </Header>
            <ContentBody>
              <div
                style={{ display: "flex", gap: "8px", marginBottom: "16px" }}
              >
                <StyledInput
                  style={{ flex: 1 }}
                  placeholder="Search medicine name (use ↑/↓ to navigate, Enter to select)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      if (searchResults.length > 0) {
                        setHighlightedMedicineIndex((prev) => (prev < searchResults.length - 1 ? prev + 1 : 0));
                      }
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      if (searchResults.length > 0) {
                        setHighlightedMedicineIndex((prev) => (prev <= 0 ? searchResults.length - 1 : prev - 1));
                      }
                    } else if (e.key === "Enter") {
                      e.preventDefault();
                      if (searchResults.length > 0 && highlightedMedicineIndex >= 0 && searchResults[highlightedMedicineIndex]) {
                        setSelectedDrug(searchResults[highlightedMedicineIndex]);
                        setIsSearchModalOpen(false);
                      } else {
                        handleMedicineSearch(searchQuery);
                      }
                    } else if (e.key === "Escape") {
                      setIsSearchModalOpen(false);
                    }
                  }}
                />
                <button
                  onClick={() => {
                    handleMedicineSearch(searchQuery);
                  }}
                  style={{
                    background: colors.primary,
                    color: "white",
                    padding: "0 16px",
                    borderRadius: "4px",
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "14px",
                  }}
                >
                  <Search size={16} /> Search
                </button>
              </div>

              {searchLoading ? (
                <div
                  style={{
                    padding: "40px",
                    textAlign: "center",
                    color: colors.primary,
                    fontWeight: 600,
                  }}
                >
                  <span style={{ display: "inline-block", animation: "spin 1s linear infinite", marginRight: "8px" }}>⏳</span>
                  Searching medicines in {billTypeName || "Pharmacy"}...
                </div>
              ) : searchResults.length > 0 ? (
                <div
                  style={{
                    overflowX: "auto",
                    border: `1px solid ${colors.border}`,
                    borderRadius: "8px",
                  }}
                >
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      fontSize: "0.9rem",
                    }}
                  >
                    <thead>
                      <tr
                        style={{ background: colors.headerBg, color: "#fff" }}
                      >
                        <th style={{ padding: "10px", textAlign: "left" }}>
                          Item Name
                        </th>
                        <th style={{ padding: "10px", textAlign: "left" }}>
                          Category
                        </th>
                        <th style={{ padding: "10px", textAlign: "right" }}>
                          MRP (₹)
                        </th>
                        <th style={{ padding: "10px", textAlign: "right" }}>
                          Overall Available Stock
                        </th>
                        <th style={{ padding: "10px", textAlign: "center" }}>
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody ref={medicineTableBodyRef}>
                      {Array.isArray(searchResults) && searchResults.map((item, idx) => (
                        <tr
                          key={idx}
                          style={{
                            borderBottom: `1px solid ${colors.border}`,
                            background: idx === highlightedMedicineIndex ? "#e6f9f3" : "transparent",
                            cursor: "pointer",
                            transition: "background 0.15s ease",
                          }}
                          onMouseEnter={() => setHighlightedMedicineIndex(idx)}
                          onClick={() => {
                            setSelectedDrug(item);
                            setIsSearchModalOpen(false);
                          }}
                        >
                          <td style={{ padding: "10px", fontWeight: idx === highlightedMedicineIndex ? 700 : 500, color: idx === highlightedMedicineIndex ? "#0d8a7a" : "inherit" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              <span>{item.name}</span>
                              {item.batch_count > 1 && (
                                <span style={{
                                  fontSize: "0.7rem",
                                  fontWeight: 700,
                                  background: "#f1f5f9",
                                  color: "#475569",
                                  border: "1px solid #cbd5e1",
                                  padding: "1px 6px",
                                  borderRadius: "4px"
                                }}>
                                  {item.batch_count} Batches
                                </span>
                              )}
                            </div>
                          </td>
                          <td style={{ padding: "10px", color: colors.textMuted }}>
                            {item.category || "-"}
                          </td>
                          <td style={{ padding: "10px", textAlign: "right" }}>
                            {Number(item.price).toFixed(2)}
                          </td>
                          <td style={{ padding: "10px", textAlign: "right", fontWeight: 700 }}>
                            <span style={{
                              display: "inline-block",
                              padding: "2px 8px",
                              borderRadius: "6px",
                              background: item.total_stock > 0 ? "#e6f9f3" : "#fee2e2",
                              color: item.total_stock > 0 ? "#0d8a7a" : "#dc2626",
                              border: `1px solid ${item.total_stock > 0 ? "#a7f3d0" : "#fca5a5"}`
                            }}>
                              {item.total_stock}
                            </span>
                          </td>
                          <td style={{ padding: "10px", textAlign: "center" }}>
                            <button
                              style={{
                                background: idx === highlightedMedicineIndex ? "#0d8a7a" : colors.primary,
                                color: "white",
                                border: "none",
                                padding: "6px 14px",
                                borderRadius: "4px",
                                cursor: "pointer",
                                fontWeight: 700,
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDrug(item);
                                setIsSearchModalOpen(false);
                              }}
                            >
                              Select
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div
                  style={{
                    padding: "40px",
                    textAlign: "center",
                    color: colors.textMuted,
                  }}
                >
                  No stock found matching your search in {billTypeName || "Pharmacy"}.
                </div>
              )}
            </ContentBody>
          </ModalContainer>
        </ModalOverlay>
      )}
      {showDosageModal && (
        <div
          onClick={() => setShowDosageModal(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1100,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "white",
              padding: "24px",
              borderRadius: "8px",
              width: "400px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "16px",
              }}
            >
              <h3 style={{ margin: 0 }}>Add New Dosage</h3>
              <X
                size={20}
                style={{ cursor: "pointer" }}
                onClick={() => setShowDosageModal(false)}
              />
            </div>
            <div style={{ marginBottom: "16px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "bold",
                }}
              >
                Dosage Name (e.g. 1-1-1)
              </label>
              <input
                value={newDosageName}
                onChange={(e) => setNewDosageName(e.target.value)}
                placeholder="Enter dosage..."
                style={{
                  width: "100%",
                  padding: "8px",
                  borderRadius: "4px",
                  border: "1px solid #ccc",
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                gap: "8px",
                justifyContent: "flex-end",
              }}
            >
              <button
                onClick={() => setShowDosageModal(false)}
                style={{
                  padding: "8px 16px",
                  borderRadius: "4px",
                  border: "1px solid #ccc",
                  background: "none",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveDosage}
                style={{
                  background: colors.primary,
                  color: "white",
                  padding: "8px 16px",
                  borderRadius: "4px",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Save Dosage
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ─── Return Medicine Modal ────────────────────────────────────── */}
      {isReturnModalOpen && selectedReturnReq && (
        <ModalOverlay style={{ zIndex: 2000 }} onClick={() => setIsReturnModalOpen(false)}>
          <ModalContainer
            style={{ width: "min(96vw, 960px)", maxHeight: "90vh", borderRadius: "18px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <Header style={{ background: "linear-gradient(135deg, #0d8a7a 0%, #0f766e 100%)" }}>
              <Title>Return Medicine</Title>
              <button onClick={() => setIsReturnModalOpen(false)}>×</button>
            </Header>
            <ContentBody style={{ overflowY: "auto" }}>
              <div style={{ marginBottom: "16px", background: "#fff8e1", padding: "12px 16px", borderRadius: "8px", borderLeft: `4px solid ${colors.orange}`, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "8px", fontSize: "0.86rem" }}>
                <div><strong>Request No:</strong> {selectedReturnReq.request_no || "-"}</div>
                <div><strong>Bill No(s):</strong> {Array.isArray(selectedReturnReq.pharmacy_bills) && selectedReturnReq.pharmacy_bills.length > 0 ? selectedReturnReq.pharmacy_bills.join(", ") : (selectedReturnReq.bill_no || selectedReturnReq.Bill_id || "-")}</div>
                <div><strong>Request Date:</strong> {selectedReturnReq.reqDate} {selectedReturnReq.reqTime}</div>
                <div><strong>Doctor:</strong> {selectedReturnReq.doctorName || selectedReturnReq.doctor || "-"}</div>
              </div>
              <div style={{ overflowX: "auto" }}>
                <StyledTable>
                  <thead>
                    <tr>
                      <th>Medicine Name</th>
                      <th>Batch &amp; Expiry</th>
                      <th style={{ textAlign: "center" }}>Billed / Disp. Qty</th>
                      <th style={{ textAlign: "center" }}>MRP / Rate</th>
                      <th style={{ textAlign: "center" }}>Return Qty</th>
                      <th>Reason for Return</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const returnableList = (selectedReturnReq.medicines || []).filter(isReturnableMedicine);
                      if (returnableList.length === 0) {
                        return (
                          <tr>
                            <td colSpan={6} style={{ textAlign: "center", padding: "24px", color: "#64748b", fontSize: "0.85rem" }}>
                              No returnable dispatched medicines remaining for this request.
                            </td>
                          </tr>
                        );
                      }
                      return returnableList.map((m, idx) => {
                      const key = `${m.item_id}_${m.batch_number}`;
                      const returnState = returnItems[key] || {};
                      const dispQty = Number(m.dispatched_qty ?? m.quantity ?? 0);
                      const alreadyRet = Number(m.returned_qty || 0);
                      const maxRet = Number(m.returnable_qty ?? Math.max(0, dispQty - alreadyRet));
                      const billBadges = Array.isArray(m.pharmacy_bills) && m.pharmacy_bills.length > 0 ? m.pharmacy_bills : [];
                      return (
                        <tr key={idx}>
                          <td>
                            <div style={{ fontWeight: 700, color: "#0f172a" }}>{m.item_name || m.name || `(ID: ${m.item_id})`}</div>
                            {billBadges.length > 0 && (
                              <div style={{ fontSize: "0.72rem", color: "#0f766e", fontWeight: 600, marginTop: "2px" }}>
                                Bills: {billBadges.join(", ")}
                              </div>
                            )}
                          </td>
                          <td>
                            {Array.isArray(m.billed_batches) && m.billed_batches.length > 0 ? (
                              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                {m.billed_batches.map((bb, bIdx) => (
                                  <div key={bIdx} style={{ fontSize: "0.78rem", color: "#334155" }}>
                                    <strong>{bb.batch_number || "-"}</strong>
                                    {bb.expiry_date ? ` (Exp: ${bb.expiry_date})` : ""}
                                    {bb.bill_no ? ` · ${bb.bill_no} (${bb.billed_qty})` : ""}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span style={{ fontSize: "0.8rem", color: "#475569" }}>
                                {m.batch_number || "-"}
                                {m.expiry_date ? ` (Exp: ${m.expiry_date})` : ""}
                              </span>
                            )}
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <div style={{ fontWeight: 700, color: "#0284c7" }}>{dispQty}</div>
                            {alreadyRet > 0 && (
                              <div style={{ fontSize: "0.72rem", color: "#d97706", fontWeight: 600 }}>
                                Ret: {alreadyRet} · Max: {maxRet}
                              </div>
                            )}
                          </td>
                          <td style={{ textAlign: "center", fontWeight: 600, color: "#334155" }}>
                            {Number(m.mrp || m.price || 0) > 0 ? `₹${Number(m.mrp || m.price).toFixed(2)}` : "-"}
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <StyledInput
                              type="number"
                              min="0"
                              max={maxRet}
                              disabled={maxRet <= 0}
                              value={returnState.qty || ""}
                              onChange={(e) => handleReturnChange(key, "qty", e.target.value)}
                              placeholder="0"
                              style={{ width: "84px", textAlign: "center", fontWeight: 700, border: "1.5px solid #cbd5e1" }}
                            />
                          </td>
                          <td>
                            <StyledInput
                              type="text"
                              disabled={maxRet <= 0}
                              value={returnState.reason || ""}
                              onChange={(e) => handleReturnChange(key, "reason", e.target.value)}
                              placeholder="Enter return reason..."
                              style={{ width: "100%", border: "1.5px solid #cbd5e1" }}
                            />
                          </td>
                        </tr>
                      );
                      });
                    })()}
                  </tbody>
                </StyledTable>
              </div>
            </ContentBody>
            <div style={{ padding: "16px", borderTop: "1px solid #CFD8DC", display: "flex", justifyContent: "flex-end", gap: "12px", background: "#f5f7f8" }}>
              <CancelBtn onClick={() => setIsReturnModalOpen(false)}>Cancel</CancelBtn>
              <RequestBtn
                onClick={handleReturnSubmit}
                disabled={returnSaving}
                style={{ background: returnSaving ? "#ccc" : colors.orange }}
              >
                {returnSaving ? "Processing..." : "Submit Return"}
              </RequestBtn>
            </div>
          </ModalContainer>
        </ModalOverlay>
      )}

      {/* Package Selection Modal */}
      {isPackageModalOpen && (
        <ModalOverlay style={{ zIndex: 2000 }} onClick={() => setIsPackageModalOpen(false)}>
          <ModalContainer
            style={{ width: "90%", maxWidth: "700px", height: "70vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <ModalHeader $bg="#136A63">
              <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.25rem' }}>🎁</span>
                <h3 style={{ color: "#fff", margin: 0 }}>Select Medicine Package</h3>
              </div>
              <CloseButton onClick={() => setIsPackageModalOpen(false)} style={{ color: "rgba(255,255,255,0.8)", background: 'transparent' }}>
                ✕
              </CloseButton>
            </ModalHeader>
            <div style={{ flex: 1, overflowY: "auto", padding: "20px", background: colors.background }}>
              {/* Package Search Input */}
              <div style={{ marginBottom: "16px", position: "relative" }}>
                <StyledInput
                  type="text"
                  placeholder="Search package by name..."
                  value={packageSearch}
                  onChange={(e) => setPackageSearch(e.target.value)}
                  style={{
                    paddingLeft: "36px",
                    borderRadius: "8px",
                    border: `1px solid ${colors.border}`,
                    background: "white",
                    width: "100%",
                    boxSizing: "border-box"
                  }}
                />
                <Search
                  size={16}
                  style={{
                    position: "absolute",
                    left: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: colors.textMuted
                  }}
                />
              </div>

              {packageLoading ? (
                <div style={{ textAlign: "center", padding: "40px", color: colors.textMuted }}>
                  Loading packages...
                </div>
              ) : filteredPackages.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px", color: colors.textMuted }}>
                  No medicine packages found.
                </div>
              ) : (
                <div style={{ display: "grid", gap: "12px" }}>
                  {filteredPackages.map((pkg) => (
                    <div
                      key={pkg.medPackage_id}
                      onClick={() => handleSelectPackage(pkg)}
                      style={{
                        padding: "16px",
                        background: "white",
                        border: `1px solid ${colors.border}`,
                        borderRadius: "12px",
                        cursor: "pointer",
                        transition: "all 0.2s",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = colors.primary;
                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(13, 148, 136, 0.08)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = colors.border;
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, color: colors.textMain, fontSize: "0.95rem" }}>
                          {pkg.medPackage_name}
                        </div>
                        <div style={{ fontSize: "0.8rem", color: colors.textMuted, marginTop: "4px" }}>
                          {(pkg.items || []).map(it => `${it.item_name} (x${it.qty})`).join(", ")}
                        </div>
                      </div>
                      <span style={{ fontSize: "0.8rem", color: colors.primary, fontWeight: 700 }}>
                        Select →
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </ModalContainer>
        </ModalOverlay>
      )}
    </>
  );
};

export default MedicineWardRequest;
