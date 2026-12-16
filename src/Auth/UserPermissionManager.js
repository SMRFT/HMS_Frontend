import React, { useState, useEffect, useMemo } from 'react';
import styled, { keyframes } from 'styled-components';
import { toast } from 'react-toastify';
import apiRequest, { fetchUserPermissions, updateUserPermissions, fetchAllEmployees, fetchSidebarMapping, fetchOutlets } from './apiRequest';
import { PAGE_PERMISSIONS } from './FrontendPageMapping';
import { FiSave, FiSearch, FiCheck, FiShield, FiCopy, FiX, FiCheckCircle, FiRefreshCw, FiArrowRight } from 'react-icons/fi';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const PageWrapper = styled.div`
  background: #f8fafc;
  height: calc(100vh - 64px);
  overflow: hidden;
  padding: 20px 32px;
  font-family: 'Outfit', 'Inter', -apple-system, sans-serif;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;

  @media (max-width: 900px) {
    padding: 16px;
    height: auto;
    overflow: auto;
  }
`;

const TopBanner = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-shrink: 0;

  .title-group {
    h1 {
      font-size: 1.75rem;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 4px 0;
      letter-spacing: -0.02em;
    }
    p {
      font-size: 0.88rem;
      color: #64748b;
      margin: 0;
    }
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 12px;

    .btn-discard {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      color: #475569;
      font-size: 0.88rem;
      font-weight: 700;
      padding: 9px 18px;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.2s ease;
      &:hover { background: #f8fafc; }
    }

    .btn-copy {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #ffffff;
      border: 1px solid #0d9488;
      color: #0d9488;
      font-size: 0.88rem;
      font-weight: 700;
      padding: 9px 18px;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.2s ease;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);

      &:hover {
        background: #f0fdf4;
      }
    }

    .btn-save {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #0d9488;
      color: #ffffff;
      border: none;
      font-size: 0.88rem;
      font-weight: 700;
      padding: 9px 24px;
      border-radius: 12px;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(13, 148, 136, 0.25);
      transition: all 0.2s ease;

      &:hover {
        background: #0f766e;
      }
    }
  }
`;

const MainLayout = styled.div`
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 24px;
  flex: 1;
  min-height: 0;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

// ── Left Panel: Employees List ──
const LeftPanel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: calc(100vh - 160px);
  overflow: hidden;
`;

const SearchInputWrapper = styled.div`
  position: relative;
  flex-shrink: 0;
  
  svg {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
    font-size: 16px;
  }

  input {
    width: 100%;
    padding: 10px 14px 10px 40px;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    background: #ffffff;
    font-size: 0.85rem;
    color: #0f172a;
    box-sizing: border-box;

    &:focus {
      outline: none;
      border-color: #0d9488;
      box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.1);
    }
  }
`;

const DeptChipsRow = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;

  &::-webkit-scrollbar {
    height: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
  }
`;

const Chip = styled.button`
  background: ${props => props.$active ? '#0d9488' : '#ffffff'};
  color: ${props => props.$active ? '#ffffff' : '#475569'};
  border: ${props => props.$active ? 'none' : '1px solid #e2e8f0'};
  font-size: 0.78rem;
  font-weight: 700;
  padding: 6px 14px;
  border-radius: 20px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.$active ? '#0d9488' : '#f1f5f9'};
  }
`;

const EmployeeCardsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
  overflow-y: auto;
  padding-right: 4px;

  &::-webkit-scrollbar {
    width: 5px;
  }
  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
  }
`;

const EmployeeCard = styled.div`
  background: ${props => props.$active ? '#0d9488' : '#ffffff'};
  color: ${props => props.$active ? '#ffffff' : '#0f172a'};
  border: ${props => props.$active ? 'none' : '1px solid #f1f5f9'};
  border-radius: 16px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: ${props => props.$active ? '0 8px 20px rgba(13, 148, 136, 0.25)' : '0 1px 3px rgba(0, 0, 0, 0.04)'};

  &:hover {
    transform: translateY(-1px);
    border-color: #0d9488;
  }

  .avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: ${props => props.$active ? 'rgba(255, 255, 255, 0.2)' : '#e2e8f0'};
    color: ${props => props.$active ? '#ffffff' : '#475569'};
    font-weight: 800;
    font-size: 1.1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .emp-info {
    flex: 1;
    min-width: 0;

    .name-row {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 2px;

      h4 {
        font-size: 0.92rem;
        font-weight: 700;
        margin: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .badge-id {
        font-size: 0.7rem;
        font-weight: 600;
        background: ${props => props.$active ? 'rgba(255, 255, 255, 0.25)' : '#f1f5f9'};
        color: ${props => props.$active ? '#ffffff' : '#64748b'};
        padding: 2px 6px;
        border-radius: 6px;
      }
    }

    .meta {
      font-size: 0.75rem;
      color: ${props => props.$active ? 'rgba(255, 255, 255, 0.85)' : '#64748b'};
      margin-bottom: 3px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .pages-count {
      font-size: 0.72rem;
      font-weight: 600;
      color: ${props => props.$active ? 'rgba(255, 255, 255, 0.9)' : '#0d9488'};
    }
  }

  .check-icon {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    flex-shrink: 0;
  }
`;

// ── Right Panel: Permissions Management ──
const RightPanel = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
  height: calc(100vh - 210px);
  overflow: hidden;
`;

const PermissionsScrollArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding-right: 6px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-top: 16px;

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 6px;
  }
`;

const SelectedEmpHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f1f5f9;

  .emp-title {
    h3 {
      font-size: 1.25rem;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 4px 0;
    }
    span {
      font-size: 0.82rem;
      color: #64748b;
    }
  }

  .controls-group {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
`;

const StatusPillGroup = styled.div`
  display: flex;
  background: #f1f5f9;
  padding: 3px;
  border-radius: 10px;

  button {
    border: none;
    background: transparent;
    padding: 6px 12px;
    font-size: 0.78rem;
    font-weight: 700;
    color: #64748b;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;

    &.active {
      background: #ffffff;
      color: #0f172a;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.06);
    }
  }
`;

const SmallSearchInput = styled.div`
  position: relative;
  svg {
    position: absolute;
    left: 10px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
    font-size: 14px;
  }
  input {
    padding: 6px 12px 6px 32px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    font-size: 0.8rem;
    width: 180px;
    &:focus {
      outline: none;
      border-color: #0d9488;
    }
  }
`;

const CategorySection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;

  .cat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #f1f5f9;
    padding-bottom: 8px;

    .cat-title {
      font-size: 0.75rem;
      font-weight: 800;
      color: #64748b;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    .cat-actions {
      display: flex;
      gap: 12px;
      span {
        font-size: 0.78rem;
        font-weight: 700;
        color: #0d9488;
        cursor: pointer;
        &:hover { text-decoration: underline; }
        &.clear { color: #94a3b8; }
      }
    }
  }
`;

const PermCardsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
`;

const PermCard = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: all 0.2s ease;

  &:hover {
    border-color: #cbd5e1;
    background: #ffffff;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
  }

  .card-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;

    .info {
      h5 {
        font-size: 0.92rem;
        font-weight: 700;
        color: #0f172a;
        margin: 0 0 2px 0;
      }
      .route {
        font-size: 0.75rem;
        color: #94a3b8;
      }
    }
  }

  .actions-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 4px;
  }
