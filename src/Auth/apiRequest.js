import axios from "axios";
import { toast } from "react-toastify";

/**
 * Reusable API request helper with token authentication
 * @param {string} url - The API endpoint URL
 * @param {string} method - HTTP method (GET, POST, PUT, PATCH, DELETE)
 * @param {Object|null} data - Request body data for POST/PUT/PATCH/DELETE
 * @param {Object} headers - Additional headers to merge with defaults
 * @param {Object} config - Additional axios configuration (like params)
 * @returns {Promise<Object>} - Returns { success: boolean, data?: any, error?: string, status?: number }
 */
const apiRequest = async (url, method = "GET", data = null, headers = {}) => {
  try {
    const token = localStorage.getItem("access_token");
    const branch = localStorage.getItem("selected_branch");
    const outlet = localStorage.getItem("selected_outlet");

    const defaultHeaders = {
      Authorization: token, // Use 'Bearer' if backend expects it
      "Branch-Code": branch,
      "Outlet-Code": outlet,
    };

    // Only set Content-Type to application/json if data is not FormData
    if (!(data instanceof FormData)) {
      defaultHeaders["Content-Type"] = "application/json";
    }

    const config = {
      method,
      url,
      headers: { ...defaultHeaders, ...headers },
      validateStatus: () => true, // Don't throw errors for any status code
    };

    if (data && ["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
      config.data = data;
    }
    const response = await axios(config);

    // Success status codes (2xx range)
    if (response.status >= 200 && response.status < 300) {
      return {
        success: true,
        data: response.data,
        status: response.status,
      };
    }
    // Client errors (4xx range)
    else if (response.status >= 400 && response.status < 500) {
      // Extract error message from backend response
      const backendError = response.data?.error || response.data?.message;
      return {
        success: false,
        error: backendError || `Client error (${response.status})`,
        status: response.status,
        data: response.data,
      };
    }
    // Server errors (5xx range)
    else if (response.status >= 500) {
      const backendError = response.data?.error || response.data?.message;
      return {
        success: false,
        error: backendError || "Server error occurred.",
        status: response.status,
        data: response.data,
      };
    }
    // Other unexpected status codes
    else {
      return {
        success: false,
        error: "Unexpected response from server.",
        status: response.status,
        data: response.data,
      };
    }
  } catch (error) {
    console.error("Network or unexpected error:", error);
    return {
      success: false,
      error: "Network error or unexpected issue occurred.",
      networkError: true,
    };
  }
};
// (Empty string to remove the lines)

/**
 * Fetches the user-specific allowed pages from the backend table.
 * @param {string} employeeId
 * @returns {Promise<Array>} List of allowed pages
 */
const Hmsbaseurl = process.env.REACT_APP_BACKEND_HMS_BASE_URL;

export const fetchUserPermissions = async (employeeId) => {
  const response = await apiRequest(
    `${Hmsbaseurl}user-permissions/?employeeId=${employeeId}`,
    "GET",
  );
  if (response.success && response.data) {
    return response.data;
  }
  return { allowed_pages: [], roles: [] };
};

/**
 * Updates the user-specific allowed pages in the backend.
 * @param {string} employeeId
 * @param {Array} allowedPages List of allowed page strings
 * @param {Array} hmsPages List of allowed integer page IDs
 * @returns {Promise<Object>} Response data
 */
export const updateUserPermissions = async (
  employeeId,
  allowedPages,
  hmsPages = [],
  hmsOutlets = [],
  pageOutlets = {},
  assignedNursingStations = [],
) => {
  try {
    const response = await apiRequest(
      `${Hmsbaseurl}update-user-permissions/`,
      "POST",
      {
        employeeId,
        allowed_pages: allowedPages,
        hms_pages: hmsPages,
        hms_outlets: hmsOutlets,
        page_outlets: pageOutlets,
        assigned_nursing_stations: assignedNursingStations,
      },
    );
    return response;
  } catch (error) {
    console.error("Error updating user permissions:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Fetches all employees from the backend.
 * @returns {Promise<Array>} List of employees
 */
export const fetchAllEmployees = async () => {
  const response = await apiRequest(`${Hmsbaseurl}get-all-employees/`, "GET");
  if (response.success && response.data && Array.isArray(response.data)) {
    return response.data;
  }
  return [];
};

/**
 * Fetches the dynamic sidebar mapping from the backend.
 * @returns {Promise<Array>} List of sidebar groups and pages
 */
export const fetchSidebarMapping = async (employeeId = null) => {
  const url =
    employeeId && employeeId !== "null" && employeeId !== "undefined"
      ? `${Hmsbaseurl}get-sidebar-mapping/?employeeId=${employeeId}`
      : `${Hmsbaseurl}get-sidebar-mapping/`;

  const response = await apiRequest(url, "GET");
  if (response.success && response.data && Array.isArray(response.data)) {
    return response.data;
  }
  return [];
};

/**
 * Updates the dynamic sidebar mapping in the backend.
 * @param {Array} mapping List of sidebar groups and pages
 * @returns {Promise<Object>} Response object indicating success or failure
 */
export const updateSidebarMapping = async (mapping) => {
  const response = await apiRequest(
    `${Hmsbaseurl}update-sidebar-mapping/`,
    "POST",
    { mapping },
  );
  if (response.success) {
    return response.data;
  }
  throw new Error(response.error || "Failed to update sidebar mapping");
};

/**
 * Fetches all available outlets from the backend.
 * @returns {Promise<Array>} List of outlets
 */
export const fetchOutlets = async () => {
  const response = await apiRequest(`${Hmsbaseurl}get-all-outlets/`, "GET");
  if (response.success && response.data && Array.isArray(response.data)) {
    return response.data;
  }
  return [];
};

/**
 * Fetches the insurance & credit billing report.
 * @param {Object} params Filter parameters (start_date, end_date, company_code, care_status, search)
 * @returns {Promise<Object>} Formatted report response { success, data, summary, companies, status }
 */
export const fetchInsuranceCreditReport = async (params = {}) => {
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  const url = `${Hmsbaseurl}insurance-credit-report/?${queryParams.toString()}`;
  const response = await apiRequest(url, 'GET');

  if (response.success && response.data) {
    const actualData = response.data.data || (Array.isArray(response.data) ? response.data : []);
    const actualSummary = response.data.summary || {};
    const actualCompanies = response.data.companies || [];
    return {
      success: true,
      data: actualData,
      summary: actualSummary,
      companies: actualCompanies,
      status: response.status,
    };
  }
  return {
    success: false,
    error: response.error || 'Failed to fetch insurance credit report',
    data: [],
    summary: {},
    companies: [],
    status: response.status,
  };
};

export default apiRequest;