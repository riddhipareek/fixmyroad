# 🛠️ FixMyRoad — Quick Setup & Installation Guide

Welcome to **FixMyRoad**! This step-by-step guide will help you set up and run the full-stack project locally on your machine in just a few minutes.

---

## 📁 Project Directory Structure

```text
FixMyRoad/
├── frontend/             # Plain HTML, CSS, JavaScript & Leaflet.js
├── backend/              # Node.js & Express.js API server
│   ├── config/           # Firebase configuration
│   ├── controllers/      # Route controllers (business logic)
│   ├── middleware/       # Auth and validation middlewares
│   ├── routes/           # REST API endpoints
│   ├── services/         # Firestore database & AI services
│   └── server.js         # Main Express entry point
├── firebase/             # Firestore security rules and configuration
├── docs/                 # Documentation (architecture, setup, API)
├── package.json          # Project dependencies & npm scripts
└── .env.example          # Environment variables template