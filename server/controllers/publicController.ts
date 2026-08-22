import { Request, Response } from 'express';
import { getDb, saveDbToFile } from '../services/dbStore.js';
import { generateBookingId } from '../utils/generateBookingId.js';
import { validateBookingPayload } from '../validators/bookingValidator.js';
import {
  sendBookingConfirmationEmail,
  sendAdminNewBookingNotificationEmail,
} from '../services/emailService.js';
import { formatDisplayDate } from '../utils/formatters.js';

export const getSiteContent = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    return res.json({
      success: true,
      data: {
        content: db.siteContent || {},
        settings: db.siteSettings || {},
        seo: db.seoSettings || {},
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load site content.' });
  }
};

export const getServices = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const services = (db.services || [])
      .filter((s) => s.isActive)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

    return res.json({
      success: true,
      data: services,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load services.' });
  }
};

export const getPortfolio = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const { category, featured } = req.query;

    let items = (db.portfolioItems || []).filter((item) => item.isVisible !== false);

    if (category && category !== 'all') {
      items = items.filter(
        (item) => item.category?.toLowerCase() === String(category).toLowerCase()
      );
    }

    if (featured === 'true') {
      items = items.filter((item) => item.isFeatured === true);
    }

    items.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

    const categories = (db.portfolioCategories || [])
      .filter((c) => c.isActive)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

    return res.json({
      success: true,
      data: {
        items,
        categories,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load portfolio items.' });
  }
};

export const getOffers = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const today = new Date().toISOString().split('T')[0];

    const activeOffers = (db.offers || []).filter((offer) => {
      if (!offer.isActive) return false;
      if (offer.startDate && offer.startDate > today) return false;
      if (offer.endDate && offer.endDate < today) return false;
      return true;
    });

    activeOffers.sort((a, b) => (b.priority || 0) - (a.priority || 0));

    const popupOffer = activeOffers.find((o) => o.popupEnabled);

    return res.json({
      success: true,
      data: {
        offers: activeOffers,
        popupOffer: popupOffer || null,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load offers.' });
  }
};

export const getTestimonials = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const testimonials = (db.testimonials || [])
      .filter((t) => t.isVisible)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

    return res.json({
      success: true,
      data: testimonials,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load testimonials.' });
  }
};

export const getClientBrands = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const brands = (db.clientBrands || [])
      .filter((b) => b.isActive)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

    return res.json({
      success: true,
      data: brands,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load client brands.' });
  }
};

export const createBooking = async (req: Request, res: Response) => {
  try {
    const validation = validateBookingPayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message || 'Invalid booking request.',
      });
    }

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
      message,
      additionalRequirements,
    } = req.body;

    const bookingId = await generateBookingId();
    const nowIso = new Date().toISOString();

    const newBooking = {
      id: `book_${Date.now()}`,
      _id: `book_${Date.now()}`,
      bookingId,
      service: service.trim(),
      shootDays: parseInt(shootDays, 10),
      startDate: validation.startDateFormatted || startDate,
      endDate: validation.endDateFormatted || endDate,
      dailyDuration,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim().toLowerCase(),
      customerPhone: customerPhone.trim(),
      location: location.trim(),
      message: (message || '').trim(),
      additionalRequirements: (additionalRequirements || '').trim(),
      status: 'Pending' as const,
      rejectReason: '',
      rejectionNote: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const newActivity = {
      id: `act_${Date.now()}`,
      _id: `act_${Date.now()}`,
      bookingId,
      action: 'Booking Created',
      newStatus: 'Pending',
      reason: 'Customer submitted initial booking request',
      performedBy: customerName.trim(),
      timestamp: nowIso,
    };

    const newNotif = {
      id: `notif_book_${bookingId}`,
      title: 'New Booking Request',
      message: `${customerName.trim()} requested ${service.trim()} (${validation.startDateFormatted || startDate})`,
      type: 'booking' as const,
      link: '/admin/bookings',
      isRead: false,
      createdAt: nowIso,
    };

    const db = getDb();
    if (!db.notifications) db.notifications = [];
    db.bookings.unshift(newBooking);
    db.bookingActivities.unshift(newActivity);
    db.notifications.unshift(newNotif);
    saveDbToFile();

    // Trigger confirmation email asynchronously to Customer
    sendBookingConfirmationEmail({
      customerName: newBooking.customerName,
      customerEmail: newBooking.customerEmail,
      bookingId: newBooking.bookingId,
      service: newBooking.service,
      shootDays: newBooking.shootDays,
      startDate: newBooking.startDate,
      endDate: newBooking.endDate,
      dailyDuration: newBooking.dailyDuration,
      location: newBooking.location,
      status: newBooking.status,
    }).catch((err) => {
      console.error('[Async Customer Email Error]:', err.message);
    });

    // Trigger instant email notification asynchronously to Admin
    sendAdminNewBookingNotificationEmail({
      bookingId: newBooking.bookingId,
      service: newBooking.service,
      shootDays: newBooking.shootDays,
      startDate: newBooking.startDate,
      endDate: newBooking.endDate,
      dailyDuration: newBooking.dailyDuration,
      customerName: newBooking.customerName,
      customerEmail: newBooking.customerEmail,
      customerPhone: newBooking.customerPhone,
      location: newBooking.location,
      message: newBooking.message,
      additionalRequirements: newBooking.additionalRequirements,
      status: newBooking.status,
    }).catch((err) => {
      console.error('[Async Admin Email Error]:', err.message);
    });

    return res.status(201).json({
      success: true,
      message: 'Your photography booking request has been submitted successfully!',
      data: {
        bookingId: newBooking.bookingId,
        service: newBooking.service,
        shootDays: newBooking.shootDays,
        startDate: newBooking.startDate,
        endDate: newBooking.endDate,
        dailyDuration: newBooking.dailyDuration,
        status: newBooking.status,
      },
    });
  } catch (err: any) {
    console.error('[Create Booking Error]:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to process booking request. Please check your details and try again.',
    });
  }
};

