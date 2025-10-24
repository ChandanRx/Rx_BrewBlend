import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  FaCoffee,
  FaPlus,
  FaEdit,
  FaTrash,
  FaDollarSign,
  FaMoneyBillWave,
  FaShoppingCart,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isAdding, setIsAdding] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [showCharts, setShowCharts] = useState(true);
  const fileInputRef = useRef(null);

  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "Tea",
    price: "",
    discount: "",
    photo: null,
  });

  const token = localStorage.getItem("token");

  // FETCH PRODUCTS, ORDERS & PAYMENTS
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("https://rx-brewblend.onrender.com/api/item");
        const data = await res.json();
        setProducts(data.items || []);
      } catch (err) {
        console.error("Error fetching products:", err);
      }
    };

    const fetchOrders = async () => {
      try {
        const res = await fetch("https://rx-brewblend.onrender.com/api/orders/all", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setOrders(data.orders || []);
        console.log("data:", data);

      } catch (err) {
        console.error("Error fetching orders:", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchPayments = async () => {
      try {
        const res = await fetch("https://rx-brewblend.onrender.com/api/payment/all", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        console.log("data:", data);

        if (!res.ok) throw new Error(data.message || "Failed to fetch payments");
        setPayments(data.payments || []);
        console.log(payments);

      } catch (err) {
        console.error("Error fetching payments:", err);
      }
    };

    fetchProducts();
    fetchOrders();
    fetchPayments();
  }, [token]);

  // ADD PRODUCT
  const handleAddProduct = async (e) => {
    e.preventDefault();
    setIsAdding(true);

    try {
      if (!newProduct.name || !newProduct.price) {
        alert("Please enter Name and Price");
        return;
      }

      const formData = new FormData();
      formData.append("itemName", newProduct.name);
      formData.append("category", newProduct.category);
      formData.append("price", newProduct.price);
      formData.append("discount", newProduct.discount || 0);

      // Append file only if selected
      if (newProduct.photo) {
        console.log("Uploading file:", newProduct.photo);
        formData.append("photo", newProduct.photo);
      } else {
        console.log("No file selected, sending without photo");
      }

      const res = await fetch("https://rx-brewblend.onrender.com/api/item/add", {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`, // only auth header
        },
      });

      const data = await res.json();
      console.log("Response from server:", data);

      if (!res.ok) throw new Error(data.message || "Failed to add product");

      setProducts((prev) => [...prev, data.item]);
      setNewProduct({ name: "", category: "Tea", price: "", discount: "", photo: null });
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      console.error("Error adding product:", err);
      alert(err.message);
    } finally {
      setIsAdding(false);
    }
  };

  // EDIT PRODUCT
  const handleEditProduct = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("itemName", editProduct.name);
      formData.append("category", editProduct.category);
      formData.append("price", editProduct.price);
      formData.append("discount", editProduct.discount || 0);
      if (editProduct.photo instanceof File) formData.append("photo", editProduct.photo);

      const res = await fetch(`https://rx-brewblend.onrender.com/api/item/edit/${editProduct._id}`, {
        method: "PUT",
        body: formData,
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update product");

      setProducts(products.map((p) => (p._id === editProduct._id ? data.item : p)));
      setEditProduct(null);
    } catch (err) {
      console.error(err);
    }
  };

  // REMOVE PRODUCT
  const handleRemoveProduct = async (id) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`https://rx-brewblend.onrender.com/api/item/remove/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to remove product");
      setProducts(products.filter((p) => p._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // UPDATE ORDER STATUS
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await fetch(`https://rx-brewblend.onrender.com/api/orders/status/${orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update order");

      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (err) {
      console.error("Error updating order:", err);
    }
  };

  // CALCULATE REVENUE
  const completedOrders = orders.filter((o) => o.status === "delivered"); // match your backend
  console.log(completedOrders);
  const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
  console.log(totalRevenue);

  const todayRevenue = completedOrders
    .filter(
      (o) =>
        new Date(o.createdAt).toDateString() === new Date().toDateString()
    )
    .reduce((sum, o) => sum + (o.totalPrice || 0), 0);


  const filteredProducts =
    selectedCategory === "All"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  if (loading) return <p className="text-center mt-20">Loading...</p>;

  return (
    <section className="bg-gray-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-sm shadow-md p-6 mb-10 flex justify-between items-center"
        >
          <div>
            <h1 className="text-3xl font-bold text-black mb-2">Admin Dashboard</h1>
            <p className="text-gray-600">Manage products, orders & payments</p>
          </div>
        </motion.div>

        {/* METRICS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="bg-white shadow-md rounded-sm p-6 flex items-center gap-4">
            <FaDollarSign className="text-gray-800 text-3xl" />
            <div>
              <h4 className="text-gray-600 text-sm">Total Revenue</h4>
              <p className="text-2xl font-semibold">₹{totalRevenue.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-white shadow-md rounded-sm p-6 flex items-center gap-4">
            <FaMoneyBillWave className="text-gray-800 text-3xl" />
            <div>
              <h4 className="text-gray-600 text-sm">Today's Revenue</h4>
              <p className="text-2xl font-semibold">₹{todayRevenue.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-white shadow-md rounded-sm p-6 flex items-center gap-4">
            <FaShoppingCart className="text-gray-800 text-3xl" />
            <div>
              <h4 className="text-gray-600 text-sm">Total Orders</h4>
              <p className="text-2xl font-semibold">{orders.length}</p>
            </div>
          </div>

          <div className="bg-white shadow-md rounded-sm p-6 flex items-center gap-4">
            <FaDollarSign className="text-gray-800 text-3xl" />
            <div>
              <h4 className="text-gray-600 text-sm">Total Payments</h4>
              <p className="text-2xl font-semibold">
                ₹{payments.reduce((sum, p) => sum + (p.totalPayable || 0), 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* ANALYTICS */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white shadow-md rounded-sm p-6 mb-10"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-semibold">Analytics Overview</h3>
            <button
              onClick={() => setShowCharts(!showCharts)}
              className="p-2 border rounded-full hover:bg-gray-100 transition"
              title={showCharts ? "Hide Charts" : "Show Charts"}
            >
              {showCharts ? <FaEyeSlash className="text-gray-700 text-lg" /> : <FaEye className="text-gray-700 text-lg" />}
            </button>
          </div>

          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: showCharts ? "auto" : 0, opacity: showCharts ? 1 : 0 }}
            transition={{ duration: 0.4 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* PAYMENTS LINE CHART */}
              <div className="bg-white rounded-sm shadow-md p-6 mb-8">
                <h3 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                  <FaDollarSign /> Payments Overview (Last 7 Payments)
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={payments.slice(-7).map((p, i) => ({
                      name: `#${i + 1}`,
                      amount: p.totalPayable || 0,
                    }))}
                    margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => `₹${value}`}
                      labelFormatter={(label) => `Payment ${label}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="amount"
                      stroke="#16a34a"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* ORDERS PIE CHART */}
              <div>
                <h4 className="text-lg font-medium mt-6 mb-3 text-gray-700">Orders by Status</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: "Pending", value: orders.filter(o => o.status === "pending").length },
                        { name: "Preparing", value: orders.filter(o => o.status === "preparing").length },
                        { name: "Shipped", value: orders.filter(o => o.status === "shipped").length },
                        { name: "Delivered", value: orders.filter(o => o.status === "delivered").length },
                        { name: "Cancelled", value: orders.filter(o => o.status === "cancelled").length },
                      ]}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                      dataKey="value"
                    >
                      <Cell fill="#facc15" /> {/* pending */}
                      <Cell fill="#f59e0b" /> {/* preparing */}
                      <Cell fill="#3b82f6" /> {/* shipped */}
                      <Cell fill="#22c55e" /> {/* delivered */}
                      <Cell fill="#ef4444" /> {/* cancelled */}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* PRODUCT MANAGEMENT */}
        <div className="grid grid-cols-1 lg:grid-cols-[38%_62%] gap-8 items-start">
          {/* Add Product */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-sm shadow-md p-8"
          >
            <h3 className="text-2xl font-semibold mb-6 flex items-center gap-2"><FaPlus /> Add Product</h3>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <input type="text" placeholder="Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="p-3 border rounded-sm w-full" required />
              <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} className="p-3 border rounded-sm w-full">
                <option value="Tea">Tea</option>
                <option value="Coffee">Coffee</option>
                <option value="Bakery">Bakery</option>
              </select>
              <input type="number" placeholder="Price" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} className="p-3 border rounded-sm w-full" required />
              <input type="number" placeholder="Discount (%)" value={newProduct.discount} onChange={(e) => setNewProduct({ ...newProduct, discount: e.target.value })} className="p-3 border rounded-sm w-full" />
              <input type="file" ref={fileInputRef} onChange={(e) => setNewProduct({ ...newProduct, photo: e.target.files[0] })} className="p-3 border rounded-sm w-full" />
              <button type="submit" disabled={isAdding} className="px-4 py-3 w-full border border-gray-800 text-gray-800 hover:bg-gray-800 hover:text-white rounded-sm transition">
                {isAdding ? "Adding..." : "Add Product"}
              </button>
            </form>
          </motion.div>

          {/* Product Table */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-sm shadow-md p-8 overflow-y-auto max-h-[500px] scrollbar-hide"
          >
            <h3 className="text-2xl font-semibold mb-6 flex items-center gap-2"><FaCoffee /> Manage Products</h3>
            <div className="flex gap-3 mb-6 flex-wrap">
              {["All", "Coffee", "Tea", "Bakery"].map(cat => (
                <button key={cat} onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-sm border text-sm font-medium transition-all duration-200 ${selectedCategory === cat ? "bg-black text-white border-black" : "bg-white border-gray-300 hover:bg-gray-100"}`}>
                  {cat}
                </button>
              ))}
            </div>
            <div className="overflow-y-auto max-h-[400px]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead className="sticky top-0 bg-gray-100 z-10">
                  <tr className="border-b">
                    <th className="py-3 px-4">Photo</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Discount</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map(item => (
                    <tr key={item._id} className="border-b hover:bg-gray-50 transition">
                      <td className="py-3 px-4"><img src={item.photo} alt={item.itemName} className="w-12 h-12 object-cover rounded-md border" /></td>
                      <td className="py-3 px-4 font-medium">{item.itemName}</td>
                      <td className="py-3 px-4">{item.category}</td>
                      <td className="py-3 px-4">₹{item.price}</td>
                      <td className="py-3 px-4">{item.discount || 0}%</td>
                      <td className="py-3 px-4 flex justify-center gap-3">
                        <button onClick={() => setEditProduct(item)} className="p-2 hover:bg-gray-200 rounded"><FaEdit /></button>
                        <button onClick={() => handleRemoveProduct(item._id)} className="p-2 hover:bg-gray-200 rounded"><FaTrash /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>

        {/* ORDERS & PAYMENTS TABLE */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-sm shadow-md p-8 mt-10 overflow-x-auto"
        >
          <h3 className="text-2xl font-semibold mb-6 flex items-center gap-2"><FaShoppingCart /> Orders & Payments</h3>

          {/* ORDERS */}
          <div className="bg-white rounded-sm shadow-md p-6 mb-8">
            <h3 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <FaShoppingCart /> Recent Orders
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b bg-gray-100">
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Items</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-6 text-gray-500">
                        No orders yet
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order._id} className="border-b hover:bg-gray-50 transition">
                        <td className="py-3 px-4">{order.user.email}</td>
                        <td className="py-3 px-4">{order.items.length}</td>
                        <td className="py-3 px-4">₹{order.totalPrice}</td>
                        <td className="py-3 px-4">{order.paymentMethod}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-1 rounded-full text-sm ${order.status === "delivered" ? "bg-green-100 text-green-800" :
                              order.status === "cancelled" ? "bg-red-100 text-red-800" :
                                order.status === "preparing" ? "bg-yellow-100 text-yellow-800" :
                                  order.status === "shipped" ? "bg-blue-100 text-blue-800" :
                                    "bg-gray-100 text-gray-800"
                              }`}
                          >
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={order.status}
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                            className="p-2 border rounded-sm"
                          >
                            <option value="pending">Pending</option>
                            <option value="preparing">Preparing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* PAYMENTS */}
          <div className="bg-white rounded-sm shadow-md p-6 mb-8">
            <h3 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <FaDollarSign /> Payments
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b bg-gray-100">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-6 text-gray-500">
                        No payments yet
                      </td>
                    </tr>
                  ) : (
                    payments.map((pay) => (
                      <tr key={pay._id} className="border-b hover:bg-gray-50 transition">
                        <td className="py-3 px-4">
                          {typeof pay.user === "string" ? pay.user : pay.user?.email || "Unknown User"}
                        </td>

                        <td className="py-3 px-4">₹{pay.totalPayable}</td>
                        <td className="py-3 px-4">{pay.method?.toUpperCase()}</td>
                        <td className="py-3 px-4">{pay.status?.charAt(0).toUpperCase() + pay.status?.slice(1)}</td>
                        <td className="py-3 px-4">{new Date(pay.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </motion.div>
      </div>
    </section>
  );
};

export default AdminDashboard;
