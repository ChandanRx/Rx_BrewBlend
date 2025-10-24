import { motion, AnimatePresence } from 'framer-motion'
import { Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { BsFire } from 'react-icons/bs';
import { PiCoffeeFill } from 'react-icons/pi';
import { useNavigate } from 'react-router-dom'

const reviews = [
  {
    name: "John Cena",
    review: "The best coffee I've ever had! Smooth, rich, and perfectly roasted."
  },
  {
    name: "Sarah Lee",
    review: "Amazing ambience and great service by Brewblend. BrewBlend never disappoints!"
  },
  {
    name: "Mike Ross",
    review: "Their cold brew is next level. Definitely worth it!"
  }
];

const Home = () => {
  const navigate = useNavigate()

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1); // track slide direction

  // Auto slide every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1);
      setIndex((prev) => (prev + 1) % reviews.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const variants = {
    enter: (dir) => ({
      x: dir > 0 ? 300 : -300,
      opacity: 0,
      position: "absolute"
    }),
    center: {
      x: 0,
      opacity: 1,
      position: "relative"
    },
    exit: (dir) => ({
      x: dir > 0 ? -300 : 300,
      opacity: 0,
      position: "absolute"
    })
  };

  return (
    <div>
      <section className="bg-[#f4f4f4] text-[#1e1e1e] py-20 px-4 sm:py-24 md:py-40">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 md:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-6 leading-tight">
              Why <span className="text-[#4d4d4d]">BrewBlend</span> Stands Out
            </h2>
            <p className="text-[#444] text-base sm:text-lg mb-6 leading-relaxed">
              From handpicked beans to artisan roasting, we pour care into every cup.
              Whether you love coffee or tea, we blend tradition and flavor in every sip.
            </p>
            <button
              onClick={() => navigate('/menu')}
              className="px-6 py-3 bg-[#2e2e2e] text-white font-medium rounded-sm shadow hover:bg-[#444] transition duration-300"
            >
              Explore Menu
            </button>
          </motion.div>

          {/* Image hidden on small screens */}
          <div className="relative w-full max-w-[320px] mx-auto hidden md:block">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="w-full aspect-square rounded-full overflow-hidden shadow-xl border-4 border-[#e0e0e0]"
            >
              <img
                src="/coffee1.png"
                alt="coffee"
                className="w-full h-full object-cover"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: -10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="absolute flex items-center gap-1 left-1/2 -translate-x-1/2 -top-4 bg-white px-3 py-1 text-sm rounded-sm shadow border border-[#ccc]"
            >
              <PiCoffeeFill/> Premium Beans
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -15 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="absolute flex items-center gap-1 -left-24 top-1/2 -translate-y-1/2 bg-white px-3 py-1 text-sm rounded-sm shadow border border-[#ccc]"
            >
              <BsFire/> Roasted Fresh
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 15 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="absolute -right-24 top-1/2 -translate-y-1/2 bg-white px-3 py-1 text-sm rounded-sm shadow border border-[#ccc]"
            >
              🛋 Cozy Vibes
            </motion.div>
          </div>
        </div>
      </section>
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          {/* Heading */}
          <h2 className="text-4xl font-extrabold text-black mb-6 tracking-tight">
            What Our Customers Say
          </h2>
          <p className="text-gray-600 mb-12 text-lg">
            Real stories from people who love BrewBlend
          </p>

          {/* Review Card */}
          <div className="relative bg-gradient-to-b from-white to-gray-100 border border-gray-200 rounded-sm shadow-xl p-10 min-h-[180px] overflow-hidden">
            <AnimatePresence custom={direction} mode="wait">
              <motion.div
                key={index}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.6, ease: "easeInOut" }}
                className="flex flex-col items-center"
              >
                <p className="text-gray-700 mb-6 text-xl italic leading-relaxed">
                  “{reviews[index].review}”
                </p>
                <h4 className="font-semibold text-lg text-black">
                  — {reviews[index].name}
                </h4>
              </motion.div>
            </AnimatePresence>

            {/* Decorative quotes */}
            <span className="absolute top-6 left-6 text-5xl text-gray-200 select-none">
              “
            </span>
            <span className="absolute bottom-6 right-6 text-5xl text-gray-200 select-none">
              ”
            </span>
          </div>

          {/* Dots Indicator */}
          <div className="flex justify-center gap-3 mt-8">
            {reviews.map((_, i) => (
              <span
                key={i}
                className={`w-3.5 h-3.5 rounded-full transition-all duration-300 ${i === index ? "bg-black scale-110" : "bg-gray-400"
                  }`}
              ></span>
            ))}
          </div>
        </div>
      </section>

    </div>
  )
}

export default Home
