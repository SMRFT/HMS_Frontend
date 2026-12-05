import React, { useState, useEffect, useMemo, useCallback } from "react";
import styled from "styled-components";
import { toast } from "react-toastify";
import {
  Search,
  Check,
  Building2,
  Copy,
  X,
  RefreshCw,
  Save,
  CheckSquare,
  Info
} from "lucide-react";
import apiRequest from "../../Auth/apiRequest";

const TabContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 10px 0;
  font-family: 'Outfit', 'Inter', -apple-system, sans-serif;
`;

const EmpBanner = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
  color: #ffffff;
  padding: 18px 24px;
  border-radius: 14px;
  box-shadow: 0 4px 14px rgba(13, 148, 136, 0.2);
  flex-wrap: wrap;
  gap: 16px;

  .emp-info {
    display: flex;
    align-items: center;
    gap: 14px;

    .avatar {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1.2rem;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .details {
      h3 {
        margin: 0 0 2px 0;
        font-size: 1.25rem;
        font-weight: 800;
      }
      p {
        margin: 0;
        font-size: 0.85rem;
        opacity: 0.9;
      }
    }
  }

  .counter-badge {
    background: rgba(255, 255, 255, 0.25);
    border: 1px solid rgba(255, 255, 255, 0.4);
    color: #ffffff;
    padding: 6px 14px;
    border-radius: 20px;
    font-size: 0.82rem;
    font-weight: 700;
  }
`;

