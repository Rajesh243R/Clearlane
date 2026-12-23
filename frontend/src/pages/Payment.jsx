import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import API from "../api/api";
import "../styles/payment.css";

const paymentMethods = [
  { id: "upi", icon: "UPI", title: "UPI", detail: "UPI apps" },
  { id: "card", icon: "CARD", title: "Debit / Credit Card", detail: "Card" },
  { id: "netbanking", icon: "BANK", title: "Net Banking", detail: "Banks" },
];

const Payment = () => {
  const [violations, setViolations] = useState([]);
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [method, setMethod] = useState("upi");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    const fetchViolations = async () => {
      try {
        const res = await API.get("/violations/all");
        setViolations(res.data?.data || []);
      } catch (fetchError) {
        console.error("Failed to load fines:", fetchError);
        setError("Fine records could not be loaded.");
      } finally {
        setLoading(false);
      }
    };
    fetchViolations();
  }, []);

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

  const submitPayment = (event) => {
    event.preventDefault();
    setError("");
    if (!selectedViolation) {
      setError("Select a violation before continuing.");
      return;
    }

    setProcessing(true);
    window.setTimeout(() => {
      setReceipt({
        id: `CL-${Date.now().toString().slice(-8)}`,
        vehicleNumber: selectedViolation.vehicleNumber,
        violationType: selectedViolation.violationType,
        amount,
        method: paymentMethods.find((item) => item.id === method)?.title,
        createdAt: new Date(),
      });
      setProcessing(false);
    }, 700);
  };

  return (
    <>
      <Navbar />
      <main className="payment-page">
        <header className="payment-header">
          <span className="payment-eyebrow">Fine payment</span>
          <h1>Pay a violation fine</h1>
          <p>Select a recorded violation and review the payment summary.</p>
        </header>

        <div className="payment-demo-note">
          <strong>Demo checkout</strong>
          <span>
            This page demonstrates the payment flow. No real payment or charge is processed.
          </span>
        </div>

        {receipt ? (
          <section className="payment-success" aria-live="polite">
            <div className="payment-success-icon">✓</div>
            <h2>Demo payment complete</h2>
            <p>No money was collected by this demonstration.</p>
            <dl className="payment-receipt">
              <div>
                <dt>Receipt</dt>
                <dd>{receipt.id}</dd>
              </div>
              <div>
                <dt>Vehicle</dt>
                <dd>{receipt.vehicleNumber || "—"}</dd>
              </div>
              <div>
                <dt>Violation</dt>
                <dd>{receipt.violationType || "—"}</dd>
              </div>
              <div>
                <dt>Method</dt>
                <dd>{receipt.method}</dd>
              </div>
              <div>
                <dt>Amount</dt>
                <dd>₹{receipt.amount.toLocaleString("en-IN")}</dd>
              </div>
            </dl>
            <button
              type="button"
              className="payment-primary"
              onClick={() => {
                setReceipt(null);
                setSelectedId("");
              }}
            >
              Make another demo payment
            </button>
          </section>
        ) : (
          <form className="payment-layout" onSubmit={submitPayment}>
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
                        return (
                          <button
                            type="button"
                            className={`payment-violation-card ${
                              isSelected ? "selected" : ""
                            }`}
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
                              <strong>₹{Number(item.fineAmount) || 0}</strong>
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
              )}

              <div className="payment-panel-heading payment-method-heading">
                <span>2</span>
                <div>
                  <h2>Payment method</h2>
                  <p>Choose a demonstration method.</p>
                </div>
              </div>

              <div className="payment-methods">
                {paymentMethods.map((item) => (
                  <label
                    className={`payment-method ${
                      method === item.id ? "selected" : ""
                    }`}
                    key={item.id}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      value={item.id}
                      checked={method === item.id}
                      onChange={() => setMethod(item.id)}
                    />
                    <span className="payment-method-icon">{item.icon}</span>
                    <span>
                      <strong>{item.title}</strong>
                      <small>{item.detail}</small>
                    </span>
                  </label>
                ))}
              </div>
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

              <button
                type="submit"
                className="payment-primary"
                disabled={processing || loading}
              >
                {processing ? "Processing demo…" : "Complete demo payment"}
              </button>
              <p className="payment-security">
                Secure demo interface · Sensitive card details are not collected.
              </p>
            </aside>
          </form>
        )}
      </main>
    </>
  );
};

export default Payment;
