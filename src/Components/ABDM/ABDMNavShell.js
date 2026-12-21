import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styled, { keyframes } from "styled-components";

const pulse = keyframes`
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.55; transform: scale(1.25); }
`;

const enterFade = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`;

const ShellWrap = styled.div`
  min-height: 100vh;
  background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
  padding: 18px 24px 38px;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #1e293b;

  /* Modern animated inputs, selects, buttons & cards matching Sidebar (#0d9488) */
  input:not([type="checkbox"]):not([type="radio"]),
  select,
  textarea {
    border-radius: 12px !important;
    border: 1.5px solid #e2e8f0 !important;
    background-color: #f8fafc !important;
    color: #1e293b !important;
    transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease !important;
  }

  input:not([type="checkbox"]):not([type="radio"]):hover,
  select:hover,
  textarea:hover {
    border-color: #cbd5e1 !important;
    background-color: #ffffff !important;
  }

  input:not([type="checkbox"]):not([type="radio"]):focus,
  select:focus,
  textarea:focus {
    outline: none !important;
    background-color: #ffffff !important;
    border-color: #0d9488 !important;
    box-shadow: 0 0 0 4px rgba(13, 148, 136, 0.12) !important;
  }
`;

const ContentStage = styled.div`
  animation: ${enterFade} 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
`;

const CommandBar = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  padding: 18px 22px 14px;
  margin-bottom: 20px;
  box-shadow: 0 8px 24px -12px rgba(15, 23, 42, 0.08);
`;

const TopRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
`;

const BrandLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
`;

const IconBadge = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.95rem;
  letter-spacing: -0.4px;
  box-shadow: 0 8px 16px -6px rgba(13, 148, 136, 0.45);
`;

const TitleArea = styled.div`
  .eyebrow {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.85px;
    text-transform: uppercase;
    color: #0d9488;
    margin-bottom: 2px;
  }
  h1 {
    margin: 0;
    font-size: 1.28rem;
    font-weight: 800;
    color: #1e293b;
    letter-spacing: -0.3px;
  }
  p {
    margin: 2px 0 0 0;
    font-size: 0.84rem;
    color: #64748b;
  }
`;

const RightActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`;

const LiveBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  background: rgba(13, 148, 136, 0.1);
  border: 1px solid rgba(13, 148, 136, 0.25);
  color: #0f766e;
  .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #0d9488;
    animation: ${pulse} 2s infinite;
  }
`;

const NavStrip = styled.div`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 14px;
  padding: 5px;
  background: #f1f5f9;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
`;

const NavPill = styled.button`
  flex: 1;
  min-width: 125px;
  padding: 9px 12px;
  border-radius: 10px;
  border: none;
  background: ${(p) => (p.$active ? "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)" : "transparent")};
  color: ${(p) => (p.$active ? "#ffffff" : "#475569")};
  font-size: 0.81rem;
  font-weight: ${(p) => (p.$active ? 700 : 600)};
  cursor: pointer;
  box-shadow: ${(p) => (p.$active ? "0 6px 14px -5px rgba(13, 148, 136, 0.45)" : "none")};
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  &:hover {
    color: ${(p) => (p.$active ? "#ffffff" : "#0f766e")};
    background: ${(p) => (p.$active ? "linear-gradient(135deg, #0d9488 0%, #0f766e 100%)" : "rgba(13, 148, 136, 0.08)")};
    transform: translateY(-1px);
  }
  .tag {
    font-size: 0.68rem;
    padding: 2px 6px;
    border-radius: 6px;
    background: ${(p) => (p.$active ? "rgba(255,255,255,0.22)" : "#e2e8f0")};
    color: ${(p) => (p.$active ? "#ffffff" : "#475569")};
    font-weight: 700;
  }
`;

const ABDM_ROUTES = [
  { path: "/ABHAPatients", tag: "M1", label: "ABHA & Scan-Share" },
  { path: "/ABDMConsents", tag: "M2", label: "HIP Consents" },
  { path: "/ABDMHIU", tag: "M3", label: "HIU Records" },
  { path: "/ABDMRegistry", tag: "M4", label: "HFR & HPR" },
  { path: "/ABDMScanAndPay", tag: "PAY", label: "Scan & Pay" },
  { path: "/ABDMSettings", tag: "CFG", label: "Gateway & Logs" },
];

const ABDMNavShell = ({ eyebrow = "ABDM Digital Health Suite", title, subtitle, actions, children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <ShellWrap>
      <CommandBar>
        <TopRow>
          <BrandLeft>
            <IconBadge>AB</IconBadge>
            <TitleArea>
              <div className="eyebrow">{eyebrow}</div>
              <h1>{title}</h1>
              {subtitle && <p>{subtitle}</p>}
            </TitleArea>
          </BrandLeft>
          <RightActions>
            <LiveBadge>
              <span className="dot" />
              NHA ABDM v3 · Active
            </LiveBadge>
            {actions}
          </RightActions>
        </TopRow>

        <NavStrip>
          {ABDM_ROUTES.map((r) => {
            const isActive = location.pathname.toLowerCase() === r.path.toLowerCase();
            return (
              <NavPill key={r.path} type="button" $active={isActive} onClick={() => navigate(r.path)}>
                <span className="tag">{r.tag}</span>
                {r.label}
              </NavPill>
            );
          })}
        </NavStrip>
      </CommandBar>

      <ContentStage key={location.pathname}>{children}</ContentStage>
    </ShellWrap>
  );
};

export default ABDMNavShell;
