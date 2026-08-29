/**
 * FixMyRoad - Admin Dashboard Logic (admin.js)
 * Manages authentication verification, fetching reports, status updates, and statistics.
 */

// --- Configuration & Constants ---
const API_BASE_URL = 'http://localhost:5000/api';

// Cached reports in memory for filtering
let allReports = [];

/**
 * Initialize Dashboard
 */
document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    setupEventListeners();
    fetchDashboardReports();
});

/**
 * Verifies if admin is logged in (session/token)
 */
function checkAdminAuth() {
    const adminToken = localStorage.getItem('fixmyroad_admin_token');
    const adminUser = localStorage.getItem('fixmyroad_admin_email');

    // In a beginner hackathon setup, token presence gates access
    if (!adminToken) {
        window.location.href = 'admin-login.html';
        return;
    }

    const userDisplay = document.getElementById('adminUserDisplay');
    if (userDisplay && adminUser) {
        userDisplay.textContent = adminUser;
    }
}

/**
 * Attach UI Event Listeners
 */
function setupEventListeners() {
    // Logout Button
    const logoutBtn = document.getElementById('adminLogoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Status Filter Dropdown
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', (e) => {
            filterReports(e.target.value);
        });
    }
}

/**
 * Fetches all submitted reports from backend API
 */
