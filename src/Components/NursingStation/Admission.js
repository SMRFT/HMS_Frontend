import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useLocation } from "react-router-dom";
import styled, { keyframes, css } from "styled-components";
import JsBarcode from "jsbarcode";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import apiRequest from "../../Auth/apiRequest";
import RoomShifting from "./RoomShifting";          // ← Room Shifting component
import IPAdvance from "./IPAdvance";                // ← IP Advance component
import AdmissionGrid from "./AdmissionGrid";
import PatientSearchModal from "../Common/PatientSearchModal";
import OccupiedBedDetailModal from "./OccupiedBedDetailModal";
import BedSelectionModal, { RoomSummaryCardBody, RoomPaginationBar, groupRoomsList, sortRoomsByFloorOrder, isPrivateRoom } from "../Rooms/BedSelectionModal";
import {
  PageWrapper, Container, ModalOverlay, ModalContainer,
  ModalHeader, ModalTitle, CloseButton, ModalBody,
} from "../GlobalStyles";

// ─── Animations ────────────────────────────────────────────────────────────────
const fadeIn = keyframes`from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}`;
const pulse = keyframes`0%,100%{opacity:1}50%{opacity:.45}`;
const slideUp2 = keyframes`from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}`;
const openAnim = keyframes`from{max-height:0;opacity:0}to{max-height:2400px;opacity:1}`;
const popIn = keyframes`from{opacity:0;transform:scale(.92)}to{opacity:1;transform:scale(1)}`;

// ─── Page Shell ────────────────────────────────────────────────────────────────
const PageHeader = styled.div`
  background:linear-gradient(135deg,#0d9488 0%,#0f766e 100%);
  padding:11px 20px;display:flex;align-items:center;justify-content:space-between;
  border-radius:6px 6px 0 0;
`;
const PageTitle = styled.h2`font-size:.92rem;font-weight:700;color:#fff;margin:0;letter-spacing:.04em;`;
const NewAdmBtn = styled.button`
  height:32px;padding:0 16px;font-size:.8rem;font-weight:700;
  background:#f97316;color:#fff;border:none;border-radius:5px;cursor:pointer;
  display:flex;align-items:center;gap:6px;transition:background .2s;
  &:hover{background:#ea6c0a;}
`;

// ─── Stat Cards ────────────────────────────────────────────────────────────────
const StatStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  width: 100%;
  border-bottom: 1px solid #e5e7eb;
  @media (max-width: 1024px) { grid-template-columns: repeat(2, 1fr); }
  @media (max-width: 768px) { grid-template-columns: 1fr; }
`;
const StatCard = styled.div`
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  border-right: 1px solid #e5e7eb;
  &:last-child { border-right: none; }
  animation: ${fadeIn} .35s ease both;
  animation-delay: ${p => p.i * .08}s;
  cursor: pointer;
  user-select: none;
  transition: all .18s ease;
  background: ${p => p.active ? (p.activeBg || '#ecfdf5') : '#fff'};
  border-bottom: ${p => p.active ? `3px solid ${p.activeBorder || '#0d9488'}` : '3px solid transparent'};
  position: relative;
  &:hover {
    background: ${p => p.active ? (p.activeBg || '#ecfdf5') : '#f9fafb'};
    transform: translateY(-1px);
    box-shadow: 0 2px 6px rgba(0,0,0,0.04);
  }
`;
const SIcon = styled.div`width:44px;height:44px;border-radius:10px;background:${p => p.bg || '#f0fdf4'};display:flex;align-items:center;justify-content:center;font-size:1.4rem;flex-shrink:0;`;
const SLabel = styled.div`font-size:.68rem;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;`;
const SValue = styled.div`font-size:1.7rem;font-weight:800;color:#111827;line-height:1.1;`;

// ─── Filter Bar ────────────────────────────────────────────────────────────────
const FilterBar = styled.div`display:flex;gap:10px;align-items:flex-end;padding:12px 20px;border-bottom:1px solid #e5e7eb;flex-wrap:wrap;background:#fafafa;`;
const FF = styled.div`display:flex;flex-direction:column;gap:3px;flex:${p => p.flex || '1 1 150px'};`;
const FL = styled.label`font-size:.74rem;font-weight:700;color:#4b5563;text-transform:uppercase;letter-spacing:.04em;`;
const FSel = styled.select`height:36px;padding:0 10px;font-size:.84rem;border:1px solid #d1d5db;border-radius:6px;background:#fff;color:#111827;outline:none;&:focus{border-color:#0d9488;box-shadow:0 0 0 2px #ccfbf1;}`;
const FInp = styled.input`height:36px;padding:0 10px;font-size:.84rem;border:1px solid #d1d5db;border-radius:6px;background:#fff;color:#111827;outline:none;&:focus{border-color:#0d9488;}`;
const SearchBtn = styled.button`height:36px;padding:0 20px;font-size:.84rem;font-weight:700;background:#0d9488;color:#fff;border:none;border-radius:6px;cursor:pointer;display:flex;align-items:center;gap:6px;&:hover{background:#0f766e;}`;
const ResetBtn = styled.button`height:36px;padding:0 16px;font-size:.84rem;font-weight:700;background:#f8fafc;color:#475569;border:1px solid #d1d5db;border-radius:6px;cursor:pointer;display:flex;align-items:center;gap:6px;transition:all .15s ease;&:hover{background:#f1f5f9;color:#1e293b;border-color:#94a3b8;}`;

// ─── Form Panel ────────────────────────────────────────────────────────────────
const FormPanel = styled.div`overflow:hidden;border-bottom:2px solid #0d9488;animation:${openAnim} .4s ease both;`;
const FPHead = styled.div`display:flex;align-items:center;justify-content:space-between;padding:10px 20px;background:#f0fdf4;border-bottom:1px solid #d1fae5;`;
const FPTitle = styled.div`font-size:.88rem;font-weight:700;color:#0d9488;display:flex;align-items:center;gap:8px;`;
const CloseFP = styled.button`width:28px;height:28px;border-radius:50%;border:1px solid #d1fae5;background:#fff;cursor:pointer;font-size:1.1rem;color:#6b7280;display:flex;align-items:center;justify-content:center;&:hover{background:#fee2e2;color:#dc2626;}`;
const FGrid = styled.div`display:grid;grid-template-columns:repeat(6,1fr);gap:8px 14px;padding:16px 20px;`;
const Field = styled.div`display:flex;flex-direction:column;gap:3px;grid-column:span ${p => p.span || 1};`;
const Lbl = styled.label`font-size:.76rem;font-weight:600;color:#374151;&::after{content:${p => p.req ? '" *"' : '""'};color:#ef4444;}`;
const Inp = styled.input`height:34px;padding:0 9px;font-size:.84rem;border:1px solid #d1d5db;border-radius:5px;background:${p => p.readOnly ? '#f3f4f6' : '#fff'};color:${p => p.readOnly ? '#6b7280' : '#111827'};outline:none;width:100%;box-sizing:border-box;&:focus{border-color:#0d9488;box-shadow:0 0 0 2px #ccfbf1;}`;
const Sel = styled.select`height:34px;padding:0 8px;font-size:.84rem;border:1px solid #d1d5db;border-radius:5px;background:#fff;color:#111827;outline:none;width:100%;box-sizing:border-box;&:focus{border-color:#0d9488;box-shadow:0 0 0 2px #ccfbf1;}&:disabled{background:#f3f4f6;color:#6b7280;}`;
const Txta = styled.textarea`padding:6px 9px;font-size:.84rem;border:1px solid #d1d5db;border-radius:5px;resize:vertical;min-height:50px;width:100%;box-sizing:border-box;&:focus{border-color:#0d9488;outline:none;}`;
const SecDiv = styled.div`grid-column:span 6;border-top:1px solid #e5e7eb;margin:8px 0 4px;padding-top:8px;font-size:.76rem;font-weight:800;color:#0d9488;text-transform:uppercase;letter-spacing:.05em;`;
const IRow = styled.div`display:flex;align-items:center;gap:4px;`;
const IconBtn = styled.button`height:34px;padding:0 12px;font-size:.82rem;background:#0d9488;color:#fff;border:none;border-radius:5px;cursor:pointer;white-space:nowrap;flex-shrink:0;&:hover{background:#0f766e;}&:disabled{opacity:.5;cursor:not-allowed;}`;
const FActions = styled.div`display:flex;gap:10px;justify-content:flex-end;padding:12px 20px 18px;border-top:1px solid #e5e7eb;margin-top:8px;`;
const SmBtn = styled.button`height:34px;padding:0 22px;font-size:.82rem;font-weight:700;border-radius:5px;border:none;cursor:pointer;background:${p => p.secondary ? '#e5e7eb' : '#0d9488'};color:${p => p.secondary ? '#374151' : '#fff'};&:hover{opacity:.88;}&:disabled{opacity:.5;cursor:not-allowed;}`;

// ─── Active Admission Banner ───────────────────────────────────────────────────
const ActiveBanner = styled.div`
  grid-column:span 6;
  background:#fef9c3;border:1.5px solid #fde047;border-radius:7px;
  padding:10px 14px;display:flex;align-items:center;gap:10px;
  font-size:.78rem;color:#713f12;font-weight:500;
`;

const FieldError = styled.span`
  color: #ef4444;
  font-size: 0.65rem;
  font-weight: 600;
  margin-top: 2px;
  display: block;
`;

// ─── High Risk Toggle & Alert Box ─────────────────────────────────────────────
const ToggleSwitchWrapper = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
`;
const ToggleTrack = styled.div`
  width: 44px;
  height: 24px;
  background: ${p => p.active ? (p.color || "#0d9488") : "#cbd5e1"};
  border-radius: 12px;
  position: relative;
  transition: background 0.25s ease;
  box-shadow: inset 0 1px 2px rgba(0,0,0,0.15);
`;
const ToggleThumb = styled.div`
  width: 18px;
  height: 18px;
  background: #ffffff;
  border-radius: 50%;
  position: absolute;
  top: 3px;
  left: ${p => p.active ? "23px" : "3px"};
  transition: left 0.25s ease;
  box-shadow: 0 1px 4px rgba(0,0,0,0.25);
`;
const HighRiskBox = styled.div`
  grid-column: span 6;
  background: #fff5f5;
  border: 1.5px solid #fca5a5;
  border-left: 4px solid #dc2626;
  border-radius: 8px;
  padding: 12px 16px;
  margin-top: 2px;
  animation: ${fadeIn} 0.25s ease both;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px 14px;
`;

// ─── Room History Timeline ─────────────────────────────────────────────────────
const TimelineWrap = styled.div`grid-column:span 6;background:#f8fafc;border:1px solid #e5e7eb;border-radius:8px;padding:14px 16px;margin-top:6px;`;
const TimelineTitle = styled.div`font-size:.72rem;font-weight:700;color:#0d9488;text-transform:uppercase;letter-spacing:.06em;margin-bottom:12px;display:flex;align-items:center;gap:8px;`;
const TLList = styled.div`display:flex;flex-direction:column;`;
const TLItem = styled.div`
  display:flex;align-items:flex-start;gap:12px;position:relative;
  padding-bottom:${p => p.last ? '0' : '18px'};
  &:not(:last-child)::before{content:"";position:absolute;left:10px;top:24px;bottom:0;width:2px;background:${p => p.active ? 'linear-gradient(#0d9488,#e5e7eb)' : '#e5e7eb'};}
`;
const TLDot = styled.div`width:22px;height:22px;border-radius:50%;flex-shrink:0;margin-top:1px;background:${p => p.active ? '#0d9488' : p.shift ? '#7e22ce' : '#94a3b8'};border:3px solid ${p => p.active ? '#ccfbf1' : p.shift ? '#e9d5ff' : '#e5e7eb'};`;
const TLBody = styled.div`flex:1;min-width:0;`;
const TLRoomNo = styled.div`font-size:.8rem;font-weight:700;color:#111827;display:flex;align-items:center;gap:6px;flex-wrap:wrap;`;
const TLMeta = styled.div`font-size:.67rem;color:#6b7280;margin-top:3px;display:flex;flex-wrap:wrap;gap:8px;`;
const TLBadge = styled.span`padding:1px 8px;border-radius:10px;font-size:.6rem;font-weight:700;background:${p => p.active ? '#dcfce7' : p.shift ? '#f3e8ff' : p.cleaned ? '#eff6ff' : '#f3f4f6'};color:${p => p.active ? '#166534' : p.shift ? '#7e22ce' : p.cleaned ? '#1d4ed8' : '#6b7280'};`;
const TLDays = styled.span`padding:1px 8px;border-radius:10px;font-size:.6rem;font-weight:700;background:#fef3c7;color:#92400e;`;

// ─── Already Admitted Modal ────────────────────────────────────────────────────
const AlertMC = styled(ModalContainer)`max-width:420px;animation:${popIn} .22s ease;`;
const AlertBody = styled(ModalBody)`padding:24px;text-align:center;`;
const AlertIcon = styled.div`font-size:3rem;margin-bottom:12px;`;
const AlertMsg = styled.div`font-size:.88rem;color:#374151;line-height:1.6;margin-bottom:16px;`;
const AlertIP = styled.div`display:inline-block;padding:6px 18px;border-radius:20px;background:#fef3c7;border:1px solid #fde68a;font-size:.85rem;font-weight:800;color:#92400e;letter-spacing:.04em;margin-bottom:6px;`;
const AlertMeta = styled.div`font-size:.72rem;color:#6b7280;margin-bottom:20px;`;
const AlertBtns = styled.div`display:flex;gap:10px;justify-content:center;`;
const ABtn = styled.button`height:34px;padding:0 20px;font-size:.78rem;font-weight:700;border-radius:6px;border:none;cursor:pointer;background:${p => p.primary ? '#0d9488' : '#e5e7eb'};color:${p => p.primary ? '#fff' : '#374151'};&:hover{opacity:.88;}`;

// ─── Generic Confirm Modal ─────────────────────────────────────────────────────
const ConfirmMC = styled(ModalContainer)`max-width:440px;animation:${popIn} .22s ease;`;
const ConfirmBody = styled(ModalBody)`padding:28px 24px 20px;text-align:center;`;
const ConfirmIcon = styled.div`font-size:2.8rem;margin-bottom:12px;`;
const ConfirmTitle = styled.div`font-size:1rem;font-weight:700;color:#111827;margin-bottom:8px;`;
const ConfirmMsg = styled.div`font-size:.83rem;color:#6b7280;line-height:1.65;margin-bottom:20px;`;
const ConfirmBtns = styled.div`display:flex;gap:10px;justify-content:center;`;
const CBtn = styled.button`height:34px;padding:0 22px;font-size:.78rem;font-weight:700;border-radius:6px;border:none;cursor:pointer;background:${p => p.danger ? '#dc2626' : p.primary ? '#0d9488' : '#e5e7eb'};color:${p => (p.danger || p.primary) ? '#fff' : '#374151'};&:hover{opacity:.88;}`;

// ─── Generic Info Modal ────────────────────────────────────────────────────────
const InfoMC = styled(ModalContainer)`max-width:400px;animation:${popIn} .22s ease;`;
const InfoBody = styled(ModalBody)`padding:28px 24px 20px;text-align:center;`;
const InfoIcon = styled.div`font-size:2.8rem;margin-bottom:12px;`;
const InfoTitle = styled.div`font-size:1rem;font-weight:700;color:#111827;margin-bottom:8px;`;
const InfoMsg = styled.div`font-size:.83rem;color:#6b7280;line-height:1.65;margin-bottom:20px;`;
const InfoBtns = styled.div`display:flex;gap:10px;justify-content:center;`;
const IBtn = styled.button`height:34px;padding:0 22px;font-size:.78rem;font-weight:700;border-radius:6px;border:none;cursor:pointer;background:${p => p.primary ? '#0d9488' : '#e5e7eb'};color:${p => p.primary ? '#fff' : '#374151'};&:hover{opacity:.88;}`;

// ─── Reason Modal (shared for Cancel and Edit) ────────────────────────────────
const ReasonMC = styled(ModalContainer)`max-width:460px;animation:${popIn} .22s ease;`;
const ReasonBody = styled(ModalBody)`padding:24px;`;
const ReasonTxta = styled.textarea`width:100%;box-sizing:border-box;padding:8px 10px;font-size:.8rem;border:1.5px solid #d1d5db;border-radius:6px;resize:vertical;min-height:80px;outline:none;&:focus{border-color:#0d9488;}`;
const ReasonBtns = styled.div`display:flex;gap:10px;justify-content:flex-end;margin-top:14px;`;

// ─── Table ─────────────────────────────────────────────────────────────────────
const TTBar = styled.div`display:flex;align-items:center;justify-content:space-between;padding:10px 20px;border-bottom:1px solid #e5e7eb;flex-wrap:wrap;gap:8px;`;
const TableSelect = styled.select`
  height: 28px;
  width: 72px;
  padding: 0 6px;
  font-size: .75rem;
  font-weight: 600;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  background: #fff;
  color: #1f2937;
  cursor: pointer;
  outline: none;
  &:focus {
    border-color: #0d9488;
  }
`;
const TopScrollContainer = styled.div`
  overflow-x: auto;
  overflow-y: hidden;
  height: 12px;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 #f1f5f9;

  &::-webkit-scrollbar {
    height: 8px;
  }
  &::-webkit-scrollbar-track {
    background: #f1f5f9;
  }
  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
`;

const TWrap = styled.div`
  overflow-x: auto;
  overflow-y: hidden;
  width: 100%;
  scrollbar-width: none;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    display: none;
    height: 0;
    width: 0;
  }
`;
const Tbl = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: .82rem;
`;
const Thead = styled.thead`background:#f9fafb;`;
const Th = styled.th`
  padding: 10px 12px;
  text-align: left;
  font-size: .72rem;
  font-weight: 700;
  color: #4b5563;
  text-transform: uppercase;
  letter-spacing: .05em;
  border-bottom: 2px solid #e5e7eb;
  background: #f9fafb;
  white-space: nowrap;
`;
const SortTh = styled(Th)`
  cursor: pointer;
  user-select: none;
  transition: color 0.15s ease, background-color 0.15s ease;
  &:hover {
    color: #0d9488;
    background-color: #f0fdf4;
  }
`;
const StickyTh = styled(Th)`
  position: sticky;
  left: ${p => p.$left || "0px"};
  z-index: 10;
  background: #f9fafb;
  ${p => p.$shadow && `box-shadow: 3px 0 6px -2px rgba(0,0,0,0.12); border-right: 1px solid #e5e7eb;`}
`;
const StickySortTh = styled(SortTh)`
  position: sticky;
  left: ${p => p.$left || "0px"};
  z-index: 10;
  background: #f9fafb;
  ${p => p.$shadow && `box-shadow: 3px 0 6px -2px rgba(0,0,0,0.12); border-right: 1px solid #e5e7eb;`}
