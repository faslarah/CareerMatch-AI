import axios from "axios";

let refreshRequest;

const configuredApiUrl = import.meta.env.VITE_API_URL;
const localApiUrl = typeof window !== "undefined" && window.location.hostname === "localhost"
  ? "http://127.0.0.1:8000/api"
  : typeof window !== "undefined"
    ? `http://${window.location.hostname}:8000/api`
    : "http://127.0.0.1:8000/api";

const api = axios.create({
  baseURL: configuredApiUrl || localApiUrl,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const refresh = localStorage.getItem("refreshToken");
    if (error.response?.status === 401 && refresh && original && !original._retried) {
      original._retried = true;
      try {
        if (!refreshRequest) {
          refreshRequest = axios.post(
            `${api.defaults.baseURL}/auth/token/refresh/`,
            { refresh },
          ).then(({ data }) => {
            localStorage.setItem("accessToken", data.access);
            return data.access;
          }).finally(() => { refreshRequest = null; });
        }
        const access = await refreshRequest;
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${access}`;
        return api(original);
      } catch {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.dispatchEvent(new Event("auth-expired"));
      }
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error) {
  if (!error?.response && (error?.code === "ERR_NETWORK" || error?.message === "Network Error")) {
    return "Cannot reach the server. Make sure the backend is running on port 8000 and try again.";
  }
  if (error?.code === "ECONNABORTED") {
    return "The server took too long to respond. Please try again.";
  }
  const data = error?.response?.data;
  if (typeof data?.detail === "string") return data.detail;
  if (typeof data?.file === "string") return data.file;
  if (data && typeof data === "object") {
    const first = Object.values(data).flat(Infinity).find((value) => typeof value === "string");
    if (first) return first;
  }
  return error?.message || "Something went wrong. Please try again.";
}

export default api;
