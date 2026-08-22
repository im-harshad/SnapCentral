import { Request, Response } from 'express';
import { getDb, saveDbToFile } from '../services/dbStore.js';
import { checkAvailability } from '../validators/bookingValidator.js';
import {
  sendBookingApprovalEmail,
  sendBookingRejectionEmail,
  sendBookingCancellationEmail,
} from '../services/emailService.js';
import {
  formatDisplayDate,
  formatDisplayDateTime,
  generateWhatsAppLink,
} from '../utils/formatters.js';

export const getBookings = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const {
      search,
      status,
      service,
      startDate,
      endDate,
      page = '1',
      limit = '10',
    } = req.query;

    let filtered = [...(db.bookings || [])];

    // Search by ID, customer name, email, phone, location
    if (search && typeof search === 'string' && search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(
        (b) =>
          b.bookingId.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.customerEmail.toLowerCase().includes(q) ||
          b.customerPhone.toLowerCase().includes(q) ||
          b.location.toLowerCase().includes(q)
      );
    }

    // Filter by status
    if (status && typeof status === 'string' && status !== 'all') {
      filtered = filtered.filter(
        (b) => b.status.toLowerCase() === status.toLowerCase()
      );
    }

    // Filter by service
    if (service && typeof service === 'string' && service !== 'all') {
      filtered = filtered.filter(
        (b) => b.service.toLowerCase() === service.toLowerCase()
      );
    }

    // Filter by date range
    if (startDate && typeof startDate === 'string') {
      filtered = filtered.filter((b) => b.startDate >= startDate);
    }
    if (endDate && typeof endDate === 'string') {
      filtered = filtered.filter((b) => b.endDate <= endDate);
    }

    // Sort newest first
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const totalCount = filtered.length;
    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.max(1, parseInt(String(limit), 10) || 10);
    const startIndex = (pageNum - 1) * limitNum;
    const paginated = filtered.slice(startIndex, startIndex + limitNum);

    const formattedList = paginated.map((b) => ({
      id: b.id || b._id,
      bookingId: b.bookingId,
      service: b.service,
      shootDays: b.shootDays,
      startDate: b.startDate,
      endDate: b.endDate,
      startDateFormatted: formatDisplayDate(b.startDate),
      endDateFormatted: formatDisplayDate(b.endDate),
      dailyDuration: b.dailyDuration,
      customerName: b.customerName,
      customerEmail: b.customerEmail,
      customerPhone: b.customerPhone,
      location: b.location,
      status: b.status,
      createdAt: b.createdAt,
      createdAtFormatted: formatDisplayDateTime(b.createdAt),
    }));

    return res.json({
      success: true,
      data: {
        bookings: formattedList,
        pagination: {
          total: totalCount,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalCount / limitNum),
        },
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to fetch bookings.' });
  }
};

