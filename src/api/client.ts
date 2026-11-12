import axios from "axios";
import { navigateTo } from "../utils/navigation";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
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

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

