import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import "../styles/form.css";

const AdminLogin = () => {
  const [accessCode, setAccessCode] = useState("");
  const [showAccessCode, setShowAccessCode] = useState(false);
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
              <div className="password-input-wrapper">
                <input
                  id="admin-access-code"
                  className="se-input"
                  type={showAccessCode ? "text" : "password"}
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
                <button
                  className="password-visibility-toggle"
                  type="button"
                  onClick={() => setShowAccessCode((visible) => !visible)}
                  aria-controls="admin-access-code"
                  aria-pressed={showAccessCode}
                  aria-label={showAccessCode ? "Hide access code" : "Show access code"}
                  title={showAccessCode ? "Hide access code" : "Show access code"}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 5C5.5 5 2 12 2 12s3.5 7 10 7 10-7 10-7-3.5-7-10-7Zm0 11.5A4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 0 1 0 9Zm0-2.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                    {showAccessCode && <path d="M4 4 20 20" className="eye-slash" />}
                  </svg>
                </button>
              </div>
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
