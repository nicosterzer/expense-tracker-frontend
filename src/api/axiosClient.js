import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL;
const apiBase = apiUrl
  ? `${String(apiUrl).replace(/\/$/, "")}/api`
  : "http://localhost:5000/api";

const axiosClient = axios.create({
  baseURL: apiBase,
});

function stripAuthHeader(config) {
  const h = config.headers;
  if (!h) return;
  if (typeof h.delete === "function") h.delete("Authorization");
  else delete h.Authorization;
}

axiosClient.interceptors.request.use((config) => {
  const path = `${config.baseURL ?? ""}${config.url ?? ""}`;
  const isPublicAuth =
    /\/auth\/register\b/.test(path) || /\/auth\/login\b/.test(path);
  if (isPublicAuth) {
    stripAuthHeader(config);
    return config;
  }
  const token = localStorage.getItem("et_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default axiosClient;
