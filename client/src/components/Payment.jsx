import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "../context/CartContext";
import { API_URL } from "../config/api";
import { CITY_PINCODES, detectBrowserAddress } from "../config/addressData";
import AddressModal from "./AddressModal";
import OrderTrackerModal from "./OrderTrackerModal";
import { FaCreditCard, FaMoneyBillWave, FaMapMarkerAlt, FaPlus } from "react-icons/fa";
import { toast } from "sonner";

const Payment = () => {
  const { total, cart, clearCart } = useCart();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [showSuccess, setShowSuccess] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showTrackModal, setShowTrackModal] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [showAddressModal, setShowAddressModal] = useState(false);

  const [address, setAddress] = useState({
    name: "",
    phone: "",
    street: "",
    city: "",
    pin: "",
  });

  const gst = total * 0.18;
  const deliveryFee = total > 0 ? 30 : 0;
  const grandTotal = total + gst + deliveryFee;
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");

  const applySavedAddress = (addr) => {
    setSelectedAddressId(addr._id || "");
    setAddress({
      name: addr.name || "",
      phone: addr.phone || "",
      street: addr.street || "",
      city: addr.city || "",
      pin: addr.pin || "",
    });
  };

  useEffect(() => {
    const fetchSavedAddresses = async () => {
      if (!token || !userId) return;
      try {
        const res = await fetch(`${API_URL}/api/user/profile/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        const list = data.user?.addresses || [];
        setSavedAddresses(list);
        if (list.length > 0) {
          applySavedAddress(list[0]);
        }
      } catch (err) {
        console.error("Failed to fetch saved addresses:", err);
      }
    };
    fetchSavedAddresses();
  }, [token, userId]);

  // ✅ Validate address before payment
  const validateCheckout = () => {
    if (!address.name.trim() || !address.street.trim() || !address.city.trim()) {
      toast.error("Please fill in all address fields");
      return false;
    }
    if (!/^\d{10}$/.test(address.phone)) {
      toast.error("Please enter a valid 10-digit phone number");
      return false;
    }
    if (!/^\d{6}$/.test(address.pin)) {
      toast.error("Please enter a valid 6-digit PIN code");
      return false;
    }
    return true;
  };

  // ✅ Handle Pay (Razorpay Online or Cash on Delivery)
  const handlePay = async () => {
    if (!validateCheckout()) return;
    if (!cart || cart.length === 0) {
      toast.error("No items in cart!");
      return;
    }

    const orderItems = cart.map((i) => ({
      product: i.product?._id || i._id,
      name: i.product?.itemName || i.name,
      price: i.product?.price || i.price,
      quantity: i.qty,
      image: i.product?.photo || i.image || "",
    }));

    setProcessing(true);
    try {
      if (paymentMethod === "razorpay") {
        if (!window.Razorpay) {
          throw new Error("Razorpay SDK failed to load. Please refresh the page.");
        }

        const rzpRes = await fetch(`${API_URL}/api/payment/create-order`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ amount: grandTotal }),
        });
        const rzpData = await rzpRes.json();
        if (!rzpRes.ok || !rzpData.success) {
          throw new Error(rzpData.message || "Failed to initialize Razorpay");
        }

        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: rzpData.order.amount,
          currency: rzpData.order.currency,
          name: "BrewBlend",
          description: "Coffee & Bakery Order",
          order_id: rzpData.order.id,
          prefill: {
            name: address.name,
            contact: address.phone,
          },
          theme: {
            color: "#2e2e2e",
          },
          handler: async (response) => {
            try {
              const verifyRes = await fetch(`${API_URL}/api/payment/verify`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  ...response,
                  orderPayload: {
                    items: orderItems,
                    shippingAddress: address,
                    totalPrice: grandTotal,
                  },
                  paymentPayload: {
                    amount: total,
                    gst,
                    deliveryFee,
                    totalPayable: grandTotal,
                  },
                }),
              });
              const verifyData = await verifyRes.json();
              if (!verifyRes.ok || !verifyData.success) {
                throw new Error(verifyData.message || "Payment verification failed");
              }

              setShowSuccess(true);
              toast.success("Payment successful!");
              await clearCart();
            } catch (err) {
              toast.error(err.message || "Payment verification failed");
            } finally {
              setProcessing(false);
            }
          },
          modal: {
            ondismiss: () => {
              setProcessing(false);
              toast.info("Payment cancelled");
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on("payment.failed", (resp) => {
          setProcessing(false);
          toast.error(resp.error?.description || "Payment failed");
        });
        rzp.open();
        return;
      }

      // 🔹 Cash on Delivery flow
      const orderRes = await fetch(`${API_URL}/api/orders/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: orderItems,
          paymentMethod: "cod",
          shippingAddress: address,
          totalPrice: grandTotal,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.success) {
        throw new Error(orderData.message || "Failed to create order");
      }

      const paymentRes = await fetch(`${API_URL}/api/payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          order: orderData.order._id,
          amount: total,
          gst,
          deliveryFee,
          totalPayable: grandTotal,
          method: "cod",
        }),
      });

      const paymentData = await paymentRes.json();
      if (!paymentRes.ok || !paymentData.success) {
        throw new Error(paymentData.message || "Payment creation failed");
      }

      setShowSuccess(true);
      toast.success("Order placed successfully!");
      await clearCart();
      setProcessing(false);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Something went wrong!");
      setProcessing(false);
    }
  };

  const handleClose = () => {
    setShowSuccess(false);
    setShowTrackModal(false);
    navigate("/profile");
  };

  const handleCityChange = (selectedCity) => {
    const pins = CITY_PINCODES[selectedCity] || [];
    setAddress((prev) => ({
      ...prev,
      city: selectedCity,
      pin: pins[0] || "",
    }));
  };

  const handleDetectLocation = async () => {
    setDetectingLocation(true);
    try {
      const detected = await detectBrowserAddress();
      setSelectedAddressId("");
      setAddress((prev) => ({
        ...prev,
        street: detected.street || prev.street,
        city: detected.city || prev.city,
        pin: detected.pin || prev.pin,
      }));
      toast.success("Current location detected!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDetectingLocation(false);
    }
  };

  const cityOptions = address.city && !CITY_PINCODES[address.city]
    ? [address.city, ...Object.keys(CITY_PINCODES)]
    : Object.keys(CITY_PINCODES);

  const pinOptions = Array.from(
    new Set([
      ...(address.pin ? [address.pin] : []),
      ...(CITY_PINCODES[address.city] || []),
    ])
  );

  return (
    <section className="bg-[#f5f5f5] min-h-screen py-12 px-4 sm:px-6 text-[#2e2e2e] relative">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-8">Payment Checkout</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Side: Delivery & Payment Form */}
          <div className="lg:col-span-7 bg-white shadow-lg rounded-none p-6 sm:p-8 space-y-8 border border-[#e2e2e2]">
            {/* 🏠 Address Section */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xl font-semibold">Delivery Details</h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddressModal(true)}
                    className="flex items-center gap-1 text-xs sm:text-sm px-3 py-1.5 rounded-none bg-[#2e2e2e] text-white hover:bg-[#444] transition"
                  >
                    <FaPlus /> Add Address
                  </button>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={detectingLocation}
                    className="flex items-center gap-1.5 text-xs sm:text-sm px-3 py-1.5 rounded-none border border-[#2e2e2e] text-[#2e2e2e] hover:bg-[#f4f4f4] transition disabled:opacity-50"
                  >
                    <FaMapMarkerAlt />
                    {detectingLocation ? "Detecting..." : "Use Current Location"}
                  </button>
                </div>
              </div>

              {/* Saved Addresses Selector */}
              {savedAddresses.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedAddresses.map((addr) => (
                    <div
                      key={addr._id}
                      onClick={() => applySavedAddress(addr)}
                      className={`p-3 rounded-none border cursor-pointer transition text-sm ${
                        selectedAddressId === addr._id
                          ? "border-[#2e2e2e] bg-gray-100"
                          : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded-none bg-white border border-gray-200">
                          {addr.label || "Home"}
                        </span>
                        {selectedAddressId === addr._id && (
                          <span className="text-xs font-semibold text-green-700">Selected ✓</span>
                        )}
                      </div>
                      <p className="font-semibold text-[#2e2e2e]">{addr.name}</p>
                      <p className="text-xs text-gray-500">{addr.phone}</p>
                      <p className="text-xs text-gray-600 truncate">
                        {addr.street}, {addr.city} - {addr.pin}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Full Name"
                  className="w-full px-4 py-2 border border-[#ccc] rounded-none"
                  value={address.name}
                  onChange={(e) => setAddress({ ...address, name: e.target.value })}
                />
                <input
                  type="tel"
                  placeholder="10-digit Phone Number"
                  maxLength={10}
                  className="w-full px-4 py-2 border border-[#ccc] rounded-none"
                  value={address.phone}
                  onChange={(e) =>
                    setAddress({ ...address, phone: e.target.value.replace(/\D/g, "") })
                  }
                />
              </div>
              <input
                type="text"
                placeholder="Street Address / House No."
                className="w-full px-4 py-2 border border-[#ccc] rounded-none"
                value={address.street}
                onChange={(e) => setAddress({ ...address, street: e.target.value })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <select
                  className="w-full px-4 py-2 border border-[#ccc] rounded-none bg-white"
                  value={address.city}
                  onChange={(e) => handleCityChange(e.target.value)}
                >
                  <option value="">Select City</option>
                  {cityOptions.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>

                <select
                  className="w-full px-4 py-2 border border-[#ccc] rounded-none bg-white disabled:bg-gray-100 disabled:text-gray-400"
                  value={address.pin}
                  disabled={!address.city}
                  onChange={(e) => setAddress({ ...address, pin: e.target.value })}
                >
                  <option value="">
                    {address.city ? "Select Pin Code" : "Select City first"}
                  </option>
                  {pinOptions.map((pin) => (
                    <option key={pin} value={pin}>
                      {pin}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 💳 Payment Method */}
            <div className="pt-4 border-t border-[#e5e5e5]">
              <h3 className="text-xl font-semibold mb-4">Choose Payment Method</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { method: "razorpay", label: "Pay Online (Razorpay)", icon: <FaCreditCard /> },
                  { method: "cod", label: "Cash on Delivery", icon: <FaMoneyBillWave /> },
                ].map(({ method, label, icon }) => (
                  <div
                    key={method}
                    className={`flex flex-col items-center gap-2 p-4 border rounded-none cursor-pointer transition ${
                      paymentMethod === method
                        ? "border-[#2e2e2e] bg-gray-100"
                        : "border-gray-300"
                    }`}
                    onClick={() => setPaymentMethod(method)}
                  >
                    <span className="text-3xl">{icon}</span>
                    <span className="text-sm text-center font-medium">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 🧾 Payment Info */}
            <div>
              {paymentMethod === "razorpay" ? (
                <p className="text-sm text-gray-600">
                  Pay securely via UPI, Cards, Netbanking, or Wallets using Razorpay Checkout.
                </p>
              ) : (
                <p className="text-sm text-gray-600 italic">
                  You’ll pay in cash when your order is delivered.
                </p>
              )}
            </div>

            {/* 💵 Pay Button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              disabled={processing}
              className={`w-full py-3 rounded-none text-white font-medium transition ${
                processing ? "bg-gray-400 cursor-not-allowed" : "bg-[#2e2e2e] hover:bg-[#444]"
              }`}
              onClick={handlePay}
            >
              {processing ? "Processing Payment..." : `Pay ₹${grandTotal.toFixed(2)}`}
            </motion.button>
          </div>

          {/* Right Side: Cart Items with Images & Billing Summary */}
          <div className="lg:col-span-5 bg-white shadow-lg rounded-none p-6 border border-[#e2e2e2] lg:sticky lg:top-28 space-y-6">
            <h3 className="text-xl font-semibold border-b border-[#e5e5e5] pb-3">
              Order Summary ({cart.length})
            </h3>

            {cart.length === 0 ? (
              <p className="text-sm text-gray-500 py-4 text-center">Your cart is empty.</p>
            ) : (
              <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                {cart.map((item, idx) => {
                  const product = item.product || {};
                  const itemTotal = (product.price || 0) * item.qty;
                  return (
                    <div
                      key={product._id || idx}
                      className="flex items-center justify-between gap-3 pb-3 border-b border-[#f0f0f0] last:border-b-0"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={product.photo || "/coffee1.png"}
                          alt={product.itemName || "Item"}
                          className="w-14 h-14 object-cover rounded-none border border-[#e5e5e5]"
                        />
                        <div>
                          <h4 className="text-sm font-semibold text-[#2e2e2e]">
                            {product.itemName}
                          </h4>
                          <p className="text-xs text-[#666]">
                            ₹{product.price} × {item.qty}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold">₹{itemTotal.toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 💰 Billing Section */}
            <div className="space-y-2 pt-4 border-t border-[#e5e5e5] text-sm">
              <div className="flex justify-between text-[#555]">
                <span>Subtotal</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#555]">
                <span>GST (18%)</span>
                <span>₹{gst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#555]">
                <span>Delivery Charges</span>
                <span>₹{deliveryFee}</span>
              </div>
              <div className="border-t border-[#ccc] pt-3 flex justify-between text-base font-bold text-[#2e2e2e]">
                <span>Total Payable</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ✅ Payment Success Popup */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 12 }}
              className="bg-white w-[90%] max-w-md mx-auto px-8 py-6 rounded-none shadow-2xl text-center text-[#2e2e2e]"
            >
              <div className="flex justify-center mb-3">
                <div className="w-16 h-16 flex items-center justify-center rounded-full bg-green-100">
                  <span className="text-4xl text-green-600">✓</span>
                </div>
              </div>
              <h3 className="text-2xl font-bold mb-2">Payment Successful!</h3>
              <p className="text-[#444] mb-4">
                Your order has been placed successfully 🚚
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowTrackModal(true)}
                className="mt-4 bg-[#2e2e2e] text-white px-6 py-3 rounded-none hover:bg-[#444] transition"
              >
                Track Your Order
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🚚 Live Map Order Tracker Modal */}
      <OrderTrackerModal
        isOpen={showTrackModal}
        address={address}
        onClose={handleClose}
      />
      <AddressModal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        onSaved={(updatedList, newAddr) => {
          setSavedAddresses(updatedList);
          if (newAddr) applySavedAddress(newAddr);
        }}
      />
    </section>
  );
};

export default Payment;
