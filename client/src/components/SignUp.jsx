import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Signup = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    profilePic: null,
    password: ""
  })
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData((prev) => ({ ...prev, profilePic: e.target.files[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = new FormData();
      data.append('username', formData.username);
      data.append('email', formData.email);
      data.append('password', formData.password);
      if (formData.profilePic) data.append('profilePic', formData.profilePic);

      const res = await fetch('https://rx-brewblend.onrender.com/api/user/signup', {
        method: 'POST',
        body: data, 
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result.message || 'Something went wrong');
        setLoading(false);
        return;
      }

      navigate('/signin');
    } catch (err) {
      console.error(err);
      setError('Server error, please try again later');
    } finally {
      setLoading(false);
    }
  };


  return (
    <motion.div
      className="min-h-[65vh] flex items-center justify-center bg-[#f5f5f5] px-4"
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
          Create Account
        </motion.h2>

        {error && (
          <motion.div className="text-red-500 mb-4 text-center" variants={itemVariants}>
            {error}
          </motion.div>
        )}

        <motion.input
          type="text"
          placeholder="Full Name"
          name='username'
          value={formData.username}
          onChange={handleChange}
          className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#2e2e2e]"
          required
          variants={itemVariants}
        />

        <motion.input
          type="email"
          name='email'
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#2e2e2e]"
          required
          variants={itemVariants}
        />


        <motion.div className="mb-4" variants={itemVariants}>
          <label className="block mb-1 text-sm font-medium">Profile Picture</label>
          <input
            type="file"
            name='profilePic'
            accept="image/*"
            onChange={handleFileChange}
            className="w-full border rounded px-2 py-1"
          />
        </motion.div>

        <motion.input
          type="password"
          name='password'
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#2e2e2e]"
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
          {loading ? 'Signing Up...' : 'Sign Up'}
        </motion.button>

        <motion.p className="text-center text-sm text-gray-600 mt-4" variants={itemVariants}>
          Already have an account?{' '}
          <Link to="/signin" className="font-semibold text-[#2e2e2e] hover:underline">
            SignIn
          </Link>
        </motion.p>
      </motion.form>
    </motion.div>
  );
};

export default Signup;
