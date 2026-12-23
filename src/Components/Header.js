import React, { useState, useEffect, useRef } from "react";
import styled, { keyframes, css } from "styled-components";
import {
  Maximize,
  Minimize,
  LogOut,
  Clock,
  MapPin,
  Activity,
  ChevronDown,
  Shield,
  Bell,
  User,
  Settings,
  HelpCircle,
  RefreshCw,
  Menu,
} from "lucide-react";
import { colors } from "./GlobalStyles";
import Favilogo from "./Images/smrft_logo.png";
import Swal from "sweetalert2";
import PharmacyNotification from "./InventoryMaster/PharmacyNotification";

// ─── Animations ──────────────────────────────────────────────────────────────
const fadeSlideDown = keyframes`
  from { opacity: 0; transform: translateY(-10px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0)     scale(1);    }
`

const pulseDot = keyframes`
  0%, 100% { transform: scale(1);   opacity: 1; }
  50%       { transform: scale(1.4); opacity: 0.7; }
`;

const tickFlip = keyframes`
  0%   { opacity: 0.4; transform: translateY(-4px); }
  100% { opacity: 1;   transform: translateY(0);    }
`;

const shimmer = keyframes`
  0%   { background-position: -200% center; }
  100% { background-position:  200% center; }
`;

// ─── Styled Components ────────────────────────────────────────────────────────

const HeaderContainer = styled.header`
  position: fixed;
  top: 0;
  left: ${({ $isCollapsed }) => ($isCollapsed ? "0" : "260px")};
  right: 0;
  height: 62px;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 24px;
  background: rgba(255, 255, 255, 0.96);
  border-bottom: 1px solid ${colors.border};
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow:
    0 1px 0 rgba(0, 0, 0, 0.04),
    0 4px 20px rgba(0, 0, 0, 0.04);
  transition: left 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  @media (max-width: 1024px) {
    left: ${({ $isCollapsed }) => ($isCollapsed ? "0" : "260px")};
  }

  @media (max-width: 768px) {
    left: 0;
    padding: 0 14px;
    gap: 10px;
  }

  @media print {
    display: none !important;
    visibility: hidden !important;
  }

  @media (max-width: 480px) {
    padding: 0 8px;
    gap: 6px;
  }
`;

// ── Left: Branding ────────────────────────────────────────────────────────────

const BrandingSection = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 1;
  min-width: 0;

  @media (max-width: 480px) {
    gap: 8px;
  }
`;

const GreenSquareLogo = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #0d9488;
  color: #ffffff;
  font-weight: 800;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(13, 148, 136, 0.25);
`;

const BrandTextGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
  min-width: 0;

  @media (max-width: 768px) {
    display: none;
  }
`;

const HospitalName = styled.h1`
  margin: 0;
  font-size: 0.95rem;
  font-weight: 800;
  color: #0f172a;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  white-space: nowrap;

  span {
    color: #0d9488;
  }
`;

const HospitalAddress = styled.div`
  font-size: 0.72rem;
  color: #64748b;
  font-weight: 500;
  white-space: nowrap;
`;

// ── Clock ─────────────────────────────────────────────────────────────────────

const ClockSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  padding: 0 10px;
  flex-shrink: 0;

  @media (max-width: 900px) {
    display: none;
  }
`;

const TimeText = styled.div`
  font-size: 0.88rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
`;

const DateText = styled.div`
  font-size: 0.68rem;
  color: #64748b;
  font-weight: 500;
  line-height: 1.2;
`;

// ── Outlet Display ────────────────────────────────────────────────────────────

const OutletSection = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 6px 4px 14px;
  background: #f0fdf4;
  border: 1px solid #a7f3d0;
  border-radius: 20px;
  margin-right: 8px;
  flex-shrink: 0;

  @media (max-width: 1024px) {
    display: none;
  }
`;

const GreenPulseDot = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  flex-shrink: 0;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
`;

const OutletTextGroup = styled.div`
  display: flex;
  flex-direction: column;
  line-height: 1.25;
`;

const OutletLabel = styled.span`
  font-size: 0.58rem;
  font-weight: 700;
  color: #059669;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const OutletName = styled.span`
  font-size: 0.82rem;
  font-weight: 800;
  color: #0f172a;
  white-space: nowrap;
  text-transform: uppercase;
`;

const SwitchBtn = styled.button`
  margin-left: 4px;
  padding: 4px 14px;
  border-radius: 12px;
  border: 1px solid #0d9488;
  background: #ffffff;
  color: #0d9488;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: #0d9488;
    color: #ffffff;
  }
