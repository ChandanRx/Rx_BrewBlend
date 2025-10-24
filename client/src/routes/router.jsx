import { createBrowserRouter, Navigate } from "react-router-dom";
import App from "../App";
import Home from "../pages/Home";
import Menu from "../pages/Menu";
import About from "../pages/About";
import Contact from "../pages/Contact";
import Cart from "../pages/Cart";
import Payment from "../components/Payment";
import Signup from "../components/SignUp";
import SignIn from "../components/SignIn";
import Auth from "../components/Auth";
import Profile from "../components/Profile";
import TeaPage from "../pages/TeaPage";
import CoffeePage from "../pages/CoffeePage";
import BakeryPage from "../pages/BakeryPage";
import Dashboard from "../components/Dashboard";
import AdminRoute from "./adminRoutes";
import UserRoute from "./userRoutes";

// ✅ Check if user is logged in
const isLoggedIn = () => localStorage.getItem("token");

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      // ✅ Public routes
      { path: "/", element: <Home /> },
      { path: "/signin", element: <SignIn /> },
      { path: "/signup", element: <Signup /> },

      // ✅ All other routes require login — if not logged in → redirect to Home
      {
        path: "/profile",
        element: isLoggedIn() ? (
          <UserRoute>
            <Profile />
          </UserRoute>
        ) : (
          <Navigate to="/" />
        ),
      },
      {
        path: "/cart",
        element: isLoggedIn() ? <Cart /> : <Navigate to="/" />,
      },
      {
        path: "/cart/payment",
        element: isLoggedIn() ? <Payment /> : <Navigate to="/" />,
      },
      {
        path: "/dashboard",
        element: isLoggedIn() ? (
          <AdminRoute>
            <Dashboard />
          </AdminRoute>
        ) : (
          <Navigate to="/" />
        ),
      },

      // ✅ Menu pages (protected)
      { path: "/menu", element: isLoggedIn() ? <Menu /> : <Navigate to="/signin" /> },
      {
        path: "/menu/tea",
        element: isLoggedIn() ? <TeaPage /> : <Navigate to="/" />,
      },
      {
        path: "/menu/coffee",
        element: isLoggedIn() ? <CoffeePage /> : <Navigate to="/" />,
      },
      {
        path: "/menu/bakery",
        element: isLoggedIn() ? <BakeryPage /> : <Navigate to="/" />,
      },

      // ✅ Other pages (protected)
      { path: "/about", element: isLoggedIn() ? <About /> : <Navigate to="/" /> },
      { path: "/contact", element: isLoggedIn() ? <Contact /> : <Navigate to="/" /> },
      { path: "/auth", element: isLoggedIn() ? <Auth /> : <Navigate to="/" /> },

      // ✅ Catch-all route (redirect unknown URLs to Home)
      { path: "*", element: <Navigate to="/" /> },
    ],
  },
]);

export default router;
