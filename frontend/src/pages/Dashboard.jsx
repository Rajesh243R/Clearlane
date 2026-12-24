import { useCallback, useEffect, useState } from "react";
import API from "../api/api";
import Navbar from "../components/Navbar.jsx";
import ViolationPayment from "../components/ViolationPayment.jsx";
import "../styles/dashboard.css";

const Dashboard = () => {
  const [profile, setProfile] = useState(null);
  const [violations, setViolations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lookupVehicleNumber, setLookupVehicleNumber] = useState("");
  const [lookupViolations, setLookupViolations] = useState([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [lookupComplete, setLookupComplete] = useState(false);

  const fetchHistory = useCallback(async () => {
    setError("");
    try {
      const [profileResponse, violationsResponse] = await Promise.all([
        API.get("/users/profile"),
        API.get("/violations/mine"),
      ]);
      setProfile(profileResponse.data);
      setViolations(violationsResponse.data?.data || []);
    } catch (fetchError) {
      console.error("Failed to fetch account history:", fetchError);
      setError(
        fetchError.response?.data?.message ||
          "Your account history could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const searchVehicleFines = async (event) => {
    event.preventDefault();
    setLookupLoading(true);
    setLookupError("");
    setLookupViolations([]);
    setLookupComplete(false);
    try {
      const response = await API.post("/violations/lookup", {
        vehicleNumber: lookupVehicleNumber,
      });
      if (!Array.isArray(response.data?.data)) {
        throw new Error("The vehicle fine lookup returned an invalid response.");
      }
      setLookupViolations(response.data.data);
      setLookupComplete(true);
    } catch (lookupFailure) {
      setLookupError(
        lookupFailure.response?.data?.message ||
          "Fine details could not be loaded."
      );
    } finally {
      setLookupLoading(false);
    }
  };

  const unpaidFine = violations.reduce(
    (total, item) =>
      item.paymentStatus === "paid"
        ? total
        : total + (Number(item.fineAmount) || 0),
    0
  );

  return (
    <>
      <Navbar />
      <main className="dashboard-container">
        <header className="user-dashboard-header">
          <div>
            <span className="user-dashboard-eyebrow">My account</span>
            <h1>My Violation History</h1>
            <p>Your history is below; you can also check fines by another vehicle number.</p>
          </div>
          {profile?.vehicle && (
            <div className="registered-vehicle-card">
              <span>Registered vehicle</span>
              <strong>{profile.vehicle.vehicleNumber}</strong>
              <small>
                {profile.vehicle.vehicleType}
                {profile.vehicle.makeModel ? ` · ${profile.vehicle.makeModel}` : ""}
              </small>
            </div>
          )}
        </header>

        <section className="user-history-stats" aria-label="Your violation summary">
          <article>
            <span>My violations</span>
            <strong>{violations.length}</strong>
          </article>
          <article>
            <span>Unpaid fines</span>
            <strong>₹{unpaidFine.toLocaleString("en-IN")}</strong>
          </article>
        </section>

        <section className="user-history-panel user-lookup-panel">
          <div className="user-history-heading">
            <div>
              <h2>Check fines by vehicle number</h2>
              <p>Search recorded fine details for any vehicle registration number.</p>
            </div>
          </div>
          <form className="vehicle-lookup-form" onSubmit={searchVehicleFines}>
            <label htmlFor="fine-lookup-number">Vehicle registration number</label>
            <div>
              <input
                id="fine-lookup-number"
                className="se-input"
                type="search"
                value={lookupVehicleNumber}
                onChange={(event) => {
                  setLookupVehicleNumber(event.target.value.toUpperCase());
                  setLookupComplete(false);
                  setLookupViolations([]);
                  setLookupError("");
                }}
                placeholder="e.g. KA 46 FJ 4455"
                autoCapitalize="characters"
                maxLength={20}
                required
              />
              <button type="submit" disabled={lookupLoading}>
                {lookupLoading ? "Checking…" : "Check fines"}
              </button>
            </div>
            <small>Owner and contact details are not shown.</small>
          </form>

          {lookupError ? (
            <p className="user-history-state user-history-error" role="alert">
              {lookupError}
            </p>
          ) : lookupComplete && lookupViolations.length === 0 ? (
            <p className="user-history-state" role="status">
              No fine records found for this vehicle number.
            </p>
          ) : lookupViolations.length > 0 ? (
            <div className="user-history-table-wrap">
              <table className="violation-table">
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Violation</th>
                    <th>Location</th>
                    <th>Fine</th>
                    <th>Payment status</th>
                    <th>Detected</th>
                  </tr>
                </thead>
                <tbody>
                  {lookupViolations.map((item) => (
                    <tr key={item._id}>
                      <td>{item.vehicleNumber}</td>
                      <td>{item.violationType}</td>
                      <td>{item.location || "—"}</td>
                      <td>₹{Number(item.fineAmount || 0).toLocaleString("en-IN")}</td>
                      <td>{item.paymentStatus || "unpaid"}</td>
                      <td>
                        {item.detectedAt
                          ? new Date(item.detectedAt).toLocaleDateString()
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>

        <section className="user-history-panel">
          <div className="user-history-heading">
            <div>
              <h2>My records</h2>
              <p>Violation records and payments for your vehicle</p>
            </div>
            <button type="button" onClick={fetchHistory} disabled={loading}>
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="user-history-state">Loading your history…</p>
          ) : error ? (
            <p className="user-history-state user-history-error">{error}</p>
          ) : violations.length === 0 ? (
            <p className="user-history-state">No violations found for your vehicle.</p>
          ) : (
            <div className="user-history-table-wrap">
              <table className="violation-table">
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Violation</th>
                    <th>Location</th>
                    <th>Fine</th>
                    <th>Status</th>
                    <th>Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {violations.map((item) => (
                    <tr key={item._id}>
                      <td>{item.vehicleNumber}</td>
                      <td>{item.violationType}</td>
                      <td>{item.location || "—"}</td>
                      <td>₹{Number(item.fineAmount || 0).toLocaleString("en-IN")}</td>
                      <td>{item.paymentStatus || "unpaid"}</td>
                      <td>
                        <ViolationPayment violation={item} onPaid={fetchHistory} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
};

export default Dashboard;
