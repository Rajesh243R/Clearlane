import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import ViolationPayment from "../components/ViolationPayment.jsx";
import API from "../api/api";
import "../styles/payment.css";

const Payment = () => {
  const [violations, setViolations] = useState([]);
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchViolations = useCallback(async () => {
    try {
      const res = await API.get("/violations/payable");
      setViolations(res.data?.data || []);
      setError("");
    } catch (fetchError) {
      console.error("Failed to load fines:", fetchError);
      setError("Fine records could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchViolations();
  }, [fetchViolations]);

  const selectedViolation = useMemo(
    () =>
      violations.find((item, index) =>
        String(item._id || `index-${index}`) === selectedId
      ) || null,
    [selectedId, violations]
  );

  const filteredViolations = useMemo(() => {
    const search = vehicleNumber.trim().toLowerCase();
    if (!search) return violations;
    return violations.filter((item) =>
      String(item.vehicleNumber || "").toLowerCase().includes(search)
    );
  }, [vehicleNumber, violations]);

  const amount = Number(selectedViolation?.fineAmount) || 0;

  return (
    <>
      <Navbar />
      <main className="payment-page">
        <header className="payment-header">
          <span className="payment-eyebrow">Fine payment</span>
          <h1>Pay a violation fine</h1>
          <p>Select a recorded violation and complete its payment securely.</p>
        </header>

        <div className="payment-layout">
          <section className="payment-panel payment-details">
            <div className="payment-panel-heading">
              <span>1</span>
              <div>
                <h2>Select violation</h2>
                <p>Choose the fine you want to pay.</p>
              </div>
            </div>

            {loading ? (
              <div className="payment-state">Loading fine records…</div>
            ) : (
              <>
                <label className="payment-field payment-vehicle-search">
                  <span>Vehicle number</span>
                  <input
                    type="text"
                    value={vehicleNumber}
                    onChange={(event) => setVehicleNumber(event.target.value)}
                    placeholder="Enter vehicle number"
                  />
                </label>

                <div className="payment-violation-list-heading">
                  <h3>Violation list</h3>
                  <span>
                    {filteredViolations.length}{" "}
                    {filteredViolations.length === 1 ? "record" : "records"}
                  </span>
                </div>

                {filteredViolations.length ? (
                  <div className="payment-violation-list">
                    {filteredViolations.map((item) => {
                      const originalIndex = violations.indexOf(item);
                      const id = String(item._id || `index-${originalIndex}`);
                      const isSelected = id === selectedId;
                      const isPaid = item.paymentStatus === "paid";
                      return (
                        <button
                          type="button"
                          className={`payment-violation-card ${isSelected ? "selected" : ""}`}
                          key={id}
                          onClick={() => setSelectedId(id)}
                          aria-pressed={isSelected}
                        >
                          <div className="payment-violation-card-main">
                            <strong>{item.vehicleNumber || "Unknown vehicle"}</strong>
                            <span>{item.violationType || "Violation"}</span>
                          </div>
                          <div className="payment-violation-card-meta">
                            <span>{item.location || "Location not available"}</span>
                            {isPaid ? (
                              <strong className="payment-paid-label">Paid</strong>
                            ) : (
                              <strong>₹{Number(item.fineAmount) || 0}</strong>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="payment-state">
                    {vehicleNumber.trim()
                      ? "No violations match this vehicle number."
                      : "No violations found."}
                  </div>
                )}
              </>
            )}

            {selectedViolation && (
              <>
                <div className="payment-selected">
                  <div>
                    <span>Vehicle number</span>
                    <strong>{selectedViolation.vehicleNumber || "—"}</strong>
                  </div>
                  <div>
                    <span>Violation</span>
                    <strong>{selectedViolation.violationType || "—"}</strong>
                  </div>
                  <div>
                    <span>Location</span>
                    <strong>{selectedViolation.location || "—"}</strong>
                  </div>
                </div>
              </>
            )}
          </section>

          <aside className="payment-summary">
            <h2>Payment summary</h2>
            <div className="payment-summary-row">
              <span>Fine amount</span>
              <strong>₹{amount.toLocaleString("en-IN")}</strong>
            </div>
            <div className="payment-summary-row">
              <span>Convenience fee</span>
              <strong>₹0</strong>
            </div>
            <div className="payment-summary-total">
              <span>Total</span>
              <strong>₹{amount.toLocaleString("en-IN")}</strong>
            </div>

            {error && <div className="payment-error">{error}</div>}

            {selectedViolation && (
              <div className="payment-summary-action">
                {selectedViolation.paymentStatus === "paid" ? (
                  <span className="payment-status payment-status-paid">Paid</span>
                ) : (
                  <ViolationPayment violation={selectedViolation} onPaid={fetchViolations} />
                )}
              </div>
            )}
          </aside>
        </div>
      </main>
    </>
  );
};

export default Payment;