async function fetchDashboardReports() {
    const tableBody = document.getElementById('reportsTableBody');

    try {
        const response = await fetch(`${API_BASE_URL}/reports`);

        if (!response.ok) {
            throw new Error(`Failed to load reports (${response.status})`);
        }

        allReports = await response.json();
        updateKpiStats(allReports);
        renderReportsTable(allReports);

    } catch (error) {
        console.error('Error fetching reports:', error);
        showAlert(`Error loading reports: ${error.message}. Is the backend running?`, 'error');

        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; color: #ef4444; padding: 2rem;">
                        <i class="fa-solid fa-triangle-exclamation"></i> Unable to connect to backend server.
                    </td>
                </tr>
            `;
        }
    }
}

/**
 * Renders report rows into the table
 * @param {Array} reports - Array of report objects
 */
function renderReportsTable(reports) {
    const tableBody = document.getElementById('reportsTableBody');
    if (!tableBody) return;

    if (!reports || reports.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; color: #64748b; padding: 2rem;">
                    No pothole reports found.
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = reports.map(report => {
        const reportId = report.id || report._id || 'N/A';
        const formattedDate = report.createdAt 
            ? new Date(report.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) 
            : 'N/A';
        
        const photoHtml = report.imageUrl 
            ? `<img src="${escapeHtml(report.imageUrl)}" class="table-thumbnail" alt="Report" onerror="this.src='https://placehold.co/54x54?text=No+Photo'">`
            : `<img src="https://placehold.co/54x54?text=No+Photo" class="table-thumbnail" alt="No Image">`;

        let statusClass = 'status-reported';
        if (report.status === 'Verified') statusClass = 'status-verified';
        if (report.status === 'In Progress') statusClass = 'status-inprogress';
        if (report.status === 'Fixed') statusClass = 'status-fixed';

        return `
            <tr id="row-${reportId}">
                <td>${photoHtml}</td>
                <td><strong>#${escapeHtml(reportId.substring(0, 8))}</strong></td>
                <td>${escapeHtml(report.description || 'No description')}</td>
                <td>${escapeHtml(report.location || 'Lat/Lng only')}</td>
                <td>${formattedDate}</td>
                <td>
                    <span class="status-pill ${statusClass}" id="badge-${reportId}">
                        ${escapeHtml(report.status || 'Reported')}
                    </span>
                </td>
                <td>
                    <div class="action-cell">
                        <select class="action-select" id="select-${reportId}">
                            <option value="Reported" ${report.status === 'Reported' ? 'selected' : ''}>Reported</option>
                            <option value="Verified" ${report.status === 'Verified' ? 'selected' : ''}>Verified</option>
                            <option value="In Progress" ${report.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                            <option value="Fixed" ${report.status === 'Fixed' ? 'selected' : ''}>Fixed</option>
                        </select>
                        <button class="btn-update" onclick="updateReportStatus('${reportId}')">
                            Save
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Sends updated status to backend API
 * @param {string} reportId - ID of report to update
 */
async function updateReportStatus(reportId) {
    const selectElement = document.getElementById(`select-${reportId}`);
    if (!selectElement) return;

    const newStatus = selectElement.value;

    try {
        const response = await fetch(`${API_BASE_URL}/reports/${reportId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('fixmyroad_admin_token') || ''}`
            },
            body: JSON.stringify({ status: newStatus })
        });

        if (!response.ok) {
            throw new Error(`Server responded with ${response.status}`);
        }

        // Update local state
        const targetReport = allReports.find(r => (r.id || r._id) === reportId);
        if (targetReport) {
            targetReport.status = newStatus;
        }

        // Update Badge UI
        const badgeEl = document.getElementById(`badge-${reportId}`);
        if (badgeEl) {
            badgeEl.className = 'status-pill';
            if (newStatus === 'Reported') badgeEl.classList.add('status-reported');
            if (newStatus === 'Verified') badgeEl.classList.add('status-verified');
            if (newStatus === 'In Progress') badgeEl.classList.add('status-inprogress');
            if (newStatus === 'Fixed') badgeEl.classList.add('status-fixed');
            badgeEl.textContent = newStatus;
        }

        updateKpiStats(allReports);
        showAlert(`Report #${reportId.substring(0, 8)} status updated to "${newStatus}".`, 'success');

    } catch (error) {
        console.error('Error updating status:', error);
        showAlert(`Failed to update status: ${error.message}`, 'error');
    }
}

/**
 * Updates KPI Summary cards
 * @param {Array} reports - List of all reports
 */
function updateKpiStats(reports) {
    let reported = 0, verified = 0, inProgress = 0, fixed = 0;

    reports.forEach(r => {
        if (r.status === 'Reported') reported++;
        else if (r.status === 'Verified') verified++;
        else if (r.status === 'In Progress') inProgress++;
        else if (r.status === 'Fixed') fixed++;
    });

    const totalEl = document.getElementById('statTotal');
    const reportedEl = document.getElementById('statReported');
    const verifiedEl = document.getElementById('statVerified');
    const inProgressEl = document.getElementById('statInProgress');
    const fixedEl = document.getElementById('statFixed');

    if (totalEl) totalEl.textContent = reports.length;
    if (reportedEl) reportedEl.textContent = reported;
    if (verifiedEl) verifiedEl.textContent = verified;
    if (inProgressEl) inProgressEl.textContent = inProgress;
    if (fixedEl) fixedEl.textContent = fixed;
}

/**
 * Filters reports table by selected status
 * @param {string} filterValue - 'ALL' or specific status
 */
function filterReports(filterValue) {
    if (filterValue === 'ALL') {
        renderReportsTable(allReports);
    } else {
        const filtered = allReports.filter(r => r.status === filterValue);
        renderReportsTable(filtered);
    }
}

/**
 * Shows temporary alert banner on dashboard
 * @param {string} message - Message text
 * @param {string} type - 'success' or 'error'
 */
function showAlert(message, type = 'success') {
    const alertEl = document.getElementById('dashboardAlert');
    if (!alertEl) return;

    alertEl.textContent = message;
    alertEl.style.display = 'block';
    alertEl.style.backgroundColor = type === 'success' ? '#ecfdf5' : '#fef2f2';
    alertEl.style.color = type === 'success' ? '#065f46' : '#991b1b';
    alertEl.style.border = `1px solid ${type === 'success' ? '#a7f3d0' : '#fecaca'}`;

    setTimeout(() => {
        alertEl.style.display = 'none';
    }, 4000);
}

/**
 * Handles Admin Sign Out
 */
function handleLogout() {
    localStorage.removeItem('fixmyroad_admin_token');
    localStorage.removeItem('fixmyroad_admin_email');
    window.location.href = 'admin-login.html';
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