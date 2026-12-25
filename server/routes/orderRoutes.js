import express from "express";
import {
  assignDeliveryPartner,
  createOrder,
  getAllOrders,
  getOrdersByUserId,
  getUserOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { adminOnly, isAuth } from "../middlewares/isAuth.js";

const router = express.Router();

router.post("/create", isAuth, createOrder);
router.get("/", isAuth ,adminOnly, getUserOrders);
router.get("/user/:userId", isAuth, getOrdersByUserId);

router.get("/all" , isAuth , adminOnly, getAllOrders);
router.put("/status/:orderId" , isAuth, adminOnly, updateOrderStatus);
router.put("/delivery/:orderId", isAuth, adminOnly, assignDeliveryPartner);

export default router;
