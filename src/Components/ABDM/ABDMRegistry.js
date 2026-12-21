import React, { useState, useEffect, useCallback, useMemo } from "react";
import styled, { keyframes } from "styled-components";
import { toast } from "react-toastify";
import ABDMNavShell from "./ABDMNavShell";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`;

const Page = styled.div`
  padding: 28px 32px;
  background: #f8fafc;
  min-height: calc(100vh - 60px);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  color: #1e293b;
  @media (max-width: 768px) {
    padding: 16px;
  }
`;

const TopBanner = styled.div`
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 60%, #14b8a6 100%);
  border-radius: 18px;
  padding: 24px 28px;
  color: #ffffff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  box-shadow: 0 12px 30px rgba(13, 148, 136, 0.22);
  margin-bottom: 22px;
  @media (max-width: 768px) {
    padding: 18px;
    border-radius: 14px;
  }
  h2 {
    margin: 0 0 4px 0;
    font-size: 1.55rem;
    font-weight: 700;
  }
  p {
    margin: 0;
    font-size: 0.9rem;
    opacity: 0.9;
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-bottom: 22px;
`;

const StatCard = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 16px 20px;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
  .label {
    font-size: 0.78rem;
    font-weight: 600;
    text-transform: uppercase;
    color: #64748b;
  }
  .value {
    margin-top: 6px;
    font-size: 1.65rem;
    font-weight: 700;
    color: #0f766e;
  }
`;

const PillTabs = styled.div`
  display: inline-flex;
  background: #e2e8f0;
  padding: 4px;
  border-radius: 12px;
  gap: 4px;
  margin-bottom: 18px;
  flex-wrap: wrap;
`;

const PillTab = styled.button`
  padding: 9px 18px;
  border-radius: 10px;
  border: none;
  background: ${(p) => (p.$active ? "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)" : "transparent")};
  color: ${(p) => (p.$active ? "#ffffff" : "#475569")};
  font-weight: 600;
  font-size: 0.86rem;
  cursor: pointer;
  box-shadow: ${(p) => (p.$active ? "0 6px 14px -5px rgba(13, 148, 136, 0.45)" : "none")};
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  &:hover {
    color: ${(p) => (p.$active ? "#ffffff" : "#0f766e")};
    transform: translateY(-1px);
  }
`;

const Card = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 22px;
  box-shadow: 0 6px 22px rgba(15, 23, 42, 0.05);
  margin-bottom: 20px;
  animation: ${fadeIn} 0.3s ease;
  @media (max-width: 768px) {
    padding: 16px;
  }
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 14px;
  align-items: end;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 0.82rem;
  font-weight: 600;
  color: #475569;
`;

const Input = styled.input`
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  font-size: 0.9rem;
  outline: none;
  &:focus {
    border-color: #0d9488;
    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.14);
  }
`;

const Button = styled.button`
  padding: 10px 18px;
  border-radius: 10px;
  border: none;
  background: ${(p) =>
    p.$variant === "ghost"
      ? "#f8fafc"
      : p.$variant === "secondary"
      ? "#334155"
      : "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)"};
  color: ${(p) => (p.$variant === "ghost" ? "#0f172a" : "#ffffff")};
  border: ${(p) => (p.$variant === "ghost" ? "1px solid #cbd5e1" : "none")};
  font-weight: 600;
  font-size: 0.88rem;
  cursor: pointer;
`;

const TableWrap = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
  th,
  td {
    text-align: left;
    padding: 12px 14px;
    border-bottom: 1px solid #f1f5f9;
  }
  th {
    color: #475569;
    font-weight: 600;
    font-size: 0.78rem;
    text-transform: uppercase;
    background: #f8fafc;
  }
`;

const Badge = styled.span`
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
  background: ${(p) => (p.$ok ? "#dcfce7" : "#fef3c7")};
  color: ${(p) => (p.$ok ? "#15803d" : "#b45309")};
`;

