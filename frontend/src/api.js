import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("mirror_access");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const refresh = localStorage.getItem("mirror_refresh");
    if (error.response?.status === 401 && refresh && !original._retry && !original.url.includes("/auth/token")) {
      original._retry = true;
      try {
        const { data } = await axios.post(`${api.defaults.baseURL}/auth/token/refresh/`, { refresh });
        localStorage.setItem("mirror_access", data.access);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch (refreshError) {
        localStorage.removeItem("mirror_access");
        localStorage.removeItem("mirror_refresh");
        window.dispatchEvent(new Event("mirror:logout"));
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export const unwrapList = (data) => Array.isArray(data) ? data : data?.results || [];
export default api;