export const getBookingById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // Can be bookingId or internal id
    const db = getDb();
    const booking = (db.bookings || []).find(
      (b) => b.bookingId === id || b.id === id || b._id === id
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const activities = (db.bookingActivities || [])
      .filter((a) => a.bookingId === booking.bookingId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .map((a) => ({
        ...a,
        timestampFormatted: formatDisplayDateTime(a.timestamp),
      }));

    const whatsAppLink = generateWhatsAppLink(
      booking.customerPhone,
      booking.customerName,
      booking.bookingId,
      booking.service,
      formatDisplayDate(booking.startDate)
    );

    return res.json({
      success: true,
      data: {
        ...booking,
        startDateFormatted: formatDisplayDate(booking.startDate),
        endDateFormatted: formatDisplayDate(booking.endDate),
        createdAtFormatted: formatDisplayDateTime(booking.createdAt),
        updatedAtFormatted: formatDisplayDateTime(booking.updatedAt),
        whatsAppLink,
        activities,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to fetch booking details.' });
  }
};

export const approveBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    const booking = (db.bookings || []).find(
      (b) => b.bookingId === id || b.id === id || b._id === id
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.status === 'Approved') {
      return res.status(400).json({ success: false, message: 'Booking is already approved.' });
    }

    // Requirement 31 & 42: Availability must be checked again when admin approves a booking
    const availability = checkAvailability(booking.startDate, booking.endDate, booking.bookingId);
    if (!availability.available) {
      return res.status(409).json({
        success: false,
        message: `Cannot approve: ${availability.reason}`,
      });
    }

    const oldStatus = booking.status;
    booking.status = 'Approved';
    booking.rejectReason = '';
    booking.rejectionNote = '';
    const nowIso = new Date().toISOString();
    booking.updatedAt = nowIso;

    // Record Activity
    const adminUser = (req.session as any).adminUser?.name || 'Photographer';
    const activity = {
      id: `act_${Date.now()}`,
      _id: `act_${Date.now()}`,
      bookingId: booking.bookingId,
      action: 'Booking Approved',
      oldStatus,
      newStatus: 'Approved',
      reason: 'Approved by studio lead',
      performedBy: adminUser,
      timestamp: nowIso,
    };
    db.bookingActivities.unshift(activity);
    saveDbToFile();

    // Send Approval Email asynchronously
    sendBookingApprovalEmail({
      customerName: booking.customerName,
      customerEmail: booking.customerEmail,
      bookingId: booking.bookingId,
      service: booking.service,
      shootDays: booking.shootDays,
      startDate: booking.startDate,
      endDate: booking.endDate,
      dailyDuration: booking.dailyDuration,
      location: booking.location,
      status: 'Approved',
    }).catch((err) => {
      console.error('[Approval Email Error]:', err.message);
    });

    return res.json({
      success: true,
      message: `Booking #${booking.bookingId} has been successfully approved. Confirmation email dispatched.`,
      data: {
        bookingId: booking.bookingId,
        status: booking.status,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to approve booking.' });
  }
};

export const rejectBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { rejectReason, rejectionNote } = req.body;

    if (!rejectReason || typeof rejectReason !== 'string' || !rejectReason.trim()) {
      return res.status(400).json({
        success: false,
        message: 'A rejection reason is required.',
      });
    }

    const db = getDb();
    const booking = (db.bookings || []).find(
      (b) => b.bookingId === id || b.id === id || b._id === id
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const oldStatus = booking.status;
    booking.status = 'Rejected';
    booking.rejectReason = rejectReason.trim();
    booking.rejectionNote = (rejectionNote || '').trim();
    const nowIso = new Date().toISOString();
    booking.updatedAt = nowIso;

    // Record Activity
    const adminUser = (req.session as any).adminUser?.name || 'Photographer';
    const activity = {
      id: `act_${Date.now()}`,
      _id: `act_${Date.now()}`,
      bookingId: booking.bookingId,
      action: 'Booking Rejected',
      oldStatus,
      newStatus: 'Rejected',
      reason: rejectReason.trim(),
      performedBy: adminUser,
      timestamp: nowIso,
    };
    db.bookingActivities.unshift(activity);
    saveDbToFile();

    // Send Rejection Email asynchronously
    sendBookingRejectionEmail({
      customerName: booking.customerName,
      customerEmail: booking.customerEmail,
      bookingId: booking.bookingId,
      service: booking.service,
      shootDays: booking.shootDays,
      startDate: booking.startDate,
      endDate: booking.endDate,
      dailyDuration: booking.dailyDuration,
      location: booking.location,
      status: 'Rejected',
      rejectReason: booking.rejectReason,
      rejectionNote: booking.rejectionNote,
    }).catch((err) => {
      console.error('[Rejection Email Error]:', err.message);
    });

    return res.json({
      success: true,
      message: `Booking #${booking.bookingId} has been rejected. Notification email sent to client.`,
      data: {
        bookingId: booking.bookingId,
        status: booking.status,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to reject booking.' });
  }
};

export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const db = getDb();
    const booking = (db.bookings || []).find(
      (b) => b.bookingId === id || b.id === id || b._id === id
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const oldStatus = booking.status;
    booking.status = 'Cancelled';
    const nowIso = new Date().toISOString();
    booking.updatedAt = nowIso;

    const adminUser = (req.session as any).adminUser?.name || 'Photographer';
    const activity = {
      id: `act_${Date.now()}`,
      _id: `act_${Date.now()}`,
      bookingId: booking.bookingId,
      action: 'Booking Cancelled',
      oldStatus,
      newStatus: 'Cancelled',
      reason: reason || 'Cancelled by admin/customer',
      performedBy: adminUser,
      timestamp: nowIso,
    };
    db.bookingActivities.unshift(activity);
    saveDbToFile();

    // Send Cancellation Email asynchronously
    sendBookingCancellationEmail({
      customerName: booking.customerName,
      customerEmail: booking.customerEmail,
      bookingId: booking.bookingId,
      service: booking.service,
      shootDays: booking.shootDays,
      startDate: booking.startDate,
      endDate: booking.endDate,
      dailyDuration: booking.dailyDuration,
      location: booking.location,
      status: 'Cancelled',
      rejectReason: reason || 'Cancelled by studio admin',
    }).catch((err) => {
      console.error('[Cancellation Email Error]:', err.message);
    });

    return res.json({
      success: true,
      message: `Booking #${booking.bookingId} has been marked as Cancelled. Client notification sent.`,
      data: {
        bookingId: booking.bookingId,
        status: booking.status,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to cancel booking.' });
  }
};
