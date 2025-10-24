import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';

const SignIn = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");



    try {
      const res = await fetch("https://rx-brewblend.onrender.com/api/user/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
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
      localStorage.setItem("userId", data.user.id)
      localStorage.setItem("user", JSON.stringify(data.user));
      window.dispatchEvent(new Event("authChanged"));
      navigate("/");
      // window.reload()

    } catch (err) {
      console.error(err);
      setError("Server error, please try again later");
    } finally {
      setLoading(false);
    }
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
        className="bg-white p-8 rounded shadow-md w-full max-w-md"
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
          className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#2e2e2e]"
          required
          variants={itemVariants}
        />

        <motion.input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          className="w-full mb-6 px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#2e2e2e]"
          required
          variants={itemVariants}
        />

        <motion.button
          type="submit"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          disabled={loading}
          className="w-full bg-[#2e2e2e] text-white py-2 rounded hover:bg-[#444] transition disabled:opacity-50"
          variants={itemVariants}
        >
          {loading ? "Logging in..." : "Login"}
        </motion.button>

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
