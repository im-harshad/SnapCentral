/**
 * SNAPCENTRAL — Admin Bookings Management Script
 */

let currentPage = 1;
let selectedBookingIdForAction = null;

document.addEventListener('DOMContentLoaded', async () => {
  await checkAdminAuth();
  setupFilterListeners();
  loadBookings();
});

function setupFilterListeners() {
  const searchInput = document.getElementById('searchBookingInput');
  const statusSelect = document.getElementById('filterStatusSelect');
  const serviceSelect = document.getElementById('filterServiceSelect');

  if (searchInput) {
    let timeout;
    searchInput.addEventListener('input', () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        currentPage = 1;
        loadBookings();
      }, 300);
    });
  }

  if (statusSelect) {
    statusSelect.addEventListener('change', () => {
      currentPage = 1;
      loadBookings();
    });
  }

  if (serviceSelect) {
    serviceSelect.addEventListener('change', () => {
      currentPage = 1;
      loadBookings();
    });
  }
}

async function loadBookings() {
  const search = document.getElementById('searchBookingInput')?.value || '';
  const status = document.getElementById('filterStatusSelect')?.value || 'all';
  const service = document.getElementById('filterServiceSelect')?.value || 'all';

  const params = new URLSearchParams({
    page: currentPage,
    limit: 10,
    search,
    status,
    service,
  });

  const res = await API.get(`/api/admin/bookings?${params.toString()}`);
  const tbody = document.getElementById('bookingsTableBody');
  const paginationContainer = document.getElementById('bookingsPagination');

  if (!res.success || !res.data) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">Error loading bookings.</td></tr>`;
    return;
  }

  const { bookings, pagination } = res.data;

  if (bookings.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-5"><i class="bi bi-calendar-x fs-2 d-block mb-2 text-secondary"></i>No matching booking requests found.</td></tr>`;
    if (paginationContainer) paginationContainer.innerHTML = '';
    return;
  }

  tbody.innerHTML = bookings
    .map(
      (b) => `
    <tr>
      <td>
        <span class="fw-bold text-warning">${b.bookingId}</span>
        <div class="text-muted small">${b.createdAtFormatted}</div>
      </td>
      <td>
        <div class="fw-bold text-white">${b.customerName}</div>
        <div class="text-muted small">${b.customerEmail} • ${b.customerPhone}</div>
      </td>
      <td>
        <div class="text-white">${b.service}</div>
        <div class="text-muted small"><i class="bi bi-geo-alt"></i> ${b.location}</div>
      </td>
      <td>
        <div class="text-white">${b.shootDays > 1 ? `${b.startDateFormatted} to ${b.endDateFormatted}` : b.startDateFormatted}</div>
        <div class="text-muted small">${b.shootDays} Day(s) • ${b.dailyDuration}</div>
      </td>
      <td>
        <span class="status-pill status-${b.status.toLowerCase()}">${b.status}</span>
      </td>
      <td class="text-end">
        <div class="btn-group btn-group-sm">
          <a href="/admin/booking-details?id=${b.bookingId}" class="btn btn-outline-light" title="View Full Details">
            <i class="bi bi-eye"></i>
          </a>
          ${
            b.status === 'Pending'
              ? `
            <button class="btn btn-outline-success" onclick="openApproveModal('${b.bookingId}')" title="Approve Booking">
              <i class="bi bi-check-lg"></i>
            </button>
            <button class="btn btn-outline-danger" onclick="openRejectModal('${b.bookingId}')" title="Reject Booking">
              <i class="bi bi-x-lg"></i>
            </button>
          `
              : ''
          }
        </div>
      </td>
    </tr>
  `
    )
    .join('');

  // Render pagination controls
  if (paginationContainer && pagination.totalPages > 1) {
    let paginationHtml = `<ul class="pagination pagination-sm justify-content-end mb-0">`;
    for (let p = 1; p <= pagination.totalPages; p++) {
      paginationHtml += `
        <li class="page-item ${p === pagination.page ? 'active' : ''}">
          <button class="page-link bg-dark text-white border-secondary" onclick="goToPage(${p})">${p}</button>
        </li>
      `;
    }
    paginationHtml += `</ul>`;
    paginationContainer.innerHTML = paginationHtml;
  } else if (paginationContainer) {
    paginationContainer.innerHTML = '';
  }
}

function goToPage(page) {
  currentPage = page;
  loadBookings();
}

function openApproveModal(bookingId) {
  selectedBookingIdForAction = bookingId;
  document.getElementById('approveBookingIdSpan').textContent = bookingId;
  const modal = new bootstrap.Modal(document.getElementById('approveConfirmModal'));
  modal.show();
}

async function confirmApproveBooking() {
  if (!selectedBookingIdForAction) return;

  const btn = document.getElementById('confirmApproveBtn');
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span> Approving...`;

  const res = await API.patch(`/api/admin/bookings/${selectedBookingIdForAction}/approve`, {});

  btn.disabled = false;
  btn.innerHTML = `Confirm Approval`;

  const modalEl = document.getElementById('approveConfirmModal');
  bootstrap.Modal.getInstance(modalEl).hide();

  if (res.success) {
    showToast(res.message || 'Booking approved successfully!', 'success');
    loadBookings();
  } else {
    showToast(res.message || 'Failed to approve booking.', 'error');
  }
}

function openRejectModal(bookingId) {
  selectedBookingIdForAction = bookingId;
  document.getElementById('rejectBookingIdSpan').textContent = bookingId;
  document.getElementById('rejectionReasonInput').value = '';
  document.getElementById('rejectionNoteInput').value = '';
  const modal = new bootstrap.Modal(document.getElementById('rejectConfirmModal'));
  modal.show();
}

async function confirmRejectBooking() {
  if (!selectedBookingIdForAction) return;

  const reason = document.getElementById('rejectionReasonInput').value.trim();
  const note = document.getElementById('rejectionNoteInput').value.trim();

  if (!reason) {
    showToast('Please provide a rejection reason.', 'error');
    return;
  }

  const btn = document.getElementById('confirmRejectBtn');
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span> Rejecting...`;

  const res = await API.patch(`/api/admin/bookings/${selectedBookingIdForAction}/reject`, {
    rejectReason: reason,
    rejectionNote: note,
  });

  btn.disabled = false;
  btn.innerHTML = `Confirm Rejection`;

  const modalEl = document.getElementById('rejectConfirmModal');
  bootstrap.Modal.getInstance(modalEl).hide();

  if (res.success) {
    showToast(res.message || 'Booking has been rejected.', 'info');
    loadBookings();
  } else {
    showToast(res.message || 'Failed to reject booking.', 'error');
  }
}

window.goToPage = goToPage;
window.openApproveModal = openApproveModal;
window.confirmApproveBooking = confirmApproveBooking;
window.openRejectModal = openRejectModal;
window.confirmRejectBooking = confirmRejectBooking;
