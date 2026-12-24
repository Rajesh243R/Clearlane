import { Navigate } from "react-router-dom";

const ProtectedRoute = ({
  children,
  adminOnly = false,
  userOnly = false,
  vehicleSetup = false,
  redirectTo = "/",
}) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const needsVehicle = localStorage.getItem("vehicleComplete") === "false";
  if (!token) return <Navigate to={adminOnly ? "/admin-login" : "/"} replace />;
  if (adminOnly && role !== "admin") return <Navigate to={redirectTo} replace />;
  if (userOnly && role !== "user") {
    return <Navigate to={role === "admin" ? "/admin" : "/"} replace />;
  }
  if (userOnly && needsVehicle && !vehicleSetup) {
    return <Navigate to="/vehicle-details" replace />;
  }
  if (vehicleSetup && !needsVehicle) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

export default ProtectedRoute;
