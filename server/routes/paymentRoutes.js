import express from "express";
import { createPayment, getAllPayments, getPaymentsByUserId, getUserPayments } from "../controllers/paymentController.js";
import { adminOnly, isAuth } from "../middlewares/isAuth.js";

const router = express.Router();

router.post("/", isAuth, createPayment);
router.get("/", isAuth, getUserPayments);
router.get("/user/:userId", isAuth, getPaymentsByUserId); 
router.get("/all" , isAuth, adminOnly, getAllPayments);

export default router;
