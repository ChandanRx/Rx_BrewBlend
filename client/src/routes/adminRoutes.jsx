import { Navigate } from "react-router-dom";
import { decodeJwt } from "jose";

const AdminRoute = ({ children }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/signin" replace />;
  }

  try {
    const decoded = decodeJwt(token);
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("authChanged"));
      return <Navigate to="/signin" replace />;
    }

    if (decoded.role === "admin") {
      return children; 
    } else {
      return <Navigate to="/" replace />; 
    }
  } catch (error) {
    console.error("Invalid token:", error);
    return <Navigate to="/signin" replace />;
  }
};

export default AdminRoute;
