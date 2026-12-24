import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import "../styles/auth.css";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await API.post("/users/register", {
        name,
        email,
        password,
      });
      sessionStorage.setItem("token", response.data.token);
      sessionStorage.setItem("role", response.data.role);
      sessionStorage.setItem(
        "vehicleComplete",
        String(response.data.vehicleComplete)
      );
      navigate("/vehicle-details");
    } catch (error) {
      alert(error.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">ClearLane</div>
        <p className="registration-step">Step 1 of 2</p>
        <h2>Create account</h2>
        <p className="auth-sub">Start by entering your account details.</p>

        <form onSubmit={handleRegister}>
          <div className="input-group">
            <label className="input-label" htmlFor="registration-name">Full Name</label>
            <input
              id="registration-name"
              className="se-input"
              type="text"
              placeholder="John Smith"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="registration-email">Email Address</label>
            <input
              id="registration-email"
              className="se-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="registration-password">Password</label>
            <div className="password-input-wrapper">
              <input
                id="registration-password"
                className="se-input"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                pattern="(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}"
                title="Use at least 8 characters, including a number and a special symbol."
                required
              />
              <button
                className="password-visibility-toggle"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-controls="registration-password"
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                title={showPassword ? "Hide password" : "Show password"}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 5C5.5 5 2 12 2 12s3.5 7 10 7 10-7 10-7-3.5-7-10-7Zm0 11.5A4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 0 1 0 9Zm0-2.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                  {showPassword && <path d="M4 4 20 20" className="eye-slash" />}
                </svg>
              </button>
            </div>
            <p className="auth-hint">
              At least 8 characters, including a number and a special symbol.
            </p>
          </div>

          <button
            type="submit"
            className="se-btn-accent"
            style={{ marginTop: "10px" }}
            disabled={loading}
          >
            {loading ? "Creating account…" : "Continue →"}
          </button>
        </form>

        <div className="auth-divider" />
        <p className="auth-redirect">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
