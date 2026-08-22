import { getDb } from '../services/dbStore.js';
import { BookingModel } from '../models/Booking.js';
import mongoose from 'mongoose';

/**
 * Generates an exact 10-digit unique numeric booking ID.
 * Example: '5839201746'
 */
export const generateBookingId = async (): Promise<string> => {
  let unique = false;
  let candidateId = '';
  let attempts = 0;

  while (!unique && attempts < 100) {
    attempts++;
    // First digit between 1-9 so it's always 10 digits
    const firstDigit = Math.floor(Math.random() * 9) + 1;
    const remainingDigits = Math.floor(Math.random() * 1000000000)
      .toString()
      .padStart(9, '0');
    candidateId = `${firstDigit}${remainingDigits}`;

    // Check uniqueness in in-memory/file store
    const db = getDb();
    const existsInMemory = (db.bookings || []).some((b) => b.bookingId === candidateId);

    // If mongoose is connected, check mongoose model too
    let existsInMongo = false;
    if (mongoose.connection.readyState === 1) {
      const found = await BookingModel.findOne({ bookingId: candidateId });
      existsInMongo = !!found;
    }

    if (!existsInMemory && !existsInMongo) {
      unique = true;
    }
  }

  if (!unique) {
    // Fallback based on timestamp if random collisions occur
    const ts = Date.now().toString().slice(-10);
    return ts.padStart(10, '7');
  }

  return candidateId;
};
