const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");

const router = express.Router();
const VALID_ORDER_STATUSES = Order.VALID_ORDER_STATUSES;

// POST /api/orders - Place a new order
router.post("/", async (req, res) => {
    try {
        const body = req.body || {};
        const { userName, products } = body;

        if (typeof userName !== "string" || userName.trim() === "") {
            return res.status(400).json({ message: "userName is required" });
        }

        if (!Array.isArray(products) || products.length === 0) {
            return res.status(400).json({ message: "At least one product is required in the order" });
        }

        // Validate each requested product and aggregate duplicate productIds
        const requestedByProduct = new Map();
        for (const item of products) {
            if (!item || !item.productId || !mongoose.Types.ObjectId.isValid(item.productId)) {
                return res.status(400).json({ message: "Each product must have a valid productId" });
            }

            if (typeof item.quantity !== "number" || !Number.isInteger(item.quantity) || item.quantity <= 0) {
                return res.status(400).json({ message: "Each product quantity must be an integer greater than zero" });
            }

            const key = String(item.productId);
            requestedByProduct.set(key, (requestedByProduct.get(key) || 0) + item.quantity);
        }

        // Verify product existence, stock availability, and calculate totalAmount
        let totalAmount = 0;
        const orderProducts = [];

        for (const [productId, quantity] of requestedByProduct.entries()) {
            const product = await Product.findById(productId);
            if (!product) {
                return res.status(404).json({ message: `Product not found: ${productId}` });
            }

            if (product.stock < quantity) {
                return res.status(400).json({
                    message: `Insufficient stock for ${product.productName}`
                });
            }

            totalAmount += product.price * quantity;
            orderProducts.push({
                productId: product._id,
                quantity,
                price: product.price
            });
        }

        totalAmount = Math.round(totalAmount * 100) / 100;

        // Reduce stock safely and roll back if any concurrent update fails
        const decremented = [];
        for (const item of orderProducts) {
            const updated = await Product.findOneAndUpdate(
                { _id: item.productId, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } }
            );

            if (!updated) {
                for (const prev of decremented) {
                    await Product.findByIdAndUpdate(prev.productId, {
                        $inc: { stock: prev.quantity }
                    });
                }
                return res.status(400).json({
                    message: `Insufficient stock for product ${item.productId}`
                });
            }

            decremented.push(item);
        }

        const order = await Order.create({
            userName: userName.trim(),
            products: orderProducts,
            totalAmount
        });
        await order.populate("products.productId");

        res.status(201).json({
            message: "Order placed successfully",
            order
        });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// GET /api/orders - Retrieve all orders
router.get("/", async (req, res) => {
    try {
        const filter = {};
        if (typeof req.query.userName === "string" && req.query.userName.trim() !== "") {
            filter.userName = req.query.userName.trim();
        }

        const orders = await Order.find(filter)
            .populate("products.productId")
            .sort({ orderDate: -1 });

        res.status(200).json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/orders/:id - Retrieve order by ID
router.get("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid order ID" });
        }

        const order = await Order.findById(req.params.id).populate("products.productId");
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.status(200).json(order);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/orders/:id/status - Update order status
router.put("/:id/status", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid order ID" });
        }

        const body = req.body || {};
        const { orderStatus } = body;

        if (typeof orderStatus !== "string" || !VALID_ORDER_STATUSES.includes(orderStatus)) {
            return res.status(400).json({
                message: `Invalid orderStatus. Allowed values: ${VALID_ORDER_STATUSES.join(", ")}`
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { orderStatus },
            { returnDocument: "after", runValidators: true }
        ).populate("products.productId");

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.status(200).json({
            message: "Order status updated successfully",
            order
        });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
