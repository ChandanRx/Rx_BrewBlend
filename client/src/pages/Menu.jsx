import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Splide, SplideSlide } from "@splidejs/react-splide";
import "@splidejs/react-splide/css";
import toast, { Toaster } from "react-hot-toast";
import CoffeeCard from "../components/CoffeeCard";
import { useNavigate } from "react-router-dom";

const container = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const cardItem = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

const Menu = () => {
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch items from backend
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await fetch("https://rx-brewblend.onrender.com/api/item");
        const data = await res.json();

        if (!res.ok) throw new Error(data.message || "Failed to fetch items");

        // ✅ Group items by category
        const grouped = data.items.reduce((acc, item) => {
          const category = item.category || "Other";
          if (!acc[category]) acc[category] = [];
          acc[category].push(item);
          return acc;
        }, {});

        // ✅ Convert to array for mapping
        const formattedMenu = Object.entries(grouped).map(([category, items]) => ({
          category,
          items,
        }));

        setMenuItems(formattedMenu);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load menu items");
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-lg font-medium text-gray-600 animate-pulse">
          Loading menu...
        </p>
      </div>
    );

  return (
    <motion.section
      initial="hidden"
      animate="visible"
      variants={container}
      className="bg-[#f4f4f4] py-16 px-4 text-[#1f1f1f]"
    >
      <Toaster position="top-center" reverseOrder={false} />

      <div className="max-w-7xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl font-bold text-center mb-12 text-[#2e2e2e]"
        >
          Our Menu
        </motion.h2>

        {menuItems.map((section, idx) => (
          <motion.div key={idx} variants={container} className="mb-12">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-2xl font-semibold capitalize">
                {section.category}
              </h3>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() =>
                  navigate(`/menu/${section.category.toLowerCase()}`)
                }
                className="px-4 py-2 text-sm font-medium border border-b-[#2e2e2e] 
                  text-[#2e2e2e] hover:bg-[#2e2e2e] hover:text-white 
                  transition-all duration-300 rounded-sm relative overflow-hidden"
              >
                Show More
              </motion.button>
            </div>

            <Splide
              options={{
                type: "loop",
                perPage: 4,
                gap: "1.5rem",
                drag: "free",
                snap: true,
                pagination: false,
                arrows: true,
                breakpoints: {
                  1024: { perPage: 3 },
                  768: { perPage: 2 },
                  480: { perPage: 1 },
                },
              }}
            >
              {section.items.map((item, i) => (
                <SplideSlide key={i}>
                  <motion.div variants={cardItem}>
                    <CoffeeCard
                      _id={item._id}               // ✅ send MongoDB ID
                      name={item.itemName}
                      price={item.price}
                      image={
                        item.photo?.startsWith("http")
                          ? item.photo
                          : `https://rx-brewblend.onrender.com/${item.photo}`
                      }
                    />
                  </motion.div>
                </SplideSlide>
              ))}
            </Splide>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
};

export default Menu;
