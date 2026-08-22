/**
 * SNAPCENTRAL — Admin Booking Details & Activity Timeline Script
 */

let currentBookingId = null;

document.addEventListener('DOMContentLoaded', async () => {
  await checkAdminAuth();

  const urlParams = new URLSearchParams(window.location.search);
  currentBookingId = urlParams.get('id');

  if (!currentBookingId) {
    showToast('No booking ID specified.', 'error');
    setTimeout(() => {
      window.location.href = '/admin/bookings';
    }, 1500);
    return;
  }

  loadBookingDetails(currentBookingId);
});

async function loadBookingDetails(id) {
  const res = await API.get(`/api/admin/bookings/${id}`);
  if (!res.success || !res.data) {
    showToast(res.message || 'Failed to load booking details.', 'error');
    return;
  }

  const b = res.data;

  // Header and ID
  document.getElementById('detailBookingId').textContent = b.bookingId;
  const statusPill = document.getElementById('detailStatusPill');
  statusPill.className = `status-pill status-${b.status.toLowerCase()}`;
  statusPill.textContent = b.status;

  // Customer Info
  document.getElementById('customerNameText').textContent = b.customerName;
  document.getElementById('customerEmailText').textContent = b.customerEmail;
  document.getElementById('customerEmailText').href = `mailto:${b.customerEmail}`;
  document.getElementById('customerPhoneText').textContent = b.customerPhone;
  document.getElementById('customerPhoneText').href = `tel:${b.customerPhone}`;

  // WhatsApp Action Link (Pre-filled template)
  const whatsappBtn = document.getElementById('whatsappChatBtn');
  if (whatsappBtn && b.whatsAppLink) {
    whatsappBtn.href = b.whatsAppLink;
  }

  // Shoot Details
  document.getElementById('serviceText').textContent = b.service;
  document.getElementById('datesText').textContent =
    b.shootDays > 1
      ? `${b.startDateFormatted} to ${b.endDateFormatted} (${b.shootDays} Days)`
      : b.startDateFormatted;
  document.getElementById('durationText').textContent = b.dailyDuration;
  document.getElementById('locationText').textContent = b.location;
  document.getElementById('requirementsText').textContent = b.additionalRequirements || 'None specified';
  document.getElementById('visionMessageText').textContent = b.message || 'No additional notes provided';
  document.getElementById('createdDateText').textContent = b.createdAtFormatted;

  // Rejection Details
  const rejectionCard = document.getElementById('rejectionDetailsCard');
  if (b.status === 'Rejected') {
    document.getElementById('rejectionReasonText').textContent = b.rejectReason || 'Unavailable on requested dates';
    document.getElementById('rejectionNoteText').textContent = b.rejectionNote || 'No additional note';
    rejectionCard.style.display = 'block';
  } else {
    rejectionCard.style.display = 'none';
  }

  // Action Buttons state
  const approveBtn = document.getElementById('actionApproveBtn');
  const rejectBtn = document.getElementById('actionRejectBtn');
  const cancelBtn = document.getElementById('actionCancelBtn');

  if (b.status === 'Approved') {
    if (approveBtn) approveBtn.style.display = 'none';
    if (rejectBtn) rejectBtn.style.display = 'none';
    if (cancelBtn) cancelBtn.style.display = 'inline-block';
  } else if (b.status === 'Rejected' || b.status === 'Cancelled') {
    if (approveBtn) approveBtn.style.display = 'inline-block';
    if (rejectBtn) rejectBtn.style.display = 'none';
    if (cancelBtn) cancelBtn.style.display = 'none';
  } else {
    if (approveBtn) approveBtn.style.display = 'inline-block';
    if (rejectBtn) rejectBtn.style.display = 'inline-block';
    if (cancelBtn) cancelBtn.style.display = 'inline-block';
  }

  // Render Activity Timeline
  renderActivityTimeline(b.activities || []);
}

function renderActivityTimeline(activities) {
  const container = document.getElementById('activityTimelineList');
  if (!container) return;

  if (activities.length === 0) {
    container.innerHTML = `<li class="text-muted small">No activity recorded yet.</li>`;
    return;
  }

  container.innerHTML = activities
    .map(
      (act) => `
    <li class="timeline-item">
      <div class="timeline-dot"></div>
      <div class="fw-bold text-white small">${act.action}</div>
      <div class="text-muted small">${act.reason || ''}</div>
      <div class="text-secondary small mt-1">
        <span><i class="bi bi-person"></i> ${act.performedBy || 'System'}</span> • 
        <span><i class="bi bi-clock"></i> ${act.timestampFormatted}</span>
      </div>
    </li>
  `
    )
    .join('');
}

async function triggerApproveFromDetails() {
  if (confirm(`Approve booking #${currentBookingId}? Confirmation email will be automatically sent to the client.`)) {
    const res = await API.patch(`/api/admin/bookings/${currentBookingId}/approve`, {});
    if (res.success) {
      showToast(res.message || 'Booking approved!', 'success');
      loadBookingDetails(currentBookingId);
    } else {
      showToast(res.message || 'Failed to approve booking.', 'error');
    }
  }
}

function triggerRejectFromDetails() {
  const reason = prompt('Please enter the reason for rejecting this booking request:');
  if (reason === null) return;
  if (!reason.trim()) {
    showToast('Rejection reason cannot be empty.', 'error');
    return;
  }

  const note = prompt('Optional additional message for the client:') || '';

  API.patch(`/api/admin/bookings/${currentBookingId}/reject`, {
    rejectReason: reason.trim(),
    rejectionNote: note.trim(),
  }).then((res) => {
    if (res.success) {
      showToast(res.message || 'Booking rejected.', 'info');
      loadBookingDetails(currentBookingId);
    } else {
      showToast(res.message || 'Failed to reject booking.', 'error');
    }
  });
}

async function triggerCancelFromDetails() {
  if (confirm(`Are you sure you want to mark booking #${currentBookingId} as Cancelled?`)) {
    const res = await API.patch(`/api/admin/bookings/${currentBookingId}/cancel`, {
      reason: 'Cancelled from admin CRM',
    });
    if (res.success) {
      showToast(res.message || 'Booking cancelled.', 'info');
      loadBookingDetails(currentBookingId);
    } else {
      showToast(res.message || 'Failed to cancel booking.', 'error');
    }
  }
}

window.triggerApproveFromDetails = triggerApproveFromDetails;
window.triggerRejectFromDetails = triggerRejectFromDetails;
window.triggerCancelFromDetails = triggerCancelFromDetails;
