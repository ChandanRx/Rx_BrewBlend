import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiShoppingCart } from "react-icons/fi";
import { TbTrash } from "react-icons/tb";
import { toast } from "sonner";

const Cart = () => {
  const { cart, removeFromCart, total } = useCart();
  const navigate = useNavigate();

  return (
    <section className="bg-[#f5f5f5] min-h-screen py-12 px-6 text-[#2e2e2e]">
      <h2 className="text-4xl font-bold text-center mb-8">Your Cart</h2>

      {cart.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-20">
          <FiShoppingCart size={120} className="text-gray-400 mb-6" />
          <h3 className="text-2xl font-semibold mb-2">Your cart is empty</h3>
          <p className="text-[#777] max-w-sm mb-6">
            Looks like you haven't added anything yet. Start exploring our menu!
          </p>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/menu")}
            className="bg-[#2e2e2e] text-white px-6 py-3 rounded-none shadow hover:bg-[#444] transition"
          >
            Browse Menu
          </motion.button>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto space-y-6">
          {cart.map((item, index) => {
            const product = item.product;
            return (
              <motion.div
                key={product._id || index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between bg-white rounded-none p-4 shadow-md"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={product.photo}
                    className="w-16 h-16 object-cover rounded-none"
                  />
                  <div>
                    <h3 className="text-lg font-semibold">{product.itemName}</h3>
                    <p className="text-sm text-[#555]">
                      ₹{product.price} × {item.qty} = ₹{product.price * item.qty}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    removeFromCart(product._id);
                    toast.success(`${product.itemName} removed from cart ✖ `, {style:{
                      width:"20vw"
                    }});
                  }}
                  className="text-sm bg-gray-50 text-gray-500 px-3 py-1 rounded-none"
                >
                  {/* <FaTrashAlt className="h-8 w-8"/> */}
                  <TbTrash className="h-8 w-8"/>
                </button>
              </motion.div>
            );
          })}

          <div className="text-right mt-6">
            <div className="text-lg font-semibold mb-4">Total: ₹{total}</div>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                if (!localStorage.getItem("token")) {
                  toast.info("Please login or create an account to place your order");
                  navigate("/signin", { state: { from: "/cart/payment" } });
                  return;
                }
                navigate("/cart/payment");
              }}
              className="bg-[#2e2e2e] text-white px-6 py-3 rounded-none shadow hover:bg-[#444] transition"
            >
              Proceed to Payment
            </motion.button>
          </div>
        </div>
      )}
    </section>
  );
};

export default Cart;
