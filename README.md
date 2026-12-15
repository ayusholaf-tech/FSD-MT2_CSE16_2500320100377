# E-Commerce Product & Order Management REST API

A simple, beginner-friendly backend REST API for managing Products, Shopping Carts, and Orders built with Node.js, Express, MongoDB Atlas, and Mongoose.

---

## 1. Technology Stack

- **Node.js**
- **Express.js**
- **MongoDB Atlas**
- **Mongoose**
- **dotenv**

---

## 2. Project Structure

```text
FSD-MT2_CSE16_2500320100377/
├── config/
│   └── db.js
├── models/
│   ├── Product.js
│   ├── Cart.js
│   └── Order.js
├── routes/
│   ├── productRoutes.js
│   ├── cartRoutes.js
│   └── orderRoutes.js
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── postman_collection.json
├── server.js
└── README.md
```

---

## 3. Installation Instructions

1. Clone the repository and open the project folder:
   ```bash
   git clone https://github.com/ayusholaf-tech/FSD-MT2_CSE16_2500320100377.git
   cd FSD-MT2_CSE16_2500320100377
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

---

## 4. MongoDB Configuration

Create or update the `.env` file in the root directory with your port and MongoDB Atlas connection string:

```env
PORT=3005
MONGO_URI=your_mongodb_connection_string
```

> **Note:** Never commit `.env` or hardcode your database credentials in source code. `.env` is already ignored in `.gitignore`.

---

## 5. How to Run the Server

- **Production / Normal Mode:**
  ```bash
  npm start
  ```
- **Development Mode (with Nodemon):**
  ```bash
  npm run dev
  ```

The server connects to MongoDB first and then starts on `http://localhost:3005`.

---

## 6. API Endpoints

### Health Check
| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check if the API server is running |

### Module 1: Product Management
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/products` | Add a new product |
| GET | `/api/products` | Retrieve all products |
| GET | `/api/products/:id` | Retrieve product by ID |
| PUT | `/api/products/:id` | Update product details |
| DELETE | `/api/products/:id` | Delete a product |

### Module 2: Shopping Cart Management
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/cart` | Add a product to cart |
| GET | `/api/cart/:userName` | Retrieve cart items of a user (with populated product details) |
| PUT | `/api/cart/:id` | Update quantity of a cart item |
| DELETE | `/api/cart/:id` | Remove an item from cart |

