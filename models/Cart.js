const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: [true, "User name is required"],
        trim: true
    },
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: [true, "Product ID is required"]
    },
    quantity: {
        type: Number,
        required: [true, "Quantity is required"],
        min: [1, "Quantity must be greater than zero"],
        validate: {
            validator: (value) => typeof value === "number" && Number.isInteger(value) && value > 0,
            message: "Quantity must be an integer greater than zero"
        }
    },
    addedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Cart", cartSchema);
