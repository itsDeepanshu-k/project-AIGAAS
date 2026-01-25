// API Base URL
const API_BASE_URL = "http://localhost:5000/api";

// Helper function to get auth token (from localStorage or clerk)
const getAuthToken = () => {
  const token = localStorage.getItem("auth_token");
  return token || "";
};

// Helper function for API calls
const apiCall = async (method, endpoint, data = null) => {
  const headers = {
    "Content-Type": "application/json",
    "x-test-mode": "true", // Enable test mode to bypass Clerk auth during development
  };

  const token = getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers,
  };

  if (data && (method === "POST" || method === "PUT" || method === "PATCH")) {
    config.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const responseData = await response.json();
    return responseData;
  } catch (error) {
    console.error(`API Call Failed: ${endpoint}`, error);
    throw error;
  }
};

// Dashboard APIs
export const getDashboardStats = async () => {
  return apiCall("GET", "/monitoring/realtime");
};

export const getDriftMetrics = async () => {
  return apiCall("GET", "/monitoring/drift");
};

export const getBiasMetrics = async () => {
  return apiCall("GET", "/monitoring/bias");
};

// Models APIs
export const getModelsList = async () => {
  return apiCall("GET", "/models");
};

export const registerModel = async (modelData) => {
  return apiCall("POST", "/models/register", modelData);
};

// Alerts APIs
export const getAlertFeed = async () => {
  return apiCall("GET", "/alerts/feed");
};

// Risk APIs
export const getRiskStatus = async (modelId) => {
  return apiCall("GET", `/risk/status/${modelId}`);
};

// Reports APIs
export const downloadReport = async (modelId) => {
  const token = getAuthToken();
  const headers = {};

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/reports/download/${modelId}`,
      {
        method: "GET",
        headers,
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to download report: ${response.statusText}`);
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Report-${modelId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentElement?.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Download failed:", error);
    throw error;
  }
};

// Get model metrics with SLA validation
export const getModelMetricsWithSLA = async (modelId) => {
  return apiCall("GET", `/monitoring/model/${modelId}`);
};

// Canary: trigger governance cycle (generates canaries, runs model, Gemini audit, BERTScore, stores in DB)
export const runCanary = async () => {
  return apiCall("POST", "/canary/run");
};

export default {
  getDashboardStats,
  getDriftMetrics,
  getBiasMetrics,
  getModelsList,
  registerModel,
  getAlertFeed,
  getRiskStatus,
  downloadReport,
  getModelMetricsWithSLA,
  runCanary,
};