const ABDMRegistry = () => {
  const [activeTab, setActiveTab] = useState("hfr");
  const [facilities, setFacilities] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);

  const [hfrForm, setHfrForm] = useState({
    facilityId: "",
    facilityName: "",
    facilityType: "Hospital",
    state: "",
    district: "",
    address: "",
    bridgeServiceId: "",
  });

  const [hprForm, setHprForm] = useState({
    hprId: "",
    doctorName: "",
    doctorCode: "",
    registrationNumber: "",
    councilName: "",
    speciality: "",
  });

  const [docSearch, setDocSearch] = useState("");
  const [specFilter, setSpecFilter] = useState("ALL");

  const Hmsbaseurl = process.env.REACT_APP_BACKEND_HMS_BASE_URL || "/";

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: localStorage.getItem("access_token") || "",
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [fRes, dRes] = await Promise.all([
        fetch(`${Hmsbaseurl}abdm/m4/hfr/list/`, { headers: authHeaders() }),
        fetch(`${Hmsbaseurl}abdm/m4/hpr/list/`, { headers: authHeaders() }),
      ]);
      if (fRes.ok) setFacilities(await fRes.json());
      if (dRes.ok) setDoctors(await dRes.json());
    } catch {
      toast.error("Failed to fetch M4 registry data");
    } finally {
      setLoading(false);
    }
  }, [Hmsbaseurl]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSaveFacility = async () => {
    if (!hfrForm.facilityId.trim() || !hfrForm.facilityName.trim()) {
      toast.warning("Facility ID and Facility Name are required");
      return;
    }
    try {
      const res = await fetch(`${Hmsbaseurl}abdm/m4/hfr/save/`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(hfrForm),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || "Facility saved");
        setHfrForm({
          facilityId: "",
          facilityName: "",
          facilityType: "Hospital",
          state: "",
          district: "",
          address: "",
          bridgeServiceId: "",
        });
        fetchData();
      } else {
        toast.error(data.error || "Failed to save facility");
      }
    } catch {
      toast.error("Error saving facility");
    }
  };

  const handleVerifyDoctor = async () => {
    if (!hprForm.hprId.trim()) {
      toast.warning("Doctor HPR ID is required");
      return;
    }
    try {
      const res = await fetch(`${Hmsbaseurl}abdm/m4/hpr/verify/`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(hprForm),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || "Doctor HPR linked");
        setHprForm({
          hprId: "",
          doctorName: "",
          doctorCode: "",
          registrationNumber: "",
          councilName: "",
          speciality: "",
        });
        fetchData();
      } else {
        toast.error(data.error || "Failed to link HPR");
      }
    } catch {
      toast.error("Error linking HPR");
    }
  };

  const specialities = useMemo(() => {
    const s = new Set(doctors.map((d) => (d.speciality || "").trim()).filter(Boolean));
    return ["ALL", ...Array.from(s).sort()];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const q = docSearch.toLowerCase();
    return doctors.filter((d) => {
      const matchSpec = specFilter === "ALL" || (d.speciality || "").trim() === specFilter;
      const matchQ = !q || (d.doctor_name || "").toLowerCase().includes(q) || (d.hpr_id || "").toLowerCase().includes(q) || (d.registration_number || "").toLowerCase().includes(q);
      return matchSpec && matchQ;
    });
  }, [doctors, docSearch, specFilter]);

  const handleLinkBridge = async () => {
    try {
      const res = await fetch(`${Hmsbaseurl}abdm/m4/link-bridge/`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          facilityId: hfrForm.facilityId.trim() || undefined,
          facilityName: hfrForm.facilityName.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Facility linked to ABDM Bridge!");
      } else {
        toast.error(data.error || "Failed to link facility to bridge");
      }
    } catch {
      toast.error("Error linking facility to bridge");
    }
  };

  return (
    <ABDMNavShell
      eyebrow="Milestone 4 · National Registries"
      title="HFR Facility & HPR Doctors"
      subtitle="Manage Hospital Facility Registration (HFR), Bridge Linkage, and HPR Healthcare Professionals"
      actions={
        <div style={{ display: "flex", gap: 8 }}>
          <Button $variant="ghost" type="button" onClick={handleLinkBridge}>
            Link Facility to Bridge
          </Button>
          <Button $variant="ghost" onClick={fetchData} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      }
    >

      <StatsGrid>
        <StatCard>
          <div className="label">Registered Facilities (HFR)</div>
          <div className="value">{facilities.length}</div>
        </StatCard>
        <StatCard>
          <div className="label">Linked Doctors (HPR)</div>
          <div className="value">{doctors.length}</div>
        </StatCard>
      </StatsGrid>

      <PillTabs>
        <PillTab $active={activeTab === "hfr"} onClick={() => setActiveTab("hfr")}>
          Health Facility Registry (HFR)
        </PillTab>
        <PillTab $active={activeTab === "hpr"} onClick={() => setActiveTab("hpr")}>
          Healthcare Professionals (HPR)
        </PillTab>
      </PillTabs>

      {activeTab === "hfr" && (
        <>
          <Card>
            <h3 style={{ margin: "0 0 14px 0", fontSize: "1.06rem" }}>
              Register / Link Facility (HFR)
            </h3>
            <FormGrid>
              <Field>
                <Label>HFR Facility ID</Label>
                <Input
                  value={hfrForm.facilityId}
                  onChange={(e) => setHfrForm({ ...hfrForm, facilityId: e.target.value })}
                  placeholder="e.g. IN3310000001"
                />
              </Field>
              <Field>
                <Label>Facility Name</Label>
                <Input
                  value={hfrForm.facilityName}
                  onChange={(e) => setHfrForm({ ...hfrForm, facilityName: e.target.value })}
                  placeholder="e.g. Shanmuga Hospital"
                />
              </Field>
              <Field>
                <Label>Type</Label>
                <Input
                  value={hfrForm.facilityType}
                  onChange={(e) => setHfrForm({ ...hfrForm, facilityType: e.target.value })}
                />
              </Field>
              <Field>
                <Label>District</Label>
                <Input
                  value={hfrForm.district}
                  onChange={(e) => setHfrForm({ ...hfrForm, district: e.target.value })}
                  placeholder="e.g. Salem"
                />
              </Field>
              <Field>
                <Label>State</Label>
                <Input
                  value={hfrForm.state}
                  onChange={(e) => setHfrForm({ ...hfrForm, state: e.target.value })}
                  placeholder="e.g. Tamil Nadu"
                />
              </Field>
              <Field>
                <Label>Bridge Service ID</Label>
                <Input
                  value={hfrForm.bridgeServiceId}
                  onChange={(e) => setHfrForm({ ...hfrForm, bridgeServiceId: e.target.value })}
                  placeholder="HMS_HIP_SERVICE_001"
                />
              </Field>
              <Button onClick={handleSaveFacility}>Save Facility</Button>
            </FormGrid>
          </Card>

          <Card>
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <th>Facility ID</th>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Bridge Service ID</th>
                  </tr>
                </thead>
                <tbody>
                  {facilities.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", color: "#64748b", padding: 26 }}>
                        No facilities registered yet.
                      </td>
                    </tr>
                  ) : (
                    facilities.map((f) => (
                      <tr key={f.facility_id}>
                        <td style={{ fontWeight: 600 }}>{f.facility_id}</td>
                        <td>{f.facility_name}</td>
                        <td>{f.facility_type}</td>
                        <td>{[f.district, f.state].filter(Boolean).join(", ") || "-"}</td>
                        <td>{f.bridge_service_id || "-"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </TableWrap>
          </Card>
        </>
      )}

      {activeTab === "hpr" && (
        <>
          <Card>
            <h3 style={{ margin: "0 0 14px 0", fontSize: "1.06rem" }}>
              Verify &amp; Link Doctor HPID (HPR)
            </h3>
            <FormGrid>
              <Field>
                <Label>HPR ID (HPID)</Label>
                <Input
                  value={hprForm.hprId}
                  onChange={(e) => setHprForm({ ...hprForm, hprId: e.target.value })}
                  placeholder="e.g. dr.arun@hpr.abdm"
                />
              </Field>
              <Field>
                <Label>Doctor Name</Label>
                <Input
                  value={hprForm.doctorName}
                  onChange={(e) => setHprForm({ ...hprForm, doctorName: e.target.value })}
                  placeholder="Dr. Arun Kumar"
                />
              </Field>
              <Field>
                <Label>HMS Doctor Code</Label>
                <Input
                  value={hprForm.doctorCode}
                  onChange={(e) => setHprForm({ ...hprForm, doctorCode: e.target.value })}
                  placeholder="DOC-001"
                />
              </Field>
              <Field>
                <Label>Registration No.</Label>
                <Input
                  value={hprForm.registrationNumber}
                  onChange={(e) => setHprForm({ ...hprForm, registrationNumber: e.target.value })}
                  placeholder="TNMC-12345"
                />
              </Field>
              <Field>
                <Label>Speciality</Label>
                <Input
                  value={hprForm.speciality}
                  onChange={(e) => setHprForm({ ...hprForm, speciality: e.target.value })}
                  placeholder="General Medicine"
                />
              </Field>
              <Button onClick={handleVerifyDoctor}>Verify &amp; Link HPR</Button>
            </FormGrid>
          </Card>

          <Card>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14, alignItems: "center" }}>
              <Input
                style={{ minWidth: 240, flex: 1 }}
                placeholder="Search doctor name, HPR ID, or reg no..."
                value={docSearch}
                onChange={(e) => setDocSearch(e.target.value)}
              />
              <Input
                as="select"
                style={{ minWidth: 200 }}
                value={specFilter}
                onChange={(e) => setSpecFilter(e.target.value)}
              >
                {specialities.map((sp) => (
                  <option key={sp} value={sp}>
                    {sp === "ALL" ? `All Specialities (${doctors.length})` : sp}
                  </option>
                ))}
              </Input>
            </div>
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <th>HPR ID</th>
                    <th>Doctor Name</th>
                    <th>HMS Code</th>
                    <th>Reg No.</th>
                    <th>Speciality</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDoctors.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", color: "#64748b", padding: 26 }}>
                        No HPR doctors match the filter.
                      </td>
                    </tr>
                  ) : (
                    filteredDoctors.map((d) => (
                      <tr key={d.hpr_id}>
                        <td style={{ fontWeight: 600 }}>{d.hpr_id}</td>
                        <td>{d.doctor_name}</td>
                        <td>{d.doctor_code || "-"}</td>
                        <td>{d.registration_number || "-"}</td>
                        <td>{d.speciality || "-"}</td>
                        <td>
                          <Badge $ok={d.verification_status === "VERIFIED"}>
                            {d.verification_status}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </TableWrap>
          </Card>
        </>
      )}
    </ABDMNavShell>
  );
};

export default ABDMRegistry;