const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  background: #f8fafc;
  padding: 12px 18px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;

  .search-box {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 6px 12px;
    min-width: 240px;
    flex: 1;
    max-width: 340px;

    input {
      border: none;
      outline: none;
      width: 100%;
      font-size: 0.85rem;
    }
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
`;

const Button = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.2s ease;

  &.primary {
    background: #0d9488;
    color: #ffffff;
    &:hover:not(:disabled) { background: #0f766e; }
  }
  &.secondary {
    background: #ffffff;
    color: #334155;
    border-color: #cbd5e1;
    &:hover:not(:disabled) { background: #f1f5f9; }
  }
  &.outline-danger {
    background: #ffffff;
    color: #dc2626;
    border-color: #fecaca;
    &:hover:not(:disabled) { background: #fef2f2; }
  }
  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

const DeptGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
`;

const DeptCard = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1.5px solid ${props => (props.$selected ? "#0d9488" : "#e2e8f0")};
  background: ${props => (props.$selected ? "#f0fdfa" : "#ffffff")};
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: #0d9488;
    box-shadow: 0 2px 8px rgba(13, 148, 136, 0.08);
  }

  .checkbox-wrapper {
    width: 20px;
    height: 20px;
    border-radius: 5px;
    border: 2px solid ${props => (props.$selected ? "#0d9488" : "#cbd5e1")};
    background: ${props => (props.$selected ? "#0d9488" : "#ffffff")};
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .dept-meta {
    overflow: hidden;
    .dept-code {
      display: inline-block;
      font-size: 0.7rem;
      font-weight: 700;
      color: #0f766e;
      background: #ccfbf1;
      padding: 1px 6px;
      border-radius: 4px;
      margin-bottom: 3px;
    }
    .dept-name {
      font-size: 0.88rem;
      font-weight: 600;
      color: #1e293b;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
`;

const CopyBar = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: #f1f5f9;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  font-size: 0.85rem;
  color: #475569;
  flex-wrap: wrap;

  select {
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid #cbd5e1;
    font-size: 0.82rem;
    background: #ffffff;
    min-width: 200px;
  }
`;

const InfoBox = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 16px;
  background: #f0fdfa;
  border: 1px solid #99f6e4;
  border-radius: 10px;
  color: #115e59;
  font-size: 0.84rem;
  line-height: 1.45;
  svg { flex-shrink: 0; margin-top: 2px; }
`;

const getDeptCode = (d) => String(d?.code || d?.department_code || d?.department_id || d?._id || "").trim();
const getDeptName = (d) => String(d?.name || d?.department_name || d?.description || getDeptCode(d)).trim();

export default function ComplaintHodDepartmentTab({
  selectedEmployee,
  departments: initialDepartments = [],
  employees = [],
  onUpdateEmployee
}) {
  const [departments, setDepartments] = useState(initialDepartments || []);
  const [selectedDepts, setSelectedDepts] = useState([]);
  const [configuredAssignments, setConfiguredAssignments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copyEmpId, setCopyEmpId] = useState("");

  const Hmsbaseurl = (process.env.REACT_APP_BACKEND_HMS_BASE_URL || "").replace(/\/$/, "");

  const empMap = useMemo(() => {
    const m = {};
    (employees || []).forEach(e => {
      if (e?.employeeId) m[e.employeeId] = e.employeeName;
    });
    return m;
  }, [employees]);

  const fetchAllAssignments = useCallback(async () => {
    try {
      const res = await apiRequest(`${Hmsbaseurl}/complaints/hod-departments/`, "GET");
      const list = Array.isArray(res?.data?.data) ? res.data.data : (Array.isArray(res?.data) ? res.data : []);
      setConfiguredAssignments(list);
    } catch (err) {
      console.warn("Could not fetch HOD department assignments:", err);
    }
  }, [Hmsbaseurl]);

  useEffect(() => {
    fetchAllAssignments();
  }, [fetchAllAssignments]);

  useEffect(() => {
    if (selectedEmployee?.employeeId) {
      const fetchEmp = async () => {
        try {
          setLoading(true);
          const res = await apiRequest(`${Hmsbaseurl}/complaints/hod-departments/${selectedEmployee.employeeId}/`, "GET");
          const data = res?.data || res || {};
          const depts = data.departments || [];
          setSelectedDepts(Array.isArray(depts) ? [...depts] : []);
        } catch (err) {
          setSelectedDepts([]);
        } finally {
          setLoading(false);
        }
      };
      fetchEmp();
    } else {
      setSelectedDepts([]);
    }
  }, [selectedEmployee?.employeeId, Hmsbaseurl]);

  useEffect(() => {
    const fetchDepartments = async () => {
      if (departments && departments.length > 0) return;
      try {
        setLoading(true);
        const res = await apiRequest(`${Hmsbaseurl}/complaints/departments/`, "GET");
        const list = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
        if (list.length > 0) setDepartments(list);
      } catch (err) {
        console.error("Error fetching departments:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDepartments();
  }, [departments, Hmsbaseurl]);

  const filteredDepartments = useMemo(() => {
    if (!searchTerm.trim()) return departments;
    const q = searchTerm.toLowerCase();
    return departments.filter(d =>
      getDeptCode(d).toLowerCase().includes(q) || getDeptName(d).toLowerCase().includes(q)
    );
  }, [departments, searchTerm]);

  const toggleDept = (code) => {
    if (!code) return;
    setSelectedDepts(prev =>
      prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
    );
  };

  const selectAllFiltered = () => {
    const codes = filteredDepartments.map(d => getDeptCode(d)).filter(Boolean);
    setSelectedDepts(prev => Array.from(new Set([...prev, ...codes])));
  };

  const handleCopy = () => {
    if (!copyEmpId) return;
    const src = configuredAssignments.find(a => a.employeeId === copyEmpId);
    if (!src || !src.departments?.length) {
      toast.info("Selected employee has no assigned departments");
      return;
    }
    setSelectedDepts([...src.departments]);
    toast.success(`Copied ${src.departments.length} department(s)`);
  };

  const handleSave = async () => {
    if (!selectedEmployee?.employeeId) {
      toast.error("No employee selected");
      return;
    }
    try {
      setSaving(true);
      const res = await apiRequest(`${Hmsbaseurl}/complaints/hod-departments/`, "POST", {
        employeeId: selectedEmployee.employeeId,
        departments: selectedDepts
      });
      if (res && (res.success || res.data?.success || !res.error)) {
        toast.success(`HOD Complaint departments saved for ${selectedEmployee.employeeName || selectedEmployee.employeeId}`);
        fetchAllAssignments();
        if (onUpdateEmployee) onUpdateEmployee({ ...selectedEmployee });
      } else {
        toast.error(res?.error || "Failed to save HOD department assignments");
      }
    } catch (err) {
      toast.error("Error saving HOD department assignments");
    } finally {
      setSaving(false);
    }
  };

  if (!selectedEmployee?.employeeId) {
    return (
      <TabContainer>
        <div style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
          <Building2 size={40} style={{ opacity: 0.4, marginBottom: "10px" }} />
          <p>Please select an employee from the list to assign departments for Complaint HOD Approval.</p>
        </div>
      </TabContainer>
    );
  }

  return (
    <TabContainer>
      <EmpBanner>
        <div className="emp-info">
          <div className="avatar">
            {(selectedEmployee.employeeName || selectedEmployee.employeeId || "E")[0].toUpperCase()}
          </div>
          <div className="details">
            <h3>{selectedEmployee.employeeName || selectedEmployee.employeeId}</h3>
            <p>
              ID: <strong>{selectedEmployee.employeeId}</strong> &bull; Dept: {selectedEmployee.department_name || selectedEmployee.department || "N/A"}
            </p>
          </div>
        </div>
        <span className="counter-badge">
          {selectedDepts.length} of {departments.length} Departments Assigned
        </span>
      </EmpBanner>

      <InfoBox>
        <Info size={18} />
        <div>
          Assigning departments here grants this employee HOD approval rights on <strong>Complaints HOD Approval (/complaintshod)</strong> for tickets raised under these departments before Admin final approval on <strong>/complaintsadmin</strong>.
        </div>
      </InfoBox>

      {configuredAssignments.filter(a => a.employeeId !== selectedEmployee.employeeId && a.departments?.length > 0).length > 0 && (
        <CopyBar>
          <Copy size={16} color="#0d9488" />
          <span>Copy HOD departments from:</span>
          <select value={copyEmpId} onChange={(e) => setCopyEmpId(e.target.value)}>
            <option value="">-- Select Employee --</option>
            {configuredAssignments
              .filter(a => a.employeeId !== selectedEmployee.employeeId && a.departments?.length > 0)
              .map(a => (
                <option key={a.employeeId} value={a.employeeId}>
                  {empMap[a.employeeId] || a.employeeId} ({a.departments.length} depts)
                </option>
              ))}
          </select>
          <Button type="button" className="secondary" onClick={handleCopy} disabled={!copyEmpId}>
            Copy
          </Button>
        </CopyBar>
      )}

      <Toolbar>
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search department name or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="actions">
          <Button type="button" className="secondary" onClick={selectAllFiltered}>
            <CheckSquare size={15} /> Select All {searchTerm ? "Filtered" : ""}
          </Button>
          <Button type="button" className="outline-danger" onClick={() => setSelectedDepts([])} disabled={selectedDepts.length === 0}>
            <X size={15} /> Clear All
          </Button>
          <Button type="button" className="primary" onClick={handleSave} disabled={saving}>
            {saving ? <RefreshCw size={15} /> : <Save size={15} />}
            {saving ? "Saving..." : "Save HOD Departments"}
          </Button>
        </div>
      </Toolbar>

      {loading ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>Loading departments...</div>
      ) : (
        <DeptGrid>
          {filteredDepartments.map((dept) => {
            const code = getDeptCode(dept);
            const name = getDeptName(dept);
            const isSelected = selectedDepts.includes(code);
            return (
              <DeptCard key={code} $selected={isSelected} onClick={() => toggleDept(code)}>
                <div className="checkbox-wrapper">
                  {isSelected && <Check size={14} strokeWidth={3} />}
                </div>
                <div className="dept-meta">
                  <span className="dept-code">{code}</span>
                  <div className="dept-name" title={name}>{name}</div>
                </div>
              </DeptCard>
            );
          })}
        </DeptGrid>
      )}
    </TabContainer>
  );
}
