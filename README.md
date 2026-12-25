# ☕ BrewBlend Coffee Shop

A modern, full-stack café ordering & management web application with a Zomato-style guest browsing & cart flow, **Razorpay** online checkout, saved delivery addresses, **Leaflet** live order tracking, and a complete **Admin Dashboard**.

---

## 🌟 Key Features

- **Zomato-Style Guest Flow:** Browse Home, Menu (`Coffee`, `Tea`, `Bakery`), and add/manage items in Cart without logging in — guest cart automatically syncs to the user's account upon Sign In.
- **Authentication & Role-Based Access:** JWT-based Sign Up / Sign In (with password visibility toggle, demo user hint, and `AdminRoute` / `UserRoute` guards).
- **Smart Checkout & Razorpay Integration:**
  - 2-column checkout with item summary, GST (18%), and delivery fee breakdown.
  - **Pay Online (Razorpay)** with HMAC-SHA256 backend signature verification, plus **Cash on Delivery (COD)**.
  - **Saved Addresses** popup modal synced to User Profile + **Current Location Detector** (Geolocation + OpenStreetMap Nominatim) + City/Pin Code dropdowns.
- **Live Map Order Tracker:** Interactive **Leaflet** map showing BrewBlend Kitchen, delivery route, moving rider marker, live ETA/distance, 4-step status progress, and assigned delivery partner contact details.
- **Admin Dashboard (`/dashboard`):**
  - KPI cards (Total Revenue, Today's Revenue, Total Orders, Total Payments) & collapsible **Recharts** analytics.
  - Product management (Add, Edit modal, Delete, Category filter).
  - Orders management with live search, status filter pills, status updates, and **Delivery Boy assignment**.
  - Payments ledger with amount breakdown and Razorpay Payment/Order IDs.

---

## 🛠 Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite, Tailwind CSS, Framer Motion, React Router, Leaflet, Recharts, Sonner |
| **Backend** | Node.js, Express 5, MongoDB (Mongoose), JWT, Bcryptjs, Multer, Cloudinary, Razorpay |
| **Maps & Geo** | Leaflet + OpenStreetMap / Nominatim Reverse Geocoding |

---

## 📸 Screenshots

### Customer Experience
| Home Page | Menu Page |
| :---: | :---: |
| ![Home Page](./screenshots/home.png) | ![Menu Page](./screenshots/menu.png) |

| Sign In | Cart |
| :---: | :---: |
| ![Sign In Page](./screenshots/signin.png) | ![Cart Page](./screenshots/cart.png) |

---

### Admin Dashboard
| KPIs, Analytics & Manage Products |
| :---: |
| ![Admin Dashboard Overview](./screenshots/dashboard-top.png) |

| Recent Orders & Delivery Boy Assignment | Payments & Razorpay IDs |
| :---: | :---: |
| ![Admin Orders Table](./screenshots/dashboard-orders.png) | ![Admin Payments Table](./screenshots/dashboard-payments.png) |

---

## 🚀 Local Setup

1. **Install dependencies:**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

2. **Configure environment variables:**
   - `server/.env`: `PORT`, `MONGO_URL`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `CLIENT_URL`
   - `client/.env`: `VITE_API_URL`, `VITE_RAZORPAY_KEY_ID`

3. **Run both servers:**
   ```bash
   # Terminal 1 (Backend)
   cd server && npm start

   # Terminal 2 (Frontend)
   cd client && npm run dev -- --port 5173 --strictPort
   ```
