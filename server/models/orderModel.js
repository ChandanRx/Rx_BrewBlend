import mongoose from "mongoose";

const orderSchema = mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "items", required: true },
        name: String,
        price: Number,
        quantity: Number,
        image: String,
      },
    ],
    shippingAddress: {
      name: String,
      phone: String,
      street: String,
      city: String,
      pin: String,
    },
    paymentMethod: { type: String, required: true },
    totalPrice: { type: Number, required: true },
    deliveryPartner: {
      name: { type: String, default: "Rahul Sharma" },
      phone: { type: String, default: "+91 98765 43210" },
      vehicle: { type: String, default: "GJ-01-BB-4821" },
    },
    status: {
      type: String,
      enum: ["pending", "preparing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
