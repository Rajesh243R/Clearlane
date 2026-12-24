import { useState } from "react";
import API from "../api/api";
import FakePaymentModal from "./FakePaymentModal.jsx";
import "../styles/violation-payment.css";

const ViolationPayment = ({ violation, onPaid }) => {
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [fakeSession, setFakeSession] = useState(null);

  const verifyPayment = async (response) => {
    setVerifying(true);
    try {
      await API.post(`/payments/violations/${violation._id}/verify`, response);
      setFakeSession(null);
      onPaid?.();
    } catch (verificationError) {
      if (verificationError.response?.status === 409) {
        setFakeSession(null);
        onPaid?.();
      }
      setError(
        verificationError.response?.data?.message ||
        verificationError.message ||
        "Payment verification failed."
      );
    } finally {
      setVerifying(false);
      setLoading(false);
    }
  };

  const startPayment = async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await API.post(`/payments/violations/${violation._id}/order`);
      setFakeSession({
        order: data.order,
        vehicleNumber: data.vehicleNumber || violation.vehicleNumber,
      });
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

  const handleFakeFailure = (message) => {
    setFakeSession(null);
    setError(message);
    setLoading(false);
    onPaid?.();
  };

  const handleFakeCancel = () => {
    setFakeSession(null);
    setLoading(false);
    onPaid?.();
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
      {fakeSession && (
        <FakePaymentModal
          order={fakeSession.order}
          vehicleNumber={fakeSession.vehicleNumber}
          submitting={verifying}
          onSuccess={verifyPayment}
          onFailure={handleFakeFailure}
          onCancel={handleFakeCancel}
        />
      )}
    </div>
  );
};

export default ViolationPayment;
