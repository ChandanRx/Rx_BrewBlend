import Order from "../models/orderModel.js";

// Create a new Order
export const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart is empty" });
    }

    const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = await Order.create({
      user: req.user._id,
      items,
      shippingAddress,
      paymentMethod,
      totalPrice,
    });

    res.status(201).json({ success: true, order });
  } catch (error) {
    console.error("Create Order Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all orders for a user
export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).populate("items.product", "itemName price photo");
    res.json({ success: true, orders });
  } catch (error) {
    console.error("Get Orders Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getOrdersByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const orders = await Order.find({ user: userId }).populate("items.product", "itemName price photo");
    res.json({ success: true, orders });
  } catch (error) {
    console.error("Get Orders By User ID Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("user", "username email")
      .populate("items.product", "itemName price photo")
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    console.error("Admin Get All Orders Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};


// Admin: update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!["pending", "preparing", "shipped", "delivered", "cancelled"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    order.status = status;
    await order.save();

    res.json({ success: true, order });
  } catch (error) {
    console.error("Update Order Status Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: assign or update delivery partner
export const assignDeliveryPartner = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { name, phone, vehicle } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ success: false, message: "Rider name and phone are required" });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { deliveryPartner: { name, phone, vehicle: vehicle || "GJ-01-BB-4821" } },
      { new: true }
    )
      .populate("user", "username email")
      .populate("items.product", "itemName price photo");

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    res.json({ success: true, order });
  } catch (error) {
    console.error("Assign Delivery Partner Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
