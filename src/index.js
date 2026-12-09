import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";


// Patch performance.measure to prevent DataCloneError / Out of memory crashes from React dev User Timing profiling
if (typeof performance !== 'undefined' && typeof performance.measure === 'function') {
  const _origMeasure = performance.measure.bind(performance);
  performance.measure = function (name, startOrOptions, endMark) {
    try {
      return _origMeasure(name, startOrOptions, endMark);
    } catch (err) {
      if (err && (err.name === 'DataCloneError' || (err.message && err.message.includes('cloned')))) {
        try {
          if (startOrOptions && typeof startOrOptions === 'object') {
            const { start, end } = startOrOptions;
            return _origMeasure(name, start !== undefined && end !== undefined ? { start, end } : undefined);
          }
        } catch (_) { }
        return;
      }
      throw err;
    }
  };
}

// Access the redirect URL from environment variables
const REDIRECT_URL = process.env.REACT_APP_LOGIN_REDIRECT_URL;

// console.log("=== HMS INDEX.JS DEBUG ===");
// console.log("REDIRECT_URL:", REDIRECT_URL);

// --- Function to set token for local development ---
function setforlocaldev() {
  const dev_token = "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiI1MDg4NiIsImVtYWlsIjoiY2hhbmRyYXNtcmZ0QGdtYWlsLmNvbSIsIm5hbWUiOiJjaGFuZHJhIiwiYWxsb3dlZC1hY3Rpb25zIjpbIlNULVAtREVTLVIiLCJITVMtUC1NSENSLVJXIiwiSE1TLVAtSE1TIiwiU1QtUC1DTVQtUiIsIkhNUy1QLVBTSVAtUlciLCJTVC1QLU5URi1SVyIsIkhNUy1QLUNDR1JQLVJXIiwiU1QtQVBJLUNSRC1SVyIsIkhNUy1QLVBHU1JELVJXIiwiSE1TLVAtU1JHUEQtUlciLCJITVMtUC1JUEgiLCJITVMtUC1TUkJELVJXIiwiSE1TLVAtQ0NTVFNELVJXIiwiSE1TLVAtUEREUy1SVyIsIlNULUFQSS1CUkQtUlciLCJHUC1QLUdDTi1SIiwiSE1TLVAtQ0NDUkItUlciLCJITVMtUC1PUEgiLCJITVMtUC1TMzYwLVJXIiwiSE1TLVAtTUhDUy1SVyIsIlNULVItQSIsIkhNUy1QLURQUkQtUlciLCJITVMtUC1QU0ItUlciLCJITVMtUC1DU0xNLVJXIiwiSE1TLVAtUEdMQlUtUlciLCJITVMtUC1DVEktUlciLCJITVMtUC1UU1NSLVJXIiwiSE1TLVAtUENFQi1SVyIsIkhNUy1QLUNDSVBBQi1SVyIsIkhNUy1QLVBHUEJULVJXIiwiSE1TLVAtUEhWU0ItUlciLCJITVMtUC1QUEQtUlciLCJITVMtUC1QQ0JfUlciLCJITVMtQVBJLURMRC1SVyIsIkhNUy1QLUNDT1BQQi1SVyIsIlNULVAtU05PLVJXIiwiSE1TLVAtUFNNLVJXIiwiU1QtUC1CUkQtUiIsIkhNUy1QLUNUSUEtUlciLCJITVMtUC1QR0VCLVJXIiwiSE1TLVAtQ0NHTVBCLVJXIiwiSE1TLVAtQ0NVUEItUlciLCJTVC1BUEktRU1QLVIiLCJITVMtUC1DU0xSLVJXIiwiU1QtUC1UREwtUiIsIkhNUy1QLUNERFMtUlciLCJITVMtUC1QRkItUlciLCJITVMtUC1DQ1BSUC1SVyIsIkhNUy1QLU1IUFNELVJXIiwiSE1TLVAtUERCLVJXIiwiSE1TLVAtU0lERUJBUiIsIkhNUy1QLVBBUy1SVyIsIlNULVAtREVTLVJXIiwiSE1TLVAtUE1DLVJXIiwiSE1TLVAtVEJDUy1SVyIsIlNULVAtQ01ULVJXIiwiSE1TLVAtQ1NJTC1SVyIsIkhNUy1QLVBHUy1SVyIsIkhNUy1QLVdSLVJXIiwiSE1TLVAtQ0NHQVMtUlciLCJITVMtUC1DU0xELVJXIiwiSE1TLVAtUENPUFAtUlciLCJITVMtUC1NSENELVJXIiwiU1QtUC1OVEYtUiIsIkhNUy1QLUNDR0FILVJXIiwiSE1TLVAtQ0NHUkItUlciLCJTVC1QLVRETC1SVyIsIlNULUFQSS1BTUMtUlciLCJITVMtUC1NSFBDSy1SVyIsIkhNUy1QLU9QU1JCRC1SVyJdLCJhbGxvd2VkLWRhdGEiOlsiU0hCMDAxIl0sImhvc3BpdGFsX2NvZGUiOiJTSDAwMSIsImhtc19wYWdlcyI6WzUsMTAsMjEyLDE4LDE5LDQzLDEyNywxMjgsMTI5LDE0NiwxNDcsMTYwLDE2MSwxNjIsMTYzLDE2NSwxNTksMTkxLDE5OSwyMTQsMjE4XSwiYWxsb3dlZC1vdXRsZXRzIjpbIk9MRVQwMDEiLCJPTEVUMDAyIiwiT0xFVDAwMyJdLCJpc3MiOiJodHRwczovL2xhYi5zaGlub3ZhLmluLyIsImlhdCI6MTc5NjgwMDUwMCwiZXhwIjoxNzk2ODg3NTAwfQ.IcULTurhU8OmsFC5EmYlYxyAu2dPL1WtZIyfL6QZBuZ67qm5SM8NqqUaSACoU0Er7c2AZJJ-85-VlAuDY9uDIOVt6i9s1XFt96zOq3n9Jez03o2ujb0KAvRxJzkxb5wvHkVcumgVgxE2M6BohSdiaDqe9TQD2iWB8rNqv_-dV_cNprN6kYYw1MM6Kun5k_eZv2AHVnSSTwoJz1i_nuAp_d1QI_tMpfgXGv11PShdiBmjulB4BhLRq5lb0dXuny9QfPgOeP64-kh1eUINm0fY4pfsoaJxFR6M8COaVfvT6RxV9jnv9uQr7qK7aEn0KJZvnF_NIxq2mPWvaHzORi4_yg"

  if (dev_token && dev_token.trim() !== "") {
    if (!localStorage.getItem("selected_branch")) {
      const selectedBranch = "SHB001";
      localStorage.setItem("selected_branch", selectedBranch);
    }
    // Only set default outlet if user has not yet selected one
    if (!localStorage.getItem("selected_outlet")) {
      const selectedOutlet = "OLET002";
      localStorage.setItem("selected_outlet", selectedOutlet);
      localStorage.setItem("outlet_code", selectedOutlet);
      localStorage.setItem("selected_outlet_name", "OP PHARMACY");
    }
    if (!localStorage.getItem("selected_hospital")) {
      const selectedHospital = "SH001";
      localStorage.setItem("selected_hospital", selectedHospital);
      localStorage.setItem("hospital_code", selectedHospital);
    }
  }
  return dev_token;
}

