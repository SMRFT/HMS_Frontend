import styled, { keyframes } from "styled-components";

export const ABDM_COLORS = {
  primary: "#0d9488",
  primaryDark: "#0f766e",
  primaryLight: "rgba(13, 148, 136, 0.1)",
  textMain: "#1e293b",
  textMuted: "#64748b",
  border: "#e2e8f0",
  surface: "#ffffff",
  background: "#f8fafc",
  bgAlt: "#f1f5f9",
};

export const slideUpFade = keyframes`
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

export const ABDMCard = styled.div`
  background: ${ABDM_COLORS.surface};
  border: 1px solid ${ABDM_COLORS.border};
  border-radius: 16px;
  padding: 20px 22px;
  margin-bottom: 18px;
  box-shadow: 0 4px 18px -8px rgba(15, 23, 42, 0.06);
  animation: ${slideUpFade} 0.32s cubic-bezier(0.16, 1, 0.3, 1) both;
  transition: box-shadow 0.2s ease, border-color 0.2s ease;
  &:hover {
    border-color: rgba(13, 148, 136, 0.28);
    box-shadow: 0 10px 26px -12px rgba(13, 148, 136, 0.14);
  }
`;

export const ABDMBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 700;
  background: ${ABDM_COLORS.primaryLight};
  color: ${ABDM_COLORS.primaryDark};
`;