`;
const Tr = styled.tr`
  border-bottom: 1px solid #f3f4f6;
  animation: ${fadeIn} .28s ease both;
  animation-delay: ${p => p.i * .035}s;
  &:hover { background: #f0fdf4; }
  &:hover > td { background: #f0fdf4 !important; }
`;
const Td = styled.td`
  padding: 9px 12px;
  color: #374151;
  white-space: nowrap;
  border-bottom: 1px solid #f3f4f6;
  background: #ffffff;
`;
const StickyTd = styled(Td)`
  position: sticky;
  left: ${p => p.$left || "0px"};
  z-index: 5;
  background: #ffffff;
  ${p => p.$shadow && `box-shadow: 3px 0 6px -2px rgba(0,0,0,0.12); border-right: 1px solid #e5e7eb;`}
`;
const StickyRightTh = styled(Th)`
  position: sticky;
  right: ${p => p.$right || "0px"};
  z-index: 10;
  background: #f9fafb;
  box-shadow: -3px 0 6px -2px rgba(0,0,0,0.12);
  border-left: 1px solid #e5e7eb;
`;
const StickyRightTd = styled(Td)`
  position: sticky;
  right: ${p => p.$right || "0px"};
  z-index: 5;
  background: #ffffff;
  box-shadow: -3px 0 6px -2px rgba(0,0,0,0.12);
  border-left: 1px solid #e5e7eb;
`;
const Badge = styled.span`padding:3px 10px;border-radius:20px;font-size:.7rem;font-weight:700;background:${p => p.t === 'admitted' ? '#dcfce7' : p.t === 'discharged' ? '#dbeafe' : '#fee2e2'};color:${p => p.t === 'admitted' ? '#166534' : p.t === 'discharged' ? '#1d4ed8' : '#991b1b'};`;
const RoomHistBtn = styled.button`height:26px;padding:0 10px;font-size:.68rem;font-weight:600;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:10px;cursor:pointer;&:hover{background:#dbeafe;}`;
const RoomSourceTag = styled.span`font-size:.6rem;font-weight:700;padding:2px 6px;border-radius:6px;margin-left:4px;vertical-align:middle;background:${p => p.src === 'shifting' ? '#f3e8ff' : '#f0fdf4'};color:${p => p.src === 'shifting' ? '#7e22ce' : '#166534'};`;
const ConvertActionBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: #f0fdf4;
  border: 1.5px solid #86efac;
  color: #059669;
  cursor: pointer;
  transition: all 0.16s ease;
  &:hover {
    background: #059669;
    color: #ffffff;
    border-color: #059669;
    transform: scale(1.08);
    box-shadow: 0 3px 8px rgba(5, 150, 105, 0.3);
  }
`;

// ─── Dropdown ──────────────────────────────────────────────────────────────────
const AW = styled.div`position:relative;display:inline-block;`;
const DotB = styled.button`width:28px;height:28px;border-radius:50%;border:1px solid #e5e7eb;background:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:1rem;color:#6b7280;&:hover{background:#f3f4f6;}`;
const Drop = styled.div`
  position: fixed;
  ${p => p.placement === "top" ? `bottom: ${p.bottom}px;` : `top: ${p.top}px;`}
  left: ${p => p.left}px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 7px;
  box-shadow: 0 8px 28px rgba(0,0,0,.16);
  z-index: 9999;
  min-width: 200px;
  max-height: ${p => p.maxHeight || 280}px;
  overflow-y: auto;
  overflow-x: hidden;
  animation: ${fadeIn} .14s ease;

  &::-webkit-scrollbar {
    width: 5px;
  }
  &::-webkit-scrollbar-track {
    background: #f1f1f1;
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
const DI = styled.button`width:100%;padding:9px 14px;text-align:left;font-size:.78rem;font-weight:500;background:none;border:none;outline:none;display:flex;align-items:center;gap:8px;color:${p => p.disabled ? '#9ca3af' : p.danger ? '#dc2626' : '#374151'};cursor:${p => p.disabled ? 'not-allowed' : 'pointer'};&:hover:not(:disabled),&:focus:not(:disabled){background:${p => p.danger ? '#fff1f2' : '#f0fdf4'};color:${p => p.danger ? '#dc2626' : '#0d9488'};box-shadow:inset 3px 0 0 #0d9488;}`;

// ─── Pagination ────────────────────────────────────────────────────────────────
const Pager = styled.div`display:flex;align-items:center;justify-content:space-between;padding:10px 20px;border-top:1px solid #e5e7eb;font-size:.75rem;color:#6b7280;flex-wrap:wrap;gap:6px;`;
const PB = styled.button`height:28px;padding:0 13px;font-size:.75rem;border:1px solid #e5e7eb;border-radius:4px;background:${p => p.active ? '#0d9488' : '#fff'};color:${p => p.active ? '#fff' : '#374151'};cursor:pointer;&:disabled{opacity:.45;cursor:default;}&:hover:not(:disabled){background:${p => p.active ? '#0d9488' : '#f3f4f6'};}`;

// ─── Room Picker ───────────────────────────────────────────────────────────────
const RMC = styled(ModalContainer)`width:96vw;max-width:1400px;max-height:94vh;`;
const RMB = styled(ModalBody)`background:#f8fafc;padding:10px 14px;`;
const FBR = styled.div`
  display: flex;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 12px;
  align-items: flex-end;
  flex-wrap: wrap;
`;
const FFR = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1 1 140px;
  min-width: 120px;
`;
const FLR = styled.label`font-size:.68rem;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:.04em;`;
const FIR = styled.input`height:32px;padding:0 9px;font-size:.78rem;border:1px solid #d1d5db;border-radius:5px;background:#fff;outline:none;width:100%;box-sizing:border-box;&:focus{border-color:#0d9488;}`;
const FSelR = styled.select`height:32px;padding:0 9px;font-size:.78rem;border:1px solid #d1d5db;border-radius:5px;background:#fff;outline:none;width:100%;box-sizing:border-box;cursor:pointer;&:focus{border-color:#0d9488;}`;
const FBR2 = styled.button`height:32px;padding:0 16px;font-size:.78rem;font-weight:700;border-radius:5px;border:none;cursor:pointer;background:${p => p.clear ? '#6b7280' : '#0d9488'};color:#fff;align-self:flex-end;white-space:nowrap;&:hover{opacity:.88;}`;
const LBar = styled.div`display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;padding:6px 12px;background:#fff;border:1px solid #e5e7eb;border-radius:6px;`;
const LI = styled.div`display:flex;align-items:center;gap:5px;font-size:.72rem;font-weight:500;color:#6b7280;`;
const LD = styled.span`display:inline-block;width:12px;height:12px;border-radius:3px;background:${p => p.c};flex-shrink:0;`;
const BS2 = styled.div`background:#fff;border:1px solid #e5e7eb;border-radius:8px;margin-bottom:8px;overflow:hidden;animation:${slideUp2} .25s ease both;animation-delay:${p => p.i * 40}ms;`;
const BH2 = styled.div`padding:5px 10px;background:#f0fdf4;border-bottom:1px solid #e5e7eb;font-size:.76rem;font-weight:700;color:#0d9488;`;
const FG2 = styled.div`padding:7px 10px;`;
const FL2 = styled.div`font-size:.64rem;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.06em;margin-bottom:5px;display:flex;align-items:center;gap:6px;&::after{content:"";flex:1;height:1px;background:#e5e7eb;}`;
const BedMiniSVG = ({ color = "#64748b", size = 16 }) => (
  <svg width={size} height={Math.round(size * 0.7)} viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <path d="M1 14V3C1 2.45 1.45 2 2 2C2.55 2 3 2.45 3 3V9H13V5C13 4.45 13.45 4 14 4H22C22.55 4 23 4.45 23 5V14" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M1 10H23" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M5 6C5 5.45 5.45 5 6 5H8C8.55 5 9 5.45 9 6C9 6.55 8.55 7 8 7H6C5.45 7 5 6.55 5 6Z" fill={color} />
    <path d="M2 14V16M22 14V16" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const RG2 = styled.div`
  display:grid;
  grid-template-columns:repeat(5,minmax(0,1fr));
  gap:7px;
  margin-bottom:4px;
  @media (max-width:1100px){grid-template-columns:repeat(4,minmax(0,1fr));}
  @media (max-width:820px){grid-template-columns:repeat(2,minmax(0,1fr));}
`;
const RC = styled.div`
  border:1.5px solid ${p => p.hasOccupied ? '#fca5a5' : '#e2e8f0'};
  border-radius:7px;overflow:hidden;background:#fff;
  box-shadow:0 1px 3px rgba(0,0,0,0.06);transition:all .14s ease;
  display:flex;flex-direction:column;
  &:hover{border-color:#0d9488;box-shadow:0 3px 10px rgba(0,0,0,0.08);}
`;
const RCT = styled.div`
  display:flex;align-items:center;justify-content:space-between;padding:5px 8px;
  background:${p => p.hasOccupied ? '#fff5f5' : '#f8fafc'};
  border-bottom:1px solid ${p => p.hasOccupied ? '#fee2e2' : '#e2e8f0'};
`;
const RNum = styled.span`font-size:.78rem;font-weight:800;color:#0f172a;`;
const RSP = styled.span`font-size:.58rem;font-weight:800;padding:1px 6px;border-radius:10px;background:${p => p.s === 'available' ? '#dcfce7' : p.s === 'occupied' ? '#fee2e2' : p.s === 'not-cleaned' ? '#fef3c7' : p.s === 'reserved' ? '#ede9fe' : '#f1f5f9'};color:${p => p.s === 'available' ? '#15803d' : p.s === 'occupied' ? '#b91c1c' : p.s === 'not-cleaned' ? '#b45309' : p.s === 'reserved' ? '#6d28d9' : '#334155'};text-transform:capitalize;`;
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

const BRow = styled.div`display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:5px;padding:6px 8px;`;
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
const RT2 = styled.span`font-size:.58rem;font-weight:700;color:#64748b;background:#fff;border:1px solid #e2e8f0;padding:1px 5px;border-radius:4px;text-transform:uppercase;max-width:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;`;
const Skel = styled.div`height:100px;border-radius:7px;background:linear-gradient(90deg,#e2e8f0 25%,#f1f5f9 50%,#e2e8f0 75%);background-size:200% 100%;animation:${pulse} 1.4s ease-in-out infinite;`;
const NR = styled.div`text-align:center;padding:30px;color:#6b7280;font-size:.8rem;`;

// ─── Room History Modal ────────────────────────────────────────────────────────
const RHModal = styled(ModalContainer)`max-width:620px;max-height:90vh;`;
const RHBody = styled(ModalBody)`padding:0;background:#f8fafc;overflow-y:auto;max-height:calc(90vh - 56px);`;
const RHSection = styled.div`padding:10px 20px 6px;font-size:.7rem;font-weight:700;color:#fff;text-transform:uppercase;letter-spacing:.08em;background:${p => p.shift ? 'linear-gradient(90deg,#7e22ce,#9333ea)' : 'linear-gradient(90deg,#0d9488,#0f766e)'};display:flex;align-items:center;gap:8px;position:sticky;top:0;z-index:2;`;
const RHSectionCount = styled.span`background:rgba(255,255,255,.25);padding:1px 8px;border-radius:10px;font-size:.65rem;`;
const RHCard = styled.div`margin:10px 16px;background:#fff;border-radius:8px;border:1.5px solid ${p => p.active ? '#0d9488' : p.shift ? '#c084fc' : '#e5e7eb'};overflow:hidden;animation:${fadeIn} .2s ease both;animation-delay:${p => p.i * .05}s;box-shadow:${p => p.active ? '0 0 0 3px #ccfbf1' : 'none'};`;
const RHCardHead = styled.div`display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:${p => p.active ? '#f0fdf4' : p.shift ? '#faf5ff' : '#f9fafb'};border-bottom:1px solid ${p => p.active ? '#bbf7d0' : p.shift ? '#e9d5ff' : '#f3f4f6'};`;
const RHRoomLabel = styled.div`font-size:.9rem;font-weight:800;color:#111827;`;
const RHRoomSub = styled.div`font-size:.64rem;color:#9ca3af;margin-top:1px;`;
const RHStatusPill = styled.span`padding:3px 10px;border-radius:12px;font-size:.64rem;font-weight:700;white-space:nowrap;background:${p => p.active ? '#dcfce7' : p.cleaned ? '#dbeafe' : p.shift ? '#f3e8ff' : '#f3f4f6'};color:${p => p.active ? '#166534' : p.cleaned ? '#1d4ed8' : p.shift ? '#7e22ce' : '#6b7280'};`;
const RHGrid = styled.div`display:grid;grid-template-columns:1fr 1fr;gap:1px;background:#f3f4f6;`;
const RHCell = styled.div`padding:9px 14px;background:#fff;`;
const RHCLbl = styled.div`font-size:.6rem;font-weight:600;color:#9ca3af;text-transform:uppercase;letter-spacing:.05em;`;
const RHCVal = styled.div`font-size:.76rem;color:#111827;font-weight:600;margin-top:2px;`;
const RHFooter = styled.div`padding:8px 14px;background:${p => p.active ? '#f0fdf4' : p.shift ? '#faf5ff' : '#f8fafc'};border-top:1px solid ${p => p.active ? '#bbf7d0' : p.shift ? '#e9d5ff' : '#f3f4f6'};font-size:.7rem;font-weight:600;color:${p => p.active ? '#166534' : p.shift ? '#7e22ce' : '#374151'};display:flex;align-items:center;gap:8px;`;

// ─── Print Slip (Styled for thermal label 97.5mm x 51.0mm) ───────────────────
const PMC = styled(ModalContainer)`max-width:520px;`;
const PMB = styled(ModalBody)`padding:0;background:#fff;`;
const Slip = styled.div`
  width: 97.5mm;
  height: 51.0mm;
  max-width: 100%;
  padding: 2.5mm 9mm 2mm 3.5mm;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
  color: #000;
  border: 1px dashed #94a3b8;
  margin: 16px auto;
  box-sizing: border-box;
  background: #fff;
  overflow: hidden;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
`;
const SlipTopRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-bottom: 3px;
  gap: 6px;
`;
const SR = styled.div`display:flex;justify-content:space-between;gap:6px;align-items:flex-start;`;
const SL = styled.div`flex:1;min-width:0;display:flex;flex-direction:column;gap:0.5px;`;
const SRt = styled.div`flex:0 0 auto;text-align:left;display:flex;flex-direction:column;gap:1px;white-space:nowrap;`;
const SBig = styled.div`font-size:16px;font-weight:800;line-height:1.15;white-space:nowrap;text-align:right;`;
const SLn = styled.div`margin:0;font-size:10.5px;font-weight:700;line-height:1.22;letter-spacing:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#000;`;
const SBold = styled.div`font-weight:800;margin:0 0 1px 0;font-size:11.5px;line-height:1.22;letter-spacing:normal;white-space:normal;word-break:break-word;color:#000;`;
const PA = styled.div`display:flex;justify-content:flex-end;gap:8px;padding:12px 16px;border-top:1px solid #e5e7eb;`;
const PBt = styled.button`height:32px;padding:0 16px;font-size:.78rem;font-weight:600;border-radius:4px;border:none;cursor:pointer;background:${p => p.sec ? '#e5e7eb' : '#7c3aed'};color:${p => p.sec ? '#374151' : '#fff'};&:hover{opacity:.88;}`;

// ─── Slip & Label Helpers ───────────────────────────────────────────────────
const getSlipPatientLine = (pd, nameFn) => {
  if (!pd) return "";
  const gRaw = String(pd.gender || "").trim().toUpperCase();
  const cleanGender = gRaw.startsWith("F") ? "F" : (gRaw.startsWith("M") ? "M" : gRaw);
  const ageUnit = pd.age_type === "M" ? "M" : pd.age_type === "D" ? "D" : "Y";
  const ageVal = pd.age !== undefined && pd.age !== null && pd.age !== "" ? `${pd.age} ${ageUnit}` : "";
  return [nameFn(pd).toUpperCase(), ageVal, cleanGender].filter(Boolean).join(" / ");
};

const getSlipAddressLines = (pd) => {
  if (!pd) return [];
  const rawPerm = String(pd.permanent_address || "").trim();
  const permParts = rawPerm ? rawPerm.split(/[\n,]+/).map(s => s.trim().toUpperCase()).filter(Boolean) : [];
  const extraParts = [pd.area, pd.city, pd.state]
    .filter(Boolean)
    .map(s => String(s).trim().toUpperCase())
    .filter(Boolean);
  const lines = [];
  [...permParts, ...extraParts].forEach(part => {
    if (part && !lines.includes(part)) lines.push(part);
  });
  return lines;
};

const getCustomerTypeDisplay = (pd) => {
  if (!pd) return "";
  const insName = pd.insuranceCompanyName || pd.insurance_company || "";
  const pkgName = pd.package_name || pd.packageName || "";
  const cType = pd.customerType || pd.customer_type || "";
  if (insName) return String(insName).trim().toUpperCase();
  if (pkgName) return String(pkgName).trim().toUpperCase();
  if (cType) return String(cType).trim().toUpperCase();
  return "";
};

const normalizeRelationshipPrefix = (gType, pd = {}) => {
  const t = String(gType || "").trim().toLowerCase();
  if (t === "w/o" || t === "wife of" || t === "wife") return "W/o";
  if (t === "s/o" || t === "son of" || t === "son") return "S/o";
  if (t === "d/o" || t === "daughter of" || t === "daughter") return "D/o";
  if (t === "f/o" || t === "father of" || t === "father") return "F/o";
  if (t === "h/o" || t === "husband of" || t === "husband" || t === "spouse") return "H/o";
  if (t === "m/o" || t === "mother of" || t === "mother") return "M/o";
  if (t === "c/o" || t === "care of") return "C/o";

  // Never display "Guardian" or "GUARDIAN"
  const cleanGender = String(pd.gender || "").trim().toUpperCase();
  const salutation = String(pd.salutation || "").trim().toUpperCase();
  const marital = String(pd.marital_status || pd.maritalStatus || "").trim().toUpperCase();
  const patName = String(pd.patient_name || pd.firstName || pd.name || "").trim().toUpperCase();
  const age = Number(pd.age);

  if (cleanGender.startsWith("F")) {
    if (salutation.includes("MRS") || patName.startsWith("MRS.") || patName.startsWith("MRS ") || marital.includes("MARRIED") || (!isNaN(age) && age >= 21)) {
      return "W/o";
    }
    if (salutation.includes("MS") || salutation.includes("MISS") || (!isNaN(age) && age < 21)) {
      return "D/o";
    }
    return "W/o";
  } else if (cleanGender.startsWith("M")) {
    return "S/o";
  } else {
    if (salutation.includes("MRS") || patName.startsWith("MRS.") || patName.startsWith("MRS ")) return "W/o";
    if (salutation.includes("MR") || patName.startsWith("MR.") || patName.startsWith("MR ")) return "S/o";
    if (salutation.includes("MS") || salutation.includes("MISS")) return "D/o";
    return "W/o";
  }
};

const getGuardianDisplay = (pd) => {
  if (!pd) return "";
  let gName = String(pd.guardian_name || pd.guardianName || "").trim();
  let gType = String(pd.guardian_type || pd.guardianType || "").trim();

  if (!gName) {
    if (pd.spouseName || pd.spouse_name) {
      gName = String(pd.spouseName || pd.spouse_name).trim();
      if (!gType || /guardian/i.test(gType)) {
        const cleanGender = String(pd.gender || "").toUpperCase().startsWith("M") ? "MALE" : "FEMALE";
        gType = cleanGender === "MALE" ? "H/o" : "W/o";
      }
    } else if (pd.fatherName || pd.father_name) {
      gName = String(pd.fatherName || pd.father_name).trim();
      if (!gType || /guardian/i.test(gType)) {
        const cleanGender = String(pd.gender || "").toUpperCase().startsWith("F") ? "FEMALE" : "MALE";
        gType = cleanGender === "FEMALE" ? "D/o" : "S/o";
      }
    } else if (pd.motherName || pd.mother_name) {
      gName = String(pd.motherName || pd.mother_name).trim();
      if (!gType || /guardian/i.test(gType)) {
        const cleanGender = String(pd.gender || "").toUpperCase().startsWith("F") ? "FEMALE" : "MALE";
        gType = cleanGender === "FEMALE" ? "D/o" : "S/o";
      }
    } else if (pd.attender_name) {
      gName = String(pd.attender_name).trim();
      if (!gType || /guardian/i.test(gType)) {
        const cleanGender = String(pd.gender || "").toUpperCase().startsWith("F") ? "FEMALE" : "MALE";
        const rel = pd.attender_relationship ? (
          pd.attender_relationship.toLowerCase() === "spouse" ? (cleanGender === "MALE" ? "H/o" : "W/o") :
          pd.attender_relationship.toLowerCase() === "father" ? (cleanGender === "FEMALE" ? "D/o" : "S/o") :
          pd.attender_relationship.toLowerCase() === "mother" ? (cleanGender === "FEMALE" ? "D/o" : "S/o") :
          pd.attender_relationship
        ) : (cleanGender === "FEMALE" ? "W/o" : "S/o");
        gType = rel;
      }
    }
  }

  if (!gName) return "";

  const prefixMatch = gName.match(/^(w\/o|s\/o|d\/o|f\/o|h\/o|m\/o|c\/o|guardian)\s*[:.-]?\s*/i);
  if (prefixMatch) {
    if (!gType || /guardian/i.test(gType)) {
      gType = prefixMatch[1];
    }
    gName = gName.slice(prefixMatch[0].length).trim();
  }

  const prefix = normalizeRelationshipPrefix(gType, pd);
  return `${prefix} ${gName.toUpperCase()}`.trim();
};

const getDoctorDisplayName = (docVal, docNameFromRecord, docList) => {
  const isId = (str) => {
    if (!str) return false;
    const clean = String(str).replace(/^(dr|doctor)[\s.]+/i, "").trim();
    if (!clean) return false;
    if (/^\d+$/.test(clean)) return true; // pure numeric e.g. "60195", "50203"
    if (/^[A-Za-z]{1,4}\d+$/i.test(clean) && clean.length <= 8) return true; // alphanumeric e.g. "VC005"
    return false;
  };

  const candidates = [docVal, docNameFromRecord].filter(Boolean).map(s => String(s).trim());

  // 1. If any candidate is already a real doctor name (NOT an ID), prioritize and format it!
  for (const cand of candidates) {
    if (!isId(cand) && cand !== "-" && cand.length > 2) {
      let clean = cand.replace(/^(dr|doctor)[\s.]+/i, "").replace(/^(dr|doctor)[\s.]+/i, "").trim();
      if (clean) {
        return /^[a-z]\./i.test(clean) ? `DR.${clean.toUpperCase()}` : `DR. ${clean.toUpperCase()}`;
      }
    }
  }

  // 2. If candidates are IDs, look up in docList
  for (const cand of candidates) {
    const cleanId = cand.replace(/^(dr|doctor)[\s.]+/i, "").trim().toLowerCase();
    if (docList && Array.isArray(docList)) {
      const found = docList.find(d => {
        const empId = String(d.employeeId || d.id || d.emp_id || "").trim().toLowerCase();
        return empId === cleanId || empId === cand.toLowerCase();
      });
      if (found?.employeeName) {
        let clean = String(found.employeeName).replace(/^(dr|doctor)[\s.]+/i, "").replace(/^(dr|doctor)[\s.]+/i, "").trim();
        return /^[a-z]\./i.test(clean) ? `DR.${clean.toUpperCase()}` : `DR. ${clean.toUpperCase()}`;
      }
    }
  }

  // 3. Fallback
  const fallback = candidates[0] || "";
  if (!fallback || fallback === "-") return "";
  let clean = fallback.replace(/^(dr|doctor)[\s.]+/i, "").trim();
  return /^[a-z]\./i.test(clean) ? `DR.${clean.toUpperCase()}` : `DR. ${clean.toUpperCase()}`;
};

// ─── Room Shifting Modal wrapper ───────────────────────────────────────────────
const ShiftMC = styled(ModalContainer)`max-width:860px;max-height:92vh;`;
const ShiftMB = styled(ModalBody)`padding:0;overflow-y:auto;background:#f8fafc;`;

// ─── View Admission Modal Styled Components ─────────────────────────────────
const ViewMC = styled(ModalContainer)`max-width:820px;max-height:90vh;display:flex;flex-direction:column;animation:${popIn} .22s ease;`;
const ViewBody = styled(ModalBody)`padding:18px 24px;overflow-y:auto;background:#f8fafc;display:flex;flex-direction:column;gap:14px;`;
const SectionBox = styled.div`background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:14px 16px;box-shadow:0 1px 2px rgba(0,0,0,0.03);`;
const SectionTitle = styled.div`font-size:.76rem;font-weight:700;color:#0f766e;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;display:flex;align-items:center;gap:6px;`;
const InfoGrid = styled.div`display:grid;grid-template-columns:repeat(auto-fit, minmax(${p => p.minWidth || '180px'}, 1fr));gap:10px 14px;`;
const InfoItem = styled.div`display:flex;flex-direction:column;gap:2px;`;
const InfoLbl = styled.span`font-size:.66rem;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.04em;`;
const InfoVal = styled.span`font-size:.82rem;font-weight:600;color:#1e293b;word-break:break-word;`;
const EditTimeline = styled.div`display:flex;flex-direction:column;gap:10px;margin-top:6px;`;
const EditCard = styled.div`background:#fff;border:1px solid #e2e8f0;border-left:3.5px solid #0d9488;border-radius:6px;padding:10px 14px;`;
const EditHeader = styled.div`display:flex;justify-content:space-between;align-items:center;font-size:.72rem;margin-bottom:4px;`;
const EditBy = styled.span`font-weight:700;color:#0f766e;`;
const EditDate = styled.span`color:#64748b;font-size:.68rem;`;
const EditReasonText = styled.div`font-size:.78rem;color:#334155;background:#f1f5f9;padding:6px 10px;border-radius:4px;margin-top:4px;`;



// ─── Code128B Barcode ──────────────────────────────────────────────────────────
const CODE128_PATTERNS = [
  "11011001100", "11001101100", "11001100110", "10010011000", "10010001100", "10001001100", "10011001000", "10011000100", "10001100100", "11001001000",
  "11001000100", "11000100100", "10110011100", "10011011100", "10011001110", "10111001100", "10011101100", "10011100110", "11001110010", "11001011100",
  "11001001110", "11011100100", "11001110100", "11101101110", "11101001100", "11100101100", "11100100110", "11101100100", "11100110100", "11100110010",
  "11011011000", "11011000110", "11000110110", "10100011000", "10001011000", "10001000110", "10110001000", "10001101000", "10001100010", "11010001000",
  "11000101000", "11000100010", "10110111000", "10110001110", "10001101110", "10111011000", "10111000110", "10001110110", "11101110110", "11010001110",
  "11000101110", "11011101000", "11011100010", "11011101110", "11101011000", "11101000110", "11100010110", "11101101000", "11101100010", "11100011010",
  "11101111010", "11001000010", "11110001010", "10100110000", "10100001100", "10010110000", "10010000110", "10000101100", "10000100110", "10110010000",
  "10110000100", "10011010000", "10011000010", "10000110100", "10000110010", "11000010010", "11001010000", "11110111010", "11000010100", "10001111010",
  "10100111100", "10010111100", "10010011110", "10111100100", "10011110100", "10011110010", "11110100100", "11110010100", "11110010010", "11011011110",
  "11011110110", "11110110110", "10101111000", "10100011110", "10001011110", "10111101000", "10111100010", "11110101000", "11110100010", "10111011110",
  "10111101110", "11101011110", "11110101110", "11010000100", "11010010000", "11010011100", "1100011101011",
];
const START_B = 104;
function encodeCode128(text) {
  const bars = ["11010010000"];
  let checksum = START_B;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i) - 32;
    if (c < 0 || c > 95) continue;
    checksum += (i + 1) * c;
    bars.push(CODE128_PATTERNS[c] || CODE128_PATTERNS[0]);
  }
  bars.push(CODE128_PATTERNS[checksum % 103] || CODE128_PATTERNS[0]);
  bars.push("1100011101011");
  return bars.join("");
}
function BarcodeSVG({ value = "", width = 140, height = 25, showText = false }) {
  const svgRef = useRef(null);
  useEffect(() => {
    if (!value || !svgRef.current) return;
    try {
      JsBarcode(svgRef.current, String(value).trim(), {
        format: "CODE128",
        displayValue: Boolean(showText),
        height: showText ? Math.max(height - 14, 16) : height,
        width: 1.5,
        margin: 0,
        fontSize: 10,
      });
      svgRef.current.setAttribute("preserveAspectRatio", "none");
      svgRef.current.setAttribute("shape-rendering", "crispEdges");
    } catch (e) {
      console.error("Barcode preview error:", e);
    }
  }, [value, height, showText]);

  if (!value) return null;
  return (
    <div style={{ width: `${width}px`, height: `${height}px`, display: "flex", alignItems: "center", overflow: "hidden", flexShrink: 0 }}>
      <svg ref={svgRef} style={{ display: "block", width: "100%", height: "100%" }} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════════════════════════════════════
const EMPTY = {
  uhid: "", ipNumber: "", admissionDateTime: "", admittingDoctor: "", consultingDoctor: "",
  roomNo: "", bedNo: "", reasonForAdmission: "",
  mlc_type: "", mlc_doc: null, mlc_remarks: "",
  attender_name: "", attender_relationship: "", attender_phone: "",
  is_high_risk: false, high_risk_reason: "", high_risk_date: new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }),
  salutation: "", firstName: "", middleName: "", lastName: "",
  dob: "", age: "", age_type: "Y", gender: "", mobilePhone: "", permanent_address: "",
  area: "", zipcode: "", city: "", state: "",
  spouseName: "", fatherName: "", relationship: "", aadhaar: "",
  customerType: "GENERAL", insuranceCompanyName: "", company_code: "",
  room_details: [], roomShitingDetails: [], edit_history: [],
};

const RELATIONSHIP_OPTIONS = [
  { value: "Father", label: "Father" },
  { value: "Mother", label: "Mother" },
  { value: "Spouse", label: "Spouse (Husband / Wife)" },
  { value: "Son", label: "Son" },
  { value: "Daughter", label: "Daughter" },
  { value: "Brother", label: "Brother" },
  { value: "Sister", label: "Sister" },
  { value: "Grandfather", label: "Grandfather" },
  { value: "Grandmother", label: "Grandmother" },
  { value: "Uncle", label: "Uncle" },
  { value: "Aunt", label: "Aunt" },
  { value: "Cousin", label: "Cousin" },
  { value: "Guardian", label: "Guardian / Caregiver" },
  { value: "Relative", label: "Relative" },
  { value: "Friend", label: "Friend" },
  { value: "Neighbour", label: "Neighbour" },
  { value: "Colleague", label: "Colleague" },
  { value: "Other", label: "Other" },
];

function safeParseList(value) {
  if (Array.isArray(value)) return value;
  if (!value || value === "[]" || value === "") return [];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : (parsed ? [parsed] : []);
    } catch (_) { }
    try {
      const j = value
        .replace(/OrderedDict\(\[/g, "{").replace(/\]\)/g, "}")
        .replace(/'/g, '"').replace(/\bTrue\b/g, "true")
        .replace(/\bFalse\b/g, "false").replace(/\bNone\b/g, "null")
        .replace(/,\s*([}\]])/g, "$1");
      const parsed = JSON.parse(j);
      return Array.isArray(parsed) ? parsed : (parsed ? [parsed] : []);
    } catch (_) { }
  }
  return [];
}

function normalizeAdm(adm) {
  if (!adm) return adm;
  adm.room_details = safeParseList(adm.room_details);
  adm.roomShitingDetails = safeParseList(adm.roomShitingDetails);
  return adm;
}

const getRoomStatus = beds => {
  if (!beds?.length) return "available";
  const s = beds.map(b => b.status);
  if (s.every(x => x === "Maintenance")) return "maintenance";
  if (s.every(x => x === "Occupied")) return "occupied";
  if (s.every(x => x === "Reserved")) return "reserved";
  if (s.every(x => x === "Available - Not Cleaned")) return "not-cleaned";
  if (s.some(x => x === "Occupied") && s.some(x => x === "Available" || x === "Available - Not Cleaned")) return "partial";
  if (s.some(x => x === "Occupied")) return "partial";
  if (s.some(x => x === "Reserved")) return "reserved";
  if (s.some(x => x === "Available - Not Cleaned")) return "not-cleaned";
  return "available";
};

const getActiveRoom = adm => {
  if (!adm) return { roomNo: "-", bedNo: "-", roomCategory: "", source: "fallback", isActive: false };
  const isAdmActive = Boolean(adm.is_admitted && !adm.is_discharged && !adm.is_cancelled);
  const shifts = safeParseList(adm.roomShitingDetails || adm.room_shifting_details);
  // 1. Look for active shift first
  for (let i = shifts.length - 1; i >= 0; i--) {
    const s = shifts[i];
    if (s && s.is_roomActive === true && (s.newRoomNo || s.roomNo)) {
      return {
        roomNo: s.newRoomNo || s.roomNo || "-",
        bedNo: s.newBedNo || s.bedNo || "-",
        roomCategory: s.newRoomCategory || s.roomCategory || s.room_category || adm.roomCategory || adm.room_category || "",
        source: "shifting",
        isActive: isAdmActive && Boolean(s.is_roomActive),
      };
    }
  }

  const rooms = safeParseList(adm.room_details || adm.roomDetails);
  // 2. Look for active room
  for (let i = rooms.length - 1; i >= 0; i--) {
    const r = rooms[i];
    if (r && r.is_roomActive === true && (r.roomNo || r.room_no)) {
      return {
        roomNo: r.roomNo || r.room_no || "-",
        bedNo: r.bedNo || r.bed_no || "-",
        roomCategory: r.roomCategory || r.room_category || adm.roomCategory || adm.room_category || "",
        source: "room_details",
        isActive: isAdmActive && Boolean(r.is_roomActive),
      };
    }
  }

  // 3. Fallback to latest shift record if any
  for (let i = shifts.length - 1; i >= 0; i--) {
    const s = shifts[i];
    if (s && (s.newRoomNo || s.roomNo)) {
      return {
        roomNo: s.newRoomNo || s.roomNo || "-",
        bedNo: s.newBedNo || s.bedNo || "-",
        roomCategory: s.newRoomCategory || s.roomCategory || s.room_category || adm.roomCategory || adm.room_category || "",
        source: "shifting",
        isActive: false,
      };
    }
  }

  // 4. Fallback to latest room_details record
  for (let i = rooms.length - 1; i >= 0; i--) {
    const r = rooms[i];
    if (r && (r.roomNo || r.room_no)) {
      return {
        roomNo: r.roomNo || r.room_no || "-",
        bedNo: r.bedNo || r.bed_no || "-",
        roomCategory: r.roomCategory || r.room_category || adm.roomCategory || adm.room_category || "",
        source: "room_details",
        isActive: false,
      };
    }
  }

  // 5. Fallback to top-level fields
  return {
    roomNo: adm.roomNo || adm.room_no || "-",
    bedNo: adm.bedNo || adm.bed_no || "-",
    roomCategory: adm.roomCategory || adm.room_category || "",
    source: "fallback",
    isActive: false,
  };
};

const getAdmittedRoom = adm => {
  if (!adm) return { roomNo: "-", bedNo: "-" };
  const rooms = safeParseList(adm.room_details || adm.roomDetails);
  if (rooms.length > 0 && (rooms[0]?.roomNo || rooms[0]?.room_no)) {
    return {
      roomNo: rooms[0].roomNo || rooms[0].room_no || "-",
      bedNo: rooms[0].bedNo || rooms[0].bed_no || "-",
    };
  }
  return {
    roomNo: adm.roomNo || adm.room_no || "-",
    bedNo: adm.bedNo || adm.bed_no || "-",
  };
};

const getAdmStatus = adm => {
  if (adm.is_discharged) return "discharged";
  if (adm.is_cancelled) return "cancelled";
  if (adm.is_admitted) return "admitted";
  return "cancelled";
};

const parseTimestamp = (d) => {
  if (!d) return 0;
  if (typeof d === "number") return d;
  if (d instanceof Date) return isNaN(d.getTime()) ? 0 : d.getTime();
  const str = String(d).trim();
  if (!str) return 0;

  // Bare ISO datetime without timezone offset (e.g. naive UTC datetime serialized without Z/+HH:MM)
  if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(str)) {
    const utcTs = new Date(str.replace(" ", "T") + "Z").getTime();
    if (!isNaN(utcTs)) return utcTs;
  }

  let t = new Date(str).getTime();
  if (!isNaN(t)) return t;

  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?\s*(AM|PM)?)?/i);
  if (dmy) {
    const day = parseInt(dmy[1], 10);
    const month = parseInt(dmy[2], 10) - 1;
    const year = parseInt(dmy[3], 10);
    let hours = dmy[4] ? parseInt(dmy[4], 10) : 0;
    const minutes = dmy[5] ? parseInt(dmy[5], 10) : 0;
    const seconds = dmy[6] ? parseInt(dmy[6], 10) : 0;
    const ampm = dmy[7] ? dmy[7].toUpperCase() : null;
    if (ampm === "PM" && hours < 12) hours += 12;
    if (ampm === "AM" && hours === 12) hours = 0;
    return new Date(year, month, day, hours, minutes, seconds).getTime();
  }

  // YYYY-MM-DD or YYYY/MM/DD
  const ymd = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?\s*(AM|PM)?)?/i);
  if (ymd) {
    const year = parseInt(ymd[1], 10);
    const month = parseInt(ymd[2], 10) - 1;
    const day = parseInt(ymd[3], 10);
    let hours = ymd[4] ? parseInt(ymd[4], 10) : 0;
    const minutes = ymd[5] ? parseInt(ymd[5], 10) : 0;
    const seconds = ymd[6] ? parseInt(ymd[6], 10) : 0;
    const ampm = ymd[7] ? ymd[7].toUpperCase() : null;
    if (ampm === "PM" && hours < 12) hours += 12;
    if (ampm === "AM" && hours === 12) hours = 0;
    return new Date(year, month, day, hours, minutes, seconds).getTime();
  }

  return 0;
};

