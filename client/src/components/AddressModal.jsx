import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaMapMarkerAlt, FaTimes } from "react-icons/fa";
import { toast } from "sonner";
import { API_URL } from "../config/api";
import { CITY_PINCODES, detectBrowserAddress } from "../config/addressData";

const AddressModal = ({ isOpen, onClose, onSaved }) => {
  const [form, setForm] = useState({
    label: "Home",
    name: "",
    phone: "",
    street: "",
    city: "",
    pin: "",
  });
  const [saving, setSaving] = useState(false);
  const [detecting, setDetecting] = useState(false);

  const handleCityChange = (selectedCity) => {
    const pins = CITY_PINCODES[selectedCity] || [];
    setForm((prev) => ({ ...prev, city: selectedCity, pin: pins[0] || "" }));
  };

  const handleDetectLocation = async () => {
    setDetecting(true);
    try {
      const detected = await detectBrowserAddress();
      setForm((prev) => ({
        ...prev,
        street: detected.street || prev.street,
        city: detected.city || prev.city,
        pin: detected.pin || prev.pin,
      }));
      toast.success("Current location detected!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDetecting(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.street.trim() || !form.city.trim()) {
      toast.error("Please fill in all address fields");
      return;
    }
    if (!/^\d{10}$/.test(form.phone)) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }
    if (!/^\d{6}$/.test(form.pin)) {
      toast.error("Please enter a valid 6-digit PIN code");
      return;
    }

    const token = localStorage.getItem("token");
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/user/addresses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save address");
      }

      toast.success("Address saved to profile!");
      const latest = data.addresses[data.addresses.length - 1];
      onSaved(data.addresses, latest);
      setForm({ label: "Home", name: "", phone: "", street: "", city: "", pin: "" });
      onClose();
    } catch (err) {
      toast.error(err.message || "Failed to save address");
    } finally {
      setSaving(false);
    }
  };

  const cityOptions =
    form.city && !CITY_PINCODES[form.city]
      ? [form.city, ...Object.keys(CITY_PINCODES)]
      : Object.keys(CITY_PINCODES);

  const pinOptions = Array.from(
    new Set([...(form.pin ? [form.pin] : []), ...(CITY_PINCODES[form.city] || [])])
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            className="bg-white w-full max-w-md rounded-none shadow-2xl p-6 text-[#2e2e2e] relative"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-500 hover:text-black"
            >
              <FaTimes />
            </button>

            <h3 className="text-xl font-bold mb-4">Add New Address</h3>

            <form onSubmit={handleSave} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-2">
                  {["Home", "Work", "Other"].map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setForm({ ...form, label: lbl })}
                      className={`px-3 py-1 text-xs rounded-none border transition ${
                        form.label === lbl
                          ? "bg-[#2e2e2e] text-white border-[#2e2e2e]"
                          : "border-gray-300 text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={detecting}
                  className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-none border border-[#2e2e2e] hover:bg-gray-100 transition disabled:opacity-50"
                >
                  <FaMapMarkerAlt />
                  {detecting ? "Detecting..." : "Current Location"}
                </button>
              </div>

              <input
                type="text"
                placeholder="Full Name"
                className="w-full px-3 py-2 border border-[#ccc] rounded-none text-sm"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <input
                type="tel"
                placeholder="10-digit Phone Number"
                maxLength={10}
                className="w-full px-3 py-2 border border-[#ccc] rounded-none text-sm"
                value={form.phone}
                onChange={(e) =>
                  setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })
                }
              />

              <input
                type="text"
                placeholder="Street Address / House No."
                className="w-full px-3 py-2 border border-[#ccc] rounded-none text-sm"
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
              />

              <div className="grid grid-cols-2 gap-3">
                <select
                  className="w-full px-3 py-2 border border-[#ccc] rounded-none text-sm bg-white"
                  value={form.city}
                  onChange={(e) => handleCityChange(e.target.value)}
                >
                  <option value="">Select City</option>
                  {cityOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <select
                  className="w-full px-3 py-2 border border-[#ccc] rounded-none text-sm bg-white disabled:bg-gray-100 disabled:text-gray-400"
                  value={form.pin}
                  disabled={!form.city}
                  onChange={(e) => setForm({ ...form, pin: e.target.value })}
                >
                  <option value="">
                    {form.city ? "Select Pin Code" : "City first"}
                  </option>
                  {pinOptions.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-[#2e2e2e] text-white py-2.5 rounded-none font-medium hover:bg-[#444] transition disabled:opacity-50 mt-2"
              >
                {saving ? "Saving..." : "Save Address"}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AddressModal;
