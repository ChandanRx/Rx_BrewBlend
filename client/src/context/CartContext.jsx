import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const token = localStorage.getItem("token");

  // 🔹 Normalize cart items to always have product object
  const normalizeCart = (cartItems) =>
    (cartItems || []).map((item) => {
      const product = item.product || {};
      return {
        ...item,
        product: {
          _id: product._id || item._id,
          itemName: product.itemName || item.name,
          price: product.price || item.price,
          photo: product.photo || item.image,
        },
      };
    });

  // 🔹 Fetch cart on load
  useEffect(() => {
    if (token) getCart();
  }, [token]);

  const getCart = async () => {
    try {
      const res = await fetch("https://rx-brewblend.onrender.com/api/cart", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setCart(normalizeCart(data.cart));
    } catch (err) {
      console.error("Get cart error:", err);
    }
  };

  // 🔹 Add item
  const addToCart = async (item) => {
    try {
      const res = await fetch("https://rx-brewblend.onrender.com/api/cart/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          _id: item._id,
          name: item.name,
          price: item.price,
          image: item.image,
        }),
      });
      const data = await res.json();
      setCart(normalizeCart(data.cart));
    } catch (err) {
      console.error(err);
    }
  };

  // 🔹 Remove single item
  const removeFromCart = async (productId) => {

    setCart(prevCart => prevCart.filter(item => item.product._id !== productId));

    try {
      // 🛰️ 2️⃣ Then sync with backend (in background)
      const res = await fetch(`https://rx-brewblend.onrender.com/api/cart/remove/${productId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (err) {
      console.error("Error removing item:", err);
      alert("Failed to remove item");
    }
  };


  // 🔹 Clear entire cart
  const clearCart = async () => {
    try {
      const res = await fetch("https://rx-brewblend.onrender.com/api/cart/clear", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setCart([]);
    } catch (err) {
      console.error(err);
    }
  };

  // 🔹 Total calculation
  const total = cart.reduce((sum, item) => sum + (item.product?.price || item.price) * item.qty, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, total }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
