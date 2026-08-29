// ==========================================
// FixMyRoad - Firebase Admin & Firestore Service
// File: backend/services/firebaseService.js
// ==========================================

const admin = require('firebase-admin');
require('dotenv').config();

// Initialize Firebase Admin SDK safely (prevents re-initialization error)
if (!admin.apps.length) {
  try {
    // 1. If a full service account JSON string is provided in .env
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
    }
    // 2. Or if individual credentials are provided in .env
    else if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          // Replace escaped newlines in private key
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
        })
      });
    }
    // 3. Fallback: Google Application Default Credentials
    else {
      admin.initializeApp({
        credential: admin.credential.applicationDefault()
      });
    }

    console.log('✅ Firebase Admin SDK initialized successfully.');
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin SDK:', error.message);
  }
}

// Connect to Firestore and Auth
const db = admin.firestore();
const auth = admin.auth();

// Firestore Collection Reference
const REPORTS_COLLECTION = 'reports';

// ==========================================
// Firestore Database Operations
// ==========================================

/**
 * Fetch all pothole reports from Firestore (ordered newest first)
 * @returns {Promise<Array>} Array of report objects
 */
const getAllReports = async () => {
  try {
    const snapshot = await db
      .collection(REPORTS_COLLECTION)
      .orderBy('createdAt', 'desc')
      .get();

    if (snapshot.empty) {
      return [];
    }

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error fetching reports from Firestore:', error.message);
    throw new Error(`Failed to retrieve reports: ${error.message}`);
  }
};

/**
 * Fetch a single pothole report by its Document ID
 * @param {string} id - The report document ID
 * @returns {Promise<Object|null>} Report object or null if not found
 */
const getReportById = async (id) => {
  try {
    const docRef = db.collection(REPORTS_COLLECTION).doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return null;
    }

    return {
      id: doc.id,
      ...doc.data()
    };
  } catch (error) {
    console.error(`Error fetching report ${id} from Firestore:`, error.message);
    throw new Error(`Failed to retrieve report: ${error.message}`);
  }
};

/**
 * Create a new pothole report in Firestore
 * @param {Object} reportData - The report payload (title, description, coordinates, imageUrl, etc.)
 * @returns {Promise<Object>} The newly created report document with its ID
 */
const createReport = async (reportData) => {
  try {
    const newReport = {
      ...reportData,
      status: reportData.status || 'Reported',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const docRef = await db.collection(REPORTS_COLLECTION).add(newReport);

    return {
      id: docRef.id,
      ...newReport
    };
  } catch (error) {
    console.error('Error creating report in Firestore:', error.message);
    throw new Error(`Failed to create report: ${error.message}`);
  }
};

/**
 * Update the status of an existing pothole report
 * @param {string} id - The report document ID
 * @param {string} status - New status ('Reported', 'Verified', 'In Progress', 'Fixed')
 * @returns {Promise<Object|null>} Updated status summary or null if not found
 */
const updateReportStatus = async (id, status) => {
  try {
    const docRef = db.collection(REPORTS_COLLECTION).doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return null;
    }

    await docRef.update({
      status: status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return {
      id,
      status,
      updatedAt: new Date()
    };
  } catch (error) {
    console.error(`Error updating report status ${id} in Firestore:`, error.message);
    throw new Error(`Failed to update report status: ${error.message}`);
  }
};

// Export database operations and Firebase services
module.exports = {
  admin,
  db,
  auth,
  getAllReports,
  getReportById,
  createReport,
  updateReportStatus
};