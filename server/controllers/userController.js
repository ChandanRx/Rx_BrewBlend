import User from "../models/userModel.js";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import Order from "../models/orderModel.js";
import Payment from "../models/paymentModel.js";


export const createDefaultAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword) return;

    const adminExists = await User.findOne({ role: "admin" });
    if (!adminExists) {
      const hashedPassword = await bcryptjs.hash(adminPassword, 10);
      await User.create({
        username: "Main Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
      });
      console.log(`✅ Default admin created: ${adminEmail}`);
    }
  } catch (err) {
    console.error("Error creating admin:", err);
  }
};

export const createDefaultDemoUser = async () => {
  try {
    const demoExists = await User.findOne({ email: "demo@brewblend.com" });
    if (!demoExists) {
      const hashedPassword = await bcryptjs.hash("demo123", 10);
      await User.create({
        username: "Demo User",
        email: "demo@brewblend.com",
        password: hashedPassword,
        role: "user",
      });
      console.log("✅ Default demo user created: demo@brewblend.com / demo123");
    }
  } catch (err) {
    console.error("Error creating demo user:", err);
  }
};

export const signUp = async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists!" });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);

    const newUser = new User({
      username,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: newUser,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Registration failed" });
  }
};

export const signIn = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User does not exist" });
    }

    const isMatch = await bcryptjs.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }


    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Login failed" });
  }
};

export const profile = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Fetch related data
    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });
    const payments = await Payment.find({ user: userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      user,
      orders,
      payments,
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching profile",
    });
  }
};

export const editProfile = async (req, res) => {
  try {
    const id = req.params.id;
    const userProfile = await User.findByIdAndUpdate(id, req.body, { new: true }).select("-password");

    if (!userProfile) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: userProfile,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const addAddress = async (req, res) => {
  try {
    const { label = "Home", name, phone, street, city, pin } = req.body;
    if (!name || !phone || !street || !city || !pin) {
      return res.status(400).json({ success: false, message: "All address fields are required" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.addresses.push({ label, name, phone, street, city, pin });
    await user.save();

    res.status(201).json({
      success: true,
      message: "Address saved successfully",
      addresses: user.addresses,
    });
  } catch (error) {
    console.error("Add address error:", error);
    res.status(500).json({ success: false, message: "Failed to save address" });
  }
};

export const deleteAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.addresses = user.addresses.filter((a) => a._id.toString() !== addressId);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Address removed",
      addresses: user.addresses,
    });
  } catch (error) {
    console.error("Delete address error:", error);
    res.status(500).json({ success: false, message: "Failed to delete address" });
  }
};


export const signOut = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
    });
    res.status(200).json({ success: true, message: "Signed out successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};
