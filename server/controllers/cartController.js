import Cart from "../models/cartModel.js";
import Product from "../models/itemsModel.js";

// 🛒 Add item to cart
export const addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { _id, name, price, image, qty = 1 } = req.body; // frontend sends product details
    const addQty = Math.max(1, Number(qty) || 1);

    if (!_id) return res.status(400).json({ success: false, message: "Product ID is required" });

    // Find or create user's cart
    let cart = await Cart.findOne({ user: userId });
    if (!cart) cart = new Cart({ user: userId, items: [] });

    // Check if item already exists
    const existingItem = cart.items.find((i) => i.product.toString() === _id);

    if (existingItem) {
      existingItem.qty += addQty; // increment quantity
    } else {
      cart.items.push({ product: _id, name, price, image, qty: addQty });
    }

    await cart.save();
    res.json({ success: true, cart: cart.items });
  } catch (err) {
    console.error("Add to cart error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ❌ Remove item from cart
export const removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.params;

    let cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ success: false, message: "Cart not found" });

    cart.items = cart.items.filter((i) => i.product.toString() !== itemId);
    await cart.save();

    // ✅ Populate product data before sending back
    await cart.populate("items.product");

    res.json({ success: true, cart: cart.items });
  } catch (err) {
    console.error("Remove cart error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 🧾 Get cart by user
export const getCartByUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await Cart.findOne({ user: userId }).populate("items.product");

    if (!cart) return res.json({ success: true, cart: [] });

    res.json({ success: true, cart: cart.items });
  } catch (err) {
    console.error("Get cart error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const clearCart = async (req, res) => {
  try {
    const userId = req.user.id;
    let cart = await Cart.findOne({ user: userId });

    if (!cart)
      return res
        .status(404)
        .json({ success: false, message: "Cart not found" });

    cart.items = []; // empty the items array
    await cart.save();

    res.json({ success: true, message: "Cart cleared successfully", cart: [] });
  } catch (err) {
    console.error("Clear cart error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
