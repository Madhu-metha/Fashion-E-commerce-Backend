import mongoose, { Schema, Document } from "mongoose";

export interface IProduct extends Document {
    name: string;
    price: number;
    category: string;
    subcategory: string;
    description?: string;
    image?: string;
    inStock: boolean;
}

const productSchema = new Schema<IProduct>(
    {
        name: { type: String, required: true },
        price: { type: Number, required: true },
        category: { type: String, required: true },
        subcategory: { type: String, required: true },
        description: { type: String },
        image: { type: String },
        inStock: { type: Boolean, default: true },
    },
    { timestamps: true }
);

const Product = mongoose.model<IProduct>("Product", productSchema);

export default Product;