// --- Function to redirect to login ---
function redirectToLogin() {
  if (REDIRECT_URL) {
    console.log("🔄 Redirecting to login URL:", REDIRECT_URL);
    window.location.href = REDIRECT_URL;
  } else {
    console.error("❌ REDIRECT_URL not configured");
    // Even if REDIRECT_URL is not configured, don't show error - just redirect to a fallback
    // window.location.href = "https://shinova.in/login";
  }
}

// --- Validate JWT Token Locally ---
function validate(token) {
  if (!token || token.trim() === "") {
    throw new Error("Token is empty");
  }

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp < now) {
      throw new Error("Token expired");
    }
    return payload;
  } catch (err) {
    throw new Error("Invalid token");
  }
}

// --- Function to determine user role based on allowed-actions ---
function getUserRole(allowedActions) {
  if (!allowedActions || !Array.isArray(allowedActions)) {
    return "Receptionist"; // Default role
  }
  // console.log("Allowed actions:", allowedActions);
  if (allowedActions.includes("HMS-R-SA")) {
    return "Super Admin";
  }
  if (allowedActions.includes("HMS-R-PH")) {
    return "Pharmacist";
  }
  if (allowedActions.includes("HMS-R-NS")) {
    return "Nursing Station";
  } else {
    return "Receptionist"; // Default role if none of the specific roles are found
  }
}

