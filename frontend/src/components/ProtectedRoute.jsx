import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, adminOnly = false, redirectTo = "/" }) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  if (!token) return <Navigate to={redirectTo} replace />;
  if (adminOnly && role !== "admin") return <Navigate to="/home" replace />;
  return children;
};

export default ProtectedRoute;
