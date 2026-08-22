/**
 * SNAPCENTRAL — Photographer CRM Dashboard Metrics & Overview
 */

document.addEventListener('DOMContentLoaded', async () => {
  await checkAdminAuth();
  loadDashboardData();
});

async function loadDashboardData() {
  const res = await API.get('/api/admin/dashboard');
  if (!res.success || !res.data) {
    showToast('Failed to load dashboard statistics.', 'error');
    return;
  }

  const { stats, upcomingShoots, recentBookings } = res.data;

  // Stat Counters (Strictly NO revenue / pricing)
  const setElText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setElText('statTotalBookings', stats.totalBookings || 0);
  setElText('statPending', stats.pending || 0);
  setElText('statApproved', stats.approved || 0);
  setElText('statRejected', (stats.rejected || 0) + (stats.cancelled || 0));
  setElText('statCancelled', stats.cancelled || 0);
  setElText('statThisMonth', stats.thisMonth || 0);
  setElText('statNewMessages', stats.newMessages || 0);
  setElText('statActivePortfolio', stats.activePortfolio || 0);
  setElText('statActiveOffers', stats.activeOffers || 0);

  // Render Upcoming Shoots
  const shootsContainer = document.getElementById('upcomingShootsList');
  if (shootsContainer) {
    if (upcomingShoots.length === 0) {
      shootsContainer.innerHTML = `<div class="text-muted small py-3 text-center">No upcoming approved shoots scheduled.</div>`;
    } else {
      shootsContainer.innerHTML = upcomingShoots
        .map(
          (s) => `
        <div class="d-flex align-items-center justify-content-between py-2 border-bottom border-secondary border-opacity-25">
          <div>
            <div class="fw-bold text-white small">${s.service}</div>
            <div class="text-muted small">${s.customerName} • <span class="text-warning">${s.location}</span></div>
          </div>
          <div class="text-end">
            <span class="badge bg-success bg-opacity-25 text-success border border-success border-opacity-50 small">${s.startDateFormatted}</span>
            <div class="mt-1"><a href="/admin/booking-details?id=${s.bookingId}" class="small text-decoration-none">View <i class="bi bi-chevron-right"></i></a></div>
          </div>
        </div>
      `
        )
        .join('');
    }
  }

  // Render Recent Bookings Table
  const bookingsTable = document.getElementById('recentBookingsTableBody');
  if (bookingsTable) {
    if (recentBookings.length === 0) {
      bookingsTable.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No recent booking requests.</td></tr>`;
    } else {
      bookingsTable.innerHTML = recentBookings
        .map(
          (b) => `
        <tr>
          <td><span class="fw-bold text-warning">${b.bookingId}</span></td>
          <td>${b.customerName}</td>
          <td>${b.service}</td>
          <td>${b.startDateFormatted}</td>
          <td><span class="status-pill status-${b.status.toLowerCase()}">${b.status}</span></td>
          <td class="text-end">
            <a href="/admin/booking-details?id=${b.bookingId}" class="btn btn-sm btn-outline-warning py-1 px-2">
              <i class="bi bi-eye"></i> Details
            </a>
          </td>
        </tr>
      `
        )
        .join('');
    }
  }
}
