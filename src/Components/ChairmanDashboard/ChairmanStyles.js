import styled, { keyframes } from "styled-components";

const fadeSlide = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulseDot = keyframes`
  0%, 100% { box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.35); }
  50% { box-shadow: 0 0 0 6px rgba(52, 211, 153, 0.12); }
`;

export const PageShell = styled.div`
  min-height: 100vh;
  background:
    radial-gradient(circle at 12% 0%, rgba(20, 184, 166, 0.08) 0%, transparent 45%),
    radial-gradient(circle at 88% 8%, rgba(14, 165, 233, 0.07) 0%, transparent 42%),
    #f1f5f9;
  padding: 20px 24px 48px;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #0f172a;
  animation: ${fadeSlide} 0.25s ease-out;

  @media (max-width: 640px) {
    padding: 12px 12px 32px;
  }

  @media print {
    background: #ffffff;
    padding: 0;
  }
`;

export const TopBar = styled.div`
  background: linear-gradient(135deg, #0b1324 0%, #114242 52%, #0f766e 100%);
  color: #ffffff;
  border-radius: 20px;
  padding: 20px 24px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  box-shadow: 0 18px 38px rgba(15, 23, 42, 0.18);
  margin-bottom: 22px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  position: relative;
  overflow: hidden;

  @media print {
    background: #0f766e;
    box-shadow: none;
  }
`;

export const LiveBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: rgba(16, 185, 129, 0.18);
  border: 1px solid rgba(52, 211, 153, 0.48);
  color: #a7f3d0;
  font-size: 0.7rem;
  font-weight: 800;
  padding: 4px 11px;
  border-radius: 999px;
  letter-spacing: 0.6px;
  &::before {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #34d399;
    animation: ${pulseDot} 2s infinite;
  }
`;

export const TargetBar = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

export const TargetCard = styled.div`
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(8px);
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  padding: 18px 20px;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.04);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
  }
`;

export const ProgressTrack = styled.div`
  width: 100%;
  height: 8px;
  background: #f1f5f9;
  border-radius: 999px;
  overflow: hidden;
  margin-top: 10px;
`;

export const ProgressFill = styled.div`
  height: 100%;
  width: ${(p) => Math.min(100, Math.max(2, Number(p.$pct || 0)))}%;
  border-radius: 999px;
  background: ${(p) => p.$color || "linear-gradient(90deg, #0d9488, #14b8a6)"};
  transition: width 0.55s cubic-bezier(0.22, 1, 0.36, 1);
`;

export const TileGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(255px, 1fr));
  gap: 14px;
  margin-bottom: 22px;
`;

export const ChartGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
`;

export const KpiCard = styled.div`
  background: #ffffff;
  border-radius: 18px;
  padding: 16px 18px;
  border: 1px solid #e2e8f0;
  border-top: 4px solid
    ${(p) =>
      p.$status === "red"
        ? "#ef4444"
        : p.$status === "amber"
        ? "#f59e0b"
        : "#10b981"};
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
  cursor: ${(p) => (p.onClick ? "pointer" : "default")};
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
  &:hover {
    transform: ${(p) => (p.onClick ? "translateY(-3px)" : "translateY(-1px)")};
    box-shadow: 0 12px 28px rgba(15, 23, 42, 0.09);
    border-color: #cbd5e1;
  }

  > div:first-child {
    font-size: 0.78rem;
    font-weight: 700;
    color: #64748b;
    letter-spacing: 0.2px;
  }

  h2,
  h3 {
    margin: 8px 0 2px;
    font-weight: 800;
    color: #0f172a;
    letter-spacing: -0.4px;
    font-variant-numeric: tabular-nums;
  }
  h2 {
    font-size: 1.48rem;
  }
  h3 {
    font-size: 1.22rem;
  }
`;

export const IconBadge = styled.div`
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: ${(p) => (p.$bg ? p.$bg : "rgba(15, 118, 110, 0.1)")};
  color: ${(p) => (p.$color ? p.$color : "#0f766e")};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

export const StatusPill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  background: ${(p) =>
    p.$status === "red"
      ? "#fef2f2"
      : p.$status === "amber"
      ? "#fffbeb"
      : "#ecfdf5"};
  color: ${(p) =>
    p.$status === "red"
      ? "#dc2626"
      : p.$status === "amber"
      ? "#d97706"
      : "#059669"};
  border: 1px solid
    ${(p) =>
      p.$status === "red"
        ? "#fecaca"
        : p.$status === "amber"
        ? "#fde68a"
        : "#a7f3d0"};
