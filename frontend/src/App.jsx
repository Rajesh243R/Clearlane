import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Home from "./pages/Home.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import DetectViolation from "./pages/DetectViolation.jsx";
import Services from "./pages/Services.jsx";
import Penalties from "./pages/Penalties.jsx";
import Admin from "./pages/Admin.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import Payment from "./pages/Payment.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute adminOnly redirectTo="/home"><Dashboard /></ProtectedRoute>} />
        <Route path="/detect" element={<ProtectedRoute><DetectViolation /></ProtectedRoute>} />
        <Route path="/services" element={<ProtectedRoute><Services /></ProtectedRoute>} />
        <Route path="/penalties" element={<ProtectedRoute><Penalties /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute adminOnly redirectTo="/admin-login"><Admin /></ProtectedRoute>} />
        <Route path="/payment" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
