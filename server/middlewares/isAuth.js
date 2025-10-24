import jwt from 'jsonwebtoken'
import User from "../models/userModel.js";

export const isAuth = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "No token, authorization denied" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // decoded should have: { id: user._id }
    console.log(decoded);
    
    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User not found for this token" });
    }

    console.log(user);
    

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth Error:", error.message);
    res
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
  }
};




export const adminOnly = (req, res, next) => {
    try {
        if (req.user.role != "admin") {
            console.log(req.user);
            return res.status(404).json({ message: "access denied" })
        }
        next()
    } catch (error) {
        console.log(error);

    }
}