const IST_TZ = "Asia/Kolkata";
const fmtDate = d => {
  if (!d) return "-";
  const ts = parseTimestamp(d);
  if (!ts) return typeof d === "string" ? d : "-";
  try { return new Date(ts).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: IST_TZ }); } catch { return "-"; }
};
const fmtTime = d => {
  if (!d) return "-";
  const ts = parseTimestamp(d);
  if (!ts) return "-";
  try { return new Date(ts).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: IST_TZ }); } catch { return "-"; }
};
const toDateTimeLocalIST = (d) => {
  const ts = parseTimestamp(d);
  if (!ts) return "";
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: IST_TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(new Date(ts));
    const get = (t) => parts.find((p) => p.type === t)?.value || "00";
    const hh = get("hour") === "24" ? "00" : get("hour");
    return `${get("year")}-${get("month")}-${get("day")}T${hh}:${get("minute")}`;
  } catch {
    return "";
  }
};

const fmtDateTime = d => { if (!d) return "—"; try { return `${fmtDate(d)}, ${fmtTime(d)}`; } catch { return "—"; } };

function calcDuration(start, end) {
  if (!start) return null;
  const startTs = parseTimestamp(start);
  const endTs = end ? parseTimestamp(end) : Date.now();
  if (!startTs || !endTs) return null;
  const ms = endTs - startTs;
  if (ms < 0) return { days: 0, hours: 0 };
  return { days: Math.floor(ms / 86400000), hours: Math.floor((ms % 86400000) / 3600000) };
}

