import React, { useEffect, useState } from "react";
import ProductCard from "../components/CoffeeCard.jsx";
import { motion } from "framer-motion";
import CoffeeCard from "../components/CoffeeCard.jsx";
import Loader from "../components/Loader.jsx";
import { API_URL } from "../config/api";

const CoffeePage = () => {
  const [coffees, setCoffees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCoffees = async () => {
      try {
        const res = await fetch(`${API_URL}/api/item`); // Replace with your API
        if (!res.ok) throw new Error("Failed to fetch products");

        const data = await res.json();
        // Filter only coffee items
        const coffeeItems = (data.items || []).filter(
          item => item.category.toLowerCase() === "coffee"
        );
        setCoffees(coffeeItems);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCoffees();
  }, []);

  if (loading) {
    return <Loader text="Loading coffees..." />;
  }

  if (error) {
    return <p className="text-center mt-20 text-lg text-red-500">{error}</p>;
  }

  if (coffees.length === 0) {
    return (
      <p className="text-center mt-20 text-lg text-gray-500">
        No coffee items found.
      </p>
    );
  }

  return (
    <section className="min-h-screen bg-gradient-to-b from-[#fdfdfd] to-[#f4f4f4] py-16 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Animated Heading */}
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl font-bold mb-12 text-center text-[#1f1f1f] relative"
        >
          All <span className="text-gray-500">Coffee</span> Items
          <span className="block w-20 h-1 bg-gray-500 mx-auto mt-2 rounded-full"></span>
        </motion.h2>

        {/* Cards Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8"
        >
          {coffees.map(p => (
            <CoffeeCard
              key={p._id}
              _id={p._id}
              name={p.itemName}
              image={p.photo}
              price={p.price}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default CoffeePage;
