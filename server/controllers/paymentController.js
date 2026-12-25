import crypto from "crypto";
import Razorpay from "razorpay";
import Payment from "../models/paymentModel.js";
import Order from "../models/orderModel.js";

const getRazorpayClient = () =>
  new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

// Create Razorpay order
export const createRazorpayOrder = async (req, res) => {
  try {
    const amountInPaise = Math.round(Number(req.body.amount) * 100);
    if (!amountInPaise || amountInPaise <= 0) {
      return res.status(400).json({ success: false, message: "Invalid payment amount" });
    }

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
    });

    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error("Razorpay create order error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to create Razorpay order" });
  }
};

// Verify Razorpay payment & save Order + Payment
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderPayload,
      paymentPayload,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Missing Razorpay payment details" });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Invalid payment signature" });
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderPayload.items,
      shippingAddress: orderPayload.shippingAddress,
      paymentMethod: "razorpay",
      totalPrice: orderPayload.totalPrice,
      status: "pending",
    });

    const payment = await Payment.create({
      order: order._id,
      user: req.user._id,
      amount: paymentPayload.amount,
      gst: paymentPayload.gst,
      deliveryFee: paymentPayload.deliveryFee,
      totalPayable: paymentPayload.totalPayable,
      method: "razorpay",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      status: "paid",
    });

    res.status(201).json({ success: true, order, payment });
  } catch (error) {
    console.error("Razorpay verify error:", error);
    res.status(500).json({ success: false, message: error.message || "Payment verification failed" });
  }
};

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
      .populate("user", "username email")
      .populate("order")
      .sort({ createdAt: -1 });
    res.json({ success: true, payments });
  } catch (error) {
    console.error("Admin Get All Payments Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};