/**
 * SNAPCENTRAL — Booking Status Tracking Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  initNavbarScroll();
  initInteractiveCursor();
  await loadSiteContent();

  const urlParams = new URLSearchParams(window.location.search);
  const idParam = urlParams.get('id');
  if (idParam) {
    const input = document.getElementById('searchBookingId');
    if (input) input.value = idParam.trim();
    fetchBookingStatus(idParam.trim());
  }

  const form = document.getElementById('trackingSearchForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      playShutterClickSound();
      const id = document.getElementById('searchBookingId').value.trim();
      if (!id || id.length !== 10) {
        showToast('Please enter a valid 10-digit Booking ID.', 'error');
        return;
      }
      fetchBookingStatus(id);
    });
  }
});

async function fetchBookingStatus(bookingId) {
  const resultCard = document.getElementById('statusResultCard');
  const loadingSpinner = document.getElementById('statusLoadingSpinner');
  const errorAlert = document.getElementById('statusErrorAlert');

  if (loadingSpinner) loadingSpinner.style.display = 'block';
  if (resultCard) {
    resultCard.style.display = 'none';
    resultCard.style.opacity = '0';
  }
  if (errorAlert) errorAlert.style.display = 'none';

  try {
    const res = await API.get(`/api/public/bookings/${bookingId}`);

    if (loadingSpinner) loadingSpinner.style.display = 'none';

    if (!res.success || !res.data) {
      if (errorAlert) {
        errorAlert.textContent = res.message || 'No booking record found for this ID.';
        errorAlert.style.display = 'block';
      }
      return;
    }

    const b = res.data;

    // Populate UI safely
    const elId = document.getElementById('resBookingId');
    if (elId) elId.textContent = b.bookingId;

    const elSrv = document.getElementById('resService');
    if (elSrv) elSrv.textContent = b.service;

    const elDates = document.getElementById('resDates');
    if (elDates) {
      elDates.textContent =
        b.shootDays > 1
          ? `${b.startDateFormatted} to ${b.endDateFormatted} (${b.shootDays} Days)`
          : b.startDateFormatted;
    }

    const elDur = document.getElementById('resDuration');
    if (elDur) elDur.textContent = b.dailyDuration;

    const elLoc = document.getElementById('resLocation');
    if (elLoc) elLoc.textContent = b.location;

    const elSub = document.getElementById('resSubmittedDate');
    if (elSub) elSub.textContent = b.createdAtFormatted;

    // Status Badge
    const statusBadge = document.getElementById('resStatusBadge');
    if (statusBadge) {
      statusBadge.className = `status-pill status-${(b.status || 'pending').toLowerCase()}`;
      statusBadge.textContent = b.status;
    }

    // Rejection note if any
    const rejectionBox = document.getElementById('rejectionReasonBox');
    if (rejectionBox) {
      if (b.status === 'Rejected' && b.rejectReason) {
        const rejectEl = document.getElementById('resRejectReason');
        if (rejectEl) rejectEl.textContent = b.rejectReason;
        rejectionBox.style.display = 'block';
      } else {
        rejectionBox.style.display = 'none';
      }
    }

    if (resultCard) {
      resultCard.style.display = 'block';
      resultCard.style.opacity = '1';
      resultCard.style.filter = 'none';
      resultCard.style.transform = 'none';
      resultCard.classList.add('in-focus');
    }
  } catch (err) {
    if (loadingSpinner) loadingSpinner.style.display = 'none';
    if (errorAlert) {
      errorAlert.textContent = 'Failed to fetch booking status details. Please try again.';
      errorAlert.style.display = 'block';
    }
  }
}

window.fetchBookingStatus = fetchBookingStatus;
