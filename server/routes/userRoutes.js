import upload from "../middlewares/upload.js";
import { signUp, signIn, profile, editProfile, signOut } from "../controllers/userController.js";
import express from 'express'
import { isAuth } from "../middlewares/isAuth.js";
const router = express.Router()

router.post("/signup", upload.single("profilePic"), signUp)
router.post("/signin", signIn)
router.get("/profile/:id", isAuth, profile)
router.put("/profile/edit/:id", isAuth, editProfile)
router.post("/signout", isAuth, signOut);


export default router;