export const getPaymentMode = ({
  paymentMode,
  razorpayConfigured,
  nodeEnv,
}) => {
  const mode = typeof paymentMode === "string" ? paymentMode.trim().toLowerCase() : "";
  const isProduction = nodeEnv === "production";

  if (mode === "fake") return isProduction ? null : "fake";
  if (razorpayConfigured) return "razorpay";
  if (mode !== "razorpay" && !isProduction) return "fake";
  return null;
};
