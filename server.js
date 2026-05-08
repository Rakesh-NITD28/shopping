const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Mock Database (Products)
const products = [
  { id: 1, name: "iPhone 16 Pro Max", price: 1199, oldPrice: 1299, category: "electronics", image: "📱", rating: 4.9, reviews: 1240, isNew: true },
  { id: 2, name: "MacBook Pro M3", price: 1999, oldPrice: null, category: "electronics", image: "💻", rating: 4.8, reviews: 850, isNew: true },
  { id: 3, name: "Sony WH-1000XM5", price: 349, oldPrice: 399, category: "electronics", image: "🎧", rating: 4.7, reviews: 3200, isNew: false },
  { id: 4, name: "Nike Air Max 2025", price: 180, oldPrice: 200, category: "fashion", image: "👟", rating: 4.6, reviews: 540, isNew: true },
  { id: 5, name: "Premium Leather Jacket", price: 250, oldPrice: 300, category: "fashion", image: "🧥", rating: 4.8, reviews: 120, isNew: false },
  { id: 6, name: "Designer Sunglasses", price: 150, oldPrice: null, category: "fashion", image: "🕶️", rating: 4.5, reviews: 340, isNew: false },
  { id: 7, name: "Smart Home Hub", price: 129, oldPrice: 149, category: "home", image: "🏠", rating: 4.4, reviews: 890, isNew: false },
  { id: 8, name: "Ergonomic Office Chair", price: 299, oldPrice: 350, category: "home", image: "🪑", rating: 4.7, reviews: 450, isNew: false },
  { id: 9, name: "Professional Yoga Mat", price: 45, oldPrice: 60, category: "sports", image: "🧘", rating: 4.9, reviews: 2100, isNew: false },
  { id: 10, name: "Dumbbell Set 20kg", price: 85, oldPrice: 100, category: "sports", image: "🏋️", rating: 4.6, reviews: 670, isNew: false },
  { id: 11, name: "Luxury Perfume Set", price: 120, oldPrice: 150, category: "beauty", image: "✨", rating: 4.8, reviews: 430, isNew: true },
  { id: 12, name: "Organic Skincare Kit", price: 80, oldPrice: null, category: "beauty", image: "🧴", rating: 4.7, reviews: 890, isNew: false },
  { id: 13, name: "4K OLED TV 65\"", price: 1499, oldPrice: 1799, category: "electronics", image: "📺", rating: 4.9, reviews: 410, isNew: false },
  { id: 14, name: "Wireless Gaming Mouse", price: 79, oldPrice: 99, category: "electronics", image: "🖱️", rating: 4.6, reviews: 1500, isNew: false },
  { id: 15, name: "Cotton T-Shirt 3-Pack", price: 45, oldPrice: null, category: "fashion", image: "👕", rating: 4.5, reviews: 2300, isNew: false },
  { id: 16, name: "Running Shorts", price: 35, oldPrice: 50, category: "sports", image: "🩳", rating: 4.4, reviews: 320, isNew: false },
];

// Mock Database (Orders)
const orders = [];

// API Endpoints

// 1. Get all products
app.get('/api/products', (req, res) => {
  // In a real app, you would fetch from MongoDB/PostgreSQL here
  res.json(products);
});

// 2. Handle Checkout (Create Order)
app.post('/api/checkout', (req, res) => {
  const { userDetails, paymentMethod, cart, discount } = req.body;

  if (!cart || cart.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  if (!userDetails) {
    return res.status(400).json({ error: 'User details are required' });
  }

  // Calculate total on the server to prevent tampering
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const discountAmt = discount ? subtotal * discount : 0;
  const total = subtotal - discountAmt;

  // Generate an Order ID
  const orderId = 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();

  // Save the order to our "database"
  const newOrder = {
    orderId,
    userDetails,
    paymentMethod,
    cart,
    subtotal,
    discount: discountAmt,
    total,
    status: 'Confirmed',
    createdAt: new Date().toISOString()
  };

  orders.push(newOrder);

  // Return success response to frontend
  res.status(201).json({
    message: 'Order placed successfully',
    orderId: orderId,
    total: total
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
