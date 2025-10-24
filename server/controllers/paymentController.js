import Payment from "../models/paymentModel.js";
import Order from "../models/orderModel.js";

// Create payment
export const createPayment = async (req, res) => {
  try {
    const { order, amount, gst, deliveryFee, totalPayable, method, cardDetails, upiDetails } = req.body;

    const existingOrder = await Order.findById(order);
    if (!existingOrder) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const payment = await Payment.create({
      order,
      user: req.user._id,
      amount,
      gst,
      deliveryFee,
      totalPayable,
      method,
      cardDetails,
      upiDetails,
      status: "paid",
    });

    res.status(201).json({ success: true, payment });
  } catch (error) {
    console.error("Payment Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all payments for a user
export const getUserPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id }).populate("order");
    res.json({ success: true, payments });
  } catch (error) {
    console.error("Get Payments Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getPaymentsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const payments = await Payment.find({ user: userId }).populate("order");
    res.json({ success: true, payments });
  } catch (error) {
    console.error("Get Payments By User ID Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find({})
      .populate("user", "name email")
      .populate("order");
    res.json({ success: true, payments });
    // console.log(payments);
    
  } catch (error) {
    console.error("Admin Get All Payments Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};