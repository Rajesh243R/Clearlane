import axios from "axios";
import server from "../environment";

const API = axios.create({
  baseURL: `${server}/api`
});

// Attach token automatically
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = token;
  }
  return req;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes("/users/login");
    if (error.response?.status === 401 && !isLoginRequest && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      if (window.location.pathname !== "/" && window.location.pathname !== "/register") {
        window.location.assign("/");
      }
    }
    return Promise.reject(error);
  }
);

export default API;
