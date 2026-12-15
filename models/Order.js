const mongoose = require("mongoose");

const VALID_ORDER_STATUSES = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
];

const orderSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: [true, "User name is required"],
        trim: true
    },
    products: [
        {
            productId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product",
                required: [true, "Product ID is required"]
            },
            quantity: {
                type: Number,
                required: [true, "Quantity is required"],
                min: [1, "Quantity must be greater than zero"]
            },
            price: {
                type: Number,
                required: true,
                min: 0
            }
        }
    ],
    totalAmount: {
        type: Number,
        required: [true, "Total amount is required"],
        min: 0
    },
    orderStatus: {
        type: String,
        enum: {
            values: VALID_ORDER_STATUSES,
            message: `orderStatus must be one of: ${VALID_ORDER_STATUSES.join(", ")}`
        },
        default: "Pending"
    },
    orderDate: {
        type: Date,
        default: Date.now
    }
});

orderSchema.statics.VALID_ORDER_STATUSES = VALID_ORDER_STATUSES;

module.exports = mongoose.model("Order", orderSchema);
