import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { API_URL } from '../config/api';

const SignIn = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.15 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const loginWithCredentials = async (credentials) => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/api/user/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
        credentials: "include"
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Invalid credentials");
        setLoading(false);
        return;
      }

      // Save token or user info in localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("userId", data.user.id);
      localStorage.setItem("user", JSON.stringify(data.user));
      window.dispatchEvent(new Event("authChanged"));
      const destination =
        location.state?.from || (data.user?.role === "admin" ? "/dashboard" : "/");
      navigate(destination, { replace: true });
    } catch (err) {
      console.error(err);
      setError("Server error, please try again later");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await loginWithCredentials(formData);
  };

  return (
    <motion.div
      className="min-h-[60vh] flex items-center justify-center bg-[#f5f5f5]"
      initial="hidden"
      animate="show"
      variants={containerVariants}
    >
      <motion.form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-none shadow-md w-full max-w-md"
        initial="hidden"
        animate="show"
        variants={containerVariants}
      >
        <motion.h2 className="text-2xl font-bold mb-6 text-center" variants={itemVariants}>
          Login
        </motion.h2>

        {error && <motion.div className="text-red-500 mb-4 text-center" variants={itemVariants}>{error}</motion.div>}

        <motion.input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          className="w-full mb-4 px-4 py-2 border rounded-none focus:outline-none focus:ring-2 focus:ring-[#2e2e2e]"
          required
          variants={itemVariants}
        />

        <motion.div className="relative mb-6" variants={itemVariants}>
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full px-4 py-2 pr-10 border rounded-none focus:outline-none focus:ring-2 focus:ring-[#2e2e2e]"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(prev => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#2e2e2e] transition"
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </button>
        </motion.div>

        <motion.button
          type="submit"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          disabled={loading}
          className="w-full bg-[#2e2e2e] text-white py-2 rounded-none hover:bg-[#444] transition disabled:opacity-50"
          variants={itemVariants}
        >
          {loading ? "Logging in..." : "Login"}
        </motion.button>

        <motion.p className="text-center text-xs text-gray-500 mt-3" variants={itemVariants}>
          Demo: demo@brewblend.com / demo123
        </motion.p>

        <motion.p className="text-center text-sm text-gray-600 mt-4" variants={itemVariants}>
          Don’t have an account?{" "}
          <Link to="/signup" className="font-semibold text-[#2e2e2e] hover:underline">
            Sign Up
          </Link>
        </motion.p>
      </motion.form>
    </motion.div>
  );
};

export default SignIn;
