
// backend/controllers/reportsController.js

const firebaseService = require('../services/firebaseService');

// Allowed status values for a pothole report
const VALID_STATUSES = ['Reported', 'Verified', 'In Progress', 'Fixed'];

// GET /api/reports
// Returns all pothole reports (used to populate the map)
async function getAllReports(req, res) {
  try {
    const reports = await firebaseService.getAllReports();

    return res.status(200).json({
      success: true,
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    console.error('Error in getAllReports:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch reports',
    });
  }
}

// GET /api/reports/:id
// Returns a single report's full details
async function getReportById(req, res) {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Report id is required',
      });
    }

    const report = await firebaseService.getReportById(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error('Error in getReportById:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch report',
    });
  }
}

// POST /api/reports
// Citizen submits a new pothole report
async function createReport(req, res) {
  try {
    const { description, imageUrl, latitude, longitude, location } = req.body;

    // Basic validation — description and coordinates are required
    if (!description || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        success: false,
        error: 'description, latitude, and longitude are required',
      });
    }

    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return res.status(400).json({
        success: false,
        error: 'latitude and longitude must be numbers',
      });
    }

    const newReport = {
      description,
      imageUrl: imageUrl || null,
      latitude,
      longitude,
      location: location || null,
      status: 'Reported', // every new report starts here
      createdAt: new Date().toISOString(),
    };

    const savedReport = await firebaseService.createReport(newReport);

    return res.status(201).json({
      success: true,
      data: savedReport,
    });
  } catch (error) {
    console.error('Error in createReport:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to create report',
    });
  }
}

// PATCH /api/reports/:id/status
// Admin updates a report's status
async function updateReportStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Report id is required',
      });
    }

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `status must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    const existingReport = await firebaseService.getReportById(id);

    if (!existingReport) {
      return res.status(404).json({
        success: false,
        error: 'Report not found',
      });
    }

    const updatedReport = await firebaseService.updateReportStatus(id, status);

    return res.status(200).json({
      success: true,
      data: updatedReport,
    });
  } catch (error) {
    console.error('Error in updateReportStatus:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to update report status',
    });
  }
}

module.exports = {
  getAllReports,
  getReportById,
  createReport,
  updateReportStatus,
};