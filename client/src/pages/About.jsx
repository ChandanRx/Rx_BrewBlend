import { motion } from 'framer-motion'
import { DiCoffeescript } from "react-icons/di";
import { IoLeaf } from "react-icons/io5";
import { BiChair } from "react-icons/bi";
import { FaHandshake } from "react-icons/fa6";

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.25, duration: 0.7, ease: 'easeOut' }
  }),
}

const About = () => {
  return (
    <motion.section
      initial="hidden"
      animate="visible"
      className="bg-[#faf8f6] text-[#2e2e2e] min-h-screen py-20 px-6"
    >
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Header */}
        <motion.div
          variants={fadeInUp}
          custom={0}
          className="text-center space-y-4"
        >
          {/* Title */}
          <h2 className="text-4xl md:text-5xl font-extrabold text-[#2e2e2e] relative inline-block">
            About <span className="text-gray-800">BrewBlend</span>

            {/* Accent underline */}
            <span className="block h-[3px] w-20 bg-gray-400 mx-auto mt-3 rounded-full"></span>
          </h2>

          {/* Subtitle / Tagline */}
          <p className="text-[#4b4b4b] max-w-2xl mx-auto text-lg leading-relaxed italic">
            “Where aroma meets emotion — every brew tells a story of comfort and connection.”
          </p>
        </motion.div>


        {/* Image + Story */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <motion.div
            variants={fadeInUp}
            custom={1}
            className="relative overflow-hidden rounded-sm shadow-xl group"
          >
            <img
              src="/About.jpg"
              alt="Our Cafe"
              className="w-full h-[360px] object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            {/* Subtle dark overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent"></div>

            {/* Floating tagline on hover */}
            <div className="absolute bottom-5 left-5 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <p className="text-lg font-medium italic tracking-wide">
                “Where every blend tells a story.”
              </p>
            </div>
          </motion.div>

          {/* Text Section */}
          <motion.div
            variants={fadeInUp}
            custom={2}
            className="space-y-5 text-[#2f2f2f]"
          >
            <h3 className="text-3xl font-semibold text-[#2e2e2e] mb-3">
              Brewing Since <span className="text-gray-400">2020</span> ☕
            </h3>

            <p className="text-[#4e4e4e] leading-relaxed text-[17px]">
              BrewBlend was born from a simple dream — to transform every cup into a meaningful
              connection. What started as a passion for brewing soon evolved into a place
              where aromas meet stories and time slows down — just enough to savor the moment.
            </p>

            <p className="text-[#4e4e4e] leading-relaxed text-[17px]">
              From our signature blends to artisan bakery creations, every detail is crafted
              with warmth, creativity, and comfort in mind — offering a daily retreat from the
              chaos of city life.
            </p>

            {/* Highlighted Quote or Signature Line */}
            <div className="border-l-4 border-gray-400 pl-4 mt-6">
              <p className="italic text-[#3d3d3d]">
                “Sip. Smile. Stay awhile — that’s the BrewBlend way.”
              </p>
            </div>
          </motion.div>
        </div>


        {/* Philosophy Section */}
        <motion.div
          variants={fadeInUp}
          custom={3}
          className="bg-white border border-[#ddd] rounded-sm shadow-md p-8 md:p-12 text-center"
        >
          <h4 className="text-2xl font-bold mb-4 text-[#2e2e2e]">
            What Makes Us Different?
          </h4>
          <p className="text-[#4e4e4e] max-w-3xl mx-auto mb-6 leading-relaxed">
            We believe coffee and tea should be personal — ethically sourced, locally roasted,
            and brewed with care. At BrewBlend, every sip tells a story.
          </p>

          <ul className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 text-[#2e2e2e]/90 font-medium">
            <li className="bg-[#f7f5f3] py-4 rounded-sm shadow-sm flex items-center gap-1"><DiCoffeescript /> Handpicked Ingredients</li>
            <li className="bg-[#f7f5f3] py-4 rounded-sm shadow-sm flex items-center gap-1"><IoLeaf/> Seasonal Specialties</li>
            <li className="bg-[#f7f5f3] py-4 rounded-sm shadow-sm flex items-center gap-1"> <BiChair/> Cozy Minimal Interiors</li>
            <li className="bg-[#f7f5f3] py-4 rounded-sm shadow-sm flex items-center gap-1"> <FaHandshake/> Crafted with Passion</li>
          </ul>
        </motion.div>

        {/* Outro */}
        <motion.div
          variants={fadeInUp}
          custom={4}
          className="text-center mt-10"
        >
          <p className="text-[#4e4e4e] text-lg italic">
            “At BrewBlend, we don’t just brew drinks — we brew experiences.”
          </p>
        </motion.div>
      </div>
    </motion.section>
  )
}

export default About
