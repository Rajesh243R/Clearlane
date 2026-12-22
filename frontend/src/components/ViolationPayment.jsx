import { useState } from "react";
import API from "../api/api";
import "../styles/violation-payment.css";

let checkoutScriptPromise;

const loadCheckout = () => {
  if (window.Razorpay) return Promise.resolve();
  if (checkoutScriptPromise) return checkoutScriptPromise;

  checkoutScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => {
      if (window.Razorpay) {
        resolve();
      } else {
        checkoutScriptPromise = null;
        reject(new Error("Razorpay Checkout could not be loaded."));
      }
    };
    script.onerror = () => {
      checkoutScriptPromise = null;
      reject(new Error("Could not load Razorpay Checkout. Check your connection and try again."));
    };
    document.body.appendChild(script);
  });

  return checkoutScriptPromise;
};

const ViolationPayment = ({ violation, onPaid }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const startPayment = async () => {
    setLoading(true);
    setError("");

    try {
      await loadCheckout();
      const { data } = await API.post(`/payments/violations/${violation._id}/order`);
      const checkout = new window.Razorpay({
        key: data.keyId,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "ClearLane",
        description: `Traffic fine for ${data.vehicleNumber}`,
        order_id: data.order.id,
        handler: async (response) => {
          try {
            await API.post(`/payments/violations/${violation._id}/verify`, response);
            onPaid?.();
          } catch (verificationError) {
            if (verificationError.response?.status === 409) onPaid?.();
            setError(
              verificationError.response?.data?.message ||
              verificationError.message ||
              "Payment verification failed."
            );
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
        theme: { color: "#00e5a0" },
      });

      checkout.on("payment.failed", (event) => {
        setError(event.error?.description || "Payment failed. Please try again.");
        setLoading(false);
      });
      checkout.open();
    } catch (paymentError) {
      if (paymentError.response?.status === 409) onPaid?.();
      setError(
        paymentError.response?.data?.message ||
        paymentError.message ||
        "Could not start payment."
      );
      setLoading(false);
    }
  };

  if (violation.paymentStatus === "paid") {
    return <span className="payment-status payment-status-paid">Paid</span>;
  }
  if (!violation.fineAmount || violation.fineAmount <= 0) {
    return <span className="payment-status">No payment due</span>;
  }

  return (
    <div className="violation-payment">
      <button
        className="payment-button"
        type="button"
        onClick={startPayment}
        disabled={loading}
      >
        {loading ? "Processing…" : violation.paymentStatus === "pending" ? "Continue payment" : "Pay fine"}
      </button>
      {error && <span className="payment-error" role="alert">{error}</span>}
    </div>
  );
};

export default ViolationPayment;
