import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { FaPhoneAlt, FaMotorcycle, FaCheckCircle, FaTimes, FaStar } from "react-icons/fa";

const CITY_COORDS = {
  Ahmedabad: [23.0225, 72.5714],
  Surat: [21.1702, 72.8311],
  Vadodara: [22.3072, 73.1812],
  Rajkot: [22.3039, 70.8022],
  Gandhinagar: [23.2156, 72.6369],
  Mumbai: [19.076, 72.8777],
  Pune: [18.5204, 73.8567],
  Delhi: [28.6139, 77.209],
  Bengaluru: [12.9716, 77.5946],
};

const RIDER_INFO = {
  name: "Rahul Sharma",
  phone: "+91 98765 43210",
  vehicle: "GJ-01-BB-4821",
  rating: "4.9",
};

const STEPS = [
  "Order Confirmed",
  "Preparing at BrewBlend",
  "Out for Delivery",
  "Delivered",
];

const buildRoutePoints = ([lat, lng]) => {
  const store = [lat - 0.018, lng - 0.022];
  const customer = [lat, lng];
  const waypoints = [
    store,
    [lat - 0.014, lng - 0.016],
    [lat - 0.01, lng - 0.012],
    [lat - 0.006, lng - 0.007],
    [lat - 0.003, lng - 0.003],
    customer,
  ];
  return { store, customer, waypoints };
};

const makeBadgeIcon = (emoji, bg) =>
  L.divIcon({
    className: "",
    html: `<div style="width:34px;height:34px;background:${bg};color:#fff;display:flex;align-items:center;justify-content:center;font-size:17px;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35);">${emoji}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });

const OrderTrackerModal = ({ isOpen, address, onClose }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const riderMarkerRef = useRef(null);
  const [stepIndex, setStepIndex] = useState(0);

  const baseCoords = CITY_COORDS[address?.city] || [23.0225, 72.5714];
  const { store, customer, waypoints } = buildRoutePoints(baseCoords);

  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    setStepIndex(0);

    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      attributionControl: false,
    });
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    const routeLine = L.polyline(waypoints, {
      color: "#2e2e2e",
      weight: 4,
      dashArray: "8, 6",
    }).addTo(map);

    L.marker(store, { icon: makeBadgeIcon("☕", "#2e2e2e") })
      .addTo(map)
      .bindPopup("<b>BrewBlend Kitchen</b><br/>Order preparing");

    L.marker(customer, { icon: makeBadgeIcon("🏠", "#15803d") })
      .addTo(map)
      .bindPopup(`<b>${address?.name || "Delivery Location"}</b><br/>${address?.street || ""}`);

    const riderMarker = L.marker(waypoints[0], {
      icon: makeBadgeIcon("🛵", "#b91c1c"),
    })
      .addTo(map)
      .bindPopup(`<b>${RIDER_INFO.name}</b><br/>${RIDER_INFO.phone}`);
    riderMarkerRef.current = riderMarker;

    map.fitBounds(routeLine.getBounds(), { padding: [35, 35] });

    // Simulate live rider movement along the route
    let idx = 0;
    const interval = setInterval(() => {
      idx += 1;
      if (idx < waypoints.length) {
        riderMarker.setLatLng(waypoints[idx]);
        if (idx === 1) setStepIndex(1);
        else if (idx >= 2 && idx < waypoints.length - 1) setStepIndex(2);
        else if (idx === waypoints.length - 1) setStepIndex(3);
      } else {
        clearInterval(interval);
      }
    }, 2200);

    return () => {
      clearInterval(interval);
      map.remove();
      mapRef.current = null;
    };
  }, [isOpen]);

  const progressPct = Math.round((stepIndex / (STEPS.length - 1)) * 100);
  const etaMins = Math.max(0, (STEPS.length - 1 - stepIndex) * 7);
  const distanceKm = Math.max(0, ((STEPS.length - 1 - stepIndex) * 1.1).toFixed(1));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-[60] px-4 py-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            className="bg-white w-full max-w-2xl border border-[#ccc] shadow-2xl rounded-none overflow-hidden text-[#2e2e2e] relative"
          >
            {/* Top Bar */}
            <div className="bg-[#2e2e2e] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <FaMotorcycle /> Live Order Tracking
                </h2>
                <p className="text-xs text-gray-300">
                  {stepIndex === 3
                    ? "Order Delivered! Enjoy your BrewBlend."
                    : `Arriving in ~${etaMins} mins • ${distanceKm} km away`}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-gray-300 hover:text-white text-lg"
                aria-label="Close tracker"
              >
                <FaTimes />
              </button>
            </div>

            {/* Live Map */}
            <div ref={mapContainerRef} className="w-full h-64 sm:h-72 bg-gray-200 z-0" />

            {/* Status Progress Bar */}
            <div className="px-5 pt-4 pb-3 border-t border-[#e5e5e5] bg-[#fafafa]">
              <div className="w-full h-1.5 bg-gray-200 mb-3">
                <div
                  className="h-full bg-[#2e2e2e] transition-all duration-700"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {STEPS.map((label, i) => (
                  <div key={label} className="flex flex-col items-center gap-1">
                    <FaCheckCircle
                      className={`text-sm ${
                        i <= stepIndex ? "text-green-700" : "text-gray-300"
                      }`}
                    />
                    <span
                      className={`text-[11px] leading-tight ${
                        i <= stepIndex ? "font-semibold text-[#2e2e2e]" : "text-gray-400"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Partner Details */}
            <div className="p-5 border-t border-[#e5e5e5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#2e2e2e] text-white flex items-center justify-center text-xl font-bold rounded-none">
                  RS
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm">{RIDER_INFO.name}</h4>
                    <span className="flex items-center gap-0.5 text-xs bg-green-100 text-green-800 px-1.5 py-0.5 font-semibold">
                      {RIDER_INFO.rating} <FaStar className="text-[10px]" />
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">
                    Delivery Partner • Vehicle: <span className="font-medium">{RIDER_INFO.vehicle}</span>
                  </p>
                  <p className="text-xs text-gray-500">
                    Delivering to: {address?.street}, {address?.city} - {address?.pin}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`tel:${RIDER_INFO.phone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-2 bg-[#2e2e2e] text-white text-xs sm:text-sm px-4 py-2.5 rounded-none hover:bg-[#444] transition"
                >
                  <FaPhoneAlt /> {RIDER_INFO.phone}
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="border border-[#2e2e2e] text-[#2e2e2e] text-xs sm:text-sm px-4 py-2.5 rounded-none hover:bg-gray-100 transition"
                >
                  My Orders
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OrderTrackerModal;