### Module 3: Order Management
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders` | Place a new order (verifies stock, computes totalAmount, deducts stock) |
| GET | `/api/orders` | Retrieve all orders (populated with product details) |
| GET | `/api/orders/:id` | Retrieve order by ID |
| PUT | `/api/orders/:id/status` | Update order status (`Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`) |

---

## 7. Example JSON Request Bodies & Expected Responses

### Root Endpoint
**GET** `/`

Expected Response (`200 OK`):
```json
{
  "message": "E-Commerce Product & Order Management REST API is running"
}
```

---

### Product Endpoints

#### Add a Product
**POST** `/api/products`
```json
{
  "productName": "Wireless Mouse",
  "category": "Electronics",
  "price": 799,
  "stock": 10,
  "description": "Ergonomic wireless mouse"
}
```
Expected Response (`201 Created`):
```json
{
  "message": "Product created successfully",
  "product": {
    "_id": "65a1b2c3d4e5f60708090a1b",
    "productName": "Wireless Mouse",
    "category": "Electronics",
    "price": 799,
    "stock": 10,
    "description": "Ergonomic wireless mouse",
    "createdAt": "2026-12-15T06:30:00.000Z"
  }
}
```

#### Get All Products
**GET** `/api/products`

Expected Response (`200 OK`):
```json
[
  {
    "_id": "65a1b2c3d4e5f60708090a1b",
    "productName": "Wireless Mouse",
    "category": "Electronics",
    "price": 799,
    "stock": 10,
    "description": "Ergonomic wireless mouse",
    "createdAt": "2026-12-15T06:30:00.000Z"
  }
]
```

#### Get Product by ID
**GET** `/api/products/:id`

Expected Response (`200 OK`):
```json
{
  "_id": "65a1b2c3d4e5f60708090a1b",
  "productName": "Wireless Mouse",
  "category": "Electronics",
  "price": 799,
  "stock": 10,
  "description": "Ergonomic wireless mouse",
  "createdAt": "2026-12-15T06:30:00.000Z"
}
```

#### Update Product
**PUT** `/api/products/:id`
```json
{
  "price": 899,
  "stock": 8
}
```
Expected Response (`200 OK`):
```json
{
  "message": "Product updated successfully",
  "product": {
    "_id": "65a1b2c3d4e5f60708090a1b",
    "productName": "Wireless Mouse",
    "category": "Electronics",
    "price": 899,
    "stock": 8,
    "description": "Ergonomic wireless mouse",
    "createdAt": "2026-12-15T06:30:00.000Z"
  }
}
```

#### Delete Product
**DELETE** `/api/products/:id`

Expected Response (`200 OK`):
```json
{
  "message": "Product deleted successfully"
}
```

---

### Shopping Cart Endpoints

#### Add Product to Cart
**POST** `/api/cart`
```json
{
  "userName": "ayush",
  "productId": "65a1b2c3d4e5f60708090a1b",
  "quantity": 2
}
```
Expected Response (`201 Created`):
```json
{
  "message": "Product added to cart",
  "cartItem": {
    "_id": "65a1b2c3d4e5f60708090a2c",
    "userName": "ayush",
    "productId": {
      "_id": "65a1b2c3d4e5f60708090a1b",
      "productName": "Wireless Mouse",
      "category": "Electronics",
      "price": 899,
      "stock": 8,
      "description": "Ergonomic wireless mouse"
    },
    "quantity": 2,
    "addedAt": "2026-12-15T06:31:00.000Z"
  }
}
```

#### Get Cart Items by User
**GET** `/api/cart/ayush`

Expected Response (`200 OK`):
```json
{
  "userName": "ayush",
  "count": 1,
  "items": [
    {
      "_id": "65a1b2c3d4e5f60708090a2c",
      "userName": "ayush",
      "productId": {
        "_id": "65a1b2c3d4e5f60708090a1b",
        "productName": "Wireless Mouse",
        "category": "Electronics",
        "price": 899,
        "stock": 8,
        "description": "Ergonomic wireless mouse"
      },
      "quantity": 2,
      "addedAt": "2026-12-15T06:31:00.000Z"
    }
  ]
}
```

#### Update Cart Item Quantity
**PUT** `/api/cart/:id`
```json
{
  "quantity": 3
}
```
Expected Response (`200 OK`):
```json
{
  "message": "Cart item updated successfully",
  "cartItem": {
    "_id": "65a1b2c3d4e5f60708090a2c",
    "userName": "ayush",
    "productId": {
      "_id": "65a1b2c3d4e5f60708090a1b",
      "productName": "Wireless Mouse",
      "category": "Electronics",
      "price": 899,
      "stock": 8
    },
    "quantity": 3,
    "addedAt": "2026-12-15T06:31:00.000Z"
  }
}
```

#### Remove Item from Cart
**DELETE** `/api/cart/:id`

Expected Response (`200 OK`):
```json
{
  "message": "Item removed from cart"
}
```

---

### Order Endpoints

#### Place a New Order
**POST** `/api/orders`
```json
{
  "userName": "ayush",
  "products": [
    {
      "productId": "65a1b2c3d4e5f60708090a1b",
      "quantity": 3
    }
  ]
}
```
Expected Response (`201 Created`):
```json
{
  "message": "Order placed successfully",
  "order": {
    "_id": "65a1b2c3d4e5f60708090a3d",
    "userName": "ayush",
    "products": [
      {
        "productId": {
          "_id": "65a1b2c3d4e5f60708090a1b",
          "productName": "Wireless Mouse",
          "category": "Electronics",
          "price": 899,
          "stock": 5
        },
        "quantity": 3,
        "price": 899
      }
    ],
    "totalAmount": 2697,
    "orderStatus": "Pending",
    "orderDate": "2026-12-15T06:32:00.000Z"
  }
}
```

#### Get All Orders
**GET** `/api/orders`

Expected Response (`200 OK`):
```json
[
  {
    "_id": "65a1b2c3d4e5f60708090a3d",
    "userName": "ayush",
    "products": [
      {
        "productId": {
          "_id": "65a1b2c3d4e5f60708090a1b",
          "productName": "Wireless Mouse",
          "category": "Electronics",
          "price": 899,
          "stock": 5
        },
        "quantity": 3,
        "price": 899
      }
    ],
    "totalAmount": 2697,
    "orderStatus": "Pending",
    "orderDate": "2026-12-15T06:32:00.000Z"
  }
]
```

#### Get Order by ID
**GET** `/api/orders/:id`

Expected Response (`200 OK`):
```json
{
  "_id": "65a1b2c3d4e5f60708090a3d",
  "userName": "ayush",
  "products": [
    {
      "productId": {
        "_id": "65a1b2c3d4e5f60708090a1b",
        "productName": "Wireless Mouse",
        "category": "Electronics",
        "price": 899,
        "stock": 5
      },
      "quantity": 3,
      "price": 899
    }
  ],
  "totalAmount": 2697,
  "orderStatus": "Pending",
  "orderDate": "2026-12-15T06:32:00.000Z"
}
```

#### Update Order Status
**PUT** `/api/orders/:id/status`
```json
{
  "orderStatus": "Shipped"
}
```
Allowed values: `Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`.

Expected Response (`200 OK`):
```json
{
  "message": "Order status updated successfully",
  "order": {
    "_id": "65a1b2c3d4e5f60708090a3d",
    "userName": "ayush",
    "products": [
      {
        "productId": {
          "_id": "65a1b2c3d4e5f60708090a1b",
          "productName": "Wireless Mouse",
          "category": "Electronics",
          "price": 899,
          "stock": 5
        },
        "quantity": 3,
        "price": 899
      }
    ],
    "totalAmount": 2697,
    "orderStatus": "Shipped",
    "orderDate": "2026-12-15T06:32:00.000Z"
  }
}
```

---

## 8. Postman Collection

Import `postman_collection.json` into Postman to test all Product, Cart, and Order endpoints with pre-configured example request bodies.
