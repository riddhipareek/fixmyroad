// ==========================================
// FixMyRoad - Main Express Server Entry Point
// File: backend/server.js
// ==========================================

const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import modular routes
const reportsRoutes = require('./routes/reports');

// Initialize the Express application
const app = express();

// Set the server port (from environment variable or fallback to 3000)
const PORT = process.env.PORT || 3000;

// ==========================================
// Middleware Configuration
// ==========================================

// 1. Enable CORS for frontend-to-backend communication
app.use(cors());

// 2. Enable built-in JSON request body parser
app.use(express.json());

// 3. Enable URL-encoded request body parser (for standard form submissions)
app.use(express.urlencoded({ extended: true }));

// ==========================================
// API Endpoints / Routes
// ==========================================

// Simple Health Check Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'FixMyRoad API is running successfully!',
    version: '1.0.0'
  });
});

// Mount the Pothole Reports API routes
app.use('/api/reports', reportsRoutes);

// ==========================================
// Error Handling Middleware
// ==========================================

// Handle 404 (Route Not Found)
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`
  });
});

// Global Error Handler for unexpected server errors
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack || err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// ==========================================
// Start Server
// ==========================================
app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`🚀 FixMyRoad Server is running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/`);
  console.log(`🛣️  Reports API:  http://localhost:${PORT}/api/reports`);
  console.log(`========================================`);
});