import Navbar from "../components/Navbar.jsx";
import { Link } from "react-router-dom";
import "../styles/home.css";

const Home = () => {
  return (
    <>
      <Navbar />

      {/* ════════ HERO ════════ */}
      <section className="hero">
        <div className="hero-inner">

          {/* Live badge */}
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            Traffic Violation Reporting
          </div>

          <h1>
            Traffic Violation
            <br />
            <span className="gradient-text">Detection &amp; Reporting</span>
          </h1>

          <p className="hero-sub">
            ClearLane helps officers check vehicle details against traffic
            rules, record violations, and review them in one dashboard.
          </p>

          <div className="hero-actions">
            <Link to="/dashboard" className="hero-btn-primary">
              📊 View Dashboard
            </Link>
            <Link to="/detect" className="hero-btn-ghost">
              🎥 Detect Violation
            </Link>
          </div>

        </div>
      </section>

      {/* ════════ METRICS ════════ */}
      <div className="metrics-strip">
        <div className="metric-item">
          <div className="metric-value">Manual</div>
          <div className="metric-label">Officer-entered checks</div>
        </div>
        <div className="metric-item">
          <div className="metric-value">Rules</div>
          <div className="metric-label">Violation assessment</div>
        </div>
        <div className="metric-item">
          <div className="metric-value">Centralized</div>
          <div className="metric-label">Records and reports</div>
        </div>
      </div>

      {/* ════════ WORKFLOW ════════ */}
      <section className="workflow">
        <h2>System Workflow</h2>
        <p className="workflow-sub">
          How ClearLane records and reviews violations
        </p>

        <div className="workflow-steps">

          <div className="workflow-step">
            <div className="workflow-node">
              <span className="workflow-node-icon">📷</span>
              <span className="workflow-node-label">Traffic Input</span>
            </div>
          </div>

          <span className="workflow-arrow">→</span>

          <div className="workflow-step">
            <div className="workflow-node">
              <span className="workflow-node-icon">🧠</span>
              <span className="workflow-node-label">Officer Entry</span>
            </div>
          </div>

          <span className="workflow-arrow">→</span>

          <div className="workflow-step">
            <div className="workflow-node">
              <span className="workflow-node-icon">🔍</span>
              <span className="workflow-node-label">Violation Analysis</span>
            </div>
          </div>

          <span className="workflow-arrow">→</span>

          <div className="workflow-step">
            <div className="workflow-node">
              <span className="workflow-node-icon">💰</span>
              <span className="workflow-node-label">Fine Estimation</span>
            </div>
          </div>

          <span className="workflow-arrow">→</span>

          <div className="workflow-step">
            <div className="workflow-node">
              <span className="workflow-node-icon">📊</span>
              <span className="workflow-node-label">Dashboard Output</span>
            </div>
          </div>

        </div>
      </section>

      {/* ════════ FEATURES ════════ */}
      <section className="features">
        <div className="features-header">
          <h2>Platform Capabilities</h2>
          <p>Tools for recording and reviewing traffic violations</p>
        </div>

        <div className="features-grid">

          <div className="feature-card">
            <span className="feature-icon">🚦</span>
            <h3>Manual Violation Checks</h3>
            <p>
              Enter vehicle details and check speeding, signal jumping, and
              helmet use against traffic rules.
            </p>
          </div>

          <div className="feature-card">
            <span className="feature-icon">🧠</span>
            <h3>Violation Records</h3>
            <p>
              Keep vehicle details, violation types, and fine amounts together
              for review in the dashboard.
            </p>
          </div>

          <div className="feature-card">
            <span className="feature-icon">📊</span>
            <h3>Decision Support</h3>
            <p>
              Live analytics, violation summaries, and trend dashboards to
              assist traffic authorities in data-driven enforcement.
            </p>
          </div>

        </div>
      </section>

      {/* ════════ FOOTER ════════ */}
      <footer className="home-footer">
        <span className="footer-brand">ClearLane</span>
        <span className="footer-copy">
          © 2026 ClearLane · Traffic Violation Reporting
        </span>
      </footer>
    </>
  );
};

export default Home;