import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaUserCircle, FaSignOutAlt, FaPlus, FaMapMarkerAlt, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Loader from "./Loader";
import AddressModal from "./AddressModal";
import { API_URL } from "../config/api";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const token = localStorage.getItem("token");
        const userId = localStorage.getItem("userId");

        if (!token || !userId) {
          setError("User not logged in");
          setLoading(false);
          return;
        }

        const res = await fetch(`${API_URL}/api/user/profile/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        

        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          const text = await res.text();
          console.error("Non-JSON response:", text);
          throw new Error("Invalid server response");
        }

        const data = await res.json();

        console.log("response:", data);
        
        if (!res.ok) throw new Error(data.message || "Failed to fetch profile");

        setUser(data.user);
        setAddresses(data.user?.addresses || []);
        setOrders(data.orders || []);
        setPayments(data.payments || []);
        setLoading(false);

        console.log(user);
        
      } catch (err) {
        console.error("Profile fetch error:", err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  const handleDeleteAddress = async (addressId) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_URL}/api/user/addresses/${addressId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to delete");
      setAddresses(data.addresses);
      toast.success("Address removed");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    navigate("/signin");
  };

  if (loading) return <Loader text="Loading profile..." />;
  if (error) return <p className="text-center mt-20 text-red-500">{error}</p>;

  console.log(user);
  

  return (
    <section className="bg-gray-50 min-h-screen py-20 px-6">
      <div className="max-w-6xl mx-auto relative">

        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-none shadow-md p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-12 relative"
        >
          {user?.profilePic ? (
            <img
              src={user?.profilePic}
              alt="Profile"
              className="w-28 h-28 rounded-full object-cover border border-gray-200"
            />
          ) : (
            <FaUserCircle className="text-7xl text-gray-400" />
          )}

          <div className="flex-1 w-full sm:w-auto relative">
            <h2 className="text-3xl font-bold text-black mb-2">{user?.username}</h2>
            <p className="text-gray-600 mb-4">{user?.email}</p>

            <div className="flex items-center gap-4 flex-wrap">
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-red-600 font-medium hover:text-red-800 transition"
              >
                <FaSignOutAlt /> Logout
              </button>

              {/* 🛍️ New Order Button */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/menu")}
                className="flex items-center gap-2 bg-gray-100 text-gray-900 px-4 py-2 rounded-none hover:bg-gray-200 transition ml-auto sm:absolute sm:bottom-0 sm:right-0 mt-4 sm:mt-0"
              >
                <FaPlus /> New Order
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Saved Addresses */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-2xl font-semibold flex items-center gap-2">
              <FaMapMarkerAlt className="text-[#2e2e2e]" /> Saved Addresses
            </h3>
            <button
              onClick={() => setShowAddressModal(true)}
              className="flex items-center gap-1.5 bg-[#2e2e2e] text-white text-sm px-4 py-2 rounded-none hover:bg-[#444] transition"
            >
              <FaPlus /> Add Address
            </button>
          </div>

          {addresses.length === 0 ? (
            <div className="bg-white p-6 rounded-none shadow text-center text-gray-500">
              No saved addresses yet. Click &quot;Add Address&quot; to save one for faster checkout.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {addresses.map((addr) => (
                <div
                  key={addr._id}
                  className="bg-white p-4 rounded-none shadow border border-gray-200 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded-none bg-gray-100 text-[#2e2e2e]">
                        {addr.label || "Home"}
                      </span>
                      <button
                        onClick={() => handleDeleteAddress(addr._id)}
                        className="text-gray-400 hover:text-red-600 transition text-sm"
                        title="Delete address"
                      >
                        <FaTrash />
                      </button>
                    </div>
                    <p className="font-semibold text-[#2e2e2e]">{addr.name}</p>
                    <p className="text-xs text-gray-500 mb-1">{addr.phone}</p>
                    <p className="text-sm text-gray-600">
                      {addr.street}, {addr.city} - {addr.pin}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Orders & Payments */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

          {/* Orders */}
          <div>
            <h3 className="text-2xl font-semibold mb-6">Order History</h3>
            <div className="space-y-4">
              {orders.length === 0 ? (
                <p className="text-gray-500">You have no orders yet.</p>
              ) : (
                orders.map((order) => (
                  <motion.div
                    key={order._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white p-4 rounded-none shadow flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                  >
                    <div>
                      <p className="font-medium">Order ID: {order._id}</p>
                      <p className="text-gray-600">
                        Status:{" "}
                        <span
                          className={`font-semibold ${
                            order.status === "completed"
                              ? "text-green-600"
                              : order.status === "cancelled"
                              ? "text-red-600"
                              : "text-yellow-500"
                          }`}
                        >
                          {order.status}
                        </span>
                      </p>
                      <p className="text-gray-600">Total: ₹{order.totalPrice?.toFixed(2)}</p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>

          {/* Payments */}
          <div>
            <h3 className="text-2xl font-semibold mb-6">Payment History</h3>
            <div className="space-y-4">
              {payments.length === 0 ? (
                <p className="text-gray-500">No payments made yet.</p>
              ) : (
                payments.map((pay) => (
                  <motion.div
                    key={pay._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white p-4 rounded-none shadow flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                  >
                    <div>
                      <p className="font-medium">Payment ID: {pay._id}</p>
                      <p className="text-gray-600">Method: {pay.method}</p>
                      <p className="text-gray-600">Amount: ₹{pay.totalPayable?.toFixed(2)}</p>
                      <p className="text-gray-600">
                        Status:{" "}
                        <span
                          className={`font-semibold ${
                            pay.status === "success"
                              ? "text-green-600"
                              : pay.status === "failed"
                              ? "text-red-600"
                              : "text-yellow-500"
                          }`}
                        >
                          {pay.status}
                        </span>
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
      <AddressModal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        onSaved={(updatedAddresses) => setAddresses(updatedAddresses)}
      />
    </section>
  );
};

export default Profile;
