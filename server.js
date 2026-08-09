require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const asnRoutes = require('./routes/asnRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

const app = express();

// Database Connection
connectDB();

// Middleware
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/asn', asnRoutes);
app.use('/api/inventory', inventoryRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
