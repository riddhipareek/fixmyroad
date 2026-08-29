/**
 * FixMyRoad - Interactive Map Logic (map.js)
 * Initializes Leaflet map, fetches reported potholes, and manages status markers & popups.
 */

// --- Configuration & Constants ---
const API_BASE_URL = 'http://localhost:5000/api';
const DEFAULT_COORDINATES = [12.9716, 77.5946]; // Default Center (e.g. Bangalore / Configurable)
const DEFAULT_ZOOM = 13;

// Leaflet Map Instance
let map;
let markerLayerGroup;

/**
 * Initialize map on window DOM ready
 */
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    fetchAndDisplayReports();
});

/**
 * Creates Leaflet map and tile layer
 */
function initMap() {
    // 1. Initialize Map Instance
    map = L.map('map').setView(DEFAULT_COORDINATES, DEFAULT_ZOOM);

    // 2. Add OpenStreetMap Tile Layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // 3. Layer group for markers to allow easy refreshing
    markerLayerGroup = L.layerGroup().addTo(map);
}

/**
 * Generates custom colored Leaflet DivIcon based on report status
 * @param {string} status - Pothole status ('Reported', 'Verified', 'In Progress', 'Fixed')
 */
function getStatusMarkerIcon(status) {
    let markerColor = '#ef4444'; // Red default (Reported)

    switch (status) {
        case 'Verified':
            markerColor = '#f59e0b'; // Amber
            break;
        case 'In Progress':
            markerColor = '#3b82f6'; // Blue
            break;
        case 'Fixed':
            markerColor = '#10b981'; // Green
            break;
        case 'Reported':
        default:
            markerColor = '#ef4444';
            break;
    }

    const markerHtml = `
        <div style="
            background-color: ${markerColor};
            width: 22px;
            height: 22px;
            border-radius: 50%;
            border: 3px solid #ffffff;
            box-shadow: 0 2px 5px rgba(0,0,0,0.35);
        "></div>
    `;

    return L.divIcon({
        className: 'custom-pothole-pin',
        html: markerHtml,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
        popupAnchor: [0, -12]
    });
}

/**
 * Creates HTML popup for marker
 * @param {Object} report - Report data object
 */
function createPopupContent(report) {
    const formattedDate = report.createdAt 
        ? new Date(report.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
        : 'Recently';

    const imageTag = report.imageUrl 
        ? `<img src="${escapeHtml(report.imageUrl)}" alt="Pothole photo" class="pothole-popup-img" onerror="this.style.display='none'">` 
        : '';

    let badgeClass = 'badge-reported';
    if (report.status === 'Verified') badgeClass = 'badge-verified';
    if (report.status === 'In Progress') badgeClass = 'badge-inprogress';
    if (report.status === 'Fixed') badgeClass = 'badge-fixed';

    return `
        <div class="pothole-popup-card">
            ${imageTag}
            <h4 class="pothole-popup-title">${escapeHtml(report.location || 'Reported Hazard')}</h4>
            <span class="pothole-popup-status ${badgeClass}">${escapeHtml(report.status || 'Reported')}</span>
            <p class="pothole-popup-desc">${escapeHtml(report.description || 'No additional details provided.')}</p>
            <span class="pothole-popup-date"><i class="fa-regular fa-calendar"></i> ${formattedDate}</span>
        </div>
    `;
}

/**
 * Fetch reports from backend API and render on map
 */
async function fetchAndDisplayReports() {
    try {
        const response = await fetch(`${API_BASE_URL}/reports`);
        
        if (!response.ok) {
            throw new Error(`Server returned ${response.status}`);
        }

        const reports = await response.json();
        
        // Clear existing markers
        markerLayerGroup.clearLayers();

        if (Array.isArray(reports) && reports.length > 0) {
            reports.forEach(report => {
                const lat = parseFloat(report.latitude);
                const lng = parseFloat(report.longitude);

                if (!isNaN(lat) && !isNaN(lng)) {
                    const icon = getStatusMarkerIcon(report.status);
                    const marker = L.marker([lat, lng], { icon: icon });
                    marker.bindPopup(createPopupContent(report));
                    markerLayerGroup.addLayer(marker);
                }
            });

            // Update stats indicators if elements exist in DOM
            updateCitizenStats(reports);
        }
    } catch (error) {
        console.warn('Backend unavailable or fetch failed:', error.message);
        // Fallback: Show informative toast / console notice
    }
}

/**
 * Computes and updates stats count on citizen.html
 * @param {Array} reports - List of reports
 */
function updateCitizenStats(reports) {
    const totalEl = document.getElementById('totalReportsCount');
    const reportedEl = document.getElementById('reportedCount');
    const verifiedEl = document.getElementById('verifiedCount');
    const inProgressEl = document.getElementById('inProgressCount');
    const fixedEl = document.getElementById('fixedCount');

    if (!totalEl) return;

    let reported = 0, verified = 0, inProgress = 0, fixed = 0;

    reports.forEach(r => {
        if (r.status === 'Reported') reported++;
        else if (r.status === 'Verified') verified++;
        else if (r.status === 'In Progress') inProgress++;
        else if (r.status === 'Fixed') fixed++;
    });

    totalEl.textContent = reports.length;
    if (reportedEl) reportedEl.textContent = reported;
    if (verifiedEl) verifiedEl.textContent = verified;
    if (inProgressEl) inProgressEl.textContent = inProgress;
    if (fixedEl) fixedEl.textContent = fixed;
}

/**
 * Basic XSS protection utility
 */
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}