`;

const ToggleSwitch = styled.label`
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  flex-shrink: 0;

  input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .slider {
    position: absolute;
    cursor: pointer;
    inset: 0;
    background-color: #cbd5e1;
    transition: 0.3s;
    border-radius: 24px;

    &:before {
      position: absolute;
      content: "";
      height: 18px;
      width: 18px;
      left: 3px;
      bottom: 3px;
      background-color: white;
      transition: 0.3s;
      border-radius: 50%;
    }
  }

  input:checked + .slider {
    background-color: #0d9488;
  }

  input:checked + .slider:before {
    transform: translateX(20px);
  }
`;

const SubActionPill = styled.button`
  border: ${props => props.$active ? 'none' : '1px solid #cbd5e1'};
  background: ${props => props.$active ? '#0d9488' : '#ffffff'};
  color: ${props => props.$active ? '#ffffff' : '#64748b'};
  font-size: 0.72rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: ${props => props.$active ? '#0d9488' : '#f1f5f9'};
  }
`;

const OutletActionPill = styled.button`
  border: ${props => props.$active ? '1px solid #0d9488' : '1px solid #cbd5e1'};
  background: ${props => props.$active ? '#ccfbf1' : '#ffffff'};
  color: ${props => props.$active ? '#0f766e' : '#64748b'};
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  transition: all 0.15s ease;

  &:hover {
    border-color: #0d9488;
    color: #0f766e;
    background: ${props => props.$active ? '#ccfbf1' : '#f0fdfa'};
  }
