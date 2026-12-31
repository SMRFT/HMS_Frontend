import React, { useState, useEffect, useCallback, useRef, useMemo } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import {
  PageWrapper, Container, SectionTitle, Input, Button,
  Table, Th, Td, Tr, Label, FormRow, TextArea, FormContent,
  ControlsContainer, SearchContainer, InputWrapper, ButtonContainer,
  TableWrapper, colors,
} from "../GlobalStyles"
import apiRequest from "../../Auth/apiRequest"
import { toast } from "react-toastify"
import { Plus, Trash2, X, ShoppingCart, Lock, Camera, Upload, ScanLine, AlertCircle, CheckCircle, RefreshCw, Edit2, Check } from "lucide-react"
import styled, { keyframes } from "styled-components"
import { InvTopToolbar, InvPagination, getTodayDateString, useInvDropMenu, InvDropBtn, InvDropMenu, InvMenuItem, InvCodePill, InvStatusBadge, InvActionGroup, InvEditBtn, InvDeleteBtn } from "./InventoryUIHelper"
import SearchSelect from "../Common/SearchSelect"

const Select = SearchSelect;

/* ─── Styled Components ─────────────────────────────────────────────────── */
const PageHeader = styled.div`
  background: linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%);
  color: white; padding: 14px 20px; border-radius: 8px 8px 0 0;
  display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;
`
const PageTitle = styled.h1`margin: 0; font-size: 1.1rem; font-weight: 700;`
const PageSubtitle = styled.p`margin: 2px 0 0; font-size: 0.75rem; opacity: 0.8;`
const Card = styled.div`
  background: white; border: 1px solid ${colors.border}; border-radius: 8px;
  margin-bottom: 12px; overflow: visible; width: 100%; box-sizing: border-box;
`
const CardHeader = styled.div`
  background: ${colors.tabBg}; padding: 8px 14px; border-bottom: 1px solid ${colors.border};
  font-weight: 600; font-size: 0.8rem; color: ${colors.primary};
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
`
const CardBody = styled.div`padding: 12px 14px; box-sizing: border-box; width: 100%;`
const GridRow = styled.div`
  display: grid;
  grid-template-columns: ${p => p.cols || "repeat(3,1fr)"};
  gap: 8px; align-items: flex-end; margin-bottom: 8px; width: 100%; box-sizing: border-box;
  @media(max-width: 900px){ grid-template-columns: repeat(2, 1fr) !important; }
  @media(max-width: 560px){ grid-template-columns: 1fr !important; }
`
const ReadOnlyInput = styled(Input).attrs(props => ({
  tabIndex: props.tabIndex !== undefined ? props.tabIndex : -1,
}))`
  background: #f1f5f9 !important; cursor: default; color: ${colors.textMuted}; font-size: 0.8rem;
`
const CalcInput = styled(Input).attrs(props => ({
  tabIndex: props.tabIndex !== undefined ? props.tabIndex : -1,
}))`
  background: #f1f5f9 !important; color: ${colors.textMuted}; cursor: default; font-size: 0.8rem;
`
const Lbl = styled(Label)`font-size: 0.72rem; margin-bottom: 2px; display: block;`
const ItemPanel = styled.div`
  display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
  width: 100%; box-sizing: border-box;
  @media(max-width: 960px){ grid-template-columns: 1fr; }
`
const Panel = styled.div`
  border: 1px solid ${colors.border}; border-radius: 6px;
  padding: 10px; background: #fafafa; box-sizing: border-box; min-width: 0;
`
const PanelTitle = styled.div`
  font-size: 0.7rem; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.4px; color: ${colors.primary}; margin-bottom: 8px;
  padding-bottom: 4px; border-bottom: 1px solid ${colors.border};
`
const TaxBox = styled.div`background:#f0f9ff;border:1px solid #bae6fd;border-radius:5px;padding:9px;margin-top:7px;`
const GreenBox = styled.div`background:#f0fdf4;border:1px solid #bbf7d0;border-radius:5px;padding:9px;margin-top:7px;`
const CostBar = styled.div`
  margin-top: 7px; padding: 6px 10px; background: #e0f2fe; border-radius: 5px;
  font-size: 0.8rem; color: #0369a1; font-weight: 600;
  display: flex; justify-content: space-between; align-items: center;
`
const SummaryStrip = styled.div`
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;
  background: #f8fafc; border: 1px solid ${colors.border}; border-radius: 6px;
  padding: 12px; box-sizing: border-box;
  @media(max-width: 900px){ grid-template-columns: repeat(3, 1fr); }
  @media(max-width: 600px){ grid-template-columns: repeat(2, 1fr); }
`
const SumCard = styled.div`display:flex;flex-direction:column;gap:2px;`
const SumLabel = styled.span`font-size:0.65rem;font-weight:700;text-transform:uppercase;letter-spacing:0.4px;color:${colors.textMuted};`
const SumValue = styled.span`font-size:0.9rem;font-weight:700;color:${p => p.primary ? colors.primary : colors.textMain};`
const ActionBtn = styled.button`
  padding: 3px 9px; border: none; border-radius: 4px; font-size: 0.75rem;
  font-weight: 600; cursor: pointer;
  background: ${p => p.danger ? "#fee2e2" : colors.tabBg};
  color: ${p => p.danger ? colors.danger : colors.primary};
  &:hover { background: ${p => p.danger ? "#fecaca" : "#b2dfdb"}; }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`
const DraftBadge = styled.span`background:#fef9c3;color:#854d0e;font-size:0.7rem;font-weight:700;padding:2px 7px;border-radius:20px;`
const GrnBadge = styled.span`background:#dcfce7;color:#166534;font-size:0.7rem;font-weight:700;padding:2px 7px;border-radius:20px;`
const PendingText = styled.span`color:#94a3b8;font-size:0.7rem;font-style:italic;`
const StatusBadge = styled.span`
  background: ${p => p.status === "Received" ? "#d1fae5" : p.status === "Verified" ? "#dcfce7" : p.status === "Draft" || p.status === "Pending" ? "#fef9c3" : "#e0f2fe"};
  color: ${p => p.status === "Received" ? "#047857" : p.status === "Verified" ? "#166534" : p.status === "Draft" || p.status === "Pending" ? "#854d0e" : "#0369a1"};
  font-size: 0.68rem; font-weight: 700; padding: 2px 7px; border-radius: 20px;
`
const VerifiedBanner = styled.div`
  display: flex; align-items: center; gap: 8px;
  background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px;
  padding: 10px 14px; margin-bottom: 10px; font-size: 0.82rem; color: #166534; font-weight: 600;
`
const ScrollTable = styled.div`
  width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; box-sizing: border-box;
  & table { table-layout: auto; min-width: 900px; width: 100%; }
`
const DisabledOverlay = styled.div`opacity: 0.5; pointer-events: none; user-select: none;`
const DisabledNotice = styled.div`
  background: #fef9c3; border: 1px solid #fde68a; border-radius: 6px;
  padding: 8px 12px; font-size: 0.78rem; color: #92400e; margin-bottom: 10px;
  display: flex; align-items: center; gap: 6px;
`
const LastHint = styled.div`
  font-size: 0.67rem; color: ${colors.primary}; margin-top: 3px;
  font-weight: 600; min-height: 14px;
`
const ExpiryWarn = styled.div`
  font-size: 0.67rem; color: #dc2626; margin-top: 3px; font-weight: 600;
`
const CheckRow = styled.label`
  display: flex; align-items: center; gap: 5px;
  font-size: 0.72rem; color: ${colors.textMuted}; cursor: pointer; margin-top: 4px;
  font-weight: 600;
  & input { cursor: pointer; }
`
const MrpStrip = styled.div`
  display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px;
`
const MrpCard = styled.div`
  background: #fff; border: 1px solid #e2e8f0; border-radius: 5px;
  padding: 6px 10px;
`
const MrpLabel = styled.div`font-size: 0.62rem; color: ${colors.textMuted}; font-weight: 700; text-transform: uppercase; margin-bottom: 2px;`

const TTBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #e5e7eb;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
`;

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
    border-color: ${colors.primary};
  }
`;

const Pager = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-top: 1px solid #e5e7eb;
  font-size: .75rem;
  color: #6b7280;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
`;

const PB = styled.button`
  height: 28px;
  padding: 0 13px;
  font-size: .75rem;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  background: ${p => p.active ? colors.primary : '#fff'};
  color: ${p => p.active ? '#fff' : '#374151'};
  cursor: pointer;
  &:disabled {
    opacity: .45;
    cursor: default;
  }
  &:hover:not(:disabled) {
    background: ${p => p.active ? colors.primary : '#f3f4f6'};
  }
`;
const MrpValue = styled.div`font-size: 0.88rem; font-weight: 700; color: ${colors.textMain};`
const LastLine = styled.div`font-size: 0.62rem; color: ${colors.primary}; font-weight: 600; margin-top: 2px;`

/* ─── OCR-specific styled components ───────────────────────────────────── */
const OcrHeaderBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 6px;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  border: 1px solid ${p => p.$variant === "camera" ? "#0284c7" : colors.primary};
  background: ${p => p.$variant === "camera" ? "#0284c7" : colors.primary};
  color: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

  &:hover {
    background: ${p => p.$variant === "camera" ? "#0369a1" : colors.primaryDark};
    border-color: ${p => p.$variant === "camera" ? "#0369a1" : colors.primaryDark};
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  &:active {
    transform: translateY(0);
  }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: scale(0.97); }
  to   { opacity: 1; transform: scale(1); }
`;

const OcrModalOverlay = styled.div`
  position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(2px);
  z-index: 2500; display: flex; align-items: center; justify-content: center; padding: 16px;
`;

const OcrModalBox = styled.div`
  background: white; border-radius: 12px; padding: 22px 24px;
  max-width: 620px; width: 100%; max-height: 90vh; overflow-y: auto;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  animation: ${fadeIn} 0.18s ease forwards;
  display: flex; flex-direction: column;
`;

const OcrModalHeader = styled.div`
  display: flex; align-items: flex-start; justify-content: space-between;
  margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid #e2e8f0;
`;

const OcrModalCloseBtn = styled.button`
  background: transparent; border: none; padding: 6px; border-radius: 6px;
  cursor: pointer; color: #64748b; display: flex; align-items: center; justify-content: center;
  transition: all 0.15s;
  &:hover { background: #f1f5f9; color: #0f172a; }
`;

const OcrCard = styled.div`
  background: linear-gradient(135deg, #f0f9ff 0%, #f0fdf4 100%);
  border: 2px dashed ${p => p.active ? colors.primary : colors.border};
  border-radius: 10px; padding: 16px; margin-bottom: 14px;
  transition: border-color 0.2s;
`
const OcrCardHeader = styled.div`
  display: flex; align-items: center; gap: 8px;
  font-weight: 700; font-size: 0.85rem; color: ${colors.primary};
  margin-bottom: 12px;
`
const OcrMethodRow = styled.div`
  display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 12px;
`
const OcrMethodBtn = styled.button`
  display: flex; align-items: center; gap: 6px;
  padding: 8px 14px; border-radius: 7px; font-size: 0.8rem; font-weight: 600;
  cursor: pointer; transition: all 0.15s; border: 2px solid;
  border-color: ${p => p.active ? colors.primary : colors.border};
  background:   ${p => p.active ? colors.primary : "white"};
  color:        ${p => p.active ? "white" : colors.textMuted};
  &:hover { border-color: ${colors.primary}; background: ${p => p.active ? colors.primaryDark : "#f0f9ff"}; color: ${p => p.active ? "white" : colors.primary}; }
`
const DropZone = styled.div`
  border: 2px dashed ${p => p.dragging ? colors.primary : "#cbd5e1"};
  border-radius: 8px; padding: 28px 16px; text-align: center;
  background: ${p => p.dragging ? "#f0f9ff" : "white"}; cursor: pointer;
  transition: all 0.2s;
  &:hover { border-color: ${colors.primary}; background: #f0f9ff; }
`
const DropZoneText = styled.div`font-size: 0.82rem; color: ${colors.textMuted}; margin-top: 6px;`
const CameraBox = styled.div`
  position: relative; border-radius: 8px; overflow: hidden;
  background: #000; width: 100%;
`
const CameraVideo = styled.video`
  width: 100%; max-height: 320px; object-fit: cover; display: block;
`
const CameraCanvas = styled.canvas`display: none;`
const PreviewImg = styled.img`
  width: 100%; max-height: 260px; object-fit: contain;
  border-radius: 6px; border: 1px solid ${colors.border};
`
const OcrBadge = styled.span`
  display: inline-flex; align-items: center; gap: 4px;
  background: #dcfce7; color: #166534; font-size: 0.68rem; font-weight: 700;
  padding: 2px 7px; border-radius: 20px; margin-left: 6px;
`
const OcrWarnBox = styled.div`
  background: #fef9c3; border: 1px solid #fde68a; border-radius: 6px;
  padding: 8px 12px; font-size: 0.76rem; color: #92400e; margin-bottom: 8px;
`
const OcrSuccessBox = styled.div`
  background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px;
  padding: 8px 12px; font-size: 0.76rem; color: #166534; margin-bottom: 8px;
  display: flex; align-items: flex-start; gap: 6px;
`
const SpinnerSpan = styled.span`
  display: inline-block; width: 14px; height: 14px;
  border: 2px solid rgba(255,255,255,0.4); border-top-color: white;
  border-radius: 50%; animation: spin 0.7s linear infinite;
  @keyframes spin { to { transform: rotate(360deg); } }
`
const OcrFieldBadge = styled.span`
  background: #dbeafe; color: #1d4ed8; font-size: 0.62rem; font-weight: 700;
  padding: 1px 5px; border-radius: 10px; margin-left: 4px; vertical-align: middle;
`

/* ─── Modal Overlays & Styling ─────────────────────────────────────────── */
const ModalOverlay = styled.div`
  position: fixed; inset: 0; background: rgba(0,0,0,0.45);
  z-index: 2500; display: flex; align-items: center; justify-content: center; padding: 16px;
`
const GstModalOverlay = styled.div`
  position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(2px);
  z-index: 2100; display: flex; align-items: center; justify-content: center; padding: 16px;
`
const GstModalBox = styled.div`
  background: white; border-radius: 10px; width: 100%; max-width: 1240px;
  max-height: 94vh; display: flex; flex-direction: column;
  box-shadow: 0 25px 60px rgba(0,0,0,0.3); overflow: hidden;
  animation: ${fadeIn} 0.18s ease forwards;
`
const GstModalHeader = styled.div`
  background: #0f4c5c; color: white; padding: 12px 18px;
  display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
`
const GstModalBody = styled.div`
  flex: 1; overflow-y: auto; padding: 16px; background: #f8fafc;
`
const ModalBox = styled.div`
  background: white; border-radius: 10px; padding: 26px 30px;
  max-width: 460px; width: 100%;
  box-shadow: 0 20px 60px rgba(0,0,0,0.2);
  animation: ${fadeIn} 0.18s ease forwards;
`
const ModalTitle = styled.h3`
  margin: 0 0 6px; font-size: 1rem; font-weight: 700; color: #111827;
`
const ModalSubtitle = styled.p`
  margin: 0 0 16px; font-size: 0.82rem; color: #6b7280; line-height: 1.5;
`
const ModalTextarea = styled.textarea`
  width: 100%; padding: 9px 11px;
  border: 1.5px solid ${p => p.error ? "#dc2626" : "#d1d5db"};
  border-radius: 7px; font-size: 0.875rem; color: #374151;
  outline: none; resize: vertical; min-height: 90px;
  font-family: inherit; background: white; box-sizing: border-box;
  transition: border-color 0.15s, box-shadow 0.15s;
  &:focus {
    border-color: ${p => p.error ? "#dc2626" : "#0d9488"};
    box-shadow: 0 0 0 3px ${p => p.error ? "rgba(220,38,38,0.1)" : "rgba(13,148,136,0.1)"};
  }
  &::placeholder { color: #9ca3af; }
`
const ModalLabel = styled.label`
  display: block; font-size: 0.75rem; font-weight: 700;
  color: #374151; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.04em;
`
const ModalBtns = styled.div`
  display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px;
`
const EditInfoBanner = styled.div`
  display: flex; flex-direction: column; gap: 3px;
  background: #fef9c3; border: 1px solid #fde68a; border-radius: 6px;
  padding: 9px 13px; margin-bottom: 10px; font-size: 0.79rem; color: #92400e;
`

/* ─── Add Medicine Modal (Full Pharmacy Item Form) ───────────────────────── */
const AddMedFormSectionTitle = styled.h4`
  font-size: 0.82rem; font-weight: 700; color: #0d9488;
  margin: 14px 0 8px; padding-bottom: 5px;
  border-bottom: 1px solid #e2e8f0;
  display: flex; align-items: center; gap: 6px;
`
const AddMedOutletGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 10px; margin-bottom: 10px; width: 100%; box-sizing: border-box;
`
const AddMedOutletCard = styled.div`
  background: ${p => p.active ? "#f0fdfa" : "#f8fafc"};
  border: 1px solid ${p => p.active ? "#99f6e4" : "#e2e8f0"};
  border-radius: 8px; padding: 10px 12px; box-sizing: border-box;
