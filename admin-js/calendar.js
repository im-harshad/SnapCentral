/**
 * SNAPCENTRAL — Photographer CRM Interactive Calendar Script
 */

let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth(); // 0-indexed
let calendarEvents = [];

document.addEventListener('DOMContentLoaded', async () => {
  await checkAdminAuth();
  setupCalendarControls();
  loadCalendar();
});

function setupCalendarControls() {
  document.getElementById('prevMonthBtn')?.addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    renderCalendar();
  });

  document.getElementById('nextMonthBtn')?.addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    renderCalendar();
  });

  document.getElementById('blockDateForm')?.addEventListener('submit', handleBlockDateSubmit);
}

async function loadCalendar() {
  const res = await API.get('/api/admin/calendar');
  if (res.success && res.data) {
    calendarEvents = res.data.events || [];
    renderBlockedDatesList(res.data.blockedDates || []);
    renderCalendar();
  }
}

function renderCalendar() {
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const headerTitle = document.getElementById('calendarMonthYearTitle');
  if (headerTitle) {
    headerTitle.textContent = `${monthNames[currentMonth]} ${currentYear}`;
  }

  const container = document.getElementById('calendarDaysGrid');
  if (!container) return;

  container.innerHTML = '';

  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();

  // Previous month trailing days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dayNum = prevMonthDays - i;
    const cell = document.createElement('div');
    cell.className = 'calendar-day-cell other-month';
    cell.innerHTML = `<span class="small text-muted">${dayNum}</span>`;
    container.appendChild(cell);
  }

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === currentYear && today.getMonth() === currentMonth;

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement('div');
    const isToday = isCurrentMonth && today.getDate() === d;
    cell.className = `calendar-day-cell ${isToday ? 'today' : ''}`;

    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

    // Find events matching this date
    const dayEvents = calendarEvents.filter((ev) => {
      return dateStr >= ev.startDate && dateStr <= ev.endDate;
    });

    let eventsHtml = '';
    dayEvents.forEach((ev) => {
      let tagClass = 'cal-approved';
      if (ev.status === 'Pending') tagClass = 'cal-pending';
      if (ev.status === 'Blocked') tagClass = 'cal-blocked';

      eventsHtml += `
        <div class="calendar-event-tag ${tagClass}" title="${ev.title}">
          ${ev.type === 'booking' ? `<i class="bi bi-camera me-1"></i>` : `<i class="bi bi-lock me-1"></i>`}
          ${ev.title}
        </div>
      `;
    });

    cell.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-1">
        <span class="small ${isToday ? 'text-warning fw-bold' : 'text-white'}">${d}</span>
      </div>
      <div class="d-flex flex-column gap-1 overflow-hidden">
        ${eventsHtml}
      </div>
    `;

    container.appendChild(cell);
  }

  // Next month trailing days to fill out the last grid row
  const totalRendered = firstDayIndex + daysInMonth;
  const nextDays = (7 - (totalRendered % 7)) % 7;
  for (let j = 1; j <= nextDays; j++) {
    const cell = document.createElement('div');
    cell.className = 'calendar-day-cell other-month';
    cell.innerHTML = `<span class="small text-muted">${j}</span>`;
    container.appendChild(cell);
  }
}

function renderBlockedDatesList(blockedDates) {
  const container = document.getElementById('blockedDatesList');
  if (!container) return;

  if (blockedDates.length === 0) {
    container.innerHTML = `<div class="text-muted small py-2">No dates currently blocked on schedule.</div>`;
    return;
  }

  container.innerHTML = blockedDates
    .map(
      (b) => `
    <div class="d-flex align-items-center justify-content-between py-2 border-bottom border-secondary border-opacity-25">
      <div>
        <div class="fw-bold text-white small">${b.startDate} to ${b.endDate}</div>
        <div class="text-muted small">${b.reason || 'Unavailable'}</div>
      </div>
      <button class="btn btn-sm btn-outline-danger py-0 px-2" onclick="deleteBlock('${b.id || b._id}')" title="Remove Block">
        <i class="bi bi-trash"></i>
      </button>
    </div>
  `
    )
    .join('');
}

async function handleBlockDateSubmit(e) {
  e.preventDefault();
  const startDate = document.getElementById('blockStartDate').value;
  const endDate = document.getElementById('blockEndDate').value || startDate;
  const reason = document.getElementById('blockReason').value.trim();

  if (!startDate) {
    showToast('Start date is required.', 'error');
    return;
  }

  const res = await API.post('/api/admin/calendar/block', {
    startDate,
    endDate,
    reason: reason || 'Studio Closed / Private Shoot',
  });

  if (res.success) {
    showToast('Date(s) blocked on calendar.', 'success');
    document.getElementById('blockDateForm').reset();
    const modalEl = document.getElementById('blockDateModal');
    if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();
    loadCalendar();
  } else {
    showToast(res.message || 'Failed to block dates.', 'error');
  }
}

async function deleteBlock(id) {
  if (confirm('Remove this schedule block?')) {
    const res = await API.delete(`/api/admin/calendar/block/${id}`);
    if (res.success) {
      showToast('Blocked date removed.', 'info');
      loadCalendar();
    } else {
      showToast(res.message || 'Failed to remove block.', 'error');
    }
  }
}

window.deleteBlock = deleteBlock;
