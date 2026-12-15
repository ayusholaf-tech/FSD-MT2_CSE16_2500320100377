const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

const router = express.Router();

// POST /api/cart - Add a product to cart
router.post("/", async (req, res) => {
    try {
        const body = req.body || {};
        const { userName, productId } = body;
        const quantity = body.quantity === undefined ? 1 : body.quantity;

        if (typeof userName !== "string" || userName.trim() === "") {
            return res.status(400).json({ message: "userName is required" });
        }

        if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: "Valid productId is required" });
        }

        if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({ message: "Quantity must be an integer greater than zero" });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        const trimmedUser = userName.trim();
        let cartItem = await Cart.findOne({ userName: trimmedUser, productId });

        if (cartItem) {
            cartItem.quantity += quantity;
            await cartItem.save();
            await cartItem.populate("productId");

            return res.status(200).json({
                message: "Cart item quantity updated",
                cartItem
            });
        }

        cartItem = await Cart.create({
            userName: trimmedUser,
            productId,
            quantity
        });
        await cartItem.populate("productId");

        res.status(201).json({
            message: "Product added to cart",
            cartItem
        });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// GET /api/cart/:userName - Retrieve cart items of a user
router.get("/:userName", async (req, res) => {
    try {
        const userName = req.params.userName ? req.params.userName.trim() : "";
        if (!userName) {
            return res.status(400).json({ message: "userName is required" });
        }

        const cartItems = await Cart.find({ userName })
            .populate("productId")
            .sort({ addedAt: -1 });

        if (cartItems.length === 0) {
            return res.status(404).json({ message: "Cart not found for this user" });
        }

        res.status(200).json({
            userName,
            count: cartItems.length,
            items: cartItems
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/cart/:id - Update product quantity in cart
router.put("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid cart item ID" });
        }

        const body = req.body || {};
        const { quantity } = body;

        if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({ message: "Quantity must be an integer greater than zero" });
        }

        const cartItem = await Cart.findByIdAndUpdate(
            req.params.id,
            { quantity },
            { returnDocument: "after", runValidators: true }
        ).populate("productId");

        if (!cartItem) {
            return res.status(404).json({ message: "Cart item not found" });
        }

        res.status(200).json({
            message: "Cart item updated successfully",
            cartItem
        });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE /api/cart/:id - Remove an item from cart
router.delete("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid cart item ID" });
        }

        const cartItem = await Cart.findByIdAndDelete(req.params.id);
        if (!cartItem) {
            return res.status(404).json({ message: "Cart item not found" });
        }

        res.status(200).json({
            message: "Item removed from cart"
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