`
const AddMedCheckLabel = styled.label`
  display: inline-flex; align-items: center; gap: 7px;
  font-size: 0.78rem; font-weight: 600; cursor: pointer; user-select: none;
  input[type="checkbox"] { accent-color: #0d9488; width: 14px; height: 14px; cursor: pointer; }
`
const AddMedFlagsGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 8px; margin: 8px 0 12px; width: 100%; box-sizing: border-box;
`
const AddMedFlagCard = styled.label`
  display: flex; align-items: center; gap: 7px; padding: 8px 10px;
  border-radius: 7px; cursor: pointer; user-select: none;
  font-size: 0.74rem; font-weight: 600; box-sizing: border-box;
  border: 1px solid ${p => p.checked ? (p.borderColor || "#cbd5e1") : "#e2e8f0"};
  background: ${p => p.checked ? (p.bgColor || "#f8fafc") : "#ffffff"};
  color: ${p => p.checked ? (p.textColor || "#374151") : "#64748b"};
  input[type="checkbox"] { accent-color: ${p => p.accentColor || "#0d9488"}; width: 14px; height: 14px; }
`

const ADD_MED_EMPTY = {
  item_name: "", item_last_name: "", category: "", hsn: "",
  brand_name: "", chemical_composition: "",
  high_risk: false, look_alike: false, sound_alike: false,
  reorder_level: "",
  IP_available: true, IP_shelf_no: "", IP_rack_no: "",
  OP_available: true, OP_shelf_no: "", OP_rack_no: "",
  G_available: true, G_shelf_no: "", G_rack_no: "",
  is_blocked: false, blocked_reason: "",
}

const AddMedicineModal = ({ onClose, onAdded }) => {
  const [form, setForm] = useState(ADD_MED_EMPTY)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [categories, setCategories] = useState([])
  const [compositions, setCompositions] = useState([])
  const [compQuery, setCompQuery] = useState("")
  const [compOpen, setCompOpen] = useState(false)
  const compRef = useRef(null)

  // Load categories & compositions once
  useEffect(() => {
    const load = async () => {
      try {
        const [catRes, compRes] = await Promise.all([
          apiRequest(`${baseUrl}pharmacy-category/?page=all`, "GET"),
          apiRequest(`${baseUrl}chemical-composition/?page=all`, "GET"),
        ])
        const toList = (r) => {
          const p = r?.data
          return Array.isArray(p) ? p : (Array.isArray(p?.data) ? p.data : (Array.isArray(p?.results) ? p.results : []))
        }
        setCategories(toList(catRes).map(c => ({ ...c, category_name: (c.category_name || "").toUpperCase() }))
          .sort((a, b) => a.category_name.localeCompare(b.category_name)))
        setCompositions(toList(compRes).map(c => ({ ...c, composition_name: (c.composition_name || "").toUpperCase() }))
          .sort((a, b) => a.composition_name.localeCompare(b.composition_name)))
      } catch { }
    }
    load()
  }, [])

  // Close composition dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (compRef.current && !compRef.current.contains(e.target)) setCompOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const selectedComp = compositions.find(c => String(c.composition_id) === String(form.chemical_composition))
  const filteredComps = compositions.filter(c => c.composition_name.toLowerCase().includes(compQuery.toLowerCase()))

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(p => ({ ...p, [name]: type === "checkbox" ? checked : value }))
    if (errors[name]) setErrors(p => ({ ...p, [name]: "" }))
  }

  const validate = () => {
    const errs = {}
    if (!form.item_name.trim()) errs.item_name = "Item name is required"
    if (!form.category) errs.category = "Category is required"
    if (form.is_blocked && !form.blocked_reason.trim()) errs.blocked_reason = "Reason required"
    return errs
  }

  const handleSave = async () => {
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setSaving(true)
    try {
      const payload = {
        ...form,
        is_active: true,
        item_name: form.item_name.trim().toUpperCase(),
        item_last_name: form.item_last_name.trim().toUpperCase(),
        reorder_level: Number(form.reorder_level) || 0,
        category: form.category ? Number(form.category) : null,
        chemical_composition: form.chemical_composition || null,
        IP_shelf_no: form.IP_available ? form.IP_shelf_no : "",
        IP_rack_no: form.IP_available ? form.IP_rack_no : "",
        OP_shelf_no: form.OP_available ? form.OP_shelf_no : "",
        OP_rack_no: form.OP_available ? form.OP_rack_no : "",
        G_shelf_no: form.G_available ? form.G_shelf_no : "",
        G_rack_no: form.G_available ? form.G_rack_no : "",
        blocked_reason: form.is_blocked ? form.blocked_reason : "",
      }
      const r = await apiRequest(`${baseUrl}pharmacy_items/`, "POST", payload)
      if (r?.success) {
        toast.success(`✅ Medicine "${payload.item_name}${payload.item_last_name ? " " + payload.item_last_name : ""}" added!`)
        onAdded(r.data)
      } else {
        toast.error(r?.error || "Failed to add medicine")
      }
    } catch { toast.error("Network error") } finally { setSaving(false) }
  }

  const fieldStyle = (name) => errors[name] ? { borderColor: "#dc2626" } : {}

  return (
    <ModalOverlay onClick={onClose}>
      <ModalBox onClick={e => e.stopPropagation()} style={{ maxWidth: 720, maxHeight: "92vh", overflowY: "auto", padding: "20px 24px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, paddingBottom: 10, borderBottom: "1px solid #e2e8f0" }}>
          <div>
            <div style={{ fontSize: "1rem", fontWeight: 700, color: "#0d9488" }}>💊 Add Pharmacy Item</div>
            <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: 2 }}>Add a new medicine to the master list. It will appear in the GRN dropdown immediately.</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.2rem", color: "#64748b", padding: 4 }}>✕</button>
        </div>

        {/* Basic Info */}
        <AddMedFormSectionTitle>📋 Basic Information</AddMedFormSectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "10px 14px", marginBottom: 4 }}>
          <div>
            <Lbl>Item Name <span style={{ color: "#dc2626" }}>*</span></Lbl>
            <Input name="item_name" value={form.item_name} onChange={handleChange} autoFocus
              placeholder="Brand / Trade Name" style={{ fontSize: "0.82rem", ...fieldStyle("item_name") }} />
            {errors.item_name && <div style={{ color: "#dc2626", fontSize: "0.72rem", marginTop: 2 }}>{errors.item_name}</div>}
          </div>
          <div>
            <Lbl>Extended Name / Suffix</Lbl>
            <Input name="item_last_name" value={form.item_last_name} onChange={handleChange}
              placeholder="e.g. 500mg Strip, 100ml Syrup" style={{ fontSize: "0.82rem" }} />
          </div>
          <div>
            <Lbl>Category <span style={{ color: "#dc2626" }}>*</span></Lbl>
            <select name="category" value={form.category} onChange={handleChange}
              style={{
                width: "100%", height: 34, fontSize: "0.82rem", padding: "0 8px",
                border: `1px solid ${errors.category ? "#dc2626" : "#cbd5e1"}`, borderRadius: 6,
                background: "white", outline: "none", cursor: "pointer"
              }}>
              <option value="">-- Select Category --</option>
              {categories.map(c => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
            </select>
            {errors.category && <div style={{ color: "#dc2626", fontSize: "0.72rem", marginTop: 2 }}>{errors.category}</div>}
          </div>
          {/* Composition searchable */}
          <div ref={compRef} style={{ position: "relative" }}>
            <Lbl>Generic / Composition</Lbl>
            <Input
              value={selectedComp ? selectedComp.composition_name : compQuery}
              placeholder="Type to search generic salt..."
              onChange={(e) => { setCompQuery(e.target.value); setCompOpen(true) }}
              onFocus={() => { setCompQuery(""); setCompOpen(true) }}
              style={{ fontSize: "0.82rem" }}
            />
            {compOpen && (
              <div style={{
                position: "absolute", zIndex: 2000, top: "100%", left: 0, right: 0,
                maxHeight: 180, overflowY: "auto", background: "#fff",
                border: "1px solid #0d9488", borderRadius: 6, boxShadow: "0 6px 20px rgba(0,0,0,0.1)"
              }}>
                {filteredComps.length === 0
                  ? <div style={{ padding: "8px 12px", fontSize: "0.78rem", color: "#94a3b8" }}>No matches</div>
                  : filteredComps.map(c => (
                    <div key={c.composition_id}
                      onMouseDown={() => { setForm(p => ({ ...p, chemical_composition: String(c.composition_id) })); setCompQuery(""); setCompOpen(false) }}
                      style={{
                        padding: "7px 12px", fontSize: "0.8rem", cursor: "pointer",
                        background: String(c.composition_id) === String(form.chemical_composition) ? "#f0fdfa" : "white"
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = "#f0fdfa" }}
                      onMouseLeave={e => { e.currentTarget.style.background = String(c.composition_id) === String(form.chemical_composition) ? "#f0fdfa" : "white" }}
                    >{c.composition_name}</div>
                  ))}
              </div>
            )}
          </div>
          <div>
            <Lbl>Brand / Manufacturer</Lbl>
            <Input name="brand_name" value={form.brand_name} onChange={handleChange}
              placeholder="e.g. Cipla, Sun Pharma" style={{ fontSize: "0.82rem" }} />
          </div>
          <div>
            <Lbl>HSN Code</Lbl>
            <Input name="hsn" value={form.hsn} onChange={handleChange}
              placeholder="e.g. 3004" style={{ fontSize: "0.82rem" }} />
          </div>
          <div>
            <Lbl>Reorder Level (Min Qty)</Lbl>
            <Input name="reorder_level" value={form.reorder_level} onChange={handleChange}
              placeholder="e.g. 50" style={{ fontSize: "0.82rem" }} />
          </div>
        </div>

        {/* Outlet Availability */}
        <AddMedFormSectionTitle>🏬 Outlet Availability &amp; Storage</AddMedFormSectionTitle>
        <AddMedOutletGrid>
          {[
            { key: "IP", label: "IP Pharmacy" },
            { key: "OP", label: "OP Pharmacy" },
            { key: "G", label: "General Store" },
          ].map(({ key, label }) => (
            <AddMedOutletCard key={key} active={form[`${key}_available`]}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: form[`${key}_available`] ? 8 : 0 }}>
                <AddMedCheckLabel>
                  <input type="checkbox" name={`${key}_available`} checked={form[`${key}_available`]} onChange={handleChange} />
                  {label}
                </AddMedCheckLabel>
                <span style={{ fontSize: "0.68rem", fontWeight: 700, color: form[`${key}_available`] ? "#0d9488" : "#94a3b8" }}>
                  {form[`${key}_available`] ? "Active" : "Disabled"}
                </span>
              </div>
              {form[`${key}_available`] && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginTop: 6 }}>
                  <div>
                    <Lbl style={{ fontSize: "0.68rem" }}>Shelf No.</Lbl>
                    <Input name={`${key}_shelf_no`} value={form[`${key}_shelf_no`]} onChange={handleChange} placeholder="e.g. S-12" style={{ fontSize: "0.78rem" }} />
                  </div>
                  <div>
                    <Lbl style={{ fontSize: "0.68rem" }}>Rack No.</Lbl>
                    <Input name={`${key}_rack_no`} value={form[`${key}_rack_no`]} onChange={handleChange} placeholder="e.g. R-04" style={{ fontSize: "0.78rem" }} />
                  </div>
                </div>
              )}
            </AddMedOutletCard>
          ))}
        </AddMedOutletGrid>

        {/* Safety Flags */}
        <AddMedFormSectionTitle>⚠️ Safety &amp; Compliance Flags</AddMedFormSectionTitle>
        <AddMedFlagsGrid>
          <AddMedFlagCard checked={form.high_risk} bgColor="#fef2f2" borderColor="#fca5a5" textColor="#b91c1c" accentColor="#dc2626">
            <input type="checkbox" name="high_risk" checked={form.high_risk} onChange={handleChange} />
            🚨 High Risk
          </AddMedFlagCard>
          <AddMedFlagCard checked={form.look_alike} bgColor="#fffbeb" borderColor="#fde68a" textColor="#92400e" accentColor="#d97706">
            <input type="checkbox" name="look_alike" checked={form.look_alike} onChange={handleChange} />
            👁️ Look-Alike
          </AddMedFlagCard>
          <AddMedFlagCard checked={form.sound_alike} bgColor="#fffbeb" borderColor="#fde68a" textColor="#92400e" accentColor="#d97706">
            <input type="checkbox" name="sound_alike" checked={form.sound_alike} onChange={handleChange} />
            🔊 Sound-Alike
          </AddMedFlagCard>
          <AddMedFlagCard checked={form.is_blocked} bgColor="#fef2f2" borderColor="#fca5a5" textColor="#991b1b" accentColor="#dc2626">
            <input type="checkbox" name="is_blocked" checked={form.is_blocked} onChange={handleChange} />
            ⛔ Block Item
          </AddMedFlagCard>
        </AddMedFlagsGrid>
        {form.is_blocked && (
          <div style={{ marginBottom: 12 }}>
            <Lbl>Blocked Reason <span style={{ color: "#dc2626" }}>*</span></Lbl>
            <Input name="blocked_reason" value={form.blocked_reason} onChange={handleChange}
              placeholder="Explain why this medicine is blocked..."
              style={{ fontSize: "0.82rem", ...fieldStyle("blocked_reason") }} />
            {errors.blocked_reason && <div style={{ color: "#dc2626", fontSize: "0.72rem", marginTop: 2 }}>{errors.blocked_reason}</div>}
          </div>
        )}

        {/* Footer Buttons */}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16, paddingTop: 14, borderTop: "1px solid #e2e8f0" }}>
          <button onClick={onClose} style={{
            padding: "8px 20px", borderRadius: 7,
            border: "1.5px solid #d1d5db", background: "white", cursor: "pointer", fontSize: "0.84rem", fontWeight: 600
          }}>
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving} style={{
            padding: "8px 24px", borderRadius: 7, border: "none",
            background: saving ? "#94a3b8" : "#0d9488", color: "white",
            cursor: saving ? "not-allowed" : "pointer", fontSize: "0.84rem", fontWeight: 700
          }}>
            {saving ? "Saving…" : "💾 Save Medicine"}
          </button>
        </div>
      </ModalBox>
    </ModalOverlay>
  )
}


/* ─── Save Success Modal Component ─────────────────────────────────────── */
const SaveSuccessModal = ({ draftNo, onClose }) => {
  const last4 = draftNo ? draftNo.slice(-4) : "—"
  return (
    <ModalOverlay onClick={onClose}>
      <ModalBox onClick={e => e.stopPropagation()} style={{ maxWidth: 380, textAlign: "center" }}>
        <div style={{ fontSize: "3rem", marginBottom: 8 }}>✅</div>
        <ModalTitle style={{ textAlign: "center", fontSize: "1.1rem" }}>Draft Saved Successfully!</ModalTitle>
        <ModalSubtitle style={{ textAlign: "center" }}>Your GRN draft has been saved.</ModalSubtitle>
        <div style={{
          background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10,
          padding: "18px 24px", margin: "16px 0",
        }}>
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
            Draft Number
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#166534", letterSpacing: "0.1em" }}>
            {draftNo || "—"}
          </div>
          {draftNo && (
            <div style={{ fontSize: "0.78rem", color: "#6b7280", marginTop: 4 }}>
              Last 4 digits: <strong style={{ color: "#166534", fontSize: "1.1rem" }}>#{last4}</strong>
            </div>
          )}
        </div>
        <ModalBtns style={{ justifyContent: "center" }}>
          <button onClick={onClose} style={{
            padding: "10px 32px", borderRadius: 7, border: "none",
            background: "#0d9488", color: "white", cursor: "pointer", fontSize: "0.9rem", fontWeight: 700
          }}>
            OK — Start New GRN
          </button>
        </ModalBtns>
      </ModalBox>
    </ModalOverlay>
  )
}

/* ─── Edit Reason Modal Component ───────────────────────────────────────── */
const EditReasonModal = ({ draftNumber, onConfirm, onCancel }) => {
  const [reason, setReason] = useState("")
  const [touched, setTouched] = useState(false)

  const handleSave = () => {
    setTouched(true)
    if (!reason.trim()) return
    onConfirm(reason.trim())
  }

  return (
    <ModalOverlay onClick={onCancel}>
      <ModalBox onClick={e => e.stopPropagation()}>
        <ModalTitle>✏️ Edit Reason Required</ModalTitle>
        <ModalSubtitle>
          You are editing an existing draft (<strong>{draftNumber}</strong>).
          Please provide a reason for this edit before saving.
        </ModalSubtitle>
        <div>
          <ModalLabel>
            Reason for Edit <span style={{ color: "#dc2626" }}>*</span>
          </ModalLabel>
          <ModalTextarea
            error={touched && !reason.trim()}
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="Describe why this GRN draft is being modified…"
            autoFocus
          />
          {touched && !reason.trim() && (
            <div style={{ color: "#dc2626", fontSize: "0.74rem", marginTop: 4 }}>
              ⚠ Edit reason is required.
            </div>
          )}
        </div>
        <ModalBtns>
          <button
            onClick={onCancel}
            style={{
              padding: "8px 18px", borderRadius: 7,
              border: "1.5px solid #d1d5db", background: "white",
              cursor: "pointer", fontSize: "0.84rem", fontWeight: 600,
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            style={{
              padding: "8px 20px", borderRadius: 7, border: "none",
              background: "#0d9488", color: "white",
              cursor: "pointer", fontSize: "0.84rem", fontWeight: 700,
            }}
          >
            Save Changes
          </button>
        </ModalBtns>
      </ModalBox>
    </ModalOverlay>
  )
}

/* ─── MRP Alert Modal Component (Matches GST Purchase popup) ─────────────── */
const MrpAlertModal = ({ show, onClose }) => {
  if (!show) return null
  return (
    <ModalOverlay style={{ zIndex: 2700 }} onClick={onClose}>
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "white",
          borderRadius: 8,
          padding: "26px 32px",
          textAlign: "center",
          maxWidth: 420,
          width: "92%",
          boxShadow: "0 25px 60px rgba(0,0,0,0.35)",
        }}
      >
        <div style={{
          width: 54,
          height: 54,
          borderRadius: "50%",
          border: "2.5px solid #ef4444",
          color: "#ef4444",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 16px"
        }}>
          <X size={32} strokeWidth={2.5} />
        </div>
        <div style={{ fontSize: "1rem", fontWeight: 700, color: "#1e293b", marginBottom: 22 }}>
          MRP should not be less than purchase cost!
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#0f766e",
              color: "white",
              padding: "8px 26px",
              borderRadius: 6,
              border: "none",
              fontWeight: 700,
              fontSize: "0.85rem",
              cursor: "pointer"
            }}
          >
            OK
          </button>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#94a3b8",
              color: "white",
              padding: "8px 26px",
              borderRadius: 6,
              border: "none",
              fontWeight: 700,
              fontSize: "0.85rem",
              cursor: "pointer"
            }}
          >
            Close
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}

