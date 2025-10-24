import express from "express";
import { isAuth } from "../middlewares/isAuth.js";
import { addToCart, removeFromCart, getCartByUser, clearCart } from "../controllers/cartController.js";

const router = express.Router();

router.post("/add", isAuth, addToCart);
router.delete("/remove/:itemId", isAuth, removeFromCart);
router.get("/", isAuth, getCartByUser);
router.delete("/clear", isAuth, clearCart); 


export default router;