`;

// ── Right: Actions ────────────────────────────────────────────────────────────

const ActionSection = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;

  @media (max-width: 480px) {
    gap: 4px;
  }
`;

const HeaderDivider = styled.div`
  width: 1px;
  height: 26px;
  background: ${colors.border};
  margin: 0 4px;

  @media (max-width: 480px) {
    display: none;
  }
`;

const IconBtn = styled.button`
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid ${colors.border};
  background: white;
  color: ${colors.textMuted};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  position: relative;
  flex-shrink: 0;

  &:hover {
    background: ${colors.primaryLight || "rgba(13,148,136,0.08)"};
    color: ${colors.primary};
    border-color: rgba(13, 148, 136, 0.35);
    transform: translateY(-1px);
    box-shadow: 0 4px 10px rgba(13, 148, 136, 0.12);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 480px) {
    width: 32px;
    height: 32px;
    ${({ $hideOnMobile }) =>
    $hideOnMobile &&
    css`
        display: none;
      `}
  }
`;

const NotifBadge = styled.span`
  position: absolute;
  top: 4px;
  right: 4px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ef4444;
  border: 2px solid white;
  animation: ${pulseDot} 2s ease-in-out infinite;
`;

// ── User Profile Button ───────────────────────────────────────────────────────

const UserProfileWrapper = styled.div`
  position: relative;
`;

const UserProfileBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 3px 12px 3px 3px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 24px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #0d9488;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    background: #ffffff;
  }

  ${({ $open }) =>
    $open &&
    css`
      border-color: #0d9488;
      box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.1);
    `}

  @media (max-width: 480px) {
    padding: 3px;
    gap: 0;
  }
`;

const UserAvatar = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #0d9488;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  font-weight: 800;
  flex-shrink: 0;
`;

const UserMeta = styled.div`
  display: flex;
  flex-direction: column;
  text-align: left;
  line-height: 1.3;

  @media (max-width: 640px) {
    display: none;
  }
`;

const UserNameText = styled.span`
  font-size: 0.8rem;
  font-weight: 700;
  color: ${colors.textMain};
  white-space: nowrap;
  max-width: 130px;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const UserRoleText = styled.span`
  font-size: 0.67rem;
  color: ${colors.textMuted};
  text-transform: capitalize;
`;

const ChevronBox = styled.div`
  color: ${colors.textMuted};
  transition: transform 0.25s ease;
  transform: ${({ $open }) => ($open ? "rotate(180deg)" : "rotate(0deg)")};
  display: flex;

  @media (max-width: 640px) {
    display: none;
  }
`;

// ── Dropdown ──────────────────────────────────────────────────────────────────

const DropdownMenu = styled.div`
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 252px;
  background: white;
  border: 1px solid ${colors.border};
  border-radius: 16px;
  box-shadow:
    0 16px 48px rgba(0, 0, 0, 0.1),
    0 4px 12px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  animation: ${fadeSlideDown} 0.22s cubic-bezier(0.16, 1, 0.3, 1) both;
  z-index: 1300;
`;

const DropdownProfileHeader = styled.div`
  padding: 16px;
  background: linear-gradient(
    135deg,
    rgba(13, 148, 136, 0.07),
    rgba(13, 148, 136, 0.03)
  );
  border-bottom: 1px solid ${colors.border};
  display: flex;
  align-items: center;
  gap: 12px;
`;

const DropdownBigAvatar = styled.div`
  width: 46px;
  height: 46px;
  border-radius: 13px;
  background: linear-gradient(135deg, ${colors.primary}, ${colors.primaryDark});
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  font-weight: 800;
  flex-shrink: 0;
  box-shadow: 0 4px 14px rgba(13, 148, 136, 0.3);
`;

const DropdownUserBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  overflow: hidden;

  strong {
    font-size: 0.88rem;
    font-weight: 700;
    color: ${colors.textMain};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  span {
    font-size: 0.7rem;
    color: ${colors.textMuted};
  }
`;

const RolePill = styled.div`
  margin-top: 3px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: rgba(13, 148, 136, 0.1);
  color: ${colors.primary};
  font-size: 0.67rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 20px;
  width: fit-content;
  text-transform: uppercase;
  letter-spacing: 0.4px;

  svg {
    width: 10px;
    height: 10px;
  }
`;