// --- List of public routes that don't require login token ---
const PUBLIC_ROUTES = [
  "/MobileRegistration",
  "/InPatientFeedbackForm",
  "/OutPatientfeedForm",
  "/outpatientfeedform",
  "/OutPatientFeedbackForm",
  "/outpatientfeedbackform",
  "/InpatientQRScan",
  "/inpatientqrscan",
  "/OutPatientQRScan",
  "/outpatientqrscan",
  "/QRScan",
  "/qrscan",
  "/BreastCancerScreening",
];

function isPublicRoute() {
  const currentPath = window.location.pathname.toLowerCase().replace(/\/$/, "");
  const hash = window.location.hash.toLowerCase();

  return PUBLIC_ROUTES.some((route) => {
    const r = route.toLowerCase();
    return (
      currentPath === r ||
      currentPath.endsWith(r) ||
      hash.includes(r)
    );
  });
}

// --- Main execution ---
(function main() {
  const isPublic = isPublicRoute();

  try {
    // If development token is provided, prioritize it for local development
    const devToken = setforlocaldev();
    let accessToken = (devToken && devToken.trim() !== "") ? devToken : localStorage.getItem("access_token");

    // If still no token (development token is empty) and not a public route, redirect to login
    if ((!accessToken || accessToken.trim() === "") && !isPublic) {
      redirectToLogin();
      return; // Stop execution here
    }

    // If token exists, validate it
    if (accessToken && accessToken.trim() !== "") {
      try {
        const userPayload = validate(accessToken);

        localStorage.setItem("access_token", accessToken);

        const employeeId = userPayload.aud; // Using 'aud' field as ID
        const name = userPayload.name;
        const userEmail = userPayload.email;
        const userRole = getUserRole(userPayload["allowed-actions"]);

        if (employeeId && name) {
          localStorage.setItem("user_payload", JSON.stringify(userPayload));
          localStorage.setItem("employeeId", employeeId);
          localStorage.setItem("name", name);
          localStorage.setItem("userEmail", userEmail);
          const hospitalCode = userPayload.hospital_code || "SH001";
          localStorage.setItem("hospital_code", hospitalCode);
          localStorage.setItem("selected_hospital", hospitalCode);
          localStorage.setItem(
            "allowed-outlets",
            JSON.stringify(userPayload["allowed-outlets"] || []),
          );
          localStorage.setItem(
            "hms_pages",
            JSON.stringify(userPayload["hms_pages"] || []),
          );
          if (userPayload["page_outlets"]) {
            localStorage.setItem(
              "page_outlets",
              JSON.stringify(userPayload["page_outlets"] || {}),
            );
          }
          localStorage.setItem("role", userRole);
          localStorage.setItem(
            "allowedActions",
            JSON.stringify(userPayload["allowed-actions"] || []),
          );
        }
      } catch (tokenErr) {
        console.error("❌ Token validation failed:", tokenErr.message);
        if (!isPublic) {
          redirectToLogin();
          return;
        }
      }
    }

    // Render app
    const root = ReactDOM.createRoot(document.getElementById("root"));
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    );

    reportWebVitals();
  } catch (error) {
    console.error("❌ Token validation / main execution failed:", error.message);
    if (!isPublic) {
      redirectToLogin();
    }
  }
})();