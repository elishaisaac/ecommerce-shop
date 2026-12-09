import express from "express"
import rateLimit from "express-rate-limit"
import { storeProductById, storeProducts } from "../../controller/store/StoreProductController.js"
import { checkoutOptions, placeOrder, trackOrder } from "../../controller/store/StoreOrderController.js"

const storeRouter = express.Router()

const trackLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: true, message: "Too many attempts. Please try again later." }
})

storeRouter.get("/products", storeProducts)
storeRouter.get("/products/:id", storeProductById)

storeRouter.get("/checkout-options", checkoutOptions)
storeRouter.post("/orders", placeOrder)

storeRouter.post("/track", trackLimiter, trackOrder)

export default storeRouter