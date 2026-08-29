// ==========================================
// FixMyRoad - Main Express Server
// File: backend/server.js
// ==========================================

const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import modular routes for pothole reports
const reportsRoutes = require('./routes/reports');

// Initialize Express application
const app = express();

// Configure Port (from environment variable or default to 3000)
const PORT = process.env.PORT || 3000;

// ==========================================
// Middleware Configuration
// ==========================================

// Enable CORS so the frontend can communicate with the backend during development
app.use(cors());

// Enable JSON request body parsing
app.use(express.json());

// Enable URL-encoded request body parsing (for form data)
app.use(express.urlencoded({ extended: true }));

// ==========================================
// API Routes
// ==========================================

// Health check endpoint to verify API is running
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'FixMyRoad API is running successfully!',
    version: '1.0.0'
  });
});

// Mount the reports API routes under /api/reports
app.use('/api/reports', reportsRoutes);

// ==========================================
// Error Handling Middleware
// ==========================================

// 404 Handler for undefined routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`
  });
});

// Global Error Handler for unexpected server issues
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
  console.log(`📡 Health Check: http://localhost:${PORT}/`);
  console.log(`🛣️  Reports API:  http://localhost:${PORT}/api/reports`);
  console.log(`========================================`);
});