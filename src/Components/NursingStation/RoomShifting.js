import { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import styled, { keyframes, css } from "styled-components";
import { toast } from "react-toastify";

import {
  PageWrapper,
  Container,
  ModalOverlay,
  ModalContainer,
  ModalHeader,
  ModalTitle,
  CloseButton,
  ModalBody,
} from "../GlobalStyles";
import apiRequest from "../../Auth/apiRequest";
import PatientSearchModal from "../Common/PatientSearchModal";
import OccupiedBedDetailModal from "./OccupiedBedDetailModal";
import BedSelectionModal, { RoomSummaryCardBody, RoomPaginationBar, groupRoomsList, sortRoomsByFloorOrder, isPrivateRoom } from "../Rooms/BedSelectionModal";
import { AdmittedPatientsPanel, AdmittedPatientSummaryCard } from "./AdmittedPatientsPanel";

// ─── Design Tokens ─────────────────────────────────────────────────────────────
const T = {
  primary:    "#0d9488",
  primaryLt:  "#f0fdfa",
  primaryMd:  "#99f6e4",
  danger:     "#ef4444",
  warn:       "#f59e0b",
  purple:     "#a855f7",
  purpleLt:   "#fdf4ff",
  gray50:     "#f9fafb",
  gray100:    "#f3f4f6",
  gray200:    "#e5e7eb",
  gray400:    "#9ca3af",
  gray500:    "#6b7280",
  gray700:    "#374151",
  gray900:    "#111827",
  white:      "#ffffff",
  radius:     "8px",
  radiusSm:   "6px",
  shadow:     "0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)",
  shadowMd:   "0 4px 12px rgba(0,0,0,0.08)",
  font:       "'DM Sans', 'Segoe UI', sans-serif",
};

// ─── Animations ───────────────────────────────────────────────────────────────
const fadeIn   = keyframes`from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}`;
const pulse    = keyframes`0%,100%{opacity:1}50%{opacity:.4}`;
const slideUp  = keyframes`from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}`;

// ─── Layout ────────────────────────────────────────────────────────────────────
const Card = styled.div`
  background: ${T.white};
  border: 1px solid ${T.gray200};
  border-radius: 12px;
  padding: 20px 24px;
  margin-bottom: 16px;
  box-shadow: ${T.shadow};
  animation: ${fadeIn} .3s ease both;
`;

const PageHeader = styled.div`
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
  color: white;
  padding: 14px 20px;
  border-radius: 8px 8px 0 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`;
const PageTitle = styled.h1`
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
`;
const PageSubtitle = styled.p`
  margin: 2px 0 0;
  font-size: 0.75rem;
  opacity: 0.85;
  color: #fff;
`;

const CardTitle = styled.div`
  font-size: .7rem;
  font-weight: 700;
  color: ${T.primary};
  text-transform: uppercase;
  letter-spacing: .08em;
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  &::after {
    content: "";
    flex: 1;
    height: 1px;
    background: ${T.gray200};
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
`;

// ─── Field ─────────────────────────────────────────────────────────────────────
const FieldLabel = styled.label`
  display: block;
  font-size: .7rem;
  font-weight: 600;
  color: ${T.gray500};
  margin-bottom: 4px;
  letter-spacing: .02em;
`;

const FieldNote = styled.span`
  font-size: .6rem;
  font-weight: 600;
  color: ${T.purple};
  margin-left: 5px;
`;

// ─── Input with optional icon inside ──────────────────────────────────────────
const InputWrap = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const StyledInput = styled.input`
  width: 100%;
  height: 36px;
  padding: 0 ${p => p.hasBtn ? '36px' : '10px'} 0 10px;
  font-size: .82rem;
  font-family: ${T.font};
  color: ${T.gray900};
  background: ${p => p.readOnly ? T.gray50 : T.white};
  border: 1.5px solid ${T.gray200};
  border-radius: ${T.radiusSm};
  outline: none;
  box-sizing: border-box;
  transition: border-color .15s, box-shadow .15s;
  cursor: ${p => p.readOnly ? 'default' : 'text'};

  &:focus {
    border-color: ${T.primary};
    box-shadow: 0 0 0 3px rgba(13,148,136,.1);
  }

  &::placeholder {
    color: ${T.gray400};
    font-size: .78rem;
  }

  &:disabled {
    background: ${T.gray100};
    color: ${T.gray400};
    cursor: not-allowed;
  }
`;

const SearchIconBtn = styled.button`
  position: absolute;
  right: 0;
  top: 0;
  height: 36px;
  width: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-left: 1.5px solid ${T.gray200};
  border-radius: 0 ${T.radiusSm} ${T.radiusSm} 0;
  color: ${p => p.disabled ? T.gray400 : T.primary};
  cursor: ${p => p.disabled ? 'not-allowed' : 'pointer'};
  font-size: .9rem;
  transition: background .15s, color .15s;
  flex-shrink: 0;

  &:hover:not(:disabled) {
    background: ${T.primaryLt};
    color: ${T.primary};
  }
`;

// Input + optional search button
const Field = ({ label, note, value, onChange, onKeyDown, onSearch, readOnly, disabled, placeholder, type = "text", fullWidth }) => (
  <div style={{ gridColumn: fullWidth ? '1 / -1' : undefined }}>
    <FieldLabel>
      {label}
      {note && <FieldNote>{note}</FieldNote>}
    </FieldLabel>
    <InputWrap>
      <StyledInput
        type={type}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        readOnly={readOnly}
        disabled={disabled}
        placeholder={placeholder}
        hasBtn={!!onSearch}
      />
      {onSearch && (
        <SearchIconBtn type="button" onClick={onSearch} disabled={disabled} title="Search">
          🔍
        </SearchIconBtn>
      )}
    </InputWrap>
  </div>
);

// ─── Banners ──────────────────────────────────────────────────────────────────
const Banner = styled.div`
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: ${T.radiusSm};
  font-size: .8rem;
  font-weight: 600;
  border: 1.5px solid ${p => p.variant === 'purple' ? '#d8b4fe' : '#fcd34d'};
  background: ${p => p.variant === 'purple' ? T.purpleLt : '#fffbeb'};
  color: ${p => p.variant === 'purple' ? '#6b21a8' : '#92400e'};
  animation: ${fadeIn} .3s ease;
`;

// ─── Buttons ─────────────────────────────────────────────────────────────────
const Btn = styled.button`
  height: 36px;
  padding: 0 18px;
  font-size: .82rem;
  font-weight: 600;
  font-family: ${T.font};
  border-radius: ${T.radiusSm};
  border: 1.5px solid ${p => p.secondary ? T.gray200 : 'transparent'};
  background: ${p => p.secondary ? T.white : T.primary};
  color: ${p => p.secondary ? T.gray700 : T.white};
  cursor: ${p => p.disabled ? 'not-allowed' : 'pointer'};
  opacity: ${p => p.disabled ? .5 : 1};
  transition: all .15s;
  display: inline-flex;
  align-items: center;
  gap: 6px;

  &:hover:not(:disabled) {
    background: ${p => p.secondary ? T.gray50 : '#0b7a70'};
    border-color: ${p => p.secondary ? T.gray200 : 'transparent'};
  }
`;

const BtnRow = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 4px;
`;

// ─── Status badge ─────────────────────────────────────────────────────────────
const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  font-size: .68rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 20px;
  color: #fff;
  background: ${p =>
    p.s === 'available'   ? '#22c55e' :
    p.s === 'occupied'    ? '#ef4444' :
    p.s === 'not cleaned' ? '#f59e0b' :
    p.s === 'booked'      ? '#a855f7' :
    p.s === 'reserved'    ? '#a855f7' :
    p.s === 'maintenance' ? '#6b7280' :
    p.s === 'partial'     ? '#3b82f6' :
    p.s === 'active'      ? '#22c55e' :
                            '#9ca3af'};
`;

// ─── Table ────────────────────────────────────────────────────────────────────
const Pager = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  border-top: 1px solid ${T.gray200};
  font-size: 0.8rem;
  color: ${T.gray500};
  flex-wrap: wrap;
  gap: 8px;
  background: #fff;
  border-radius: 0 0 ${T.radius} ${T.radius};
`;

const PageBtn = styled.button`
  height: 32px;
  min-width: 32px;
  padding: 0 10px;
  font-size: 0.8rem;
  font-weight: 600;
  border: 1px solid ${p => p.active ? T.primary : T.gray200};
  border-radius: ${T.radiusSm};
  background: ${p => p.active ? T.primary : "#fff"};
  color: ${p => p.active ? "#fff" : T.gray700};
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  &:hover:not(:disabled) {
    background: ${p => p.active ? "#0f766e" : T.gray100};
  }
`;

const getPaginationItems = (currentPage, total) => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "...", total];
  }
  if (currentPage >= total - 3) {
    return [1, "...", total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", total];
};

const TableWrap = styled.div`
  overflow-x: auto;
  border: 1px solid ${T.gray200};
  border-radius: ${T.radius};
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: .78rem;
`;

const Th = styled.th`
  text-align: left;
  padding: 10px 12px;
  font-size: .68rem;
  font-weight: 700;
  color: ${T.gray500};
  text-transform: uppercase;
  letter-spacing: .06em;
  background: ${T.gray50};
  border-bottom: 1px solid ${T.gray200};
  white-space: nowrap;
`;

const Td = styled.td`
  padding: 10px 12px;
  color: ${T.gray700};
  border-bottom: 1px solid ${T.gray100};
  vertical-align: middle;
`;

const Tr = styled.tr`
  transition: background .1s;
  &:hover { background: ${T.gray50}; }
  &:hover > td { background: ${T.gray50} !important; }
  &:last-child td { border-bottom: none; }
`;

const StickyTh = styled(Th)`
  position: sticky;
  left: ${p => p.$left || "0px"};
  z-index: 10;
  background: ${T.gray50};
  ${p => p.$shadow && `box-shadow: 3px 0 6px -2px rgba(0,0,0,0.12); border-right: 1px solid ${T.gray200};`}
`;

const StickyTd = styled(Td)`
  position: sticky;
  left: ${p => p.$left || "0px"};
  z-index: 5;
  background: ${p => p.$bg || "#ffffff"};
  ${p => p.$shadow && `box-shadow: 3px 0 6px -2px rgba(0,0,0,0.12); border-right: 1px solid ${T.gray200};`}
`;

const StickyRightTh = styled(Th)`
  position: sticky;
  right: ${p => p.$right || "0px"};
  z-index: 10;
  background: ${T.gray50};
  box-shadow: -3px 0 6px -2px rgba(0,0,0,0.12);
  border-left: 1px solid ${T.gray200};
`;

const StickyRightTd = styled(Td)`
  position: sticky;
  right: ${p => p.$right || "0px"};
  z-index: 5;
  background: ${p => p.$bg || "#ffffff"};
  box-shadow: -3px 0 6px -2px rgba(0,0,0,0.12);
  border-left: 1px solid ${T.gray200};
`;

const ActionBtn = styled.button`
  background: none;
  border: 1px solid ${T.gray200};
  color: ${T.gray500};
  border-radius: 4px;
  padding: 3px 8px;
  font-size: .72rem;
  cursor: pointer;
  transition: all .12s;
  &:hover { background: ${T.gray50}; border-color: ${T.primary}; color: ${T.primary}; }
`;

// ─── Room Picker Styled Components ────────────────────────────────────────────
const RMC = styled(ModalContainer)`width: 96vw; max-width: 1400px; max-height: 94vh;`;
const RMB = styled(ModalBody)`background: ${T.gray50}; padding: 10px 14px;`;

const FBR = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 14px;
  align-items: flex-end;
  width: 100%;
  box-sizing: border-box;
  background: ${T.white};
  border: 1px solid ${T.gray200};
  border-radius: ${T.radiusSm};
  padding: 10px 12px;
`;

const FFR = styled.div`display: flex; flex-direction: column; gap: 3px; flex: 1 1 140px; min-width: 120px;`;
const FLR = styled.label`font-size: .68rem; font-weight: 700; color: ${T.gray500}; text-transform: uppercase; letter-spacing: .04em;`;

const FIR = styled.input`
  height: 32px;
  padding: 0 8px;
  font-size: .78rem;
  border: 1.5px solid ${T.gray200};
  border-radius: ${T.radiusSm};
  background: ${T.white};
  outline: none;
  width: 100%;
  box-sizing: border-box;
  font-family: ${T.font};
  &:focus { border-color: ${T.primary}; box-shadow: 0 0 0 3px rgba(13,148,136,.1); }
`;

const FSelR = styled.select`
  height: 32px;
  padding: 0 8px;
  font-size: .78rem;
  border: 1.5px solid ${T.gray200};
  border-radius: ${T.radiusSm};
  background: ${T.white};
  outline: none;
  width: 100%;
  box-sizing: border-box;
  font-family: ${T.font};
  cursor: pointer;
  &:focus { border-color: ${T.primary}; box-shadow: 0 0 0 3px rgba(13,148,136,.1); }
`;

const FBR2 = styled.button`
  height: 32px;
  padding: 0 14px;
  font-size: .78rem;
  font-weight: 600;
  border-radius: ${T.radiusSm};
  border: none;
  cursor: pointer;
  background: ${p => p.clear ? T.gray500 : T.primary};
  color: #fff;
  align-self: flex-end;
  transition: opacity .12s;
  &:hover { opacity: .88; }
`;

const LBar = styled.div`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 14px;
  padding: 8px 12px;
  background: ${T.white};
  border: 1px solid ${T.gray200};
  border-radius: ${T.radiusSm};
`;
const LI = styled.div`display: flex; align-items: center; gap: 5px; font-size: .72rem; font-weight: 500; color: ${T.gray500};`;
const LD = styled.span`display: inline-block; width: 10px; height: 10px; border-radius: 3px; background: ${p => p.c}; flex-shrink: 0;`;

const BS2 = styled.div`
  background: ${T.white};
  border: 1px solid ${T.gray200};
  border-radius: ${T.radius};
  margin-bottom: 12px;
  overflow: hidden;
  animation: ${slideUp} .22s ease both;
  animation-delay: ${p => p.i * 40}ms;
`;
const BH2 = styled.div`padding: 8px 14px; background: ${T.primaryLt}; border-bottom: 1px solid ${T.gray200}; font-size: .8rem; font-weight: 700; color: ${T.primary};`;
const FG2 = styled.div`padding: 12px 14px;`;
const FL2 = styled.div`font-size: .68rem; font-weight: 700; color: ${T.gray500}; text-transform: uppercase; letter-spacing: .06em; margin-bottom: 10px; display: flex; align-items: center; gap: 6px; &::after { content: ""; flex: 1; height: 1px; background: ${T.gray200}; }`;
const BedMiniSVG = ({ color = "#64748b", size = 16 }) => (
  <svg width={size} height={Math.round(size * 0.7)} viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <path d="M1 14V3C1 2.45 1.45 2 2 2C2.55 2 3 2.45 3 3V9H13V5C13 4.45 13.45 4 14 4H22C22.55 4 23 4.45 23 5V14" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M1 10H23" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M5 6C5 5.45 5.45 5 6 5H8C8.55 5 9 5.45 9 6C9 6.55 8.55 7 8 7H6C5.45 7 5 6.55 5 6Z" fill={color} />
    <path d="M2 14V16M22 14V16" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const RG2 = styled.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 7px;
  margin-bottom: 4px;
  @media (max-width: 1100px) { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  @media (max-width: 820px) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
`;

const RC = styled.div`
  border: 1.5px solid ${p => p.hasOccupied ? "#fca5a5" : "#e2e8f0"};
  border-radius: 7px;
  overflow: hidden;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
  transition: all 0.14s ease;
  display: flex;
  flex-direction: column;
  &:hover {
    border-color: ${p => p.hasOccupied ? "#ef4444" : "#0d9488"};
    box-shadow: 0 3px 10px rgba(0,0,0,0.08);
  }
`;

const RCT = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 8px;
  background: ${p => p.hasOccupied ? "#fff5f5" : "#f8fafc"};
  border-bottom: 1px solid ${p => p.hasOccupied ? "#fee2e2" : "#e2e8f0"};
`;

const RNum = styled.span`
  font-size: 0.78rem;
  font-weight: 800;
  color: #0f172a;
`;

const CategoryTag = styled.span`
  font-size: 0.58rem;
  font-weight: 700;
  color: #64748b;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  padding: 1px 5px;
  border-radius: 4px;
  text-transform: uppercase;
  max-width: 95px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const BedCountPill = styled.span`
  font-size: 0.58rem;
  font-weight: 800;
  padding: 1px 5px;
  border-radius: 10px;
  background: ${p => p.available > 0 ? "#dcfce7" : "#fee2e2"};
  color: ${p => p.available > 0 ? "#15803d" : "#b91c1c"};
`;

const BRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
  gap: 5px;
  padding: 6px 8px;
`;

const BC = styled.button`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 4px 3px;
  min-height: 50px;
  height: auto;
  border-radius: 5px;
  border: 1.5px solid ${p => p.cfg?.border || "#cbd5e1"};
  background: ${p => p.cfg?.light || "#f1f5f9"};
  cursor: ${p => (p.isAv || p.isOcc || p.hasPatient) ? "pointer" : "not-allowed"};
  opacity: ${p => p.isAv ? 1 : (p.isOcc || p.hasPatient) ? 0.95 : 0.65};
  transition: all 0.12s ease;
  outline: none;
  user-select: none;
  box-sizing: border-box;

  ${p => p.isAv && css`
    &:hover {
      transform: scale(1.05);
      border-color: ${p.cfg?.color || "#16a34a"};
      box-shadow: 0 2px 8px rgba(22, 163, 74, 0.25);
    }
  `}

  ${p => (p.isOcc || p.hasPatient) && css`
    &:hover {
      transform: scale(1.04);
      border-color: ${p.cfg?.color || "#dc2626"};
      box-shadow: 0 2px 8px rgba(220, 38, 38, 0.22);
    }
  `}
`;

const Skel = styled.div`height: 100px; border-radius: 7px; background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%); background-size: 200% 100%; animation: ${pulse} 1.4s ease-in-out infinite;`;
const NR = styled.div`text-align: center; padding: 30px; color: ${T.gray400}; font-size: .82rem;`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getRoomStatus = beds => {
  if (!beds?.length) return "available";
  const s = beds.map(b => (b.status || ""));
  if (s.every(x => x === "Maintenance"))             return "maintenance";
  if (s.every(x => x === "Occupied"))                return "occupied";
  if (s.every(x => x === "Reserved"))                return "reserved";
  if (s.every(x => x === "Available - Not Cleaned")) return "not cleaned";
  // mixed occupied + available/not-cleaned → partial
  if (s.some(x => x === "Occupied") && s.some(x => x === "Available" || x === "Available - Not Cleaned")) return "partial";
  if (s.some(x => x === "Occupied"))                 return "partial";
  if (s.some(x => x === "Reserved"))                 return "reserved";
  if (s.some(x => x === "Available - Not Cleaned"))  return "not cleaned";
  return "available";
};

const isBedSelectable = bed => bed.status === "Available";

const formatDuration = (start, end) => {
  if (!start) return "-";
  const s = new Date(start), e = end ? new Date(end) : new Date();
  const ms = e - s;
  if (isNaN(ms) || ms < 0) return "-";
  const days = Math.floor(ms / 86400000), hours = Math.floor((ms % 86400000) / 3600000), mins = Math.floor((ms % 3600000) / 60000);
  if (days > 0)  return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
};

const buildAddress = ({ area, city, state, zipcode } = {}) =>
  [area, city, state, zipcode].filter(Boolean).join(", ");

// ─── Bed Modal ────────────────────────────────────────────────────────────────
const BedModal = ({ room, onClose, onSelect, onViewOccupant }) => {
  if (!room) return null;
  return (
    <ModalOverlay onClick={onClose}>
      <ModalContainer onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
        <ModalHeader>
          <ModalTitle>Select Bed — Room {room.room_number}</ModalTitle>
          <CloseButton onClick={onClose}>×</CloseButton>
        </ModalHeader>
        <ModalBody>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, padding: 12 }}>
            {(room.beds || []).map((bed, i) => {
              const avail = isBedSelectable(bed);
              const pName = bed.patient?.patientname || bed.patient?.name || "";
              const isOcc = (bed.status || "").toLowerCase() === "occupied" || Boolean(pName);
              return (
                <BC key={i} bs={bed.status} disabled={!avail && !isOcc}
                  isAv={avail} isOcc={isOcc} hasPatient={Boolean(pName)}
                  style={{ minWidth: 72, minHeight: 46, fontSize: ".82rem", flex: "1 1 72px" }}
                  title={avail ? `✅ Bed ${bed.bed_number} — Available` : isOcc ? `🛏️ Bed ${bed.bed_number} — Occupied by ${pName || "Patient"} (Click to view)` : `Bed ${bed.bed_number} (${bed.status})`}
                  onClick={() => {
                    if (avail) {
                      onSelect(bed.bed_number, room);
                    } else if (isOcc && onViewOccupant) {
                      onViewOccupant({ bed, room });
                    }
                  }}>
                  {bed.bed_number}<br />
                  <span style={{ fontSize: ".6rem", opacity: .85 }}>
                    {pName ? `👤 ${pName.split(" ")[0]}` : bed.status}
                  </span>
                </BC>
              );
            })}
            {(!room.beds || room.beds.length === 0) && <NR>No beds configured.</NR>}
          </div>
        </ModalBody>
      </ModalContainer>
    </ModalOverlay>
  );
};

// ─── Room Picker Modal ────────────────────────────────────────────────────────
const RoomPickerModal = ({ title, onClose, onSelect, baseUrl }) => {
  const [allRooms, setAllRooms] = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [showBed,  setShowBed]  = useState(false);
  const [selRoom,  setSelRoom]  = useState(null);
  const [occupiedBedDetail, setOccupiedBedDetail] = useState(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [filter,   setFilter]   = useState({ room_number: "", block: "", category: "", nursing_station: "" });
  const [roomPage, setRoomPage] = useState(1);
  const [roomPageSize, setRoomPageSize] = useState(15);

  const fetchRooms = async (fo = {}) => {
    setLoading(true);
    try {
      const f = { ...filter, ...fo };
      const p = new URLSearchParams();
      if (f.room_number) p.append("room_number", f.room_number);
      if (f.block && f.block !== "ALL") p.append("block", f.block);
      if (f.category && f.category !== "ALL") p.append("room_category", f.category);
      if (f.nursing_station && f.nursing_station !== "ALL") p.append("nursing_station", f.nursing_station);
      const res = await apiRequest(
        `${baseUrl}admission-room-search/${p.toString() ? `?${p}` : ""}`,
        "GET"
      );
      const rooms = Array.isArray(res)
        ? res
        : Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.data)
        ? res.data
        : [];
      setAllRooms(rooms);
    } catch (err) {
      console.error("fetchRooms error:", err);
      setAllRooms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRooms(); }, []);

  const roomFilterOptions = useMemo(() => {
    const blocks = new Set();
    const categories = new Set();
    const stations = new Set();
    allRooms.forEach(r => {
      if (r.block) blocks.add(r.block);
      const cat = r.room_category || r.room_type;
      if (cat) categories.add(cat);
      if (r.nursing_station) stations.add(r.nursing_station);
    });
    return {
      blocks: Array.from(blocks).sort(),
      categories: Array.from(categories).sort(),
      stations: Array.from(stations).sort(),
    };
  }, [allRooms]);

  useEffect(() => {
    setRoomPage(1);
  }, [filter, statusFilter]);

  const filteredRoomsList = useMemo(() => {
    const filtered = allRooms
      .filter(r => {
        if (filter.block && filter.block !== "ALL" && String(r.block || "").toLowerCase() !== filter.block.toLowerCase()) return false;
        if (filter.category && filter.category !== "ALL") {
          const cat = String(r.room_category || r.room_type || "");
          if (cat.toLowerCase() !== filter.category.toLowerCase()) return false;
        }
        if (filter.nursing_station && filter.nursing_station !== "ALL") {
          const st = String(r.nursing_station || "");
          if (st.toLowerCase() !== filter.nursing_station.toLowerCase()) return false;
        }
        if (filter.room_number && !String(r.room_number || "").toLowerCase().includes(filter.room_number.toLowerCase())) return false;
        return true;
      })
      .map(r => {
        const beds = (r.beds || []).filter(b => {
          if (statusFilter === "ALL") return true;
          const bs = (b.status || b.bed_status || "").toLowerCase();
          if (statusFilter === "Available") return bs === "available";
          if (statusFilter === "Occupied") return bs === "occupied";
          if (statusFilter === "Not Cleaned") return bs.includes("clean");
          if (statusFilter === "Reserved") return bs === "reserved" || bs === "booked";
          if (statusFilter === "Maintenance") return bs === "maintenance" || bs === "blocked";
          return true;
        });
        return { ...r, filteredBeds: beds };
      })
      .filter(r => statusFilter === "ALL" || r.filteredBeds.length > 0);
    return sortRoomsByFloorOrder(filtered);
  }, [allRooms, filter, statusFilter]);

  const totalRoomPages = Math.max(1, Math.ceil(filteredRoomsList.length / roomPageSize));
  const safeRoomPage = Math.min(roomPage, totalRoomPages);

  const grouped = useMemo(() => {
    const start = (safeRoomPage - 1) * roomPageSize;
    return groupRoomsList(filteredRoomsList.slice(start, start + roomPageSize));
  }, [filteredRoomsList, safeRoomPage, roomPageSize]);

  const roomStats = useMemo(() => {
    let total = 0, available = 0, occupied = 0, notCleaned = 0, reserved = 0, maintenance = 0;
    allRooms.forEach(room => {
      (room.beds || []).forEach(b => {
        total++;
        const bs = (b.status || b.bed_status || "").toLowerCase();
        if (bs === "available") available++;
        else if (bs === "occupied") occupied++;
        else if (bs.includes("clean")) notCleaned++;
        else if (bs === "reserved" || bs === "booked") reserved++;
        else maintenance++;
      });
    });
    return { total, available, occupied, notCleaned, reserved, maintenance };
  }, [allRooms]);

  const handleRoomClick = room => {
    if (getRoomStatus(room.beds) === "maintenance") {
      toast.warning(`Room ${room.room_number} is under maintenance`);
      return;
    }
    const cat = String(room.room_category || room.room_type || "").trim().toUpperCase();
    const isPrivate = isPrivateRoom(room.room_number, cat, (room.beds || []).length);

    if (isPrivate) {
      const availBed = (room.beds || []).find(b => (b.status || b.bed_status || "").toLowerCase() === "available");
      if (!availBed && (room.beds || []).length > 0) {
        toast.warning(`Room ${room.room_number} is currently occupied`);
        return;
      }
      const bedNo = availBed ? (availBed.bed_number || "1") : ((room.beds && room.beds[0]?.bed_number) || "1");
      onSelect(room.room_number, String(bedNo), room);
      setShowBed(false);
      onClose();
      toast.success(`Room ${room.room_number} selected`);
      return;
    }

    const hasAvail = (room.beds || []).some(b => (b.status || b.bed_status || "").toLowerCase() === "available");
    if (!hasAvail) {
      toast.warning(`Room ${room.room_number} has no available beds`);
      return;
    }
    setSelRoom(room);
    setShowBed(true);
  };

  const handleBedSelect = (bedNo, room) => {
    const r = room || selRoom;
    if (!r) return;
    onSelect(r.room_number, bedNo, r);
    setShowBed(false);
    onClose();
    const cat = String(r.room_category || r.room_type || "").trim().toUpperCase();
    const isPrivate = isPrivateRoom(r.room_number, cat, (r.beds || []).length);
    if (isPrivate) {
      toast.success(`Room ${r.room_number} selected`);
    } else {
      toast.success(`Room ${r.room_number} / Bed ${bedNo} selected`);
    }
  };

  return (
    <>
      <ModalOverlay onClick={onClose}>
        <RMC onClick={e => e.stopPropagation()}>
          <ModalHeader>
            <ModalTitle>🏨 {title || "Select Room"}</ModalTitle>
            <CloseButton onClick={onClose}>×</CloseButton>
          </ModalHeader>
          <RMB>
            <FBR>
              <FFR>
                <FLR>Room No</FLR>
                <FIR
                  placeholder="e.g. 101"
                  value={filter.room_number}
                  onChange={e => setFilter(p => ({ ...p, room_number: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && fetchRooms()}
                />
              </FFR>

              <FFR>
                <FLR>Block</FLR>
                <FSelR
                  value={filter.block || "ALL"}
                  onChange={e => setFilter(p => ({ ...p, block: e.target.value }))}
                >
                  <option value="ALL">🏢 All Blocks</option>
                  {roomFilterOptions.blocks.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </FSelR>
              </FFR>

              <FFR>
                <FLR>Category</FLR>
                <FSelR
                  value={filter.category || "ALL"}
                  onChange={e => setFilter(p => ({ ...p, category: e.target.value }))}
                >
                  <option value="ALL">🏷️ All Categories</option>
                  {roomFilterOptions.categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </FSelR>
              </FFR>

              <FFR>
                <FLR>Nursing Station</FLR>
                <FSelR
                  value={filter.nursing_station || "ALL"}
                  onChange={e => setFilter(p => ({ ...p, nursing_station: e.target.value }))}
                >
                  <option value="ALL">🩺 All Stations</option>
                  {roomFilterOptions.stations.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </FSelR>
              </FFR>

              <FBR2 onClick={() => fetchRooms()}>Search</FBR2>
              <FBR2
                clear
                onClick={() => {
                  const cl = { room_number: "", block: "", category: "", nursing_station: "" };
                  setFilter(cl);
                  setStatusFilter("ALL");
                  fetchRooms(cl);
                }}
              >
                Clear
              </FBR2>
            </FBR>

            {/* Bed Status Filter Pills */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12, padding: "8px 12px", background: "#ffffff", border: `1px solid ${T.gray200}`, borderRadius: T.radiusSm }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.68rem", fontWeight: 800, color: T.gray500, textTransform: "uppercase" }}>
                  🎨 Status Filter:
                </span>
                {[
                  { status: "ALL", label: "All Beds", count: roomStats.total, color: T.primary, light: "#f0fdfa", border: "#99f6e4" },
                  { status: "Available", label: "Available", count: roomStats.available, color: "#16a34a", light: "#dcfce7", border: "#86efac" },
                  { status: "Occupied", label: "Occupied", count: roomStats.occupied, color: "#dc2626", light: "#fee2e2", border: "#fca5a5" },
                  { status: "Not Cleaned", label: "Not Cleaned", count: roomStats.notCleaned, color: "#d97706", light: "#fef3c7", border: "#fde047" },
                  { status: "Reserved", label: "Reserved", count: roomStats.reserved, color: "#7c3aed", light: "#ede9fe", border: "#d8b4fe" },
                  { status: "Maintenance", label: "Maintenance", count: roomStats.maintenance, color: "#64748b", light: "#f1f5f9", border: "#cbd5e1" },
                ].map(item => {
                  const active = statusFilter === item.status;
                  return (
                    <button
                      key={item.status}
                      type="button"
                      onClick={() => setStatusFilter(prev => prev === item.status ? "ALL" : item.status)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "3px 9px",
                        borderRadius: 20,
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        border: `1.5px solid ${active ? item.color : item.border}`,
                        background: active ? item.color : item.light,
                        color: active ? "#ffffff" : item.color,
                        cursor: "pointer",
                        transition: "all 0.12s ease",
                      }}
                    >
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: active ? "#ffffff" : item.color }} />
                      <span>{item.label}</span>
                      <span style={{
                        fontSize: "0.6rem",
                        fontWeight: 800,
                        padding: "0 4px",
                        borderRadius: 10,
                        background: active ? "rgba(255,255,255,0.3)" : "#ffffff",
                        color: active ? "#ffffff" : item.color,
                        border: active ? "none" : `1px solid ${item.border}`,
                      }}>
                        {item.count}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div style={{ fontSize: "0.68rem", color: T.gray500 }}>
                {statusFilter === "ALL" ? "Showing All beds" : `Showing ${statusFilter} beds`}
              </div>
            </div>

            {loading ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px,1fr))", gap: 8 }}>
                {Array.from({ length: 12 }).map((_, i) => <Skel key={i} />)}
              </div>
            ) : Object.keys(grouped).length === 0 ? <NR>No rooms found matching filter.</NR>
            : Object.entries(grouped).map(([block, floors], bIdx) => (
              <BS2 key={block} i={bIdx}>
                <BH2>🏢 Block {block}</BH2>
                {Object.entries(floors).map(([floor, rooms]) => (
                  <FG2 key={floor}>
                    <FL2>📍 {floor}</FL2>
                    <RG2>
                      {rooms.map(room => {
                        const availableBeds = (room.beds || []).filter(bd => (bd.status || bd.bed_status || "").toLowerCase() === "available").length;
                        const occupiedBeds = (room.beds || []).filter(bd => (bd.status || bd.bed_status || "").toLowerCase() === "occupied").length;
                        const hasOcc = occupiedBeds > 0;

                        return (
                          <RC
                            key={room.room_number}
                            hasOccupied={hasOcc}
                            style={{ cursor: "pointer" }}
                            onClick={() => handleRoomClick(room)}
                            title={`Click to view ${room.beds?.length || 0} bed(s) in Room ${room.room_number}`}
                          >
                            <RCT hasOccupied={hasOcc}>
                              <RNum>Room {room.room_number}</RNum>
                              <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                                <CategoryTag>{room.room_type || room.room_category || "General"}</CategoryTag>
                                <BedCountPill available={availableBeds}>
                                  {availableBeds}/{room.beds?.length || 0} Ready
                                </BedCountPill>
                              </div>
                            </RCT>
                            <RoomSummaryCardBody room={room} />
                          </RC>
                        );
                      })}
                    </RG2>
                  </FG2>
                ))}
              </BS2>
            ))}
            <RoomPaginationBar
              page={safeRoomPage}
              totalPages={totalRoomPages}
              totalItems={filteredRoomsList.length}
              pageSize={roomPageSize}
              onPageChange={setRoomPage}
              onPageSizeChange={(sz) => {
                setRoomPageSize(sz);
                setRoomPage(1);
              }}
            />
          </RMB>
        </RMC>
      </ModalOverlay>
      {showBed && selRoom && (
        <BedSelectionModal
          room={selRoom}
          onClose={() => setShowBed(false)}
          onBack={() => setShowBed(false)}
          onSelectBed={(bNo, rm) => {
            handleBedSelect(bNo, rm);
            setShowBed(false);
          }}
          onViewOccupant={setOccupiedBedDetail}
        />
      )}
      {occupiedBedDetail && (
        <OccupiedBedDetailModal
          bed={occupiedBedDetail.bed}
          room={occupiedBedDetail.room}
          onClose={() => setOccupiedBedDetail(null)}
        />
      )}
    </>
  );
};

// ─── EMPTY FORM ───────────────────────────────────────────────────────────────
const EMPTY = {
  uhid: "", ipNumber: "", ipserial_number: "",
  name: "", age: "", ageType: "Y", gender: "", mobile: "",
  address: "", area: "", city: "", state: "", zipcode: "",
  doctor: "", admittedDateTime: "", totalDays: "",
  customerType: "", company: "",
  admittedOn: "", admittedTime: "",
  roomNo: "", bedNo: "",
  newRoomNo: "", newBedNo: "",
  has_shifted: false,
  shift_count: 0,
  ward_status: "",
  has_reservation: false,
  reservedRoomNo: "", reservedBedNo: "",
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
const RoomShifting = ({ patient: propPatient, onClose, onSaved, onBack }) => {
  const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;
  const location = useLocation();

  const [activeTab,     setActiveTab] = useState("create");
  const [form,          setForm]      = useState(EMPTY);
  const [searchingAdm,  setSearchingAdm] = useState(false);
  const [admittedCount, setAdmittedCount] = useState(0);
  const [admittedRefreshKey, setAdmittedRefreshKey] = useState(0);
  const [showRoom,      setShowRoom]  = useState(false);
  const [shiftings,     setShiftings] = useState([]);
  const [entriesPerPage,setEntries]   = useState(15);
  const [currentPage,   setCurrentPage] = useState(1);
  const [searchTerm,    setSearchTerm]  = useState("");

  // ── Patient search modal state & handlers ──────────────────────────────────
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [patientSearchMode, setPatientSearchMode] = useState("ip");
  const [patientSearchQuery, setPatientSearchQuery] = useState("");

  const openUhidSearch = () => {
    setPatientSearchMode("uhid");
    setPatientSearchQuery(form.uhid || "");
    setShowPatientModal(true);
  };

  const openIpSearch = () => {
    setPatientSearchMode("ip");
    setPatientSearchQuery(form.ipNumber || "");
    setShowPatientModal(true);
  };

  const handlePatientSelect = (data) => {
    const ip = data.ipNumber || data.ip_number || "";
    const uhid = data.uhid || data.UHID || "";
    if (ip) {
      setForm(p => ({ ...p, ipNumber: ip, uhid: uhid || p.uhid }));
      loadAdmission({ ip_number: ip });
    } else if (uhid) {
      setForm(p => ({ ...p, uhid: uhid }));
      loadAdmission({ uhid });
    }
  };
  const getTodayIST = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const [filters, setFilters] = useState({
    fromDate: getTodayIST(),
    toDate:   getTodayIST(),
    uhid: "", ipNumber: "",
  });

  const todayDisplay  = new Date().toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" });

  const setQuickDate = (type) => {
    const today = getTodayIST();
    let from = today;
    let to = today;
    if (type === "yesterday") {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      from = d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
      to = from;
    } else if (type === "7days") {
      const d = new Date();
      d.setDate(d.getDate() - 6);
      from = d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
      to = today;
    } else if (type === "month") {
      const d = new Date();
      d.setDate(1);
      from = d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
      to = today;
    } else if (type === "all") {
      from = "";
      to = "";
    }
    const newF = { ...filters, fromDate: from, toDate: to };
    setFilters(newF);
    setCurrentPage(1);
    fetchShiftings(newF);
  };

  const stats = useMemo(() => {
    const total = shiftings.length;
    const active = shiftings.filter(s => s.is_roomActive).length;
    const todayStr = getTodayIST();
    const todayCount = shiftings.filter(s => {
      const dt = s.shiftingDateTime || s.startDateTime || "";
      return dt.startsWith(todayStr);
    }).length;
    const uniquePatients = new Set(shiftings.map(s => s.ipNumber || s.uhid).filter(Boolean)).size;
    return { total, active, todayCount, uniquePatients };
  }, [shiftings]);

  const filteredShiftings = useMemo(() => {
    if (!searchTerm.trim()) return shiftings;
    const q = searchTerm.toLowerCase().trim();
    return shiftings.filter(s =>
      (s.patient_name || "").toLowerCase().includes(q) ||
      (s.uhid || "").toLowerCase().includes(q) ||
      (s.ipNumber || "").toLowerCase().includes(q) ||
      (s.newRoomNo || "").toLowerCase().includes(q) ||
      (s.newBedNo || "").toLowerCase().includes(q) ||
      (s.oldRoomNo || "").toLowerCase().includes(q) ||
      (s.oldBedNo || "").toLowerCase().includes(q) ||
      (s.shifting_id || "").toLowerCase().includes(q)
    );
  }, [shiftings, searchTerm]);

  const fetchShiftings = async (customFilters = null) => {
    try {
      const isFilterObj = customFilters && typeof customFilters === "object" && !customFilters._reactName && !customFilters.nativeEvent && !customFilters.target;
      const activeFilters = isFilterObj ? customFilters : filters;
      const p = new URLSearchParams();
      if (activeFilters.fromDate) p.append("from_date", activeFilters.fromDate);
      if (activeFilters.toDate)   p.append("to_date",   activeFilters.toDate);
      if (activeFilters.uhid)     p.append("uhid",      activeFilters.uhid.trim());
      if (activeFilters.ipNumber) p.append("ip_number", activeFilters.ipNumber.trim());
      const res  = await apiRequest(`${HmsBaseUrl}room-shifting/?${p}`, "GET");
      const data = Array.isArray(res) ? res : Array.isArray(res.data) ? res.data : [];
      setShiftings(data);
    } catch (err) { console.error("fetchShiftings:", err); }
  };

  const handleResetFilters = () => {
    const defaultFilters = {
      fromDate: getTodayIST(),
      toDate:   getTodayIST(),
      uhid: "", ipNumber: "",
    };
    setFilters(defaultFilters);
    setCurrentPage(1);
    fetchShiftings(defaultFilters);
  };

  useEffect(() => {
    const activePatient = propPatient || location.state?.patient;
    const navIpNo = location.state?.ipNo;
    const navUhid = location.state?.uhid;

    if (activePatient || navIpNo || navUhid) {
      const uhid = activePatient?.uhid || activePatient?.patient_details?.uhid || navUhid;
      const ipNumber = activePatient?.ipNumber || activePatient?.ipNo || activePatient?.patient_details?.ipNumber || navIpNo;
      if (uhid || ipNumber) {
        const newFilters = { ...filters, uhid: uhid || "", ipNumber: ipNumber || "" };
        setFilters(newFilters);
        if (ipNumber) loadAdmission({ ip_number: ipNumber });
        else loadAdmission({ uhid: uhid });
        fetchShiftings(newFilters);
      }
    } else {
      fetchShiftings();
    }
    apiRequest(`${HmsBaseUrl}admitted-patients/?date=all`, "GET")
      .then((res) => {
        if (res.success && Array.isArray(res.data?.data)) {
          setAdmittedCount(res.data.data.length);
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propPatient, location.state]);

  const loadAdmission = async (params) => {
    setSearchingAdm(true);
    try {
      const qs  = new URLSearchParams(params).toString();
      const res = await apiRequest(`${HmsBaseUrl}get_active_admission/?${qs}`, "GET");
      if (!res.success) {
        setForm(prev => ({
          ...EMPTY,
          uhid: params.uhid !== undefined ? params.uhid : prev.uhid,
          ipNumber: params.ip_number !== undefined ? params.ip_number : prev.ipNumber,
        }));
        return toast.error(res.error || res.message || "No active admission found");
      }
      const adm = res?.data?.data ?? res?.data ?? res;
      const patient = adm?.patient || {};

      if (!adm?.ipNumber && !adm?.uhid) {
        setForm(prev => ({
          ...EMPTY,
          uhid: params.uhid !== undefined ? params.uhid : prev.uhid,
          ipNumber: params.ip_number !== undefined ? params.ip_number : prev.ipNumber,
        }));
        return toast.error("No active admission found");
      }

      const hasRes = adm.has_reservation === true;
      setForm(prev => ({
        ...prev,
        uhid:            adm.uhid              || "",
        ipNumber:        adm.ipNumber          || "",
        ipserial_number: String(adm.ipserial_number ?? ""),
        admittedOn:      adm.admissionDate     || "",
        admittedTime:    adm.admissionTime     || "",
        admittedDateTime:adm.admissionDateTime || "",
        totalDays:       adm.total_days != null ? adm.total_days : "",
        doctor:          adm.admittingDoctorName || adm.admittingDoctor || "",
        customerType:    adm.customerType || adm.customer_type || patient.customerType || "General",
        company:         adm.company || adm.companyName || "",
        roomNo:          adm.roomNo            || "",
        bedNo:           adm.bedNo             || "",
        name:            patient.patientname   || "",
        age:             patient.age           || "",
        ageType:         patient.age_type      || "Y",
        gender:          patient.gender        || "",
        mobile:          patient.mobilePhone   || "",
        address:         patient.permanent_address || buildAddress(patient),
        city:            patient.city          || "",
        state:           patient.state         || "",
        area:            patient.area          || "",
        zipcode:         patient.zipcode       || "",
        has_shifted:     adm.has_shifted       || false,
        shift_count:     adm.shift_count       || 0,
        ward_status:     adm.ward_status       || "",
        has_reservation: hasRes,
        reservedRoomNo:  adm.reservedRoomNo    || "",
        reservedBedNo:   adm.reservedBedNo     || "",
        newRoomNo: hasRes ? adm.reservedRoomNo : "",
        newBedNo:  hasRes ? adm.reservedBedNo  : "",
      }));

      if (adm.has_shifted) {
        toast.info(`Admission loaded: ${adm.ipNumber}. Previous shifts: ${adm.shift_count || 1}. Current: Room ${adm.roomNo} / Bed ${adm.bedNo}`);
      } else if (hasRes) {
        toast.success(`Loaded: ${adm.ipNumber} — Reserved room auto-filled.`);
      }
    } catch (err) {
      toast.error(err?.message || "Failed to fetch admission");
    } finally {
      setSearchingAdm(false);
    }
  };

  const handleReset = () => setForm(EMPTY);

  const handleSubmit = async () => {
    const { uhid, ipNumber, newRoomNo, newBedNo } = form;
    if (!ipNumber && !uhid) return toast.warning("Enter UHID or IP Number first");
    if (!newRoomNo || !newBedNo) return toast.warning("Select a new room and bed");
    try {
      const res = await apiRequest(`${HmsBaseUrl}room-shifting/`, "POST", { ip_number: ipNumber, uhid, newRoomNo, newBedNo });
      if (res.success || res.message) { 
        toast.success("Room shifted successfully!"); 
        handleReset(); 
        if (onSaved && typeof onSaved === "function") {
          onSaved();
        } else {
          fetchShiftings(); 
        }
      }
      else toast.error(res.error || "Failed to shift room");
    } catch (err) {
      toast.error(err?.response?.data?.error || err?.message || "An error occurred");
    }
  };

  return (
    <PageWrapper style={{ fontFamily: T.font }}>
      <Container>

        {/* ── Header with Tabs ── */}
        <PageHeader>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                style={{
                  background: "rgba(255, 255, 255, 0.2)",
                  border: "1px solid rgba(255, 255, 255, 0.4)",
                  borderRadius: 6,
                  color: "white",
                  padding: "6px 14px",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6
                }}
              >
                ← Back to Actions
              </button>
            )}
            <div>
              <PageTitle>🏥 Room Shifting</PageTitle>
              <PageSubtitle>Patient Room &amp; Bed Shifting Management</PageSubtitle>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
            {[
              { id: "create",   label: "+ Room Shifting Entry" },
              { id: "admitted", label: "🏥 Admitted Patients", count: admittedCount },
              { id: "list",     label: "📋 Shifting List" }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === "list") fetchShiftings();
                  if (tab.id === "admitted") setAdmittedRefreshKey(k => k + 1);
                }}
                style={
                  activeTab === tab.id
                    ? {
                        background: "white",
                        color: "#0d9488",
                        border: "none",
                        borderRadius: 6,
                        padding: "6px 14px",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }
                    : {
                        background: "rgba(255,255,255,0.18)",
                        color: "white",
                        border: "1px solid rgba(255,255,255,0.35)",
                        borderRadius: 6,
                        padding: "6px 14px",
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }
                }
              >
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span style={{
                    background: activeTab === tab.id ? "#0d9488" : "rgba(255,255,255,0.28)",
                    color: "#fff",
                    borderRadius: 999,
                    padding: "1px 7px",
                    fontSize: "0.68rem",
                    fontWeight: 800,
                  }}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </PageHeader>

        {activeTab === "create" && (
          <>
            {/* ── Patient Lookup & Discharge-Style Profile Card ── */}
            <Card style={{ padding: 0, overflow: "hidden" }}>
              <div style={{
                padding: "11px 18px",
                background: "#f8fafc",
                borderBottom: "1px solid #e5e7eb",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 8,
              }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#0f766e", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  🔎 Patient Lookup &amp; Admission Details
                </span>
                {form.ipNumber && form.name ? (
                  <span style={{
                    background: "#dcfce7",
                    color: "#15803d",
                    border: "1px solid #bbf7d0",
                    borderRadius: 999,
                    padding: "2px 10px",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                  }}>
                    ✓ Admission Active · {form.ipNumber}
                  </span>
                ) : (
                  <span style={{ fontSize: "0.74rem", color: "#6b7280" }}>
                    Search by UHID or IP Number
                  </span>
                )}
              </div>

              <AdmittedPatientSummaryCard
                uhid={form.uhid}
                onUhidChange={(val) => setForm(p => ({ ...p, uhid: val }))}
                onUhidSearch={openUhidSearch}
                ipNumber={form.ipNumber}
                onIpChange={(val) => setForm(p => ({ ...p, ipNumber: val }))}
                onIpSearch={openIpSearch}
                searching={searchingAdm}
                onReset={handleReset}
                admittedCount={admittedCount}
                onBrowseAdmitted={() => {
                  setAdmittedRefreshKey(k => k + 1);
                  setActiveTab("admitted");
                }}
                patient={form.ipNumber && form.name ? {
                  uhid: form.uhid,
                  ipNumber: form.ipNumber,
                  ipSerial: form.ipserial_number,
                  name: form.name,
                  age: form.age,
                  ageType: form.ageType,
                  gender: form.gender,
                  mobile: form.mobile,
                  address: form.address || buildAddress(form),
                  doctor: form.doctor,
                  admissionDate: form.admittedDateTime || (form.admittedOn ? `${form.admittedOn} ${form.admittedTime}`.trim() : ""),
                  roomNo: form.roomNo,
                  bedNo: form.bedNo,
                  totalDays: form.totalDays,
                  customerType: form.customerType,
                  company: form.company,
                } : null}
              />
            </Card>

            {/* ── Banners ── */}
            {(form.ward_status === "Sent for billing" || form.ward_status === "Mark for discharge" || form.ward_status === "Discharge confirmation") && (
              <Banner style={{ marginBottom: 12 }}>
                ⚠️ <strong>Ward Status: {form.ward_status}</strong> — This patient is already marked in the discharge/billing workflow. Please confirm before shifting rooms.
              </Banner>
            )}
            {form.has_reservation && (
              <Banner variant="purple" style={{ marginBottom: 12 }}>
                🟣 Pre-reserved: <strong style={{ marginLeft: 4 }}>Room {form.reservedRoomNo} / Bed {form.reservedBedNo}</strong>&nbsp;— auto-filled below. You may change if needed.
              </Banner>
            )}
            {form.has_shifted && (
              <Banner variant="purple" style={{ marginBottom: 12, background: "#f0fdfa", borderColor: "#99f6e4", color: "#0f766e" }}>
                ℹ️ <strong>Multiple Shifting Allowed:</strong> This patient has previously shifted {form.shift_count ? `${form.shift_count} time(s)` : ""}. Currently occupying <strong>Room {form.roomNo} / Bed {form.bedNo}</strong>. Choose a new room &amp; bed below to shift again.
              </Banner>
            )}

            {/* ── Room Shifting Entry ── */}
            <Card>
              <CardTitle>🛏️ Room Shifting Entry</CardTitle>
              <Grid>
                <Field label="Current Room No" value={form.roomNo} readOnly />
                <Field label="Current Bed No"  value={form.bedNo}  readOnly />
              </Grid>

              <div style={{ height: 1, background: T.gray200, margin: "14px 0" }} />

              <Grid>
                <Field
                  label="New Room No"
                  note={form.has_reservation ? "(Pre-reserved)" : ""}
                  value={form.newRoomNo}
                  readOnly
                  placeholder="Click 🔍 to search room"
                  onSearch={() => setShowRoom(true)}
                />
                <Field
                  label="New Bed No"
                  value={form.newBedNo}
                  readOnly
                  placeholder="Auto-filled on selection"
                />
                <Field label="Shifting Date" value={todayDisplay} readOnly />
              </Grid>

              <BtnRow style={{ marginTop: 16 }}>
                <Btn secondary type="button" onClick={handleReset}>🔄 Reset</Btn>
                <Btn type="button" onClick={handleSubmit} disabled={!form.newRoomNo || !form.newBedNo}>
                  💾 Save Shift
                </Btn>
              </BtnRow>
            </Card>
          </>
        )}

        {activeTab === "admitted" && (
          <AdmittedPatientsPanel
            baseUrl={HmsBaseUrl}
            refreshKey={admittedRefreshKey}
            onCountChange={setAdmittedCount}
            actionTitle="Load patient into Room Shifting entry"
            onSelectPatient={(row) => {
              if (row.ipNumber) loadAdmission({ ip_number: row.ipNumber });
              else if (row.uhid) loadAdmission({ uhid: row.uhid });
              setActiveTab("create");
            }}
          />
        )}

        {activeTab === "list" && (
          /* ── Filters & Table ── */
          <Card>
            <CardTitle>📋 Shifting History</CardTitle>

            {/* ── Summary Stats Cards ── */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 16 }}>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: "#ccfbf1", color: "#0d9488", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>📋</div>
                <div>
                  <div style={{ fontSize: "0.68rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>Total Shifts</div>
                  <div style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a" }}>{stats.total}</div>
                </div>
              </div>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: "#dcfce7", color: "#16a34a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>🟢</div>
                <div>
                  <div style={{ fontSize: "0.68rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>Currently Active</div>
                  <div style={{ fontSize: "1.15rem", fontWeight: 800, color: "#16a34a" }}>{stats.active}</div>
                </div>
              </div>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: "#e0e7ff", color: "#4f46e5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>📅</div>
                <div>
                  <div style={{ fontSize: "0.68rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>Shifted Today</div>
                  <div style={{ fontSize: "1.15rem", fontWeight: 800, color: "#4f46e5" }}>{stats.todayCount}</div>
                </div>
              </div>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: "#fef3c7", color: "#d97706", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>👥</div>
                <div>
                  <div style={{ fontSize: "0.68rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>Unique Patients</div>
                  <div style={{ fontSize: "1.15rem", fontWeight: 800, color: "#b45309" }}>{stats.uniquePatients}</div>
                </div>
              </div>
            </div>

            {/* ── Quick Date Filter Pills ── */}
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
              <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginRight: 4 }}>Date Presets:</span>
              {[
                { label: "Today", val: "today" },
                { label: "Yesterday", val: "yesterday" },
                { label: "Last 7 Days", val: "7days" },
                { label: "This Month", val: "month" },
                { label: "All Records", val: "all" },
              ].map(p => (
                <button
                  key={p.val}
                  type="button"
                  onClick={() => setQuickDate(p.val)}
                  style={{
                    background: "#fff",
                    border: "1px solid #cbd5e1",
                    borderRadius: 20,
                    padding: "3px 12px",
                    fontSize: "0.74rem",
                    fontWeight: 600,
                    color: "#334155",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#0d9488"; e.currentTarget.style.color = "#0d9488"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.color = "#334155"; }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* ── Filter Form ── */}
            <Grid style={{ marginBottom: 12 }}>
              <Field label="From Date" value={filters.fromDate} type="date"
                onChange={e => setFilters(p => ({ ...p, fromDate: e.target.value }))}
                onKeyDown={e => { if (e.key === "Enter") { setCurrentPage(1); fetchShiftings(filters); } }} />
              <Field label="To Date" value={filters.toDate} type="date"
                onChange={e => setFilters(p => ({ ...p, toDate: e.target.value }))}
                onKeyDown={e => { if (e.key === "Enter") { setCurrentPage(1); fetchShiftings(filters); } }} />
              <Field label="UHID" value={filters.uhid} placeholder="e.g. S026/005634"
                onChange={e => setFilters(p => ({ ...p, uhid: e.target.value }))}
                onKeyDown={e => { if (e.key === "Enter") { setCurrentPage(1); fetchShiftings(filters); } }} />
              <Field label="IP Number" value={filters.ipNumber} placeholder="e.g. S026/006800"
                onChange={e => setFilters(p => ({ ...p, ipNumber: e.target.value }))}
                onKeyDown={e => { if (e.key === "Enter") { setCurrentPage(1); fetchShiftings(filters); } }} />
            </Grid>

            {/* ── Actions & Live Search ── */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn type="button" onClick={() => { setCurrentPage(1); fetchShiftings(filters); }}>🔍 Fetch Records</Btn>
                <Btn type="button" style={{ background: "#94a3b8" }} onClick={handleResetFilters}>↺ Reset</Btn>
              </div>
              <div style={{ position: "relative", minWidth: 260 }}>
                <input
                  type="text"
                  placeholder="🔎 Instant filter (Name, Room, ID)..."
                  value={searchTerm}
                  onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  style={{
                    width: "100%",
                    height: 34,
                    padding: "0 28px 0 10px",
                    fontSize: "0.8rem",
                    border: "1.5px solid #cbd5e1",
                    borderRadius: 6,
                    outline: "none",
                    background: "#fff",
                    boxSizing: "border-box"
                  }}
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    style={{ position: "absolute", right: 8, top: 7, border: "none", background: "none", cursor: "pointer", color: "#94a3b8", fontSize: "0.8rem" }}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* ── Pagination entries count ── */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: ".8rem", color: T.gray500 }}>
                Show
                <select value={entriesPerPage} onChange={e => { setEntries(Number(e.target.value)); setCurrentPage(1); }}
                  style={{ height: 30, padding: "0 6px", border: `1px solid ${T.gray200}`, borderRadius: T.radiusSm, fontSize: ".8rem", background: T.white }}>
                  {[10, 15, 25, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
                entries
              </div>
              <span style={{ fontSize: ".78rem", color: T.gray500, fontWeight: 600 }}>
                {filteredShiftings.length} record(s) {searchTerm && `(filtered from ${shiftings.length})`}
              </span>
            </div>

            {/* ── Enhanced Shifting Table ── */}
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <StickyTh $left="0px" style={{ width: 85, minWidth: 85 }}>Shift #</StickyTh>
                    <StickyTh $left="85px" style={{ width: 95, minWidth: 95 }}>UHID</StickyTh>
                    <StickyTh $left="180px" style={{ width: 95, minWidth: 95 }}>IP Number</StickyTh>
                    <StickyTh $left="275px" style={{ width: 75, minWidth: 75 }}>Serial</StickyTh>
                    <StickyTh $left="350px" $shadow style={{ width: 170, minWidth: 170 }}>Patient Name</StickyTh>
                    <Th style={{ minWidth: 220 }}>Room Transition (From ➔ To)</Th>
                    <Th style={{ minWidth: 150 }}>Shifting Date &amp; Time</Th>
                    <Th style={{ minWidth: 110 }}>Duration</Th>
                    <Th style={{ minWidth: 100 }}>Status</Th>
                    <StickyRightTh style={{ textAlign: "center", width: 110, minWidth: 110 }}>Actions</StickyRightTh>
                  </tr>
                </thead>
                <tbody>
                  {filteredShiftings.length === 0 ? (
                    <tr>
                      <td colSpan="10" style={{ textAlign: "center", padding: 40, color: T.gray400, fontSize: ".84rem" }}>
                        {searchTerm ? "No matching room shifting records found for this search" : "No room shifting records found"}
                      </td>
                    </tr>
                  ) : (
                    filteredShiftings.slice((currentPage - 1) * entriesPerPage, currentPage * entriesPerPage).map((s, idx) => {
                      const shiftId = s.shifting_id || s._id;
                      const rowBg = idx % 2 === 0 ? "#ffffff" : "#f9fafb";
                      const shiftDateStr = s.shiftingDateTime
                        ? (() => {
                            let str = String(s.shiftingDateTime).trim();
                            if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(str) && !/[Zz]|[+-]\d{2}/.test(str)) {
                              str = str.replace(" ", "T") + "Z";
                            }
                            const dt = new Date(str);
                            return !isNaN(dt.getTime())
                              ? dt.toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })
                              : String(s.shiftingDateTime);
                          })()
                        : "-";
                      const duration = formatDuration(s.startDateTime, s.endDateTime || null);
                      const isActive = s.is_roomActive;

                      return (
                        <Tr key={`${shiftId}-${idx}`}>
                          <StickyTd $left="0px" $bg={rowBg} style={{ fontWeight: 700, width: 85, minWidth: 85 }}>
                            <span style={{
                              background: "#f0fdfa",
                              color: "#0d9488",
                              padding: "2px 7px",
                              borderRadius: 4,
                              border: "1px solid #99f6e4",
                              fontSize: "0.74rem",
                              fontWeight: 800
                            }}>
                              {shiftId}
                            </span>
                          </StickyTd>
                          <StickyTd $left="85px" $bg={rowBg} style={{ width: 95, minWidth: 95, fontFamily: "monospace", fontSize: "0.78rem" }}>
                            {s.uhid || "-"}
                          </StickyTd>
                          <StickyTd $left="180px" $bg={rowBg} style={{ width: 95, minWidth: 95, fontFamily: "monospace", fontSize: "0.78rem" }}>
                            {s.ipNumber || "-"}
                          </StickyTd>
                          <StickyTd $left="275px" $bg={rowBg} style={{ width: 75, minWidth: 75, textAlign: "center" }}>
                            <span style={{ background: "#f1f5f9", padding: "1px 6px", borderRadius: 4, fontSize: "0.72rem", color: "#64748b" }}>
                              {s.ipserial_number || "1"}
                            </span>
                          </StickyTd>
                          <StickyTd $left="350px" $shadow $bg={rowBg} style={{ fontWeight: 600, color: "#1e293b", width: 170, minWidth: 170, maxWidth: 170, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {s.patient_name || "-"}
                          </StickyTd>

                          {/* ── Room Transition Column ── */}
                          <Td style={{ minWidth: 220 }}>
                            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "nowrap" }}>
                              <span style={{
                                background: "#f1f5f9",
                                color: "#475569",
                                padding: "3px 8px",
                                borderRadius: 6,
                                fontSize: "0.75rem",
                                fontWeight: 600,
                                fontFamily: "monospace",
                                border: "1px solid #e2e8f0",
                                whiteSpace: "nowrap"
                              }}>
                                {s.oldRoomNo ? `${s.oldRoomNo} / ${s.oldBedNo || '-'}` : "Initial Room"}
                              </span>
                              <span style={{ color: "#0d9488", fontWeight: 800, fontSize: "0.85rem" }}>➔</span>
                              <span style={{
                                background: "#f0fdfa",
                                color: "#0f766e",
                                padding: "3px 8px",
                                borderRadius: 6,
                                fontSize: "0.75rem",
                                fontWeight: 700,
                                fontFamily: "monospace",
                                border: "1px solid #99f6e4",
                                whiteSpace: "nowrap"
                              }}>
                                {s.newRoomNo ? `${s.newRoomNo} / ${s.newBedNo || '-'}` : "-"}
                              </span>
                            </div>
                          </Td>

                          <Td style={{ whiteSpace: "nowrap", fontSize: "0.78rem" }}>
                            {shiftDateStr}
                          </Td>

                          <Td>
                            <span style={{ fontSize: ".76rem", fontWeight: 600, color: isActive ? T.primary : T.gray500 }}>
                              {duration}
                              {isActive && <span style={{ fontSize: ".65rem", color: "#16a34a", fontWeight: 700, marginLeft: 4 }}>(ongoing)</span>}
                            </span>
                          </Td>

                          <Td>
                            {isActive ? (
                              <span style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 5,
                                background: "#dcfce7",
                                color: "#15803d",
                                padding: "2px 8px",
                                borderRadius: 20,
                                fontSize: "0.7rem",
                                fontWeight: 700,
                                border: "1px solid #bbf7d0"
                              }}>
                                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
                                Active
                              </span>
                            ) : (
                              <span style={{
                                display: "inline-flex",
                                alignItems: "center",
                                background: "#f1f5f9",
                                color: "#64748b",
                                padding: "2px 8px",
                                borderRadius: 20,
                                fontSize: "0.7rem",
                                fontWeight: 600,
                                border: "1px solid #e2e8f0"
                              }}>
                                Shifted
                              </span>
                            )}
                          </Td>

                          {/* ── Actions: Shift Again for active stays, no edit ── */}
                          <StickyRightTd $bg={rowBg} style={{ textAlign: "center", width: 110, minWidth: 110 }}>
                            {isActive ? (
                              <button
                                type="button"
                                onClick={() => {
                                  if (s.ipNumber) loadAdmission({ ip_number: s.ipNumber });
                                  else if (s.uhid) loadAdmission({ uhid: s.uhid });
                                  setActiveTab("create");
                                }}
                                style={{
                                  background: "#0d9488",
                                  color: "#ffffff",
                                  border: "none",
                                  borderRadius: 6,
                                  padding: "4px 10px",
                                  fontSize: "0.72rem",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                  boxShadow: "0 1px 2px rgba(13,148,136,0.2)",
                                  transition: "all 0.15s ease"
                                }}
                                title="Shift this patient again to another room"
                              >
                                🔀 Shift Again
                              </button>
                            ) : (
                              <span style={{ color: "#94a3b8", fontSize: "0.75rem" }}>—</span>
                            )}
                          </StickyRightTd>
                        </Tr>
                      );
                    })
                  )}
                </tbody>
              </Table>
            </TableWrap>

            {filteredShiftings.length > 0 && (
              <Pager>
                <span>
                  Showing {(currentPage - 1) * entriesPerPage + 1} to{" "}
                  {Math.min(currentPage * entriesPerPage, filteredShiftings.length)} of{" "}
                  {filteredShiftings.length} records
                </span>
                <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                  <PageBtn
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </PageBtn>
                  {getPaginationItems(currentPage, Math.max(1, Math.ceil(filteredShiftings.length / entriesPerPage))).map((item, idx) => {
                    if (item === "...") {
                      return (
                        <PageBtn key={`ellipsis-${idx}`} disabled style={{ cursor: "default", opacity: 0.7 }}>
                          ...
                        </PageBtn>
                      );
                    }
                    return (
                      <PageBtn
                        key={item}
                        type="button"
                        active={item === currentPage}
                        onClick={() => setCurrentPage(item)}
                      >
                        {item}
                      </PageBtn>
                    );
                  })}
                  <PageBtn
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(Math.max(1, Math.ceil(filteredShiftings.length / entriesPerPage)), p + 1))}
                    disabled={currentPage >= Math.ceil(filteredShiftings.length / entriesPerPage)}
                  >
                    Next
                  </PageBtn>
                </div>
              </Pager>
            )}
          </Card>
        )}
      </Container>

      {showRoom && (
        <RoomPickerModal
          title="Select New Room"
          baseUrl={HmsBaseUrl}
          onClose={() => setShowRoom(false)}
          onSelect={(roomNo, bedNo) => { setForm(p => ({ ...p, newRoomNo: roomNo, newBedNo: bedNo })); setShowRoom(false); }}
        />
      )}

      {/* ── Patient Search Modal ── */}
      <PatientSearchModal
        isOpen={showPatientModal}
        onClose={() => setShowPatientModal(false)}
        onSelect={handlePatientSelect}
        initialQuery={patientSearchQuery}
        mode={patientSearchMode}
      />
    </PageWrapper>
  );
};

export default RoomShifting;