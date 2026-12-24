import axios from "axios";
import server from "../environment";

const API = axios.create({
  baseURL: `${server}/api`
});

// Attach token automatically
API.interceptors.request.use((req) => {
  const token = sessionStorage.getItem("token");
  if (token) {
    req.headers.Authorization = token;
  }
  return req;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    const isLoginRequest =
      requestUrl.includes("/users/login") ||
      requestUrl.includes("/users/admin/login");
    if (error.response?.status === 401 && !isLoginRequest && sessionStorage.getItem("token")) {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("role");
      sessionStorage.removeItem("vehicleComplete");
      if (
        window.location.pathname !== "/" &&
        window.location.pathname !== "/register" &&
        window.location.pathname !== "/admin-login"
      ) {
        window.location.assign("/");
      }
    }
    return Promise.reject(error);
  }
);

export default API;
