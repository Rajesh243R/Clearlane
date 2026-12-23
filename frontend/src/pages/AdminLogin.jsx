import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import "../styles/form.css";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const res = await API.post("/users/admin/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", "admin");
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
          <p className="login-sub">Use credentials created by the administrator setup.</p>
          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label className="input-label">Administrator email</label>
              <input
                className="se-input"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label className="input-label">Password</label>
              <div className="password-input-wrapper">
                <input
                  id="admin-login-password"
                  className="se-input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                {password && (
                  <button
                    className="password-visibility-toggle"
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-controls="admin-login-password"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 5C5.5 5 2 12 2 12s3.5 7 10 7 10-7 10-7-3.5-7-10-7Zm0 11.5A4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 0 1 0 9Zm0-2.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                      {showPassword && <path d="M4 4 20 20" className="eye-slash" />}
                    </svg>
                  </button>
                )}
              </div>
            </div>
            <button type="submit" className="se-btn-primary" disabled={loading}>
              {loading ? "Signing in…" : "Admin Sign In →"}
            </button>
          </form>
          <div className="login-divider">
            <span>Not an administrator?</span>
          </div>
          <Link to="/">
            <span className="register-link-btn">Return to user sign in</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
