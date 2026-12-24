import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import "../styles/form.css";

const AdminLogin = () => {
  const [accessCode, setAccessCode] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const res = await API.post("/users/admin/login", { accessCode });
      sessionStorage.setItem("token", res.data.token);
      sessionStorage.setItem("role", "admin");
      sessionStorage.removeItem("vehicleComplete");
      navigate("/admin");
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Could not reach the ClearLane server.";
      alert(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-left-content">
          <h1 className="login-brand">ClearLane</h1>
          <p className="login-tagline">Restricted administration access.</p>
        </div>
      </div>
      <div className="login-right">
        <div className="login-form-box">
          <h2>Administrator sign in</h2>
          <p className="login-sub">
            Enter the unique server access code to access administration.
          </p>
          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label className="input-label" htmlFor="admin-access-code">
                Administrator access code
              </label>
              <input
                id="admin-access-code"
                className="se-input"
                type="password"
                inputMode="text"
                autoCapitalize="characters"
                autoComplete="off"
                autoFocus
                minLength={6}
                maxLength={6}
                pattern="[A-Za-z0-9]{6}"
                value={accessCode}
                onChange={(event) =>
                  setAccessCode(event.target.value.toUpperCase())
                }
                title="Enter the 6-character administrator access code."
                required
              />
            </div>
            <button type="submit" className="se-btn-primary" disabled={loading}>
              {loading ? "Verifying…" : "Verify access code →"}
            </button>
          </form>
          <div className="login-divider">
            <span>Not an administrator?</span>
          </div>
          <Link to="/login">
            <span className="register-link-btn">Return to user sign in</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
