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

// ✅ Dynamic auth guard for checkout/account routes
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/signin" state={{ from: "/cart/payment" }} replace />;
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      // ✅ Public routes (browsing menu, about, contact, auth)
      { path: "/", element: <Home /> },
      { path: "/signin", element: <SignIn /> },
      { path: "/signup", element: <Signup /> },
      { path: "/menu", element: <Menu /> },
      { path: "/menu/tea", element: <TeaPage /> },
      { path: "/menu/coffee", element: <CoffeePage /> },
      { path: "/menu/bakery", element: <BakeryPage /> },
      { path: "/about", element: <About /> },
      { path: "/contact", element: <Contact /> },
      { path: "/auth", element: <Auth /> },

      // ✅ Protected routes (account & ordering)
      {
        path: "/profile",
        element: (
          <UserRoute>
            <Profile />
          </UserRoute>
        ),
      },
      {
        path: "/cart",
        element: <Cart />,
      },
      {
        path: "/cart/payment",
        element: (
          <ProtectedRoute>
            <Payment />
          </ProtectedRoute>
        ),
      },
      {
        path: "/dashboard",
        element: (
          <AdminRoute>
            <Dashboard />
          </AdminRoute>
        ),
      },

      // ✅ Catch-all route (redirect unknown URLs to Home)
      { path: "*", element: <Navigate to="/" /> },
    ],
  },
]);

export default router;
