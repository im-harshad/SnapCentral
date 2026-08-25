import express from 'express';
import {
  adminLogin,
  adminLogout,
  getAdminProfile,
  updateAdminPassword,
  testEmailSystem,
} from '../controllers/adminAuthController.js';
import {
  getBookings,
  getBookingById,
  approveBooking,
  rejectBooking,
  cancelBooking,
} from '../controllers/adminBookingController.js';
import {
  getDashboardStats,
  getAdminServices,
  createService,
  updateService,
  deleteService,
  getAdminPortfolio,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
  createPortfolioCategory,
  deletePortfolioCategory,
  getAdminOffers,
  createOffer,
  updateOffer,
  deleteOffer,
  getAdminTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getAdminClientBrands,
  createClientBrand,
  updateClientBrand,
  deleteClientBrand,
  getAdminContactMessages,
  updateContactMessage,
  deleteContactMessage,
  getAdminContent,
  updateContentSection,
  getCalendarData,
  createBlockedDate,
  deleteBlockedDate,
  getAdminSettings,
  updateAdminSettings,
  getAdminSeo,
  updateAdminSeo,
} from '../controllers/adminCmsController.js';
import {
  getAdminNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../controllers/adminNotificationController.js';
import { handleFileUpload } from '../controllers/adminMediaController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';
import { authLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

// ADMIN AUTH
router.post('/auth/login', authLimiter, adminLogin);
router.post('/auth/logout', adminLogout);
router.get('/auth/me', requireAdmin, getAdminProfile);
router.patch('/auth/profile', requireAdmin, updateAdminPassword);

// NOTIFICATIONS
router.get('/notifications', requireAdmin, getAdminNotifications);
router.patch('/notifications/mark-all-read', requireAdmin, markAllNotificationsRead);
router.patch('/notifications/:id/read', requireAdmin, markNotificationRead);

// MEDIA UPLOAD
router.post('/upload', requireAdmin, upload.single('media'), handleFileUpload);

// DASHBOARD
router.get('/dashboard', requireAdmin, getDashboardStats);

// BOOKINGS
router.get('/bookings', requireAdmin, getBookings);
router.get('/bookings/:id', requireAdmin, getBookingById);
router.patch('/bookings/:id/approve', requireAdmin, approveBooking);
router.patch('/bookings/:id/reject', requireAdmin, rejectBooking);
router.patch('/bookings/:id/cancel', requireAdmin, cancelBooking);

// SERVICES
router.get('/services', requireAdmin, getAdminServices);
router.post('/services', requireAdmin, createService);
router.patch('/services/:id', requireAdmin, updateService);
router.delete('/services/:id', requireAdmin, deleteService);

// PORTFOLIO
router.get('/portfolio', requireAdmin, getAdminPortfolio);
router.post('/portfolio', requireAdmin, createPortfolioItem);
router.patch('/portfolio/:id', requireAdmin, updatePortfolioItem);
router.delete('/portfolio/:id', requireAdmin, deletePortfolioItem);
router.post('/portfolio/categories', requireAdmin, createPortfolioCategory);
router.delete('/portfolio/categories/:id', requireAdmin, deletePortfolioCategory);

// OFFERS
router.get('/offers', requireAdmin, getAdminOffers);
router.post('/offers', requireAdmin, createOffer);
router.patch('/offers/:id', requireAdmin, updateOffer);
router.delete('/offers/:id', requireAdmin, deleteOffer);

// CMS CONTENT
router.get('/content', requireAdmin, getAdminContent);
router.patch('/content/:key', requireAdmin, updateContentSection);

// TESTIMONIALS
router.get('/testimonials', requireAdmin, getAdminTestimonials);
router.post('/testimonials', requireAdmin, createTestimonial);
router.patch('/testimonials/:id', requireAdmin, updateTestimonial);
router.delete('/testimonials/:id', requireAdmin, deleteTestimonial);

// CLIENT BRANDS
router.get('/clients', requireAdmin, getAdminClientBrands);
router.post('/clients', requireAdmin, createClientBrand);
router.patch('/clients/:id', requireAdmin, updateClientBrand);
router.delete('/clients/:id', requireAdmin, deleteClientBrand);

// CONTACT MESSAGES
router.get('/messages', requireAdmin, getAdminContactMessages);
router.patch('/messages/:id', requireAdmin, updateContactMessage);
router.delete('/messages/:id', requireAdmin, deleteContactMessage);

// CALENDAR
router.get('/calendar', requireAdmin, getCalendarData);
router.post('/calendar/block', requireAdmin, createBlockedDate);
router.delete('/calendar/block/:id', requireAdmin, deleteBlockedDate);

// BUSINESS SETTINGS
router.get('/settings', requireAdmin, getAdminSettings);
router.patch('/settings', requireAdmin, updateAdminSettings);

// SEO
router.get('/seo', requireAdmin, getAdminSeo);
router.patch('/seo', requireAdmin, updateAdminSeo);

// AUTH & SECURITY
router.post('/auth/login', authLimiter, adminLogin);
router.post('/auth/logout', adminLogout);
router.get('/auth/me', requireAdmin, getAdminProfile);
router.put('/auth/profile', requireAdmin, updateAdminPassword);
router.post('/test-email', requireAdmin, testEmailSystem);

export default router;
