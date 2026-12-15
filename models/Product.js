const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    productName: {
        type: String,
        required: [true, "Product name is required"],
        trim: true
    },
    category: {
        type: String,
        required: [true, "Category is required"],
        trim: true
    },
    price: {
        type: Number,
        required: [true, "Price is required"],
        validate: {
            validator: (value) => typeof value === "number" && Number.isFinite(value) && value > 0,
            message: "Price must be greater than zero"
        }
    },
    stock: {
        type: Number,
        default: 0,
        min: [0, "Stock cannot be negative"],
        validate: {
            validator: (value) => typeof value === "number" && Number.isFinite(value) && value >= 0,
            message: "Stock cannot be negative"
        }
    },
    description: {
        type: String,
        trim: true,
        default: ""
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Product", productSchema);