function calculateAgeFromDob(dobValue) {
  if (!dobValue) return { age: "", age_type: "Y" };
  try {
    let dob = null;
    const str = String(dobValue).trim();
    if (str.includes("T")) {
      dob = new Date(str);
    } else if (str.match(/^\d{4}[-/]\d{1,2}[-/]\d{1,2}/)) {
      const parts = str.split(/[-/]/);
      dob = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    } else if (str.match(/^\d{1,2}[-/]\d{1,2}[-/]\d{4}/)) {
      const parts = str.split(/[-/]/);
      dob = new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
    } else {
      dob = new Date(str);
    }

    if (!dob || isNaN(dob.getTime())) return { age: "", age_type: "Y" };

    const today = new Date();
    let years = today.getFullYear() - dob.getFullYear();
    let months = today.getMonth() - dob.getMonth();
    let days = today.getDate() - dob.getDate();

    if (days < 0) {
      months -= 1;
      days += 30;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    if (years >= 1) return { age: years, age_type: "Y" };
    if (months >= 1) return { age: months, age_type: "M" };
    return { age: Math.max(0, days), age_type: "D" };
  } catch {
    return { age: "", age_type: "Y" };
  }
}

function pName(d) {
  return [d.salutation, d.firstName, d.middleName, d.lastName].filter(Boolean).join(" ") || "-";
}

// ══════════════════════════════════════════════════════════════════════════════
// SUB-COMPONENTS
// ══════════════════════════════════════════════════════════════════════════════
function ConfirmModal({ icon = "⚠️", title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", onConfirm, onCancel, danger = false }) {
  return (
    <ModalOverlay onClick={onCancel}>
      <ConfirmMC onClick={e => e.stopPropagation()}>
        <ConfirmBody>
          <ConfirmIcon>{icon}</ConfirmIcon>
          <ConfirmTitle>{title}</ConfirmTitle>
          <ConfirmMsg>{message}</ConfirmMsg>
          <ConfirmBtns>
            <CBtn onClick={onCancel}>{cancelLabel}</CBtn>
            <CBtn danger={danger} primary={!danger} onClick={onConfirm}>{confirmLabel}</CBtn>
          </ConfirmBtns>
        </ConfirmBody>
      </ConfirmMC>
    </ModalOverlay>
  );
}

function InfoModal({ icon = "ℹ️", title, message, onClose, type = "info" }) {
  const iconMap = { warning: "⚠️", error: "❌", success: "✅", info: "ℹ️" };
  return (
    <ModalOverlay onClick={onClose}>
      <InfoMC onClick={e => e.stopPropagation()}>
        <InfoBody>
          <InfoIcon>{iconMap[type] || icon}</InfoIcon>
          <InfoTitle>{title}</InfoTitle>
          <InfoMsg>{message}</InfoMsg>
          <InfoBtns><IBtn primary onClick={onClose}>OK</IBtn></InfoBtns>
        </InfoBody>
      </InfoMC>
    </ModalOverlay>
  );
}

// ─── Reason Modal — used for both Cancel and Edit ─────────────────────────────
function ReasonModal({ mode = "cancel", onConfirm, onCancel }) {
  const [reason, setReason] = useState("");
  const isCancel = mode === "cancel";
  return (
    <ModalOverlay onClick={onCancel}>
      <ReasonMC onClick={e => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>{isCancel ? "🗑️ Cancel Admission" : "✏️ Edit Admission"}</ModalTitle>
          <CloseButton onClick={onCancel}>×</CloseButton>
        </ModalHeader>
        <ReasonBody>
          <div style={{ fontSize: ".8rem", color: "#374151", marginBottom: 8 }}>
            <strong>{isCancel ? "Cancellation" : "Edit"} Reason</strong>
            <span style={{ color: "#ef4444", marginLeft: 3 }}>*</span>
          </div>
          <ReasonTxta
            placeholder={isCancel
              ? "Enter mandatory reason for cancellation…"
              : "Enter mandatory reason for editing this admission…"}
            value={reason}
            onChange={e => setReason(e.target.value)}
            autoFocus
          />
          <ReasonBtns>
            <CBtn onClick={onCancel}>Back</CBtn>
            <CBtn
              danger={isCancel}
              primary={!isCancel}
              disabled={!reason.trim()}
              onClick={() => reason.trim() && onConfirm(reason.trim())}
            >
              {isCancel ? "Confirm Cancel" : "Proceed to Edit"}
            </CBtn>
          </ReasonBtns>
        </ReasonBody>
      </ReasonMC>
    </ModalOverlay>
  );
}

function RoomTimeline({ roomDetails = [], shiftingDetails = [], isDischarged = false }) {
  const firstRoom = roomDetails[0];
  const roomEntries = firstRoom ? [{
    key: `rd-${firstRoom.room_entry_id ?? 0}`,
    roomNo: firstRoom.roomNo || "—",
    bedNo: firstRoom.bedNo || "—",
    isActive: !isDischarged && shiftingDetails.length === 0 && Boolean(firstRoom.is_roomActive),
    isCleaned: Boolean(firstRoom.is_roomCleaned),
    start: firstRoom.startDateTime,
    end: firstRoom.endDateTime || (shiftingDetails[0]?.startDateTime || shiftingDetails[0]?.shiftingDateTime) || null,
    label: "Admitted Room",
    isShift: false,
  }] : [];

  const shiftEntries = shiftingDetails.map(s => ({
    key: `sh-${s.shifting_id}`,
    roomNo: s.newRoomNo || "—",
    bedNo: s.newBedNo || "—",
    isActive: !isDischarged && Boolean(s.is_roomActive),
    isCleaned: Boolean(s.is_roomCleaned),
    start: s.startDateTime || s.shiftingDateTime,
    end: s.endDateTime,
    label: s.oldRoomNo ? `Shifted from ${s.oldRoomNo}/${s.oldBedNo || "?"}` : "Shifted Room",
    shiftId: s.shifting_id,
    isShift: true,
  }));

  // Extra entries from roomDetails beyond index 0 that are not duplicate of shiftings
  roomDetails.slice(1).forEach((r, idx) => {
    const isAlreadyShifted = shiftEntries.some(
      s => String(s.roomNo).trim().toLowerCase() === String(r.roomNo || "").trim().toLowerCase() &&
           String(s.bedNo).trim().toLowerCase() === String(r.bedNo || "").trim().toLowerCase()
    );
    if (!isAlreadyShifted) {
      shiftEntries.push({
        key: `rd-extra-${r.room_entry_id ?? idx}`,
        roomNo: r.roomNo || "—",
        bedNo: r.bedNo || "—",
        isActive: !isDischarged && Boolean(r.is_roomActive),
        isCleaned: Boolean(r.is_roomCleaned),
        start: r.startDateTime,
        end: r.endDateTime,
        label: `Room Shifting (Entry #${r.room_entry_id || idx + 2})`,
        shiftId: r.shifting_id || "",
        isShift: true,
      });
    }
  });

  const all = [...roomEntries, ...shiftEntries].sort((a, b) => new Date(a.start || 0) - new Date(b.start || 0));
  if (!all.length) return null;
  return (
    <TimelineWrap>
      <TimelineTitle>🏨 Room Stay History
        <span style={{ fontWeight: 400, color: "#6b7280", textTransform: "none", fontSize: ".7rem" }}>
          ({roomEntries.length} admitted · {shiftEntries.length} shifting{shiftEntries.length !== 1 ? "s" : ""})
        </span>
      </TimelineTitle>
      <TLList>
        {all.map((r, idx) => {
          const dur = calcDuration(r.start, r.end);
          const isPriv = isPrivateRoom(r.roomNo, r.room_category || r.category);
          return (
            <TLItem key={r.key} active={r.isActive} last={idx === all.length - 1}>
              <TLDot active={r.isActive} shift={r.isShift && !r.isActive} />
              <TLBody>
                <TLRoomNo>
                  Room <strong>{r.roomNo}</strong>
                  {r.bedNo && r.bedNo !== "—" && r.bedNo !== "-" && !isPriv && (
                    <> / Bed <strong>{r.bedNo}</strong></>
                  )}
                  {r.isActive && <TLBadge active>🟢 Current</TLBadge>}
                  {!r.isActive && r.isCleaned && <TLBadge cleaned>✅ Cleaned</TLBadge>}
                  {!r.isActive && !r.isCleaned && <TLBadge>Past</TLBadge>}
                  {r.isShift && <TLBadge shift>🔄 Shifted{r.shiftId ? ` · ${r.shiftId}` : ""}</TLBadge>}
                  {dur && <TLDays>⏱ {dur.days}d {dur.hours}h</TLDays>}
                </TLRoomNo>
                <TLMeta>
                  <span>{r.label}</span>
                  <span>In: {fmtDateTime(r.start)}</span>
                  {r.end ? <span>Out: {fmtDateTime(r.end)}</span> : r.isActive && <span style={{ color: "#0d9488", fontWeight: 600 }}>Still occupied</span>}
                </TLMeta>
              </TLBody>
            </TLItem>
          );
        })}
      </TLList>
    </TimelineWrap>
  );
}

function RoomHistoryModal({ adm, onClose }) {
  const roomDetails = Array.isArray(adm.room_details) ? adm.room_details : [];
  const shiftDetails = Array.isArray(adm.roomShitingDetails) ? adm.roomShitingDetails : [];
  const isAdmDischarged = Boolean(adm.is_discharged);
  const isAdmCancelled = Boolean(adm.is_cancelled);

  // Admitted Room: ONLY display the initial admitted room
  const firstRoom = roomDetails[0] || (adm.roomNo ? {
    roomNo: adm.roomNo,
    bedNo: adm.bedNo,
    startDateTime: adm.admissionDateTime,
    endDateTime: shiftDetails[0]?.startDateTime || shiftDetails[0]?.shiftingDateTime || (isAdmDischarged ? adm.dischargeDateTime : null),
    is_roomActive: shiftDetails.length === 0 && !isAdmDischarged && !isAdmCancelled,
    is_roomCleaned: false,
  } : null);

  const roomEntries = firstRoom ? [{
    key: `rd-${firstRoom.room_entry_id ?? 0}`,
    roomNo: firstRoom.roomNo || "—",
    bedNo: firstRoom.bedNo || "—",
    isActive: !isAdmDischarged && !isAdmCancelled && shiftDetails.length === 0 && Boolean(firstRoom.is_roomActive),
    isCleaned: Boolean(firstRoom.is_roomCleaned),
    start: firstRoom.startDateTime || adm.admissionDateTime,
    end: firstRoom.endDateTime || shiftDetails[0]?.startDateTime || shiftDetails[0]?.shiftingDateTime || (isAdmDischarged ? adm.dischargeDateTime : null),
    label: "Admitted Room",
    isShift: false,
  }] : [];

  // Room Shiftings: all shiftings, plus any other non-duplicate entries from room_details
  const shiftEntries = shiftDetails.map((s, idx) => ({
    key: `sh-${s.shifting_id ?? idx}`,
    roomNo: s.newRoomNo || "—",
    bedNo: s.newBedNo || "—",
    oldRoomNo: s.oldRoomNo,
    oldBedNo: s.oldBedNo,
    isActive: !isAdmDischarged && !isAdmCancelled && Boolean(s.is_roomActive),
    isCleaned: Boolean(s.is_roomCleaned),
    start: s.startDateTime || s.shiftingDateTime,
    end: s.endDateTime,
    label: s.oldRoomNo ? `Shifted from Room ${s.oldRoomNo}/${s.oldBedNo || "?"}` : "Shifted Room",
    shiftId: s.shifting_id,
    isShift: true,
  }));

  // If roomDetails had extra entries (from past edits), include them in shiftEntries only if not already present
  roomDetails.slice(1).forEach((r, idx) => {
    const isAlreadyShifted = shiftEntries.some(
      s => String(s.roomNo).trim().toLowerCase() === String(r.roomNo || "").trim().toLowerCase() &&
           String(s.bedNo).trim().toLowerCase() === String(r.bedNo || "").trim().toLowerCase()
    );
    if (!isAlreadyShifted) {
      shiftEntries.push({
        key: `rd-extra-${r.room_entry_id ?? idx}`,
        roomNo: r.roomNo || "—",
        bedNo: r.bedNo || "—",
        isActive: !isAdmDischarged && !isAdmCancelled && Boolean(r.is_roomActive),
        isCleaned: Boolean(r.is_roomCleaned),
        start: r.startDateTime,
        end: r.endDateTime,
        label: `Room Shifting (Entry #${r.room_entry_id || idx + 2})`,
        shiftId: r.shifting_id || "",
        isShift: true,
      });
    }
  });

  shiftEntries.sort((a, b) => new Date(a.start || 0) - new Date(b.start || 0));
  const totalCount = roomEntries.length + shiftEntries.length;

  const renderCard = (r, i) => {
    const dur = calcDuration(r.start, r.end);
    const isPriv = isPrivateRoom(r.roomNo, r.room_category || r.category);
    return (
      <RHCard key={r.key} i={i} active={r.isActive} shift={r.isShift}>
        <RHCardHead active={r.isActive} shift={r.isShift}>
          <div>
            <RHRoomLabel>
              Room {r.roomNo}{r.bedNo && r.bedNo !== "—" && r.bedNo !== "-" && !isPriv ? ` / Bed ${r.bedNo}` : ""}
            </RHRoomLabel>
            <RHRoomSub>{r.label}{r.shiftId ? ` · ID: ${r.shiftId}` : ""}</RHRoomSub>
          </div>
          <RHStatusPill active={r.isActive} cleaned={r.isCleaned} shift={r.isShift && !r.isActive}>
            {r.isActive
              ? "🟢 Currently Active"
              : r.isCleaned
              ? "✅ Cleaned"
              : r.isShift
              ? "🔄 Shifted"
              : shiftEntries.length > 0
              ? "🔄 Shifted out"
              : isAdmDischarged
              ? "🚪 Discharged"
              : "⬜ Past"}
          </RHStatusPill>
        </RHCardHead>
        <RHGrid>
          <RHCell><RHCLbl>Check-In</RHCLbl><RHCVal>{fmtDateTime(r.start)}</RHCVal></RHCell>
          <RHCell><RHCLbl>Check-Out</RHCLbl><RHCVal>{r.end ? fmtDateTime(r.end) : "—"}</RHCVal></RHCell>
        </RHGrid>
        <RHFooter active={r.isActive} shift={r.isShift && !r.isActive}>
          ⏱ Duration: {dur ? `${dur.days}d ${dur.hours}h` : "—"}
          {r.isActive && " (ongoing)"}
          {!r.isActive && !r.end && (isAdmDischarged ? " · Discharged" : " · no checkout recorded")}
        </RHFooter>
      </RHCard>
    );
  };

  return (
    <ModalOverlay onClick={onClose}>
      <RHModal onClick={e => e.stopPropagation()}>
        <ModalHeader style={{ borderBottom: "none", paddingBottom: 8 }}>
          <div>
            <ModalTitle>🏨 Room History — {adm.ipNumber}</ModalTitle>
            <div style={{ fontSize: ".7rem", color: "#6b7280", marginTop: 2 }}>
              {pName(adm)} &nbsp;·&nbsp; {totalCount} total record{totalCount !== 1 ? "s" : ""}
            </div>
          </div>
          <CloseButton onClick={onClose}>×</CloseButton>
        </ModalHeader>
        <div style={{ display: "flex", gap: 8, padding: "6px 20px 10px", borderBottom: "1px solid #e5e7eb", flexWrap: "wrap" }}>
          <span style={{ fontSize: ".72rem", padding: "3px 10px", borderRadius: 10, background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#166534", fontWeight: 600 }}>
            📋 {roomEntries.length} admitted room
          </span>
          <span style={{ fontSize: ".72rem", padding: "3px 10px", borderRadius: 10, background: "#f3e8ff", border: "1px solid #e9d5ff", color: "#7e22ce", fontWeight: 600 }}>
            🔄 {shiftEntries.length} shifting{shiftEntries.length !== 1 ? "s" : ""}
          </span>
          {(() => {
            const { roomNo, bedNo, roomCategory, source, isActive } = getActiveRoom(adm);
            const isPrivate = isPrivateRoom(roomNo, roomCategory || adm.room_category || adm.roomCategory);
            const bedSuffix = bedNo && bedNo !== "-" && !isPrivate ? ` / Bed ${bedNo}` : "";
            if (isAdmDischarged) {
              return (
                <span style={{ fontSize: ".72rem", padding: "3px 10px", borderRadius: 10, background: "#f1f5f9", border: "1px solid #cbd5e1", color: "#475569", fontWeight: 700 }}>
                  🚪 Discharged Room: {roomNo}{bedSuffix}{source === "shifting" && " 🔄"}
                </span>
              );
            }
            if (isAdmCancelled) {
              return (
                <span style={{ fontSize: ".72rem", padding: "3px 10px", borderRadius: 10, background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", fontWeight: 700 }}>
                  ❌ Cancelled Room: {roomNo}{bedSuffix}
                </span>
              );
            }
            if (isActive) {
              return (
                <span style={{ fontSize: ".72rem", padding: "3px 10px", borderRadius: 10, background: "#dcfce7", border: "1px solid #86efac", color: "#166534", fontWeight: 700 }}>
                  🟢 Active: Room {roomNo}{bedSuffix}{source === "shifting" && " 🔄"}
                </span>
              );
            }
            return (
              <span style={{ fontSize: ".72rem", padding: "3px 10px", borderRadius: 10, background: "#f3f4f6", border: "1px solid #e5e7eb", color: "#6b7280", fontWeight: 700 }}>
                🏨 Last Room: {roomNo}{bedSuffix}
              </span>
            );
          })()}
        </div>
        <RHBody>
          {totalCount === 0 && <NR>No room history found.</NR>}
          {roomEntries.length > 0 && (
            <>
              <RHSection>
                📋 Room Details (Admitted Room)
                <RHSectionCount>{roomEntries.length} entr{roomEntries.length !== 1 ? "ies" : "y"}</RHSectionCount>
              </RHSection>
              {roomEntries.map((r, i) => renderCard(r, i))}
            </>
          )}
          {shiftEntries.length > 0 && (
            <>
              <RHSection shift>
                🔄 Room Shiftings
                <RHSectionCount>{shiftEntries.length} entr{shiftEntries.length !== 1 ? "ies" : "y"}</RHSectionCount>
              </RHSection>
              {shiftEntries.map((r, i) => renderCard(r, i))}
            </>
          )}
          <div style={{ height: 12 }} />
        </RHBody>
      </RHModal>
    </ModalOverlay>
  );
}

function ViewAdmissionModal({ adm, doctors, onClose }) {
  const [previewImage, setPreviewImage] = useState(null);
  if (!adm) return null;
  const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL || "";
  const status = getAdmStatus(adm);
  const { roomNo, bedNo, roomCategory } = getActiveRoom(adm);
  const isPrivate = isPrivateRoom(roomNo, roomCategory || adm.room_category || adm.roomCategory);
  const editHistory = safeParseList(adm.edit_history);
  const getDoctorName = (id) =>
    doctors?.find((d) => String(d.employeeId) === String(id) || String(d.employeeName) === String(id))?.employeeName || String(id || "—");

  const rawDoc = adm.mlc_doc || "";
  const fileName = rawDoc ? rawDoc.split("/").pop().split("\\").pop() : "";
  const isDirectUrl = rawDoc.startsWith("http://") || rawDoc.startsWith("https://") || rawDoc.startsWith("data:");
  const docUrl = isDirectUrl ? rawDoc : (fileName ? `${HmsBaseUrl}admission-mlc-doc/${encodeURIComponent(fileName)}` : null);
  const isPdf = fileName && /\.pdf$/i.test(fileName);
  const isImage = !fileName || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(fileName) || rawDoc.startsWith("data:image");

  return (
    <ModalOverlay onClick={onClose}>
      <ViewMC onClick={(e) => e.stopPropagation()}>
        <ModalHeader style={{ background: "linear-gradient(135deg,#0d9488 0%,#0f766e 100%)", color: "#fff" }}>
          <div>
            <ModalTitle style={{ color: "#fff", display: "flex", alignItems: "center", gap: 8 }}>
              👁️ Admission Details — {adm.ipNumber || "N/A"}
              <Badge t={status} style={{ fontSize: ".65rem", padding: "2px 8px" }}>
                {status.toUpperCase()}
              </Badge>
            </ModalTitle>
            <div style={{ fontSize: ".72rem", color: "#ccfbf1", marginTop: 2 }}>
              UHID: <strong>{adm.uhid}</strong> &nbsp;·&nbsp; Patient: <strong>{pName(adm)}</strong>
            </div>
          </div>
          <CloseButton onClick={onClose} style={{ color: "#fff" }}>×</CloseButton>
        </ModalHeader>

        <ViewBody>
          {/* Quick Summary Strip */}
          <SectionBox style={{ background: "linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)", borderColor: "#a7f3d0" }}>
            <InfoGrid minWidth="150px">
              <InfoItem>
                <InfoLbl>IP Number</InfoLbl>
                <InfoVal style={{ color: "#0f766e", fontWeight: 800 }}>{adm.ipNumber || "—"}</InfoVal>
              </InfoItem>
              <InfoItem>
                <InfoLbl>Admission Date & Time</InfoLbl>
                <InfoVal>{fmtDateTime(adm.admissionDateTime)}</InfoVal>
              </InfoItem>
              <InfoItem>
                <InfoLbl>Active Room / Bed</InfoLbl>
                <InfoVal style={{ fontWeight: 700 }}>
                  {roomNo !== "-" ? (isPrivate || !bedNo || bedNo === "-" ? `Room ${roomNo}` : `Room ${roomNo} / Bed ${bedNo}`) : "—"}
                </InfoVal>
              </InfoItem>
              <InfoItem>
                <InfoLbl>Customer Type</InfoLbl>
                <InfoVal>
                  <span style={{ padding: "2px 8px", borderRadius: 4, background: ((adm.customerType || adm.customer_type || "").toUpperCase() === "INSURANCE") ? "#fef3c7" : "#e2e8f0", color: ((adm.customerType || adm.customer_type || "").toUpperCase() === "INSURANCE") ? "#92400e" : "#334155", fontWeight: 700, fontSize: ".75rem" }}>
                    {String(adm.customerType || adm.customer_type || "GENERAL").toUpperCase()}
                  </span>
                  {adm.is_day_care && (
                    <span style={{ marginLeft: 6, padding: "2px 8px", borderRadius: 4, background: "#dbeafe", color: "#1e40af", fontWeight: 700, fontSize: ".75rem" }}>
                      DAYCARE
                    </span>
                  )}
                </InfoVal>
              </InfoItem>
            </InfoGrid>
          </SectionBox>

          {/* Patient Details */}
          <SectionBox>
            <SectionTitle>👤 Patient Information</SectionTitle>
            <InfoGrid minWidth="160px">
              <InfoItem>
                <InfoLbl>Patient Name</InfoLbl>
                <InfoVal>{pName(adm)}</InfoVal>
              </InfoItem>
              <InfoItem>
                <InfoLbl>UHID</InfoLbl>
                <InfoVal>{adm.uhid || "—"}</InfoVal>
              </InfoItem>
              <InfoItem>
                <InfoLbl>Date of Birth</InfoLbl>
                <InfoVal>{adm.dob ? fmtDate(adm.dob) : "—"}</InfoVal>
              </InfoItem>
              <InfoItem>
                <InfoLbl>Age &amp; Age Type</InfoLbl>
                <InfoVal>
                  {adm.age ? `${adm.age} ${adm.age_type || "Y"}` : "—"}
                </InfoVal>
              </InfoItem>
              <InfoItem>
                <InfoLbl>Gender</InfoLbl>
                <InfoVal>{adm.gender || "—"}</InfoVal>
              </InfoItem>
              <InfoItem>
                <InfoLbl>Phone</InfoLbl>
                <InfoVal>{adm.mobilePhone || "—"}</InfoVal>
              </InfoItem>
              <InfoItem style={{ gridColumn: "span 2" }}>
                <InfoLbl>Address</InfoLbl>
                <InfoVal>
                  {[adm.permanent_address, adm.area, adm.city, adm.state, adm.zipcode].filter(Boolean).join(", ") || "—"}
                </InfoVal>
              </InfoItem>
            </InfoGrid>
          </SectionBox>

          {/* Attender Details */}
          {(adm.attender_name || adm.attender_relationship || adm.attender_phone) && (
            <SectionBox style={{ background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)", borderColor: "#cbd5e1" }}>
              <SectionTitle>🤝 Attender Information</SectionTitle>
              <InfoGrid minWidth="160px">
                <InfoItem>
                  <InfoLbl>Attender’s Name</InfoLbl>
                  <InfoVal style={{ fontWeight: 700, color: "#0f766e" }}>{adm.attender_name || "—"}</InfoVal>
                </InfoItem>
                <InfoItem>
                  <InfoLbl>Relationship with Patient</InfoLbl>
                  <InfoVal>{adm.attender_relationship || "—"}</InfoVal>
                </InfoItem>
                <InfoItem>
                  <InfoLbl>Attender’s Phone</InfoLbl>
                  <InfoVal>{adm.attender_phone || "—"}</InfoVal>
                </InfoItem>
              </InfoGrid>
            </SectionBox>
          )}

          {/* Insurance / Customer Info */}
          {(String(adm.customerType || adm.customer_type || "").toUpperCase() === "INSURANCE") && (
            <SectionBox>
              <SectionTitle>🛡️ Insurance Information</SectionTitle>
              <InfoGrid minWidth="180px">
                <InfoItem>
                  <InfoLbl>Customer Type</InfoLbl>
                  <InfoVal>{String(adm.customerType || adm.customer_type || "INSURANCE").toUpperCase()}</InfoVal>
                </InfoItem>
                <InfoItem>
                  <InfoLbl>Insurance Provider</InfoLbl>
                  <InfoVal style={{ color: "#0d9488", fontWeight: 700 }}>
                    {adm.insuranceCompanyName || adm.insurance_company || adm.company_code || "—"}
                  </InfoVal>
                </InfoItem>
                <InfoItem>
                  <InfoLbl>Provider Code</InfoLbl>
                  <InfoVal>{adm.company_code || "—"}</InfoVal>
                </InfoItem>
              </InfoGrid>
            </SectionBox>
          )}

          {/* Clinical & Admission Info */}
          <SectionBox>
            <SectionTitle>🩺 Clinical &amp; Admission Details</SectionTitle>
            <InfoGrid minWidth="180px">
              <InfoItem>
                <InfoLbl>Admitting Doctor</InfoLbl>
                <InfoVal>{adm.admittingDoctorName || getDoctorName(adm.admittingDoctor)}</InfoVal>
              </InfoItem>
              <InfoItem>
                <InfoLbl>Consulting Doctor</InfoLbl>
                <InfoVal>{adm.consultingDoctor ? getDoctorName(adm.consultingDoctor) : "—"}</InfoVal>
              </InfoItem>
              <InfoItem>
                <InfoLbl>Ward Status</InfoLbl>
                <InfoVal>{adm.ward_status || "—"}</InfoVal>
              </InfoItem>
              <InfoItem>
                <InfoLbl>Room / Bed</InfoLbl>
                <InfoVal style={{ fontWeight: 700, color: "#0f766e" }}>
                  {(() => {
                    const { roomNo, bedNo, roomCategory } = getActiveRoom(adm);
  const isPrivate = isPrivateRoom(roomNo, roomCategory || adm.room_category || adm.roomCategory);
                    return roomNo !== "-" ? `${roomNo}${bedNo && bedNo !== "-" && !isPrivate ? ` / ${bedNo}` : ""}` : "—";
                  })()}
                </InfoVal>
              </InfoItem>
              <InfoItem style={{ gridColumn: "span 2" }}>
                <InfoLbl>Reason for Admission</InfoLbl>
                <InfoVal>{adm.reasonForAdmission || "—"}</InfoVal>
              </InfoItem>
            </InfoGrid>
          </SectionBox>

          {/* High Risk Alert Box if Active */}
          {adm.is_high_risk && (
            <SectionBox style={{ background: "#fff5f5", borderColor: "#fca5a5", borderLeft: "4px solid #dc2626" }}>
              <SectionTitle style={{ color: "#dc2626" }}>⚠️ Patient High Risk Alert</SectionTitle>
              <InfoGrid minWidth="180px">
                <InfoItem>
                  <InfoLbl>Risk Identified Date</InfoLbl>
                  <InfoVal style={{ color: "#b91c1c" }}>{fmtDate(adm.high_risk_date)}</InfoVal>
                </InfoItem>
                <InfoItem style={{ gridColumn: "span 2" }}>
                  <InfoLbl>High Risk Reason</InfoLbl>
                  <InfoVal style={{ color: "#b91c1c", fontWeight: 700 }}>{adm.high_risk_reason || "Not specified"}</InfoVal>
                </InfoItem>
              </InfoGrid>
            </SectionBox>
          )}

          {/* MLC Details */}
          <SectionBox>
            <SectionTitle>⚖️ MLC Details</SectionTitle>
            <InfoGrid minWidth="180px">
              <InfoItem>
                <InfoLbl>MLC Type</InfoLbl>
                <InfoVal>
                  {adm.mlc_type ? (
                    <span style={{ padding: "2px 8px", borderRadius: 4, background: "#fee2e2", color: "#991b1b", fontWeight: 700, fontSize: ".75rem" }}>
                      🚨 {adm.mlc_type}
                    </span>
                  ) : "None / Non-MLC"}
                </InfoVal>
              </InfoItem>
              <InfoItem style={{ gridColumn: "span 2" }}>
                <InfoLbl>MLC Document / Image</InfoLbl>
                <InfoVal>
                  {adm.mlc_doc ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
                      <span style={{ color: "#2563eb", fontWeight: 700, fontSize: ".82rem", display: "inline-flex", alignItems: "center", gap: 4 }}>
                        📄 {fileName || "Attached Document"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPreviewImage(docUrl)}
                        style={{
                          background: "#0d9488",
                          color: "#fff",
                          border: "none",
                          borderRadius: 4,
                          padding: "5px 14px",
                          fontSize: ".75rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
                          transition: "all 0.15s ease",
                        }}
                      >
                        👁️ View Document
                      </button>
                    </div>
                  ) : (
                    <span style={{ color: "#9ca3af" }}>No document attached</span>
                  )}
                </InfoVal>
              </InfoItem>
              <InfoItem style={{ gridColumn: "span 2" }}>
                <InfoLbl>MLC Remarks</InfoLbl>
                <InfoVal>{adm.mlc_remarks || "—"}</InfoVal>
              </InfoItem>
            </InfoGrid>
          </SectionBox>

          {/* Full Document / Image Preview Modal / Lightbox */}
          {previewImage && (
            <ModalOverlay onClick={() => setPreviewImage(null)} style={{ zIndex: 9999 }}>
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  background: "#fff",
                  borderRadius: 8,
                  padding: 16,
                  maxWidth: "92vw",
                  maxHeight: "92vh",
                  width: isPdf ? "850px" : "auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  boxShadow: "0 20px 30px rgba(0,0,0,0.35)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #e2e8f0", paddingBottom: 10 }}>
                  <span style={{ fontWeight: 700, fontSize: ".9rem", color: "#0f766e", display: "flex", alignItems: "center", gap: 6 }}>
                    🖼️ Document: {fileName || "Preview"}
                  </span>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const res = await fetch(previewImage);
                          const blob = await res.blob();
                          const blobUrl = window.URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = blobUrl;
                          a.download = fileName || "document";
                          document.body.appendChild(a);
                          a.click();
                          document.body.removeChild(a);
                          window.URL.revokeObjectURL(blobUrl);
                        } catch {
                          window.open(previewImage, "_blank");
                        }
                      }}
                      style={{
                        background: "#0d9488",
                        color: "#fff",
                        border: "none",
                        borderRadius: 4,
                        padding: "5px 14px",
                        fontSize: ".75rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                      }}
                    >
                      ⬇️ Download
                    </button>
                    <a
                      href={previewImage}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        background: "#f1f5f9",
                        color: "#334155",
                        border: "1px solid #cbd5e1",
                        borderRadius: 4,
                        padding: "5px 12px",
                        fontSize: ".75rem",
                        fontWeight: 600,
                        textDecoration: "none",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      ↗️ Full Screen
                    </a>
                    <CloseButton onClick={() => setPreviewImage(null)} style={{ color: "#334155" }}>×</CloseButton>
                  </div>
                </div>
                <div style={{ overflow: "auto", textAlign: "center", maxHeight: "calc(88vh - 80px)", background: "#f8fafc", padding: 12, borderRadius: 6 }}>
                  {isPdf ? (
                    <iframe
                      src={previewImage}
                      title="Document Viewer"
                      style={{ width: "100%", height: "76vh", border: "none", borderRadius: 4 }}
                    />
                  ) : (
                    <img
                      src={previewImage}
                      alt="Document Preview"
                      style={{ maxWidth: "100%", maxHeight: "76vh", objectFit: "contain", borderRadius: 4, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}
                      onError={(e) => {
                        e.target.style.display = "none";
                        if (e.target.nextSibling) e.target.nextSibling.style.display = "block";
                      }}
                    />
                  )}
                  <div style={{ display: "none", padding: "20px", color: "#64748b" }}>
                    Unable to display inline image preview. <a href={previewImage} target="_blank" rel="noreferrer" style={{ color: "#0d9488", fontWeight: 700 }}>Click here to view / download document</a>.
                  </div>
                </div>
              </div>
            </ModalOverlay>
          )}

          {/* Cancellation Info if cancelled */}
          {adm.is_cancelled && (
            <SectionBox style={{ background: "#fff1f2", borderColor: "#fecdd3" }}>
              <SectionTitle style={{ color: "#dc2626" }}>🚫 Cancellation Details</SectionTitle>
              <InfoGrid minWidth="180px">
                <InfoItem>
                  <InfoLbl>Cancelled By</InfoLbl>
                  <InfoVal style={{ color: "#991b1b" }}>{adm.cancelled_by || "—"}</InfoVal>
                </InfoItem>
                <InfoItem style={{ gridColumn: "span 2" }}>
                  <InfoLbl>Cancellation Reason</InfoLbl>
                  <InfoVal style={{ color: "#991b1b" }}>{adm.cancelled_Reason || "—"}</InfoVal>
                </InfoItem>
              </InfoGrid>
            </SectionBox>
          )}

          {/* Edit History Section */}
          <SectionBox>
            <SectionTitle>
              📝 Edit History &amp; Audit Trail
              {editHistory.length > 0 && (
                <span style={{ fontSize: ".65rem", padding: "1px 6px", borderRadius: 10, background: "#ccfbf1", color: "#0f766e" }}>
                  {editHistory.length} edit{editHistory.length > 1 ? "s" : ""}
                </span>
              )}
            </SectionTitle>
            {editHistory.length === 0 ? (
              <div style={{ fontSize: ".76rem", color: "#94a3b8", fontStyle: "italic", padding: "4px 0" }}>
                No edits recorded for this admission.
              </div>
            ) : (
              <EditTimeline>
                {editHistory.map((item, idx) => (
                  <EditCard key={idx}>
                    <EditHeader>
                      <EditBy>✏️ Edit #{idx + 1} by {item.edited_by || "User"}</EditBy>
                      <EditDate>{item.edited_date ? fmtDateTime(item.edited_date) : "—"}</EditDate>
                    </EditHeader>
                    <EditReasonText>
                      <strong>Reason:</strong> {item.edited_reason || item.edited_Reason || "No reason specified"}
                    </EditReasonText>
                  </EditCard>
                ))}
              </EditTimeline>
            )}
          </SectionBox>
        </ViewBody>
        <div style={{ padding: "10px 24px", borderTop: "1px solid #e2e8f0", display: "flex", justifyContent: "flex-end", background: "#fff", borderRadius: "0 0 7px 7px" }}>
          <SmBtn onClick={onClose}>Close</SmBtn>
        </div>
      </ViewMC>
    </ModalOverlay>
  );
}

// ─── Searchable Select Component ─────────────────────────────────────────────
function SearchSelect({
  options = [],
  value = "",
  onChange,
  placeholder = "Search & select...",
  disabled = false,
  error = false,
  name = "",
  style = {},
  height = "28px",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const itemRefs = useRef([]);
  const isKeyboardNav = useRef(false);
  const lastMousePos = useRef({ x: -1, y: -1 });

  const normOptions = useMemo(() => {
    return options.map(opt => {
      if (typeof opt === "string") return { value: opt, label: opt, sub: "" };
      const val = opt.value ?? opt.id ?? opt.employeeId ?? opt.packageNo ?? "";
      const lbl = opt.label ?? opt.name ?? opt.employeeName ?? opt.packageName ?? String(val);
      const sub = opt.subLabel ?? (opt.totalPrice ? `₹${opt.totalPrice}` : "");
      return { value: String(val), label: String(lbl), sub: sub ? String(sub) : "" };
    });
  }, [options]);

  const selectedOpt = useMemo(() => {
    return normOptions.find(o => String(o.value) === String(value));
  }, [normOptions, value]);

  const filtered = useMemo(() => {
    itemRefs.current = [];
    if (!query.trim()) return normOptions;
    const q = query.toLowerCase();
    return normOptions.filter(o =>
      o.label.toLowerCase().includes(q) ||
      o.value.toLowerCase().includes(q) ||
      (o.sub && o.sub.toLowerCase().includes(q))
    );
  }, [normOptions, query]);

  // Sync highlightedIndex when menu opens or query changes
  useEffect(() => {
    if (isOpen) {
      const idx = filtered.findIndex(o => String(o.value) === String(value));
      const targetIdx = idx >= 0 ? idx : (filtered.length > 0 ? 0 : -1);
      setHighlightedIndex(targetIdx);
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
        if (listRef.current && targetIdx >= 0 && itemRefs.current[targetIdx]) {
          try {
            itemRefs.current[targetIdx].scrollIntoView({ block: "nearest", behavior: "auto" });
          } catch (e) {}
        }
      }, 40);
    } else {
      setHighlightedIndex(-1);
    }
  }, [isOpen, query]);

  // Precise scrolling on highlight change: works for both Up and Down arrows
  useEffect(() => {
    if (isOpen && highlightedIndex >= 0 && listRef.current && itemRefs.current[highlightedIndex]) {
      const container = listRef.current;
      const el = itemRefs.current[highlightedIndex];
      if (!el || !container) return;

      // 1. Native scrollIntoView
      try {
        el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "auto" });
      } catch (err) {}

      // 2. Direct offsetTop bounds checking ensuring it is 100% inside container viewport
      const elTop = el.offsetTop;
      const elBottom = elTop + el.offsetHeight;
      const cTop = container.scrollTop;
      const cBottom = cTop + container.clientHeight;

      if (elTop < cTop) {
        container.scrollTop = elTop;
      } else if (elBottom > cBottom) {
        container.scrollTop = elBottom - container.clientHeight;
      }
    }
  }, [highlightedIndex, isOpen]);

  useEffect(() => {
    const handleOut = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setIsOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleOut);
    return () => document.removeEventListener("mousedown", handleOut);
  }, []);

  const handleChoose = (opt) => {
    if (disabled || !opt) return;
    onChange && onChange({ target: { name, value: opt.value } });
    setIsOpen(false);
    setQuery("");
  };

  const handleClear = (e) => {
    e.stopPropagation();
    if (disabled) return;
    onChange && onChange({ target: { name, value: "" } });
    setQuery("");
  };

  const handleKeyDown = (e) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setIsOpen(true);
        setQuery("");
        const idx = filtered.findIndex(o => String(o.value) === String(value));
        if (e.key === "ArrowDown") {
          const next = idx >= 0 && idx < filtered.length - 1 ? idx + 1 : 0;
          setHighlightedIndex(next);
        } else {
          const prev = idx > 0 ? idx - 1 : (filtered.length > 0 ? filtered.length - 1 : 0);
          setHighlightedIndex(prev);
        }
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setIsOpen(true);
        setQuery("");
        const idx = filtered.findIndex(o => String(o.value) === String(value));
        setHighlightedIndex(idx >= 0 ? idx : (filtered.length > 0 ? 0 : -1));
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length === 0) return;
      isKeyboardNav.current = true;
      setHighlightedIndex(prev => {
        if (prev < 0) return 0;
        return Math.min(filtered.length - 1, prev + 1);
      });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length === 0) return;
      isKeyboardNav.current = true;
      setHighlightedIndex(prev => {
        if (prev <= 0) return 0;
        return prev - 1;
      });
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < filtered.length) {
        handleChoose(filtered[highlightedIndex]);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      setQuery("");
    } else if (e.key === "Tab") {
      if (highlightedIndex >= 0 && highlightedIndex < filtered.length) {
        handleChoose(filtered[highlightedIndex]);
      } else {
        setIsOpen(false);
        setQuery("");
      }
    }
  };

  // Only update hover index if user physically moved mouse (prevents scroll synthetic events overriding keyboard nav)
  const handleItemMouseMove = (idx, e) => {
    const dx = Math.abs(e.clientX - lastMousePos.current.x);
    const dy = Math.abs(e.clientY - lastMousePos.current.y);
    if (dx > 3 || dy > 3) {
      lastMousePos.current = { x: e.clientX, y: e.clientY };
      isKeyboardNav.current = false;
      setHighlightedIndex(idx);
    }
  };

  return (
    <div ref={wrapRef} style={{ position: "relative", width: "100%", ...style }}>
      <div
        tabIndex={disabled ? -1 : 0}
        onClick={() => {
          if (!disabled) {
            setIsOpen(!isOpen);
            setQuery("");
          }
        }}
        onKeyDown={handleKeyDown}
        style={{
          height: height,
          boxSizing: "border-box",
          padding: "0 7px",
          fontSize: ".75rem",
          border: error ? "1.5px solid #ef4444" : isOpen ? "1.5px solid #0d9488" : "1px solid #d1d5db",
          borderRadius: "5px",
          background: disabled ? "#f3f4f6" : "#fff",
          color: disabled ? "#6b7280" : selectedOpt ? "#111827" : "#9ca3af",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          cursor: disabled ? "not-allowed" : "pointer",
          boxShadow: isOpen ? "0 0 0 2px #ccfbf1" : "none",
          userSelect: "none",
          outline: "none",
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, fontWeight: selectedOpt ? 600 : 400 }}>
          {selectedOpt ? selectedOpt.label : placeholder}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 3, marginLeft: 4 }}>
          {selectedOpt && !disabled && (
            <span
              onClick={handleClear}
              title="Clear"
              style={{ fontSize: ".7rem", color: "#9ca3af", cursor: "pointer", padding: "0 2px" }}
            >
              ✕
            </span>
          )}
          <span style={{ fontSize: ".65rem", color: isOpen ? "#0d9488" : "#6b7280", fontWeight: 700 }}>
            {isOpen ? "▲" : "▼"}
          </span>
        </div>
      </div>

      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 3px)",
            left: 0,
            right: 0,
            background: "#fff",
            border: "1.5px solid #0d9488",
            borderRadius: "6px",
            boxShadow: "0 10px 25px -5px rgba(0,0,0,0.25), 0 8px 10px -6px rgba(0,0,0,0.15)",
            zIndex: 99999,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Static Search Header: Never covers options */}
          <div style={{ padding: "6px 8px", borderBottom: "1px solid #e2e8f0", background: "#f8fafc", flexShrink: 0 }}>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="🔍 Search or use ↑ / ↓ to navigate..."
              style={{
                width: "100%",
                height: "28px",
                padding: "0 8px",
                boxSizing: "border-box",
                fontSize: ".74rem",
                border: "1px solid #cbd5e1",
                borderRadius: "4px",
                outline: "none",
                background: "#fff",
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* Scrollable list */}
          <div
            ref={listRef}
            style={{
              position: "relative",
              maxHeight: "220px",
              overflowY: "auto",
            }}
          >
            {filtered.length === 0 ? (
              <div style={{ padding: "12px", fontSize: ".74rem", color: "#94a3b8", textAlign: "center" }}>
                No matches found
              </div>
            ) : (
              filtered.map((opt, idx) => {
                const isSelected = String(opt.value) === String(value);
                const isHighlighted = idx === highlightedIndex;

                let itemBg = "transparent";
                let itemColor = "#111827";
                let itemWeight = 400;

                if (isHighlighted) {
                  itemBg = "#0d9488";
                  itemColor = "#ffffff";
                  itemWeight = 700;
                } else if (isSelected) {
                  itemBg = "#f0fdfa";
                  itemColor = "#0f766e";
                  itemWeight = 700;
                }

                return (
                  <div
                    key={opt.value || idx}
                    ref={el => { itemRefs.current[idx] = el; }}
                    onClick={() => handleChoose(opt)}
                    onMouseMove={(e) => handleItemMouseMove(idx, e)}
                    style={{
                      padding: "8px 12px",
                      fontSize: ".75rem",
                      cursor: "pointer",
                      background: itemBg,
                      color: itemColor,
                      fontWeight: itemWeight,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderBottom: "1px solid #f1f5f9",
                      userSelect: "none",
                      transition: "background .05s ease",
                    }}
                  >
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, color: itemColor, fontWeight: itemWeight }}>
                      {opt.label}
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: 8, flexShrink: 0 }}>
                      {opt.sub && (
                        <span style={{ fontSize: ".65rem", color: isHighlighted ? "#ccfbf1" : "#64748b", fontWeight: 500 }}>
                          {opt.sub}
                        </span>
                      )}
                      {isSelected && (
                        <span style={{ fontSize: ".76rem", fontWeight: 800, color: isHighlighted ? "#ffffff" : "#0d9488" }}>
                          ✓
                        </span>
                      )}
                      {isHighlighted && !isSelected && (
                        <span style={{ fontSize: ".62rem", color: "#ccfbf1", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em" }}>
                          ↵ Enter
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}


export default function Admission({ patient: propPatient, uhid: propUhid, ipNumber: propIpNumber, onClose, onSaved }) {
  const HmsBaseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;
  const API_ADMISSION_LIST = `${HmsBaseUrl}admission-list/`;
  const API_ADMISSION_DETAIL = (ipNumber) => `${HmsBaseUrl}admission-detail/${encodeURIComponent(ipNumber)}/`;
  const API_ROOM_SEARCH = `${HmsBaseUrl}admission-room-search/`;
  const API_TODAY_REGISTERED = `${HmsBaseUrl}today-registered-patients/`;

  const location = useLocation();
  const navState = location?.state || {};
  const patient = propPatient || navState.patient || navState.patient_details || navState.patientData || navState.admission || navState.record || (navState.uhid || navState.ipNumber || navState.ip_number ? navState : null);

  const [admissions, setAdmissions] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [customerTypes, setCustomerTypes] = useState([]);
  const [insuranceProviders, setInsuranceProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const today = new Date().toLocaleDateString("en-CA", { timeZone: IST_TZ });

  // ── Today Registered Patients / Admission Requests State ───────────────────
  const [registeredPatients, setRegisteredPatients] = useState([]);
  const [loadingRegistered, setLoadingRegistered] = useState(false);
  const [regDate, setRegDate] = useState(today);
  const [regSearch, setRegSearch] = useState("");
  const [regPerPage, setRegPerPage] = useState(10);
  const [regPage, setRegPage] = useState(1);
  const [regSort, setRegSort] = useState({ key: "uhid", direction: "desc" });
  const [todayRegCount, setTodayRegCount] = useState(0);
  const [totalAdmittedCount, setTotalAdmittedCount] = useState(0);

  const fetchTotalAdmittedCount = useCallback(async () => {
    try {
      const res = await apiRequest(`${API_ADMISSION_LIST}?status=Admitted`, "GET");
      const list = Array.isArray(res?.data?.data) ? res.data.data : Array.isArray(res?.data) ? res.data : [];
      setTotalAdmittedCount(res?.count ?? list.length);
    } catch (e) {
      console.warn("Failed to fetch total admitted count:", e);
    }
  }, [API_ADMISSION_LIST]);

  const handleResetFilters = () => {
    setFFrom(today);
    setFTo(today);
    setFDoctor("ALL");
    setFCustomerType("ALL");
    setFStatus("All");
    setTSearch("");
    setActiveStatFilter(null);
    setPage(1);
    fetchAdmissions({
      from_date: today,
      to_date: today,
      doctor: "ALL",
      customer_type: "ALL",
      status: "All"
    });
    fetchTotalAdmittedCount();
  };

  const handleSearchClick = () => {
    setPage(1);
    setActiveStatFilter(null);
    fetchAdmissions({
      from_date: fFrom,
      to_date: fTo,
      doctor: fDoctor,
      customer_type: fCustomerType,
      status: fStatus
    });
  };

  const [fDoctor, setFDoctor] = useState("ALL");
  const [fFrom, setFFrom] = useState(today);
  const [fTo, setFTo] = useState(today);
  const [fStatus, setFStatus] = useState("All");
  const [fCustomerType, setFCustomerType] = useState("ALL");
  const [tSearch, setTSearch] = useState("");
  const [perPage, setPerPage] = useState(15);
  const [page, setPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: "admissionDateTime", direction: "asc" });
  const [activeStatFilter, setActiveStatFilter] = useState(null); // "today_admissions" | "today_discharges" | "total_admissions" | "total_discharges" | null

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [nextIpPreview, setNextIpPreview] = useState("");

  const fetchNextIp = useCallback(async (roomVal = null) => {
    try {
      const roomToUse = roomVal !== null ? roomVal : (form.roomNo || "");
      const q = roomToUse ? `?roomNo=${encodeURIComponent(roomToUse)}` : "";
      const res = await apiRequest(`${HmsBaseUrl}autoipNumber/${q}`, "GET");
      if (res && res.success && res.next_ipNumber) {
        setNextIpPreview(res.next_ipNumber);
      }
    } catch (e) {
      console.warn("Failed to fetch next IP preview:", e);
    }
  }, [form.roomNo]);

  useEffect(() => {
    if (formOpen && !editingId) {
      fetchNextIp(form.roomNo);
    }
  }, [form.roomNo, formOpen, editingId, fetchNextIp]);

  // ── When form is in edit mode, store the editReason until submit ──────────
  // ── Grid View ─────────────────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState("table");
  const [gridData, setGridData] = useState([]);
  const [gridLoading, setGridLoading] = useState(false);

  const [pendingEditReason, setPendingEditReason] = useState("");

  const [showRoom, setShowRoom] = useState(false);
  const [roomModalStatus, setRoomModalStatus] = useState("Available");
  const [rFilter, setRFilter] = useState({ room_number: "", block: "", category: "", nursing_station: "" });
  const [allRooms, setAllRooms] = useState([]);
  const [loadRooms, setLoadRooms] = useState(false);
  const [showBed, setShowBed] = useState(false);
  const [selRoom, setSelRoom] = useState(null);
  const [roomPage, setRoomPage] = useState(1);
  const [roomPageSize, setRoomPageSize] = useState(15);
  const [occupiedBedDetail, setOccupiedBedDetail] = useState(null);

  const [printData, setPrintData] = useState(null);
  const [historyAdm, setHistoryAdm] = useState(null);
  const [viewModalAdm, setViewModalAdm] = useState(null);
  const [alreadyAdmInfo, setAlreadyAdmInfo] = useState(null);
  const [errors, setErrors] = useState({});
  const [confirmModal, setConfirmModal] = useState(null);
  const [infoModal, setInfoModal] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [menuPos, setMenuPos] = useState({ top: 0, bottom: 0, left: 0, placement: "bottom", maxHeight: 280 });
  const menuRef = useRef(null);

  // ── Reason modals ─────────────────────────────────────────────────────────
  const [reasonModal, setReasonModal] = useState(null); // { mode:"cancel"|"edit", adm }

  // ── Room Shifting modal ───────────────────────────────────────────────────
  const [shiftAdm, setShiftAdm] = useState(null); // adm object to prefill

  // ── IP Advance modal ─────────────────────────────────────────────────────
  const [ipAdvAdm, setIpAdvAdm] = useState(null); // adm object to prefill

  // ── Patient search modal state & handlers ──────────────────────────────────
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [patientSearchMode, setPatientSearchMode] = useState("uhid");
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
    if (patientSearchMode === "ip") {
      const ip = data.ipNumber || data.ip_number || "";
      if (ip) {
        setForm(p => ({ ...p, ipNumber: ip }));
        fetchAdmissionByIP(ip);
      }
    } else {
      const uhid = data.uhid || data.UHID || "";
      if (uhid) {
        setForm(p => ({ ...p, uhid: uhid }));
        fetchPatientByUHID(uhid);
      }
    }
  };

  const showConfirm = (opts) => new Promise(resolve => {
    setConfirmModal({
      ...opts,
      onConfirm: () => { setConfirmModal(null); resolve(true); },
      onCancel: () => { setConfirmModal(null); resolve(false); },
    });
  });
  const showInfo = (opts) => { setInfoModal({ ...opts, onClose: () => setInfoModal(null) }); };

  const prefillPatientData = (pat) => {
    if (!pat || typeof pat !== "object") return;
    const uhid = pat.uhid || pat.patient_details?.uhid || pat.patient?.uhid || "";
    const ipNumber = pat.ipNumber || pat.ip_number || pat.patient_details?.ipNumber || pat.patient_details?.ip_number || pat.patient?.ipNumber || "";
    const firstName = pat.firstName || pat.patient_name || pat.patientname || pat.name || pat.patient_details?.firstName || pat.patient_details?.name || "";
    const middleName = pat.middleName || pat.patient_details?.middleName || "";
    const lastName = pat.lastName || pat.patient_details?.lastName || "";
    const salutation = pat.salutation || pat.patient_details?.salutation || "";
    const dob = pat.dob || pat.dateOfBirth || pat.patient_details?.dob || "";
    const calcAge = calculateAgeFromDob(dob);
    const age = calcAge.age !== "" ? calcAge.age : (pat.age || pat.patient_details?.age || "");
    const age_type = calcAge.age_type || pat.age_type || pat.patient_details?.age_type || "Y";
    const gender = pat.gender || pat.patient_details?.gender || "";
    const mobilePhone = pat.mobilePhone || pat.phone || pat.mobile || pat.mobile_number || pat.patient_details?.mobilePhone || pat.patient_details?.phone || "";
    const permanent_address = pat.permanent_address || pat.address || pat.patient_details?.permanent_address || pat.patient_details?.address || "";
    const area = pat.area || pat.patient_details?.area || "";
    const zipcode = pat.zipcode || pat.patient_details?.zipcode || "";
    const city = pat.city || pat.patient_details?.city || "";
    const state = pat.state || pat.patient_details?.state || "";
    const spouseName = pat.spouseName || pat.patient_details?.spouseName || "";
    const fatherName = pat.fatherName || pat.patient_details?.fatherName || "";
    const relationship = pat.relationship || pat.attender_relationship || pat.patient_details?.relationship || "";
    const aadhaar = pat.aadhaar || pat.aadhar || pat.patient_details?.aadhaar || "";
    const rawCustType = pat.customerType || pat.customer_type || pat.insurance_type || pat.insuranceType || pat.patient_details?.customerType || pat.patient_details?.customer_type || pat.patient_details?.insurance_type || "GENERAL";
    const customerType = String(rawCustType).trim().toUpperCase();
    const insuranceCompanyName = pat.insuranceCompanyName || pat.company_name || pat.insurance_company || pat.patient_details?.insuranceCompanyName || pat.patient_details?.company_name || "";
    const company_code = pat.company_code || pat.insuranceProviderCode || pat.patient_details?.company_code || "";
    const admittingDoctor = pat.admittingDoctor || pat.admitting_doctor || pat.doctorId || pat.doctor || "";
    const consultingDoctor = pat.consultingDoctor || pat.consulting_doctor || "";
    const roomNo = pat.roomNo || pat.room_no || pat.newRoomNo || "";
    const bedNo = pat.bedNo || pat.bed_no || pat.newBedNo || "";
    const reasonForAdmission = pat.reasonForAdmission || pat.reason_for_admission || pat.reason || "";

    setForm(prev => ({
      ...prev,
      uhid: uhid || prev.uhid,
      ipNumber: ipNumber || prev.ipNumber,
      firstName: firstName || prev.firstName,
      middleName: middleName || prev.middleName,
      lastName: lastName || prev.lastName,
      salutation: salutation || prev.salutation,
      dob: dob || prev.dob,
      age: age || prev.age,
      age_type: age_type || prev.age_type,
      gender: gender || prev.gender,
      mobilePhone: mobilePhone || prev.mobilePhone,
      permanent_address: permanent_address || prev.permanent_address,
      area: area || prev.area,
      zipcode: zipcode || prev.zipcode,
      city: city || prev.city,
      state: state || prev.state,
      spouseName: spouseName || prev.spouseName,
      fatherName: fatherName || prev.fatherName,
      relationship: relationship || prev.relationship,
      aadhaar: aadhaar || prev.aadhaar,
      customerType: customerType || prev.customerType,
      insuranceCompanyName: insuranceCompanyName || prev.insuranceCompanyName,
      company_code: company_code || prev.company_code,
      admittingDoctor: admittingDoctor || prev.admittingDoctor,
      consultingDoctor: consultingDoctor || prev.consultingDoctor,
      roomNo: roomNo || prev.roomNo,
      bedNo: bedNo || prev.bedNo,
      reasonForAdmission: reasonForAdmission || prev.reasonForAdmission,
    }));
  };

  useEffect(() => {
    const handleOutsideClick = e => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    const handleScrollOrResize = e => {
      if (menuRef.current && menuRef.current.contains(e.target)) return;
      setOpenMenu(null);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, []);

  useEffect(() => {
    fetchDoctors();
    fetchAdmissions();
    fetchCustomerTypes();
    fetchInsuranceProviders();
    fetchRegisteredPatients(today);
    fetchTotalAdmittedCount();
  }, [fetchTotalAdmittedCount]);

  useEffect(() => {
    if (viewMode === "registered") {
      fetchRegisteredPatients(regDate, regSearch);
    }
  }, [regDate, viewMode]);


  useEffect(() => {
    if (patient || propUhid || propIpNumber) {
      setFormOpen(true);
      const targetUhid = propUhid || patient?.uhid || patient?.patient_details?.uhid || patient?.patient?.uhid;
      const targetIp = propIpNumber || patient?.ipNumber || patient?.ip_number || patient?.patient_details?.ipNumber || patient?.patient_details?.ip_number || patient?.patient?.ipNumber;

      if (patient) {
        prefillPatientData(patient);
      }

      if (targetIp && String(targetIp).trim()) {
        const ipStr = String(targetIp).trim();
        setTSearch(ipStr);
        fetchAdmissionByIP(ipStr);
      } else if (targetUhid && String(targetUhid).trim()) {
        const uhidStr = String(targetUhid).trim();
        setTSearch(uhidStr);
        fetchPatientByUHID(uhidStr);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient, propUhid, propIpNumber]);

  const fetchGridData = async () => {
    setGridLoading(true);
    try {
      const response = await apiRequest(`${HmsBaseUrl}room-enquiry/`, "GET");
      const apiData = response?.data || response;
      if (!Array.isArray(apiData)) { setGridData([]); return; }
      const grouped = {};
      apiData.forEach((floorEntry) => {
        (floorEntry.rooms || []).forEach((room) => {
          const blockName = room.block || "MAIN BLOCK";
          const stationName = room.nursing_station || (floorEntry.floor ? `Floor ${floorEntry.floor}` : "General Ward");
          if (!grouped[blockName]) grouped[blockName] = { block: { block_name: blockName }, floors: {} };
          if (!grouped[blockName].floors[stationName]) grouped[blockName].floors[stationName] = [];
          grouped[blockName].floors[stationName].push({ ...room, id: `${room.room_number}_${stationName}` });
        });
      });
      setGridData(Object.values(grouped));
    } catch (err) {
      console.error("Room enquiry error:", err);
      toast.error("Failed to fetch room grid data");
    } finally {
      setGridLoading(false);
    }
  };

  useEffect(() => {
    if (viewMode === "grid" && gridData.length === 0) {
      fetchGridData();
    }
  }, [viewMode, gridData.length]);

  // ── API ──────────────────────────────────────────────────────────────────────
  const fetchDoctors = async () => {
    try {
      const res = await apiRequest(`${HmsBaseUrl}doctor_list_diagnostics/`, "GET");
      if (res.success) setDoctors(res.data || []);
    } catch { }
  };

  const fetchCustomerTypes = async () => {
    try {
      const res = await apiRequest(`${HmsBaseUrl}customer-types/`, "GET");
      const list = res?.data || res || [];
      if (Array.isArray(list)) {
        setCustomerTypes(list.filter(t => t.is_active !== false));
      }
    } catch { }
  };

  const fetchInsuranceProviders = async () => {
    try {
      const res = await apiRequest(`${HmsBaseUrl}insurance-providers/`, "GET");
      const list = res?.data?.data || res?.data || res || [];
      if (Array.isArray(list)) {
        setInsuranceProviders(list.filter(p => !p.blocked));
      }
    } catch { }
  };

  const fetchAdmissions = async (filters) => {
    setLoading(true);
    try {
      const fromVal = filters?.from_date !== undefined ? filters.from_date : fFrom;
      const toVal = filters?.to_date !== undefined ? filters.to_date : fTo;
      const docVal = filters?.doctor !== undefined ? filters.doctor : fDoctor;
      const custVal = filters?.customer_type !== undefined ? filters.customer_type : fCustomerType;
      const statVal = filters?.status !== undefined ? filters.status : fStatus;

      const p = new URLSearchParams();
      if (fromVal) p.append("from_date", fromVal);
      if (toVal) p.append("to_date", toVal);
      if (docVal && docVal !== "ALL") {
        p.append("admitting_doctor", docVal);
        const docObj = doctors.find(d => String(d.employeeId) === String(docVal));
        if (docObj?.employeeName) {
          p.append("doctor_name", docObj.employeeName);
        }
      }
      if (statVal && statVal !== "All") p.append("status", statVal);
      if (custVal && custVal !== "ALL") p.append("customer_type", custVal);
      const q = p.toString() ? `?${p.toString()}` : "";
      const res = await apiRequest(`${API_ADMISSION_LIST}${q}`, "GET");
      const list = Array.isArray(res?.data?.data) ? res.data.data : Array.isArray(res?.data) ? res.data : [];
      setAdmissions(list.map(normalizeAdm));
      if (statVal === "Admitted" && !fromVal && !toVal) {
        setTotalAdmittedCount(res?.count ?? list.length);
      }
    } catch { setAdmissions([]); }
    finally { setLoading(false); }
  };

  const fetchRegisteredPatients = async (dateVal = regDate, searchVal = regSearch) => {
    setLoadingRegistered(true);
    try {
      const p = new URLSearchParams();
      if (dateVal) p.append("date", dateVal);
      if (searchVal) p.append("search", searchVal);
      const res = await apiRequest(`${API_TODAY_REGISTERED}?${p.toString()}`, "GET");
      const list = Array.isArray(res?.data?.data) ? res.data.data : Array.isArray(res?.data) ? res.data : [];
      setRegisteredPatients(list);
      if (!dateVal || dateVal === today) {
        setTodayRegCount(list.length);
      }
    } catch (e) {
      console.error("Error fetching registered patients:", e);
      setRegisteredPatients([]);
    } finally {
      setLoadingRegistered(false);
    }
  };

  const handleRegSort = (key) => {
    setRegSort(prev => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc"
    }));
    setRegPage(1);
  };

  const renderRegSortIcon = (key) => {
    if (regSort.key !== key) {
      return <span style={{ color: "#9ca3af", marginLeft: 4, fontSize: ".68rem", fontWeight: 400 }}>⇅</span>;
    }
    return (
      <span style={{ color: "#0d9488", marginLeft: 4, fontSize: ".68rem", fontWeight: 800 }}>
        {regSort.direction === "asc" ? "▲" : "▼"}
      </span>
    );
  };

  const sortedRegistered = useMemo(() => {
    let list = [...registeredPatients];
    if (regSearch) {
      const q = regSearch.toLowerCase();
      list = list.filter(p =>
        (p.uhid && p.uhid.toLowerCase().includes(q)) ||
        (p.patientName && p.patientName.toLowerCase().includes(q)) ||
        (p.doctor && p.doctor.toLowerCase().includes(q)) ||
        (p.mobile && p.mobile.toLowerCase().includes(q))
      );
    }
    if (regSort.key) {
      list.sort((a, b) => {
        let valA = a[regSort.key] || "";
        let valB = b[regSort.key] || "";
        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();
        if (valA < valB) return regSort.direction === "asc" ? -1 : 1;
        if (valA > valB) return regSort.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return list;
  }, [registeredPatients, regSearch, regSort]);

  const totalRegPages = Math.ceil(sortedRegistered.length / regPerPage) || 1;
  const paginatedRegistered = useMemo(() => {
    const start = (regPage - 1) * regPerPage;
    return sortedRegistered.slice(start, start + regPerPage);
  }, [sortedRegistered, regPage, regPerPage]);

  const fetchAllRooms = async (fo = {}) => {
    setLoadRooms(true);
    try {
      const f = { ...rFilter, ...fo };
      const p = new URLSearchParams();
      if (f.room_number) p.append("room_number", f.room_number);
      if (f.block && f.block !== "ALL") p.append("block", f.block);
      if (f.category && f.category !== "ALL") p.append("room_category", f.category);
      if (f.nursing_station && f.nursing_station !== "ALL") p.append("nursing_station", f.nursing_station);
      const q = p.toString() ? `?${p.toString()}` : "";
      const res = await apiRequest(`${API_ROOM_SEARCH}${q}`, "GET");
      let rooms = [];
      if (Array.isArray(res)) rooms = res;
      else if (Array.isArray(res?.data)) rooms = res.data;
      else if (Array.isArray(res?.data?.data)) rooms = res.data.data;
      setAllRooms(rooms);
    } catch { setAllRooms([]); }
    finally { setLoadRooms(false); }
  };

  // ── Helper to check if a UHID has an active admission ─────────────────────
  const checkActiveAdmission = async (uhidStr) => {
    if (!uhidStr || !String(uhidStr).trim()) return null;
    const cleanUhid = String(uhidStr).trim();
    try {
      const admRes = await apiRequest(`${API_ADMISSION_LIST}?uhid=${encodeURIComponent(cleanUhid)}`, "GET");
      const admList = Array.isArray(admRes.data?.data) ? admRes.data.data : Array.isArray(admRes.data) ? admRes.data : [];
      const activeAdm = admList.find(a =>
        String(a.uhid || "").trim().toLowerCase() === cleanUhid.toLowerCase()
        && (a.is_admitted || !a.is_discharged)
        && !a.is_cancelled
        && a.is_discharged !== true
      );
      if (activeAdm) {
        const { roomNo, bedNo } = getActiveRoom(activeAdm);
        return {
          ...activeAdm,
          ipNumber: activeAdm.ipNumber,
          admissionDateTime: activeAdm.admissionDateTime,
          roomNo: roomNo || activeAdm.roomNo,
          bedNo: bedNo || activeAdm.bedNo,
        };
      }
    } catch (e) {
      console.warn("Active admission check error:", e);
    }
    return null;
  };

  // ── Fetch patient by UHID — also checks for active admission ─────────────
  const fetchPatientByUHID = async (explicitUhid = null, silent = false) => {
    const isStr = typeof explicitUhid === "string" && explicitUhid.trim().length > 0;
    const uhid = (isStr ? explicitUhid : form.uhid || "").trim();
    if (!uhid) {
      setErrors(p => ({ ...p, uhid: "This field is required" }));
      return;
    }
    try {
      const res = await apiRequest(`${HmsBaseUrl}op-patient/${encodeURIComponent(uhid)}/`, "GET");
      const d = res?.data || res;
      if ((!res.success && res.error) || !d || (!d.firstName && !d.patientname && !d.name && !d.uhid)) {
        setForm(p => ({
          ...p,
          salutation: "",
          firstName: "",
          middleName: "",
          lastName: "",
          dob: "",
          age: "",
          gender: "",
          mobilePhone: "",
          permanent_address: "",
          area: "",
          zipcode: "",
          city: "",
          state: "",
          spouseName: "",
          fatherName: "",
          relationship: "",
          aadhaar: "",
          customerType: "GENERAL",
          insuranceCompanyName: "",
          company_code: "",
        }));
        setErrors(p => ({ ...p, uhid: "Patient not found in Patient Master. Please register first." }));
        toast.error(res?.error || "Patient not found in Patient Master. Please register before admitting.");
        return;
      }

      // Canonical UHID from database (e.g. S026/005678 if user entered 5678)
      const canonicalUhid = String(d.uhid || uhid).trim();

      // ── Check if patient has active admission from backend API ──────────────
      const activeAdm = await checkActiveAdmission(canonicalUhid);

      const dobVal = d.dob || d.dateOfBirth || "";
      const calcAge = calculateAgeFromDob(dobVal);
      const finalAge = calcAge.age !== "" ? calcAge.age : (d.age || "");
      const finalAgeType = calcAge.age_type || d.age_type || "Y";

      setForm(p => ({
        ...p,
        uhid: canonicalUhid,
        salutation: d.salutation || p.salutation || "",
        firstName: d.firstName || d.patientname || d.patient_name || d.name || p.firstName || "",
        middleName: d.middleName || p.middleName || "",
        lastName: d.lastName || p.lastName || "",
        dob: dobVal || p.dob || "",
        age: finalAge || p.age || "",
        age_type: finalAgeType || p.age_type || "Y",
        gender: d.gender || p.gender || "",
        mobilePhone: d.mobilePhone || d.phone || d.mobile || p.mobilePhone || "",
        permanent_address: d.permanent_address || d.address || p.permanent_address || "",
        area: d.area || p.area || "",
        zipcode: d.zipcode || p.zipcode || "",
        city: d.city || p.city || "",
        state: d.state || p.state || "",
        spouseName: d.spouseName || p.spouseName || "",
        fatherName: d.fatherName || p.fatherName || "",
        relationship: d.relationship || p.relationship || "",
        aadhaar: d.aadhaar || d.aadhar || p.aadhaar || "",
        customerType: String(d.customerType || d.customer_type || d.insurance_type || d.insuranceType || p.customerType || "GENERAL").trim().toUpperCase(),
        insuranceCompanyName: d.insuranceCompanyName || d.company_name || d.insurance_company || p.insuranceCompanyName || "",
        company_code: d.company_code || d.insuranceProviderCode || p.company_code || "",
      }));

      // Clear any UHID error
      setErrors(p => {
        const next = { ...p };
        delete next.uhid;
        return next;
      });

      if (activeAdm) {
        setAlreadyAdmInfo(activeAdm);
        toast.error(
          `Patient ${d.firstName || canonicalUhid} is currently admitted (IP: ${activeAdm.ipNumber}). Patient cannot be admitted again until discharged.`,
          { autoClose: 7000 }
        );
      } else {
        setAlreadyAdmInfo(null);
        if (!silent) toast.success(`Patient loaded: ${d.firstName || canonicalUhid}`);
      }
    } catch {
      toast.error("Failed to fetch patient details.");
    }
  };

  const fetchAdmissionByIP = async (explicitIp = null) => {
    const isStr = typeof explicitIp === "string" && explicitIp.trim().length > 0;
    const ip = (isStr ? explicitIp : form.ipNumber || "").trim();
    if (!ip) {
      setErrors(p => ({ ...p, ipNumber: "This field is required" }));
      return;
    }
    try {
      const res = await apiRequest(`${API_ADMISSION_LIST}?ip_number=${encodeURIComponent(ip)}`, "GET");
      if (!res.success) throw new Error(res.error || "Not found");
      const list = Array.isArray(res.data?.data) ? res.data.data : Array.isArray(res.data) ? res.data : [];
      if (!list.length) {
        toast.error("No admission found for this IP Number.");
        return;
      }
      const found = list[0];

      // If the found admission is active, show warning banner and enter edit mode
      const isActive = found.is_admitted && !found.is_discharged && !found.is_cancelled;
      if (isActive) {
        const { roomNo, bedNo } = getActiveRoom(found);
        setAlreadyAdmInfo({
          ...found,
          ipNumber: found.ipNumber,
          admissionDateTime: found.admissionDateTime,
          roomNo: roomNo || found.roomNo,
          bedNo: bedNo || found.bedNo,
        });
      } else {
        setAlreadyAdmInfo(null);
      }
      loadAdmissionIntoForm(found);
    } catch (err) {
      toast.error(err.message || "Could not retrieve admission.");
    }
  };

  function loadAdmissionIntoForm(adm) {
    setEditingId(adm.ipNumber);
    const { roomNo, bedNo, roomCategory } = getActiveRoom(adm);
  const isPrivate = isPrivateRoom(roomNo, roomCategory || adm.room_category || adm.roomCategory);
    const dobStr = adm.dob || "";
    const hasStoredAge = adm.age !== undefined && adm.age !== null && String(adm.age).trim() !== "";
    const calcAge = hasStoredAge ? { age: "", age_type: "" } : calculateAgeFromDob(dobStr);
    const currentAge = hasStoredAge ? adm.age : (calcAge.age !== "" ? calcAge.age : "");
    const currentAgeType = hasStoredAge ? (adm.age_type || "Y") : (calcAge.age_type || adm.age_type || "Y");
    setPendingEditReason("");
    setForm({
      ...EMPTY,
      uhid: adm.uhid || "",
      ipNumber: adm.ipNumber || "",
      admissionDateTime: toDateTimeLocalIST(adm.admissionDateTime),
      admittingDoctor: adm.admittingDoctorId || adm.admittingDoctor || "",
      consultingDoctor: adm.consultingDoctorId || adm.consultingDoctor || "",
      roomNo,
      bedNo,
      reasonForAdmission: adm.reasonForAdmission || "",
      mlc_type: adm.mlc_type || "",
      mlc_doc: adm.mlc_doc || null,
      mlc_remarks: adm.mlc_remarks || "",
      attender_name: adm.attender_name || "",
      attender_relationship: adm.attender_relationship || "",
      attender_phone: adm.attender_phone || "",
      salutation: adm.salutation || "",
      firstName: adm.firstName || "",
      middleName: adm.middleName || "",
      lastName: adm.lastName || "",
      dob: dobStr,
      age: currentAge,
      age_type: currentAgeType,
      gender: adm.gender || "",
      mobilePhone: adm.mobilePhone || "",
      permanent_address: adm.permanent_address || "",
      area: adm.area || "",
      zipcode: adm.zipcode || "",
      city: adm.city || "",
      state: adm.state || "",
      spouseName: adm.spouseName || "",
      fatherName: adm.fatherName || "",
      relationship: adm.relationship || adm.attender_relationship || "",
      aadhaar: adm.aadhaar || adm.aadhar || "",
      customerType: String(adm.customerType || adm.customer_type || "GENERAL").trim().toUpperCase(),
      insuranceCompanyName: adm.insuranceCompanyName || adm.insurance_company || "",
      company_code: adm.company_code || "",
      is_high_risk: !!adm.is_high_risk,
      high_risk_reason: adm.high_risk_reason || "",
      high_risk_date: adm.high_risk_date ? String(adm.high_risk_date).slice(0, 10) : new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }),
      is_discharged: Boolean(adm.is_discharged || getAdmStatus(adm) === "discharged"),
      room_details: safeParseList(adm.room_details),
      roomShitingDetails: safeParseList(adm.roomShitingDetails),
      edit_history: safeParseList(adm.edit_history),
    });
  }

  // ── Date & Today Helpers ───────────────────────────────────────────────────
  const isDateToday = (d) => {
    if (!d) return false;
    const ts = parseTimestamp(d);
    if (!ts) return false;
    return fmtDate(ts) === fmtDate(Date.now());
  };

  const isTodayAdmission = (a) => {
    return isDateToday(a.admissionDateTime) || isDateToday(a.created_date);
  };

  const isTodayDischarge = (a) => {
    if (!a.is_discharged) return false;
    if (isDateToday(a.discharge_date) || isDateToday(a.dischargeDateTime)) return true;
    if (isDateToday(a.lastmodified_date)) return true;
    const rooms = safeParseList(a.room_details);
    const shifts = safeParseList(a.roomShitingDetails);
    return [...rooms, ...shifts].some(r => isDateToday(r?.endDateTime || r?.end_date_time));
  };

  // ── Stats ─────────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    let todayAdmitted = 0;
    let todayDischarged = 0;
    let admitted = 0;
    let discharged = 0;

    admissions.forEach(a => {
      const isAdm = getAdmStatus(a) === "admitted";
      const isDis = Boolean(a.is_discharged);

      if (isAdm) admitted++;
      if (isDis) discharged++;

      if (isTodayAdmission(a) && (isAdm || !a.is_cancelled)) {
        todayAdmitted++;
      }
      if (isTodayDischarge(a) || (isDis && isTodayAdmission(a))) {
        todayDischarged++;
      }
    });

    return { todayAdmitted, todayDischarged, admitted, discharged };
  }, [admissions]);

  const getDrName = id => {
    if (!id || id === "-") return "-";
    const strId = String(id).trim();
    const cleanId = strId.replace(/^(dr|doctor)[\s.]+/i, "").trim().toLowerCase();
    const found = doctors?.find(d => {
      const eid = String(d.employeeId || d.id || d.emp_id || "").trim().toLowerCase();
      return eid === strId.toLowerCase() || eid === cleanId || String(d.employeeName || "").trim().toLowerCase() === strId.toLowerCase();
    });
    return found?.employeeName || strId;
  };

  const handleSort = (key) => {
    setSortConfig(prev => {
      if (prev.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      }
      return { key, direction: "asc" };
    });
    setPage(1);
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <span style={{ color: "#9ca3af", marginLeft: 4, fontSize: ".68rem", fontWeight: 400 }}>⇅</span>;
    }
    return (
      <span style={{ color: "#0d9488", marginLeft: 4, fontSize: ".68rem", fontWeight: 800 }}>
        {sortConfig.direction === "asc" ? "▲" : "▼"}
      </span>
    );
  };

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

  const getInsuranceName = (adm) => {
    if (!adm) return "";
    if (adm.insuranceCompanyName) return adm.insuranceCompanyName;
    if (adm.insurance_company) return adm.insurance_company;
    if (adm.company_name) return adm.company_name;
    if (adm.company_code) {
      const prov = insuranceProviders.find(p => p.company_code === adm.company_code);
      if (prov && prov.company_name) return prov.company_name;
      return adm.company_code;
    }
    return "";
  };

  const filtered = useMemo(() => {
    let list = admissions;

    // Apply Active Stat Card Filter
    if (activeStatFilter === "today_admissions") {
      list = list.filter(a => isTodayAdmission(a) && (getAdmStatus(a) === "admitted" || !a.is_cancelled));
    } else if (activeStatFilter === "today_discharges") {
      list = list.filter(a => isTodayDischarge(a) || (a.is_discharged && isTodayAdmission(a)));
    } else if (activeStatFilter === "total_admissions") {
      list = list.filter(a => getAdmStatus(a) === "admitted");
    } else if (activeStatFilter === "total_discharges") {
      list = list.filter(a => a.is_discharged);
    }



    if (tSearch && tSearch.trim()) {
      const q = tSearch.trim().toLowerCase();
      list = list.filter(a => {
        const { roomNo, bedNo } = getActiveRoom(a);
        const name = pName(a);
        const admDr = getDrName(a.admittingDoctor);
        const conDr = getDrName(a.consultingDoctor);
        const status = getAdmStatus(a);
        const dStr = a.admissionDateTime ? fmtDate(a.admissionDateTime) : "";
        const tStr = a.admissionDateTime ? fmtTime(a.admissionDateTime) : "";
        const allRooms = [
          roomNo,
          bedNo,
          ...(Array.isArray(a.room_details) ? a.room_details.flatMap(r => [r.roomNo, r.bedNo]) : []),
          ...(Array.isArray(a.roomShitingDetails) ? a.roomShitingDetails.flatMap(r => [r.newRoomNo, r.newBedNo]) : []),
        ].filter(Boolean).join(" ");

        const fullSearchString = [
          a.uhid,
          a.ipNumber,
          name,
          a.firstName,
          a.middleName,
          a.lastName,
          admDr,
          a.admittingDoctorName,
          conDr,
          status,
          a.gender,
          a.age ? `${a.age} ${a.age_type || "Y"}` : "",
          a.mobilePhone,
          a.permanent_address,
          a.area,
          a.city,
          a.state,
          a.zipcode,
          a.customerType,
          a.customer_type,
          a.insuranceCompanyName,
          a.insurance_company,
          a.company_code,
          a.reasonForAdmission,
          a.attender_name,
          a.attender_phone,
          a.attender_relationship,
          a.mlc_type,
          a.mlc_remarks,
          allRooms,
          dStr,
          tStr,
          a.admissionDateTime
        ].filter(Boolean).join(" ").toLowerCase();

        return fullSearchString.includes(q);
      });
    }

    if (!sortConfig.key) return list;

    return [...list].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (sortConfig.key === "admissionDateTime") {
        const aTime = parseTimestamp(aVal);
        const bTime = parseTimestamp(bVal);
        return sortConfig.direction === "asc" ? aTime - bTime : bTime - aTime;
      }

      const aStr = String(aVal || "");
      const bStr = String(bVal || "");
      const cmp = aStr.localeCompare(bStr, undefined, { numeric: true, sensitivity: "base" });
      return sortConfig.direction === "asc" ? cmp : -cmp;
    });
  }, [admissions, tSearch, sortConfig, doctors, activeStatFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  // ── Synchronized Top Horizontal Scrollbar ──
  const topScrollRef = useRef(null);
  const tableScrollRef = useRef(null);
  const isSyncingTop = useRef(false);
  const isSyncingTable = useRef(false);
  const [tableScrollWidth, setTableScrollWidth] = useState(0);
  const [hasHorizontalScroll, setHasHorizontalScroll] = useState(false);

  const handleTopScroll = () => {
    if (isSyncingTable.current) {
      isSyncingTable.current = false;
      return;
    }
    if (topScrollRef.current && tableScrollRef.current) {
      isSyncingTop.current = true;
      tableScrollRef.current.scrollLeft = topScrollRef.current.scrollLeft;
    }
  };

  const handleTableScroll = () => {
    if (isSyncingTop.current) {
      isSyncingTop.current = false;
      return;
    }
    if (topScrollRef.current && tableScrollRef.current) {
      isSyncingTable.current = true;
      topScrollRef.current.scrollLeft = tableScrollRef.current.scrollLeft;
    }
  };

  const updateScrollWidth = useCallback(() => {
    if (tableScrollRef.current) {
      const sw = tableScrollRef.current.scrollWidth;
      const cw = tableScrollRef.current.clientWidth;
      setTableScrollWidth(sw);
      setHasHorizontalScroll(sw > cw);
    }
  }, []);

  useEffect(() => {
    updateScrollWidth();
    const el = tableScrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => updateScrollWidth());
    ro.observe(el);
    window.addEventListener("resize", updateScrollWidth);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateScrollWidth);
    };
  }, [updateScrollWidth, filtered, paginated, viewMode]);

  // ── Form helpers ──────────────────────────────────────────────────────────
  const openNewForm = () => { setEditingId(null); setForm(EMPTY); setPendingEditReason(""); setErrors({}); setAlreadyAdmInfo(null); setFormOpen(true); fetchNextIp(); };
  const handleGridBedClick = (room, bed) => {
    setEditingId(null);
    setForm({ ...EMPTY, roomNo: room.room_number, bedNo: bed.bed_number });
    setPendingEditReason("");
    setErrors({});
    setAlreadyAdmInfo(null);
    setFormOpen(true);
    fetchNextIp();
  };
  const openEditForm = adm => { setOpenMenu(null); loadAdmissionIntoForm(adm); setErrors({}); setFormOpen(true); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const closeForm = () => { setFormOpen(false); setEditingId(null); setForm(EMPTY); setPendingEditReason(""); setErrors({}); setAlreadyAdmInfo(null); if (onClose && typeof onClose === "function") onClose(); };

  const handleConvertAdmission = async (pat) => {
    if (!pat || !pat.uhid) {
      toast.error("Invalid patient data");
      return;
    }

    const activeAdm = await checkActiveAdmission(pat.uhid);
    if (activeAdm || pat.is_admitted) {
      const ipNo = activeAdm?.ipNumber || pat.ipNumber || "Active";
      const proceed = await showConfirm({
        title: "Patient Already Admitted",
        message: `Patient ${pat.patientName || pat.uhid} is currently admitted under IP Number: ${ipNo}. Patient cannot be admitted again until discharged. Do you want to view/edit this active admission?`,
        confirmText: "Open Active Admission",
        cancelText: "Cancel"
      });
      if (proceed) {
        openEditForm(activeAdm || { ipNumber: pat.ipNumber, uhid: pat.uhid });
      }
      return;
    }

    // Open clean new admission form
    openNewForm();

    // Set UHID
    setForm(prev => ({
      ...prev,
      uhid: pat.uhid
    }));

    // Fetch full patient data by UHID (silent to prevent duplicate toast)
    await fetchPatientByUHID(pat.uhid, true);

    // Auto-select doctor if matching
    if (pat.doctorId || pat.doctor) {
      const docClean = String(pat.doctor || "").toLowerCase().replace(/^(dr\.?\s*)+/i, "").trim();
      const matched = doctors.find(d =>
        (pat.doctorId && String(d.employeeId) === String(pat.doctorId)) ||
        (docClean && (
          String(d.employeeName).toLowerCase().includes(docClean) ||
          docClean.includes(String(d.employeeName).toLowerCase().replace(/^(dr\.?\s*)+/i, "").trim())
        ))
      );
      if (matched) {
        setForm(prev => ({ ...prev, admittingDoctor: String(matched.employeeId) }));
      }
    }

    // Switch view to table view and scroll to top so the user sees the filled form immediately
    setViewMode("table");
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast.success(`Patient ${pat.patientName || pat.uhid} loaded into admission form!`);
  };


  const handleFormChange = e => {
    const { name, value, type, files } = e.target;
    if (errors[name]) {
      setErrors(p => { const next = { ...p }; delete next[name]; return next; });
    }
    setForm(p => ({ ...p, [name]: type === "file" ? files[0] : value }));
  };

  // ── Submit (new or edit) ──────────────────────────────────────────────────
  const handleSubmit = async () => {
    const newErrors = {};
    if (!editingId) {
      if (!form.uhid?.trim()) {
        newErrors.uhid = "This field is required";
      } else if (!form.firstName?.trim() && !form.lastName?.trim() && !form.patientname?.trim()) {
        newErrors.uhid = "Valid patient record from Patient Master is required";
      }
    }
    if (!form.admittingDoctor) {
      newErrors.admittingDoctor = "This field is required";
    }
    if (!form.roomNo?.trim()) {
      newErrors.roomNo = "This field is required";
    }
    if (!form.bedNo?.trim()) {
      newErrors.bedNo = "This field is required";
    }
    const isInsuranceForm = String(form.customerType || form.customer_type || "").trim().toUpperCase() === "INSURANCE";
    if (isInsuranceForm && (!form.company_code?.trim() && !form.insuranceCompanyName?.trim())) {
      newErrors.insurance = "Insurance Company is required";
    }
    if (form.is_high_risk) {
      if (!form.high_risk_reason?.trim()) {
        newErrors.high_risk_reason = "Reason is required for High Risk alert";
      }
      if (!form.high_risk_date) {
        newErrors.high_risk_date = "Date is required for High Risk alert";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      if (newErrors.uhid && !form.firstName?.trim()) {
        toast.error("Please search and select a registered patient from Patient Master before admitting.");
      } else {
        toast.warning("Please fill all required fields");
      }
      return;
    }
    setErrors({});

    // CRITICAL: Prevent admitting if patient is currently admitted under that UHID
    if (!editingId && form.uhid?.trim()) {
      const activeAdm = await checkActiveAdmission(form.uhid.trim());
      if (activeAdm) {
        setAlreadyAdmInfo(activeAdm);
        toast.error(
          `Patient with UHID ${form.uhid.trim()} is currently admitted under IP Number: ${activeAdm.ipNumber}. Cannot admit again until discharged.`,
          { autoClose: 7000 }
        );
        return;
      }
    }

    // Edit requires a reason — prompt via ReasonModal first
    if (editingId) {
      setReasonModal({ mode: "edit", adm: null });
      return;
    }

    await _doSave();
  };

  // Called after edit reason is confirmed
  const handleEditConfirmed = async (reason) => {
    setReasonModal(null);
    setPendingEditReason(reason);
    await _doSave(reason);
  };

  const _doSave = async (editReason = "") => {
    setSaving(true);
    let saveAge = form.age;
    let saveAgeType = form.age_type || "Y";
    if ((!editingId || saveAge === undefined || saveAge === null || saveAge === "") && form.dob) {
      const c = calculateAgeFromDob(form.dob);
      if (c && c.age !== "") {
        saveAge = c.age;
        saveAgeType = c.age_type || "Y";
      }
    }

    const payload = new FormData();
    ["uhid", "admittingDoctor", "consultingDoctor", "roomNo", "bedNo",
      "reasonForAdmission", "mlc_type", "mlc_remarks", "attender_name", "attender_relationship", "attender_phone", "company_code",
      "insuranceCompanyName"].forEach(k => {
        if (form[k] !== undefined && form[k] !== null && form[k] !== "") {
          payload.append(k, form[k]);
        }
      });
    const cTypeUpper = String(form.customerType || form.customer_type || "GENERAL").trim().toUpperCase();
    payload.append("customerType", cTypeUpper);
    payload.append("customer_type", cTypeUpper);

    // If not Insurance, ensure insurance company and company code are stripped
    if (cTypeUpper !== "INSURANCE") {
      payload.set("company_code", "");
      payload.set("insuranceCompanyName", "");
      payload.set("insurance_company", "");
    } else {
      if (form.company_code) payload.set("company_code", form.company_code);
      if (form.insuranceCompanyName) {
        payload.set("insuranceCompanyName", form.insuranceCompanyName);
        payload.set("insurance_company", form.insuranceCompanyName);
      }
    }

    if (saveAge !== undefined && saveAge !== null && saveAge !== "") {
      payload.append("age", saveAge);
      payload.append("age_type", saveAgeType);
    }
    if (editingId && !form.is_discharged && form.admissionDateTime) {
      const dtStr = String(form.admissionDateTime).trim();
      const isoAdmDt = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(dtStr) ? `${dtStr}:00+05:30` : dtStr;
      payload.append("admissionDateTime", isoAdmDt);
    } else if (!editingId) {
      payload.append("admissionDateTime", new Date().toISOString());
    }
    payload.append("is_high_risk", form.is_high_risk ? "true" : "false");
    if (form.is_high_risk) {
      if (form.high_risk_reason) payload.append("high_risk_reason", form.high_risk_reason.trim());
      if (form.high_risk_date) payload.append("high_risk_date", form.high_risk_date);
    }
    if (form.mlc_doc instanceof File) payload.append("mlc_doc", form.mlc_doc);

    const roomStr = String(form.roomNo || "").replace(/[\s\-_]+/g, "").toUpperCase();
    const isDaycareRoom = roomStr === "DLS" || ["DAYCARE", "CHEMO", "DIALYSIS", "DYLS"].some(k => roomStr.includes(k));
    const isDaycare = (cTypeUpper === "INSURANCE") && isDaycareRoom;
    if (isDaycare) {
      payload.append("is_day_care", "true");
      payload.append("ward_status", "Sent for billing");
    }
    if (form.room_category || form.roomCategory) {
      payload.append("room_category", form.room_category || form.roomCategory);
    }

    if (editingId) {
      payload.append("action", "edit");
      payload.append("edited_Reason", editReason || pendingEditReason);
    }

    try {
      let res;
      if (editingId) {
        res = await apiRequest(API_ADMISSION_DETAIL(editingId), "PUT", payload);
      } else {
        res = await apiRequest(API_ADMISSION_LIST, "POST", payload);
      }

      if (res.success) {
        toast.success(editingId ? "Admission updated!" : "Admission saved!");
        const savedAdm = res.data?.data || res.data?.admission || (res.data?.ipNumber ? res.data : {}) || res.admission || {};
        const ipNumber = savedAdm.ipNumber || savedAdm.ip_number || res.data?.ipNumber || res.ipNumber || form.ipNumber || editingId || "";
        const admDateTime = savedAdm.admissionDateTime || savedAdm.admission_date_time || form.admissionDateTime || new Date().toISOString();
        const admDoctor = form.admittingDoctor || savedAdm.admittingDoctor;

        const slipData = {
          ...form,
          ...savedAdm,
          ipNumber: ipNumber,
          uhid: savedAdm.uhid || form.uhid,
          salutation: savedAdm.salutation || form.salutation || "",
          firstName: savedAdm.firstName || form.firstName || "",
          middleName: savedAdm.middleName || form.middleName || "",
          lastName: savedAdm.lastName || form.lastName || "",
          dob: savedAdm.dob || form.dob || "",
          age: savedAdm.age !== undefined && savedAdm.age !== "" ? savedAdm.age : form.age,
          age_type: savedAdm.age_type || form.age_type || "Y",
          gender: savedAdm.gender || form.gender || "",
          mobilePhone: savedAdm.mobilePhone || form.mobilePhone || "",
          permanent_address: savedAdm.permanent_address || form.permanent_address || "",
          area: savedAdm.area || form.area || "",
          city: savedAdm.city || form.city || "",
          state: savedAdm.state || form.state || "",
          spouseName: savedAdm.spouseName || form.spouseName || "",
          fatherName: savedAdm.fatherName || form.fatherName || "",
          guardian_name: savedAdm.guardian_name || form.guardian_name || savedAdm.guardianName || form.guardianName || "",
          guardian_type: savedAdm.guardian_type || form.guardian_type || savedAdm.guardianType || form.guardianType || "",
          relationship: savedAdm.relationship || form.relationship || "",
          aadhaar: savedAdm.aadhaar || form.aadhaar || "",
          customerType: String(savedAdm.customerType || form.customerType || "GENERAL").trim().toUpperCase(),
          insuranceCompanyName: savedAdm.insuranceCompanyName || form.insuranceCompanyName || "",
          package_name: savedAdm.package_name || form.package_name || savedAdm.packageName || form.packageName || "",
          admissionDateTime: admDateTime,
          admittingDoctor: admDoctor,
          admittingDoctorName: getDoctorDisplayName(savedAdm.admittingDoctorName, admDoctor, doctors),
          is_day_care: savedAdm.is_day_care !== undefined ? savedAdm.is_day_care : isDaycare,
          ward_status: savedAdm.ward_status || (isDaycare ? "Sent for billing" : (form.ward_status || "")),
          roomNo: savedAdm.roomNo || form.roomNo,
          bedNo: savedAdm.bedNo || form.bedNo,
          room_category: form.room_category || form.roomCategory || savedAdm.room_category || "",
          room_details: safeParseList(savedAdm.room_details).length > 0
            ? safeParseList(savedAdm.room_details)
            : [{ roomNo: form.roomNo, bedNo: form.bedNo, room_category: form.room_category || form.roomCategory || "", is_roomActive: true }],
        };

        closeForm();
        fetchAdmissions();
        fetchTotalAdmittedCount();
        setPrintData(slipData);
        if (onSaved && typeof onSaved === "function") {
          onSaved(slipData);
        }
      } else if (res.already_admitted) {
        setAlreadyAdmInfo({ ipNumber: res.ipNumber, admissionDateTime: res.admissionDateTime, roomNo: res.roomNo, bedNo: res.bedNo });
      } else {
        showInfo({ type: "error", title: "Save Failed", message: res.error || "Failed to save admission. Please try again." });
      }
    } catch {
      showInfo({ type: "error", title: "Error", message: "An unexpected error occurred while saving. Please try again." });
    }
    finally { setSaving(false); }
  };

  // ── Cancel ────────────────────────────────────────────────────────────────
  // Opens ReasonModal first, then sends PUT action=cancel with reason
  const handleCancel = (adm) => {
    setOpenMenu(null);
    setReasonModal({ mode: "cancel", adm });
  };

  const handleCancelConfirmed = async (adm, reason) => {
    setReasonModal(null);
    try {
      const res = await apiRequest(API_ADMISSION_DETAIL(adm.ipNumber), "PUT", {
        action: "cancel",
        cancelled_Reason: reason,
      });
      if (res.success) { toast.success("Admission cancelled"); fetchAdmissions(); fetchTotalAdmittedCount(); }
      else showInfo({ type: "error", title: "Cancel Failed", message: res.error || "Failed to cancel admission." });
    } catch { showInfo({ type: "error", title: "Error", message: "Failed to cancel admission. Please try again." }); }
  };

  const handlePrint = adm => {
    setOpenMenu(null);
    const resolvedDoc = getDoctorDisplayName(adm.admittingDoctorName, adm.admittingDoctor, doctors);
    setPrintData({
      ...adm,
      admittingDoctorName: resolvedDoc,
      room_category: adm.room_category || (Array.isArray(adm.room_details) && adm.room_details[0]?.room_category) || "",
    });
  };

  useEffect(() => {
    if (openMenu === null) return;
    const timer = setTimeout(() => {
      const firstBtn = menuRef.current?.querySelector("button:not([disabled])");
      firstBtn?.focus();
    }, 50);

    const handleMenuKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenMenu(null);
        return;
      }
      if (menuRef.current) {
        const buttons = Array.from(menuRef.current.querySelectorAll("button:not([disabled])"));
        if (!buttons.length) return;
        const currentIdx = buttons.indexOf(document.activeElement);
        if (e.key === "ArrowDown") {
          e.preventDefault();
          const next = currentIdx === -1 ? 0 : (currentIdx + 1) % buttons.length;
          buttons[next]?.focus();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          const next = currentIdx === -1 ? buttons.length - 1 : (currentIdx - 1 + buttons.length) % buttons.length;
          buttons[next]?.focus();
        }
      }
    };
    window.addEventListener("keydown", handleMenuKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleMenuKey);
    };
  }, [openMenu]);

  const handleMenuToggle = (ipNumber, e) => {
    if (openMenu === ipNumber) { setOpenMenu(null); return; }
    const rect = e.currentTarget.getBoundingClientRect();
    const mw = 200;
    const windowHeight = window.innerHeight;
    const windowWidth = window.innerWidth;
    const menuEstimatedHeight = 250;

    let left = rect.right - mw;
    if (left < 8) left = 8;
    if (left + mw > windowWidth - 8) left = windowWidth - mw - 8;

    const spaceBelow = windowHeight - rect.bottom;
    const spaceAbove = rect.top;

    let placement = "bottom";
    let top = rect.bottom + 4;
    let bottom = 0;
    let maxHeight = Math.min(280, spaceBelow - 12);

    if (spaceBelow < menuEstimatedHeight && spaceAbove > spaceBelow) {
      placement = "top";
      bottom = windowHeight - rect.top + 4;
      maxHeight = Math.min(280, spaceAbove - 12);
    } else {
      maxHeight = Math.max(120, maxHeight);
    }

    setMenuPos({ top, bottom, left, placement, maxHeight });
    setOpenMenu(ipNumber);
  };

  const doPrint = () => {
    const pd = printData || {};
    const admTs = parseTimestamp(pd.admissionDateTime);
    const admDT = new Date(admTs || Date.now());
    const ipStr = String(pd.ipNumber || pd.ip_number || "").trim();
    const { roomNo, bedNo } = getActiveRoom(pd);

    // Generate razor-sharp Code128 Barcode SVG synchronously using JsBarcode
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    try {
      JsBarcode(svg, ipStr || "0000", {
        format: "CODE128",
        displayValue: false,
        height: 25,
        width: 1.5,
        margin: 0,
      });
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("shape-rendering", "crispEdges");
    } catch (bcErr) {
      console.error("Barcode generation error:", bcErr);
    }
    const barcodeSvgHtml = new XMLSerializer().serializeToString(svg);

    // Patient Name / Age / Gender line
    const patientLine = getSlipPatientLine(pd, pName);

    // Relationship line (W/o, S/o, D/o, H/o, or Attender)
    const guardianStr = getGuardianDisplay(pd);
    const relLine = guardianStr ? `<div class="sticker-line">${guardianStr}</div>` : "";

    // Address (one by one)
    const addrLinesHtml = getSlipAddressLines(pd)
      .map(line => `<div class="sticker-line">${line}</div>`)
      .join("");

    // Phone
    const rawMobile = String(pd.mobilePhone || "").trim();
    const cleanMobile = rawMobile.replace(/^(\+91|91)/, "").trim();
    const phoneLine = cleanMobile ? `Ph.+91${cleanMobile}` : (rawMobile ? `Ph.${rawMobile}` : "");

    // Company / Insurance / Customer Type
    const compName = getCustomerTypeDisplay(pd);

    // Doctor
    const docDisplay = getDoctorDisplayName(pd.admittingDoctorName, pd.admittingDoctor, doctors);

    // Aadhaar / Adhar
    const adharNo = pd.aadhaar || pd.aadhar || "";

    // Room: For Private Rooms (e.g. SR-405), display only the room number without bed number (/ 1)
    const isPrivate = isPrivateRoom(roomNo, pd?.room_category || pd?.roomCategory);
    const roomDisplay = roomNo !== "-"
      ? (isPrivate || !bedNo || bedNo === "-" ? roomNo : `${roomNo}${bedNo && bedNo !== "-" ? ` / ${bedNo}` : ""}`)
      : "-";

    const doaDate = admDT.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: IST_TZ });
    const doaTime = admDT.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: IST_TZ });

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "97.5mm";
    iframe.style.height = "51mm";
    iframe.style.opacity = "0";
    iframe.style.pointerEvents = "none";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const printDoc = iframe.contentWindow.document;
    printDoc.open();
    printDoc.write(`<!DOCTYPE html><html><head><title>IP Admission Slip - ${ipStr}</title><style>
      @page {
        size: 97.5mm 51mm;
        margin: 0 !important;
      }
      @media print {
        @page {
          size: 97.5mm 51mm;
          margin: 0 !important;
        }
        html, body {
          width: 97.5mm !important;
          height: 51mm !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
        }
      }
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      html, body {
        width: 97.5mm;
        height: 51mm;
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
        color: #000;
        background-color: #fff;
        overflow: hidden;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .sticker-content {
        width: 100%;
        height: 51mm;
        max-width: 97.5mm;
        box-sizing: border-box;
        padding: 2.5mm 9mm 2mm 3.5mm;
        overflow: hidden;
        background: #fff;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      }
      .top-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        margin-bottom: 3px;
        gap: 6px;
      }
      .barcode-svg-wrap {
        width: 112px;
        height: 25px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        overflow: hidden;
      }
      .barcode-svg-wrap svg {
        display: block;
        width: 100% !important;
        height: 100% !important;
        shape-rendering: crispEdges;
      }
      .ip-box {
        text-align: right;
        min-width: 0;
        flex-shrink: 0;
      }
      .ip-title {
        font-size: 16px;
        font-weight: 800;
        white-space: nowrap;
        line-height: 1.15;
      }
      .comp-title {
        font-size: 10.5px;
        font-weight: 700;
        margin-top: 1.5px;
        line-height: 1.2;
        max-width: 175px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .body-cols {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 6px;
        width: 100%;
      }
      .col-left {
        flex: 1;
        min-width: 0;
      }
      .col-right {
        flex: 0 0 auto;
        text-align: left;
        white-space: nowrap;
      }
      .sticker-line {
        font-size: 10.5px;
        line-height: 1.22;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        font-weight: 700;
        color: #000;
      }
      .patient-line {
        font-size: 11.5px;
        font-weight: 800;
        line-height: 1.22;
        white-space: normal;
        word-break: break-word;
        overflow: visible;
        margin-bottom: 1px;
      }
      .doc-line {
        font-size: 11px;
        font-weight: 800;
        margin-top: 1px;
      }
      .meta-line {
        font-size: 10.5px;
        line-height: 1.25;
        font-weight: 700;
        white-space: nowrap;
        color: #000;
      }
      .meta-uhid {
        font-size: 11px;
        font-weight: 800;
      }
    </style></head><body>
      <div class="sticker-content">
        <div class="top-row">
          <div class="barcode-svg-wrap">${barcodeSvgHtml}</div>
          <div class="ip-box">
            <div class="ip-title">IP NO : ${ipStr}</div>
            ${compName ? `<div class="comp-title">${compName}</div>` : ""}
          </div>
        </div>
        <div class="body-cols">
          <div class="col-left">
            <div class="sticker-line patient-line">${patientLine}</div>
            ${relLine}
            ${addrLinesHtml}
            ${phoneLine ? `<div class="sticker-line">${phoneLine}</div>` : ""}
            ${docDisplay ? `<div class="sticker-line doc-line">${docDisplay}</div>` : ""}
            ${adharNo ? `<div class="sticker-line">Adhar : ${adharNo}</div>` : ""}
          </div>
          <div class="col-right">
            <div class="meta-line meta-uhid">UHID : ${pd.uhid || ""}</div>
            <div class="meta-line">DOA  : ${doaDate}</div>
            <div class="meta-line">TIME : ${doaTime}</div>
            <div class="meta-line">Room : ${roomDisplay}</div>
          </div>
        </div>
      </div>
      <script>
        window.onload = function() {
          window.focus();
          window.print();
          setTimeout(function() {
            if (window.frameElement) window.frameElement.remove();
          }, 1200);
        };
      <\/script>
    </body></html>`);
    printDoc.close();
  };

  const openRoomModal = () => {
    setShowRoom(true);
    setRoomModalStatus("ALL");
    const freshFilter = { room_number: "", block: "", category: "", nursing_station: "" };
    setRFilter(freshFilter);
    fetchAllRooms(freshFilter);
  };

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

  useEffect(() => {
    setRoomPage(1);
  }, [rFilter, roomModalStatus]);

  const filteredRoomsList = useMemo(() => {
    const filtered = allRooms
      .filter(r => {
        if (rFilter.block && rFilter.block !== "ALL" && String(r.block || "").toLowerCase() !== rFilter.block.toLowerCase()) return false;
        if (rFilter.category && rFilter.category !== "ALL") {
          const cat = String(r.room_category || r.room_type || "");
          if (cat.toLowerCase() !== rFilter.category.toLowerCase()) return false;
        }
        if (rFilter.nursing_station && rFilter.nursing_station !== "ALL") {
          const st = String(r.nursing_station || "");
          if (st.toLowerCase() !== rFilter.nursing_station.toLowerCase()) return false;
        }
        if (rFilter.room_number && !String(r.room_number || "").toLowerCase().includes(rFilter.room_number.toLowerCase())) return false;
        return true;
      })
      .map(r => {
        const beds = (r.beds || []).filter(b => {
          if (roomModalStatus === "ALL") return true;
          const bs = (b.status || b.bed_status || "").toLowerCase();
          if (roomModalStatus === "Available") return bs === "available";
          if (roomModalStatus === "Occupied") return bs === "occupied";
          if (roomModalStatus === "Not Cleaned") return bs.includes("clean");
          if (roomModalStatus === "Reserved") return bs === "reserved" || bs === "booked";
          if (roomModalStatus === "Maintenance") return bs === "maintenance" || bs === "blocked";
          return true;
        });
        return { ...r, filteredBeds: beds };
      })
      .filter(r => roomModalStatus === "ALL" || r.filteredBeds.length > 0);
    return sortRoomsByFloorOrder(filtered);
  }, [allRooms, rFilter, roomModalStatus]);

  const totalRoomPages = Math.max(1, Math.ceil(filteredRoomsList.length / roomPageSize));
  const safeRoomPage = Math.min(roomPage, totalRoomPages);

  const grouped = useMemo(() => {
    const start = (safeRoomPage - 1) * roomPageSize;
    return groupRoomsList(filteredRoomsList.slice(start, start + roomPageSize));
  }, [filteredRoomsList, safeRoomPage, roomPageSize]);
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
      setForm(p => ({
        ...p,
        roomNo: room.room_number,
        bedNo: String(bedNo),
        roomCategory: room.room_category || room.room_type || "PRIVATE ROOM",
        room_category: room.room_category || room.room_type || "PRIVATE ROOM",
      }));
      setErrors(p => {
        const next = { ...p };
        delete next.roomNo;
        delete next.bedNo;
        return next;
      });
      setShowBed(false);
      setShowRoom(false);
      toast.success(`Room ${room.room_number} selected`);
      return;
    }

    const hasAvail = (room.beds || []).some(b => (b.status || b.bed_status || "").toLowerCase() === "available");
    if (!hasAvail) {
      toast.warning(`Room ${room.room_number} has no available beds`);
      return;
    }
    setSelRoom(room);
    setShowRoom(false);
    setShowBed(true);
  };
  const handleBedSelect = (bedNumber, room) => {
    const r = room || selRoom;
    if (!r) return;
    const cat = String(r.room_category || r.room_type || "").trim().toUpperCase();
    const isPrivate = isPrivateRoom(r.room_number, cat, (r.beds || []).length);
    setForm(p => ({
      ...p,
      roomNo: r.room_number,
      bedNo: bedNumber,
      roomCategory: r.room_category || r.room_type || "",
      room_category: r.room_category || r.room_type || "",
    }));
    setErrors(p => {
      const next = { ...p };
      delete next.roomNo;
      delete next.bedNo;
      return next;
    });
    setShowBed(false); setShowRoom(false);
    if (isPrivate) {
      toast.success(`Room ${r.room_number} selected`);
    } else {
      toast.success(`Room ${r.room_number} / Bed ${bedNumber} selected`);
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <PageWrapper>
      <Container style={{ padding: 0 }}>

        <PageHeader>
          <PageTitle>🏥 Admission</PageTitle>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <div style={{ display: "flex", background: "rgba(255,255,255,0.2)", borderRadius: "5px", padding: "2px", gap: "2px" }}>
              <button
                onClick={() => { setViewMode("table"); if (formOpen) closeForm(); }}
                style={{ padding: "4px 10px", fontSize: ".75rem", fontWeight: 600, border: "none", borderRadius: "4px", cursor: "pointer", background: viewMode === "table" ? "#fff" : "transparent", color: viewMode === "table" ? "#0d9488" : "#fff", transition: "all 0.2s" }}>📋 Admissions</button>
              <button
                onClick={() => { setViewMode("grid"); if (formOpen) closeForm(); }}
                style={{ padding: "4px 10px", fontSize: ".75rem", fontWeight: 600, border: "none", borderRadius: "4px", cursor: "pointer", background: viewMode === "grid" ? "#fff" : "transparent", color: viewMode === "grid" ? "#0d9488" : "#fff", transition: "all 0.2s" }}>🔲 Bed Grid</button>
              <button
                onClick={() => { setViewMode("registered"); if (formOpen) closeForm(); }}
                style={{ padding: "4px 11px", fontSize: ".75rem", fontWeight: 600, border: "none", borderRadius: "4px", cursor: "pointer", background: viewMode === "registered" ? "#fff" : "transparent", color: viewMode === "registered" ? "#0d9488" : "#fff", transition: "all 0.2s", display: "flex", alignItems: "center", gap: "6px" }}>
                📥 Registered Patients / Requests
                {todayRegCount > 0 && (
                  <span style={{ background: viewMode === "registered" ? "#0d9488" : "#f97316", color: "#fff", padding: "1px 6px", borderRadius: "10px", fontSize: ".62rem", fontWeight: 700 }}>
                    {todayRegCount}
                  </span>
                )}
              </button>
            </div>
            <NewAdmBtn onClick={() => { formOpen ? closeForm() : openNewForm(); }}>
              {formOpen ? "− Close Form" : "+ New Admission"}
            </NewAdmBtn>
          </div>
        </PageHeader>

        <StatStrip>
          {[
            {
              id: "today_admissions",
              label: "Today Admissions",
              value: stats.todayAdmitted,
              icon: "🛏️",
              bg: "#f0fdf4",
              activeBg: "#dcfce7",
              activeBorder: "#16a34a",
              activeColor: "#15803d"
            },
            {
              id: "today_discharges",
              label: "Today Discharges",
              value: stats.todayDischarged,
              icon: "📤",
              bg: "#eff6ff",
              activeBg: "#dbeafe",
              activeBorder: "#2563eb",
              activeColor: "#1d4ed8"
            },
            {
              id: "today_registered",
              label: "Today Registered Patients",
              value: todayRegCount,
              icon: "📥",
              bg: "#f0fdfa",
              activeBg: "#ccfbf1",
              activeBorder: "#0d9488",
              activeColor: "#0f766e"
            },
            {
              id: "total_admissions",
              label: "Total Admitted",
              value: totalAdmittedCount,
              icon: "🏥",
              bg: "#faf5ff",
              activeBg: "#f3e8ff",
              activeBorder: "#9333ea",
              activeColor: "#7e22ce"
            },
          ].map((s, i) => {
            const isActive = s.id === "today_registered" ? viewMode === "registered" : activeStatFilter === s.id;
            return (
              <StatCard
                key={s.id}
                i={i}
                active={isActive}
                activeBg={s.activeBg}
                activeBorder={s.activeBorder}
                onClick={() => {
                  if (s.id === "today_registered") {
                    setViewMode(prev => prev === "registered" ? "table" : "registered");
                    if (formOpen) closeForm();
                  } else if (s.id === "total_admissions") {
                    if (viewMode === "registered") setViewMode("table");
                    if (activeStatFilter === "total_admissions") {
                      setActiveStatFilter(null);
                      setPage(1);
                      fetchAdmissions({ from_date: fFrom, to_date: fTo, doctor: fDoctor, customer_type: fCustomerType, status: fStatus });
                    } else {
                      setActiveStatFilter("total_admissions");
                      setPage(1);
                      fetchAdmissions({ from_date: "", to_date: "", doctor: "ALL", customer_type: "ALL", status: "Admitted" });
                    }
                  } else {
                    if (viewMode === "registered") setViewMode("table");
                    if (activeStatFilter === s.id) {
                      setActiveStatFilter(null);
                      setPage(1);
                      fetchAdmissions({ from_date: fFrom, to_date: fTo, doctor: fDoctor, customer_type: fCustomerType, status: fStatus });
                    } else {
                      setActiveStatFilter(s.id);
                      setPage(1);
                    }
                  }
                }}
                title={s.id === "today_registered" ? "Click to view today's registered patients & convert to admission" : s.id === "total_admissions" ? "Click to list all currently admitted patients till now" : `Click to filter table by ${s.label}`}
              >
                <SIcon bg={s.bg}>{s.icon}</SIcon>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
                    <SLabel style={{ color: isActive ? s.activeColor : undefined }}>{s.label}</SLabel>
                    {isActive && (
                      <span style={{ fontSize: ".62rem", fontWeight: 700, background: s.activeBorder, color: "#fff", padding: "1px 6px", borderRadius: 10, whiteSpace: "nowrap" }}>
                        {s.id === "today_registered" ? "Active View" : "Filtered"}
                      </span>
                    )}
                  </div>
                  <SValue style={{ color: isActive ? s.activeColor : undefined }}>{s.value}</SValue>
                </div>
              </StatCard>
            );
          })}
        </StatStrip>

        {viewMode === "table" && (
          <FilterBar>
            <FF flex="0 0 145px">
              <FL>From Date</FL>
              <FInp type="date" value={fFrom} onChange={e => setFFrom(e.target.value)} />
            </FF>
            <FF flex="0 0 145px">
              <FL>To Date</FL>
              <FInp type="date" value={fTo} onChange={e => setFTo(e.target.value)} />
            </FF>
            <FF flex="1 1 200px">
              <FL>Doctor</FL>
              <SearchSelect
                options={[{ value: "ALL", label: "ALL" }, ...doctors.map(d => ({ value: String(d.employeeId), label: d.employeeName }))]}
                value={fDoctor}
                onChange={e => setFDoctor(e.target.value)}
                placeholder="Search Doctor..."
                height="36px"
              />
            </FF>
            <FF flex="0 0 160px">
              <FL>Customer Type</FL>
              <SearchSelect
                options={[
                  { value: "ALL", label: "ALL" },
                  { value: "GENERAL", label: "GENERAL" },
                  { value: "INSURANCE", label: "INSURANCE" },
                  ...customerTypes
                    .filter(ct => {
                      const u = (ct.type_name || "").trim().toUpperCase();
                      return u !== "GENERAL" && u !== "INSURANCE";
                    })
                    .map(ct => {
                      const u = (ct.type_name || "").trim().toUpperCase();
                      return { value: u, label: u };
                    })
                ]}
                value={fCustomerType}
                onChange={e => setFCustomerType(e.target.value)}
                placeholder="Search Type..."
                height="36px"
              />
            </FF>
            <FF flex="0 0 140px">
              <FL>Status</FL>
              <SearchSelect
                options={[
                  { value: "All", label: "All" },
                  { value: "Admitted", label: "Admitted" },
                  { value: "Discharged", label: "Discharged" },
                  { value: "Cancelled", label: "Cancelled" }
                ]}
                value={fStatus}
                onChange={e => setFStatus(e.target.value)}
                placeholder="Search Status..."
                height="36px"
              />
            </FF>
            <SearchBtn type="button" onClick={handleSearchClick}>🔍 Search</SearchBtn>
            <ResetBtn type="button" onClick={handleResetFilters} title="Reset all filters">🔄 Reset</ResetBtn>
          </FilterBar>
        )}

        {/* ══ FORM PANEL ══ */}
        {formOpen && (
          <FormPanel>
            <FPHead>
              <FPTitle>
                {editingId ? "✏️ Edit Admission" : "🏥 New Admission"}
                {editingId && <span style={{ fontWeight: 400, color: "#6b7280", fontSize: ".72rem" }}>&nbsp; IP: {editingId}</span>}
                {editingId && form.is_cancelled && <span style={{ background: "#fee2e2", color: "#991b1b", fontSize: ".68rem", padding: "1px 8px", borderRadius: 10, marginLeft: 4 }}>Cancelled</span>}
              </FPTitle>
              <CloseFP onClick={closeForm}>×</CloseFP>
            </FPHead>

            <div style={{ background: "linear-gradient(180deg,#f0fdf4 0%,#fff 80px)" }}>
              <FGrid>

                {/* ── Active admission error banner when trying to admit already-admitted patient ── */}
                {alreadyAdmInfo && !editingId && (
                  <div style={{
                    gridColumn: "1 / -1",
                    background: "#fef2f2",
                    border: "2px solid #ef4444",
                    borderRadius: 8,
                    padding: "14px 18px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16,
                    boxShadow: "0 4px 12px rgba(239, 68, 68, 0.12)"
                  }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                      <span style={{ fontSize: "1.6rem", lineHeight: 1 }}>🚫</span>
                      <div>
                        <div style={{ color: "#b91c1c", fontWeight: 800, fontSize: "0.95rem" }}>
                          Patient is Currently Admitted — IP No: {alreadyAdmInfo.ipNumber}
                        </div>
                        <div style={{ color: "#7f1d1d", fontSize: "0.82rem", marginTop: 3 }}>
                          This patient already has an active admission{alreadyAdmInfo.roomNo ? ` in Room ${alreadyAdmInfo.roomNo}${alreadyAdmInfo.bedNo ? ` / Bed ${alreadyAdmInfo.bedNo}` : ""}` : ""}{alreadyAdmInfo.admissionDateTime ? ` since ${fmtDateTime(alreadyAdmInfo.admissionDateTime)}` : ""}.
                          <br />
                          <strong style={{ color: "#991b1b" }}>Patient cannot be admitted again until discharged.</strong>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEditForm({ ipNumber: alreadyAdmInfo.ipNumber, uhid: form.uhid || alreadyAdmInfo.uhid })}
                      style={{
                        background: "#dc2626", color: "#fff", border: "none", borderRadius: 6,
                        padding: "8px 16px", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer",
                        whiteSpace: "nowrap", boxShadow: "0 2px 6px rgba(220, 38, 38, 0.3)"
                      }}
                    >
                      ✏️ View / Edit Active Admission
                    </button>
                  </div>
                )}

                {alreadyAdmInfo && editingId && (
                  <ActiveBanner style={{ gridColumn: "1 / -1" }}>
                    ℹ️ <strong>Editing Active Admission</strong> — IP: {alreadyAdmInfo.ipNumber}
                    {alreadyAdmInfo.roomNo ? ` (Room: ${alreadyAdmInfo.roomNo} / Bed: ${alreadyAdmInfo.bedNo || "-"})` : ""}
                    {alreadyAdmInfo.admissionDateTime ? ` Admitted: ${fmtDateTime(alreadyAdmInfo.admissionDateTime)}` : ""}.
                  </ActiveBanner>
                )}

                <Field span={2}>
                  <Lbl req>UHID</Lbl>
                  <IRow>
                    <Inp
                      name="uhid"
                      value={form.uhid}
                      onChange={handleFormChange}
                      onBlur={() => {
                        if (!editingId && form.uhid?.trim()) {
                          fetchPatientByUHID(form.uhid.trim(), true);
                        }
                      }}
                      placeholder="Enter UHID"
                      readOnly={!!editingId}
                      style={errors.uhid ? { borderColor: "#ef4444" } : {}}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !editingId) {
                          e.preventDefault();
                          if (form.uhid?.trim()) {
                            fetchPatientByUHID(form.uhid.trim(), false);
                          } else {
                            openUhidSearch();
                          }
                        }
                      }}
                    />
                    <IconBtn type="button" onClick={openUhidSearch} disabled={!!editingId} title="Search Patient">🔍</IconBtn>
                  </IRow>
                  {errors.uhid && <FieldError>{errors.uhid}</FieldError>}
                </Field>


                <Field span={2}>
                  <Lbl>
                    IP Number{" "}
                    {!editingId && nextIpPreview && (
                      <span style={{ fontSize: "0.72rem", color: "#0d9488", fontWeight: 600 }}>
                        (Auto: {nextIpPreview})
                      </span>
                    )}
                  </Lbl>
                  <IRow>
                    <Inp
                      name="ipNumber"
                      value={form.ipNumber}
                      onChange={handleFormChange}
                      placeholder={editingId ? "" : (nextIpPreview ? `Auto: ${nextIpPreview}` : "Enter IP to load admission")}
                      readOnly={!!editingId}
                      style={{ ...(editingId ? { background: "#f3f4f6" } : {}), ...(errors.ipNumber ? { borderColor: "#ef4444" } : {}) }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !editingId) {
                          e.preventDefault();
                          openIpSearch();
                        }
                      }}
                    />
                    {!editingId && <IconBtn type="button" onClick={openIpSearch} title="Search by IP">🔍</IconBtn>}
                  </IRow>
                  {errors.ipNumber && <FieldError>{errors.ipNumber}</FieldError>}
                </Field>

                <Field span={2}>
                  <Lbl>Date &amp; Time{editingId && form.is_discharged ? " (Locked)" : ""}</Lbl>
                  {editingId ? (
                    <Inp
                      type="datetime-local"
                      name="admissionDateTime"
                      value={form.admissionDateTime || ""}
                      onChange={handleFormChange}
                      readOnly={Boolean(form.is_discharged)}
                      disabled={Boolean(form.is_discharged)}
                      style={{
                        fontFamily: "monospace",
                        ...(form.is_discharged ? { background: "#f3f4f6", cursor: "not-allowed" } : {}),
                      }}
                      title={form.is_discharged ? "Admission date cannot be changed for discharged patient" : ""}
                    />
                  ) : (
                    <Inp value={`${fmtDate(new Date())}  ${fmtTime(new Date())}`} readOnly style={{ fontFamily: "monospace", background: "#f3f4f6" }} />
                  )}
                </Field>

                <SecDiv>Patient Details (auto-filled from UHID)</SecDiv>
                <Field span={3}><Lbl>Patient Name</Lbl><Inp value={pName(form)} readOnly /></Field>
                <Field><Lbl>DOB</Lbl><Inp value={form.dob || ""} readOnly style={{ background: "#f3f4f6" }} /></Field>
                <Field>
                  <Lbl>Age (calculated)</Lbl>
                  <Inp
                    value={(() => {
                      if (editingId && form.age !== undefined && form.age !== null && String(form.age).trim() !== "") {
                        return `${form.age} ${form.age_type || "Y"}`;
                      }
                      if (form.dob) {
                        const c = calculateAgeFromDob(form.dob);
                        if (c && c.age !== "") return `${c.age} ${c.age_type || "Y"}`;
                      }
                      return form.age ? `${form.age} ${form.age_type || "Y"}` : "";
                    })()}
                    readOnly
                    style={{ background: "#f0fdf4", fontWeight: 700, color: "#0d9488" }}
                    title="Automatically calculated from Date of Birth"
                  />
                </Field>
                <Field><Lbl>Gender</Lbl><Inp value={form.gender} readOnly /></Field>
                <Field span={2}>
                  <Lbl req>Customer Type</Lbl>
                  <SearchSelect
                    name="customerType"
                    value={String(form.customerType || "GENERAL").toUpperCase()}
                    onChange={(e) => {
                      const val = (e.target.value || "").toUpperCase();
                      if (errors.insurance) {
                        setErrors(p => { const next = { ...p }; delete next.insurance; return next; });
                      }
                      setForm(p => ({
                        ...p,
                        customerType: val,
                        ...(val !== "INSURANCE" ? { insuranceCompanyName: "", company_code: "", insurance_company: "" } : {})
                      }));
                    }}
                    options={[
                      { value: "GENERAL", label: "GENERAL" },
                      { value: "INSURANCE", label: "INSURANCE" },
                      ...customerTypes
                        .filter(ct => {
                          const u = (ct.type_name || "").trim().toUpperCase();
                          return u !== "GENERAL" && u !== "INSURANCE";
                        })
                        .map(ct => {
                          const u = (ct.type_name || "").trim().toUpperCase();
                          return { value: u, label: u };
                        })
                    ]}
                    placeholder="Search Customer Type..."
                    height="34px"
                  />
                </Field>
                <Field span={4}>
                  <Lbl req={String(form.customerType || form.customer_type || "").trim().toUpperCase() === "INSURANCE"}>Insurance Company</Lbl>
                  {(String(form.customerType || form.customer_type || "").trim().toUpperCase() === "INSURANCE") ? (
                    <>
                      <Inp
                        name="insuranceProviderSearch"
                        list="admission-ins-list"
                        value={form.insuranceCompanyName || form.company_code || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (errors.insurance) {
                            setErrors(p => { const next = { ...p }; delete next.insurance; return next; });
                          }
                          const matched = insuranceProviders.find(p => p.company_name === val || p.company_code === val);
                          if (matched) {
                            setForm(p => ({ ...p, company_code: matched.company_code, insuranceCompanyName: matched.company_name }));
                          } else {
                            setForm(p => ({ ...p, insuranceCompanyName: val, company_code: val }));
                          }
                        }}
                        placeholder="Search & select insurance company..."
                        autoComplete="off"
                        style={errors.insurance ? { borderColor: "#ef4444" } : {}}
                      />
                      <datalist id="admission-ins-list">
                        {insuranceProviders.map(p => (
                          <option key={p.company_code} value={p.company_name}>{p.company_code} - {p.company_name}</option>
                        ))}
                      </datalist>
                      {errors.insurance && <FieldError>{errors.insurance}</FieldError>}
                    </>
                  ) : (
                    <Inp value="Not Applicable" readOnly style={{ background: "#f3f4f6", color: "#9ca3af" }} />
                  )}
                </Field>
                <Field span={2}><Lbl>Phone</Lbl><Inp value={form.mobilePhone} readOnly /></Field>
                <Field span={4}><Lbl>Address</Lbl><Inp value={form.permanent_address} readOnly /></Field>
                <Field span={2}><Lbl>Area</Lbl><Inp value={form.area} readOnly /></Field>
                <Field><Lbl>City</Lbl><Inp value={form.city} readOnly /></Field>
                <Field><Lbl>State</Lbl><Inp value={form.state} readOnly /></Field>
                <Field><Lbl>Zip</Lbl><Inp value={form.zipcode} readOnly /></Field>

                {/* ── Patient High Risk Alert ── */}
                <SecDiv style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 6, color: form.is_high_risk ? "#dc2626" : "#0d9488" }}>
                    ⚠️ Patient High Risk Alert
                  </span>
                  <ToggleSwitchWrapper onClick={() => {
                    setForm(p => {
                      const nextActive = !p.is_high_risk;
                      return {
                        ...p,
                        is_high_risk: nextActive,
                        high_risk_date: nextActive ? (p.high_risk_date || new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })) : "",
                        high_risk_reason: nextActive ? p.high_risk_reason : ""
                      };
                    });
                    setErrors(p => {
                      const next = { ...p };
                      delete next.high_risk_reason;
                      delete next.high_risk_date;
                      return next;
                    });
                  }}>
                    <span style={{ fontSize: ".72rem", fontWeight: 700, color: form.is_high_risk ? "#dc2626" : "#64748b" }}>
                      {form.is_high_risk ? "🚨 High Risk Active" : "No (Normal)"}
                    </span>
                    <ToggleTrack active={form.is_high_risk} color="#dc2626">
                      <ToggleThumb active={form.is_high_risk} />
                    </ToggleTrack>
                  </ToggleSwitchWrapper>
                </SecDiv>

                {form.is_high_risk && (
                  <HighRiskBox>
                    <Field span={2}>
                      <Lbl req>Risk Identified Date</Lbl>
                      <Inp
                        type="date"
                        name="high_risk_date"
                        value={form.high_risk_date || ""}
                        onChange={handleFormChange}
                        style={errors.high_risk_date ? { borderColor: "#ef4444" } : {}}
                      />
                      {errors.high_risk_date && <FieldError>{errors.high_risk_date}</FieldError>}
                    </Field>
                    <Field span={4}>
                      <Lbl req>Reason / Clinical Alert</Lbl>
                      <Inp
                        name="high_risk_reason"
                        value={form.high_risk_reason || ""}
                        onChange={handleFormChange}
                        placeholder="Enter reason for high risk (e.g. Fall Risk, Cardiac Critical, Severe Drug Allergy, Post-Op Complications)"
                        style={errors.high_risk_reason ? { borderColor: "#ef4444" } : {}}
                      />
                      {errors.high_risk_reason && <FieldError>{errors.high_risk_reason}</FieldError>}
                    </Field>
                  </HighRiskBox>
                )}

                <SecDiv>Attender Details</SecDiv>
                <Field span={2}>
                  <Lbl>Attender’s Name</Lbl>
                  <Inp
                    name="attender_name"
                    value={form.attender_name || ""}
                    onChange={handleFormChange}
                    placeholder="Enter attender's full name"
                  />
                </Field>
                <Field span={2}>
                  <Lbl>Relationship with Patient</Lbl>
                  <SearchSelect
                    options={RELATIONSHIP_OPTIONS}
                    value={form.attender_relationship}
                    onChange={handleFormChange}
                    placeholder="Search relationship..."
                    name="attender_relationship"
                    height="34px"
                  />
                </Field>
                <Field span={2}>
                  <Lbl>Attender’s Phone Number</Lbl>
                  <Inp
                    name="attender_phone"
                    value={form.attender_phone || ""}
                    onChange={handleFormChange}
                    placeholder="Enter phone number"
                    maxLength={15}
                  />
                </Field>

                <SecDiv>Clinical</SecDiv>
                <Field span={3}>
                  <Lbl req>Admitting Doctor</Lbl>
                  <SearchSelect
                    options={doctors.map(d => ({ value: d.employeeId, label: d.employeeName }))}
                    value={form.admittingDoctor}
                    onChange={handleFormChange}
                    placeholder="Type to search doctor..."
                    name="admittingDoctor"
                    error={!!errors.admittingDoctor}
                  />
                  {errors.admittingDoctor && <FieldError>{errors.admittingDoctor}</FieldError>}
                </Field>
                <Field span={3}>
                  <Lbl>Consulting Doctor</Lbl>
                  <SearchSelect
                    options={doctors.map(d => ({ value: d.employeeId, label: d.employeeName }))}
                    value={form.consultingDoctor}
                    onChange={handleFormChange}
                    placeholder="Type to search doctor..."
                    name="consultingDoctor"
                  />
                </Field>

                <SecDiv style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span>Room &amp; Bed</span>
                  {form.is_discharged && (
                    <span style={{ fontSize: ".72rem", color: "#b91c1c", fontWeight: 700, background: "#fee2e2", padding: "2px 8px", borderRadius: 4 }}>
                      🔒 Room Locked (Patient Discharged)
                    </span>
                  )}
                </SecDiv>
                <Field span={3}>
                  <Lbl req={!form.is_discharged}>Room No.{form.is_discharged && " (Locked)"}</Lbl>
                  <IRow>
                    <Inp
                      name="roomNo"
                      value={form.roomNo}
                      onChange={handleFormChange}
                      placeholder={form.is_discharged ? "Room locked" : "Click 🔍 to pick"}
                      readOnly={Boolean(form.is_discharged)}
                      style={{
                        background: form.is_discharged ? "#f3f4f6" : "#fff",
                        cursor: form.is_discharged ? "not-allowed" : "text",
                        ...(errors.roomNo ? { borderColor: "#ef4444" } : {})
                      }}
                      title={form.is_discharged ? "Room cannot be changed for discharged patient" : ""}
                    />
                    {!form.is_discharged && (
                      <IconBtn type="button" onClick={openRoomModal} title="Pick Room">🔍</IconBtn>
                    )}
                  </IRow>
                  {errors.roomNo && <FieldError>{errors.roomNo}</FieldError>}
                </Field>
                <Field span={3}>
                  <Lbl req={!form.is_discharged}>Bed No.{form.is_discharged && " (Locked)"}</Lbl>
                  <Inp
                    name="bedNo"
                    value={form.bedNo}
                    readOnly
                    style={{ background: "#f3f4f6", cursor: form.is_discharged ? "not-allowed" : "default", ...(errors.bedNo ? { borderColor: "#ef4444" } : {}) }}
                    placeholder="Auto-filled"
                    title={form.is_discharged ? "Bed cannot be changed for discharged patient" : ""}
                  />
                  {errors.bedNo && <FieldError>{errors.bedNo}</FieldError>}
                </Field>
                {editingId && (
                  <RoomTimeline roomDetails={form.room_details} shiftingDetails={form.roomShitingDetails} isDischarged={Boolean(form.is_discharged)} />
                )}

                <SecDiv>Admission Details</SecDiv>
                <Field span={6}>
                  <Lbl>Reason for Admission</Lbl>
                  <Txta name="reasonForAdmission" value={form.reasonForAdmission} onChange={handleFormChange} rows={2} />
                </Field>

                <SecDiv>MLC (if applicable)</SecDiv>
                <Field span={2}>
                  <Lbl>MLC Type</Lbl>
                  <SearchSelect
                    name="mlc_type"
                    value={form.mlc_type || ""}
                    onChange={handleFormChange}
                    options={[
                      { value: "", label: "-- Non MLC --" },
                      { value: "Accident", label: "Accident" },
                      { value: "Assault", label: "Assault" },
                      { value: "Poisoning", label: "Poisoning" },
                      { value: "Burns", label: "Burns" },
                      { value: "Self-Harm", label: "Self-Harm" },
                      { value: "Industrial Accident", label: "Industrial Accident" },
                      { value: "Other", label: "Other" }
                    ]}
                    placeholder="Select MLC Type..."
                    height="34px"
                  />
                </Field>
                <Field span={2}>
                  <Lbl>MLC Document</Lbl>
                  <Inp type="file" name="mlc_doc" onChange={handleFormChange} style={{ paddingTop: 3, height: "auto" }} />
                  {typeof form.mlc_doc === "string" && form.mlc_doc && (
                    <span style={{ fontSize: ".65rem", color: "#0d9488", marginTop: 2, display: "block" }}>
                      📄 Attached: {form.mlc_doc.split("/").pop()}
                    </span>
                  )}
                </Field>
                <Field span={2}>
                  <Lbl>MLC Remarks</Lbl>
                  <Txta name="mlc_remarks" value={form.mlc_remarks} onChange={handleFormChange} rows={2} placeholder="Enter MLC observations / police notes…" />
                </Field>

              </FGrid>

              <FActions>
                <SmBtn secondary onClick={closeForm}>Discard</SmBtn>
                <SmBtn
                  onClick={handleSubmit}
                  disabled={saving || (!editingId && Boolean(alreadyAdmInfo))}
                  style={!editingId && alreadyAdmInfo ? { background: "#9ca3af", cursor: "not-allowed" } : {}}
                  title={!editingId && alreadyAdmInfo ? "Patient is currently admitted. Cannot admit again until discharged." : ""}
                >
                  {saving ? "Saving…" : editingId ? "Update Admission" : "Save Admission"}
                </SmBtn>
              </FActions>
            </div>
          </FormPanel>
        )}

        {viewMode === "grid" ? (
          <AdmissionGrid data={gridData} loading={gridLoading} onBedClick={handleGridBedClick} doctors={doctors} />
        ) : viewMode === "registered" ? (
          <>
            {/* ── Registered Patients / Admission Requests Controls ── */}
            <TTBar>
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".75rem", color: "#6b7280" }}>
                  Show up to&nbsp;
                  <TableSelect value={regPerPage} onChange={e => { setRegPerPage(Number(e.target.value)); setRegPage(1); }}>
                    {[10, 15, 20, 25, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
                  </TableSelect>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".75rem", color: "#374151" }}>
                  <span style={{ fontWeight: 600, color: "#6b7280" }}>Date:</span>
                  <input
                    type="date"
                    value={regDate === "all" ? "" : regDate}
                    onChange={e => { setRegDate(e.target.value); setRegPage(1); }}
                    style={{ height: 28, padding: "0 8px", fontSize: ".75rem", border: "1px solid #d1d5db", borderRadius: 4, outline: "none", background: "#fff" }}
                  />
                  {regDate !== today && (
                    <button
                      type="button"
                      onClick={() => { setRegDate(today); setRegPage(1); }}
                      style={{ height: 26, padding: "0 8px", fontSize: ".7rem", fontWeight: 700, background: "#0d9488", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}
                    >
                      Today
                    </button>
                  )}
                  {regDate !== "all" && (
                    <button
                      type="button"
                      onClick={() => { setRegDate("all"); setRegPage(1); }}
                      style={{ height: 26, padding: "0 8px", fontSize: ".7rem", fontWeight: 600, background: "#f3f4f6", color: "#374151", border: "1px solid #d1d5db", borderRadius: 4, cursor: "pointer" }}
                      title="Show all registered patients"
                    >
                      All Dates
                    </button>
                  )}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".75rem", color: "#6b7280" }}>
                  Search:&nbsp;
                  <input
                    value={regSearch}
                    onChange={e => { setRegSearch(e.target.value); setRegPage(1); }}
                    placeholder="Search UHID / Patient Name / Doctor…"
                    style={{ width: "320px", height: 28, padding: "0 10px", fontSize: ".75rem", border: "1px solid #d1d5db", borderRadius: 4, outline: "none", background: "#fff" }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => fetchRegisteredPatients(regDate, regSearch)}
                  style={{ height: 28, padding: "0 10px", fontSize: ".75rem", fontWeight: 600, background: "#f3f4f6", color: "#374151", border: "1px solid #d1d5db", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
                  title="Refresh list"
                >
                  🔄
                </button>
              </div>
            </TTBar>

            {/* ── Table Matching User's Screenshot ── */}
            <TWrap>
              <Tbl>
                <Thead>
                  <tr>
                    <SortTh onClick={() => handleRegSort("uhid")}>
                      UHID {renderRegSortIcon("uhid")}
                    </SortTh>
                    <SortTh onClick={() => handleRegSort("patientName")}>
                      Patient Name {renderRegSortIcon("patientName")}
                    </SortTh>
                    <SortTh onClick={() => handleRegSort("doctor")}>
                      Doctor {renderRegSortIcon("doctor")}
                    </SortTh>
                    <Th style={{ textAlign: "center", width: "90px" }}>Actions</Th>
                  </tr>
                </Thead>
                <tbody>
                  {loadingRegistered ? (
                    <tr><Td colSpan={4} style={{ textAlign: "center", padding: 28 }}>Loading registered patients…</Td></tr>
                  ) : paginatedRegistered.length === 0 ? (
                    <tr>
                      <Td colSpan={4} style={{ textAlign: "center", padding: 36, color: "#6b7280" }}>
                        <div>No registered patients found for {regDate === "all" ? "the current search" : regDate}.</div>
                        <div style={{ marginTop: 8, fontSize: ".76rem", color: "#9ca3af" }}>
                          Try selecting another date, clicking "All Dates", or entering a patient name/UHID in the search box.
                        </div>
                      </Td>
                    </tr>
                  ) : paginatedRegistered.map((pat, idx) => (
                    <Tr key={pat.uhid || idx} i={idx}>
                      <Td style={{ fontWeight: 600, color: "#0d9488" }}>
                        {pat.uhid || "-"}
                        {pat.is_admitted && (
                          <span style={{ marginLeft: 6, fontSize: ".62rem", fontWeight: 700, background: "#dcfce7", color: "#166534", padding: "1px 6px", borderRadius: 10, display: "inline-block" }}>
                            Admitted {pat.ipNumber ? `(IP: ${pat.ipNumber})` : ""}
                          </span>
                        )}
                      </Td>
                      <Td style={{ fontWeight: 600, color: "#111827" }}>
                        {pat.patientName || "-"}
                        {(pat.age || pat.gender) && (
                          <span style={{ fontSize: ".72rem", color: "#6b7280", marginLeft: 6, fontWeight: 400 }}>
                            ({[pat.age ? `${pat.age} ${pat.age_type || "Y"}` : "", pat.gender].filter(Boolean).join(", ")})
                          </span>
                        )}
                        {pat.registrationTime && (
                          <span style={{ fontSize: ".68rem", color: "#9ca3af", marginLeft: 8 }}>
                            🕒 {pat.registrationTime}
                          </span>
                        )}
                      </Td>
                      <Td style={{ color: "#374151", fontWeight: 500 }}>
                        {pat.doctor || "—"}
                      </Td>
                      <Td style={{ textAlign: "center" }}>
                        <ConvertActionBtn
                          type="button"
                          onClick={() => handleConvertAdmission(pat)}
                          title="Convert to Admission — Loads patient details into admission form"
                        >
                          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                            <polyline points="15 3 21 3 21 9" />
                            <line x1="10" y1="14" x2="21" y2="3" />
                          </svg>
                        </ConvertActionBtn>
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Tbl>
            </TWrap>

            <Pager>
              <span>Showing {sortedRegistered.length === 0 ? 0 : (regPage - 1) * regPerPage + 1} to {Math.min(regPage * regPerPage, sortedRegistered.length)} of {sortedRegistered.length} entries</span>
              <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                <PB onClick={() => setRegPage(p => Math.max(1, p - 1))} disabled={regPage === 1}>Previous</PB>
                {getPaginationItems(regPage, totalRegPages).map((item, idx) => {
                  if (item === "...") {
                    return (
                      <PB key={`ellipsis-${idx}`} disabled style={{ cursor: "default", opacity: 0.8, color: "#6b7280" }}>
                        ...
                      </PB>
                    );
                  }
                  return (
                    <PB key={item} active={item === regPage} onClick={() => setRegPage(item)}>
                      {item}
                    </PB>
                  );
                })}
                <PB onClick={() => setRegPage(p => Math.min(totalRegPages, p + 1))} disabled={regPage === totalRegPages || totalRegPages === 0}>Next</PB>
              </div>
            </Pager>
          </>
        ) : (

          <>
            {/* ── Table Controls ── */}
            <TTBar>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".75rem", color: "#6b7280" }}>
                Show up to&nbsp;
                <TableSelect value={perPage} onChange={e => { setPerPage(Number(e.target.value)); setPage(1); }}>
                  {[10, 15, 20, 25, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
                </TableSelect>
              </div>
              {activeStatFilter && (
                <div style={{
                  display: "flex", alignItems: "center", gap: 6,
                  background: activeStatFilter === "total_admissions" ? "#faf5ff" : "#f0fdf4",
                  border: `1px solid ${activeStatFilter === "total_admissions" ? "#e9d5ff" : "#bbf7d0"}`,
                  padding: "3px 10px", borderRadius: 12, fontSize: ".72rem",
                  color: activeStatFilter === "total_admissions" ? "#7e22ce" : "#166534"
                }}>
                  <span>Filtering: <strong>{
                    activeStatFilter === "today_admissions" ? "Today Admissions" :
                    activeStatFilter === "today_discharges" ? "Today Discharges" :
                    activeStatFilter === "total_admissions" ? "Total Admitted Patients (Till Now)" : activeStatFilter
                  }</strong> ({filtered.length} records)</span>
                  <button onClick={() => {
                    const wasTotal = activeStatFilter === "total_admissions";
                    setActiveStatFilter(null);
                    setPage(1);
                    if (wasTotal) {
                      fetchAdmissions({ from_date: fFrom, to_date: fTo, doctor: fDoctor, customer_type: fCustomerType, status: fStatus });
                    }
                  }} style={{ background: "none", border: "none", cursor: "pointer", color: "#dc2626", fontWeight: 800, padding: "0 2px", fontSize: ".75rem" }} title="Clear Filter">✕</button>
                </div>
              )}
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".75rem", color: "#6b7280" }}>
                Search:&nbsp;
                <input value={tSearch} onChange={e => { setTSearch(e.target.value); setPage(1); }}
                  placeholder="Name / UHID / IP / Room / Dr / Phone…"
                  style={{ width: "320px", height: 28, padding: "0 10px", fontSize: ".75rem", border: "1px solid #d1d5db", borderRadius: 4, outline: "none", background: "#fff" }} />
              </div>
            </TTBar>

            {/* ── Table with Top Horizontal Scrollbar ── */}
            {hasHorizontalScroll && (
              <TopScrollContainer
                ref={topScrollRef}
                onScroll={handleTopScroll}
                title="Scroll horizontally"
              >
                <div style={{ width: `${tableScrollWidth}px`, height: "1px" }} />
              </TopScrollContainer>
            )}
            <TWrap ref={tableScrollRef} onScroll={handleTableScroll}>
              <Tbl>
                <Thead>
                  <tr>
                    <StickyTh $left="0px" style={{ width: "88px", minWidth: "88px" }}>Status</StickyTh>
                    <StickySortTh $left="88px" style={{ width: "95px", minWidth: "95px" }} onClick={() => handleSort("admissionDateTime")}>
                      Adm Date {renderSortIcon("admissionDateTime")}
                    </StickySortTh>
                    <StickyTh $left="183px" style={{ width: "82px", minWidth: "82px" }}>Time</StickyTh>
                    <StickyTh $left="265px" style={{ width: "110px", minWidth: "110px" }}>UHID</StickyTh>
                    <StickyTh $left="375px" style={{ width: "110px", minWidth: "110px" }}>IP No.</StickyTh>
                    <StickyTh $left="485px" $shadow style={{ width: "160px", minWidth: "160px" }}>Name</StickyTh>
                    <Th>Age</Th>
                    <Th>Gender</Th>
                    <Th style={{ minWidth: "150px" }}>Customer Type / Insurance</Th>
                    <Th>Admitting Dr.</Th>
                    <Th>Room / Bed</Th>
                    <Th>Room History</Th>
                    <StickyRightTh style={{ width: "60px", minWidth: "60px", textAlign: "center" }}>Actions</StickyRightTh>
                  </tr>
                </Thead>
                <tbody>
                  {loading ? (
                    <tr><Td colSpan={13} style={{ textAlign: "center", padding: 28 }}>Loading…</Td></tr>
                  ) : paginated.length === 0 ? (
                    <tr><Td colSpan={13} style={{ textAlign: "center", padding: 28, color: "#6b7280" }}>No admissions found</Td></tr>
                  ) : paginated.map((adm, idx) => {
                    const t = getAdmStatus(adm);
                    const { roomNo, bedNo, roomCategory } = getActiveRoom(adm);
  const isPrivate = isPrivateRoom(roomNo, roomCategory || adm.room_category || adm.roomCategory);
                    const rdCount = (Array.isArray(adm.room_details) && adm.room_details.length > 0) ? 1 : (adm.roomNo ? 1 : 0);
                    const shCount = Array.isArray(adm.roomShitingDetails) ? adm.roomShitingDetails.length : 0;
                    const totalCount = rdCount + shCount;

                    return (
                      <Tr key={adm.ipNumber || idx} i={idx}>
                        <StickyTd $left="0px" style={{ width: "88px", minWidth: "88px" }}><Badge t={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</Badge></StickyTd>
                        <StickyTd $left="88px" style={{ width: "95px", minWidth: "95px" }}>{adm.admissionDateTime ? fmtDate(adm.admissionDateTime) : "-"}</StickyTd>
                        <StickyTd $left="183px" style={{ width: "82px", minWidth: "82px" }}>{adm.admissionDateTime ? fmtTime(adm.admissionDateTime) : "-"}</StickyTd>
                        <StickyTd $left="265px" style={{ fontWeight: 600, color: "#0d9488", width: "110px", minWidth: "110px" }}>{adm.uhid || "-"}</StickyTd>
                        <StickyTd $left="375px" style={{ fontWeight: 600, color: "#6d28d9", width: "110px", minWidth: "110px" }}>{adm.ipNumber || "-"}</StickyTd>
                        <StickyTd $left="485px" $shadow style={{ fontWeight: 600, width: "160px", minWidth: "160px" }}>
                          {pName(adm)}
                          {adm.is_high_risk && (
                            <span
                              style={{
                                marginLeft: 6,
                                background: "#fee2e2",
                                color: "#b91c1c",
                                border: "1px solid #fca5a5",
                                padding: "1px 6px",
                                borderRadius: 4,
                                fontSize: "0.62rem",
                                fontWeight: 800,
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 3,
                                verticalAlign: "middle",
                                cursor: "help"
                              }}
                              title={`⚠️ High Risk Patient\nReason: ${adm.high_risk_reason || "Not specified"}\nDate: ${fmtDate(adm.high_risk_date)}`}
                            >
                              ⚠️ High Risk
                            </span>
                          )}
                        </StickyTd>
                        <Td>{adm.age ? `${adm.age} ${adm.age_type || "Y"}` : "-"}</Td>
                        <Td>{adm.gender || "-"}</Td>
                        <Td>
                          {(String(adm.customerType || adm.customer_type || "").toUpperCase() === "INSURANCE") ? (
                            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                              <span style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 3,
                                padding: "2px 7px",
                                borderRadius: 4,
                                background: "#fef3c7",
                                color: "#92400e",
                                fontWeight: 700,
                                fontSize: ".68rem",
                                border: "1px solid #fde68a",
                                width: "fit-content"
                              }}>
                                🛡️ Insurance
                              </span>
                              <span
                                style={{
                                  fontSize: ".75rem",
                                  fontWeight: 700,
                                  color: "#0d9488",
                                  lineHeight: "1.25",
                                  wordBreak: "break-word"
                                }}
                                title={getInsuranceName(adm) || adm.company_code || "Insurance"}
                              >
                                {getInsuranceName(adm) || adm.company_code || "Insurance"}
                              </span>
                              {adm.company_code && getInsuranceName(adm) !== adm.company_code && (
                                <span style={{ fontSize: ".65rem", color: "#64748b", fontFamily: "monospace" }}>
                                  Code: {adm.company_code}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span style={{
                              display: "inline-block",
                              padding: "2px 8px",
                              borderRadius: 4,
                              background: "#f1f5f9",
                              color: "#475569",
                              fontWeight: 600,
                              fontSize: ".72rem",
                              border: "1px solid #e2e8f0"
                            }}>
                              {String(adm.customerType || adm.customer_type || "GENERAL").toUpperCase()}
                            </span>
                          )}
                        </Td>
                        <Td>{adm.admittingDoctorName || getDrName(adm.admittingDoctor)}</Td>
                        <Td>
                          {roomNo !== "-" ? (
                            <span>
                              <span style={{ fontWeight: 700 }}>{roomNo}</span>
                              {bedNo && bedNo !== "-" && !isPrivate && (
                                <>
                                  <span style={{ color: "#6b7280" }}> / </span>
                                  <span style={{ fontWeight: 700 }}>{bedNo}</span>
                                </>
                              )}
                            </span>
                          ) : <span style={{ color: "#9ca3af", fontSize: ".72rem" }}>—</span>}
                        </Td>
                        <Td>
                          {totalCount > 0 ? (
                            <RoomHistBtn onClick={() => setHistoryAdm(adm)}>
                              🏨 {totalCount} entr{totalCount > 1 ? "ies" : "y"}
                              {shCount > 0 && <span style={{ marginLeft: 4, opacity: .7 }}>({rdCount}+{shCount})</span>}
                            </RoomHistBtn>
                          ) : <span style={{ color: "#9ca3af", fontSize: ".72rem" }}>—</span>}
                        </Td>
                        <StickyRightTd style={{ width: "60px", minWidth: "60px", textAlign: "center" }}>
                          <AW><DotB onClick={e => handleMenuToggle(adm.ipNumber, e)}>⋮</DotB></AW>
                        </StickyRightTd>
                      </Tr>
                    );
                  })}
                </tbody>
              </Tbl>
            </TWrap>

            <Pager>
              <span>Showing {filtered.length === 0 ? 0 : (page - 1) * perPage + 1} to {Math.min(page * perPage, filtered.length)} of {filtered.length} entries</span>
              <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                <PB onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</PB>
                {getPaginationItems(page, totalPages).map((item, idx) => {
                  if (item === "...") {
                    return (
                      <PB key={`ellipsis-${idx}`} disabled style={{ cursor: "default", opacity: 0.8, color: "#6b7280" }}>
                        ...
                      </PB>
                    );
                  }
                  return (
                    <PB key={item} active={item === page} onClick={() => setPage(item)}>
                      {item}
                    </PB>
                  );
                })}
                <PB onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages || totalPages === 0}>Next</PB>
              </div>
            </Pager>
          </>
        )}
      </Container>

      {/* ══ ACTION DROPDOWN ══ */}
      {openMenu !== null && (() => {
        const adm = paginated.find(a => a.ipNumber === openMenu);
        if (!adm) return null;
        const t = getAdmStatus(adm);
        const isAdmitted = t === "admitted";
        return (
          <Drop
            ref={menuRef}
            top={menuPos.top}
            bottom={menuPos.bottom}
            left={menuPos.left}
            placement={menuPos.placement}
            maxHeight={menuPos.maxHeight}
          >
            <DI onClick={() => { setOpenMenu(null); setViewModalAdm(adm); }}>
              👁️ View Details
            </DI>
            <DI onClick={() => { if (!adm.is_cancelled) openEditForm(adm); }} disabled={adm.is_cancelled}
              title={adm.is_cancelled ? `Cannot edit — admission is ${t}` : t === "discharged" ? "Edit admission (Discharged patient - room locked)" : "Edit admission"}>
              ✏️ Edit{adm.is_cancelled ? <span style={{ fontSize: ".62rem", color: "#9ca3af", marginLeft: "auto" }}>({t})</span> : t === "discharged" ? <span style={{ fontSize: ".62rem", color: "#2563eb", marginLeft: "auto", fontWeight: 700 }}>(Discharged)</span> : null}
            </DI>
            <DI onClick={() => { setOpenMenu(null); setHistoryAdm(adm); }}>🏨 Room History</DI>
            {/* ── Room Shifting ── */}
            <DI onClick={() => { setOpenMenu(null); setShiftAdm(adm); }} disabled={!isAdmitted}
              title={!isAdmitted ? `Cannot shift — admission is ${t}` : "Shift room"}>
              🔄 Room Shifting{!isAdmitted && <span style={{ fontSize: ".62rem", color: "#9ca3af", marginLeft: "auto" }}>({t})</span>}
            </DI>
            {/* ── IP Advance ── */}
            <DI onClick={() => { setOpenMenu(null); setIpAdvAdm(adm); }} disabled={!isAdmitted}
              title={!isAdmitted ? `Cannot add advance — admission is ${t}` : "Add IP Advance"}>
              💳 IP Advance{!isAdmitted && <span style={{ fontSize: ".62rem", color: "#9ca3af", marginLeft: "auto" }}>({t})</span>}
            </DI>
            <DI danger onClick={() => { if (isAdmitted) handleCancel(adm); }} disabled={!isAdmitted}
              title={!isAdmitted ? `Cannot cancel — admission is ${t}` : "Cancel admission"}>
              🗑️ Cancel Admission{!isAdmitted && <span style={{ fontSize: ".62rem", color: "#fca5a5", marginLeft: "auto" }}>({t})</span>}
            </DI>
            <DI onClick={() => handlePrint(adm)}>🖨️ Print Slip</DI>
          </Drop>
        );
      })()}

      {confirmModal && <ConfirmModal {...confirmModal} />}
      {infoModal && <InfoModal {...infoModal} />}

      {/* ── View Admission Modal ── */}
      {viewModalAdm && (
        <ViewAdmissionModal
          adm={viewModalAdm}
          doctors={doctors}
          onClose={() => setViewModalAdm(null)}
        />
      )}

      {/* ── Reason Modal (cancel or edit) ── */}
      {reasonModal && (
        <ReasonModal
          mode={reasonModal.mode}
          onCancel={() => setReasonModal(null)}
          onConfirm={reason => {
            if (reasonModal.mode === "cancel") handleCancelConfirmed(reasonModal.adm, reason);
            else handleEditConfirmed(reason);
          }}
        />
      )}



      {historyAdm && <RoomHistoryModal adm={historyAdm} onClose={() => setHistoryAdm(null)} />}

      {/* ══ ROOM SHIFTING MODAL ══ */}
      {shiftAdm && (
        <ModalOverlay onClick={() => setShiftAdm(null)}>
          <ShiftMC onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>🔄 Room Shifting — {shiftAdm.ipNumber}</ModalTitle>
              <CloseButton onClick={() => setShiftAdm(null)}>×</CloseButton>
            </ModalHeader>
            <ShiftMB>
              {/*
                Pass the admission as `patient` prop so RoomShifting
                pre-fills UHID / IP and loads the admission automatically.
                onSaved triggers a refresh and closes the modal.
              */}
              <RoomShifting
                patient={{
                  uhid: shiftAdm.uhid,
                  ipNumber: shiftAdm.ipNumber,
                  patient_details: {
                    uhid: shiftAdm.uhid,
                    ipNumber: shiftAdm.ipNumber,
                  }
                }}
                onClose={() => setShiftAdm(null)}
                onSaved={() => { setShiftAdm(null); fetchAdmissions(); }}
              />
            </ShiftMB>
          </ShiftMC>
        </ModalOverlay>
      )}

      {/* ── IP ADVANCE MODAL ── */}
      {ipAdvAdm && (
        <ModalOverlay onClick={() => setIpAdvAdm(null)}>
          <ShiftMC onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>💳 IP Advance — {ipAdvAdm.ipNumber}</ModalTitle>
              <CloseButton onClick={() => setIpAdvAdm(null)}>×</CloseButton>
            </ModalHeader>
            <ShiftMB>
              {/*
                 Pass the admission as `patient` prop so IPAdvance
                 pre-fills UHID / IP and loads the admission automatically.
                 onSaved triggers a refresh and closes the modal.
               */}
              <IPAdvance
                patient={ipAdvAdm}
                uhid={ipAdvAdm.uhid}
                ipNumber={ipAdvAdm.ipNumber}
                onClose={() => setIpAdvAdm(null)}
                onSaved={() => { setIpAdvAdm(null); fetchAdmissions(); }}
              />
            </ShiftMB>
          </ShiftMC>
        </ModalOverlay>
      )}

      {/* ══ ROOM PICKER ══ */}
      {showRoom && (
        <ModalOverlay onClick={() => setShowRoom(false)}>
          <RMC onClick={e => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>🏨 Select Room</ModalTitle>
              <CloseButton onClick={() => setShowRoom(false)}>×</CloseButton>
            </ModalHeader>
            <RMB>
              <FBR>
                <FFR>
                  <FLR>Room Number</FLR>
                  <FIR
                    placeholder="e.g. 101"
                    value={rFilter.room_number}
                    onChange={e => setRFilter(p => ({ ...p, room_number: e.target.value }))}
                    onKeyDown={e => e.key === "Enter" && fetchAllRooms()}
                  />
                </FFR>

                <FFR>
                  <FLR>Block</FLR>
                  <FSelR
                    value={rFilter.block || "ALL"}
                    onChange={e => {
                      const val = e.target.value;
                      setRFilter(p => ({ ...p, block: val }));
                    }}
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
                    value={rFilter.category || "ALL"}
                    onChange={e => {
                      const val = e.target.value;
                      setRFilter(p => ({ ...p, category: val }));
                    }}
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
                    value={rFilter.nursing_station || "ALL"}
                    onChange={e => {
                      const val = e.target.value;
                      setRFilter(p => ({ ...p, nursing_station: val }));
                    }}
                  >
                    <option value="ALL">🩺 All Stations</option>
                    {roomFilterOptions.stations.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </FSelR>
                </FFR>

                <FBR2 onClick={() => fetchAllRooms()}>Search</FBR2>
                <FBR2
                  clear
                  onClick={() => {
                    const resetF = { room_number: "", block: "", category: "", nursing_station: "" };
                    setRFilter(resetF);
                    setRoomModalStatus("Available");
                    fetchAllRooms(resetF);
                  }}
                >
                  Clear
                </FBR2>
              </FBR>

              {/* Bed Status Quick Filter Bar (Radio / Pill Style) */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12, padding: "8px 12px", background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <span style={{ fontSize: "0.68rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
                    🎨 Status Filter:
                  </span>
                  {[
                    { status: "ALL", label: "All Beds", count: roomStats.total, color: "#0d9488", light: "#f0fdfa", border: "#99f6e4" },
                    { status: "Available", label: "Available", count: roomStats.available, color: "#16a34a", light: "#dcfce7", border: "#86efac" },
                    { status: "Occupied", label: "Occupied", count: roomStats.occupied, color: "#dc2626", light: "#fee2e2", border: "#fca5a5" },
                    { status: "Not Cleaned", label: "Not Cleaned", count: roomStats.notCleaned, color: "#d97706", light: "#fef3c7", border: "#fde047" },
                    { status: "Reserved", label: "Reserved", count: roomStats.reserved, color: "#7c3aed", light: "#ede9fe", border: "#d8b4fe" },
                    { status: "Maintenance", label: "Maintenance", count: roomStats.maintenance, color: "#64748b", light: "#f1f5f9", border: "#cbd5e1" },
                  ].map(item => {
                    const active = roomModalStatus === item.status;
                    return (
                      <button
                        key={item.status}
                        type="button"
                        onClick={() => setRoomModalStatus(prev => prev === item.status ? "ALL" : item.status)}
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
                <div style={{ fontSize: "0.68rem", color: "#64748b" }}>
                  {roomModalStatus === "ALL" ? "Showing All beds" : `Showing ${roomModalStatus} beds`}
                </div>
              </div>

              {loadRooms ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))", gap: 8 }}>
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
      )}

      {/* ══ BED SELECTION MODAL ══ */}
      {showBed && selRoom && (
        <BedSelectionModal
          room={selRoom}
          onClose={() => setShowBed(false)}
          onBack={() => setShowBed(false)}
          onSelectBed={(bedNo, room) => handleBedSelect(bedNo, room)}
          onViewOccupant={(detail) => setOccupiedBedDetail(detail)}
        />
      )}

      {/* ══ OCCUPIED BED DETAIL MODAL (WHEN OCCUPIED BY WHOM) ══ */}
      {occupiedBedDetail && (
        <OccupiedBedDetailModal
          bed={occupiedBedDetail.bed}
          room={occupiedBedDetail.room}
          onClose={() => setOccupiedBedDetail(null)}
        />
      )}

      {/* ══ PRINT SLIP ══ */}
      {printData && (() => {
        const { roomNo, bedNo } = getActiveRoom(printData);
        const admTs = parseTimestamp(printData.admissionDateTime);
        const admDT = new Date(admTs || Date.now());
        const doaDate = admDT.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: IST_TZ });
        const doaTime = admDT.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: IST_TZ });
        const isPrivate = isPrivateRoom(roomNo, printData?.room_category || printData?.roomCategory);
        const roomDisplay = roomNo !== "-"
          ? (isPrivate || !bedNo || bedNo === "-" ? roomNo : `${roomNo}${bedNo && bedNo !== "-" ? ` / ${bedNo}` : ""}`)
          : "-";
        const patientLine = getSlipPatientLine(printData, pName);
        const custType = getCustomerTypeDisplay(printData);
        const guardianStr = getGuardianDisplay(printData);
        const docDisplay = getDoctorDisplayName(printData.admittingDoctorName, printData.admittingDoctor, doctors);
        const addrLines = getSlipAddressLines(printData);

        return (
          <ModalOverlay onClick={() => setPrintData(null)}>
            <PMC onClick={e => e.stopPropagation()}>
              <ModalHeader><ModalTitle>🖨️ Admission Slip</ModalTitle><CloseButton onClick={() => setPrintData(null)}>×</CloseButton></ModalHeader>
              <PMB>
                <Slip>
                  <SlipTopRow>
                    <BarcodeSVG value={printData.ipNumber || printData.ip_number || ""} width={112} height={25} />
                    <div style={{ textAlign: "right", minWidth: 0 }}>
                      <SBig>IP NO : {printData.ipNumber || printData.ip_number || ""}</SBig>
                      {custType && (
                        <SLn style={{ textAlign: "right", fontSize: "10.5px", maxWidth: "175px", fontWeight: 700, marginTop: "2px" }}>
                          {custType}
                        </SLn>
                      )}
                    </div>
                  </SlipTopRow>
                  <SR>
                    <SL>
                      <SBold>{patientLine}</SBold>
                      {guardianStr && <SLn>{guardianStr}</SLn>}
                      {addrLines.map((line, idx) => (
                        <SLn key={idx}>{line}</SLn>
                      ))}
                      {printData.mobilePhone && <SLn>Ph.+91{String(printData.mobilePhone).replace(/^(\+91|91)/, "").trim()}</SLn>}
                      {docDisplay && <SLn style={{ fontWeight: 800, fontSize: "11px" }}>{docDisplay}</SLn>}
                      {(printData.aadhaar || printData.aadhar) && <SLn>Adhar : {printData.aadhaar || printData.aadhar}</SLn>}
                    </SL>
                    <SRt>
                      <SLn style={{ fontWeight: 800, fontSize: "11px" }}>UHID : {printData.uhid || ""}</SLn>
                      <SLn>DOA  : {doaDate}</SLn>
                      <SLn>TIME : {doaTime}</SLn>
                      <SLn>Room : {roomDisplay}</SLn>
                    </SRt>
                  </SR>
                </Slip>
                <PA><PBt sec onClick={() => setPrintData(null)}>Close</PBt><PBt onClick={doPrint}>🖨️ Print</PBt></PA>
              </PMB>
            </PMC>
          </ModalOverlay>
        );
      })()}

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
}