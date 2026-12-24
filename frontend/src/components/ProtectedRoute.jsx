import { Navigate } from "react-router-dom";

const ProtectedRoute = ({
  children,
  adminOnly = false,
  userOnly = false,
  vehicleSetup = false,
  redirectTo = "/",
}) => {
  const token = sessionStorage.getItem("token");
  const role = sessionStorage.getItem("role");
  const needsVehicle = sessionStorage.getItem("vehicleComplete") === "false";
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
