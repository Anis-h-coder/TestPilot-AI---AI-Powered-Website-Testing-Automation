import axios from "axios";

// Backend base URL
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

// Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Existing website browser test
export const runWebsiteTest = async (url) =>
  (
    await api.post("/api/run-test", null, {
      params: { url },
    })
  ).data;

// Backend health check
export const checkBackendHealth = async () =>
  (await api.get("/api/health")).data;

// Retrieve saved execution history
export const getTestHistory = async () =>
  (await api.get("/api/test-history")).data;

// Generate or retrieve AI analysis for a saved failed execution
export const analyzeTestExecution = async (executionId) =>
  (
    await api.post(`/api/test-history/${executionId}/analyze`, null, {
      timeout: 120000,
    })
  ).data;

// Intelligent website inspection
export const inspectWebsite = async (url, requirements = "") =>
  (
    await api.post("/api/inspect-website", null, {
      params: { url, requirements },
      timeout: 60000,
    })
  ).data;

// Execute dynamically generated website tests
export const runGeneratedTests = async (
  url,
  selectedTests,
  apiUrls = []
) =>
  (
    await api.post(
      "/api/run-generated-tests",
      {
        url,
        selected_tests: selectedTests,
        api_urls: apiUrls,
      },
      {
        timeout: 620000,
      }
    )
  ).data;

// Run predefined Pytest suites
export const runPytestSuite = async (group) =>
  (
    await api.post("/api/pytest/run", null, {
      params: { group },
      timeout: 620000,
    })
  ).data;

// Retrieve generated Pytest HTML reports
export const getPytestReports = async () =>
  (await api.get("/api/pytest/reports")).data;

// Generate URL for Pytest HTML reports
export const getPytestReportUrl = (path) => {
  if (!path) return null;

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};

// Generate URL for intelligent test HTML reports
export const getReportUrl = (path) => {
  if (!path) return null;

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};

export default api;