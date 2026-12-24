import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import "../styles/navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const isAdmin = sessionStorage.getItem("role") === "admin";

  const logout = async () => {
    try {
      if (sessionStorage.getItem("token")) {
        await API.post("/users/logout");
      }
    } catch (error) {
      console.error("Failed to invalidate session:", error);
      alert("Could not invalidate your session on the server. You have been signed out on this device.");
    } finally {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("role");
      sessionStorage.removeItem("vehicleComplete");
      navigate("/");
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Link to={isAdmin ? "/admin" : "/dashboard"} className="logo">ClearLane</Link>
        {isAdmin ? (
          <>
            <Link to="/admin" className="nav-link">Overall Analysis</Link>
            <Link to="/detect" className="nav-link">File Violation</Link>
          </>
        ) : (
          <>
            <Link to="/dashboard" className="nav-link">My History</Link>
            <Link to="/payment" className="nav-link">Pay Fine</Link>
          </>
        )}
      </div>
      <button className="logout-btn" onClick={logout}>Logout</button>
    </nav>
  );
};

export default Navbar;
