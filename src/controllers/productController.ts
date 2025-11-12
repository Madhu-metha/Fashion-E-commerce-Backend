import { Request, Response } from "express";
import Product from "../models/productModel";

// Create Product
export const createProduct = async (req: Request, res: Response) => {
    try {
        console.log("Incoming Product Data:", req.body);

        const { name, price, category, subcategory, description, image, inStock } = req.body;

        // Basic validation before inserting into DB
        if (!name || !price || !category || !subcategory) {
            return res.status(400).json({
                message: "Please provide name, price, category and subcategory fields.",
            });
        }

        const product = await Product.create({
            name,
            price,
            category: category.toLowerCase(),
            subcategory: subcategory.toLowerCase(),
            description,
            image,
            inStock,
        });

        res.status(201).json({
            message: "Product created successfully",
            product,
        });
    } catch (error: any) {
        console.error("Error while creating product:", error);
        res.status(500).json({
            message: "Error creating product",
            error: error.message || error,
        });
    }
};

// Get Products (with optional category filter)
export const getProducts = async (req: Request, res: Response) => {
    try {
        const categoryParam = req.query.category;
        const subcategoryParam = req.query.subcategory;

        // Type guard: ensure it’s a string
        const category =
            typeof categoryParam === "string" ? categoryParam.toLowerCase() : null;
        const subcategory =
            typeof subcategoryParam === "string" ? subcategoryParam.toLowerCase() : null;

        // Build filter object
        const filter: any = {};
        if (category) filter.category = category;
        if (subcategory) filter.subcategory = subcategory;

        const products = await Product.find(filter);
        res.status(200).json(products);
    } catch (error: any) {
        console.error("Error fetching products:", error);
        res.status(500).json({
            message: "Error fetching products",
            error: error.message || error,
        });
    }
};

// Get Product by ID
export const getProductById = async (req: Request, res: Response) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json(product);
    } catch (error: any) {
        console.error("Error fetching product by ID:", error);
        res.status(500).json({
            message: "Error fetching product",
            error: error.message || error,
        });
    }
};

// Update Product
export const updateProduct = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true, // Return updated version
            runValidators: true, // Validate before saving
        });

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json({
            message: "Product updated successfully",
            product,
        });
    } catch (error: any) {
        console.error("Error updating product:", error);
        res.status(500).json({
            message: "Error updating product",
            error: error.message || error,
        });
    }
};

// Delete Product
export const deleteProduct = async (req: Request, res: Response) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json({
            message: "Product deleted successfully",
        });
    } catch (error: any) {
        console.error("Error deleting product:", error);
        res.status(500).json({
            message: "Error deleting product",
            error: error.message || error,
        });
    }
};
