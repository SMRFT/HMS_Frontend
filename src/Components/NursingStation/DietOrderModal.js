import React, { useState, useEffect, useMemo } from "react";
import styled, { keyframes, createGlobalStyle } from "styled-components";
import apiRequest from "../../Auth/apiRequest";
import { FiX, FiSearch, FiChevronDown, FiCheck, FiClock, FiRepeat, FiPlusCircle, FiList } from "react-icons/fi";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const C = {
  primary: "#0d9488",
  primaryDark: "#0f766e",
  primaryLight: "#f0fdfa",
  emerald: "#10b981",
  emeraldLight: "#ecfdf5",
  accent: "#f59e0b",
  accentLight: "#fffbeb",
  danger: "#ef4444",
  textMain: "#0f172a",
  textMuted: "#475569",
  textFaint: "#94a3b8",
  border: "#e2e8f0",
};

const slideUp = keyframes`
  from { opacity: 0; transform: translateY(20px) scale(0.985); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

const GlobalModalStyle = createGlobalStyle`
  .diet-modal-open { overflow: hidden; }
`;

const Overlay = styled.div`
  position: fixed; inset: 0;
  background: rgba(15, 23, 42, 0.58);
  backdrop-filter: blur(5px);
  z-index: 5000;
  display: flex; align-items: center; justify-content: center;
  padding: 16px;
  @media (max-width: 640px) { padding: 0; align-items: flex-end; }
`;

const ModalContainer = styled.div`
  background: #ffffff;
  border: 1px solid ${C.border};
  border-radius: 20px;
  width: min(96vw, 920px);
  max-height: 92vh;
  display: flex; flex-direction: column;
  box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.28);
  animation: ${slideUp} 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;
  @media (max-width: 640px) { width: 100%; max-height: 96vh; border-radius: 18px 18px 0 0; }
`;

const Header = styled.div`
  padding: 14px 22px;
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
  color: #ffffff;
  display: flex; justify-content: space-between; align-items: center; gap: 12px;
  flex-shrink: 0;
`;

const Title = styled.h2`
  margin: 0; font-size: clamp(15px, 1.8vw, 18px); font-weight: 800;
  color: #ffffff; display: flex; align-items: center; gap: 10px;
`;

const CloseBtn = styled.button`
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.28);
  width: 34px; height: 34px; border-radius: 50%;
  color: #ffffff; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: background 0.15s;
  &:hover { background: rgba(255, 255, 255, 0.3); }
`;

const PatientStrip = styled.div`
  background: #f8fafc;
  border-bottom: 1px solid ${C.border};
  padding: 10px 22px;
  display: flex; align-items: center; justify-content: space-between;
  gap: 14px; flex-wrap: wrap; flex-shrink: 0;
  border-left: 4px solid ${C.emerald};
`;

const PatientAvatar = styled.div`
  width: 36px; height: 36px; border-radius: 50%;
  background: ${C.emeraldLight}; color: ${C.primaryDark};
  font-weight: 800; font-size: 0.85rem;
  display: flex; align-items: center; justify-content: center;
  border: 1.5px solid #a7f3d0; flex-shrink: 0;
`;

const TabBar = styled.div`
  display: flex; gap: 6px; padding: 10px 22px 0;
  background: #ffffff; border-bottom: 1px solid ${C.border};
  overflow-x: auto; flex-shrink: 0;
