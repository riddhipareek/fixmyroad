<div align="center">

# 🛣️ FixMyRoad

### A civic-tech web application for reporting and tracking pothole repairs

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green?logo=node.js)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.x-black?logo=express)](https://expressjs.com)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%2B%20Auth-orange?logo=firebase)](https://firebase.google.com)
[![Leaflet](https://img.shields.io/badge/Leaflet.js-Map-brightgreen?logo=leaflet)](https://leafletjs.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

</div>

---

## 📋 Table of Contents

- [Problem Statement](#-problem-statement)
- [Our Solution](#-our-solution)
- [Key Features](#-key-features)
- [AI-Powered Feature](#-ai-powered-feature)
- [Technology Stack](#-technology-stack)
- [Architecture Overview](#-architecture-overview)
- [Folder Structure](#-folder-structure)
- [Installation](#-installation)
- [Running the Project](#-running-the-project)
- [API Overview](#-api-overview)
- [Future Improvements](#-future-improvements)
- [Team](#-team)

---

## 🚧 Problem Statement

Potholes are a persistent civic problem across cities in India and worldwide. They cause:

- **Road accidents** and vehicle damage
- **Delays** in daily commute
- **Lack of accountability** — citizens have no way to know if their complaints are being acted on
- **No transparency** — local municipalities receive reports through untracked phone calls or paper forms, with no public visibility into resolution progress

There is no simple, accessible platform where ordinary citizens can report a pothole, upload a photo, and then actually follow up to see if it got fixed.

---

## 💡 Our Solution

**FixMyRoad** is a civic-tech web application that bridges the gap between citizens and local road maintenance authorities.

Citizens can:
- Pin a pothole on an **interactive map**
- Upload a **photo** and write a description
- Track the **status** of their report in real time

Admins (road authorities) can:
- Log into a **secure dashboard**
- Review all submitted reports with photos
- Update the status as work progresses — from **Reported** → **Verified** → **In Progress** → **Fixed**
- Delete invalid or duplicate reports

The entire status history is publicly visible on the map so every citizen can see what's being worked on.

---

## ✨ Key Features

### 👥 Citizen Side
| Feature | Status |
|---------|--------|
| Interactive pothole map powered by Leaflet.js | ✅ Implemented |
| Click-to-pin pothole location on the map | ✅ Implemented |
| Submit pothole report with description and location | ✅ Implemented |
| Upload a photo with the report | ✅ Implemented |
| Color-coded status markers on the map | ✅ Implemented |
| View report details by clicking a marker | ✅ Implemented |
| Filter reports by status | ✅ Implemented |

### 🔐 Admin Side
| Feature | Status |
|---------|--------|
| Secure admin login via Firebase Authentication | ✅ Implemented |
| Dashboard with all submitted reports | ✅ Implemented |
| View full report details including photo | ✅ Implemented |
| Update report status via dropdown | ✅ Implemented |
| Delete invalid or duplicate reports | ✅ Implemented |

---

## 🤖 AI-Powered Feature

> **Note:** The AI integration described below is **planned as a future enhancement** and is not yet fully implemented. The backend architecture has been designed to make this addition straightforward.

### Planned: AI Pothole Verification

One of the challenges with citizen-submitted reports is **false or inaccurate reports** — someone might submit a picture of a speed bump or a shadow. AI can help automatically verify that a submitted image actually shows a pothole.

**How it will work:**

```
Citizen uploads image
        ↓
Backend receives image (base64)
        ↓
aiService.js sends image to Gemini Vision API
        ↓
AI responds:
  {
    "verified": true,
    "confidence": 0.91,
    "labels": ["pothole", "road damage", "cracked asphalt"]
  }
        ↓
Result stored alongside the report in Firestore
        ↓
Admin dashboard shows AI confidence score
Admin can use this to prioritize high-confidence reports
```

**Planned AI integrations:**
- **Google Gemini Vision API** — multimodal analysis to confirm road damage
- **Google Cloud Vision API** — label detection for road surface classification
- **Severity scoring** — estimate pothole size/severity from image dimensions

**Why the architecture supports this:**
The backend contains a modular `backend/services/aiService.js` file. It currently returns a mock response. Integrating real AI only requires replacing the logic inside that one file — no other files need to change.

```js
// Current stub in aiService.js
async function analyzeImage(imageBase64) {
  return { verified: true, confidence: 0.95 }; // mock
}

// Future: replace with real Gemini API call
async function analyzeImage(imageBase64) {
  const result = await geminiClient.analyze(imageBase64);
  return result;
}
```

---

## 🛠️ Technology Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| HTML5 + CSS3 | Page structure and styling |
| Vanilla JavaScript | All frontend interactivity |
| [Leaflet.js](https://leafletjs.com/) | Interactive map with pothole markers |
| Firebase Client SDK (CDN) | Admin authentication in the browser |

### Backend
| Technology | Purpose |
|-----------|---------|
| [Node.js](https://nodejs.org/) (v18+) | Server-side JavaScript runtime |
| [Express.js](https://expressjs.com/) | REST API framework |
| [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup) | Secure server-side Firebase access |
| `cors` | Cross-origin request handling |
| `dotenv` | Environment variable management |

### Database & Auth
| Technology | Purpose |
|-----------|---------|
| [Firebase Firestore](https://firebase.google.com/docs/firestore) | NoSQL cloud database for reports |
| [Firebase Authentication](https://firebase.google.com/docs/auth) | Admin login (Email/Password) |

### Dev Tools
| Tool | Purpose |
|------|---------|
| `nodemon` | Auto-restarts backend on file save |
| Git + GitHub | Version control and collaboration |
| VS Code | Recommended code editor |

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────┐
│                  USERS                      │
│                                             │
│  Citizen Browser           Admin Browser    │
│  (index.html)              (admin.html)     │
└──────────┬──────────────────────┬───────────┘
           │   HTTP / JSON        │
           ▼                      ▼
┌─────────────────────────────────────────────┐
│          Express.js Backend                 │
│          (Node.js — backend/server.js)      │
│                                             │
│  ┌──────────────┐    ┌──────────────────┐   │
│  │  Public API  │    │   Admin API      │   │
│  │ /api/reports │    │ /api/admin/...   │   │
│  └──────┬───────┘    └────────┬─────────┘   │
│         │                     │             │
│         │         ┌───────────┘             │
│         │         │ authMiddleware.js        │
│         │         │ (verifies Firebase token)│
│         └────┬────┘                         │
│              ▼                              │
│    firebaseService.js                       │
│    (all Firestore operations)               │
└──────────────┬──────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────┐
│              Firebase Cloud                 │
│  ┌─────────────┐     ┌───────────────────┐  │
│  │  Firestore  │     │  Authentication   │  │
│  │ (Database)  │     │  (Admin Login)    │  │
│  └─────────────┘     └───────────────────┘  │
└─────────────────────────────────────────────┘
```

**Report status flow:**
```
🔴 Reported  →  🟡 Verified  →  🔵 In Progress  →  🟢 Fixed
```

---

## 📁 Folder Structure

```
FixMyRoad/
│
├── frontend/                      # Static frontend (served by Express)
│   ├── index.html                 # Citizen map & report page
│   ├── admin.html                 # Admin dashboard
│   ├── css/
│   │   ├── style.css              # Citizen page styles
│   │   └── admin.css              # Admin page styles
│   └── js/
│       ├── map.js                 # Leaflet map + pothole markers
│       ├── report.js              # Report form submission
│       ├── status.js              # Status color/label helpers
│       └── admin.js               # Admin login + dashboard logic
│
├── backend/                       # Node.js + Express server
│   ├── server.js                  # App entry point
│   ├── routes/
│   │   ├── reports.js             # Public report routes
│   │   └── admin.js               # Admin-only routes
│   ├── middleware/
│   │   └── authMiddleware.js      # Firebase token verification
│   ├── services/
│   │   ├── firebaseService.js     # Firestore operations
│   │   └── aiService.js           # AI analysis stub (future)
│   ├── config/
│   │   └── firebase.js            # Firebase Admin SDK init
│   ├── scripts/
│   │   └── makeAdmin.js           # One-time script to set admin claim
│   ├── .env                       # Environment variables (never commit!)
│   └── package.json
│
├── firebase/
│   ├── firebase-config.js         # Firebase client SDK config (frontend)
│   └── firestore-rules.txt        # Firestore security rules
│
└── docs/
    ├── setup.md                   # Full setup guide for new developers
    └── architecture.md            # System architecture documentation
```

---

## 🚀 Installation

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) v18 or higher
- [Git](https://git-scm.com/)
- A Google account (for Firebase)
- [VS Code](https://code.visualstudio.com/) (recommended)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/fixmyroad.git
cd fixmyroad
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Set up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com) and create a new project
2. Enable **Firestore Database** (start in test mode)
3. Enable **Authentication** → Email/Password provider
4. Create an admin user in the Authentication → Users tab
5. Go to **Project Settings** → **Service Accounts** → **Generate new private key**
6. Save the downloaded file as `backend/serviceAccountKey.json`
7. Copy your **Web App config** from Project Settings → Your Apps

> For detailed Firebase setup steps, see [`docs/setup.md`](docs/setup.md)

### 4. Configure environment variables

Create a `.env` file inside the `backend/` folder:

```env
PORT=3000
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
FIREBASE_PROJECT_ID=your-firebase-project-id
NODE_ENV=development
```

### 5. Add Firebase client config

Open `firebase/firebase-config.js` and replace the placeholder values with your real Firebase web config credentials.

### 6. Set admin custom claim

```bash
node backend/scripts/makeAdmin.js
```

> Update the UID inside that file with your admin user's UID from the Firebase Console.

### 7. Deploy Firestore security rules

Copy the contents of `firebase/firestore-rules.txt` into the Firebase Console → Firestore → Rules tab and click **Publish**.

---

## ▶️ Running the Project

### Development mode (auto-restart on save)

```bash
cd backend
npm run dev
```

### Production mode

```bash
cd backend
npm start
```

Once running, open your browser:

| Page | URL |
|------|-----|
| 🗺️ Citizen Map | http://localhost:3000 |
| 🔐 Admin Dashboard | http://localhost:3000/admin.html |
| 🩺 API Health Check | http://localhost:3000/api/health |

---

## 📡 API Overview

All endpoints are prefixed with `/api`.

### Public Endpoints (no authentication required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Check if the server is running |
| `GET` | `/api/reports` | Get all pothole reports |
| `GET` | `/api/reports/:id` | Get a single report by ID |
| `POST` | `/api/reports` | Submit a new pothole report |

**Example — Submit a report:**
```json
POST /api/reports
Content-Type: application/json

{
  "description": "Large pothole near bus stop",
  "location": "MG Road, near Stop 4",
  "lat": 28.6139,
  "lng": 77.2090,
  "imageBase64": "data:image/jpeg;base64,..."
}
```

### Admin Endpoints (Firebase ID token required)

All admin requests must include the header:
```
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/admin/reports` | Get all reports with full details |
| `PATCH` | `/api/admin/reports/:id/status` | Update a report's status |
| `DELETE` | `/api/admin/reports/:id` | Delete a report |

**Example — Update status:**
```json
PATCH /api/admin/reports/abc123/status
Authorization: Bearer eyJhbGci...

{
  "status": "verified"
}
```

**Valid status values:** `reported` · `verified` · `in_progress` · `fixed`

---

## 🔮 Future Improvements

These are features we plan to add after the hackathon:

- **🤖 AI Pothole Verification** — Integrate Google Gemini Vision API to automatically verify submitted images and score severity
- **📧 Email Notifications** — Notify citizens by email when the status of their report changes
- **📍 GPS Auto-location** — Use the browser's Geolocation API to auto-fill the user's current coordinates
- **📊 Analytics Dashboard** — Charts showing total reports by area, average resolution time, and status breakdown
- **🗺️ Heatmap View** — Overlay a density heatmap showing pothole hotspots across the city
- **📱 Progressive Web App (PWA)** — Allow citizens to install FixMyRoad on their phone and submit reports offline
- **🏙️ Multi-city Support** — Allow the platform to scale across different municipalities
- **🗳️ Upvoting** — Let citizens upvote existing reports to signal urgency to admins
- **🔔 Push Notifications** — Real-time browser notifications for status updates

---

## 👥 Team

Built with ❤️ at **[Hackathon Name]** — [Date]

| Name | Role |
|------|------|
| [Team Member 1] | Full Stack Developer |
| [Team Member 2] | Frontend Developer |
| [Team Member 3] | Backend Developer |
| [Team Member 4] | UI/UX & Documentation |

> Replace the placeholders above with your actual team member names and roles.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

**Made for the people, by the people. 🛣️**

[Report a Bug](https://github.com/YOUR-USERNAME/fixmyroad/issues) · [Request a Feature](https://github.com/YOUR-USERNAME/fixmyroad/issues)

</div>
