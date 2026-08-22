/**
 * SNAPCENTRAL — Booking System Client Script
 * Handles multi-day continuous selection, instant date validation, and submission
 */

let selectedDays = 1;

document.addEventListener('DOMContentLoaded', async () => {
  initNavbarScroll();
  initInteractiveCursor();
  await loadSiteContent();
  await populateServicesDropdown();
  setupDayButtons();
  setupDateListeners();
  setupBookingForm();

  // Pre-select service from URL query if present
  const urlParams = new URLSearchParams(window.location.search);
  const serviceParam = urlParams.get('service');
  if (serviceParam) {
    const serviceSelect = document.getElementById('bookingService');
    if (serviceSelect) {
      serviceSelect.value = serviceParam;
    }
  }
});

async function populateServicesDropdown() {
  const select = document.getElementById('bookingService');
  if (!select) return;

  const res = await API.get('/api/public/services');
  if (res.success && res.data) {
    select.innerHTML = '<option value="">-- Choose Photography Service --</option>';
    res.data.forEach((srv) => {
      const opt = document.createElement('option');
      opt.value = srv.title;
      opt.textContent = srv.title;
      select.appendChild(opt);
    });
  }
}

function setupDayButtons() {
  const dayButtons = document.querySelectorAll('.day-select-btn');
  dayButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      dayButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedDays = parseInt(btn.dataset.days, 10) || 1;
      document.getElementById('shootDaysInput').value = selectedDays;
      updateCalculatedEndDate();
    });
  });
}

function setupDateListeners() {
  const startDateInput = document.getElementById('bookingStartDate');
  if (!startDateInput) return;

  // Set minimum date to +2 days from today
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 2);
  const minDateStr = minDate.toISOString().split('T')[0];
  startDateInput.min = minDateStr;

  startDateInput.addEventListener('change', () => {
    updateCalculatedEndDate();
  });
}

function updateCalculatedEndDate() {
  const startDateInput = document.getElementById('bookingStartDate');
  const endDateDisplay = document.getElementById('calculatedEndDateDisplay');
  const endDateInput = document.getElementById('bookingEndDate');

  if (!startDateInput || !startDateInput.value) {
    if (endDateDisplay) endDateDisplay.textContent = 'Select start date';
    return;
  }

  const parts = startDateInput.value.split('-').map(Number);
  if (parts.length !== 3) return;

  const start = new Date(parts[0], parts[1] - 1, parts[2]);
  if (isNaN(start.getTime())) return;

  const end = new Date(start);
  end.setDate(end.getDate() + (selectedDays - 1));

  const year = end.getFullYear();
  const month = String(end.getMonth() + 1).padStart(2, '0');
  const day = String(end.getDate()).padStart(2, '0');
  const endStr = `${year}-${month}-${day}`;

  if (endDateInput) endDateInput.value = endStr;
  if (endDateDisplay) {
    if (selectedDays === 1) {
      endDateDisplay.textContent = `${formatDisplayDate(startDateInput.value)} (Single Day)`;
    } else {
      endDateDisplay.textContent = `${formatDisplayDate(startDateInput.value)} to ${formatDisplayDate(endStr)} (${selectedDays} Continuous Days)`;
    }
  }
}

function setupBookingForm() {
  const form = document.getElementById('bookingRequestForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('submitBookingBtn');
    const originalText = submitBtn.innerHTML;

    // Read form values
    const service = document.getElementById('bookingService').value;
    const shootDays = parseInt(document.getElementById('shootDaysInput').value, 10) || 1;
    const startDate = document.getElementById('bookingStartDate').value;
    const endDate = document.getElementById('bookingEndDate').value;
    const dailyDuration = document.getElementById('bookingDuration').value;
    const customerName = document.getElementById('customerName').value.trim();
    const customerEmail = document.getElementById('customerEmail').value.trim();
    const customerPhone = document.getElementById('customerPhone').value.trim();
    const location = document.getElementById('shootLocation').value.trim();
    const additionalRequirements = document.getElementById('additionalRequirements').value.trim();
    const message = document.getElementById('shootVisionMessage').value.trim();

    if (!service) {
      showToast('Please select a photography service.', 'error');
      return;
    }
    if (!startDate) {
      showToast('Please select a start date.', 'error');
      return;
    }
    if (!customerName || customerName.length < 2) {
      showToast('Please provide your full name.', 'error');
      return;
    }
    if (!customerEmail || !customerEmail.includes('@')) {
      showToast('Please provide a valid email address.', 'error');
      return;
    }
    if (!customerPhone) {
      showToast('Please provide your phone number.', 'error');
      return;
    }
    if (!location) {
      showToast('Please enter the shoot location/city.', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Processing Request...`;

    const payload = {
      service,
      shootDays,
      startDate,
      endDate,
      dailyDuration,
      customerName,
      customerEmail,
      customerPhone,
      location,
      additionalRequirements,
      message,
    };

    const res = await API.post('/api/public/bookings', payload);

    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;

    if (!res.success) {
      showToast(res.message || 'Booking submission failed. Please check your inputs.', 'error');
      return;
    }

    // Show Success Modal with 10-digit Booking ID
    const modalEl = document.getElementById('bookingSuccessModal');
    if (modalEl) {
      document.getElementById('successBookingId').textContent = res.data.bookingId;
      document.getElementById('successServiceName').textContent = res.data.service;
      document.getElementById('successDates').textContent =
        res.data.shootDays > 1
          ? `${formatDisplayDate(res.data.startDate)} to ${formatDisplayDate(res.data.endDate)} (${res.data.shootDays} Days)`
          : formatDisplayDate(res.data.startDate);

      document.getElementById('trackBookingLink').href = `/booking-status?id=${res.data.bookingId}`;

      const modal = new bootstrap.Modal(modalEl);
      modal.show();

      form.reset();
      updateCalculatedEndDate();
    } else {
      showToast(`Booking submitted! Your ID is: ${res.data.bookingId}`, 'success', 8000);
      window.location.href = `/booking-status?id=${res.data.bookingId}`;
    }
  });
}
