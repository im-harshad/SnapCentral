import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config({ override: true });

let isConnected = false;

export const connectDB = async (): Promise<boolean> => {
  if (isConnected) return true;

  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/snapcentral';
  console.log(`[Database] Attempting connection to: ${mongoUri.replace(/:([^@]+)@/, ':****@')}`);

  try {
    // Attempt Mongoose connection with a reasonable timeout
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000,
    });
    isConnected = true;
    console.log(`[Database] MongoDB Connected to host: ${conn.connection.host}`);
    return true;
  } catch (error: any) {
    console.warn(`[Database] MongoDB connection failed or no local server found: ${error.message}`);
    console.log(`[Database] Operating in persistent storage mode for container resilience.`);
    return false;
  }
};

export const getDbStatus = () => ({
  connected: mongoose.connection.readyState === 1,
  state: mongoose.connection.readyState,
});
