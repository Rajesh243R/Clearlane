import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import "../styles/form.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post("/users/login", { email, password });
      sessionStorage.setItem("token", res.data.token);
      sessionStorage.setItem("role", res.data.role);
      sessionStorage.setItem(
        "vehicleComplete",
        String(Boolean(res.data.vehicleComplete))
      );
      navigate(
        res.data.role === "admin"
          ? "/admin"
          : res.data.vehicleComplete
            ? "/dashboard"
            : "/vehicle-details"
      );
    } catch (error) {
      console.error("Login failed:", error);
      const message = error.response?.data?.message
        || (error.response
          ? "Sign-in failed. Check your email and password."
          : "Could not reach the ClearLane server. Check that the API is running.");
      alert(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* ════════ LEFT PANEL ════════ */}
      <div className="login-left">
        <div className="login-left-content">

          <h1 className="login-brand">ClearLane</h1>
          <p className="login-tagline">
            Traffic violation checks and reporting for modern authorities.
          </p>

          {/* Platform stats */}
          <div className="login-stats">
            <div className="login-stat">
              <div className="login-stat-icon">🚦</div>
              <div className="login-stat-text">
                <strong>Manual Checks</strong>
                <span>Officer-entered vehicle and violation details</span>
              </div>
            </div>

            <div className="login-stat">
              <div className="login-stat-icon">🧾</div>
              <div className="login-stat-text">
                <strong>Rule-Based Assessment</strong>
                <span>Check common traffic violations</span>
              </div>
            </div>

            <div className="login-stat">
              <div className="login-stat-icon">📊</div>
              <div className="login-stat-text">
                <strong>Violation Dashboard</strong>
                <span>Review records and fine amounts</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ════════ RIGHT PANEL ════════ */}
      <div className="login-right">
        <div className="login-form-box">

          <h2>Welcome back</h2>
          <p className="login-sub">Sign in to your ClearLane account</p>

          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label className="input-label">Email address</label>
              <input
                className="se-input"
                type="email"
                placeholder="admin@clearlane.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label">Password</label>
              <div className="password-input-wrapper">
                <input
                  id="login-password"
                  className="se-input"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                {password && (
                  <button
                    className="password-visibility-toggle"
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-controls="login-password"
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

            <button
              type="submit"
              className="se-btn-primary"
              style={{ marginTop: "8px" }}
              disabled={loading}
            >
              {loading ? "Signing in…" : "Sign In →"}
            </button>
          </form>

          <div className="login-divider">
            <span>New to ClearLane?</span>
          </div>

          <Link to="/register">
            <span className="register-link-btn">Create an account</span>
          </Link>

          <Link to="/admin-login">
            <span className="register-link-btn">Administrator sign in</span>
          </Link>

          <p className="login-footer-note">
            © 2026 ClearLane · Traffic Violation Reporting
          </p>

        </div>
      </div>

    </div>
  );
};

export default Login;