export const getPublicBooking = async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    if (!bookingId || bookingId.length !== 10) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10-digit Booking ID.',
      });
    }

    const db = getDb();
    const booking = (db.bookings || []).find((b) => b.bookingId === bookingId.trim());

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: `No booking found with ID "${bookingId}". Please verify your 10-digit ID and try again.`,
      });
    }

    // Clean public response (NO internal _id, NO private notes)
    return res.json({
      success: true,
      data: {
        bookingId: booking.bookingId,
        service: booking.service,
        shootDays: booking.shootDays,
        startDate: booking.startDate,
        endDate: booking.endDate,
        startDateFormatted: formatDisplayDate(booking.startDate),
        endDateFormatted: formatDisplayDate(booking.endDate),
        dailyDuration: booking.dailyDuration,
        location: booking.location,
        status: booking.status,
        rejectReason: booking.status === 'Rejected' ? booking.rejectReason : undefined,
        createdAtFormatted: formatDisplayDate(booking.createdAt),
        updatedAtFormatted: formatDisplayDate(booking.updatedAt),
      },
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      message: 'Error fetching booking status.',
    });
  }
};

export const submitContactMessage = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Please enter your name.' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }
    if (!subject || subject.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Please provide a subject.' });
    }
    if (!message || message.trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Please enter a message (min 5 chars).' });
    }

    const nowIso = new Date().toISOString();
    const newMessage = {
      id: `msg_${Date.now()}`,
      _id: `msg_${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: (phone || '').trim(),
      subject: subject.trim(),
      message: message.trim(),
      status: 'New' as const,
      adminNotes: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const newNotif = {
      id: `notif_msg_${newMessage.id}`,
      title: 'New Contact Inquiry',
      message: `From ${newMessage.name}: "${newMessage.subject}"`,
      type: 'message' as const,
      link: '/admin/messages',
      isRead: false,
      createdAt: nowIso,
    };

    const db = getDb();
    if (!db.contactMessages) db.contactMessages = [];
    if (!db.notifications) db.notifications = [];
    db.contactMessages.unshift(newMessage);
    db.notifications.unshift(newNotif);
    saveDbToFile();

    return res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! We will get back to you within 24 hours.',
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to send message. Please try again.' });
  }
};
