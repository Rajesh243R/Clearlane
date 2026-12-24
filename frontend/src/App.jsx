import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Home from "./pages/Home.jsx";
import VehicleDetails from "./pages/VehicleDetails.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import DetectViolation from "./pages/DetectViolation.jsx";
import Services from "./pages/Services.jsx";
import Penalties from "./pages/Penalties.jsx";
import Admin from "./pages/Admin.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import Payment from "./pages/Payment.jsx";
import BackButton from "./components/BackButton.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

const navbarRoutes = new Set([
  "/",
  "/home",
  "/dashboard",
  "/detect",
  "/services",
  "/penalties",
  "/admin",
  "/payment",
]);

const StandaloneBackButton = () => {
  const { pathname } = useLocation();
  return navbarRoutes.has(pathname) ? null : <BackButton />;
};

function App() {
  return (
    <BrowserRouter>
      <StandaloneBackButton />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/vehicle-details" element={<ProtectedRoute userOnly vehicleSetup redirectTo="/"><VehicleDetails /></ProtectedRoute>} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/home" element={<Home />} />
        <Route path="/dashboard" element={<ProtectedRoute userOnly redirectTo="/admin"><Dashboard /></ProtectedRoute>} />
        <Route path="/detect" element={<ProtectedRoute adminOnly redirectTo="/dashboard"><DetectViolation /></ProtectedRoute>} />
        <Route path="/services" element={<ProtectedRoute adminOnly redirectTo="/dashboard"><Services /></ProtectedRoute>} />
        <Route path="/penalties" element={<ProtectedRoute adminOnly redirectTo="/dashboard"><Penalties /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute adminOnly redirectTo="/dashboard"><Admin /></ProtectedRoute>} />
        <Route path="/payment" element={<ProtectedRoute userOnly redirectTo="/admin"><Payment /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
