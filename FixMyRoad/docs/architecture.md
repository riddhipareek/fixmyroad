# 🏛️ FixMyRoad — System Architecture Documentation

FixMyRoad is a full-stack civic tech web application that enables citizens to report potholes with geolocation and photos on an interactive map, and empowers city administrators to verify, prioritize, and track repairs through an authenticated management dashboard.

---

## 📐 High-Level Architecture Overview

```text
========================================================================
                          CITIZEN / USER FLOW
========================================================================
[ Citizen Browser ]
       │
       ▼
 [ Frontend UI (HTML5 / CSS3 / Vanilla JS / Leaflet.js) ]
       │
       │ HTTP POST /api/reports (FormData: Location + Photo + Desc)
       ▼
 [ Express.js API Server (backend/server.js) ]
       │
       ├──► [ CORS & JSON Parsing Middleware ]
       │
       ▼
 [ Reports Router (backend/routes/reports.js) ]
       │
       ▼
 [ Reports Controller (backend/controllers/reportsController.js) ]
       │
       ├──► [ (Optional) AI Pothole Detection Service ]
       │
       ▼
 [ Firebase Service (backend/services/firebaseService.js) ]
       │
       ▼
 [ Firebase Firestore NoSQL Database ]
       │
       ▼
 [ Saved Report Document (Status: "Reported") ]


========================================================================
                           ADMIN FLOW
========================================================================
[ Admin Browser ]
       │
       ▼
 [ Firebase Authentication Login (Email / Password) ]
       │
       ▼ Receive Firebase ID Token (with custom claim: { admin: true })
       │
       │ HTTP PATCH /api/reports/:id/status (Header: Bearer <TOKEN>)
       ▼
 [ Auth Middleware (backend/middleware/auth.js) ] ── (Verify ID Token)
       │
       ▼ Validated Admin Request
 [ Reports Controller (Update Status: Verified / In Progress / Fixed) ]
       │
       ▼
 [ Firestore Database (Document Updated) ]