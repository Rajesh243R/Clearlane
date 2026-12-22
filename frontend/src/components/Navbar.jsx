import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import "../styles/navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const isAdmin = localStorage.getItem("role") === "admin";

  const logout = async () => {
    try {
      if (localStorage.getItem("token")) {
        await API.post("/users/logout");
      }
    } catch (error) {
      console.error("Failed to invalidate session:", error);
      alert("Could not invalidate your session on the server. You have been signed out on this device.");
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      navigate("/");
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        {/* LOGO */}
        <span className="logo" onClick={() => navigate("/home")}>
          ClearLane
        </span>

        <Link to="/dashboard" className="nav-link">
          Dashboard
        </Link>

        <Link to="/detect" className="nav-link">
          Detect Violation
        </Link>

        {/* ✅ NEW SERVICES LINK */}
        <Link to="/services" className="nav-link">
          Services
        </Link>

        <Link to="/penalties" className="nav-link">
          Penalties
        </Link>

        {isAdmin && (
          <Link to="/admin" className="nav-link">
            Admin
          </Link>
        )}
      </div>

      <button className="logout-btn" onClick={logout}>
        Logout
      </button>
    </nav>
  );
};

export default Navbar;
