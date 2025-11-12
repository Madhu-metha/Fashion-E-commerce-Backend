import express from "express";
import {
    addToCart,
    getCartItems,
    updateCartItem,
    removeCartItem,
    getCartSummary,
} from "../controllers/cartController";

import { protect } from "../middleware/authMiddleware";

const router = express.Router();

router.post("/", protect, addToCart);
router.get("/", protect, getCartItems);
router.put("/:id", protect, updateCartItem);
router.delete("/:id", protect, removeCartItem);
router.get("/summary", protect, getCartSummary);


export default router;
