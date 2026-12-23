import { createContext, useContext, useState, useEffect } from "react";
import { API_URL } from "../config/api";

const CartContext = createContext();

const GUEST_CART_KEY = "guest_cart";

const readGuestCart = () => {
  try {
    return JSON.parse(localStorage.getItem(GUEST_CART_KEY) || "[]");
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [cart, setCart] = useState(() => (localStorage.getItem("token") ? [] : readGuestCart()));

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

  const getCart = async (authToken = token) => {
    if (!authToken) return;
    try {
      const res = await fetch(`${API_URL}/api/cart`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      setCart(normalizeCart(data.cart));
    } catch (err) {
      console.error("Get cart error:", err);
    }
  };

  // 🔹 Merge guest cart into user's backend cart after login
  const syncGuestCartToServer = async (authToken) => {
    const guestItems = readGuestCart();
    if (!guestItems.length) {
      await getCart(authToken);
      return;
    }

    try {
      for (const item of guestItems) {
        const p = item.product || {};
        await fetch(`${API_URL}/api/cart/add`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            _id: p._id,
            name: p.itemName,
            price: p.price,
            image: p.photo,
            qty: item.qty || 1,
          }),
        });
      }
      localStorage.removeItem(GUEST_CART_KEY);
    } catch (err) {
      console.error("Sync guest cart error:", err);
    }

    await getCart(authToken);
  };

  // 🔹 Sync token on login/logout
  useEffect(() => {
    const syncAuth = () => {
      const currentToken = localStorage.getItem("token");
      setToken(currentToken);
      if (currentToken) {
        syncGuestCartToServer(currentToken);
      } else {
        setCart(readGuestCart());
      }
    };

    window.addEventListener("authChanged", syncAuth);
    return () => window.removeEventListener("authChanged", syncAuth);
  }, []);

  // 🔹 Fetch cart on initial load if logged in
  useEffect(() => {
    if (token) getCart(token);
  }, []);

  // 🔹 Add item (guest -> localStorage, logged-in -> backend)
  const addToCart = async (item) => {
    if (!token) {
      setCart((prevCart) => {
        const existing = prevCart.find((i) => i.product._id === item._id);
        const updated = existing
          ? prevCart.map((i) =>
              i.product._id === item._id ? { ...i, qty: i.qty + 1 } : i
            )
          : [
              ...prevCart,
              {
                product: {
                  _id: item._id,
                  itemName: item.name,
                  price: item.price,
                  photo: item.image,
                },
                qty: 1,
              },
            ];
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(updated));
        return updated;
      });
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/cart/add`, {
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
    setCart((prevCart) => {
      const updated = prevCart.filter((item) => item.product._id !== productId);
      if (!token) {
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(updated));
      }
      return updated;
    });

    if (!token) return;

    try {
      await fetch(`${API_URL}/api/cart/remove/${productId}`, {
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
    if (!token) {
      localStorage.removeItem(GUEST_CART_KEY);
      setCart([]);
      return;
    }

    try {
      await fetch(`${API_URL}/api/cart/clear`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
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
