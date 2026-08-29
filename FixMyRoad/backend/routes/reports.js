// ==========================================
// FixMyRoad - Pothole Reports Router
// File: backend/routes/reports.js
// ==========================================

const express = require('express');
const router = express.Router();

// Import controller functions that handle business logic
const {
  getAllReports,
  getReportById,
  createReport,
  updateReportStatus
} = require('../controllers/reportsController');

// ==========================================
// Route Definitions (Base URL: /api/reports)
// ==========================================

// 1. GET /api/reports - Fetch all pothole reports
router.get('/', getAllReports);

// 2. GET /api/reports/:id - Fetch a single pothole report by its ID
router.get('/:id', getReportById);

// 3. POST /api/reports - Create/submit a new pothole report
router.post('/', createReport);

// 4. PATCH /api/reports/:id/status - Update the status of a specific report
router.patch('/:id/status', updateReportStatus);

module.exports = router;