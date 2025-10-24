import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "../context/CartContext";
import { FaCreditCard, FaGooglePay, FaMoneyBillWave } from "react-icons/fa";
import { MdDeliveryDining } from "react-icons/md";
import { Toaster } from "react-hot-toast";
import { toast } from "sonner";

const Payment = () => {
  const { total, cart, clearCart } = useCart();

  const [paymentMethod, setPaymentMethod] = useState("card");
  const [showSuccess, setShowSuccess] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showTrackModal, setShowTrackModal] = useState(false);
  const [orderData, setOrderData] = useState(null);

  const [address, setAddress] = useState({
    name: "",
    street: "",
    city: "",
    pin: "",
  });

  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: "",
    expiry: "",
    cvv: "",
    upiId: "",
  });

  const gst = total * 0.18;
  const deliveryFee = 30;
  const grandTotal = total + gst + deliveryFee;
  const token = localStorage.getItem("token");

  // ✅ Validate address
  const validateAddress = () => {
    if (!address.name || !address.street || !address.city || !address.pin) {
      toast.error("Please fill in all address fields");
      return false;
    }
    return true;
  };

  // ✅ Format expiry
  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 2) value = value.slice(0, 2) + "/" + value.slice(2);
    if (value.length > 5) value = value.slice(0, 5);
    setPaymentDetails({ ...paymentDetails, expiry: value });
  };

  // ✅ Handle Pay
  const handlePay = async () => {
    if (!validateAddress()) return;
    if (!cart || cart.length === 0) {
      toast.error("No items in cart!");
      return;
    }

    setProcessing(true);
    try {
      const orderItems = cart.map((i) => ({
        product: i._id,
        name: i.name,
        price: i.price,
        quantity: i.qty,
        image: i.image || "",
      }));

      // 🔹 Create Order
      const orderRes = await fetch("http://localhost:5000/api/orders/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: orderItems,
          paymentMethod,
          shippingAddress: address,
          totalPrice: grandTotal,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.success)
        throw new Error(orderData.message || "Failed to create order");

      // 🔹 Create Payment
      const paymentRes = await fetch("http://localhost:5000/api/payment", {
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
          method: paymentMethod,
          cardDetails:
            paymentMethod === "card"
              ? {
                last4Digits: paymentDetails.cardNumber.slice(-4),
                expiry: paymentDetails.expiry,
              }
              : {},
          upiDetails:
            paymentMethod === "upi" ? { upiId: paymentDetails.upiId } : {},
        }),
      });

      const paymentData = await paymentRes.json();
      if (!paymentRes.ok || !paymentData.success)
        throw new Error(paymentData.message || "Payment creation failed");

      setOrderData(paymentData.payment);
      setShowSuccess(true);
      toast.success("Payment successful!");

      await fetch("http://localhost:5000/api/cart/clear", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // ✅ Clear frontend cart (context state)
      clearCart();

    } catch (err) {
      console.error(err);
      toast.error(err.message || "Something went wrong!");
    } finally {
      setProcessing(false);
    }
  };

  const handleClose = () => {
    setShowSuccess(false);
    setShowTrackModal(false);
    window.location.href = "/profile";
  };

  return (
    <section className="bg-[#f5f5f5] min-h-screen py-12 px-6 text-[#2e2e2e] relative">
      <Toaster position="top-center" />
      <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-lg p-8 space-y-8 border border-[#e2e2e2]">
        <h2 className="text-3xl font-bold text-center">Payment Checkout</h2>

        {/* 🏠 Address Section */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Shipping Address</h3>
          <input
            type="text"
            placeholder="Full Name"
            className="w-full px-4 py-2 border border-[#ccc] rounded"
            value={address.name}
            onChange={(e) => setAddress({ ...address, name: e.target.value })}
          />
          <input
            type="text"
            placeholder="Street Address"
            className="w-full px-4 py-2 border border-[#ccc] rounded"
            value={address.street}
            onChange={(e) => setAddress({ ...address, street: e.target.value })}
          />
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="City"
              className="w-1/2 px-4 py-2 border border-[#ccc] rounded"
              value={address.city}
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
            />
            <input
              type="text"
              placeholder="Pin Code"
              className="w-1/2 px-4 py-2 border border-[#ccc] rounded"
              value={address.pin}
              onChange={(e) => setAddress({ ...address, pin: e.target.value })}
            />
          </div>
        </div>

        {/* 💰 Billing Section */}
        <div className="space-y-2 pt-4 border-t border-[#ccc]">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>GST (18%):</span>
            <span>₹{gst.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery Charges:</span>
            <span>₹{deliveryFee}</span>
          </div>
          <div className="border-t border-[#ccc] pt-4 flex justify-between text-lg font-semibold">
            <span>Total Payable:</span>
            <span>₹{grandTotal.toFixed(2)}</span>
          </div>
        </div>

        {/* 💳 Payment Method */}
        <div>
          <h3 className="text-xl font-semibold mb-4">Choose Payment Method</h3>
          <div className="grid grid-cols-3 gap-4">
            {[
              { method: "card", label: "Card", icon: <FaCreditCard /> },
              { method: "upi", label: "UPI", icon: <FaGooglePay /> },
              { method: "cod", label: "Cash on Delivery", icon: <FaMoneyBillWave /> },
            ].map(({ method, label, icon }) => (
              <div
                key={method}
                className={`flex flex-col items-center gap-2 p-3 border rounded-lg cursor-pointer transition ${paymentMethod === method
                  ? "border-[#2e2e2e] bg-gray-100"
                  : "border-gray-300"
                  }`}
                onClick={() => setPaymentMethod(method)}
              >
                <span className="text-3xl">{icon}</span>
                <span className="capitalize text-sm text-center">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 🧾 Payment Inputs */}
        <div className="mt-4">
          {paymentMethod === "card" && (
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Card Number"
                maxLength={16}
                className="w-full px-4 py-2 border border-[#ccc] rounded"
                value={paymentDetails.cardNumber}
                onChange={(e) =>
                  setPaymentDetails({
                    ...paymentDetails,
                    cardNumber: e.target.value.replace(/\D/g, ""),
                  })
                }
              />
              <div className="flex gap-4">
                <input
                  type="text"
                  placeholder="MM/YY"
                  maxLength={5}
                  className="w-1/2 px-4 py-2 border border-[#ccc] rounded"
                  value={paymentDetails.expiry}
                  onChange={handleExpiryChange}
                />
                <input
                  type="password"
                  placeholder="CVV"
                  maxLength={3}
                  className="w-1/2 px-4 py-2 border border-[#ccc] rounded"
                  value={paymentDetails.cvv}
                  onChange={(e) =>
                    setPaymentDetails({
                      ...paymentDetails,
                      cvv: e.target.value.replace(/\D/g, ""),
                    })
                  }
                />
              </div>
            </div>
          )}

          {paymentMethod === "upi" && (
            <input
              type="text"
              placeholder="Enter your UPI ID (e.g., user@upi)"
              className="w-full px-4 py-2 border border-[#ccc] rounded"
              value={paymentDetails.upiId}
              onChange={(e) =>
                setPaymentDetails({ ...paymentDetails, upiId: e.target.value })
              }
            />
          )}

          {paymentMethod === "cod" && (
            <p className="text-gray-600 italic mt-2">
              You’ll pay in cash when your order is delivered.
            </p>
          )}
        </div>

        {/* 💵 Pay Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          disabled={processing}
          className={`w-full py-3 rounded text-white font-medium transition ${processing ? "bg-gray-400 cursor-not-allowed" : "bg-[#2e2e2e] hover:bg-[#444]"
            }`}
          onClick={handlePay}
        >
          {processing ? "Processing Payment..." : `Pay ₹${grandTotal.toFixed(2)}`}
        </motion.button>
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
              className="bg-white w-[90%] max-w-md mx-auto px-8 py-6 rounded-xl shadow-2xl text-center text-[#2e2e2e]"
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
                className="mt-4 bg-[#2e2e2e] text-white px-6 py-3 rounded-lg hover:bg-[#444] transition"
              >
                Track Your Order
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🚚 Track Order Modal */}
      <AnimatePresence>
        {showTrackModal && (
          <motion.div
            className="fixed inset-0 bg-black/50 flex justify-center items-center z-[60]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="bg-white w-[95%] max-w-lg p-8 rounded-2xl shadow-2xl text-center relative overflow-hidden"
            >
              {/* Close button */}
              <button
                className="absolute top-3 right-4 text-2xl text-gray-600 hover:text-black"
                onClick={handleClose}
              >
                ✕
              </button>

              {/* Delivery Icon */}
              <MdDeliveryDining className="text-7xl mx-auto text-gray-500 mb-4 animate-bounce" />

              {/* Header */}
              <h2 className="text-3xl font-bold text-gray-800">Your order is on the way!</h2>
              <p className="text-gray-600 mt-2">
                Rider is picking up your order. Estimated delivery in <b>25 mins</b>.
              </p>

              {/* Dummy Map Preview */}
              <div className="mt-6 rounded-xl overflow-hidden shadow-md border border-gray-200">
                <img
                  src="https://flashbox.co/wp-content/uploads/2022/09/07-live-delivery.jpg"
                  alt="Map"
                  className="w-full h-56 object-cover"
                />
              </div>

              {/* Dummy Distance Info */}
              <div className="mt-4 bg-gray-50 py-3 rounded-xl text-gray-700">
                <b>3.4 km</b> away — arriving in <b>24 mins</b>
              </div>

              {/* Optional button */}
              <button
                onClick={handleClose}
                className="mt-6 bg-gray-800 hover:bg-gray-900 text-white px-6 py-2 rounded-full shadow-md"
              >
                Track in App
              </button>
            </motion.div>
          </motion.div>

        )}
      </AnimatePresence>
    </section>
  );
};

export default Payment;
