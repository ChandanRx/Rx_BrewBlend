import { NavLink, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { decodeJwt } from 'jose'
import {
  FaBars,
  FaTimes,
  FaShoppingCart,
  FaHome,
  FaCoffee,
  FaUser,
  FaSignInAlt,
  FaSignOutAlt,
  FaMugHot,
  FaEnvelope,
  FaMapMarkerAlt,
} from 'react-icons/fa'
import { useCart } from '../context/CartContext'
import { motion, AnimatePresence } from 'framer-motion'
import { GrUserAdmin } from 'react-icons/gr'
import { RiAdminFill } from 'react-icons/ri'

const Navbar = () => {
  const [open, setOpen] = useState(false)
  const { cart } = useCart()
  const [user, setUser] = useState(null)
  const [city, setCity] = useState("Fetching...")
  const [loadingLocation, setLoadingLocation] = useState(false)
  const navigate = useNavigate();

  // Get user info from token
  useEffect(() => {
    const updateUser = () => {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const decoded = decodeJwt(token);
          setUser({
            role: decoded.role || "user",
            name: decoded.username || "User",
          });
        } catch (err) {
          console.error("Invalid token", err);
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };

    updateUser();
    window.addEventListener("authChanged", updateUser);
    return () => window.removeEventListener("authChanged", updateUser);
  }, []);

  // Function to detect location (used on mount + click)
  const detectLocation = async () => {
    setLoadingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();

          if (data.address && data.address.state_district) {
            setCity(data.address.state_district);
          } else if (data.address && data.address.city) {
            setCity(data.address.city);
          } else {
            setCity("Unknown");
          }
        } catch (err) {
          console.error("Failed to fetch city", err);
          setCity("Unknown");
        } finally {
          setLoadingLocation(false);
        }
      }, (err) => {
        console.error(err);
        setCity("Permission denied");
        setLoadingLocation(false);
      });
    } else {
      setCity("Not supported");
      setLoadingLocation(false);
    }
  };

  // Auto-detect location on mount
  useEffect(() => {
    detectLocation();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("authChanged"));
    navigate("/signin");
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.15 } }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: -10 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } }
  }

  const isAdmin = user?.role === 'admin';

  // Admin sees only Dashboard; Guests & Users see Menu, Contact, Cart
  const links = isAdmin
    ? [{ to: '/dashboard', label: 'Dashboard', icon: <RiAdminFill className="h-5 w-5" /> }]
    : [
        { to: '/menu', label: 'Menu', icon: <FaMugHot /> },
        { to: '/contact', label: 'Contact', icon: <FaEnvelope /> },
        { to: '/cart', label: 'Cart', icon: <FaShoppingCart />, badge: cart.length },
      ]

  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 70, damping: 12 }}
      className="bg-[#f9f9f9] text-[#2e2e2e] sticky top-0 z-50 shadow-md"
    >
      <div className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-between gap-4">
        <NavLink
          to="/"
          className="text-2xl md:text-3xl font-bold flex items-center gap-2 text-[#2e2e2e] hover:opacity-80 transition"
        >
          <FaCoffee /> BrewBlend
        </NavLink>

        {/* Desktop Menu */}
        <motion.div
          className="hidden md:flex items-center gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {links.map(link => (
            <motion.div key={link.to} variants={itemVariants}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-1 relative group transition duration-200 ${isActive ? 'font-semibold after:w-full' : 'after:w-0'
                  } after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-[#2e2e2e] after:transition-all after:duration-300`
                }
              >
                {link.icon} {link.label}
                {link.badge > 0 && (
                  <span className="absolute -top-2 -right-3 bg-[#2e2e2e] text-white text-xs px-2 opacity-80 py-0.5 rounded-full">
                    {link.badge}
                  </span>
                )}
              </NavLink>
            </motion.div>
          ))}

          {/* Detect Location (only for guests & customers) */}
          {!isAdmin && (
            <motion.div
              variants={itemVariants}
              onClick={detectLocation}
              className="flex items-center gap-1 py-1 px-2 rounded-md cursor-pointer hover:bg-gray-50 transition select-none"
              title="Click to re-detect your location"
            >
              <FaMapMarkerAlt className="text-gray-700" />
              {loadingLocation ? (
                <span className="text-sm text-gray-500">Detecting...</span>
              ) : (
                <span>{city}</span>
              )}
            </motion.div>
          )}

          {user && (
            <>
              {!isAdmin && (
                <motion.div variants={itemVariants}>
                  <NavLink
                    to="/profile"
                    className="flex items-center gap-1 hover:text-[#4b4b4b] transition"
                  >
                    <FaUser />
                  </NavLink>
                </motion.div>
              )}
              <motion.div variants={itemVariants}>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 hover:text-[#4b4b4b] transition"
                >
                  <FaSignOutAlt /> Signout
                </button>
              </motion.div>
            </>
          )}

          {!user && (
            <motion.div variants={itemVariants}>
              <NavLink
                to="/signin"
                className="flex items-center gap-1 hover:text-[#4b4b4b] transition"
              >
                <FaSignInAlt /> SignIn
              </NavLink>
            </motion.div>
          )}
        </motion.div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden text-2xl text-[#2e2e2e]"
        >
          {open ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial="hidden"
            animate="show"
            exit="hidden"
            variants={containerVariants}
            className="md:hidden bg-[#f0f0f0] px-6 pb-4 border-t border-[#e0e0e0]"
          >
            {links.map(link => (
              <motion.div key={link.to} variants={itemVariants}>
                <NavLink
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="block py-2 border-b border-[#ddd] text-base font-medium hover:text-[#2e2e2e]"
                >
                  {link.label}
                </NavLink>
              </motion.div>
            ))}

            {/* Mobile detect location */}
            {!isAdmin && (
              <motion.div
                variants={itemVariants}
                onClick={detectLocation}
                className="flex items-center gap-1 py-2 px-2 rounded-md cursor-pointer hover:bg-gray-50 transition"
              >
                <FaMapMarkerAlt />
                {loadingLocation ? "Detecting..." : city}
              </motion.div>
            )}

            {user && (
              <>
                {!isAdmin && (
                  <motion.div variants={itemVariants}>
                    <NavLink
                      to="/profile"
                      onClick={() => setOpen(false)}
                      className="block py-2 border-b border-[#ddd] text-base font-medium hover:text-[#2e2e2e]"
                    >
                      Profile 👤
                    </NavLink>
                  </motion.div>
                )}
                <motion.div variants={itemVariants}>
                  <button
                    onClick={() => {
                      handleLogout()
                      setOpen(false)
                    }}
                    className="block py-2 text-base font-medium hover:text-[#2e2e2e]"
                  >
                    Sign Out ↩
                  </button>
                </motion.div>
              </>
            )}

            {!user && (
              <motion.div variants={itemVariants}>
                <NavLink
                  to="/signin"
                  onClick={() => setOpen(false)}
                  className="block py-2 text-base font-medium hover:text-[#2e2e2e]"
                >
                  Sign In
                </NavLink>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

export default Navbar