`;

// ── Bottom Fixed Action Footer ──
const StickyFooter = styled.div`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  padding: 14px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 1000;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.05);

  .status-text {
    font-size: 0.85rem;
    color: #64748b;
    font-weight: 500;
  }

  .btns {
    display: flex;
    gap: 12px;

    .btn-discard {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      color: #475569;
      font-size: 0.85rem;
      font-weight: 700;
      padding: 9px 20px;
      border-radius: 10px;
      cursor: pointer;
      &:hover { background: #f8fafc; }
    }

    .btn-save {
      background: #0d9488;
      color: #ffffff;
      border: none;
      font-size: 0.85rem;
      font-weight: 700;
      padding: 9px 24px;
      border-radius: 10px;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(13, 148, 136, 0.25);
      &:hover { background: #0f766e; }
    }
  }
`;

// ── Copy Permissions Modal Component ──
const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  padding: 20px;
`;

const ModalCard = styled.div`
  background: #ffffff;
  width: 100%;
  max-width: 980px;
  max-height: 88vh;
  border-radius: 20px;
  box-shadow: 0 25px 60px -15px rgba(15, 23, 42, 0.35);
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
  animation: ${fadeIn} 0.25s cubic-bezier(0.16, 1, 0.3, 1);

  @media (max-width: 860px) {
    max-width: 96vw;
    max-height: 94vh;
  }
`;

const ModalCloseBtn = styled.button`
  position: absolute;
  top: 18px;
  right: 20px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #f1f5f9;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s ease;
  z-index: 10;

  &:hover {
    background: #e2e8f0;
    color: #0f172a;
    transform: scale(1.05);
  }
`;

// MAIN COMPONENT
const UserPermissionManager = () => {
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedEmpId, setSelectedEmpId] = useState(null);

  const [permissions, setPermissions] = useState([]);
  const [selectedSubPerms, setSelectedSubPerms] = useState({});
  const [selectedPageOutlets, setSelectedPageOutlets] = useState({});
  const [allOutletsList, setAllOutletsList] = useState([]);
  const [nursingStationsList, setNursingStationsList] = useState([]);
  const [assignedNursingStations, setAssignedNursingStations] = useState([]);
  const [legacyPermissions, setLegacyPermissions] = useState({});
  const [empPermissionsMap, setEmpPermissionsMap] = useState({});
  const [pageSearchTerm, setPageSearchTerm] = useState("");
  const [pageStatusFilter, setPageStatusFilter] = useState("all");
  const [sidebarData, setSidebarData] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isLoadingPerms, setIsLoadingPerms] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Copy Permissions Modal state
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [copySourceEmpId, setCopySourceEmpId] = useState(null);
  const [copyTargetEmpIds, setCopyTargetEmpIds] = useState([]);
  const [copySourceSearch, setCopySourceSearch] = useState('');
  const [copyTargetSearch, setCopyTargetSearch] = useState('');

  useEffect(() => {
    const init = async () => {
      setIsLoadingList(true);
      try {
        const [empData, sidebar, outletsRes, wardsRes] = await Promise.all([
          fetchAllEmployees(),
          fetchSidebarMapping(),
          fetchOutlets(),
          apiRequest(`${process.env.REACT_APP_BACKEND_HMS_BASE_URL}get_wards_list/`, "GET").catch(() => null),
        ]);
        setEmployees(empData || []);
        setSidebarData(sidebar || []);
        setAllOutletsList(Array.isArray(outletsRes) ? outletsRes : []);
        const rawWards = Array.isArray(wardsRes?.data?.data)
          ? wardsRes.data.data
          : Array.isArray(wardsRes?.data)
          ? wardsRes.data
          : [];
        setNursingStationsList(rawWards.map(w => w.ward_name || w.nursing_station_name).filter(Boolean));

        const initialMap = {};
        (empData || []).forEach(emp => {
          let count = 0;
          if (Array.isArray(emp.hms_pages) && emp.hms_pages.length > 0) {
            count = emp.hms_pages.length;
          } else if (emp.allowed_pages) {
            if (Array.isArray(emp.allowed_pages)) {
              count = emp.allowed_pages.length;
            } else if (typeof emp.allowed_pages === 'object') {
              const pKeys = Object.keys(emp.allowed_pages).filter(k => k.startsWith('p_'));
              if (pKeys.length > 0) {
                const uniqueIds = new Set(pKeys.map(k => k.split('_')[1]));
                count = uniqueIds.size;
              } else {
                count = Object.keys(emp.allowed_pages).length;
              }
            }
          }
          initialMap[emp.employeeId] = count;
        });
        setEmpPermissionsMap(initialMap);

        if (empData && empData.length > 0) {
          setSelectedEmpId(empData[0].employeeId);
        }
      } catch (e) {
        toast.error("Failed to load initial data");
      } finally {
        setIsLoadingList(false);
      }
    };
    init();
  }, []);

  const departmentList = useMemo(() => {
    const set = new Set(["All"]);
    (employees || []).forEach(emp => {
      if (emp?.department) set.add(emp.department);
    });
    return Array.from(set);
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return (employees || []).filter(emp => {
      if (!emp) return false;
      const name = (emp.employeeName || "").toLowerCase();
      const id = String(emp.employeeId || "").toLowerCase();
      const term = (searchTerm || "").toLowerCase();
      const matchesSearch = !term || name.includes(term) || id.includes(term);
      const matchesDept = selectedDept === "All" || emp.department === selectedDept;
      return matchesSearch && matchesDept;
    });
  }, [employees, searchTerm, selectedDept]);

  const filteredCopySourceEmployees = useMemo(() => {
    if (!copySourceSearch.trim()) return employees;
    const q = copySourceSearch.trim().toLowerCase();
    return (employees || []).filter(emp =>
      (emp.employeeName || '').toLowerCase().includes(q) ||
      (emp.employeeId || '').toLowerCase().includes(q) ||
      (emp.department || '').toLowerCase().includes(q) ||
      (emp.designation || '').toLowerCase().includes(q)
    );
  }, [employees, copySourceSearch]);

  const filteredCopyTargetEmployees = useMemo(() => {
    const list = (employees || []).filter(e => e.employeeId !== copySourceEmpId);
    if (!copyTargetSearch.trim()) return list;
    const q = copyTargetSearch.trim().toLowerCase();
    return list.filter(emp =>
      (emp.employeeName || '').toLowerCase().includes(q) ||
      (emp.employeeId || '').toLowerCase().includes(q) ||
      (emp.department || '').toLowerCase().includes(q) ||
      (emp.designation || '').toLowerCase().includes(q)
    );
  }, [employees, copySourceEmpId, copyTargetSearch]);

  const selectedEmployeeObj = useMemo(() => {
    return (employees || []).find(e => e?.employeeId === selectedEmpId) || null;
  }, [employees, selectedEmpId]);

  useEffect(() => {
    if (!selectedEmpId || sidebarData.length === 0) {
      setPermissions([]);
      setSelectedSubPerms({});
      return;
    }

    const loadPerms = async () => {
      setIsLoadingPerms(true);
      try {
        const response = await fetchUserPermissions(selectedEmpId);

        if (response) {
          const sub = {};
          const managedStrings = new Set();
          let allIncomingMapping = {};

          if (response.allowed_pages && typeof response.allowed_pages === 'object' && !Array.isArray(response.allowed_pages)) {
            allIncomingMapping = { ...response.allowed_pages };
          } else if (Array.isArray(response.allowed_pages)) {
            response.allowed_pages.forEach(s => {
              allIncomingMapping[String(s).trim()] = String(s).trim();
            });
          }

          const incomingHmsPages = new Set((response.hms_pages || []).map(id => Number(id)));
          const allIncomingValues = new Set(Object.values(allIncomingMapping).map(v => String(v).trim()));
          const allIncomingKeys = new Set(Object.keys(allIncomingMapping).map(k => String(k).trim()));

          const activePageIds = new Set();
          const hasHmsPages = incomingHmsPages.size > 0;

          sidebarData.forEach(group => {
            (group.pages || []).forEach(page => {
              const pMap = page.permissions || {};
              const pId = Number(page.page_id);
              const pRoute = String(page.route || '').trim();

              if (typeof pMap === 'object' && !Array.isArray(pMap)) {
                Object.values(pMap).forEach(v => managedStrings.add(String(v).trim()));
              }

              let isPageActive = false;

              if (hasHmsPages) {
                // Strict Page-ID-first authority: a page is active IF AND ONLY IF its page_id is in incomingHmsPages
                if (incomingHmsPages.has(pId)) {
                  isPageActive = true;
                }
              } else {
                // Fallback for legacy users without hms_pages: strictly match by page route
                if (pRoute && (allIncomingKeys.has(pRoute) || allIncomingValues.has(pRoute))) {
                  isPageActive = true;
                }
              }

              // Evaluate sub-permissions ONLY for active pages (never allow sub-permissions to activate other pages)
              if (isPageActive) {
                activePageIds.add(pId);

                if (typeof pMap === 'object' && !Array.isArray(pMap) && Object.keys(pMap).length > 0) {
                  // Check scoped keys first: p_{pId}_{k}
                  const scopedKeysFound = [];
                  Object.keys(pMap).forEach(k => {
                    const scopedKey = `p_${pId}_${k}`;
                    if (allIncomingMapping[scopedKey] !== undefined) {
                      scopedKeysFound.push(k);
                    }
                  });

                  if (scopedKeysFound.length > 0) {
                    sub[pId] = scopedKeysFound;
                  } else {
                    // Legacy fallback: check if exact key exists and matches value or legacy keys
                    const legacyMatched = [];
                    Object.entries(pMap).forEach(([k, v]) => {
                      if (allIncomingMapping[k] === v || (allIncomingKeys.has(k) && !allIncomingKeys.has(`p_${pId}_${k}`))) {
                        legacyMatched.push(k);
                      }
                    });
                    sub[pId] = legacyMatched.length > 0 ? legacyMatched : Object.keys(pMap);
                  }
                } else {
                  sub[pId] = [];
                }
              }
            });
          });

          const legacy = {};
          Object.entries(allIncomingMapping).forEach(([k, v]) => {
            if (!k.startsWith('p_') && !managedStrings.has(String(v).trim()) && !managedStrings.has(String(k).trim())) {
              legacy[k] = v;
            }
          });

          // Load per-page outlet mapping
          const incomingPageOutlets = (response.page_outlets && typeof response.page_outlets === 'object') ? response.page_outlets : {};
          const subOutlets = {};

          sidebarData.forEach(group => {
            (group.pages || []).forEach(page => {
              const pId = Number(page.page_id);
              const rawCodes = Array.isArray(page.outlet_codes) && page.outlet_codes.length > 0 
                ? page.outlet_codes 
                : (page.outlet_code ? [page.outlet_code] : []);
              const availableCodes = rawCodes.filter(c => c && c !== 'GLOBAL');

              if (activePageIds.has(pId)) {
                if (incomingPageOutlets[pId] || incomingPageOutlets[String(pId)]) {
                  const saved = incomingPageOutlets[pId] || incomingPageOutlets[String(pId)];
                  subOutlets[pId] = Array.isArray(saved) ? saved : [];
                } else {
                  subOutlets[pId] = availableCodes;
                }
              }
            });
          });

          setPermissions(Array.from(activePageIds));
          setSelectedSubPerms(sub);
          setSelectedPageOutlets(subOutlets);
          setAssignedNursingStations(Array.isArray(response.assigned_nursing_stations) ? response.assigned_nursing_stations : []);
          setLegacyPermissions(legacy);
          setEmpPermissionsMap(prev => ({
            ...prev,
            [selectedEmpId]: activePageIds.size
          }));
        } else {
          setPermissions([]);
          setSelectedSubPerms({});
          setSelectedPageOutlets({});
        }
      } catch (error) {
        toast.error("Failed to load permissions");
      } finally {
        setIsLoadingPerms(false);
      }
    };

    loadPerms();
  }, [selectedEmpId, sidebarData]);

  const togglePagePermission = (pageId) => {
    if (pageId == null) return;

    setPermissions(prev => {
      if (prev.includes(pageId)) {
        setSelectedSubPerms(s => {
          const next = { ...s };
          delete next[pageId];
          return next;
        });
        setSelectedPageOutlets(o => {
          const next = { ...o };
          delete next[pageId];
          return next;
        });
        return prev.filter(p => p !== pageId);
      }

      // Auto-select all sub-permissions when page toggle is turned ON
      const pageInfo = sidebarData.flatMap(g => g?.pages || []).find(p => p?.page_id === pageId);
      if (pageInfo && pageInfo.permissions && typeof pageInfo.permissions === 'object' && !Array.isArray(pageInfo.permissions)) {
        setSelectedSubPerms(s => ({
          ...s,
          [pageId]: Object.keys(pageInfo.permissions)
        }));
      }

      // Auto-select all available outlets assigned to this page when page toggle is turned ON
      const rawCodes = Array.isArray(pageInfo?.outlet_codes) && pageInfo?.outlet_codes.length > 0
        ? pageInfo.outlet_codes
        : (pageInfo?.outlet_code ? [pageInfo.outlet_code] : []);
      const pageAssigned = rawCodes.filter(c => c && c !== 'GLOBAL');
      if (pageAssigned.length > 0) {
        setSelectedPageOutlets(o => ({
          ...o,
          [pageId]: [...pageAssigned]
        }));
      }

      return [...prev, pageId];
    });
  };

  const togglePageOutlet = (pageId, outletCode) => {
    setSelectedPageOutlets(prev => {
      const current = prev[pageId] || [];
      const next = current.includes(outletCode)
        ? current.filter(c => c !== outletCode)
        : [...current, outletCode];
      return { ...prev, [pageId]: next };
    });

    // Automatically enable page toggle if an outlet is selected
    setPermissions(prev => {
      if (!prev.includes(pageId)) {
        return [...prev, pageId];
      }
      return prev;
    });
  };

  const toggleSubPermission = (pageId, subKey) => {
    setSelectedSubPerms(prev => {
      const current = prev[pageId] || [];
      const next = current.includes(subKey)
        ? current.filter(k => k !== subKey)
        : [...current, subKey];
      return { ...prev, [pageId]: next };
    });

    // Automatically enable page toggle if any sub-permission is toggled
    setPermissions(prev => {
      if (!prev.includes(pageId)) {
        return [...prev, pageId];
      }
      return prev;
    });
  };

  const enableAllCategoryPages = (categoryPages) => {
    const newPageIds = new Set(permissions);
    const newSubPerms = { ...selectedSubPerms };
    const newPageOutlets = { ...selectedPageOutlets };

    (categoryPages || []).forEach(p => {
      if (!p) return;
      newPageIds.add(p.page_id);
      if (p.permissions && typeof p.permissions === 'object' && !Array.isArray(p.permissions)) {
        newSubPerms[p.page_id] = Object.keys(p.permissions);
      }
      const rawCodes = Array.isArray(p.outlet_codes) && p.outlet_codes.length > 0 
        ? p.outlet_codes 
        : (p.outlet_code ? [p.outlet_code] : []);
      const pageAssigned = rawCodes.filter(c => c && c !== 'GLOBAL');
      if (pageAssigned.length > 0) {
        newPageOutlets[p.page_id] = [...pageAssigned];
      }
    });

    setPermissions(Array.from(newPageIds));
    setSelectedSubPerms(newSubPerms);
    setSelectedPageOutlets(newPageOutlets);
  };

  const clearCategoryPages = (categoryPages) => {
    const idsToRemove = new Set((categoryPages || []).map(p => p?.page_id));
    setPermissions(prev => prev.filter(id => !idsToRemove.has(id)));
    setSelectedSubPerms(prev => {
      const next = { ...prev };
      idsToRemove.forEach(id => delete next[id]);
      return next;
    });
    setSelectedPageOutlets(prev => {
      const next = { ...prev };
      idsToRemove.forEach(id => delete next[id]);
      return next;
    });
  };

  const handleSave = async () => {
    if (!selectedEmpId) return;

    setIsSaving(true);
    const activePageIds = permissions;
    const allowedPagesObj = {};
    // Only retain non-HMS, true legacy keys if they exist
    if (legacyPermissions && typeof legacyPermissions === 'object') {
      Object.entries(legacyPermissions).forEach(([k, v]) => {
        if (!k.startsWith('p_') && !k.startsWith('HMS-P-') && !k.startsWith('HMS-API-') && !k.startsWith('HMS-R-')) {
          allowedPagesObj[k] = v;
        }
      });
    }
    const hmsOutlets = new Set();
    const pageOutletsToSave = {};

    if (sidebarData && sidebarData.length > 0) {
      sidebarData.forEach(group => {
        (group.pages || []).forEach(page => {
          if (page.page_id != null && activePageIds.includes(page.page_id)) {
            const rawCodes = Array.isArray(page.outlet_codes) && page.outlet_codes.length > 0
              ? page.outlet_codes
              : (page.outlet_code ? [page.outlet_code] : []);
            const pageAvailableOutlets = rawCodes.filter(c => c && c !== 'GLOBAL');

            if (pageAvailableOutlets.length > 0) {
              const userSelected = selectedPageOutlets[page.page_id] !== undefined
                ? selectedPageOutlets[page.page_id]
                : pageAvailableOutlets;
              pageOutletsToSave[String(page.page_id)] = userSelected;
              userSelected.forEach(code => hmsOutlets.add(code));
            } else {
              pageOutletsToSave[String(page.page_id)] = ['GLOBAL'];
            }

            if (page.permissions && typeof page.permissions === 'object' && !Array.isArray(page.permissions)) {
              const activeKeys = selectedSubPerms[page.page_id];
              const keysToUse = (Array.isArray(activeKeys) && activeKeys.length > 0)
                ? activeKeys
                : Object.keys(page.permissions);

              keysToUse.forEach(k => {
                const permVal = page.permissions[k];
                if (permVal) {
                  // Scoped key prevents collision across pages sharing permission keys/codes
                  allowedPagesObj[`p_${page.page_id}_${k}`] = permVal;
                }
              });
            } else {
              const permsArr = Array.isArray(page.permissions) ? page.permissions : [PAGE_PERMISSIONS[page.route] || page.route];
              permsArr.forEach(p => {
                allowedPagesObj[`p_${page.page_id}`] = p;
              });
            }
          }
        });
      });
    }

    try {
      const result = await updateUserPermissions(
        selectedEmpId, 
        allowedPagesObj, 
        activePageIds, 
        Array.from(hmsOutlets),
        pageOutletsToSave,
        isWardManagementEnabled ? assignedNursingStations : []
      );
      if (result.success || result.message) {
        toast.success("Permissions saved successfully!");
        setEmpPermissionsMap(prev => ({
          ...prev,
          [selectedEmpId]: activePageIds.length
        }));
      } else {
        toast.error(result.error || "Save failed");
      }
    } catch (error) {
      toast.error("Error saving permissions");
    } finally {
      setIsSaving(false);
    }
  };

  const permToPagesMap = useMemo(() => {
    const map = {};
    if (!sidebarData) return map;
    sidebarData.forEach(g => {
      (g?.pages || []).forEach(p => {
        const pageTitle = p.name || p.pageName;
        const perms = p.permissions;
        const codes = Array.isArray(perms)
          ? perms
          : (typeof perms === 'object' && perms !== null ? Object.values(perms) : []);

        codes.forEach(c => {
          if (c) {
            const strCode = String(c).trim();
            if (!map[strCode]) map[strCode] = [];
            if (pageTitle && !map[strCode].includes(pageTitle)) {
              map[strCode].push(pageTitle);
            }
          }
        });
      });
    });
    return map;
  }, [sidebarData]);

  const groupedPermissions = useMemo(() => {
    const groups = {};
    if (!sidebarData || !Array.isArray(sidebarData) || sidebarData.length === 0) return groups;

    sidebarData.forEach(group => {
      if (!group) return;
      const category = (group.group || group.category || "General").trim();
      if (!groups[category]) groups[category] = [];

      (group.pages || []).forEach(page => {
        if (!page) return;
        if (!groups[category].some(p => p.page_id === page.page_id)) {
          groups[category].push({
            pageName: page.name,
            route: page.route,
            page_id: page.page_id,
            permissions: page.permissions,
            outlet_code: page.outlet_code,
            outlet_codes: page.outlet_codes
          });
        }
      });
    });
    return groups;
  }, [sidebarData]);

  const filteredGroupedPermissions = useMemo(() => {
    const term = (pageSearchTerm || "").toLowerCase();
    const groups = {};

    Object.entries(groupedPermissions || {}).forEach(([category, pages]) => {
      const filteredPages = (pages || []).filter(page => {
        if (!page) return false;
        const pageName = page.pageName || "";
        const route = page.route || "";
        const matchesSearch = pageName.toLowerCase().includes(term) || route.toLowerCase().includes(term);
        if (!matchesSearch) return false;

        const isEnabled = (permissions || []).includes(page.page_id);
        if (pageStatusFilter === 'enabled' && !isEnabled) return false;
        if (pageStatusFilter === 'disabled' && isEnabled) return false;

        return true;
      });

      if (filteredPages.length > 0) {
        groups[category] = filteredPages;
      }
    });

    return groups;
  }, [groupedPermissions, pageSearchTerm, pageStatusFilter, permissions]);

  const handleApplyCopyPermissions = async () => {
    if (!copySourceEmpId || copyTargetEmpIds.length === 0) {
      toast.warning("Select source and at least one target employee");
      return;
    }

    try {
      const sourcePermsRes = await fetchUserPermissions(copySourceEmpId);
      if (!sourcePermsRes) return;

      for (const targetId of copyTargetEmpIds) {
        await updateUserPermissions(
          targetId,
          sourcePermsRes.allowed_pages || {},
          sourcePermsRes.hms_pages || [],
          sourcePermsRes.hms_outlets || [],
          sourcePermsRes.page_outlets || {},
          sourcePermsRes.assigned_nursing_stations || []
        );
      }

      toast.success(`Copied permissions to ${copyTargetEmpIds.length} employee(s)!`);
      setShowCopyModal(false);
      if (selectedEmpId && copyTargetEmpIds.includes(selectedEmpId)) {
        window.location.reload();
      }
    } catch (e) {
      toast.error("Failed to copy permissions");
    }
  };

  const isWardManagementEnabled = useMemo(() => {
    if (!sidebarData || !Array.isArray(permissions)) return false;
    return sidebarData.some(group =>
      (group.pages || []).some(page => {
        const route = String(page.route || "").toLowerCase();
        const name = String(page.pageName || page.name || "").toLowerCase();
        const isWardPage =
          route === "/wardrequest" ||
          route.includes("wardrequest") ||
          name.includes("ward management");
        return isWardPage && permissions.includes(page.page_id);
      })
    );
  }, [sidebarData, permissions]);

  const totalPagesCount = useMemo(() => {
    return Object.values(groupedPermissions).reduce((acc, list) => acc + list.length, 0);
  }, [groupedPermissions]);

  const activePagesCount = permissions.length;

  const getEmpPageCount = (emp) => {
    if (emp.employeeId === selectedEmpId) {
      return permissions.length;
    }
    if (empPermissionsMap[emp.employeeId] !== undefined) {
      return empPermissionsMap[emp.employeeId];
    }
    if (Array.isArray(emp.hms_pages) && emp.hms_pages.length > 0) {
      return emp.hms_pages.length;
    }
    if (emp.allowed_pages) {
      if (Array.isArray(emp.allowed_pages)) return emp.allowed_pages.length;
      if (typeof emp.allowed_pages === 'object') {
        const pKeys = Object.keys(emp.allowed_pages).filter(k => k.startsWith('p_'));
        if (pKeys.length > 0) {
          const uniqueIds = new Set(pKeys.map(k => k.split('_')[1]));
          return uniqueIds.size;
        }
        return Object.keys(emp.allowed_pages).length;
      }
    }
    return 0;
  };

  return (
    <PageWrapper>
      {/* Top Title & Header Actions */}
      <TopBanner>
        <div className="title-group">
          <h1>User permissions</h1>
          <p>Grant page and action access per employee, or copy one person's access to another</p>
        </div>
        <div className="header-actions">
          <button className="btn-discard" onClick={() => window.location.reload()}>
            Discard
          </button>
          <button className="btn-copy" onClick={() => {
            setCopySourceEmpId(selectedEmpId);
            setCopySourceSearch('');
            setCopyTargetSearch('');
            setShowCopyModal(true);
          }}>
            <FiCopy /> Copy permissions
          </button>
          <button className="btn-save" onClick={handleSave} disabled={isSaving}>
            <FiSave /> {isSaving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </TopBanner>

      <MainLayout>
        {/* Left Side: Employees Directory */}
        <LeftPanel>
          <SearchInputWrapper>
            <FiSearch />
            <input
              placeholder="Search employee or ID"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </SearchInputWrapper>

          <EmployeeCardsList>
            {isLoadingList ? (
              <div style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>Loading employees...</div>
            ) : filteredEmployees.map(emp => {
              const isActive = selectedEmpId === emp.employeeId;
              return (
                <EmployeeCard
                  key={emp.employeeId}
                  $active={isActive}
                  onClick={() => setSelectedEmpId(emp.employeeId)}
                >
                  <div className="avatar">
                    {(emp.employeeName || "E").charAt(0).toUpperCase()}
                  </div>
                  <div className="emp-info">
                    <div className="name-row">
                      <h4>{emp.employeeName}</h4>
                      <span className="badge-id">#{emp.employeeId}</span>
                    </div>
                    <div className="meta">
                      {[emp.department, emp.designation].filter(Boolean).join(' · ') || "Staff"}
                    </div>
                    <div className="pages-count">
                      {getEmpPageCount(emp)} of {totalPagesCount} pages
                    </div>
                  </div>
                  {isActive && (
                    <div className="check-icon">
                      <FiCheck size={14} />
                    </div>
                  )}
                </EmployeeCard>
              );
            })}
          </EmployeeCardsList>
        </LeftPanel>

        {/* Right Side: Permissions Card Grid */}
        <RightPanel>
          <SelectedEmpHeader>
            <div className="emp-title">
              <h3>{selectedEmployeeObj?.employeeName || "Select Employee"}</h3>
              <span>
                ID {selectedEmployeeObj?.employeeId || "-"} · {[selectedEmployeeObj?.department, selectedEmployeeObj?.designation].filter(Boolean).join(' · ') || "Staff"}
              </span>
            </div>

            <div className="controls-group">
              <StatusPillGroup>
                <button
                  className={pageStatusFilter === 'all' ? 'active' : ''}
                  onClick={() => setPageStatusFilter('all')}
                >
                  All {totalPagesCount}
                </button>
                <button
                  className={pageStatusFilter === 'enabled' ? 'active' : ''}
                  onClick={() => setPageStatusFilter('enabled')}
                >
                  Enabled {activePagesCount}
                </button>
                <button
                  className={pageStatusFilter === 'disabled' ? 'active' : ''}
                  onClick={() => setPageStatusFilter('disabled')}
                >
                  Disabled {totalPagesCount - activePagesCount}
                </button>
              </StatusPillGroup>

              <SmallSearchInput>
                <FiSearch />
                <input
                  placeholder="Search permission"
                  value={pageSearchTerm}
                  onChange={e => setPageSearchTerm(e.target.value)}
                />
              </SmallSearchInput>
            </div>
          </SelectedEmpHeader>

          {isWardManagementEnabled && nursingStationsList.length > 0 && (
            <div style={{ padding: '10px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '0.73rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginRight: '4px' }}>
                Ward / Floor Access:
              </span>
              <OutletActionPill
                type="button"
                $active={assignedNursingStations.length === 0 || assignedNursingStations.includes('ALL')}
                onClick={() => setAssignedNursingStations(['ALL'])}
              >
                All Floors
              </OutletActionPill>
              {nursingStationsList.map((stName) => {
                const isAct = assignedNursingStations.includes(stName);
                return (
                  <OutletActionPill
                    key={stName}
                    type="button"
                    $active={isAct}
                    onClick={() => {
                      setAssignedNursingStations((prev) => {
                        const clean = prev.filter((x) => x !== 'ALL');
                        return clean.includes(stName)
                          ? clean.filter((x) => x !== stName)
                          : [...clean, stName];
                      });
                    }}
                  >
                    {isAct && <FiCheck size={10} style={{ marginRight: '3px' }} />}
                    {stName}
                  </OutletActionPill>
                );
              })}
            </div>
          )}

          <PermissionsScrollArea>
            {isLoadingPerms ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Loading permissions...</div>
            ) : Object.keys(filteredGroupedPermissions).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No permissions found for current filter.</div>
            ) : (
              Object.entries(filteredGroupedPermissions).map(([category, pages]) => (
                <CategorySection key={category}>
                  <div className="cat-header">
                    <div className="cat-title">{category}</div>
                    <div className="cat-actions">
                      <span onClick={() => enableAllCategoryPages(pages)}>Enable all</span>
                      <span className="clear" onClick={() => clearCategoryPages(pages)}>Clear</span>
                    </div>
                  </div>

                  <PermCardsGrid>
                    {pages.map(page => {
                      const isChecked = permissions.includes(page.page_id);
                      const subKeys = (page.permissions && typeof page.permissions === 'object')
                        ? Object.keys(page.permissions)
                        : [];
                      const activeSubKeys = selectedSubPerms[page.page_id] || [];

                      // Find other pages linked with this page's permissions
                      const pagePermCodes = subKeys.map(k => page.permissions[k]).concat(Array.isArray(page.permissions) ? page.permissions : []);
                      const linkedPages = Array.from(new Set(
                        pagePermCodes.flatMap(code => (permToPagesMap[String(code).trim()] || []).filter(n => n !== page.pageName))
                      ));

                      return (
                        <PermCard key={page.page_id}>
                          <div className="card-top">
                            <div className="info">
                              <h5 style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                {page.pageName}
                                {linkedPages.length > 0 && (
                                  <span 
                                    title={`Shared permission code linked with: ${linkedPages.join(', ')}`}
                                    style={{ fontSize: '0.68rem', background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '1px 7px', borderRadius: '6px', fontWeight: 600 }}
                                  >
                                    Linked: {linkedPages[0]}{linkedPages.length > 1 ? ` +${linkedPages.length - 1}` : ''}
                                  </span>
                                )}
                              </h5>
                              <div className="route">{page.route}</div>
                            </div>

                            <ToggleSwitch>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => togglePagePermission(page.page_id)}
                              />
                              <span className="slider" />
                            </ToggleSwitch>
                          </div>

                          {/* 🔹 Per-Page Outlet Selector */}
                          {(() => {
                            const rawCodes = Array.isArray(page.outlet_codes) && page.outlet_codes.length > 0
                              ? page.outlet_codes
                              : (page.outlet_code ? [page.outlet_code] : []);
                            const pageAssignedOutlets = rawCodes.filter(c => c && c !== 'GLOBAL');

                            if (!isChecked || pageAssignedOutlets.length === 0) return null;

                            const userActiveOutlets = selectedPageOutlets[page.page_id] || [];
                            const isAllSelected = pageAssignedOutlets.every(c => userActiveOutlets.includes(c));

                            return (
                              <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #e2e8f0' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                                  <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                    Allowed Outlets:
                                  </span>
                                  <span 
                                    style={{ fontSize: '0.68rem', color: '#0d9488', cursor: 'pointer', fontWeight: 600 }}
                                    onClick={() => setSelectedPageOutlets(prev => ({
                                      ...prev,
                                      [page.page_id]: isAllSelected ? [] : [...pageAssignedOutlets]
                                    }))}
                                  >
                                    {isAllSelected ? 'Clear all' : 'Select all'}
                                  </span>
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                  {pageAssignedOutlets.map(code => {
                                    const isOutletActive = userActiveOutlets.includes(code);
                                    const outletObj = (allOutletsList || []).find(o => o.outlet_code === code);
                                    const label = outletObj ? (outletObj.outlet_name || code) : code;
                                    return (
                                      <OutletActionPill
                                        key={code}
                                        type="button"
                                        $active={isOutletActive}
                                        onClick={() => togglePageOutlet(page.page_id, code)}
                                        title={`${label} (${code})`}
                                      >
                                        {isOutletActive && <FiCheck size={10} style={{ marginRight: '3px' }} />}
                                        {label}
                                      </OutletActionPill>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}

                          {isChecked && subKeys.length > 0 && (
                            <div className="actions-row">
                              {subKeys.map(k => {
                                const isSubActive = activeSubKeys.includes(k);
                                const code = page.permissions[k];
                                const codeLinkedPages = code ? (permToPagesMap[String(code).trim()] || []).filter(n => n !== page.pageName) : [];
                                return (
                                  <SubActionPill
                                    key={k}
                                    $active={isSubActive}
                                    onClick={() => toggleSubPermission(page.page_id, k)}
                                    title={codeLinkedPages.length > 0 ? `Shared with: ${codeLinkedPages.join(', ')}` : ''}
                                  >
                                    {k.charAt(0).toUpperCase() + k.slice(1).toLowerCase()}
                                    {codeLinkedPages.length > 0 && (
                                      <span style={{ marginLeft: '4px', fontSize: '0.62rem', opacity: 0.8 }}>
                                        ({codeLinkedPages[0]})
                                      </span>
                                    )}
                                  </SubActionPill>
                                );
                              })}
                            </div>
                          )}
                        </PermCard>
                      );
                    })}
                  </PermCardsGrid>
                </CategorySection>
              ))
            )}
          </PermissionsScrollArea>
        </RightPanel>
      </MainLayout>

      {/* Copy Permissions Modal - Redesigned & Spacious */}
      {showCopyModal && (
        <ModalOverlay onClick={() => setShowCopyModal(false)}>
          <ModalCard onClick={e => e.stopPropagation()}>
            <ModalCloseBtn onClick={() => setShowCopyModal(false)} title="Close modal">
              <FiX size={16} />
            </ModalCloseBtn>

            {/* Modal Header */}
            <div style={{ padding: '22px 28px 16px 28px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: '#ccfbf1',
                  color: '#0d9488',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <FiCopy size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0', color: '#0f172a', letterSpacing: '-0.01em' }}>
                    Copy User Permissions
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: '#64748b', margin: '3px 0 0 0' }}>
                    Replicate all module access and page permissions from one team member to others in bulk.
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Body - 2 Columns */}
            <div style={{
              padding: '20px 28px',
              overflowY: 'auto',
              flex: 1,
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) 36px minmax(0, 1fr)',
              gap: '16px',
              alignItems: 'stretch',
              background: '#ffffff'
            }}>
              {/* LEFT COLUMN: SOURCE EMPLOYEE */}
              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                minWidth: 0
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '6px',
                      background: '#0d9488',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      fontWeight: 800
                    }}>1</div>
                    <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#334155', letterSpacing: '0.5px' }}>
                      COPY FROM (SOURCE)
                    </span>
                  </div>
                  {copySourceEmpId ? (
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: '#0d9488',
                      background: '#ccfbf1',
                      padding: '3px 10px',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <FiCheck size={12} strokeWidth={3} /> Selected
                    </span>
                  ) : (
                    <span style={{ fontSize: '0.72rem', color: '#e11d48', fontWeight: 600 }}>
                      Select a source
                    </span>
                  )}
                </div>

                {/* Search Bar */}
                <div style={{ position: 'relative', marginBottom: '8px' }}>
                  <FiSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={15} />
                  <input
                    type="text"
                    placeholder="Search source by name, ID or department..."
                    value={copySourceSearch}
                    onChange={(e) => setCopySourceSearch(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '9px 32px 9px 36px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.82rem',
                      outline: 'none',
                      boxSizing: 'border-box',
                      background: '#ffffff',
                      transition: 'border-color 0.15s ease'
                    }}
                  />
                  {copySourceSearch && (
                    <button
                      onClick={() => setCopySourceSearch('')}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'transparent',
                        border: 'none',
                        color: '#94a3b8',
                        cursor: 'pointer',
                        padding: 0
                      }}
                      title="Clear search"
                    >
                      <FiX size={14} />
                    </button>
                  )}
                </div>

                <div style={{ fontSize: '0.72rem', color: '#64748b', marginBottom: '8px', paddingLeft: '4px' }}>
                  Showing {filteredCopySourceEmployees.length} of {employees.length} employees
                </div>

                {/* List Container */}
                <div style={{
                  flex: 1,
                  maxHeight: '340px',
                  minHeight: '260px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  paddingRight: '4px'
                }}>
                  {filteredCopySourceEmployees.map(emp => {
                    const isSrc = copySourceEmpId === emp.employeeId;
                    const pageCount = getEmpPageCount(emp);
                    const initial = (emp.employeeName || "E").charAt(0).toUpperCase();

                    return (
                      <div
                        key={emp.employeeId}
                        onClick={() => setCopySourceEmpId(emp.employeeId)}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '12px',
                          border: isSrc ? '2px solid #0d9488' : '1px solid #e2e8f0',
                          background: isSrc ? '#f0fdfa' : '#ffffff',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          transition: 'all 0.15s ease',
                          boxShadow: isSrc ? '0 4px 12px rgba(13, 148, 136, 0.1)' : '0 1px 2px rgba(0,0,0,0.02)'
                        }}
                      >
                        <div style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '10px',
                          background: isSrc ? '#0d9488' : '#e2e8f0',
                          color: isSrc ? '#ffffff' : '#475569',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '0.82rem',
                          flexShrink: 0
                        }}>
                          {initial}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            color: isSrc ? '#0f766e' : '#0f172a',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                            {emp.employeeName}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 600, color: '#475569' }}>#{emp.employeeId}</span>
                            {emp.department && <span>· {emp.department}</span>}
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px', flexShrink: 0 }}>
                          <div style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            border: isSrc ? 'none' : '2px solid #cbd5e1',
                            background: isSrc ? '#0d9488' : 'transparent',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#ffffff'
                          }}>
                            {isSrc && <FiCheck size={12} strokeWidth={3} />}
                          </div>
                          <span style={{ fontSize: '0.68rem', fontWeight: 600, color: isSrc ? '#0d9488' : '#94a3b8' }}>
                            {pageCount} perms
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  {filteredCopySourceEmployees.length === 0 && (
                    <div style={{ padding: '32px 16px', textAlign: 'center', color: '#94a3b8', fontSize: '0.84rem' }}>
                      No employees match "{copySourceSearch}"
                    </div>
                  )}
                </div>
              </div>

              {/* CENTER DIVIDER / DIRECTION ARROW */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative'
              }}>
                <div style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  width: '1px',
                  background: '#e2e8f0'
                }} />
                <div style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: '#ffffff',
                  border: '2px solid #0d9488',
                  color: '#0d9488',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 2,
                  boxShadow: '0 4px 10px rgba(0,0,0,0.06)'
                }}>
                  <FiArrowRight size={16} />
                </div>
              </div>

              {/* RIGHT COLUMN: TARGET EMPLOYEES */}
              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                minWidth: 0
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '6px',
                      background: '#0d9488',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      fontWeight: 800
                    }}>2</div>
                    <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#334155', letterSpacing: '0.5px' }}>
                      COPY TO (TARGETS: {copyTargetEmpIds.length})
                    </span>
                  </div>
                  <button
                    type="button"
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: '#0d9488',
                      cursor: 'pointer',
                      padding: '2px 6px',
                      borderRadius: '6px'
                    }}
                    onClick={() => {
                      const ids = filteredCopyTargetEmployees.map(e => e.employeeId);
                      const allSelected = ids.length > 0 && ids.every(id => copyTargetEmpIds.includes(id));
                      if (allSelected) {
                        setCopyTargetEmpIds(prev => prev.filter(id => !ids.includes(id)));
                      } else {
                        setCopyTargetEmpIds(prev => Array.from(new Set([...prev, ...ids])));
                      }
                    }}
                  >
                    {filteredCopyTargetEmployees.length > 0 && filteredCopyTargetEmployees.every(e => copyTargetEmpIds.includes(e.employeeId))
                      ? "Deselect all"
                      : "Select all"}
                  </button>
                </div>

                {/* Search Bar */}
                <div style={{ position: 'relative', marginBottom: '8px' }}>
                  <FiSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={15} />
                  <input
                    type="text"
                    placeholder="Search targets to receive permissions..."
                    value={copyTargetSearch}
                    onChange={(e) => setCopyTargetSearch(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '9px 32px 9px 36px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.82rem',
                      outline: 'none',
                      boxSizing: 'border-box',
                      background: '#ffffff',
                      transition: 'border-color 0.15s ease'
                    }}
                  />
                  {copyTargetSearch && (
                    <button
                      onClick={() => setCopyTargetSearch('')}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'transparent',
                        border: 'none',
                        color: '#94a3b8',
                        cursor: 'pointer',
                        padding: 0
                      }}
                      title="Clear search"
                    >
                      <FiX size={14} />
                    </button>
                  )}
                </div>

                <div style={{ fontSize: '0.72rem', color: '#64748b', marginBottom: '8px', paddingLeft: '4px' }}>
                  {copyTargetEmpIds.length} of {employees.length - (copySourceEmpId ? 1 : 0)} selected
                </div>

                {/* List Container */}
                <div style={{
                  flex: 1,
                  maxHeight: '340px',
                  minHeight: '260px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  paddingRight: '4px'
                }}>
                  {filteredCopyTargetEmployees.map(emp => {
                    const isTarget = copyTargetEmpIds.includes(emp.employeeId);
                    const pageCount = getEmpPageCount(emp);
                    const initial = (emp.employeeName || "E").charAt(0).toUpperCase();

                    return (
                      <div
                        key={emp.employeeId}
                        onClick={() => {
                          setCopyTargetEmpIds(prev =>
                            prev.includes(emp.employeeId)
                              ? prev.filter(id => id !== emp.employeeId)
                              : [...prev, emp.employeeId]
                          );
                        }}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '12px',
                          border: isTarget ? '2px solid #0d9488' : '1px solid #e2e8f0',
                          background: isTarget ? '#f0fdfa' : '#ffffff',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          transition: 'all 0.15s ease',
                          boxShadow: isTarget ? '0 4px 12px rgba(13, 148, 136, 0.1)' : '0 1px 2px rgba(0,0,0,0.02)'
                        }}
                      >
                        <div style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '10px',
                          background: isTarget ? '#0d9488' : '#e2e8f0',
                          color: isTarget ? '#ffffff' : '#475569',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '0.82rem',
                          flexShrink: 0
                        }}>
                          {initial}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            color: isTarget ? '#0f766e' : '#0f172a',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                            {emp.employeeName}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 600, color: '#475569' }}>#{emp.employeeId}</span>
                            {emp.department && <span>· {emp.department}</span>}
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px', flexShrink: 0 }}>
                          <input
                            type="checkbox"
                            checked={isTarget}
                            onChange={() => {}}
                            style={{
                              width: '18px',
                              height: '18px',
                              accentColor: '#0d9488',
                              cursor: 'pointer'
                            }}
                          />
                          <span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#94a3b8' }}>
                            {pageCount} perms
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  {filteredCopyTargetEmployees.length === 0 && (
                    <div style={{ padding: '32px 16px', textAlign: 'center', color: '#94a3b8', fontSize: '0.84rem' }}>
                      No target employees match "{copyTargetSearch}"
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '16px 28px',
              borderTop: '1px solid #f1f5f9',
              background: '#f8fafc',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: copySourceEmpId && copyTargetEmpIds.length > 0 ? '#ccfbf1' : '#f1f5f9',
                  color: copySourceEmpId && copyTargetEmpIds.length > 0 ? '#0d9488' : '#94a3b8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <FiCopy size={16} />
                </div>
                <div style={{ fontSize: '0.83rem', color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {copySourceEmpId ? (
                    <span>
                      Copying from <strong style={{ color: '#0f172a' }}>{employees.find(e => e.employeeId === copySourceEmpId)?.employeeName || copySourceEmpId}</strong> to <strong style={{ color: '#0d9488' }}>{copyTargetEmpIds.length} employee{copyTargetEmpIds.length === 1 ? '' : 's'}</strong>
                    </span>
                  ) : (
                    <span style={{ color: '#e11d48', fontWeight: 600 }}>Please choose a source employee on the left</span>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => setShowCopyModal(false)}
                  style={{
                    padding: '9px 18px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    color: '#475569',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyCopyPermissions}
                  disabled={!copySourceEmpId || copyTargetEmpIds.length === 0}
                  style={{
                    padding: '9px 24px',
                    borderRadius: '10px',
                    border: 'none',
                    background: (!copySourceEmpId || copyTargetEmpIds.length === 0) ? '#94a3b8' : '#0d9488',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    color: '#ffffff',
                    cursor: (!copySourceEmpId || copyTargetEmpIds.length === 0) ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: (!copySourceEmpId || copyTargetEmpIds.length === 0) ? 'none' : '0 4px 12px rgba(13, 148, 136, 0.25)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <FiCheck size={16} />
                  Apply Permissions ({copyTargetEmpIds.length})
                </button>
              </div>
            </div>
          </ModalCard>
        </ModalOverlay>
      )}
    </PageWrapper>
  );
};

export default UserPermissionManager;