/* ─── Duplicate Invoice Warning Modal ────────────────────────────────────── */
const DuplicateInvoiceModal = ({ info, onClose, onProceed }) => {
  if (!info) return null
  return (
    <ModalOverlay style={{ zIndex: 2700 }} onClick={onClose}>
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "white",
          borderRadius: 10,
          padding: "24px 28px",
          maxWidth: 480,
          width: "92%",
          boxShadow: "0 25px 60px rgba(0,0,0,0.35)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#b45309", marginBottom: 14 }}>
          <AlertCircle size={28} />
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 700 }}>Duplicate Invoice for Same Vendor</h3>
        </div>
        <p style={{ fontSize: "0.85rem", color: "#334155", margin: "0 0 12px", lineHeight: 1.5 }}>
          Already there is a GRN with the same invoice number <strong style={{ color: "#0f766e" }}>{info.invoice_no}</strong> for the same vendor{info.vendor_name ? <> (<strong style={{ color: "#0f766e" }}>{info.vendor_name}</strong>)</> : ""}.
        </p>
        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 6, padding: "10px 14px", fontSize: "0.8rem", marginBottom: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
            <span style={{ color: "#64748b" }}>GRN / Draft No:</span>
            <strong>{info.grn_number || info.draft_number || "—"}</strong>
          </div>
          {info.vendor_name && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
              <span style={{ color: "#64748b" }}>Vendor:</span>
              <strong>{info.vendor_name}</strong>
            </div>
          )}
          {info.status && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#64748b" }}>Status:</span>
              <StatusBadge status={info.status}>{info.status}</StatusBadge>
            </div>
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#0f766e",
              color: "white",
              padding: "7px 18px",
              borderRadius: 6,
              border: "none",
              fontWeight: 700,
              fontSize: "0.82rem",
              cursor: "pointer"
            }}
          >
            Change Invoice No
          </button>
          <button
            type="button"
            onClick={onProceed}
            style={{
              background: "#f1f5f9",
              color: "#475569",
              padding: "7px 16px",
              borderRadius: 6,
              border: "1px solid #cbd5e1",
              fontWeight: 600,
              fontSize: "0.82rem",
              cursor: "pointer"
            }}
          >
            Proceed Anyway
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}

/* ─── GST != 5% Confirmation Modal ───────────────────────────────────────── */
const GstConfirmModal = ({ info, onConfirm, onCancel }) => {
  if (!info) return null
  return (
    <ModalOverlay style={{ zIndex: 2700 }} onClick={onCancel}>
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "white",
          borderRadius: 10,
          padding: "24px 28px",
          maxWidth: 420,
          width: "92%",
          boxShadow: "0 25px 60px rgba(0,0,0,0.35)",
          textAlign: "center"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, color: "#b45309", marginBottom: 12 }}>
          <AlertCircle size={28} />
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 700 }}>Confirm GST Rate</h3>
        </div>
        <p style={{ fontSize: "0.9rem", color: "#334155", margin: "0 0 20px", lineHeight: 1.5 }}>
          You have selected <strong style={{ color: "#0f766e" }}>{info.rate}% ({info.label})</strong> for <strong>{info.taxType}</strong>. Is this ok?
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: 10 }}>
          <button
            type="button"
            onClick={onConfirm}
            style={{
              background: "#0f766e",
              color: "white",
              padding: "7px 20px",
              borderRadius: 6,
              border: "none",
              fontWeight: 700,
              fontSize: "0.84rem",
              cursor: "pointer"
            }}
          >
            Yes, OK
          </button>
          <button
            type="button"
            onClick={onCancel}
            style={{
              background: "#f1f5f9",
              color: "#475569",
              padding: "7px 16px",
              borderRadius: 6,
              border: "1px solid #cbd5e1",
              fontWeight: 600,
              fontSize: "0.84rem",
              cursor: "pointer"
            }}
          >
            Cancel (Keep 5%)
          </button>
        </div>
      </div>
    </ModalOverlay>
  )
}

/* ─── Constants ─────────────────────────────────────────────────────────── */
const baseUrl = process.env.REACT_APP_BACKEND_HMS_BASE_URL

const PAYMENT_MODES = ["CHEQUE", "CASH", "DD"]
const TAX_RATES = [
  { label: "EXEMPTED GST", rate: 0 },
  { label: "RATE OF 5%", rate: 5 },
  { label: "RATE OF 12%", rate: 12 },
  { label: "RATE OF 18%", rate: 18 },
  { label: "RATE OF 28%", rate: 28 },
  { label: "RATE OF 40%", rate: 40 },
]
const MONTHS = [
  { value: "01", label: "01 - Jan" }, { value: "02", label: "02 - Feb" },
  { value: "03", label: "03 - Mar" }, { value: "04", label: "04 - Apr" },
  { value: "05", label: "05 - May" }, { value: "06", label: "06 - Jun" },
  { value: "07", label: "07 - Jul" }, { value: "08", label: "08 - Aug" },
  { value: "09", label: "09 - Sep" }, { value: "10", label: "10 - Oct" },
  { value: "11", label: "11 - Nov" }, { value: "12", label: "12 - Dec" },
]
const getYears = () => { const y = new Date().getFullYear(); return Array.from({ length: 10 }, (_, i) => String(y + i)) }
const todayStr = () => new Date().toISOString().split("T")[0]

// Outlets loaded dynamically from get_active_outlets

const EMPTY_GRN = {
  purchase_category: "", vendor_id: "", date: todayStr(),
  invoice_no: "", invoice_date: todayStr(), payment_mode: "CHEQUE",
  grn_type: "INVOICE", remarks: "",
  taxable_amount: "0.00", non_taxable_amount: "0.00",
  cgst: "0.00", sgst: "0.00", igst: "0.00",
  tax_paid_to_supplier: "0.00", total_discount: "0.00",
  round_amount: "0.00", total_amount: "0.00", net_invoice_amount: "0.00",
  // edit audit fields (read-only, shown in UI when populated)
  edited_by: "", edited_date: "", edited_reason: "",
}

const EMPTY_ITEM = {
  name: "", item_id: "", hsn: "", batch: "",
  expiry_month: "", expiry_year: "", expiry: "",
  packing: "", unit: "", quantity: "0", free_pack: "", free: "0", free_qty: "0", total_stock: "0",
  item_value: "0.00", packing_price: "", unit_price: "0.00", _priceSource: "packing_price",
  purchase_tax_label: "RATE OF 5%", purchase_tax_rate: "5",
  cgst_percent: "2.50", sgst_percent: "2.50",
  cgst_amt: "0.00", sgst_amt: "0.00",
  purchase_discount: "0", purchase_discount_amt: "0.00",
  deduct_discount_for_tax: true,
  purchase_cost: "0.00",
  total_mrp: "",
  pack_mrp: "",
  mrp: "",
  unit_mrp: "",
  max_packing_mrp: "0.00",
  selling_discount: "0",
  selling_price: "0.00",
  tax_inclusive: true,
  selling_tax_label: "RATE OF 5%", selling_tax_rate: "5",
  selling_cgst_percent: "2.50", selling_sgst_percent: "2.50",
  selling_cgst_amt: "0.00", selling_sgst_amt: "0.00",
}

/* ─── Recalc helper ────────────────────────────────────────────────────── */
function recalcItem(item, editedField = null) {
  const packing = parseFloat(item.packing) || 0
  const unit = parseFloat(item.unit) || 0
  const taxRate = parseFloat(item.purchase_tax_rate) || 0
  const discount = parseFloat(item.purchase_discount) || 0
  const deductDisc = item.deduct_discount_for_tax !== false

  const priceSource =
    editedField === "item_value" || editedField === "packing_price" || editedField === "unit_price"
      ? editedField
      : (item._priceSource || "packing_price")

  const quantity = packing * unit
  let item_value = 0
  let packingPrice = 0
  let unitPrice = 0
  let finalItemValue = "0.0000"
  let finalPackingPrice = ""
  let finalUnitPrice = "0.0000"

  if (priceSource === "item_value") {
    item_value = parseFloat(item.item_value) || 0
    packingPrice = unit > 0 ? item_value / unit : 0
    unitPrice = quantity > 0 ? item_value / quantity : (packing > 0 ? packingPrice / packing : 0)
    finalItemValue = String(item.item_value ?? "")
    finalPackingPrice = packingPrice > 0 ? packingPrice.toFixed(4) : ""
    finalUnitPrice = unitPrice.toFixed(4)
  } else if (priceSource === "unit_price") {
    unitPrice = parseFloat(item.unit_price) || 0
    packingPrice = packing > 0 ? unitPrice * packing : 0
    item_value = quantity * unitPrice
    finalUnitPrice = String(item.unit_price ?? "")
    finalPackingPrice = packingPrice > 0 ? packingPrice.toFixed(4) : ""
    finalItemValue = item_value.toFixed(4)
  } else {
    packingPrice = parseFloat(item.packing_price) || 0
    item_value = unit * packingPrice
    unitPrice = packing > 0 ? packingPrice / packing : (quantity > 0 ? item_value / quantity : 0)
    finalPackingPrice = String(item.packing_price ?? "")
    finalItemValue = item_value.toFixed(4)
    finalUnitPrice = unitPrice.toFixed(4)
  }

  const disc_amt = Number((item_value * (discount / 100)).toFixed(2))
  const taxable_base = deductDisc ? (item_value - disc_amt) : item_value

  const cgst_pct = taxRate / 2
  const cgst_amt_display = quantity > 0
    ? Number(((taxable_base / quantity) * (cgst_pct / 100)).toFixed(4))
    : Number((taxable_base * (cgst_pct / 100)).toFixed(4))
  const sgst_amt_display = cgst_amt_display

  const cgst_amt_total = quantity > 0
    ? Number((cgst_amt_display * quantity).toFixed(2))
    : Number(cgst_amt_display.toFixed(2))
  const sgst_amt_total = cgst_amt_total

  const purchase_cost_total = Number((taxable_base + cgst_amt_total + sgst_amt_total).toFixed(2))
  const purchase_cost_display = quantity > 0 ? purchase_cost_total / quantity : purchase_cost_total

  const sellingTaxRate = parseFloat(item.selling_tax_rate) || 0
  const sellingCgstPct = sellingTaxRate / 2
  const taxInclusive = item.tax_inclusive !== false
  const sellingDisc = parseFloat(item.selling_discount) || 0

  // ── MRP splitting based on packing and units: user enters total_mrp or pack_mrp, derived to single med MRP ──
  let unitMrp = parseFloat(item.mrp) || 0
  if (editedField === "total_mrp") {
    const rawTotalMrp = parseFloat(item.total_mrp) || 0
    unitMrp = quantity > 0 ? rawTotalMrp / quantity : (packing > 0 && unit > 0 ? rawTotalMrp / (packing * unit) : rawTotalMrp)
  } else if (editedField === "pack_mrp") {
    const rawPackMrp = parseFloat(item.pack_mrp) || 0
    unitMrp = packing > 0 ? rawPackMrp / packing : rawPackMrp
  } else if (editedField === "mrp") {
    unitMrp = parseFloat(item.mrp) || 0
  } else if (editedField === "unit_mrp") {
    unitMrp = parseFloat(item.unit_mrp) || 0
  } else if (editedField === "packing" || editedField === "unit") {
    if (item.pack_mrp && parseFloat(item.pack_mrp) > 0) {
      unitMrp = packing > 0 ? parseFloat(item.pack_mrp) / packing : parseFloat(item.pack_mrp)
    } else if (item.total_mrp && parseFloat(item.total_mrp) > 0) {
      unitMrp = quantity > 0 ? parseFloat(item.total_mrp) / quantity : 0
    } else {
      unitMrp = parseFloat(item.unit_mrp || item.mrp) || 0
    }
  } else {
    // Default / loading: derive unit_mrp from pack_mrp or total_mrp if available
    const packMrpVal = parseFloat(item.pack_mrp) || 0
    const totalMrpVal = parseFloat(item.total_mrp) || 0
    if (packMrpVal > 0 && packing > 0) {
      unitMrp = packMrpVal / packing
    } else if (totalMrpVal > 0 && quantity > 0) {
      unitMrp = totalMrpVal / quantity
    } else {
      unitMrp = parseFloat(item.unit_mrp) || parseFloat(item.mrp) || 0
    }
  }
  const finalPackMrp = packing > 0 ? (unitMrp * packing).toFixed(4) : (unitMrp > 0 ? unitMrp.toFixed(4) : "")
  const finalTotalMrp = quantity > 0 ? (unitMrp * quantity).toFixed(2) : (unit > 0 ? (unitMrp * (packing || 1) * unit).toFixed(2) : "")

  let selling_price = taxInclusive && sellingTaxRate > 0
    ? unitMrp / (1 + sellingTaxRate / 100)
    : unitMrp

  selling_price = selling_price * (1 - sellingDisc / 100)

  const selling_cgst_amt = selling_price * (sellingCgstPct / 100)
  const selling_sgst_amt = selling_price * (sellingCgstPct / 100)

  // ── Calculate Free Quantity & Total Stock ──
  const freePackVal = parseFloat(item.free_pack) || 0
  let freeVal = parseFloat(item.free) || 0

  if (editedField === "free_pack") {
    // When free_pack is entered, calculate and display directly in free
    freeVal = packing > 1 ? freePackVal * packing : freePackVal
  } else if (editedField === "packing") {
    // When packing changes, if free_pack exists, re-calculate free directly
    if (freePackVal > 0) {
      freeVal = packing > 1 ? freePackVal * packing : freePackVal
    }
  } else if (editedField === "free") {
    // User directly edited free
    freeVal = parseFloat(item.free) || 0
  } else {
    // Default / loading
    if (freePackVal > 0) {
      freeVal = packing > 1 ? freePackVal * packing : freePackVal
    } else if (freeVal > 0 && packing > 1 && item.free_qty && parseFloat(item.free_qty) > freeVal) {
      // Historical item where free was packs and free_qty was units
      item.free_pack = String(freeVal)
      freeVal = parseFloat(item.free_qty)
    }
  }

  const freeFinal = freeVal > 0 ? (Number.isInteger(freeVal) ? String(freeVal) : String(Number(freeVal.toFixed(2)))) : "0"
  const totalStock = quantity + (parseFloat(freeFinal) || 0)

  return {
    ...item,
    _priceSource: priceSource,
    quantity: String(quantity),
    free_pack: item.free_pack !== undefined ? String(item.free_pack) : "",
    free: freeFinal,
    free_qty: freeFinal,
    total_stock: String(totalStock),
    packing_price: finalPackingPrice,
    item_value: finalItemValue,
    unit_price: finalUnitPrice,
    cgst_percent: cgst_pct.toFixed(2),
    sgst_percent: cgst_pct.toFixed(2),
    cgst_amt: cgst_amt_total.toFixed(2),
    sgst_amt: sgst_amt_total.toFixed(2),
    cgst_amt_display: cgst_amt_display.toFixed(3),
    sgst_amt_display: sgst_amt_display.toFixed(3),
    purchase_discount_amt: disc_amt.toFixed(2),
    purchase_cost: purchase_cost_total.toFixed(3),
    purchase_cost_display: purchase_cost_display.toFixed(3),
    selling_tax_label: item.selling_tax_label || item.purchase_tax_label,
    selling_tax_rate: item.selling_tax_rate || item.purchase_tax_rate,
    selling_cgst_percent: sellingCgstPct.toFixed(2),
    selling_sgst_percent: sellingCgstPct.toFixed(2),
    selling_price: selling_price.toFixed(2),
    selling_cgst_amt: selling_cgst_amt.toFixed(4),
    selling_sgst_amt: selling_sgst_amt.toFixed(4),
    // MRP fields
    total_mrp: editedField === "total_mrp" ? (item.total_mrp ?? "") : (finalTotalMrp ? Number(finalTotalMrp).toString() : ""),
    pack_mrp: editedField === "pack_mrp" ? (item.pack_mrp ?? "") : (finalPackMrp ? Number(parseFloat(finalPackMrp).toFixed(2)).toString() : ""),
    unit_mrp: unitMrp > 0 ? Number(unitMrp.toFixed(4)).toString() : "",
    mrp: unitMrp > 0 ? Number(unitMrp.toFixed(4)).toString() : "",
  }
}

function isExpiryTooShort(month, year) {
  if (!month || !year) return false
  const expDate = new Date(parseInt(year), parseInt(month) - 1, 1)
  const sixMonthsLater = new Date()
  sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6)
  return expDate <= sixMonthsLater
}

