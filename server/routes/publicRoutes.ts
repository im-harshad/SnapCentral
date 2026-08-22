import express from 'express';
import {
  getSiteContent,
  getServices,
  getPortfolio,
  getOffers,
  getTestimonials,
  getClientBrands,
  createBooking,
  getPublicBooking,
  submitContactMessage,
} from '../controllers/publicController.js';
import { bookingLimiter, contactLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

// Public Content & Catalog APIs
router.get('/site-content', getSiteContent);
router.get('/services', getServices);
router.get('/portfolio', getPortfolio);
router.get('/offers', getOffers);
router.get('/testimonials', getTestimonials);
router.get('/clients', getClientBrands);

// Public Booking Request API & Status Tracking API
router.post('/bookings', bookingLimiter, createBooking);
router.get('/bookings/:bookingId', getPublicBooking);

// Public Contact Form Submission
router.post('/contact', contactLimiter, submitContactMessage);

export default router;
