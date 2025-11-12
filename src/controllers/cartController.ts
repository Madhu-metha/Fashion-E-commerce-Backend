import { Request, Response } from "express";

import Cart from "../models/cartModel";
import Product from "../models/productModel";
import { IProduct } from "../models/productModel";

// Add to Cart
export const addToCart = async (req: Request, res: Response) => {
    try {
        const { productId, quantity } = req.body;
        const user = (req as any).user;

        if (!user || !user._id) {
            return res.status(401).json({ message: "Unauthorized: user not found in request" });
        }

        // Validate input
        if (!productId || quantity === undefined) {
            return res.status(400).json({ message: "Product ID and quantity are required" });
        }

        // Check if product exists
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        // Find cart item if exists
        let cartItem = await Cart.findOne({ user: user._id, productId });

        if (cartItem) {
            // Update quantity if exists
            cartItem.quantity += Number(quantity);
            await cartItem.save();
        } else {
            // Create new cart item
            cartItem = new Cart({
                user: user._id,
                productId,
                quantity: Number(quantity),
            });
            await cartItem.save();
        }

        res.status(201).json({ message: "Item added to cart successfully", cartItem });
    } catch (error: any) {
        console.error("Error adding to cart:", error.message);
        res.status(500).json({ message: "Failed to add to cart", error: error.message });
    }
};

// Get All Cart Items
export const getCartItems = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;

        if (!user || !user._id) {
            return res.status(401).json({ message: "Unauthorized: user not found in request" });
        }

        const cartItems = await Cart.find({ user: user._id }).populate("productId");

        res.status(200).json(cartItems);
    } catch (error: any) {
        console.error("Error fetching cart items:", error.message);
        res.status(500).json({ message: "Failed to fetch cart items", error: error.message });
    }
};

// Update Cart Item
export const updateCartItem = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;
        const user = (req as any).user;

        if (!user || !user._id) {
            return res.status(401).json({ message: "Unauthorized: user not found in request" });
        }

        if (quantity === undefined || isNaN(Number(quantity))) {
            return res.status(400).json({ message: "Valid quantity is required" });
        }

        // Find and update cart item
        const cartItem = await Cart.findOneAndUpdate(
            { _id: id, user: user._id },
            { $set: { quantity: Number(quantity) } },
            { new: true }
        ).populate("productId");

        if (!cartItem) {
            return res.status(404).json({ message: "Cart item not found" });
        }

        res.status(200).json({
            message: "Cart item updated successfully",
            cartItem,
        });
    } catch (error: any) {
        console.error("Error updating cart item:", error.message);
        res.status(500).json({ message: "Failed to update cart item", error: error.message });
    }
};

// Remove Cart Item
export const removeCartItem = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const user = (req as any).user;

        if (!user || !user._id) {
            return res.status(401).json({ message: "Unauthorized: user not found in request" });
        }

        const cartItem = await Cart.findOneAndDelete({ _id: id, user: user._id });
        if (!cartItem) {
            return res.status(404).json({ message: "Cart item not found" });
        }

        res.status(200).json({ message: "Cart item deleted successfully" });
    } catch (error: any) {
        console.error("Error deleting cart item:", error.message);
        res.status(500).json({ message: "Failed to delete cart item", error: error.message });
    }
};

// Get Cart Summary (Total Quantity & Price)
export const getCartSummary = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;

        const cartItems = await Cart.find({ user: user._id }).populate("productId");

        if (!cartItems.length) {
            return res.status(200).json({
                totalQuantity: 0,
                totalPrice: 0,
                items: []
            });
        }

        const summary = cartItems.reduce(
            (acc, item) => {
                const product = item.productId as unknown as IProduct;
                const price = typeof product === "object" && "price" in product ? (product.price as number) : 0;

                acc.totalQuantity += item.quantity;
                acc.totalPrice += price * item.quantity;
                return acc;
            },
            { totalQuantity: 0, totalPrice: 0 }
        );

        res.status(200).json({
            message: "Cart summary fetched successfully",
            totalQuantity: summary.totalQuantity,
            totalPrice: summary.totalPrice,
            cartItems,
        });
    } catch (error: any) {
        console.error("Error fetching cart summary:", error.message);
        res.status(500).json({
            message: "Failed to fetch cart summary",
            error: error.message
        });
    }
};