const DropdownSection = styled.div`
  padding: 8px;
`;

const DropdownItem = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: none;
  background: none;
  border-radius: 9px;
  font-size: 0.83rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  color: ${({ $danger }) => ($danger ? "#ef4444" : colors.textMain)};
  text-align: left;

  svg {
    width: 16px;
    height: 16px;
    color: ${({ $danger }) => ($danger ? "#ef4444" : colors.textMuted)};
    flex-shrink: 0;
  }

  &:hover {
    background: ${({ $danger }) => ($danger ? "#fef2f2" : colors.background)};
    color: ${({ $danger }) => ($danger ? "#dc2626" : colors.primary)};

    svg {
      color: ${({ $danger }) => ($danger ? "#dc2626" : colors.primary)};
    }
  }
`;

const DropdownDivider = styled.div`
  height: 1px;
  background: ${colors.border};
  margin: 4px 8px;
`;

const SessionInfo = styled.div`
  padding: 10px 16px;
  border-top: 1px solid ${colors.border};
  background: #fafafa;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const SessionText = styled.div`
  font-size: 0.68rem;
  color: ${colors.textMuted};
  display: flex;
  align-items: center;
  gap: 5px;
`;

const SessionStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.68rem;
  font-weight: 600;
  color: #22c55e;
`;

// ── Notification Wrapper ──────────────────────────────────────────────────────
// Gives PharmacyNotification a relative positioning context so its panel
// anchors correctly inside the fixed header.

const NotifWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

// ─── Main Component ───────────────────────────────────────────────────────────

