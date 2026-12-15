const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

/**
 * Validate product fields for creation or update.
 * Returns an error message string if invalid, or null if valid.
 */
function validateProductInput(body, isUpdate = false) {
    const { productName, category, price, stock } = body;

    if (!isUpdate || productName !== undefined) {
        if (typeof productName !== "string" || productName.trim() === "") {
            return "Product name is mandatory";
        }
    }

    if (!isUpdate || category !== undefined) {
        if (typeof category !== "string" || category.trim() === "") {
            return "Category is mandatory";
        }
    }

    if (!isUpdate || price !== undefined) {
        if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
            return "Price must be a number greater than zero";
        }
    }

    if (stock !== undefined) {
        if (typeof stock !== "number" || !Number.isFinite(stock) || stock < 0) {
            return "Stock cannot be negative";
        }
    }

    return null;
}

// POST /api/products - Add a new product
router.post("/", async (req, res) => {
    try {
        const body = req.body || {};
        const validationError = validateProductInput(body, false);
        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        const product = await Product.create({
            productName: body.productName.trim(),
            category: body.category.trim(),
            price: body.price,
            stock: body.stock !== undefined ? body.stock : 0,
            description: typeof body.description === "string" ? body.description.trim() : ""
        });

        res.status(201).json({
            message: "Product created successfully",
            product
        });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// GET /api/products - Retrieve all products
router.get("/", async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.status(200).json(products);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/products/:id - Retrieve product by ID
router.get("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid product ID" });
        }

        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json(product);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/products/:id - Update product details
router.put("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid product ID" });
        }

        const body = req.body || {};
        const updates = {};
        if (body.productName !== undefined) updates.productName = body.productName;
        if (body.category !== undefined) updates.category = body.category;
        if (body.price !== undefined) updates.price = body.price;
        if (body.stock !== undefined) updates.stock = body.stock;
        if (body.description !== undefined) updates.description = body.description;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: "No valid fields provided for update" });
        }

        const validationError = validateProductInput(updates, true);
        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            updates,
            { returnDocument: "after", runValidators: true }
        );

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json({
            message: "Product updated successfully",
            product
        });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE /api/products/:id - Delete a product
router.delete("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid product ID" });
        }

        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json({
            message: "Product deleted successfully"
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