`;

export const ModuleHeader = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  padding: 14px 18px;
  margin-bottom: 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);

  h3 {
    margin: 0;
    font-size: 1.08rem;
    font-weight: 800;
    color: #0f172a;
    letter-spacing: -0.2px;
  }
  p {
    margin: 2px 0 0;
    font-size: 0.76rem;
    color: #64748b;
  }
`;

export const TabGroup = styled.div`
  display: inline-flex;
  background: #f1f5f9;
  padding: 4px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  gap: 4px;
`;

export const TabPill = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: none;
  border-radius: 9px;
  padding: 7px 14px;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.16s ease;
  background: ${(p) => (p.$active ? "#ffffff" : "transparent")};
  color: ${(p) => (p.$active ? "#0f766e" : "#475569")};
  box-shadow: ${(p) =>
    p.$active ? "0 2px 8px rgba(15, 23, 42, 0.08)" : "none"};
  &:hover {
    color: #0f172a;
  }
`;

export const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin: 18px 0 12px;
  h3,
  h4 {
    margin: 0;
    font-weight: 800;
    color: #0f172a;
    letter-spacing: -0.2px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  h3 {
    font-size: 1.08rem;
  }
  h4 {
    font-size: 0.96rem;
  }
`;

export const Panel = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  padding: 18px 20px;
  margin-bottom: 18px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
  overflow-x: auto;

  h4 {
    margin: 0 0 12px;
    font-size: 0.96rem;
    font-weight: 800;
    color: #0f172a;
  }
`;

export const SearchInput = styled.input`
  padding: 7px 12px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  font-size: 0.8rem;
  color: #0f172a;
  background: #f8fafc;
  min-width: 210px;
  outline: none;
  transition: border-color 0.15s ease, background 0.15s ease;
  &:focus {
    border-color: #0f766e;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.12);
  }
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.83rem;
  font-variant-numeric: tabular-nums;
  th {
    text-align: left;
    padding: 10px 12px;
    background: #f8fafc;
    color: #475569;
    font-size: 0.72rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.45px;
    border-top: 1px solid #e2e8f0;
    border-bottom: 1px solid #cbd5e1;
    white-space: nowrap;
  }
  th:first-child {
    border-top-left-radius: 10px;
  }
  th:last-child {
    border-top-right-radius: 10px;
  }
  td {
    padding: 10px 12px;
    border-bottom: 1px solid #f1f5f9;
    color: #1e293b;
  }
  tbody tr:hover td {
    background: #f0fdfa;
  }
`;

export const EmptyState = styled.div`
  padding: 28px 16px;
  text-align: center;
  color: #64748b;
  font-size: 0.85rem;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px dashed #cbd5e1;
`;

export const LoadingBox = styled.div`
  padding: 36px 18px;
  text-align: center;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  color: #0f766e;
  font-weight: 700;
  font-size: 0.9rem;
  margin-bottom: 18px;
`;

export const ActionBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: ${(p) =>
    p.$primary ? "linear-gradient(135deg, #0f766e, #0d9488)" : "#ffffff"};
  color: ${(p) => (p.$primary ? "#ffffff" : "#0f172a")};
  border: 1px solid ${(p) => (p.$primary ? "#0f766e" : "#cbd5e1")};
  border-radius: 10px;
  padding: 7px 14px;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: ${(p) =>
    p.$primary
      ? "0 4px 10px rgba(15, 118, 110, 0.24)"
      : "0 1px 2px rgba(15, 23, 42, 0.04)"};
  transition: transform 0.12s ease, box-shadow 0.12s ease, background 0.12s ease;
  &:hover {
    transform: translateY(-1px);
    box-shadow: ${(p) =>
      p.$primary
        ? "0 6px 14px rgba(15, 118, 110, 0.3)"
        : "0 3px 8px rgba(15, 23, 42, 0.08)"};
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

export const fmtINR = (val) => {
  const n = Number(val || 0);
  if (Math.abs(n) >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (Math.abs(n) >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
};

export const exportRowsToCSV = (filename, rows) => {
  if (!Array.isArray(rows) || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(","),
    ...rows.map((r) =>
      headers
        .map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`)
        .join(",")
    ),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
