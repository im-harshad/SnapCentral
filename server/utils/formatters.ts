/**
 * Formats a YYYY-MM-DD or ISO date string into a human-readable format.
 * Example: '2026-08-25' -> 'August 25, 2026'
 */
export const formatDisplayDate = (dateStr: string | Date | undefined): string => {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return String(dateStr);
  }
};

export const formatDisplayDateTime = (dateStr: string | Date | undefined): string => {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(dateStr);
  }
};

/**
 * Builds a safe WhatsApp message link for direct client communication.
 */
export const generateWhatsAppLink = (
  phone: string,
  customerName: string,
  bookingId: string,
  service: string,
  requestedDate: string
): string => {
  // Clean phone number: remove non-digits
  let cleanPhone = phone.replace(/[^0-9]/g, '');
  if (cleanPhone.length === 10) {
    cleanPhone = '1' + cleanPhone; // default US prefix if 10 digits
  }

  const message = `Hello ${customerName},

This is SnapCentral regarding your booking request.

Booking ID:
${bookingId}

Service:
${service}

Requested Date:
${requestedDate}

We would like to discuss the details with you.`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
};
