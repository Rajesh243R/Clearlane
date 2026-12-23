import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const DEMO_METHODS = [
  { id: "upi", label: "UPI (Simulated)", detail: "demo@clearlane" },
  { id: "card", label: "Card (Simulated)", detail: "Test Visa •••• 4242" },
  { id: "netbanking", label: "Netbanking (Simulated)", detail: "Demo Bank of India" },
];

const FakePaymentModal = ({
  order,
  vehicleNumber,
  submitting,
  onSuccess,
  onFailure,
  onCancel,
}) => {
  const [method, setMethod] = useState("upi");
  const amountInRupees = (Number(order?.amount) || 0) / 100;

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel, submitting]);

  return createPortal(
    <div
      className="fake-pay-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) onCancel();
      }}
    >
      <div
        className="fake-pay-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fake-pay-title"
      >
        <div className="fake-pay-header">
          <div>
            <span className="fake-pay-badge">Demo Payment Gateway</span>
            <h2 id="fake-pay-title">ClearLane Test Checkout</h2>
          </div>
          <button
            type="button"
            className="fake-pay-close"
            aria-label="Close payment window"
            onClick={onCancel}
            disabled={submitting}
          >
            ×
          </button>
        </div>

        <p className="fake-pay-notice">
          Simulated gateway for testing only. No real money is charged and no
          real card or banking details are required.
        </p>

        <div className="fake-pay-summary">
          <div>
            <span>Vehicle</span>
            <strong>{vehicleNumber || "—"}</strong>
          </div>
          <div>
            <span>Order ID</span>
            <strong className="fake-pay-mono">{order?.id}</strong>
          </div>
          <div className="fake-pay-total">
            <span>Amount due</span>
            <strong>₹{amountInRupees.toLocaleString("en-IN")}</strong>
          </div>
        </div>

        <fieldset className="fake-pay-methods" disabled={submitting}>
          <legend>Choose a simulated payment method</legend>
          {DEMO_METHODS.map((option) => (
            <label
              key={option.id}
              className={`fake-pay-method ${method === option.id ? "selected" : ""}`}
            >
              <input
                type="radio"
                name="fake-payment-method"
                value={option.id}
                checked={method === option.id}
                onChange={() => setMethod(option.id)}
              />
              <div>
                <strong>{option.label}</strong>
                <span>{option.detail}</span>
              </div>
            </label>
          ))}
        </fieldset>

        <div className="fake-pay-actions">
          <button
            type="button"
            className="fake-pay-btn fake-pay-btn-primary"
            onClick={() => onSuccess({ razorpay_order_id: order.id })}
            disabled={submitting}
          >
            {submitting
              ? "Verifying…"
              : `Pay ₹${amountInRupees.toLocaleString("en-IN")} (Simulate Success)`}
          </button>
          <button
            type="button"
            className="fake-pay-btn fake-pay-btn-danger"
            onClick={() =>
              onFailure("Simulated payment failure. No amount was charged.")
            }
            disabled={submitting}
          >
            Simulate Failed Payment
          </button>
          <button
            type="button"
            className="fake-pay-btn fake-pay-btn-ghost"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default FakePaymentModal;