`;

const TabBtn = styled.button`
  padding: 10px 16px;
  border: none;
  border-bottom: 2.5px solid ${({ active }) => (active ? C.primary : "transparent")};
  background: transparent;
  color: ${({ active }) => (active ? C.primaryDark : C.textMuted)};
  font-weight: ${({ active }) => (active ? 800 : 600)};
  font-size: 0.86rem;
  cursor: pointer;
  display: inline-flex; align-items: center; gap: 7px;
  white-space: nowrap;
  transition: all 0.15s;
  &:hover { color: ${C.primaryDark}; background: #f8fafc; border-radius: 8px 8px 0 0; }
`;

const Body = styled.div`
  padding: 18px 22px;
  overflow-y: auto; flex: 1;
  background: #f8fafc;
  display: flex; flex-direction: column; gap: 14px;
  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
`;

const Card = styled.section`
  background: #ffffff;
  border: 1px solid ${C.border};
  border-radius: 16px;
  padding: 16px 18px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
`;

const SectionLabel = styled.div`
  font-size: 0.72rem; font-weight: 800; color: ${C.textMuted};
  text-transform: uppercase; letter-spacing: 0.05em;
  margin-bottom: 10px; display: flex; align-items: center; justify-content: space-between;
`;

const DietChipGrid = styled.div`
  display: flex; flex-wrap: wrap; gap: 8px;
`;

const DietChip = styled.button`
  padding: 8px 13px;
  border-radius: 10px;
  border: 1.5px solid ${({ active }) => (active ? C.primary : C.border)};
  background: ${({ active }) => (active ? C.primaryLight : "#ffffff")};
  color: ${({ active }) => (active ? C.primaryDark : C.textMain)};
  font-weight: ${({ active }) => (active ? 800 : 600)};
  font-size: 0.82rem;
  cursor: pointer;
  display: inline-flex; align-items: center; gap: 6px;
  transition: all 0.15s;
  &:hover { border-color: ${C.primary}; background: ${C.primaryLight}; }
`;

const ScheduleGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 10px;
`;

const ScheduleItem = styled.div`
  background: #f8fafc;
  border: 1px solid ${C.border};
  border-radius: 12px;
  padding: 10px 12px;
  display: flex; gap: 10px; align-items: flex-start;
`;

const Footer = styled.div`
  padding: 14px 22px;
  background: #ffffff;
  border-top: 1px solid ${C.border};
  display: flex; justify-content: space-between; align-items: center;
  gap: 12px; flex-wrap: wrap; flex-shrink: 0;
`;

const PrimaryBtn = styled.button`
  padding: 11px 20px; border-radius: 12px; border: none;
  background: linear-gradient(135deg, ${C.primary}, ${C.primaryDark});
  color: #ffffff; font-weight: 800; font-size: 0.88rem;
  cursor: pointer; display: inline-flex; align-items: center; gap: 8px;
  box-shadow: 0 4px 12px rgba(13, 148, 136, 0.25);
  transition: all 0.18s;
  &:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(13, 148, 136, 0.35); }
  &:disabled { opacity: 0.55; cursor: not-allowed; }
`;

const SecondaryBtn = styled.button`
  padding: 10px 16px; border-radius: 12px;
  border: 1px solid ${C.border}; background: #f1f5f9;
  color: ${C.textMain}; font-weight: 700; font-size: 0.86rem; cursor: pointer;
  &:hover { background: #e2e8f0; }
`;

const ExtraCard = styled.div`
  background: ${({ active }) => (active ? C.emeraldLight : "#ffffff")};
  border: 1.5px solid ${({ active }) => (active ? C.emerald : C.border)};
  border-radius: 12px; padding: 10px 12px; cursor: pointer;
  display: flex; align-items: center; gap: 10px;
  transition: all 0.15s;
  &:hover { border-color: ${C.emerald}; }
`;

const MEAL_SESSIONS = [
  { id: "Breakfast", icon: "☀️", label: "Breakfast", time: "7–10 AM" },
  { id: "Lunch", icon: "🍱", label: "Lunch", time: "12–2:30 PM" },
  { id: "Snacks", icon: "🥨", label: "Snacks", time: "4–5:30 PM" },
  { id: "Dinner", icon: "🌙", label: "Dinner", time: "7–9:30 PM" },
  { id: "Liquids", icon: "🥤", label: "Liquids", time: "Anytime" },
];

const QUICK_MEAL_DIETS = ["NORMAL DIET", "SOFT DIET", "DIABETIC DIET", "CRF DIET", "HIGH PROTEIN DIET", "LOW SALT DIET"];
const QUICK_LIQUID_DIETS = ["LIQUID DIET", "CRF LIQUID", "CLEAR LIQUID DIET"];

const isLiquidExtra = (e) => {
  const cat = String(e?.category || "").toUpperCase();
  if (cat === "LIQUID ITEMS" || cat === "PORRIDGE" || cat === "BEVERAGES") return true;
  const nm = String(e?.clean_name || e?.item_name || "").toLowerCase();
  return /\b(soup|juice|milk|kanji|porridge|buttermilk|coconut water|tea|coffee)\b/.test(nm);
};

const getDefaultMealSession = () => {
  const hr = new Date().getHours();
  if (hr < 11) return "Breakfast";
  if (hr < 15) return "Lunch";
  if (hr < 18) return "Snacks";
  return "Dinner";
};

const DietOrderModal = ({ patient, HmsBaseUrl, onClose, onSaved, onBack }) => {
  const [activeTab, setActiveTab] = useState("standing"); // "standing" | "extras" | "history"
  const [dietMasters, setDietMasters] = useState([]);
  const [extraMasters, setExtraMasters] = useState([]);
  const [selectedDiet, setSelectedDiet] = useState("");
  const [mealSession, setMealSession] = useState(getDefaultMealSession);
  const [extraMealFilter, setExtraMealFilter] = useState("SESSION");
  const [liquidOnly, setLiquidOnly] = useState(false);
  const [specialNote, setSpecialNote] = useState("");
  const [extras, setExtras] = useState({});
  const [instructions, setInstructions] = useState("");
  const [saving, setSaving] = useState(false);
  const [savingPlan, setSavingPlan] = useState(false);
  const [history, setHistory] = useState([]);
  const [dietSearch, setDietSearch] = useState("");
  const [extraSearch, setExtraSearch] = useState("");
  const [showDietDropdown, setShowDietDropdown] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [extraRoomTab, setExtraRoomTab] = useState("AUTO");
  const [standingPlan, setStandingPlan] = useState(null);
  const [planHistory, setPlanHistory] = useState([]);
  const [changeReason, setChangeReason] = useState("");

  const pd = patient?.patient_details || {};
  const rp = {
    uhid: patient?.uhid || pd.uhid || "-",
    ipNo: patient?.ipNumber || pd.ipNumber || "-",
    name: [
      patient?.salutation ?? pd.salutation,
      patient?.firstName ?? pd.firstName,
      patient?.lastName ?? pd.lastName,
    ].filter(Boolean).join(" ") || "Patient",
    room: patient?.roomNo || pd.roomNo || patient?.room_no || pd.room_no || patient?.room || pd.room || "",
    bed: patient?.bedNo || pd.bedNo || patient?.bed_no || pd.bed_no || patient?.bed || pd.bed || "",
    ward: patient?.wardName || pd.wardName || patient?.ward_name || pd.ward_name || (patient?.roomBed ? patient.roomBed.split("|")[0].trim() : ""),
    roomBed: `${patient?.roomNo || pd.roomNo || patient?.room_no || "-"} | ${patient?.bedNo || pd.bedNo || patient?.bed_no || "-"}`,
  };

  const roomCategoryUpper = String(patient?.room_category || patient?.roomCategory || pd.room_category || rp.ward || rp.room || "").toUpperCase();
  const isVipRoom = roomCategoryUpper.includes("SINGLE") || roomCategoryUpper.includes("PRIVATE") || roomCategoryUpper.includes("VIP") || roomCategoryUpper.includes("SUITE") || String(rp.room).toUpperCase().startsWith("SR-");
  const patientDefaultRoom = isVipRoom ? "VIP" : "NORMAL";
  const activeRoomFilter = extraRoomTab === "AUTO" ? patientDefaultRoom : extraRoomTab;

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    const closeDropdowns = () => setShowDietDropdown(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", closeDropdowns);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", closeDropdowns);
    };
  }, [onClose]);

  useEffect(() => {
    document.body.classList.add("diet-modal-open");
    setExtraRoomTab("AUTO");
    fetchMasters();
    fetchExtraMasters();
    fetchHistory();
    fetchStandingPlan();
    return () => document.body.classList.remove("diet-modal-open");
  }, [patient]);

  const fetchExtraMasters = async () => {
    try {
      const res = await apiRequest(`${HmsBaseUrl}get_diet_extra_master/`, "GET");
      if (res.success && res.data) setExtraMasters(Array.isArray(res.data) ? res.data : (res.data.data || []));
    } catch (e) { console.error(e); }
  };

  const fetchMasters = async () => {
    try {
      const res = await apiRequest(`${HmsBaseUrl}get_diet_master/`, "GET");
      if (res.success && res.data) setDietMasters(Array.isArray(res.data) ? res.data : (res.data.data || []));
    } catch (e) { console.error(e); }
  };

  const fetchHistory = async () => {
    if (!rp.uhid) return;
    try {
      const res = await apiRequest(`${HmsBaseUrl}get_diet_orders/?uhid=${rp.uhid}&ipNumber=${rp.ipNo}`, "GET");
      if (res.success && res.data) setHistory(Array.isArray(res.data) ? res.data : (res.data.data || []));
    } catch (e) { console.error(e); }
  };

  const fetchStandingPlan = async () => {
    if (!rp.uhid && !rp.ipNo) return;
    try {
      const q = rp.ipNo && rp.ipNo !== "-" ? `ipNumber=${encodeURIComponent(rp.ipNo)}` : `uhid=${encodeURIComponent(rp.uhid)}`;
      const res = await apiRequest(`${HmsBaseUrl}get_patient_diet_plan/?${q}`, "GET");
      if (res.success && res.data) {
        setStandingPlan(res.data.active_plan || null);
        setPlanHistory(Array.isArray(res.data.history) ? res.data.history : []);
        if (res.data.active_plan?.diet_type) {
          setSelectedDiet(res.data.active_plan.diet_type);
          setSpecialNote(res.data.active_plan.special_diet_note || "");
          setInstructions(res.data.active_plan.special_instructions || "");
        }
      }
    } catch (e) { console.error(e); }
  };

  const currentDietData = useMemo(
    () => dietMasters.find((d) => String(d.diet_name || "").toUpperCase() === String(selectedDiet || "").toUpperCase()),
    [dietMasters, selectedDiet]
  );

  const loadOrderForEditing = (order) => {
    if (!order) return;
    setEditingOrderId(order.diet_id);
    setMealSession(order.meal_time);
    setSelectedDiet(order.diet_type);
    setInstructions(order.special_instructions || "");
    setSpecialNote(order.special_diet_note || "");
    const newExtras = {};
    if (Array.isArray(order.extra_items)) {
      order.extra_items.forEach((ex) => {
        const master = extraMasters.find((m) => m.item_name === (ex.item || ex.item_name));
        if (master) newExtras[master.extra_id] = { checked: true, qty: ex.qty || 1 };
      });
    }
    setExtras(newExtras);
    setIsReadOnly(order.status !== "Ordered");
    setActiveTab("extras");
  };

  const handleAssignStandingDiet = async () => {
    if (!selectedDiet) return alert("Please pick a Diet type first.");
    if (!rp.ipNo || rp.ipNo === "-") return alert("IP Number is required for standing diet.");
    setSavingPlan(true);
    try {
      const payload = {
        uhid: rp.uhid,
        inpatient_number: rp.ipNo,
        patient_name: rp.name,
        ward_name: rp.ward || rp.roomBed.split("|")[0].trim(),
        room_no: rp.room,
        diet_type: selectedDiet,
        special_diet_note: specialNote,
        special_instructions: instructions,
        attender_count: 0,
        change_reason: changeReason || (standingPlan ? `Changed from ${standingPlan.diet_type} to ${selectedDiet}` : "Initial standing diet assignment"),
      };
      const res = await apiRequest(`${HmsBaseUrl}assign_patient_diet_plan/`, "POST", payload);
      if (res.success) {
        setChangeReason("");
        await fetchStandingPlan();
        await fetchHistory();
        onSaved && onSaved();
      } else {
        alert(res.data?.error || res.error || "Failed to assign standing diet");
      }
    } catch (e) { console.error(e); }
    finally { setSavingPlan(false); }
  };

  const handlePlaceOrder = async () => {
    const effectiveDiet = selectedDiet || standingPlan?.diet_type;
    if (!effectiveDiet) return alert("Please pick a Diet type.");
    setSaving(true);
    try {
      const dObj = dietMasters.find((d) => String(d.diet_name || "").toUpperCase() === effectiveDiet.toUpperCase());
      const sessionFood =
        mealSession === "Breakfast" ? dObj?.morning_items :
        mealSession === "Lunch" ? dObj?.afternoon_items :
        mealSession === "Snacks" ? dObj?.evening_items :
        mealSession === "Dinner" ? dObj?.dinner_items : "";

      const extraItems = (Array.isArray(extraMasters) ? extraMasters : [])
        .filter((e) => extras[e.extra_id]?.checked)
        .map((e) => ({
          item_id: e.item_id,
          item: e.item_name,
          clean_name: e.clean_name || e.item_name,
          room_type: e.room_type,
          serving_size: e.serving_size,
          calories: e.calories,
          qty: extras[e.extra_id]?.qty || 1,
          price: e.price,
        }));

      const extraItemsPrice = extraItems.reduce((acc, curr) => acc + curr.price * curr.qty, 0);
      const dietPrice = dObj?.price || 0;

      const payload = {
        uhid: rp.uhid,
        inpatient_number: rp.ipNo,
        patient_name: rp.name,
        ward_name: rp.ward || rp.roomBed.split("|")[0].trim(),
        room_no: rp.room,
        diet_type: effectiveDiet,
        food_items: sessionFood,
        meal_time: mealSession,
        extra_items: extraItems,
        special_diet_note: specialNote,
        attender_count: 0,
        special_instructions: instructions,
        diet_price: dietPrice,
        extra_items_price: extraItemsPrice,
        total_price: dietPrice + extraItemsPrice,
        diet_id: editingOrderId,
      };

      const res = await apiRequest(`${HmsBaseUrl}save_diet_order/`, "POST", payload);
      if (res.success) {
        await fetchHistory();
        onSaved && onSaved();
        if (onBack) onBack();
        else onClose();
      } else {
        alert(res.error || "Order failed");
      }
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleCancelStandingDiet = async () => {
    if (!standingPlan) return;
    if (!window.confirm(`Stop standing diet (${standingPlan.diet_type}) for ${rp.name}? Today's pending auto-orders will also be cancelled.`)) return;
    setSavingPlan(true);
    try {
      const res = await apiRequest(`${HmsBaseUrl}cancel_patient_diet_plan/`, "POST", {
        inpatient_number: rp.ipNo,
        uhid: rp.uhid,
        cancel_reason: changeReason || "Stopped by Nursing Station",
      });
      if (res.success || res.data?.success) {
        setStandingPlan(null);
        setSelectedDiet("");
        setChangeReason("");
        await fetchStandingPlan();
        await fetchHistory();
        onSaved && onSaved();
      } else {
        alert(res.data?.error || res.error || "Failed to stop standing diet");
      }
    } catch (err) { console.error(err); }
    finally { setSavingPlan(false); }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this diet order?")) return;
    try {
      const res = await apiRequest(`${HmsBaseUrl}update_diet_status/`, "POST", { diet_id: orderId, status: "Cancelled" });
      if (res.success || res.data?.success) {
        if (editingOrderId === orderId) {
          setEditingOrderId(null);
          setExtras({});
          setIsReadOnly(false);
        }
        fetchHistory();
        onSaved && onSaved();
      } else {
        alert(res.data?.error || res.error || "Failed to cancel diet order");
      }
    } catch (err) { console.error(err); }
  };

  const todayWeekday = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date().getDay()];
  const selectedExtrasList = (Array.isArray(extraMasters) ? extraMasters : []).filter((e) => extras[e.extra_id]?.checked);
  const extrasTotal = selectedExtrasList.reduce((acc, e) => acc + e.price * (extras[e.extra_id]?.qty || 1), 0);

  return (
    <Overlay role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <GlobalModalStyle />
      <ModalContainer>
        <Header>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                style={{
                  background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.35)",
                  borderRadius: "8px", padding: "5px 12px", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "0.82rem",
                }}
              >
                ← Back
              </button>
            )}
            <Title>🥗 Ward Diet Request</Title>
          </div>
          <CloseBtn onClick={onClose} aria-label="Close"><FiX size={18} /></CloseBtn>
        </Header>

        {/* Compact Patient Strip */}
        <PatientStrip>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <PatientAvatar>{rp.name.charAt(0).toUpperCase()}</PatientAvatar>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: C.textMain }}>{rp.name}</div>
              <div style={{ fontSize: "0.75rem", color: C.textMuted, fontWeight: 600 }}>
                UHID: <strong>{rp.uhid}</strong> · IP: <strong>{rp.ipNo}</strong>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.78rem", fontWeight: 700, background: "#ffffff", border: `1px solid ${C.border}`, padding: "4px 10px", borderRadius: "8px", color: C.textMain }}>
              🏥 {rp.ward || "Ward"} · Room {rp.room || "-"} / Bed {rp.bed || "-"}
            </span>
            {standingPlan && (
              <span style={{ fontSize: "0.78rem", fontWeight: 800, background: C.emeraldLight, border: "1px solid #6ee7b7", padding: "4px 10px", borderRadius: "8px", color: "#065f46" }}>
                🔄 Active: {standingPlan.diet_type}
              </span>
            )}
          </div>
        </PatientStrip>

        {/* Clean 3-Tab Navigation */}
        <TabBar>
          <TabBtn type="button" active={activeTab === "standing"} onClick={() => setActiveTab("standing")}>
            <FiRepeat size={15} /> Standing Diet (Auto Daily)
          </TabBtn>
          <TabBtn type="button" active={activeTab === "extras"} onClick={() => setActiveTab("extras")}>
            <FiPlusCircle size={15} /> Extras / Single Meal
            {selectedExtrasList.length > 0 && (
              <span style={{ background: C.primary, color: "#fff", borderRadius: "999px", padding: "1px 7px", fontSize: "0.7rem" }}>
                {selectedExtrasList.length}
              </span>
            )}
          </TabBtn>
          <TabBtn type="button" active={activeTab === "history"} onClick={() => setActiveTab("history")}>
            <FiList size={15} /> History & Today's Meals ({history.length})
          </TabBtn>
        </TabBar>

        <Body>
          {activeTab === "standing" && (
            <>
              {/* Active Standing Status Banner */}
              <div style={{
                background: standingPlan ? "linear-gradient(135deg, #ecfdf5 0%, #f0fdfa 100%)" : C.accentLight,
                border: `1px solid ${standingPlan ? "#6ee7b7" : "#fcd34d"}`,
                borderRadius: "14px", padding: "12px 16px",
                display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px",
              }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: "0.9rem", color: standingPlan ? "#065f46" : "#92400e" }}>
                    {standingPlan ? `🔄 Currently Active: ${standingPlan.diet_type}` : "⚠️ No Standing Diet Assigned Yet"}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: standingPlan ? "#047857" : "#b45309", marginTop: "2px" }}>
                    {standingPlan
                      ? `Auto-schedules every session daily (since ${standingPlan.started_at}) until changed or discharged.`
                      : "Pick a Diet Type below once — Morning to Dinner / Liquid feeds will auto-schedule every day."}
                  </div>
                </div>
                {standingPlan && (
                  <button
                    type="button"
                    disabled={savingPlan}
                    onClick={handleCancelStandingDiet}
                    style={{
                      padding: "7px 13px",
                      borderRadius: "10px",
                      border: "1px solid #fca5a5",
                      background: "#fef2f2",
                      color: "#b91c1c",
                      fontWeight: 700,
                      fontSize: "0.78rem",
                      cursor: savingPlan ? "not-allowed" : "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {savingPlan ? "Stopping..." : "🛑 Stop Diet"}
                  </button>
                )}
              </div>

              {/* Quick Pick Diet Chips + Searchable Dropdown */}
              <Card>
                <SectionLabel>
                  <span>1. Choose Diet Type</span>
                  <span style={{ fontSize: "0.7rem", color: C.primary, fontWeight: 700 }}>{todayWeekday} Schedule</span>
                </SectionLabel>

                <div style={{ marginBottom: "10px" }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: C.textFaint, marginBottom: "6px" }}>MEAL DIETS (WEEKLY CYCLE)</div>
                  <DietChipGrid>
                    {QUICK_MEAL_DIETS.filter((n) => dietMasters.some((m) => m.diet_name.toUpperCase() === n)).map((name) => (
                      <DietChip
                        key={name}
                        type="button"
                        active={selectedDiet.toUpperCase() === name}
                        onClick={() => setSelectedDiet(name)}
                      >
                        {selectedDiet.toUpperCase() === name && <FiCheck size={14} />}
                        {name}
                      </DietChip>
                    ))}
                  </DietChipGrid>
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: C.textFaint, marginBottom: "6px" }}>LIQUID DIETS (2-HOURLY FEEDS 6AM–10PM)</div>
                  <DietChipGrid>
                    {QUICK_LIQUID_DIETS.filter((n) => dietMasters.some((m) => m.diet_name.toUpperCase() === n)).map((name) => (
                      <DietChip
                        key={name}
                        type="button"
                        active={selectedDiet.toUpperCase() === name}
                        onClick={() => setSelectedDiet(name)}
                      >
                        🥤 {name}
                      </DietChip>
                    ))}
                  </DietChipGrid>
                </div>

                {/* Search All Diets */}
                <div style={{ position: "relative" }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <FiSearch size={15} style={{ position: "absolute", left: "12px", color: C.textFaint }} />
                    <input
                      type="text"
                      placeholder="Or search all 22 diet types..."
                      value={showDietDropdown ? dietSearch : selectedDiet}
                      onFocus={() => { setDietSearch(""); setShowDietDropdown(true); }}
                      onChange={(e) => { setDietSearch(e.target.value); setShowDietDropdown(true); }}
                      style={{
                        width: "100%", padding: "10px 36px", borderRadius: "10px",
                        border: `1px solid ${C.border}`, fontSize: "0.86rem", fontWeight: 600, outline: "none",
                      }}
                    />
                    <FiChevronDown size={16} style={{ position: "absolute", right: "12px", color: C.textFaint }} />
                  </div>
                  {showDietDropdown && (
                    <div style={{
                      position: "absolute", top: "100%", left: 0, right: 0, zIndex: 50,
                      background: "#fff", border: `1px solid ${C.border}`, borderRadius: "12px",
                      marginTop: "6px", maxHeight: "220px", overflowY: "auto", boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                    }}>
                      {dietMasters
                        .filter((d) => d.diet_name.toLowerCase().includes(dietSearch.toLowerCase()))
                        .map((d) => (
                          <div
                            key={d.diet_id}
                            onClick={() => { setSelectedDiet(d.diet_name); setShowDietDropdown(false); setDietSearch(""); }}
                            style={{
                              padding: "10px 14px", cursor: "pointer", display: "flex", justifyContent: "space-between",
                              borderBottom: "1px solid #f1f5f9", fontSize: "0.85rem", fontWeight: 600,
                            }}
                          >
                            <span>{d.diet_name}</span>
                            <span style={{ fontSize: "0.75rem", color: C.primary }}>{d.schedule_type === "liquid_hourly" ? "2-Hr Liquid" : "Weekly"}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </Card>

              {/* Live Full-Day Menu Preview */}
              {currentDietData && (
                <Card>
                  <SectionLabel>
                    <span>2. Auto-Schedule Preview ({todayWeekday}) — {currentDietData.diet_name}</span>
                  </SectionLabel>
                  {currentDietData.schedule_type === "liquid_hourly" && Array.isArray(currentDietData.liquid_schedule) && currentDietData.liquid_schedule.length > 0 ? (
                    <ScheduleGrid>
                      {currentDietData.liquid_schedule.map((slot, idx) => (
                        <ScheduleItem key={idx}>
                          <span style={{ fontSize: "1rem" }}>🥤</span>
                          <div>
                            <div style={{ fontSize: "0.72rem", fontWeight: 800, color: C.primaryDark }}>{slot.time}</div>
                            <div style={{ fontSize: "0.84rem", fontWeight: 700, color: C.textMain }}>{slot.label || `${slot.item} ${slot.qty}`}</div>
                          </div>
                        </ScheduleItem>
                      ))}
                    </ScheduleGrid>
                  ) : currentDietData.weekly_menu?.[todayWeekday] ? (
                    <ScheduleGrid>
                      {[
                        { k: "Morning", i: "🌅" },
                        { k: "Breakfast", i: "🍽️" },
                        { k: "Mid morning", i: "🥤" },
                        { k: "Lunch", i: "🍱" },
                        { k: "Evening", i: "☕" },
                        { k: "Dinner", i: "🌙" },
                      ].map((s) => {
                        const list = currentDietData.weekly_menu[todayWeekday][s.k] || [];
                        const text = list.map((x) => x.label || x.item).join(", ");
                        if (!text) return null;
                        return (
                          <ScheduleItem key={s.k}>
                            <span style={{ fontSize: "1.05rem" }}>{s.i}</span>
                            <div>
                              <div style={{ fontSize: "0.72rem", fontWeight: 800, color: C.textMuted, textTransform: "uppercase" }}>{s.k}</div>
                              <div style={{ fontSize: "0.84rem", fontWeight: 600, color: C.textMain }}>{text}</div>
                            </div>
                          </ScheduleItem>
                        );
                      })}
                    </ScheduleGrid>
                  ) : (
                    <div style={{ fontSize: "0.84rem", color: C.textMuted }}>
                      Breakfast: {currentDietData.morning_items || "-"} · Lunch: {currentDietData.afternoon_items || "-"} · Dinner: {currentDietData.dinner_items || "-"}
                    </div>
                  )}
                </Card>
              )}

              {/* Notes & Change Reason */}
              <Card>
                <SectionLabel>3. Clinical / Dietary Remarks (Optional)</SectionLabel>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <input
                    type="text"
                    placeholder="Special diet note / Remarks (e.g. No sugar, Less salt)..."
                    value={specialNote}
                    onChange={(e) => setSpecialNote(e.target.value)}
                    style={{ padding: "9px 12px", borderRadius: "10px", border: `1px solid ${C.border}`, fontSize: "0.84rem", outline: "none" }}
                  />
                  <input
                    type="text"
                    placeholder="Kitchen instructions (e.g. Warm milk only)..."
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    style={{ padding: "9px 12px", borderRadius: "10px", border: `1px solid ${C.border}`, fontSize: "0.84rem", outline: "none" }}
                  />
                </div>
                {standingPlan && selectedDiet && selectedDiet.toUpperCase() !== standingPlan.diet_type.toUpperCase() && (
                  <input
                    type="text"
                    placeholder="Reason for changing diet (e.g. Doctor advised Soft diet)..."
                    value={changeReason}
                    onChange={(e) => setChangeReason(e.target.value)}
                    style={{
                      width: "100%", marginTop: "10px", padding: "9px 12px", borderRadius: "10px",
                      border: "1px solid #6ee7b7", background: "#f0fdf4", fontSize: "0.84rem", outline: "none",
                    }}
                  />
                )}
              </Card>
            </>
          )}

          {activeTab === "extras" && (
            <>
              <Card>
                <SectionLabel>Meal Session (For One-Time Extra / Single Order)</SectionLabel>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {MEAL_SESSIONS.map((s) => (
                    <DietChip
                      key={s.id}
                      type="button"
                      active={mealSession === s.id}
                      onClick={() => { if (!isReadOnly) { setMealSession(s.id); setLiquidOnly(s.id === "Liquids"); } }}
                    >
                      <span>{s.icon}</span>
                      <span>{s.label}</span>
                      <span style={{ fontSize: "0.7rem", opacity: 0.7 }}>({s.time})</span>
                    </DietChip>
                  ))}
                </div>
              </Card>

              <Card>
                <SectionLabel>
                  <span>A La Carte / Extras ({activeRoomFilter})</span>
                  <div style={{ display: "flex", gap: "6px" }}>
                    {["AUTO", "VIP", "NORMAL", "ALL"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setExtraRoomTab(t)}
                        style={{
                          padding: "3px 9px", borderRadius: "6px", fontSize: "0.72rem", fontWeight: 700, cursor: "pointer",
                          border: `1px solid ${extraRoomTab === t ? C.primary : C.border}`,
                          background: extraRoomTab === t ? C.primaryLight : "#fff",
                          color: extraRoomTab === t ? C.primaryDark : C.textMuted,
                        }}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </SectionLabel>

                <div style={{ position: "relative", marginBottom: "10px" }}>
                  <FiSearch size={14} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: C.textFaint }} />
                  <input
                    type="text"
                    placeholder="Search extras (soup, milk, egg, porridge...)..."
                    value={extraSearch}
                    onChange={(e) => setExtraSearch(e.target.value)}
                    style={{ width: "100%", padding: "9px 12px 9px 34px", borderRadius: "10px", border: `1px solid ${C.border}`, fontSize: "0.84rem", outline: "none" }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(235px, 1fr))", gap: "8px", maxHeight: "280px", overflowY: "auto" }}>
                  {(Array.isArray(extraMasters) ? extraMasters : [])
                    .filter((e) => {
                      if (extras[e.extra_id]?.checked) return true;
                      if (activeRoomFilter !== "ALL" && e.room_type && e.room_type !== activeRoomFilter) return false;
                      if (liquidOnly && !isLiquidExtra(e)) return false;
                      if (extraMealFilter === "SESSION" && mealSession !== "Liquids") {
                        const sessions = Array.isArray(e.meal_sessions) && e.meal_sessions.length > 0 ? e.meal_sessions : ["Breakfast", "Lunch", "Snacks", "Dinner"];
                        if (!sessions.includes(mealSession)) return false;
                      }
                      if (extraSearch) {
                        const q = extraSearch.toLowerCase();
                        return (e.clean_name || e.item_name || "").toLowerCase().includes(q);
                      }
                      return true;
                    })
                    .map((e) => {
                      const isChecked = !!extras[e.extra_id]?.checked;
                      const qty = extras[e.extra_id]?.qty || 1;
                      return (
                        <ExtraCard
                          key={e.extra_id}
                          active={isChecked}
                          onClick={() => !isReadOnly && setExtras((p) => ({ ...p, [e.extra_id]: { checked: !isChecked, qty } }))}
                        >
                          <span style={{ fontSize: "1.1rem" }}>{e.room_type === "VIP" ? "⭐" : "✨"}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: "0.82rem", color: C.textMain, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {e.clean_name || e.item_name}
                            </div>
                            <div style={{ fontSize: "0.72rem", color: C.textMuted }}>
                              {e.serving_size ? `${e.serving_size} · ` : ""}{e.price > 0 ? `₹${e.price}` : "Free"}
                            </div>
                          </div>
                          {isChecked && (
                            <div onClick={(ev) => ev.stopPropagation()} style={{ display: "flex", alignItems: "center", gap: "6px", background: "#fff", border: `1px solid ${C.emerald}`, borderRadius: "8px", padding: "2px 6px" }}>
                              <button type="button" onClick={() => setExtras((p) => qty <= 1 ? { ...p, [e.extra_id]: { checked: false, qty: 1 } } : { ...p, [e.extra_id]: { checked: true, qty: qty - 1 } })} style={{ border: "none", background: "none", fontWeight: 800, cursor: "pointer" }}>-</button>
                              <span style={{ fontWeight: 800, fontSize: "0.8rem" }}>{qty}</span>
                              <button type="button" onClick={() => setExtras((p) => ({ ...p, [e.extra_id]: { checked: true, qty: qty + 1 } }))} style={{ border: "none", background: "none", fontWeight: 800, cursor: "pointer" }}>+</button>
                            </div>
                          )}
                        </ExtraCard>
                      );
                    })}
                </div>
              </Card>

              <Card>
                <SectionLabel>Clinical / Dietary Remarks (Optional)</SectionLabel>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <input
                    type="text"
                    placeholder="Special diet note / Remarks..."
                    value={specialNote}
                    onChange={(e) => setSpecialNote(e.target.value)}
                    disabled={isReadOnly}
                    style={{ padding: "9px 12px", borderRadius: "10px", border: `1px solid ${C.border}`, fontSize: "0.84rem", outline: "none" }}
                  />
                  <input
                    type="text"
                    placeholder="Kitchen instructions..."
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    disabled={isReadOnly}
                    style={{ padding: "9px 12px", borderRadius: "10px", border: `1px solid ${C.border}`, fontSize: "0.84rem", outline: "none" }}
                  />
                </div>
              </Card>
            </>
          )}

          {activeTab === "history" && (
            <>
              {planHistory.length > 0 && (
                <Card>
                  <SectionLabel>Standing Diet Change History</SectionLabel>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {planHistory.map((p) => (
                      <div key={p.plan_id} style={{
                        padding: "10px 12px", borderRadius: "10px",
                        border: `1px solid ${p.is_active ? "#6ee7b7" : C.border}`,
                        background: p.is_active ? "#ecfdf5" : "#f8fafc",
                        display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px",
                      }}>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: "0.85rem", color: C.textMain }}>
                            {p.diet_type} {p.is_active && <span style={{ color: "#059669", fontSize: "0.75rem" }}>(ACTIVE)</span>}
                          </div>
                          <div style={{ fontSize: "0.75rem", color: C.textMuted }}>
                            {p.change_reason || "Assigned"} · By {p.started_by || "-"}
                          </div>
                        </div>
                        <div style={{ fontSize: "0.75rem", color: C.textMuted, textAlign: "right" }}>
                          <div>Started: {p.started_at}</div>
                          {p.ended_at && <div>Ended: {p.ended_at}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              <Card>
                <SectionLabel>Meal Order History</SectionLabel>
                {history.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "24px", color: C.textFaint, fontSize: "0.85rem" }}>
                    No meal orders generated yet. Assign a Standing Diet to auto-schedule today's meals!
                  </div>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
                      <thead>
                        <tr style={{ background: "#f1f5f9", textAlign: "left", color: C.textMuted }}>
                          <th style={{ padding: "8px 10px" }}>Date / Session</th>
                          <th style={{ padding: "8px 10px" }}>Diet & Items</th>
                          <th style={{ padding: "8px 10px" }}>Status</th>
                          <th style={{ padding: "8px 10px", textAlign: "right" }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {history.map((h) => (
                          <tr key={h.diet_id} style={{ borderBottom: `1px solid ${C.border}` }}>
                            <td style={{ padding: "8px 10px" }}>
                              <div style={{ fontWeight: 700 }}>{h.meal_time}</div>
                              <div style={{ fontSize: "0.72rem", color: C.textFaint }}><FiClock size={10} /> {h.order_date}</div>
                            </td>
                            <td style={{ padding: "8px 10px" }}>
                              <div style={{ fontWeight: 700, color: C.primaryDark }}>{h.diet_type}</div>
                              <div style={{ fontSize: "0.74rem", color: C.textMuted }}>{h.food_items || "-"}</div>
                            </td>
                            <td style={{ padding: "8px 10px" }}>
                              <span style={{
                                padding: "2px 8px", borderRadius: "999px", fontSize: "0.72rem", fontWeight: 800,
                                background: h.status === "Delivered" ? "#dcfce7" : h.status === "Cancelled" ? "#fee2e2" : "#e0f2fe",
                                color: h.status === "Delivered" ? "#166534" : h.status === "Cancelled" ? "#b91c1c" : "#0369a1",
                              }}>
                                {h.status}
                              </span>
                            </td>
                            <td style={{ padding: "8px 10px", textAlign: "right" }}>
                              {h.status === "Ordered" && (
                                <button type="button" onClick={() => loadOrderForEditing(h)} style={{ marginRight: "6px", border: "none", background: C.primaryLight, color: C.primaryDark, padding: "4px 8px", borderRadius: "6px", fontWeight: 700, cursor: "pointer", fontSize: "0.75rem" }}>
                                  Edit
                                </button>
                              )}
                              {(h.status === "Ordered" || h.status === "Received") && (
                                <button type="button" onClick={() => handleCancelOrder(h.diet_id)} style={{ border: "none", background: "#fee2e2", color: "#b91c1c", padding: "4px 8px", borderRadius: "6px", fontWeight: 700, cursor: "pointer", fontSize: "0.75rem" }}>
                                  Cancel
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </>
          )}
        </Body>

        <Footer>
          <div style={{ fontSize: "0.82rem", color: C.textMuted, fontWeight: 600 }}>
            {activeTab === "extras" && extrasTotal > 0 ? `Extras Total: ₹${extrasTotal}` : standingPlan ? `Active Standing Diet: ${standingPlan.diet_type}` : "Select a diet to auto-schedule daily"}
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <SecondaryBtn type="button" onClick={onClose}>Close</SecondaryBtn>
            {activeTab === "extras" ? (
              <PrimaryBtn type="button" onClick={handlePlaceOrder} disabled={saving || (!selectedDiet && !standingPlan?.diet_type) || isReadOnly}>
                {saving ? "Saving..." : editingOrderId ? "Update Single Meal" : "Confirm Single Meal / Extras"}
              </PrimaryBtn>
            ) : (
              <PrimaryBtn type="button" onClick={handleAssignStandingDiet} disabled={savingPlan || !selectedDiet || !rp.ipNo || rp.ipNo === "-"}>
                {savingPlan ? "Activating..." : standingPlan ? "🔄 Update Standing Diet (Auto Daily)" : "🔄 Set Standing Diet (Auto Daily)"}
              </PrimaryBtn>
            )}
          </div>
        </Footer>
      </ModalContainer>
    </Overlay>
  );
};

export default DietOrderModal;
