import mongoose from "mongoose";

const paymentSchema = mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
  gst: { type: Number, default: 0 },
  deliveryFee: { type: Number, default: 0 },
  totalPayable: { type: Number, required: true },
  method: { type: String, required: true },
  cardDetails: {
    last4Digits: String,
    expiry: String,
  },
  upiDetails: {
    upiId: String,
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  status: { type: String, default: "paid" }, // paid, failed
}, { timestamps: true });

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment;
