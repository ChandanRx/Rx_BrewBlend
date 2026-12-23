import dotenv from 'dotenv'
dotenv.config({ quiet: "true" })
import express from 'express'
import dbconnect from './config/db.js'
import userRouter from './routes/userRoutes.js'
import itemRouter from "./routes/ItemsRoutes.js"
import ordersRoutes from "./routes/orderRoutes.js";
import paymentsRoutes from "./routes/paymentRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import cookieParser from 'cookie-parser'
import cors from 'cors'

import { createDefaultAdmin, createDefaultDemoUser } from './controllers/userController.js'
const app = express()
let PORT = process.env.PORT || 7000;

app.use(express.json())
app.use(cookieParser());

app.use(cors({
    origin: [process.env.CLIENT_URL || "http://localhost:5173", "https://brewblend.vercel.app"],
    credentials: true
}))
app.use("/api/user", userRouter)
app.use("/api/item", itemRouter)
app.use("/api/payment", paymentsRoutes)
app.use("/api/orders", ordersRoutes)
app.use("/api/cart", cartRoutes)

dbconnect().then(() => {
    createDefaultAdmin()
    createDefaultDemoUser()
    app.listen(PORT, () => {
        console.log(`server is listening at http://localhost:${PORT}`);
    })
})