const Header = ({ isSidebarCollapsed, setIsSidebarCollapsed, onSwitchOutlet, hasMultipleOutlets, isStockOutlet }) => {
  const [time, setTime] = useState(new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [sessionStart] = useState(new Date());
  const [sessionDuration, setSessionDuration] = useState("0m");
  const dropdownRef = useRef(null);

  const employeeId = localStorage.getItem("employeeId") || "EMP001";
  const employeeName = localStorage.getItem("name") || "Hospital Staff";
  const userRole = localStorage.getItem("role") || "Member";
  const [designation, setDesignation] = useState(
    () => localStorage.getItem(`designation_${employeeId}`) || ""
  );

  useEffect(() => {
    if (!employeeId || employeeId === "EMP001") return;
    let active = true;
    const base = process.env.REACT_APP_BACKEND_HMS_BASE_URL || "/";
    const apiBase = base.endsWith("/") ? base : `${base}/`;
    fetch(`${apiBase}employee-designation/?employeeId=${encodeURIComponent(employeeId)}`, {
      headers: { Authorization: localStorage.getItem("access_token") || "" },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && data.designation) {
          setDesignation(data.designation);
          localStorage.setItem(`designation_${employeeId}`, data.designation);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [employeeId]);

  // Live Clock + session duration
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
      const diff = Math.floor((Date.now() - sessionStart.getTime()) / 60000);
      setSessionDuration(
        diff < 60 ? `${diff}m` : `${Math.floor(diff / 60)}h ${diff % 60}m`,
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionStart]);

  // Close user dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ESC key closes user dropdown
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(console.error);
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleLogout = () => {
    setDropdownOpen(false);
    Swal.fire({
      title: "Logout Confirmation",
      text: "Are you sure you want to logout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#0d9488",
      cancelButtonColor: "#ef4444",
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("selected_outlet");
        localStorage.removeItem("outlet_code");
        localStorage.removeItem("selected_outlet_name");
        localStorage.removeItem("is_stock_outlet");
        localStorage.removeItem("allowed-outlets");
        localStorage.removeItem("cached_user_outlets");
        window.location.href = "/secure";
      }
    });
  };

  const handleRefresh = () => window.location.reload();

  const formatTime = (d) =>
    d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

  const formatDate = (d) =>
    d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const loginTime = sessionStart.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <HeaderContainer $isCollapsed={isSidebarCollapsed}>

      {/* ── Sidebar Toggle ── */}
      <IconBtn
        onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        style={{ marginRight: "8px" }}
      >
        <Menu size={20} />
      </IconBtn>

      {/* ── Left: Branding ── */}
      <BrandingSection>
        <GreenSquareLogo>S</GreenSquareLogo>
        <BrandTextGroup>
          <HospitalName>
            <span>SHANMUGA</span> HOSPITAL
          </HospitalName>
          <HospitalAddress>
            51/24, Saradha College Road, Salem — 636007
          </HospitalAddress>
        </BrandTextGroup>
      </BrandingSection>

      <div style={{ flex: 1 }} />

      {/* ── Outlet Info Capsule (Screenshot 2) ── */}
      <OutletSection>
        <GreenPulseDot />
        <OutletTextGroup>
          <OutletLabel>ACTIVE OUTLET</OutletLabel>
          <OutletName>
            {localStorage.getItem("selected_outlet_name") ||
              localStorage.getItem("selected_outlet") ||
              "Select Outlet"}
          </OutletName>
        </OutletTextGroup>
        {hasMultipleOutlets && (
          <SwitchBtn onClick={onSwitchOutlet}>
            Switch
          </SwitchBtn>
        )}
      </OutletSection>

      {/* ── Clock ── */}
      <ClockSection>
        <TimeText>{formatTime(time)}</TimeText>
        <DateText>{formatDate(time)}</DateText>
      </ClockSection>

      {/* ── Right: Actions ── */}
      <ActionSection>

        {/* Refresh */}
        <IconBtn onClick={handleRefresh} title="Refresh Page" $hideOnMobile>
          <RefreshCw size={17} />
        </IconBtn>

        {/* Fullscreen */}
        <IconBtn
          onClick={toggleFullscreen}
          title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          $hideOnMobile
        >
          {isFullscreen ? <Minimize size={17} /> : <Maximize size={17} />}
        </IconBtn>

        {/* ── Pharmacy Stock Notifications (only for is_stock_outlet: true outlets or Drug Purchase OLET006) ── */}
        {(isStockOutlet === undefined
          ? (localStorage.getItem("is_stock_outlet") === "true" ||
             (localStorage.getItem("selected_outlet") || localStorage.getItem("outlet_code")) === "OLET006")
          : Boolean(isStockOutlet)) && (
          <NotifWrapper>
            <PharmacyNotification />
          </NotifWrapper>
        )}

        <HeaderDivider />

        {/* ── User Dropdown ── */}
        <UserProfileWrapper ref={dropdownRef}>
          <UserProfileBtn
            $open={dropdownOpen}
            onClick={() => setDropdownOpen((p) => !p)}
            aria-expanded={dropdownOpen}
            aria-haspopup="true"
          >
            <UserAvatar>{employeeName.charAt(0).toUpperCase()}</UserAvatar>
            <UserMeta>
              <UserNameText>{employeeName}</UserNameText>
              <UserRoleText>
                {designation || userRole} · {employeeId}
              </UserRoleText>
            </UserMeta>
            <ChevronBox $open={dropdownOpen}>
              <ChevronDown size={14} />
            </ChevronBox>
          </UserProfileBtn>

          {dropdownOpen && (
            <DropdownMenu role="menu">
              <DropdownProfileHeader>
                <DropdownBigAvatar>
                  {employeeName.charAt(0).toUpperCase()}
                </DropdownBigAvatar>
                <DropdownUserBlock>
                  <strong>{employeeName}</strong>
                  <span>ID: {employeeId}</span>
                  <RolePill>
                    <Shield /> {designation || userRole}
                  </RolePill>
                </DropdownUserBlock>
              </DropdownProfileHeader>

              <DropdownSection>
                <DropdownItem onClick={() => setDropdownOpen(false)}>
                  <User /> My Profile
                </DropdownItem>
                <DropdownItem onClick={() => setDropdownOpen(false)}>
                  <Settings /> Account Settings
                </DropdownItem>
                <DropdownItem onClick={() => setDropdownOpen(false)}>
                  <HelpCircle /> Help & Support
                </DropdownItem>
                {hasMultipleOutlets && (
                  <DropdownItem
                    onClick={() => {
                      setDropdownOpen(false);
                      onSwitchOutlet();
                    }}
                  >
                    <MapPin /> Switch Outlet
                  </DropdownItem>
                )}
              </DropdownSection>

              <DropdownDivider />

              <DropdownSection>
                <DropdownItem $danger onClick={handleLogout}>
                  <LogOut /> Sign Out
                </DropdownItem>
              </DropdownSection>

              <SessionInfo>
                <SessionText>
                  <Clock size={11} /> Logged in at {loginTime}
                </SessionText>
                <SessionStatus>{sessionDuration}</SessionStatus>
              </SessionInfo>
            </DropdownMenu>
          )}
        </UserProfileWrapper>

      </ActionSection>
    </HeaderContainer>
  );
};

export default Header;