/* ─── OCR Modal Component ────────────────────────────────────────────────── */
const OcrModal = ({ isOpen, initialMode = "upload", onClose, onOcrResult, disabled }) => {
  const [ocrMode, setOcrMode] = useState(initialMode || "upload")
  const [dragging, setDragging] = useState(false)
  const [previewSrc, setPreviewSrc] = useState(null)
  const [ocrFile, setOcrFile] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [camActive, setCamActive] = useState(false)
  const [camError, setCamError] = useState("")
  const [captured, setCaptured] = useState(null)
  const [ocrStatus, setOcrStatus] = useState(null)
  const [ocrMsg, setOcrMsg] = useState("")
  const [warnings, setWarnings] = useState([])

  const fileInputRef = useRef(null)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    setCamActive(false)
  }, [])

  const startCamera = useCallback(async () => {
    setCamError("")
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        const playPromise = videoRef.current.play()
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.warn("Camera auto-play was interrupted or prevented:", error)
          })
        }
      }
      setCamActive(true)
    } catch (err) {
      setCamError("Camera access denied or not available on this device.")
    }
  }, [])

  // Sync mode and state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setOcrMode(initialMode || "upload")
      setOcrFile(null)
      setPreviewSrc(null)
      setCaptured(null)
      setOcrStatus(null)
      setOcrMsg("")
      setWarnings([])
    } else {
      stopCamera()
    }
  }, [isOpen, initialMode, stopCamera])

  // Camera start/stop based on mode when open
  useEffect(() => {
    if (!isOpen) return
    if (ocrMode === "camera" && !captured) {
      startCamera()
    } else {
      stopCamera()
    }
    return () => stopCamera()
  }, [isOpen, ocrMode, captured, startCamera, stopCamera])

  const handleClose = useCallback(() => {
    stopCamera()
    onClose()
  }, [stopCamera, onClose])

  const captureFrame = useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext("2d")
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    canvas.toBlob(blob => {
      if (!blob) { toast.error("Could not capture frame"); return }
      const url = URL.createObjectURL(blob)
      setCaptured(blob)
      setPreviewSrc(url)
      setOcrFile(new File([blob], "camera_capture.png", { type: "image/png" }))
      stopCamera()
    }, "image/png", 0.95)
  }, [stopCamera])

  const retakePhoto = () => {
    setCaptured(null)
    setPreviewSrc(null)
    setOcrFile(null)
    setOcrStatus(null)
    setOcrMsg("")
    setWarnings([])
    startCamera()
  }

  const handleFileSelect = (file) => {
    if (!file) return
    const allowed = ["image/jpeg", "image/png", "image/jpg", "image/webp", "application/pdf"]
    if (!allowed.includes(file.type)) {
      toast.error("Unsupported file type. Use JPG, PNG, WEBP or PDF.")
      return
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error("File too large — max 15 MB.")
      return
    }
    setOcrFile(file)
    setOcrStatus(null); setOcrMsg(""); setWarnings([])
    if (file.type !== "application/pdf") {
      setPreviewSrc(URL.createObjectURL(file))
    } else {
      setPreviewSrc(null)
    }
  }

  const onDrop = (e) => {
    e.preventDefault(); setDragging(false)
    const file = e.dataTransfer.files?.[0]
    handleFileSelect(file)
  }

  const runOcr = async () => {
    if (!ocrFile) { toast.error("No file selected or captured."); return }
    setScanning(true); setOcrStatus(null); setOcrMsg(""); setWarnings([])
    try {
      const formData = new FormData()
      formData.append("file", ocrFile)

      const res = await fetch(`${baseUrl}grn-ocr/`, {
        method: "POST",
        body: formData,
      })

      const json = await res.json()

      if (!res.ok || !json.success) {
        setOcrStatus("error")
        setOcrMsg(json.error || "OCR scan failed. Try a clearer image.")
        return
      }

      const warns = json.warnings || []
      setWarnings(warns)
      setOcrStatus("success")
      setOcrMsg(
        `OCR complete — ${json.data?.items?.length || 0} item(s) detected.` +
        (warns.length ? " See warnings below." : "")
      )
      toast.success(`OCR scan successful! ${json.data?.items?.length || 0} items extracted.`)
      onOcrResult(json.data)
      setTimeout(() => {
        handleClose()
      }, 700)
    } catch (err) {
      setOcrStatus("error")
      setOcrMsg("Network error while scanning. Please try again.")
    } finally {
      setScanning(false)
    }
  }

  const resetOcr = () => {
    setOcrFile(null); setPreviewSrc(null); setCaptured(null)
    setOcrStatus(null); setOcrMsg(""); setWarnings([])
    if (ocrMode === "camera") retakePhoto()
  }

  if (!isOpen || disabled) return null

  return (
    <OcrModalOverlay onClick={handleClose}>
      <OcrModalBox onClick={e => e.stopPropagation()}>
        <OcrModalHeader>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "1.05rem", fontWeight: 700, color: colors.primary }}>
              <ScanLine size={19} />
              <span>Auto-Fill via OCR Scan</span>
            </div>
            <div style={{ fontSize: "0.78rem", color: colors.textMuted, marginTop: 4 }}>
              Upload or scan a hard copy invoice to auto-fill fields (you can edit everything after)
            </div>
          </div>
          <OcrModalCloseBtn type="button" onClick={handleClose} title="Close">
            <X size={20} />
          </OcrModalCloseBtn>
        </OcrModalHeader>

        <OcrMethodRow>
          <OcrMethodBtn
            active={ocrMode === "upload"}
            onClick={() => { setOcrMode("upload"); resetOcr(); }}
            type="button"
          >
            <Upload size={14} /> Upload Document
          </OcrMethodBtn>
          <OcrMethodBtn
            active={ocrMode === "camera"}
            onClick={() => { setOcrMode("camera"); resetOcr(); }}
            type="button"
          >
            <Camera size={14} /> Use Camera
          </OcrMethodBtn>
        </OcrMethodRow>

        {ocrMode === "upload" && (
          <div>
            {!ocrFile ? (
              <DropZone
                dragging={dragging}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
              >
                <Upload size={32} color={dragging ? colors.primary : "#94a3b8"} />
                <DropZoneText>
                  <strong>Click to upload</strong> or drag &amp; drop<br />
                  <span style={{ fontSize: "0.75rem" }}>JPG, PNG, WEBP, PDF — max 15 MB</span>
                </DropZoneText>
              </DropZone>
            ) : (
              <div>
                {previewSrc && (
                  <div style={{ marginBottom: 8, textAlign: "center" }}>
                    <PreviewImg src={previewSrc} alt="Invoice preview" />
                  </div>
                )}
                {!previewSrc && ocrFile && (
                  <div style={{ padding: "12px", background: "#f8fafc", borderRadius: 6, border: "1px solid #e2e8f0", fontSize: "0.84rem", color: "#334155" }}>
                    📄 <strong>{ocrFile.name}</strong> ({(ocrFile.size / 1024).toFixed(0)} KB)
                  </div>
                )}
              </div>
            )}
            <input
              ref={fileInputRef} type="file"
              accept="image/jpeg,image/png,image/jpg,image/webp,application/pdf"
              style={{ display: "none" }}
              onChange={e => handleFileSelect(e.target.files?.[0])}
            />
          </div>
        )}

        {ocrMode === "camera" && (
          <div>
            {camError && (
              <OcrWarnBox style={{ marginBottom: 8 }}>
                <AlertCircle size={13} style={{ verticalAlign: "middle", marginRight: 4 }} />{camError}
              </OcrWarnBox>
            )}
            {!captured && (
              <CameraBox>
                <CameraVideo ref={videoRef} autoPlay playsInline muted />
                <div style={{
                  position: "absolute", bottom: 0, left: 0, right: 0,
                  background: "rgba(0,0,0,0.5)", padding: "8px",
                  display: "flex", justifyContent: "center", gap: 8
                }}>
                  {camActive ? (
                    <Button
                      onClick={captureFrame}
                      style={{ fontSize: "0.8rem", padding: "6px 16px", background: "white", color: colors.primary }}
                      type="button"
                    >
                      <Camera size={13} />&nbsp;Capture Photo
                    </Button>
                  ) : (
                    <Button
                      onClick={startCamera}
                      style={{ fontSize: "0.8rem", padding: "6px 16px" }}
                      type="button"
                    >
                      Start Camera
                    </Button>
                  )}
                </div>
              </CameraBox>
            )}
            {captured && previewSrc && (
              <div>
                <PreviewImg src={previewSrc} alt="Captured invoice" />
                <div style={{ marginTop: 8, display: "flex", gap: 6 }}>
                  <Button secondary onClick={retakePhoto} style={{ fontSize: "0.78rem", padding: "5px 12px" }} type="button">
                    <RefreshCw size={12} />&nbsp;Retake Photo
                  </Button>
                </div>
              </div>
            )}
            <CameraCanvas ref={canvasRef} />
          </div>
        )}

        {ocrStatus === "success" && (
          <OcrSuccessBox style={{ marginTop: 10 }}>
            <CheckCircle size={15} style={{ marginTop: 1, flexShrink: 0 }} />
            <span>{ocrMsg}</span>
          </OcrSuccessBox>
        )}
        {ocrStatus === "error" && (
          <OcrWarnBox style={{ marginTop: 10 }}>
            <AlertCircle size={14} style={{ verticalAlign: "middle", marginRight: 4 }} />{ocrMsg}
          </OcrWarnBox>
        )}
        {warnings.length > 0 && (
          <OcrWarnBox style={{ marginTop: 10 }}>
            <strong>⚠️ Warnings:</strong>
            <ul style={{ margin: "4px 0 0 16px", padding: 0, fontSize: "0.73rem" }}>
              {warnings.map((w, i) => <li key={i}>{w}</li>)}
            </ul>
          </OcrWarnBox>
        )}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 16, paddingTop: 12, borderTop: "1px solid #e2e8f0", flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 8 }}>
            {ocrFile && (
              <Button
                onClick={runOcr}
                disabled={scanning}
                style={{ fontSize: "0.82rem", padding: "8px 18px", background: colors.primary, color: "white" }}
                type="button"
              >
                {scanning
                  ? <><SpinnerSpan />&nbsp; Scanning Invoice…</>
                  : <><ScanLine size={14} />&nbsp; Scan &amp; Auto-Fill</>}
              </Button>
            )}
            {(ocrFile || ocrStatus) && !scanning && (
              <Button secondary onClick={resetOcr} style={{ fontSize: "0.8rem", padding: "7px 14px" }} type="button">
                <X size={13} />&nbsp;Clear
              </Button>
            )}
          </div>

          <Button
            secondary
            onClick={handleClose}
            style={{ fontSize: "0.8rem", padding: "7px 16px", marginLeft: "auto" }}
            type="button"
          >
            Cancel
          </Button>
        </div>

        <div style={{ marginTop: 10, fontSize: "0.71rem", color: colors.textMuted }}>
          💡 After scanning, all fields are populated and fully editable. Review before saving.
        </div>
      </OcrModalBox>
    </OcrModalOverlay>
  )
}
const OcrPanel = OcrModal;


