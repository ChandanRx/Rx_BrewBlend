import express from "express";
import {
  createPayment,
  createRazorpayOrder,
  getAllPayments,
  getPaymentsByUserId,
  getUserPayments,
  verifyRazorpayPayment,
} from "../controllers/paymentController.js";
import { adminOnly, isAuth } from "../middlewares/isAuth.js";

const router = express.Router();

router.post("/", isAuth, createPayment);
router.post("/create-order", isAuth, createRazorpayOrder);
router.post("/verify", isAuth, verifyRazorpayPayment);
router.get("/", isAuth, getUserPayments);
router.get("/user/:userId", isAuth, getPaymentsByUserId); 
router.get("/all" , isAuth, adminOnly, getAllPayments);

export default router;
