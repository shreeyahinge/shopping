const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const User = require("./models/User");
const Product = require("./models/Product");
const Order = require("./models/Order");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/onlineshopping")
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err));


// Register
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.json({ message: "All fields are required" });
  }

  const oldUser = await User.findOne({ email });

  if (oldUser) {
    return res.json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = new User({
    name,
    email,
    password: hashedPassword
  });

  await user.save();

  res.json({ message: "Registration successful" });
});


// Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.json({ message: "Email and password required" });
  }

  const user = await User.findOne({ email });

  if (!user) {
    return res.json({ message: "User not found" });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.json({ message: "Invalid password" });
  }

  res.json({ message: "Login successful", user });
});


// Add Product
app.post("/products", async (req, res) => {
  const { name, price, description, image } = req.body;

  if (!name || !price || !description) {
    return res.json({ message: "Product details required" });
  }

  const product = new Product({
    name,
    price,
    description,
    image
  });

  await product.save();

  res.json({ message: "Product added successfully" });
});


// View Products + Search
app.get("/products", async (req, res) => {
  const search = req.query.search || "";

  const products = await Product.find({
    name: { $regex: search, $options: "i" }
  });

  res.json(products);
});


// Product Details
app.get("/products/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  res.json(product);
});


// Place Order
app.post("/orders", async (req, res) => {
  const { customerName, items, total } = req.body;

  if (!customerName || items.length === 0) {
    return res.json({ message: "Order details required" });
  }

  const order = new Order({
    customerName,
    items,
    total
  });

  await order.save();

  res.json({ message: "Order placed successfully" });
});


// View Orders
app.get("/orders", async (req, res) => {
  const orders = await Order.find();
  res.json(orders);
});

app.get("/add-sample-products", async (req, res) => {
  await Product.insertMany([
    {
      name: "Laptop",
      price: 55000,
      description: "High performance laptop for students",
      image: "https://via.placeholder.com/200"
    },
    {
      name: "Mobile Phone",
      price: 20000,
      description: "Smartphone with good camera",
      image: "https://via.placeholder.com/200"
    },
    {
      name: "Headphones",
      price: 1500,
      description: "Wireless headphones",
      image: "https://via.placeholder.com/200"
    }
  ]);

  res.json({ message: "Sample products added" });
});


// Auto-seed sample products (only if none exist)
async function seedProductsIfEmpty() {
  try {
    const count = await Product.countDocuments();
    if (count > 0) return;

    await Product.insertMany([
      {
        name: "Laptop",
        price: 55000,
        description: "High performance laptop for students",
        image: "https://via.placeholder.com/200"
      },
      {
        name: "Mobile Phone",
        price: 20000,
        description: "Smartphone with good camera",
        image: "https://via.placeholder.com/200"
      },
      {
        name: "Headphones",
        price: 1500,
        description: "Wireless headphones",
        image: "https://via.placeholder.com/200"
      }
    ]);

    console.log("Sample products added (collection was empty)");
  } catch (err) {
    console.error("Failed to seed products:", err);
  }
}

app.listen(5000, async () => {
  console.log("Server running on port 5000");
  await seedProductsIfEmpty();
});

