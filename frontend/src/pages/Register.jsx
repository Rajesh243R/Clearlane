import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/api";
import "../styles/auth.css";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post("/users/register", { name, email, password });
      alert("Registration successful");
      window.location.href = "/";
    } catch (error) {
      alert(error.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        {/* Brand */}
        <div className="auth-brand">ClearLane</div>

        <h2>Create account</h2>
        <p className="auth-sub">Join the ClearLane monitoring platform</p>

        <form onSubmit={handleRegister}>
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <input
              className="se-input"
              type="text"
              placeholder="John Smith"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input
              className="se-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">Password</label>
            <input
              className="se-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              pattern="(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}"
              title="Use at least 8 characters, including a number and a special symbol."
              required
            />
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
            {loading ? "Creating account…" : "Create Account →"}
          </button>
        </form>

        <div className="auth-divider" />

        <p className="auth-redirect">
          Already have an account? <Link to="/">Sign in</Link>
        </p>

      </div>
    </div>
  );
};

export default Register;