import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { RiH2 } from 'react-icons/ri';

const cardVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' }
  }
};

const CoffeeCard = ({ _id, name, image, price }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    addToCart({ _id, name, image, price }); // ✅ Use _id from props
    toast.success(`${name} added to cart! ✔`);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <motion.div
      variants={cardVariant}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="bg-white rounded-md overflow-hidden shadow-md relative border border-[#e5e5e5] transition-all duration-300"
    >
      {/* Image Container */}
      <div className="w-full aspect-square relative overflow-hidden">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover object-center"
        />

        {/* Floating Name & Price */}
        <div className="absolute bottom-3 left-3 bg-black bg-opacity-40 text-white rounded-md px-3 py-1 flex flex-col space-y-0.5">
          <h3 className="text-sm font-semibold">{name}</h3>
          <p className="text-xs">₹{price}</p>
        </div>

        {/* Floating Add to Cart Button */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handleAddToCart}
          className="absolute bottom-3 right-3 bg-black bg-opacity-60 text-white rounded-full w-9 h-9 flex items-center justify-center text-lg shadow-md hover:opacity-80 transition-all duration-300"
        >
          <AnimatePresence mode="wait">
            {added ? (
              <motion.span
                key="added"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.3 }}
              >
                ✔
              </motion.span>
            ) : (
              <motion.span
                key="plus"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.3 }}
              >
                +
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </motion.div>


  );
};

export default CoffeeCard;
