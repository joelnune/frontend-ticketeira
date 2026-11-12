// api/axios.ts
import axios from "axios";
import { getAccessToken } from "../lib/storage";
import { navigateTo } from "../utils/navigation";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log("interceptor 401?", error.response?.status)
      navigateTo("/login", {
        state: { from: window.location.pathname },
        replace: true,
      });
    }
    return Promise.reject(error);
  }
);

export default api;