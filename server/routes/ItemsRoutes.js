import express from "express";
import { 
  addItem, 
  editItem, 
  removeItem, 
  getItems, 
  getItemById 
} from "../controllers/itemsController.js";
import { adminOnly, isAuth } from "../middlewares/isAuth.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

router.post("/add", isAuth, adminOnly, upload.single("photo"), addItem);
router.get("/", getItems);
router.get("/:id", getItemById);
router.put("/edit/:id", isAuth, adminOnly, upload.single("photo"), editItem);
router.delete("/remove/:id",isAuth, adminOnly, removeItem);

export default router;