/* ─── Main Component ────────────────────────────────────────────────────── */
const GRNGeneration = () => {
  const { openId: menuOpenId, menuPos, openMenu, closeMenu } = useInvDropMenu();
  const medSearchInputRef = useRef(null);
  const batchInputRef = useRef(null);
  const [vendors, setVendors] = useState([])
  const [medicines, setMedicines] = useState([])
  const [grnList, setGrnList] = useState([])
  const [outlets, setOutlets] = useState([])
  const [grnData, setGrnData] = useState(EMPTY_GRN)
  const [vendorInfo, setVendorInfo] = useState(null)
  const [items, setItems] = useState([])
  const [curItem, setCurItem] = useState(EMPTY_ITEM)
  const [lastStock, setLastStock] = useState(null)
  const [activeTab, setActiveTab] = useState("create")
  const [editDraftNo, setEditDraftNo] = useState("")
  const [editStatus, setEditStatus] = useState("")
  const [search, setSearch] = useState("")
  const [fromDate, setFromDate] = useState(getTodayDateString())
  const [toDate, setToDate] = useState(getTodayDateString())
  const [loading, setLoading] = useState(false)
  const [ocrApplied, setOcrApplied] = useState(false)
  const [ocrModalOpen, setOcrModalOpen] = useState(false)
  const [ocrInitialMode, setOcrInitialMode] = useState("upload")

  const [listPage, setListPage] = useState(1);
  const [listPageSize, setListPageSize] = useState(10);
  const [listTotalCount, setListTotalCount] = useState(0);
  const [listTotalPages, setListTotalPages] = useState(1);

  // ── modal states ──────────────────────────────────────────────────────────
  const [editingItemId, setEditingItemId] = useState(null)
  const [showItemModal, setShowItemModal] = useState(false)
  const [showMrpAlert, setShowMrpAlert] = useState(false)
  const [gstConfirmInfo, setGstConfirmInfo] = useState(null)
  const [duplicateInvoiceInfo, setDuplicateInvoiceInfo] = useState(null)
  const [showEditReasonModal, setShowEditReasonModal] = useState(false)
  const [showAddMedModal, setShowAddMedModal] = useState(false)
  const [savedDraftInfo, setSavedDraftInfo] = useState(null)   // { draftNo }
  // pendingPayload holds the ready-to-send payload while awaiting the reason
  const pendingPayloadRef = useRef(null)

  /* ── Fetchers ── */
  const fetchVendors = useCallback(async () => {
    try {
      const r = await apiRequest(`${baseUrl}vendors/`, "GET");
      const payload = r?.data;
      const list = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : (Array.isArray(payload?.results) ? payload.results : []));
      const sorted = (Array.isArray(list) ? list : []).map(v => ({
        ...v,
        name: v.name ? String(v.name).toUpperCase() : v.name
      })).sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), undefined, { sensitivity: "base" }));
      if (r?.success) setVendors(sorted)
    } catch { }
  }, [])
  const fetchMedicines = useCallback(async () => {
    try {
      const r = await apiRequest(`${baseUrl}pharmacy_items/?page=all&unlimited=true`, "GET");
      const payload = r?.data;
      const list = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : (Array.isArray(payload?.results) ? payload.results : []));
      const sorted = (Array.isArray(list) ? list : []).map(m => ({
        ...m,
        item_name: m.item_name ? String(m.item_name).toUpperCase() : m.item_name,
        item_last_name: m.item_last_name ? String(m.item_last_name).toUpperCase() : m.item_last_name
      })).sort((a, b) => String(a.item_name || "").localeCompare(String(b.item_name || ""), undefined, { sensitivity: "base" }));
      if (r?.success) setMedicines(sorted)
    } catch { }
  }, [])
  const fetchGRNList = useCallback(async (p = listPage, size = listPageSize, q = search, from = fromDate, to = toDate) => {
    try {
      const query = new URLSearchParams({
        page: p,
        page_size: size,
      });
      if (q && q.trim()) query.append("search", q.trim());
      if (from) query.append("from_date", from);
      if (to) query.append("to_date", to);
      const r = await apiRequest(`${baseUrl}grn/?${query.toString()}`, "GET");
      if (r && r.success) {
        const payload = r.data;
        const list = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : (Array.isArray(payload?.results) ? payload.results : []));
        const total = payload?.total_records ?? payload?.count ?? r?.count ?? (Array.isArray(payload) ? payload.length : list.length);
        const pages = payload?.total_pages ?? r?.total_pages ?? Math.max(1, Math.ceil(total / size));
        setGrnList(list);
        setListTotalCount(total);
        setListTotalPages(pages);
        setListPage(payload?.current_page || p);
      }
    } catch { }
  }, [listPage, listPageSize, search, fromDate, toDate])

  const fetchOutlets = useCallback(async () => {
    try {
      const r = await apiRequest(`${baseUrl}get_active_outlets/`, "GET")
      if (r?.success && Array.isArray(r?.data?.data)) {
        setOutlets(r.data.data)
        setGrnData(prev => ({ ...prev, purchase_category: "" }))
      } else {
        setOutlets([])
      }
    } catch (error) {
      console.error("Outlet fetch error:", error)
      setOutlets([])
    }
  }, [])

  useEffect(() => {
    fetchVendors();
    fetchMedicines();
    fetchOutlets();
  }, [fetchVendors, fetchMedicines, fetchOutlets]);

  useEffect(() => {
    if (activeTab === "list") {
      fetchGRNList(listPage, listPageSize, search, fromDate, toDate);
    }
  }, [activeTab, listPage, listPageSize, search, fromDate, toDate, fetchGRNList]);

  const location = useLocation();
  const navigate = useNavigate();
  const incomingEditRef = useRef(false);
  useEffect(() => {
    const incoming = location.state?.editGrn;
    if (incoming && !incomingEditRef.current) {
      incomingEditRef.current = true;
      handleEdit(incoming);
      navigate(location.pathname, { replace: true, state: {} });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  useEffect(() => {
    if (grnData.vendor_id && vendors.length > 0 && !vendorInfo) {
      const matched = vendors.find(x => String(x.vendor_id) === String(grnData.vendor_id));
      if (matched) setVendorInfo(matched);
    }
  }, [vendors, grnData.vendor_id, vendorInfo]);

  const fetchLastStock = useCallback(async (item_id) => {
    if (!item_id) { setLastStock(null); return }
    try {
      const r = await apiRequest(`${baseUrl}pharmacy_stock_history/?item_id=${item_id}`, "GET")
      const list = Array.isArray(r?.data?.data) ? r.data.data
        : Array.isArray(r?.data) ? r.data : []
      setLastStock(list.length > 0 ? list[0] : null)
    } catch {
      setLastStock(null)
    }
  }, [])

  /* ── Derived ── */
  const isEdit = !!editDraftNo
  const isVerified = isEdit && (editStatus || "Draft").toLowerCase() !== "draft"
  const isItemEntryEnabled =
    !!grnData.invoice_no?.trim() &&
    !!grnData.purchase_category?.trim() &&
    !!grnData.vendor_id

  const selectedVendorName = String(
    vendorInfo?.name ||
    grnData.vendor_name ||
    vendors.find(x => String(x.vendor_id) === String(grnData.vendor_id))?.name ||
    ""
  ).trim().toUpperCase()
  const isRemarksMandatory =
    String(grnData.purchase_category || "").trim().toUpperCase() === "DRUG PURCHASE" &&
    selectedVendorName.includes("OPENING STOCK")

  const expiryTooShort = isExpiryTooShort(curItem.expiry_month, curItem.expiry_year)

  /* ── GRN totals recalc ── */
  useEffect(() => {
    if (items.length === 0) {
      setGrnData(p => ({
        ...p, taxable_amount: "0.00", non_taxable_amount: "0.00", cgst: "0.00", sgst: "0.00",
        tax_paid_to_supplier: "0.00", total_discount: "0.00", round_amount: "0.00", total_amount: "0.00", net_invoice_amount: "0.00"
      }))
      return
    }
    const t = items.reduce((a, i) => {
      a.tax += parseFloat(i.item_value) || 0
      a.cgst += parseFloat(i.cgst_amt) || 0
      a.sgst += parseFloat(i.sgst_amt) || 0
      a.disc += parseFloat(i.purchase_discount_amt) || 0
      a.tot += parseFloat(i.purchase_cost) || 0
      return a
    }, { tax: 0, cgst: 0, sgst: 0, disc: 0, tot: 0 })
    const totRounded = Number(t.tot.toFixed(2))
    setGrnData(p => {
      const userRound = parseFloat(p.round_amount) || 0
      return {
        ...p,
        taxable_amount: t.tax.toFixed(2),
        non_taxable_amount: t.tax.toFixed(2),
        cgst: t.cgst.toFixed(2),
        sgst: t.sgst.toFixed(2),
        tax_paid_to_supplier: (t.cgst + t.sgst).toFixed(2),
        total_discount: t.disc.toFixed(2),
        total_amount: totRounded.toFixed(2),
        net_invoice_amount: (totRounded + userRound).toFixed(2),
      }
    })
  }, [items])

  useEffect(() => {
    const tot = parseFloat(grnData.total_amount) || 0
    const round = parseFloat(grnData.round_amount) || 0
    setGrnData(p => ({ ...p, net_invoice_amount: (tot + round).toFixed(2) }))
  }, [grnData.round_amount]) // eslint-disable-line

  /* ── OCR result handler ── */
  const handleOcrResult = useCallback((data) => {
    if (!data) return

    setGrnData(prev => {
      const updated = { ...prev }
      if (data.invoice_no) updated.invoice_no = data.invoice_no
      if (data.invoice_date) updated.invoice_date = data.invoice_date.split("T")[0]
      if (data.payment_mode) updated.payment_mode = data.payment_mode
      if (data.taxable_amount && parseFloat(data.taxable_amount) > 0)
        updated.taxable_amount = parseFloat(data.taxable_amount).toFixed(2)
      if (data.cgst && parseFloat(data.cgst) > 0)
        updated.cgst = parseFloat(data.cgst).toFixed(2)
      if (data.sgst && parseFloat(data.sgst) > 0)
        updated.sgst = parseFloat(data.sgst).toFixed(2)
      if (data.total_discount && parseFloat(data.total_discount) > 0)
        updated.total_discount = parseFloat(data.total_discount).toFixed(2)
      if (data.total_amount && parseFloat(data.total_amount) > 0)
        updated.total_amount = parseFloat(data.total_amount).toFixed(2)
      if (data.net_invoice_amount && parseFloat(data.net_invoice_amount) > 0)
        updated.net_invoice_amount = parseFloat(data.net_invoice_amount).toFixed(2)
      return updated
    })

    if (data.vendor_name) {
      const nameLower = data.vendor_name.toLowerCase()
      const matched = vendors.find(v =>
        (v.name || "").toLowerCase().includes(nameLower) ||
        nameLower.includes((v.name || "").toLowerCase())
      )
      if (matched) {
        setVendorInfo(matched)
        setGrnData(prev => ({ ...prev, vendor_id: String(matched.vendor_id) }))
        toast.info(`Vendor matched: ${matched.name}`)
      } else {
        toast.warn(`Vendor "${data.vendor_name}" not found in list — please select manually.`)
      }
    }

    if (Array.isArray(data.items) && data.items.length > 0) {
      const ocrItems = data.items.map(it => {
        const nameLower = (it.name || "").toLowerCase()
        const matched = medicines.find(m =>
          `${m.item_name} ${m.item_last_name || ""}`.toLowerCase().includes(nameLower) ||
          nameLower.includes(m.item_name?.toLowerCase() || "")
        )
        const resolved = matched
          ? { ...it, item_id: matched.item_id, name: `${matched.item_name} ${matched.item_last_name || ""}`.trim(), hsn: matched.hsn || it.hsn }
          : it

        const withPacking = {
          ...resolved,
          packing: resolved.packing || "1",
          unit: resolved.unit || resolved.quantity || "1",
        }
        return recalcItem({ ...EMPTY_ITEM, ...withPacking, id: Date.now() + Math.random(), _fromOcr: true })
      })

      setItems(prev => [...prev, ...ocrItems])
      toast.success(`${ocrItems.length} item(s) added from OCR — please review and edit as needed.`)
    }

    setOcrApplied(true)
  }, [vendors, medicines])

  /* ── Handlers ── */
  const checkDuplicateInvoice = async (invVal, vendorVal) => {
    const inv = String(invVal || "").trim()
    const vid = String(vendorVal || "").trim()
    if (!inv || !vid || isEdit) return null
    try {
      const checkRes = await apiRequest(
        `${baseUrl}check-grn-invoice/?invoice_no=${encodeURIComponent(inv)}&vendor_id=${encodeURIComponent(vid)}&draft_number=${editDraftNo || ""}`,
        "GET"
      )
      const chk = checkRes?.data || checkRes
      if (chk?.exists && chk?.grn) {
        return chk.grn
      }
    } catch { }
    return null
  }

  const handleVendorChange = async (e) => {
    if (isVerified) return
    const raw = e.target.value
    const v = vendors.find(x => String(x.vendor_id) === String(raw)) || null
    setVendorInfo(v)
    setGrnData(p => ({ ...p, vendor_id: raw, vendor_name: v?.name || "" }))
    if (raw && grnData.invoice_no) {
      const dup = await checkDuplicateInvoice(grnData.invoice_no, raw)
      if (dup) setDuplicateInvoiceInfo(dup)
    }
  }

  const handleGrnChange = (e) => {
    if (isVerified) return
    const { name, value } = e.target
    setGrnData(p => {
      const next = { ...p, [name]: value }
      if (name === "purchase_category" && String(value || "").trim().toUpperCase() !== "DRUG PURCHASE") {
        next.payment_mode = "CHEQUE"
      }
      return next
    })
  }

  const medicineOptions = useMemo(() => {
    const base = medicines.map((m) => ({
      value: String(m.item_id),
      label: `${String(m.item_name || "").toUpperCase()} ${String(m.item_last_name || "").toUpperCase()}`.trim(),
      sub: `HSN:${m.hsn || "—"}`,
    }))
    if (curItem.item_id && !medicines.some((m) => String(m.item_id) === String(curItem.item_id))) {
      base.unshift({
        value: String(curItem.item_id),
        label: String(curItem.name || "").toUpperCase(),
        sub: `HSN:${curItem.hsn || "—"}`,
      })
    }
    return base
  }, [medicines, curItem.item_id, curItem.name, curItem.hsn])

  const selectMedicine = (med) => {
    if (isVerified) return
    const fullName = `${med.item_name} ${med.item_last_name || ""}`.trim()
    // Reset MRP fields when switching medicine so user enters fresh pack_mrp
    setCurItem(p => recalcItem({ ...p, name: fullName, item_id: med.item_id, hsn: med.hsn || "", pack_mrp: "", mrp: "", unit_mrp: "" }))
    fetchLastStock(med.item_id)
    setTimeout(() => {
      batchInputRef.current?.focus()
    }, 40)
  }

  const handleMedicineChange = (e) => {
    if (isVerified) return
    const raw = e.target.value
    if (!raw) {
      setCurItem(p => recalcItem({ ...p, name: "", item_id: "", hsn: "" }))
      setLastStock(null)
      return
    }
    const med = medicines.find(m => String(m.item_id) === String(raw))
    if (med) {
      selectMedicine(med)
    }
  }

  const handleItemChange = (e) => {
    if (isVerified) return
    const { name, value, type, checked } = e.target
    let u = { ...curItem, [name]: type === "checkbox" ? checked : value }
    if (name === "purchase_tax_label") {
      const f = TAX_RATES.find(t => t.label === value)
      const rateVal = f ? f.rate : 0
      u.purchase_tax_rate = String(rateVal)
      u.selling_tax_label = value
      u.selling_tax_rate = String(rateVal)
      if (rateVal !== 5) {
        setGstConfirmInfo({ field: "purchase_tax_label", rateField: "purchase_tax_rate", label: value, rate: rateVal, taxType: "Purchase Tax" })
      }
    }
    if (name === "selling_tax_label") {
      const f = TAX_RATES.find(t => t.label === value)
      const rateVal = f ? f.rate : 0
      u.selling_tax_rate = String(rateVal)
      if (rateVal !== 5) {
        setGstConfirmInfo({ field: "selling_tax_label", rateField: "selling_tax_rate", label: value, rate: rateVal, taxType: "Selling Tax" })
      }
    }
    if (name === "expiry_month") { u.expiry = value && u.expiry_year ? `${value}/${u.expiry_year}` : "" }
    if (name === "expiry_year") { u.expiry = u.expiry_month && value ? `${u.expiry_month}/${value}` : "" }
    setCurItem(recalcItem(u, name))
  }

  const isMrpLessThanCost = useMemo(() => {
    const unitMrp = parseFloat(curItem.mrp || curItem.unit_mrp || 0)
    const unitCost = parseFloat(curItem.purchase_cost_display || curItem.purchase_cost || 0)
    return unitMrp > 0 && unitCost > 0 && unitMrp <= unitCost
  }, [curItem.mrp, curItem.unit_mrp, curItem.purchase_cost_display, curItem.purchase_cost])

  const isItemFormValid = useMemo(() => {
    if (!curItem.name || !curItem.item_id) return false
    if (!curItem.batch?.trim()) return false
    if (!curItem.expiry_month || !curItem.expiry_year) return false
    if (isExpiryTooShort(curItem.expiry_month, curItem.expiry_year)) return false
    if (!(parseFloat(curItem.packing) > 0)) return false
    if (!(parseFloat(curItem.unit) > 0)) return false
    if (!(parseFloat(curItem.packing_price) > 0 || parseFloat(curItem.item_value) > 0)) return false
    if (!(parseFloat(curItem.pack_mrp) > 0 || parseFloat(curItem.total_mrp) > 0 || parseFloat(curItem.mrp) > 0)) return false

    // Condition 1: Purchase Cost < unit MRP (MRP should be strictly greater)
    const unitMrp = parseFloat(curItem.mrp || curItem.unit_mrp || 0)
    const unitCost = parseFloat(curItem.purchase_cost_display || curItem.purchase_cost || 0)
    if (unitMrp <= unitCost) return false

    return true
  }, [curItem, expiryTooShort])

  const handleMrpBlur = () => {
    const unitMrp = parseFloat(curItem.mrp || curItem.unit_mrp || 0)
    const unitCost = parseFloat(curItem.purchase_cost_display || curItem.purchase_cost || 0)
    if (unitMrp > 0 && unitCost > 0 && unitMrp <= unitCost) {
      setShowMrpAlert(true)
    }
  }

  const validateCurItem = () => {
    if (!curItem.name) { toast.error("Select a medicine"); return false }
    if (!curItem.batch?.trim()) { toast.error("Batch number is required"); return false }
    if (!curItem.expiry_month || !curItem.expiry_year) { toast.error("Expiry Month and Year are mandatory"); return false }
    if (expiryTooShort) { toast.error("Expiry is too short — items expiring within 6 months cannot be added"); return false }
    if (!curItem.packing || parseFloat(curItem.packing) <= 0) { toast.error("Packing is mandatory and must be greater than 0"); return false }
    if (!curItem.unit || parseFloat(curItem.unit) <= 0) { toast.error("No. of Units is mandatory and must be greater than 0"); return false }
    if (!curItem.packing_price || parseFloat(curItem.packing_price) <= 0) { toast.error("Packing Price is mandatory and must be greater than 0"); return false }
    if ((!curItem.pack_mrp || parseFloat(curItem.pack_mrp) <= 0) && (!curItem.total_mrp || parseFloat(curItem.total_mrp) <= 0) && (!curItem.mrp || parseFloat(curItem.mrp) <= 0)) {
      toast.error("MRP is mandatory and must be greater than 0"); return false
    }
    const unitMrp = parseFloat(curItem.mrp || curItem.unit_mrp || 0)
    const unitCost = parseFloat(curItem.purchase_cost_display || curItem.purchase_cost || 0)
    if (unitMrp <= unitCost) {
      setShowMrpAlert(true)
      return false
    }
    return true
  }

  const addItem = () => {
    if (isVerified) return
    if (!validateCurItem()) return
    setItems(p => [...p, { ...curItem, id: Date.now() + Math.random() }])
    toast.success(`Item "${curItem.name}" added to GRN`)
    setCurItem(EMPTY_ITEM); setLastStock(null); setTimeout(() => medSearchInputRef.current?.querySelector("input")?.focus(), 50);
  }

  const handleEditItem = (it) => {
    if (isVerified) return
    setEditingItemId(it.id)
    setCurItem({ ...it, _priceSource: it._priceSource || "packing_price" })
    fetchLastStock(it.item_id)
    setShowItemModal(true)
  }

  const cancelEditItem = () => {
    setEditingItemId(null)
    setCurItem(EMPTY_ITEM)
    setLastStock(null)
    setShowItemModal(false)
  }

  const saveEditItem = () => {
    if (isVerified) return
    if (!validateCurItem()) return

    setItems(p => p.map(item => item.id === editingItemId ? { ...curItem, id: editingItemId } : item))
    setEditingItemId(null)
    setCurItem(EMPTY_ITEM)
    setLastStock(null)
    setShowItemModal(false)
    toast.success("Item updated in GRN")
  }

  const parseItems = (raw) => {
    let list = []
    if (!raw) return []
    if (Array.isArray(raw)) list = raw
    else if (typeof raw === "string") {
      try {
        const p = JSON.parse(raw)
        list = Array.isArray(p) ? p : (Array.isArray(p?.data) ? p.data : [])
      } catch {
        return []
      }
    }
    return list.map(it => {
      const pack = parseFloat(it.packing) || 1
      const free = parseFloat(it.free) || 0
      const freeQty = parseFloat(it.free_qty) || 0
      let freePack = it.free_pack || ""
      if (!freePack && pack > 1 && free > 0) {
        if (freeQty > free) {
          freePack = String(free)
        }
      }
      // Restore pack_mrp: if unit_mrp stored, derive pack_mrp = unit_mrp × packing
      // If pack_mrp already stored, use it; otherwise derive from mrp × packing
      let packMrp = it.pack_mrp || ""
      if (!packMrp && it.mrp && pack > 1) {
        packMrp = (parseFloat(it.mrp) * pack).toFixed(4)
      } else if (!packMrp && it.mrp) {
        packMrp = it.mrp
      }
      return recalcItem({ ...it, free_pack: freePack, pack_mrp: packMrp })
    })
  }

  const removeItem = (id) => {
    if (isVerified) return
    if (editingItemId === id) cancelEditItem()
    setItems(p => p.filter(i => i.id !== id))
  }

  const updateItem = (id, field, value) => {
    setItems(prev => prev.map(it => {
      if (it.id !== id) return it
      const updated = { ...it, [field]: value }
      return recalcItem(updated, field)
    }))
  }

  /* ─── buildPayload (shared between first save and reason-confirmed save) ─── */
  const buildPayload = () => {
    const toDateTime = (d) => d ? (d.includes("T") ? d : `${d}T00:00:00`) : d
    return {
      ...grnData,
      vendor_name: vendorInfo?.name || grnData.vendor_name || "",
      grn_type: "INVOICE",
      status: "Draft",
      date: toDateTime(grnData.date),
      invoice_date: toDateTime(grnData.invoice_date),
      grn_number: "",
      draft_number: isEdit ? editDraftNo : undefined,
      items: JSON.stringify(items.map(({ _useUnitPrice, _priceSource, ...rest }) => rest)),
      payment_status: JSON.stringify([{
        status: "Not Paid", amount_paid: 0.0,
        pending_amount: parseFloat(grnData.net_invoice_amount),
        payment_method: null, payment_details: null, paid_by: null,
      }]),
    }
  }

  /* ─── Actual API call (used both on first save and after reason confirmed) ─── */
  const submitGRN = async (payload) => {
    const url = isEdit ? `${baseUrl}grn/${editDraftNo}/` : `${baseUrl}grn/`
    const method = isEdit ? "PUT" : "POST"

    setLoading(true)
    try {
      const r = await apiRequest(url, method, payload)
      if (r.success) {
        const resData = r.data?.data || r.data || {}
        const draftNo = resData.draft_number || resData.draftNo || r.data?.draft_number || editDraftNo || ""
        if (!isEdit) {
          // New draft saved — show success modal; form will reset when modal is closed
          setSavedDraftInfo({ draftNo })
          toast.success(`Draft saved: ${draftNo}`)
        } else {
          toast.success(`GRN updated (${draftNo})`)
          // Refresh edit audit fields from the response
          if (resData.edited_by) setGrnData(p => ({ ...p, edited_by: resData.edited_by }))
          if (resData.edited_date) setGrnData(p => ({ ...p, edited_date: resData.edited_date }))
          if (resData.edited_reason) setGrnData(p => ({ ...p, edited_reason: resData.edited_reason }))
        }
        fetchGRNList()
      } else {
        if (r.already_exists || r.data?.already_exists) {
          setDuplicateInvoiceInfo({
            invoice_no: grnData.invoice_no,
            grn_number: r.existing_grn || r.data?.existing_grn || "",
            vendor_name: r.vendor_name || r.data?.vendor_name || "",
            status: "Existing"
          })
        }
        toast.error(r.error || "Failed to save GRN")
      }
    } catch { toast.error("Network error") } finally { setLoading(false) }
  }

  const handleInvoiceBlur = async () => {
    const inv = String(grnData.invoice_no || "").trim()
    if (!inv || !grnData.vendor_id || isEdit) return
    const dup = await checkDuplicateInvoice(inv, grnData.vendor_id)
    if (dup) setDuplicateInvoiceInfo(dup)
  }

  /* ── Save / Update Draft ── */
  const saveGRN = async (forced = false) => {
    if (isVerified) { toast.warn("Verified GRN cannot be edited."); return }
    if (!grnData.purchase_category) { toast.error("Purchase Category required"); return }
    if (!grnData.vendor_id) { toast.error("Vendor required"); return }
    if (!grnData.invoice_no || !String(grnData.invoice_no).trim()) { toast.error("Invoice No required"); return }
    if (isRemarksMandatory && (!grnData.remarks || !String(grnData.remarks).trim())) { toast.error("Remarks is mandatory for Drug Purchase with Opening Stock"); return }
    if (items.length === 0) { toast.error("Add at least one item"); return }

    // Check if invoice number is already in DB for the same vendor
    if (!forced && !isEdit) {
      const dup = await checkDuplicateInvoice(grnData.invoice_no, grnData.vendor_id)
      if (dup) {
        setDuplicateInvoiceInfo(dup)
        return
      }
    }

    const payload = buildPayload()
    if (forced) {
      payload.force_save = true
    }

    if (isEdit) {
      // Existing draft — must capture edit reason before submitting
      pendingPayloadRef.current = payload
      setShowEditReasonModal(true)
    } else {
      // Brand-new draft — no reason required
      await submitGRN(payload)
    }
  }

  /* ── Called when user confirms the edit reason modal ── */
  const handleEditReasonConfirm = async (reason) => {
    setShowEditReasonModal(false)
    const payload = {
      ...pendingPayloadRef.current,
      edited_reason: reason,   // backend will set edited_by + edited_date
    }
    pendingPayloadRef.current = null
    await submitGRN(payload)
  }

  /* ── Load GRN for edit / view ── */
  const handleEdit = (grn) => {
    setGrnData({
      purchase_category: grn.purchase_category || "",
      vendor_id: grn.vendor_id || "",
      date: grn.date?.split("T")[0] || todayStr(),
      invoice_no: grn.invoice_no || "",
      invoice_date: grn.invoice_date?.split("T")[0] || todayStr(),
      payment_mode: grn.payment_mode || "CHEQUE",
      grn_type: "INVOICE",
      remarks: grn.remarks || "",
      taxable_amount: grn.taxable_amount || "0.00",
      non_taxable_amount: grn.non_taxable_amount || "0.00",
      cgst: grn.cgst || "0.00",
      sgst: grn.sgst || "0.00",
      igst: grn.igst || "0.00",
      tax_paid_to_supplier: grn.tax_paid_to_supplier || "0.00",
      total_discount: grn.total_discount || "0.00",
      round_amount: grn.round_amount || "0.00",
      total_amount: grn.total_amount || "0.00",
      net_invoice_amount: grn.net_invoice_amount || "0.00",
      grn_number: grn.grn_number || "",
      // ── edit audit fields ──
      edited_by: grn.edited_by_name || grn.edited_by || "",
      edited_date: grn.edited_date || "",
      edited_reason: grn.edited_reason || "",
    })
    setVendorInfo(vendors.find(x => String(x.vendor_id) === String(grn.vendor_id)) || null)
    setItems(parseItems(grn.items))
    setEditDraftNo(grn.draft_number || "")
    setEditStatus(grn.status || "Draft")
    setOcrApplied(false)
    setActiveTab("create")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const resetForm = () => {
    setEditingItemId(null)
    setGrnData(EMPTY_GRN); setItems([]); setCurItem(EMPTY_ITEM)
    setEditDraftNo(""); setEditStatus(""); setVendorInfo(null); setLastStock(null)
    setOcrApplied(false)
    setOcrModalOpen(false)
    setSavedDraftInfo(null)
    pendingPayloadRef.current = null
    setShowEditReasonModal(false)
  }

  /* ── Add medicine done handler ── */
  const handleAddMedDone = async (newMed) => {
    setShowAddMedModal(false)
    await fetchMedicines()
    if (newMed?.item_id) {
      const fullName = `${newMed.item_name || ""} ${newMed.item_last_name || ""}`.trim()
      setCurItem(p => recalcItem({ ...p, name: fullName, item_id: newMed.item_id, hsn: newMed.hsn || "" }))
      fetchLastStock(newMed.item_id)
      toast.success(`Medicine "${fullName}" added and selected!`)
    }
  }

  /* ── Helpers ── */
  const getVendorName = (id) => {
    const v = vendors.find(x => String(x.vendor_id) === String(id))
    return v ? v.name : String(id || "")
  }
  const filtered = grnList.filter(g => {
    const q = search.toLowerCase()
    return g.draft_number?.toLowerCase().includes(q) ||
      g.grn_number?.toLowerCase().includes(q) ||
      getVendorName(g.vendor_id)?.toLowerCase().includes(q) ||
      g.invoice_no?.toLowerCase().includes(q)
  })
  const getVendorAddress = (v) => {
    if (!v) return ""
    return [v.address_line1, v.address_line2, v.city, v.state, v.pincode].filter(Boolean).join(", ")
  }

  const fmtDateTime = (d) => {
    if (!d) return ""
    try {
      return new Date(d).toLocaleString("en-GB", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      })
    } catch { return d }
  }

  const lastPurchasePrice = lastStock ? `₹ ${parseFloat(lastStock.packing_price || 0).toFixed(2)}` : "—"
  const lastPurchaseCost = lastStock
    ? `₹ ${(parseFloat(lastStock.CGST_Amt || 0) + parseFloat(lastStock.SGST_Amt || 0) + parseFloat(lastStock.packing_price || lastStock.mrp || 0)).toFixed(2)}`
    : "—"
  // lastStock.mrp is unit MRP; show it as unit MRP hint
  const lastMRP = lastStock ? `₹ ${parseFloat(lastStock.mrp || 0).toFixed(2)} /unit` : "—"
  const lastSellingPrice = lastStock
    ? `₹ ${parseFloat(lastStock.selling_price || lastStock.mrp || 0).toFixed(2)}`
    : "—"

  /* ─────────────────────────────────────────────────────── RENDER ── */
  return (
    <PageWrapper>
      <Container style={{ maxWidth: "100%", padding: "0 8px", overflowX: "hidden", boxSizing: "border-box", width: "100%" }}>
        <PageHeader>
          <div>
            <PageTitle>🧾 GRN Generation</PageTitle>
            <PageSubtitle>Goods Receipt Note — Pharmacy Purchase</PageSubtitle>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {["create", "list"].map(tab => (
              <Button key={tab} onClick={() => setActiveTab(tab)}
                style={activeTab === tab
                  ? { background: "white", color: colors.primary, padding: "6px 12px", fontSize: "0.8rem" }
                  : { background: "rgba(255,255,255,0.18)", color: "white", border: "1px solid rgba(255,255,255,0.35)", padding: "6px 12px", fontSize: "0.8rem" }}>
                {tab === "create" ? "+ Create GRN" : "📋 GRN List"}
              </Button>
            ))}
          </div>
        </PageHeader>

        <FormContent style={{ padding: "10px 0", width: "100%", boxSizing: "border-box" }}>
          {activeTab === "create" && (
            <>
              {isVerified && (
                <VerifiedBanner>
                  <Lock size={15} />
                  This GRN is <strong>Verified</strong> — editing is not allowed.
                  {grnData.grn_number && <GrnBadge style={{ marginLeft: 6 }}>GRN: {grnData.grn_number}</GrnBadge>}
                </VerifiedBanner>
              )}

              {/* ── NEW: Edit Audit Info Banner ── */}
              {isEdit && !isVerified && grnData.edited_by && (
                <EditInfoBanner>
                  <div>
                    <strong>Last Edited By:</strong> {grnData.edited_by_name || grnData.edited_by}
                    {grnData.edited_date && (
                      <span style={{ marginLeft: 10, fontWeight: 400 }}>
                        on {fmtDateTime(grnData.edited_date)}
                      </span>
                    )}
                  </div>
                  {grnData.edited_reason && (
                    <div><strong>Reason:</strong> {grnData.edited_reason}</div>
                  )}
                </EditInfoBanner>
              )}

              {ocrApplied && !isVerified && (
                <OcrSuccessBox style={{ marginBottom: 12 }}>
                  <CheckCircle size={14} style={{ marginTop: 1, flexShrink: 0 }} />
                  <span>
                    Fields have been pre-filled from OCR scan.
                    <strong> Review and correct all values before saving.</strong>
                    You can fully edit everything below.
                  </span>
                </OcrSuccessBox>
              )}

              {/* ── OCR Modal ── */}
              <OcrModal
                isOpen={ocrModalOpen}
                initialMode={ocrInitialMode}
                onClose={() => setOcrModalOpen(false)}
                onOcrResult={handleOcrResult}
                disabled={isVerified}
              />

              {/* ── Inward Details ── */}
              <Card>
                <CardHeader style={{ justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    📋 Inward Details
                    <span style={{ fontSize: "0.72rem", color: "#64748b", background: "#f1f5f9", border: "1px solid #e2e8f0", padding: "1px 6px", borderRadius: 4, fontWeight: 600 }}>Type: Invoice</span>
                    {ocrApplied && <OcrBadge><ScanLine size={10} />OCR Auto-filled</OcrBadge>}
                    {isEdit && (
                      <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        <DraftBadge>Draft: {editDraftNo}</DraftBadge>
                        {grnData.grn_number && <GrnBadge>GRN: {grnData.grn_number}</GrnBadge>}
                        {editStatus && <StatusBadge status={editStatus}>{editStatus}</StatusBadge>}
                      </span>
                    )}
                  </div>

                  {!isVerified && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
                      <OcrHeaderBtn
                        type="button"
                        onClick={() => { setOcrInitialMode("upload"); setOcrModalOpen(true); }}
                      >
                        <Upload size={13} /> Upload Document
                      </OcrHeaderBtn>
                      <OcrHeaderBtn
                        type="button"
                        $variant="camera"
                        onClick={() => { setOcrInitialMode("camera"); setOcrModalOpen(true); }}
                      >
                        <Camera size={13} /> Upload Camera
                      </OcrHeaderBtn>
                    </div>
                  )}
                </CardHeader>
                <CardBody>
                  {/* Row 1: 4 fields — Purchase Category, Invoice Date, Invoice No, Vendor Selection */}
                  <GridRow cols="repeat(4,1fr)">
                    <InputWrapper style={{ margin: 0 }}>
                      <Lbl>Purchase Category <span style={{ color: "#dc2626" }}>*</span></Lbl>
                      <Select
                        name="purchase_category"
                        value={grnData.purchase_category}
                        onChange={handleGrnChange}
                        disabled={isVerified}
                        style={{ fontSize: "0.8rem" }}
                      >
                        <option value="">-- Select Category --</option>
                        {outlets.map((o, i) => (
                          <option key={o.outlet_code || o.outlet_id || i} value={o.outlet_name || o.outlet || o.name || ""}>
                            {o.outlet_name || o.outlet || o.name || "Unnamed Outlet"}
                          </option>
                        ))}
                      </Select>
                    </InputWrapper>

                    <InputWrapper style={{ margin: 0 }}>
                      <Lbl>
                        Invoice Date
                        {ocrApplied && grnData.invoice_date && <OcrFieldBadge>OCR</OcrFieldBadge>}
                      </Lbl>
                      <Input
                        type="date" name="invoice_date" value={grnData.invoice_date}
                        onChange={handleGrnChange}
                        disabled={isVerified} style={{ fontSize: "0.8rem" }}
                      />
                    </InputWrapper>

                    <InputWrapper style={{ margin: 0 }}>
                      <Lbl>
                        Invoice No <span style={{ color: "#dc2626" }}>*</span>
                        {ocrApplied && grnData.invoice_no && <OcrFieldBadge>OCR</OcrFieldBadge>}
                      </Lbl>
                      <Input name="invoice_no" value={grnData.invoice_no} onChange={handleGrnChange}
                        onBlur={handleInvoiceBlur}
                        disabled={isVerified} placeholder="e.g. INV-52412" style={{ fontSize: "0.8rem" }} />
                    </InputWrapper>

                    <InputWrapper style={{ margin: 0 }}>
                      <Lbl>
                        Vendor <span style={{ color: "#dc2626" }}>*</span>
                        {ocrApplied && grnData.vendor_id && <OcrFieldBadge>OCR</OcrFieldBadge>}
                      </Lbl>
                      <Select name="vendor_id" value={grnData.vendor_id} onChange={handleVendorChange}
                        disabled={isVerified} style={{ fontSize: "0.8rem" }}>
                        <option value="">-- Select Vendor --</option>
                        {vendors.map(v => <option key={v.vendor_id} value={String(v.vendor_id)}>{String(v.name || "").toUpperCase()}</option>)}
                      </Select>
                    </InputWrapper>
                  </GridRow>

                  {/* Row 2: Others — Date, Payment Mode, Supplier Address, Contact Person, Phone */}
                  <GridRow cols="repeat(5,1fr)" style={{ marginBottom: 0 }}>
                    <InputWrapper style={{ margin: 0 }}>
                      <Lbl>Date</Lbl>
                      <ReadOnlyInput
                        type="date" name="date" value={grnData.date}
                        readOnly disabled style={{ fontSize: "0.8rem", background: "#f1f5f9", cursor: "not-allowed" }}
                      />
                    </InputWrapper>

                    <InputWrapper style={{ margin: 0 }}>
                      <Lbl>
                        Payment Mode
                        {ocrApplied && <OcrFieldBadge>OCR</OcrFieldBadge>}
                      </Lbl>
                      <Select
                        name="payment_mode"
                        value={grnData.payment_mode || "CHEQUE"}
                        onChange={handleGrnChange}
                        disabled={String(grnData.purchase_category || "").trim().toUpperCase() !== "DRUG PURCHASE" || isVerified}
                        style={{
                          fontSize: "0.8rem",
                          ...(String(grnData.purchase_category || "").trim().toUpperCase() !== "DRUG PURCHASE" || isVerified
                            ? { background: "#f1f5f9", cursor: "not-allowed", color: colors.textMuted }
                            : {})
                        }}
                      >
                        {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
                      </Select>
                    </InputWrapper>

                    <InputWrapper style={{ margin: 0 }}>
                      <Lbl>Supplier Address</Lbl>
                      <ReadOnlyInput value={getVendorAddress(vendorInfo)} readOnly placeholder="Auto-filled from vendor" style={{ fontSize: "0.8rem" }} />
                    </InputWrapper>

                    <InputWrapper style={{ margin: 0 }}>
                      <Lbl>Contact Person</Lbl>
                      <ReadOnlyInput value={vendorInfo?.contact_person || ""} readOnly placeholder="Auto-filled" style={{ fontSize: "0.8rem" }} />
                    </InputWrapper>

                    <InputWrapper style={{ margin: 0 }}>
                      <Lbl>Phone</Lbl>
                      <ReadOnlyInput value={vendorInfo?.phone || ""} readOnly placeholder="Auto-filled" style={{ fontSize: "0.8rem" }} />
                    </InputWrapper>
                  </GridRow>

                  {/* Right side down of phone: Add Item button */}
                  {!isVerified && (
                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
                      <Button
                        type="button"
                        onClick={() => {
                          if (!grnData.vendor_id) {
                            toast.warn("Please select a vendor first");
                            return;
                          }
                          setEditingItemId(null);
                          setCurItem(EMPTY_ITEM);
                          setShowItemModal(true);
                        }}
                        disabled={!grnData.vendor_id}
                        style={{
                          background: grnData.vendor_id ? colors.primary : "#94a3b8",
                          color: "#ffffff",
                          fontSize: "0.82rem",
                          fontWeight: 600,
                          padding: "8px 20px",
                          borderRadius: 6,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          cursor: grnData.vendor_id ? "pointer" : "not-allowed",
                          border: "none",
                          boxShadow: "0 2px 4px rgba(0,0,0,0.08)"
                        }}
                        title={grnData.vendor_id ? "Add Medicine Item" : "Select vendor first to add items"}
                      >
                        <Plus size={15} /> Add Item
                      </Button>
                    </div>
                  )}
                </CardBody>
              </Card>

              {/* ── Item Entry Modal (GST Purchase) ── */}
              {showItemModal && !isVerified && (
                <GstModalOverlay onClick={() => { if (!editingItemId) setShowItemModal(false); }}>
                  <GstModalBox onClick={e => e.stopPropagation()}>
                    <GstModalHeader>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "1.05rem", fontWeight: 700 }}>
                        <span>GST Purchase</span>
                        {editingItemId && (
                          <span style={{ fontSize: "0.78rem", background: "rgba(255,255,255,0.2)", padding: "2px 8px", borderRadius: 4 }}>
                            Editing Item
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingItemId) cancelEditItem();
                          else setShowItemModal(false);
                        }}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "white",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          padding: 4,
                          borderRadius: 4
                        }}
                        title="Close"
                      >
                        <X size={20} />
                      </button>
                    </GstModalHeader>
                    <GstModalBody>
                      {/* Warning if MRP is <= Purchase Cost */}
                      {isMrpLessThanCost && (
                        <div style={{
                          background: "#fee2e2",
                          border: "1px solid #ef4444",
                          color: "#b91c1c",
                          padding: "8px 14px",
                          borderRadius: 6,
                          fontSize: "0.82rem",
                          fontWeight: 600,
                          marginBottom: 12,
                          display: "flex",
                          alignItems: "center",
                          gap: 8
                        }}>
                          <AlertCircle size={16} />
                          <span>MRP must be greater than purchase cost! Unit MRP (₹{parseFloat(curItem.mrp || curItem.unit_mrp || 0).toFixed(2)}) ≤ Purchase Cost (₹{parseFloat(curItem.purchase_cost_display || curItem.purchase_cost || 0).toFixed(2)})</span>
                        </div>
                      )}

                      <ItemPanel>
                        {/* ── LEFT: Item & Cost Details ── */}
                        <Panel>
                          <PanelTitle>Item &amp; Cost Details</PanelTitle>

                          <GridRow cols="2fr 1fr" style={{ marginBottom: 7 }}>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Medicine Name <span style={{ color: "#dc2626" }}>*</span></Lbl>
                              <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
                                <div ref={medSearchInputRef} style={{ flex: 1, minWidth: 0 }}>
                                  <Select
                                    name="item_id"
                                    value={curItem.item_id ? String(curItem.item_id) : ""}
                                    onChange={handleMedicineChange}
                                    options={medicineOptions}
                                    placeholder={curItem.name || "Search medicine…"}
                                    disabled={isVerified}
                                    style={{ fontSize: "0.8rem" }}
                                  />
                                </div>
                                <button
                                  type="button"
                                  title="Add new medicine to master"
                                  onClick={() => setShowAddMedModal(true)}
                                  disabled={isVerified}
                                  style={{
                                    flexShrink: 0, width: 30, height: 34,
                                    border: "1.5px solid #0d9488", borderRadius: 6,
                                    background: "#0d9488", color: "white",
                                    cursor: isVerified ? "not-allowed" : "pointer",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: "1.1rem", fontWeight: 700, opacity: isVerified ? 0.4 : 1,
                                  }}
                                >
                                  +
                                </button>
                              </div>
                            </InputWrapper>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>HSN Code</Lbl>
                              <CalcInput value={curItem.hsn} readOnly placeholder="Auto-filled" />
                            </InputWrapper>
                          </GridRow>

                          <GridRow cols="1fr 1fr 1fr" style={{ marginBottom: 7 }}>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Batch No. <span style={{ color: "#dc2626" }}>*</span></Lbl>
                              <Input
                                ref={batchInputRef}
                                name="batch" value={curItem.batch} onChange={handleItemChange}
                                placeholder="Required" style={{ fontSize: "0.8rem", borderColor: curItem.name && !curItem.batch ? "#dc2626" : undefined }}
                              />
                              {curItem.name && !curItem.batch && (
                                <ExpiryWarn>Batch is required</ExpiryWarn>
                              )}
                            </InputWrapper>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Exp Month <span style={{ color: "#dc2626" }}>*</span></Lbl>
                              <Select name="expiry_month" value={curItem.expiry_month}
                                onChange={handleItemChange} style={{ fontSize: "0.8rem", borderColor: curItem.name && !curItem.expiry_month ? "#fca5a5" : undefined }}>
                                <option value="">MM</option>
                                {MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                              </Select>
                            </InputWrapper>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Exp Year <span style={{ color: "#dc2626" }}>*</span></Lbl>
                              <Select name="expiry_year" value={curItem.expiry_year}
                                onChange={handleItemChange} style={{ fontSize: "0.8rem", borderColor: curItem.name && !curItem.expiry_year ? "#fca5a5" : undefined }}>
                                <option value="">YYYY</option>
                                {getYears().map(y => <option key={y} value={y}>{y}</option>)}
                              </Select>
                            </InputWrapper>
                          </GridRow>

                          {(curItem.expiry_month || curItem.expiry_year) && (
                            <div style={{ marginBottom: 6, marginTop: -4 }}>
                              <div style={{ fontSize: "0.72rem", color: colors.primary }}>
                                Expiry: <strong>{curItem.expiry_month || "MM"}/{curItem.expiry_year || "YYYY"}</strong>
                              </div>
                              {expiryTooShort && (
                                <ExpiryWarn>⚠️ Expiry is too short (within 6 months) — cannot add this item</ExpiryWarn>
                              )}
                            </div>
                          )}

                          <GridRow cols="repeat(5,1fr)" style={{ marginBottom: 7 }}>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Packing <span style={{ color: "#dc2626" }}>*</span></Lbl>
                              <Input name="packing" value={curItem.packing}
                                onChange={handleItemChange} placeholder="0"
                                style={{ fontSize: "0.8rem", borderColor: curItem.name && !(parseFloat(curItem.packing) > 0) ? "#fca5a5" : undefined }} />
                            </InputWrapper>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>No. of Units <span style={{ color: "#dc2626" }}>*</span></Lbl>
                              <Input name="unit" value={curItem.unit}
                                onChange={handleItemChange} placeholder="0"
                                style={{ fontSize: "0.8rem", borderColor: curItem.name && !(parseFloat(curItem.unit) > 0) ? "#fca5a5" : undefined }} />
                            </InputWrapper>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Qty (auto)</Lbl>
                              <CalcInput value={curItem.quantity} readOnly />
                            </InputWrapper>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Free (Pack)</Lbl>
                              <Input name="free_pack" value={curItem.free_pack || ""}
                                onChange={handleItemChange} placeholder="0" style={{ fontSize: "0.8rem" }} />
                            </InputWrapper>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Free (auto)</Lbl>
                              <CalcInput value={curItem.free} readOnly />
                              {parseFloat(curItem.free || 0) > 0 && (
                                <LastHint style={{ color: "#059669", fontWeight: 600 }}>
                                  Total Stock: {curItem.total_stock}
                                </LastHint>
                              )}
                            </InputWrapper>
                          </GridRow>

                          <GridRow cols="repeat(3,1fr)" style={{ marginBottom: 0 }}>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Item Value ₹</Lbl>
                              <Input name="item_value" value={curItem.item_value}
                                onChange={handleItemChange} placeholder="0.0000" style={{ fontSize: "0.8rem" }} />
                            </InputWrapper>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Packing Price ₹ <span style={{ color: "#dc2626" }}>*</span></Lbl>
                              <Input name="packing_price" value={curItem.packing_price}
                                onChange={handleItemChange} placeholder="0.0000"
                                style={{ fontSize: "0.8rem", borderColor: curItem.name && !(parseFloat(curItem.packing_price) > 0) ? "#fca5a5" : undefined }} />
                              <LastHint>Last Purchase: {lastPurchasePrice}</LastHint>
                            </InputWrapper>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Unit Price ₹</Lbl>
                              <Input name="unit_price" value={curItem.unit_price}
                                onChange={handleItemChange} placeholder="0.0000" style={{ fontSize: "0.8rem" }} />
                            </InputWrapper>
                          </GridRow>

                          <TaxBox>
                            <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#0369a1", marginBottom: 7 }}>PURCHASE TAX</div>
                            <GridRow cols="1.4fr 1fr 1fr" style={{ marginBottom: 7 }}>
                              <InputWrapper style={{ margin: 0 }}>
                                <Lbl>Tax Rate</Lbl>
                                <Select name="purchase_tax_label" value={curItem.purchase_tax_label}
                                  onChange={handleItemChange} style={{ fontSize: "0.8rem" }}>
                                  {TAX_RATES.map(t => <option key={t.label} value={t.label}>{t.label}</option>)}
                                </Select>
                              </InputWrapper>
                              <InputWrapper style={{ margin: 0 }}>
                                <Lbl>CGST ({curItem.cgst_percent}%)</Lbl>
                                <CalcInput value={`₹ ${curItem.cgst_amt_display || curItem.cgst_amt}`} readOnly />
                              </InputWrapper>
                              <InputWrapper style={{ margin: 0 }}>
                                <Lbl>SGST ({curItem.sgst_percent}%)</Lbl>
                                <CalcInput value={`₹ ${curItem.sgst_amt_display || curItem.sgst_amt}`} readOnly />
                              </InputWrapper>
                            </GridRow>
                            <GridRow cols="1fr 1fr" style={{ marginBottom: 4 }}>
                              <InputWrapper style={{ margin: 0 }}>
                                <Lbl>Purchase Discount (%)</Lbl>
                                <Input name="purchase_discount" value={curItem.purchase_discount}
                                  onChange={handleItemChange} placeholder="0" style={{ fontSize: "0.8rem" }} />
                              </InputWrapper>
                              <InputWrapper style={{ margin: 0 }}>
                                <Lbl>Discount Amt (auto)</Lbl>
                                <CalcInput value={`₹ ${curItem.purchase_discount_amt}`} readOnly />
                              </InputWrapper>
                            </GridRow>
                            <CheckRow>
                              <input
                                type="checkbox"
                                name="deduct_discount_for_tax"
                                checked={curItem.deduct_discount_for_tax !== false}
                                onChange={handleItemChange}
                              />
                              Deduct discount for tax calc
                            </CheckRow>
                            <CostBar>
                              <span>Purchase Cost</span>
                              <strong style={{ fontSize: "0.9rem" }}>
                                ₹ {curItem.purchase_cost_display || curItem.purchase_cost}
                              </strong>
                            </CostBar>
                            <LastHint style={{ marginTop: 4 }}>Last Purchase Cost: {lastPurchaseCost}</LastHint>
                          </TaxBox>
                        </Panel>

                        {/* ── RIGHT: Tax & Selling Details ── */}
                        <Panel>
                          <PanelTitle>Tax &amp; Selling Details</PanelTitle>
                          <GridRow cols="repeat(3,1fr)" style={{ marginBottom: 7 }}>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Total MRP ₹</Lbl>
                              <Input name="total_mrp" value={curItem.total_mrp || ""}
                                onChange={handleItemChange}
                                onBlur={handleMrpBlur}
                                placeholder="0.00"
                                style={{ fontSize: "0.8rem" }} />
                            </InputWrapper>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Pack MRP ₹ <span style={{ color: "#dc2626" }}>*</span></Lbl>
                              <Input name="pack_mrp" value={curItem.pack_mrp || ""}
                                onChange={handleItemChange}
                                onBlur={handleMrpBlur}
                                placeholder="0.00"
                                style={{ fontSize: "0.8rem", borderColor: curItem.name && !(parseFloat(curItem.pack_mrp) > 0 || parseFloat(curItem.mrp) > 0) ? "#fca5a5" : undefined }} />
                              <LastHint>Last MRP: {lastMRP}</LastHint>
                            </InputWrapper>
                            <InputWrapper style={{ margin: 0 }}>
                              <Lbl>Unit MRP ₹ <span style={{ fontSize: "0.65rem", color: "#059669" }}>(Single Med)</span></Lbl>
                              <CalcInput
                                value={parseFloat(curItem.mrp || 0) > 0 ? `₹ ${parseFloat(curItem.mrp).toFixed(2)}` : "—"}
                                readOnly
                                style={{ fontWeight: 700, color: "#0f766e" }}
                                title={`MRP for single medicine unit (${curItem.pack_mrp || 0} ÷ ${curItem.packing || 1})`}
                              />
                              {parseFloat(curItem.packing || 0) > 1 && parseFloat(curItem.pack_mrp || 0) > 0 && (
                                <LastHint style={{ color: "#0369a1" }}>
                                  {curItem.pack_mrp} ÷ {curItem.packing} = ₹{parseFloat(curItem.mrp || 0).toFixed(2)}/unit
                                </LastHint>
                              )}
                            </InputWrapper>
                          </GridRow>

                          <GreenBox>
                            <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#15803d", marginBottom: 7 }}>
                              SELLING TAX
                            </div>
                            <GridRow cols="1.4fr 1fr 1fr" style={{ marginBottom: 4 }}>
                              <InputWrapper style={{ margin: 0 }}>
                                <Lbl>Tax Rate</Lbl>
                                <Select name="selling_tax_label" value={curItem.selling_tax_label}
                                  onChange={handleItemChange} style={{ fontSize: "0.8rem" }}>
                                  {TAX_RATES.map(t => <option key={t.label} value={t.label}>{t.label}</option>)}
                                </Select>
                              </InputWrapper>
                              <InputWrapper style={{ margin: 0 }}>
                                <Lbl>CGST ({curItem.selling_cgst_percent || "2.50"}%)</Lbl>
                                <CalcInput value={`₹ ${parseFloat(curItem.selling_cgst_amt || 0).toFixed(4)}`} readOnly />
                              </InputWrapper>
                              <InputWrapper style={{ margin: 0 }}>
                                <Lbl>SGST ({curItem.selling_sgst_percent || "2.50"}%)</Lbl>
                                <CalcInput value={`₹ ${parseFloat(curItem.selling_sgst_amt || 0).toFixed(4)}`} readOnly />
                              </InputWrapper>
                            </GridRow>
                            <CheckRow style={{ marginBottom: 6 }}>
                              <input
                                type="checkbox"
                                name="tax_inclusive"
                                checked={curItem.tax_inclusive !== false}
                                onChange={handleItemChange}
                              />
                              Tax Inclusive
                            </CheckRow>
                            <GridRow cols="1fr 1fr 1fr" style={{ marginBottom: 0 }}>
                              <InputWrapper style={{ margin: 0 }}>
                                <Lbl>Selling Discount (%)</Lbl>
                                <Input name="selling_discount" value={curItem.selling_discount}
                                  onChange={handleItemChange} placeholder="0" style={{ fontSize: "0.8rem" }} />
                              </InputWrapper>
                              <InputWrapper style={{ margin: 0 }}>
                                <Lbl>Price (auto)</Lbl>
                                <CalcInput value={`₹ ${curItem.selling_price}`} readOnly />
                                <LastHint>Last Selling Price: {lastSellingPrice}</LastHint>
                              </InputWrapper>
                            </GridRow>
                          </GreenBox>

                          <div style={{ marginTop: 16 }}>
                            {editingItemId ? (
                              <div style={{ display: "flex", gap: 8 }}>
                                <Button
                                  type="button"
                                  onClick={saveEditItem}
                                  disabled={!isItemFormValid}
                                  style={{
                                    flex: 1,
                                    fontSize: "0.82rem",
                                    padding: "9px",
                                    background: "#0284c7",
                                    opacity: !isItemFormValid ? 0.5 : 1,
                                    cursor: !isItemFormValid ? "not-allowed" : "pointer"
                                  }}
                                >
                                  <Check size={14} /> &nbsp; Update Item
                                </Button>
                                <Button
                                  type="button"
                                  secondary
                                  onClick={cancelEditItem}
                                  style={{
                                    fontSize: "0.82rem",
                                    padding: "9px 16px",
                                    background: "#f1f5f9",
                                    color: "#475569"
                                  }}
                                >
                                  <X size={14} /> Cancel
                                </Button>
                              </div>
                            ) : (
                              <div style={{ display: "flex", gap: 8 }}>
                                <Button
                                  type="button"
                                  onClick={addItem}
                                  disabled={!isItemFormValid}
                                  style={{
                                    flex: 1,
                                    fontSize: "0.82rem",
                                    padding: "9px",
                                    background: colors.primary,
                                    opacity: !isItemFormValid ? 0.5 : 1,
                                    cursor: !isItemFormValid ? "not-allowed" : "pointer"
                                  }}
                                  title={!isItemFormValid ? "Fill all required fields and ensure MRP > Purchase Cost" : "Add item to list"}
                                >
                                  <Plus size={14} /> &nbsp; Add Item
                                </Button>
                                <Button
                                  type="button"
                                  secondary
                                  onClick={() => setShowItemModal(false)}
                                  style={{
                                    fontSize: "0.82rem",
                                    padding: "9px 16px",
                                    background: "#f1f5f9",
                                    color: "#475569"
                                  }}
                                >
                                  Close
                                </Button>
                              </div>
                            )}
                            {expiryTooShort && (
                              <ExpiryWarn style={{ textAlign: "center", marginTop: 6 }}>
                                ⚠️ Cannot add — expiry within 6 months
                              </ExpiryWarn>
                            )}
                            {!isItemFormValid && !expiryTooShort && (
                              <div style={{ fontSize: "0.72rem", color: "#64748b", textAlign: "center", marginTop: 6 }}>
                                Fill required fields (Medicine, Batch, Expiry, Packing, Units, Price, MRP) and ensure Unit MRP &gt; Purchase Cost to enable Add.
                              </div>
                            )}
                          </div>
                        </Panel>
                      </ItemPanel>
                    </GstModalBody>
                  </GstModalBox>
                </GstModalOverlay>
              )}

              {/* ── Items Table ── */}
              <Card>
                <CardHeader style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span>📦 Items Added ({items.length})</span>
                    {items.some(i => i._fromOcr) && (
                      <OcrBadge><ScanLine size={10} />Contains OCR items — review editable fields</OcrBadge>
                    )}
                  </div>
                </CardHeader>
                <CardBody style={{ padding: "8px 6px" }}>
                  {items.length === 0 ? (
                    <div style={{ padding: "32px 16px", textAlign: "center", color: colors.textMuted, fontSize: "0.85rem" }}>
                      No items added yet. Click &quot;+ Add Item&quot; to enter medicines for this GRN.
                    </div>
                  ) : (
                    <>
                      {items.some(i => i._fromOcr) && !isVerified && (
                        <OcrWarnBox style={{ marginBottom: 8 }}>
                          <AlertCircle size={13} style={{ verticalAlign: "middle", marginRight: 4 }} />
                          OCR items below are editable. Click any cell value to update batch, expiry, MRP, prices etc. before saving.
                        </OcrWarnBox>
                      )}
                      <ScrollTable>
                      <Table>
                        <thead><tr>
                          <Th style={{fontSize:"0.72rem"}}>#</Th>
                          <Th style={{fontSize:"0.72rem"}}>Medicine</Th>
                          <Th style={{fontSize:"0.72rem"}}>HSN</Th>
                          <Th style={{fontSize:"0.72rem"}}>Batch</Th>
                          <Th style={{fontSize:"0.72rem"}}>Expiry</Th>
                          <Th style={{fontSize:"0.72rem"}}>Pack</Th>
                          <Th style={{fontSize:"0.72rem"}}>Units</Th>
                          <Th style={{fontSize:"0.72rem"}}>Qty</Th>
                          <Th style={{fontSize:"0.72rem"}}>Free</Th>
                          <Th style={{fontSize:"0.72rem"}}>Item Val<br/><span style={{fontWeight:400,fontSize:"0.6rem",color:"#94a3b8"}}>/unit</span></Th>
                          <Th style={{fontSize:"0.72rem"}}>MRP<br/><span style={{fontWeight:400,fontSize:"0.6rem",color:"#94a3b8"}}>/unit</span></Th>
                          <Th style={{fontSize:"0.72rem"}}>S.Rate</Th>
                          <Th style={{fontSize:"0.72rem"}}>Tax%</Th>
                          <Th style={{fontSize:"0.72rem"}}>CGST</Th>
                          <Th style={{fontSize:"0.72rem"}}>SGST</Th>
                          <Th style={{fontSize:"0.72rem"}}>Disc%</Th>
                          <Th style={{fontSize:"0.72rem"}}>Item Val + GST</Th>
                          <Th style={{fontSize:"0.72rem"}}>P.cost</Th>
                          {!isVerified && <Th style={{fontSize:"0.72rem"}}></Th>}
                        </tr></thead>
                        <tbody>
                          {items.map((it, idx) => {
                            const isOcr = !!it._fromOcr
                            return (
                              <Tr key={it.id} style={isOcr ? {background:"#f0f9ff"} : {}}>
                                <Td style={{fontSize:"0.75rem"}}>
                                  {idx+1}
                                  {isOcr && <OcrBadge style={{marginLeft:3,fontSize:"0.58rem"}}>OCR</OcrBadge>}
                                </Td>
                                <Td style={{fontWeight:600,minWidth:100,fontSize:"0.75rem"}}>
                                  {isOcr && !isVerified ? (
                                    <Input
                                      value={it.name}
                                      onChange={e => updateItem(it.id, "name", e.target.value)}
                                      style={{fontSize:"0.75rem",padding:"2px 5px",minWidth:120}}
                                    />
                                  ) : it.name}
                                </Td>
                                <Td style={{fontSize:"0.75rem"}}>{it.hsn||"—"}</Td>
                                <Td style={{fontSize:"0.75rem"}}>
                                  {isOcr && !isVerified ? (
                                    <Input
                                      value={it.batch}
                                      onChange={e => updateItem(it.id, "batch", e.target.value)}
                                      style={{fontSize:"0.75rem",padding:"2px 5px",width:80}}
                                      placeholder="Batch"
                                    />
                                  ) : (it.batch||"—")}
                                </Td>
                                <Td style={{fontSize:"0.75rem"}}>
                                  {isOcr && !isVerified ? (
                                    <Input
                                      value={it.expiry}
                                      onChange={e => updateItem(it.id, "expiry", e.target.value)}
                                      style={{fontSize:"0.75rem",padding:"2px 5px",width:70}}
                                      placeholder="MM/YYYY"
                                    />
                                  ) : (it.expiry||"—")}
                                </Td>
                                <Td style={{fontSize:"0.75rem"}}>
                                  {isOcr && !isVerified ? (
                                    <Input value={it.packing}
                                      onChange={e => updateItem(it.id, "packing", e.target.value)}
                                      style={{fontSize:"0.75rem",padding:"2px 5px",width:55}} />
                                  ) : (it.packing||"—")}
                                </Td>
                                <Td style={{fontSize:"0.75rem"}}>
                                  {isOcr && !isVerified ? (
                                    <Input value={it.unit}
                                      onChange={e => updateItem(it.id, "unit", e.target.value)}
                                      style={{fontSize:"0.75rem",padding:"2px 5px",width:55}} />
                                  ) : (it.unit||"—")}
                                </Td>
                                <Td style={{fontSize:"0.75rem"}}>{it.quantity}</Td>
                                <Td style={{fontSize:"0.75rem"}}>
                                  {it.free}
                                  {parseFloat(it.free_pack || 0) > 0 && parseFloat(it.packing || 1) > 1 && (
                                    <span style={{fontSize:"0.65rem",color:"#64748b",display:"block"}}>
                                      ({it.free_pack} pk × {it.packing})
                                    </span>
                                  )}
                                  {parseFloat(it.free || 0) > 0 && (
                                    <span style={{fontSize:"0.65rem",color:"#059669",display:"block",fontWeight:600}} title="Total Stock with Free">
                                      Stock: {it.total_stock || (parseFloat(it.quantity || 0) + parseFloat(it.free || 0))}
                                    </span>
                                  )}
                                </Td>
                                <Td style={{fontSize:"0.75rem"}}>
                                  {(() => {
                                    const qtyVal = parseFloat(it.quantity || 0);
                                    const packVal = parseFloat(it.packing || 1);
                                    const unitP = parseFloat(
                                      it.unit_price != null && it.unit_price !== ""
                                        ? it.unit_price
                                        : (qtyVal > 0 ? parseFloat(it.item_value || 0) / qtyVal : 0)
                                    ) || 0;
                                    const packP = parseFloat(
                                      it.packing_price != null && it.packing_price !== ""
                                        ? it.packing_price
                                        : (packVal > 1 ? unitP * packVal : 0)
                                    ) || 0;
                                    return (
                                      <span>
                                        ₹{unitP.toFixed(2)}
                                        {packVal > 1 && packP > 0 && (
                                          <span style={{fontSize:"0.62rem",color:"#64748b",display:"block"}}>
                                            (₹{packP.toFixed(2)}/pk)
                                          </span>
                                        )}
                                      </span>
                                    );
                                  })()}
                                </Td>
                                <Td style={{fontSize:"0.75rem"}}>
                                  {isOcr && !isVerified ? (
                                    <Input value={it.pack_mrp || it.mrp}
                                      onChange={e => updateItem(it.id, "pack_mrp", e.target.value)}
                                      style={{fontSize:"0.75rem",padding:"2px 5px",width:70}} />
                                  ) : (
                                    <span>
                                      ₹{parseFloat(it.mrp||0).toFixed(2)}
                                      {parseFloat(it.packing||0) > 1 && parseFloat(it.pack_mrp||0) > 0 && (
                                        <span style={{fontSize:"0.62rem",color:"#64748b",display:"block"}}>
                                          (₹{parseFloat(it.pack_mrp||0).toFixed(2)}/pk)
                                        </span>
                                      )}
                                    </span>
                                  )}
                                </Td>
                                <Td style={{fontSize:"0.75rem",color:"#15803d",fontWeight:600}}>
                                  ₹{parseFloat(it.selling_price||0).toFixed(2)}
                                </Td>
                                <Td style={{fontSize:"0.75rem"}}>{it.purchase_tax_rate}%</Td>
                                <Td style={{fontSize:"0.75rem"}}>₹{it.cgst_amt}</Td>
                                <Td style={{fontSize:"0.75rem"}}>₹{it.sgst_amt}</Td>
                                <Td style={{fontSize:"0.75rem"}}>{it.purchase_discount}%</Td>
                                <Td style={{fontWeight:600,fontSize:"0.75rem"}}>
                                  ₹{(parseFloat(it.item_value||0) + parseFloat(it.cgst_amt||0) + parseFloat(it.sgst_amt||0)).toFixed(2)}
                                </Td>
                                <Td style={{fontWeight:700,color:colors.primary,fontSize:"0.75rem"}}>
                                  ₹{it.purchase_cost_display || it.purchase_cost}
                                </Td>
                                {!isVerified && (
                                  <Td style={{whiteSpace:"nowrap", textAlign:"center"}}>
                                    <InvActionGroup>
                                      <InvEditBtn size={16} title="Edit item" onClick={() => handleEditItem(it)} />
                                      <InvDeleteBtn
                                        size={16}
                                        title="Delete item"
                                        onClick={() => {
                                          if (editingItemId === it.id) cancelEditItem();
                                          removeItem(it.id);
                                        }}
                                      />
                                    </InvActionGroup>
                                  </Td>
                                )}
                              </Tr>
                              )
                            })}
                          </tbody>
                        </Table>
                      </ScrollTable>
                    </>
                  )}
                </CardBody>
              </Card>

              {/* ── Financial Summary ── */}
              {items.length > 0 && (
                <Card>
                  <CardHeader>💰 Financial Summary
                    {ocrApplied && <OcrBadge><ScanLine size={10} />OCR</OcrBadge>}
                  </CardHeader>
                  <CardBody>
                    <SummaryStrip>
                      {[
                        ["Taxable Amount", `₹ ${grnData.taxable_amount}`],
                        ["CGST Total", `₹ ${grnData.cgst}`],
                        ["SGST Total", `₹ ${grnData.sgst}`],
                        ["Total Discount", `₹ ${grnData.total_discount}`],
                        ["Non-Taxable Amt", `₹ ${grnData.non_taxable_amount}`],
                        ["Total Amount", `₹ ${grnData.total_amount}`],
                      ].map(([lbl, val]) => (
                        <SumCard key={lbl}><SumLabel>{lbl}</SumLabel><SumValue>{val}</SumValue></SumCard>
                      ))}
                      <SumCard>
                        <SumLabel>Round Off</SumLabel>
                        {!isVerified ? (
                          <Input name="round_amount" value={grnData.round_amount}
                            onChange={handleGrnChange} placeholder="0.00"
                            style={{ height: 30, fontSize: "0.82rem", width: "100%", marginTop: 4 }} />
                        ) : (
                          <SumValue>₹ {grnData.round_amount || "0.00"}</SumValue>
                        )}
                      </SumCard>
                      <SumCard>
                        <SumLabel>Net Invoice Amount</SumLabel>
                        <SumValue primary>₹ {grnData.net_invoice_amount}</SumValue>
                      </SumCard>
                    </SummaryStrip>
                    {!isVerified && (
                      <div style={{ marginTop: 10 }}>
                        <Lbl>
                          Remarks {isRemarksMandatory && <span style={{ color: "#dc2626" }}>*</span>}
                        </Lbl>
                        <TextArea
                          name="remarks"
                          value={grnData.remarks}
                          onChange={handleGrnChange}
                          placeholder={isRemarksMandatory ? "Remarks required for Drug Purchase Opening Stock…" : "Any remarks…"}
                          style={{
                            marginTop: 3,
                            fontSize: "0.8rem",
                            borderColor: isRemarksMandatory && !String(grnData.remarks || "").trim() ? "#dc2626" : undefined,
                          }}
                        />
                      </div>
                    )}
                    {isVerified && grnData.remarks && (
                      <div style={{ marginTop: 10, fontSize: "0.8rem", color: colors.textMuted }}>
                        <strong>Remarks:</strong> {grnData.remarks}
                      </div>
                    )}
                  </CardBody>
                </Card>
              )}

              {!isVerified && (
                <ButtonContainer>
                  <Button secondary onClick={resetForm}><X size={13} /> Clear Form</Button>
                  <Button onClick={saveGRN} disabled={loading}>
                    <ShoppingCart size={13} />&nbsp;{loading ? "Saving…" : isEdit ? "Update Draft" : "Save as Draft"}
                  </Button>
                </ButtonContainer>
              )}
              {isVerified && (
                <ButtonContainer>
                  <Button secondary onClick={resetForm}><X size={13} /> Close</Button>
                </ButtonContainer>
              )}
            </>
          )}

          {/* ── GRN List ── */}
          {activeTab === "list" && (
            <>
              <SectionTitle><h3>GRN Records</h3></SectionTitle>
              <InvTopToolbar
                pageSize={listPageSize}
                onPageSizeChange={(newSize) => {
                  setListPageSize(newSize);
                  setListPage(1);
                }}
                search={search}
                onSearchChange={(val) => {
                  setSearch(val);
                  setListPage(1);
                }}
                searchPlaceholder="Draft No, GRN No, Vendor, Invoice…"
                fromDate={fromDate}
                toDate={toDate}
                onFromDateChange={(val) => {
                  setFromDate(val);
                  setListPage(1);
                }}
                onToDateChange={(val) => {
                  setToDate(val);
                  setListPage(1);
                }}
                onReset={() => {
                  setSearch("");
                  setFromDate(getTodayDateString());
                  setToDate(getTodayDateString());
                  setListPage(1);
                }}
                totalRecords={listTotalCount}
              />
              <ScrollTable>
                <Table>
                  <thead><tr>
                    <Th style={{ fontSize: "0.72rem" }}>#</Th>
                    <Th style={{ fontSize: "0.72rem" }}>Draft No</Th>
                    <Th style={{ fontSize: "0.72rem" }}>GRN No</Th>
                    <Th style={{ fontSize: "0.72rem" }}>Date</Th>
                    <Th style={{ fontSize: "0.72rem" }}>Vendor</Th>
                    <Th style={{ fontSize: "0.72rem" }}>Outlet / Category</Th>
                    <Th style={{ fontSize: "0.72rem" }}>Invoice No</Th>
                    <Th style={{ fontSize: "0.72rem" }}>Invoice Date</Th>
                    <Th style={{ fontSize: "0.72rem" }}>Payment</Th>
                    <Th style={{ fontSize: "0.72rem" }}>Net Amount</Th>
                    <Th style={{ fontSize: "0.72rem" }}>Status</Th>
                    {/* ── NEW: last edit column ── */}
                    <Th style={{ fontSize: "0.72rem" }}>Last Edited</Th>
                    <Th style={{ fontSize: "0.72rem" }}>Actions</Th>
                  </tr></thead>
                  <tbody>
                    {grnList.length === 0 ? (
                      <tr>
                        <td colSpan={13}>
                          <div style={{ textAlign: "center", padding: "32px", color: colors.textMuted, fontSize: "0.85rem" }}>
                            No GRN records found for the selected date range.
                          </div>
                        </td>
                      </tr>
                    ) : grnList.map((grn, idx) => (
                      <Tr key={grn.grn_id || idx}>
                        <Td style={{ fontSize: "0.75rem" }}>{(listPage - 1) * listPageSize + idx + 1}</Td>
                        <Td><DraftBadge>{grn.draft_number || "—"}</DraftBadge></Td>
                        <Td>
                          {grn.grn_number
                            ? <GrnBadge>{grn.grn_number}</GrnBadge>
                            : <PendingText>Pending</PendingText>}
                        </Td>
                        <Td style={{ fontSize: "0.75rem" }}>{grn.date?.split("T")[0]}</Td>
                        <Td style={{ fontWeight: 600, fontSize: "0.75rem" }}>{vendors.find(x => String(x.vendor_id) === String(grn.vendor_id))?.name || grn.vendor_name || getVendorName(grn.vendor_id)}</Td>
                        <Td style={{ fontSize: "0.72rem" }}>{grn.purchase_category}</Td>
                        <Td style={{ fontSize: "0.75rem" }}>{grn.invoice_no}</Td>
                        <Td style={{ fontSize: "0.75rem" }}>{grn.invoice_date?.split("T")[0]}</Td>
                        <Td style={{ fontSize: "0.75rem" }}>{grn.payment_mode}</Td>
                        <Td style={{ fontWeight: 700, color: colors.primary, fontSize: "0.8rem" }}>₹{parseFloat(grn.net_invoice_amount || 0).toFixed(2)}</Td>
                        <Td><StatusBadge status={grn.status}>{grn.status || "Draft"}</StatusBadge></Td>

                        {/* ── NEW: last edit info ── */}
                        <Td style={{ fontSize: "0.72rem", maxWidth: 140 }}>
                          {grn.edited_by ? (
                            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                              <span style={{ fontWeight: 700, color: "#92400e" }}>{grn.edited_by_name || grn.edited_by}</span>
                              {grn.edited_date && (
                                <span style={{ color: "#9ca3af", fontSize: "0.68rem" }}>{fmtDateTime(grn.edited_date)}</span>
                              )}
                              {grn.edited_reason && (
                                <span
                                  title={grn.edited_reason}
                                  style={{
                                    color: "#374151", fontSize: "0.68rem",
                                    display: "-webkit-box", WebkitLineClamp: 2,
                                    WebkitBoxOrient: "vertical", overflow: "hidden",
                                  }}
                                >
                                  {grn.edited_reason}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span style={{ color: "#d1d5db" }}>—</span>
                          )}
                        </Td>

                        <Td style={{ textAlign: "center" }}>
                          <InvDropBtn onClick={(e) => openMenu(e, grn.grn_id || grn.grn_number || grn.draft_number)} title="Actions">
                            ⋮
                          </InvDropBtn>
                        </Td>
                      </Tr>
                    ))}
                  </tbody>
                </Table>
              </ScrollTable>
              <InvPagination
                currentPage={listPage}
                totalPages={listTotalPages}
                pageSize={listPageSize}
                totalRecords={listTotalCount}
                onPageChange={(p) => setListPage(p)}
              />
            </>
          )}
        </FormContent>
      </Container>

      {/* ══ Action Dropdown (Admission / PO style) ══ */}
      {menuOpenId && (() => {
        const grn = grnList.find((g) => (g.grn_id || g.grn_number || g.draft_number) === menuOpenId);
        if (!grn) return null;
        const isDraft = (grn.status || "Draft").toLowerCase() === "draft";
        return (
          <InvDropMenu {...menuPos}>
            <InvMenuItem onClick={() => { closeMenu(); handleEdit(grn); }}>
              {isDraft ? "✏️ Edit GRN" : "👁 View Details"}
            </InvMenuItem>
          </InvDropMenu>
        );
      })()}

      {/* ── Edit Reason Modal ── */}
      {showEditReasonModal && (
        <EditReasonModal
          draftNumber={editDraftNo}
          onConfirm={handleEditReasonConfirm}
          onCancel={() => {
            setShowEditReasonModal(false)
            pendingPayloadRef.current = null
          }}
        />
      )}

      {/* ── Add Medicine Modal ── */}
      {showAddMedModal && (
        <AddMedicineModal
          onClose={() => setShowAddMedModal(false)}
          onAdded={handleAddMedDone}
        />
      )}

      {/* ── Save Success Modal ── */}
      {savedDraftInfo && (
        <SaveSuccessModal
          draftNo={savedDraftInfo.draftNo}
          onClose={() => { setSavedDraftInfo(null); resetForm(); }}
        />
      )}

      {/* ── MRP Alert Modal (Purchase Cost < Unit MRP condition) ── */}
      <MrpAlertModal
        show={showMrpAlert}
        onClose={() => setShowMrpAlert(false)}
      />

      {/* ── Duplicate Invoice Warning Modal ── */}
      <DuplicateInvoiceModal
        info={duplicateInvoiceInfo}
        onClose={() => setDuplicateInvoiceInfo(null)}
        onProceed={() => {
          setDuplicateInvoiceInfo(null);
          saveGRN(true);
        }}
      />

      {/* ── GST != 5% Confirmation Modal ── */}
      <GstConfirmModal
        info={gstConfirmInfo}
        onConfirm={() => setGstConfirmInfo(null)}
        onCancel={() => {
          if (gstConfirmInfo) {
            const reverted = {
              ...curItem,
              [gstConfirmInfo.field]: "RATE OF 5%",
              [gstConfirmInfo.rateField]: "5",
              ...(gstConfirmInfo.field === "purchase_tax_label"
                ? { selling_tax_label: "RATE OF 5%", selling_tax_rate: "5" }
                : {})
            }
            setCurItem(recalcItem(reverted, gstConfirmInfo.field))
          }
          setGstConfirmInfo(null)
        }}
      />

    </PageWrapper>
  )
}

export default GRNGeneration