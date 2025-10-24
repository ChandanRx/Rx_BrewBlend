import { motion } from "framer-motion";
import { PinIcon } from "lucide-react";
import { FaMessage } from "react-icons/fa6";
import { IoMdMail } from "react-icons/io";
import { MdLocationPin } from "react-icons/md";
import { PiMapPinArea } from "react-icons/pi";

const fadeIn = (delay = 0) => ({
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay },
  },
});

const Contact = () => {
  return (
    <motion.section
      initial="hidden"
      animate="visible"
      variants={{
        visible: {
          transition: { staggerChildren: 0.2, delayChildren: 0.1 },
        },
      }}
      className="bg-[#f7f7f7] text-[#2e2e2e] min-h-screen py-16 px-6"
    >
      <div className="max-w-6xl mx-auto">
        {/* Title */}
        <motion.div variants={fadeIn(0)} className="text-center mb-12">
          <h2 className="text-4xl font-bold text-[#2e2e2e]">Need Help?</h2>
          <p className="mt-3 text-[#555] max-w-2xl mx-auto">
            Facing a problem with your order, payment, or just want to share
            feedback? We’re always here to help you out!
          </p>
        </motion.div>

        {/* Grid Layout */}
        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Info */}
          <motion.div
            variants={fadeIn(0.2)}
            className="space-y-6 bg-white p-6 rounded-sm shadow-sm border border-[#eee]"
          >
            <div>
              <h4 className="text-lg font-semibold mb-1 flex items-center gap-1"> <MdLocationPin/> Our Location</h4>
              <p className="text-[#444]">
                102 Bean Street, Navrangpura, Ahmedabad, India
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-1 flex items-center gap-1"> <IoMdMail/> Email</h4>
              <p className="text-[#444]">support@brewblend.com</p>
              <p className="text-sm text-[#777] mt-1">
                (We reply within 24 hours)
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-2 flex items-center gap-1"> <PiMapPinArea/> Find Us</h4>
              <iframe
                title="Google Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3672.0321347180716!2d72.54384731436764!3d23.041597084947927!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e84fda3efbdfb%3A0x94e9c993166f0e0c!2sNavrangpura%2C%20Ahmedabad%2C%20Gujarat!5e0!3m2!1sen!2sin!4v1617176762730!5m2!1sen!2sin"
                width="100%"
                height="270"
                className="rounded-sm border border-[#ddd]"
                loading="lazy"
              ></iframe>
              <p className="text-sm text-center mt-8 text-[#777]">
                Visit here anytime
              </p>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.form
            variants={fadeIn(0.3)}
            className="bg-white shadow-md border border-[#ddd] p-6 rounded-sm space-y-5"
          >
            <h3 className="text-xl font-semibold text-[#2e2e2e] mb-3">
             Send Us a Message
            </h3>

            <div>
              <label className="block mb-1 text-sm font-medium text-[#2e2e2e]">
                Name
              </label>
              <input
                type="text"
                placeholder="Your full name"
                className="w-full px-4 py-2 border border-[#ccc] rounded-sm focus:ring-2 focus:ring-orange-400 outline-none"
              />
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-[#2e2e2e]">
                Email
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full px-4 py-2 border border-[#ccc] rounded-sm focus:ring-2 focus:ring-orange-400 outline-none"
              />
            </div>

            {/* Complaint Type */}
            <div>
              <label className="block mb-1 text-sm font-medium text-[#2e2e2e]">
                Type of Query
              </label>
              <select className="w-full px-4 py-2 border border-[#ccc] rounded-sm focus:ring-2 focus:ring-orange-400 outline-none bg-white">
                <option value="">Select a category</option>
                <option>Order not delivered</option>
                <option>Payment / Transaction issue</option>
                <option>Wrong item received</option>
                <option>Account / Login issue</option>
                <option>Feedback or Suggestion</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-[#2e2e2e]">
                Message
              </label>
              <textarea
                rows="4"
                placeholder="Please describe your issue or feedback..."
                className="w-full px-4 py-2 border border-[#ccc] rounded-sm focus:ring-2 focus:ring-orange-400 outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 px-4 bg-gray-900 text-white font-semibold rounded-sm hover:bg-gray-950 transition"
            >
              Send Message
            </button>

            <p className="text-sm text-[#666] text-center">
               Our support team will get back to you within 24 hours.
            </p>
          </motion.form>
        </div>
      </div>
    </motion.section>
  );
};

export default Contact;
