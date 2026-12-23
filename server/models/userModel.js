import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  role: {
    type: String,
    default: "user",
    enum: ["user", "admin"],
  },
  password: { type: String, required: true },
  profilePic: { type: String },
  email: { type: String, required: true, unique: true },

  orders: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },
  ],

  payments: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
    },
  ],

  addresses: [
    {
      label: { type: String, default: "Home" },
      name: String,
      phone: String,
      street: String,
      city: String,
      pin: String,
    },
  ],
}, { timestamps: true });

const User = mongoose.model("User", userSchema);
export default User;
