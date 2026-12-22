import mongoose from "mongoose";

const violationSchema = new mongoose.Schema({
  vehicleNumber: {
    type: String,
    required: true,
    trim: true,
  },
  vehicleType: String,
  violationType: {
    type: String,
    required: true,
  },
  violationTypes: {
    type: [String],
    default: [],
  },
  imageUrl: {
    type: String,
    default: "",
  },
  location: String,
  fineAmount: {
    type: Number,
    default: 0,
  },
  paymentStatus: {
    type: String,
    enum: ["unpaid", "pending", "paid"],
    default: "unpaid",
  },
  razorpayOrderId: {
    type: String,
    default: "",
  },
  razorpayPaymentId: {
    type: String,
    default: "",
  },
  paidAt: {
    type: Date,
    default: null,
  },
  detectedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Violation", violationSchema);
