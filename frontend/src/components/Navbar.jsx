import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import "../styles/navbar.css";

const Navbar = ({ commandCenter = false }) => {
  const navigate = useNavigate();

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
    <nav className={`navbar${commandCenter ? " navbar--command" : ""}`}>
      <div className="navbar-left">
        <Link to="/home" className="logo">ClearLane</Link>
        {commandCenter ? (
          <>
            <Link to="/home" className="nav-link">Home</Link>
            <Link to="/detect" className="nav-link">Detection Center</Link>
            <Link to="/services" className="nav-link">Services</Link>
            <Link to="/home#workflow" className="nav-link">How It Works</Link>
            <Link to="/home#about" className="nav-link">About Us</Link>
          </>
        ) : (
          <>
            <Link to="/detect" className="nav-link">Detect Violation</Link>
            <Link to="/services" className="nav-link">Services</Link>
            <Link to="/penalties" className="nav-link">Penalties</Link>
            <Link to="/payment" className="nav-link">Pay Fine</Link>
          </>
        )}
      </div>
      <div className="navbar-right">
        {commandCenter && (
          <>
            <Link to="/" className="cc-nav-login">Login</Link>
            <Link to="/detect" className="cc-nav-start">Get Started <span aria-hidden="true">↗</span></Link>
          </>
        )}
        <button className="logout-btn" onClick={logout}>Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;
