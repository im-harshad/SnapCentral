import { getDb } from '../services/dbStore.js';

export interface BookingValidationResult {
  valid: boolean;
  message?: string;
  startDateFormatted?: string;
  endDateFormatted?: string;
}

/**
 * Validates a booking request payload against all business rules.
 */
export const validateBookingPayload = (data: any): BookingValidationResult => {
  const {
    service,
    shootDays,
    startDate,
    endDate,
    dailyDuration,
    customerName,
    customerEmail,
    customerPhone,
    location,
  } = data;

  if (!service || typeof service !== 'string' || !service.trim()) {
    return { valid: false, message: 'Please select a valid photography service.' };
  }

  const daysNum = parseInt(shootDays, 10);
  if (isNaN(daysNum) || daysNum < 1 || daysNum > 30) {
    return { valid: false, message: 'Shoot days must be between 1 and 30 continuous days.' };
  }

  if (!startDate || typeof startDate !== 'string') {
    return { valid: false, message: 'Please select a valid start date.' };
  }

  if (!customerName || typeof customerName !== 'string' || customerName.trim().length < 2) {
    return { valid: false, message: 'Please enter your full name (minimum 2 characters).' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!customerEmail || !emailRegex.test(customerEmail.trim())) {
    return { valid: false, message: 'Please provide a valid email address.' };
  }

  if (!customerPhone || typeof customerPhone !== 'string' || customerPhone.trim().length < 7) {
    return { valid: false, message: 'Please provide a valid phone number.' };
  }

  if (!location || typeof location !== 'string' || location.trim().length < 2) {
    return { valid: false, message: 'Please specify the shoot location or city.' };
  }

  if (!dailyDuration || typeof dailyDuration !== 'string') {
    return { valid: false, message: 'Please select your preferred daily shoot duration.' };
  }

  // Date validations (Timezone-safe YYYY-MM-DD parsing)
  const startParts = startDate.split('-').map(Number);
  if (startParts.length !== 3) {
    return { valid: false, message: 'Invalid start date format (expected YYYY-MM-DD).' };
  }
  const start = new Date(startParts[0], startParts[1] - 1, startParts[2]);
  if (isNaN(start.getTime())) {
    return { valid: false, message: 'Invalid start date format (expected YYYY-MM-DD).' };
  }

  // Check past dates
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const db = getDb();
  const noticeDays = db.siteSettings?.bookingNoticeDays || 2;
  const minDate = new Date(today);
  minDate.setDate(minDate.getDate() + noticeDays);

  if (start < minDate) {
    return {
      valid: false,
      message: `Bookings require at least ${noticeDays} day(s) advance notice. Please select a date starting on or after ${minDate.toISOString().split('T')[0]}.`,
    };
  }

  // Calculate expected continuous end date
  const expectedEnd = new Date(start);
  expectedEnd.setDate(expectedEnd.getDate() + (daysNum - 1));
  const ey = expectedEnd.getFullYear();
  const em = String(expectedEnd.getMonth() + 1).padStart(2, '0');
  const ed = String(expectedEnd.getDate()).padStart(2, '0');
  const expectedEndStr = `${ey}-${em}-${ed}`;

  const providedEnd = endDate ? endDate : expectedEndStr;
  if (providedEnd !== expectedEndStr) {
    return {
      valid: false,
      message: `For ${daysNum} continuous shoot days starting ${startDate}, the end date must be ${expectedEndStr}. Gaps in dates are not allowed.`,
    };
  }

  // Check max advance window (e.g. 12 months)
  const maxAdvanceMonths = db.siteSettings?.maxAdvanceBookingMonths || 12;
  const maxDate = new Date(today);
  maxDate.setMonth(maxDate.getMonth() + maxAdvanceMonths);

  if (start > maxDate) {
    return {
      valid: false,
      message: `Bookings can only be scheduled up to ${maxAdvanceMonths} months in advance.`,
    };
  }

  // Check conflicts with blocked dates and approved bookings
  const availability = checkAvailability(startDate, expectedEndStr);
  if (!availability.available) {
    return { valid: false, message: availability.reason };
  }

  return {
    valid: true,
    startDateFormatted: startDate,
    endDateFormatted: expectedEndStr,
  };
};

/**
 * Checks if a date range conflicts with blocked dates or existing approved bookings.
 */
export const checkAvailability = (
  startDateStr: string,
  endDateStr: string,
  excludeBookingId?: string
): { available: boolean; reason?: string } => {
  const db = getDb();
  const reqStart = new Date(startDateStr + 'T00:00:00').getTime();
  const reqEnd = new Date(endDateStr + 'T23:59:59').getTime();

  // 1. Check Blocked Dates
  for (const block of db.blockedDates || []) {
    const bStart = new Date(block.startDate + 'T00:00:00').getTime();
    const bEnd = new Date(block.endDate + 'T23:59:59').getTime();

    // Check overlap: max(start1, start2) <= min(end1, end2)
    if (Math.max(reqStart, bStart) <= Math.min(reqEnd, bEnd)) {
      return {
        available: false,
        reason: `Selected date range overlaps with studio blocked schedule: "${block.reason || 'Unavailable'}".`,
      };
    }
  }

  // 2. Check Approved Bookings
  for (const booking of db.bookings || []) {
    if (booking.status !== 'Approved') continue;
    if (excludeBookingId && booking.bookingId === excludeBookingId) continue;

    const bookStart = new Date(booking.startDate + 'T00:00:00').getTime();
    const bookEnd = new Date(booking.endDate + 'T23:59:59').getTime();

    if (Math.max(reqStart, bookStart) <= Math.min(reqEnd, bookEnd)) {
      return {
        available: false,
        reason: `Selected date range conflicts with an existing approved shoot for "${booking.service}". Please select alternative dates.`,
      };
    }
  }

  return { available: true };
};
