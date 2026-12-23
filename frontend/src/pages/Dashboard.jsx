import { useEffect, useMemo, useState } from "react";
import API from "../api/api";
import Navbar from "../components/Navbar.jsx";
import ViolationPayment from "../components/ViolationPayment.jsx";
import "../styles/dashboard.css";

const Dashboard = () => {
  const [violations, setViolations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchViolations();
  }, []);

  const fetchViolations = async () => {
    setError("");
    try {
      const res = await API.get("/violations/all");
      setViolations(res.data?.data || []);

    } catch (error) {
      console.error("Failed to fetch violations:", error);
      setError(error.response?.data?.message || "Failed to load violations.");
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------
  // TOTAL FINE
  // -----------------------------
  const totalFine = violations.reduce(
    (sum, v) => sum + (v.fineAmount || 0),
    0
  );

  const violationAnalysis = useMemo(() => {
    const totals = new Map();
    violations.forEach((record) => {
      const types = record.violationTypes?.length
        ? record.violationTypes
        : String(record.violationType || "").split(",").map((type) => type.trim());
      [...new Set(types)]
        .filter((type) => type && type.toLowerCase() !== "no violation")
        .forEach((type) => totals.set(type, (totals.get(type) || 0) + 1));
    });
    return [...totals.entries()].sort((left, right) => right[1] - left[1]);
  }, [violations]);

  const pieColors = ["#00e5a0", "#4f8cff", "#ff9f43", "#a78bfa", "#f87171", "#22d3ee", "#f472b6", "#a3e635", "#facc15", "#94a3b8"];
  const pieTotal = violationAnalysis.reduce((total, [, count]) => total + count, 0);
  let pieAngle = 0;
  const pieBackground = pieTotal
    ? `conic-gradient(${violationAnalysis.map(([, count], index) => {
      const start = pieAngle;
      pieAngle += (count / pieTotal) * 360;
      return `${pieColors[index % pieColors.length]} ${start}deg ${pieAngle}deg`;
    }).join(", ")})`
    : "var(--surface-2)";

  return (
    <>
      <Navbar />

      <div className="dashboard-container">
        <h1>Violation Dashboard</h1>

        {/* ---------------- STATS ---------------- */}
        <div className="stats-grid">

          <div className="stat-card">
            <h3>Total Violations</h3>
            <p>{violations.length}</p>
          </div>

          <div className="stat-card blue">
            <h3>Total Fine</h3>
            <p>₹{totalFine}</p>
          </div>

        </div>

        <section className="dashboard-chart-card" aria-labelledby="violation-analysis-heading">
          <div className="dashboard-chart-header">
            <div>
              <h2 id="violation-analysis-heading">Violation Analysis</h2>
              <p>Recorded violations by type</p>
            </div>
            <span>{pieTotal} total</span>
          </div>
          {pieTotal ? (
            <div className="dashboard-chart-content">
              <div
                className="violation-pie-chart"
                style={{ background: pieBackground }}
                role="img"
                aria-label={`Pie chart of ${pieTotal} recorded violations by type`}
              />
              <ul className="violation-chart-legend">
                {violationAnalysis.map(([type, count], index) => (
                  <li key={type}>
                    <span
                      className="violation-legend-dot"
                      style={{ backgroundColor: pieColors[index % pieColors.length] }}
                    />
                    <span>{type}</span>
                    <strong>{count} · {Math.round((count / pieTotal) * 100)}%</strong>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="dashboard-chart-empty">No violations to analyze yet.</p>
          )}
        </section>

        {/* ---------------- TABLE ---------------- */}
        {loading ? (
          <p className="loading">Loading...</p>
        ) : error ? (
          <p className="loading">{error}</p>
        ) : (
          <div className="table-card">
            <table className="violation-table">
              <thead>
                <tr>
                  <th>Vehicle Number</th>
                  <th>Violation Type</th>
                  <th>Location</th>
                  <th>Fine Amount</th>
                  <th>Payment</th>
                </tr>
              </thead>

              <tbody>
                {violations.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty">
                      No violations found
                    </td>
                  </tr>
                ) : (
                  violations.map((v, index) => (
                    <tr key={v._id || index}>
                      <td>{v.vehicleNumber}</td>

                      <td>
                        <span className="badge">
                          {v.violationType}
                        </span>
                      </td>

                      <td>{v.location}</td>

                      <td>₹{v.fineAmount}</td>
                      <td>
                        <ViolationPayment violation={v} onPaid={fetchViolations} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

            </table>
          </div>
        )}
      </div>
    </>
  );
};

export default Dashboard;