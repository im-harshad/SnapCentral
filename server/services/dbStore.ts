import fs from 'fs';
import path from 'path';
import mongoose, { Schema, Document, Model } from 'mongoose';

// In-Memory and JSON-Persistent Data Layer that mirrors Mongoose & works seamlessly with/without MongoDB Atlas
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'snapcentral_db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export interface IAdminUser {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  password: string;
  role: string;
  lastLogin?: Date;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface IBooking {
  id?: string;
  _id?: string;
  bookingId: string;
  service: string;
  shootDays: number;
  startDate: string;
  endDate: string;
  dailyDuration: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  location: string;
  message: string;
  additionalRequirements?: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
  rejectReason?: string;
  rejectionNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IBookingActivity {
  id?: string;
  _id?: string;
  bookingId: string;
  action: string;
  oldStatus?: string;
  newStatus?: string;
  reason?: string;
  performedBy?: string;
  timestamp: string;
}

export interface IService {
  id?: string;
  _id?: string;
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  image: string;
  icon: string;
  category: string;
  features: string[];
  sortOrder: number;
  isActive: boolean;
}

export interface IPortfolioItem {
  id?: string;
  _id?: string;
  title: string;
  description: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  thumbnailUrl: string;
  category: string;
  tags: string[];
  client?: string;
  location?: string;
  shootDate?: string;
  isFeatured: boolean;
  isVisible: boolean;
  sortOrder: number;
}

export interface IPortfolioCategory {
  id?: string;
  _id?: string;
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface IOffer {
  id?: string;
  _id?: string;
  title: string;
  description: string;
  badge?: string;
  image: string;
  ctaText: string;
  ctaUrl: string;
  startDate: string;
  endDate: string;
  priority: number;
  popupEnabled: boolean;
  isActive: boolean;
}

export interface ISiteContent {
  id?: string;
  _id?: string;
  key: string;
  data: any;
  updatedAt: string;
}

export interface ITestimonial {
  id?: string;
  _id?: string;
  name: string;
  photo: string;
  designation: string;
  company?: string;
  service?: string;
  testimonial: string;
  rating: number;
  isVisible: boolean;
  sortOrder: number;
}

export interface IClientBrand {
  id?: string;
  _id?: string;
  name: string;
  logo: string;
  website?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface IContactMessage {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'New' | 'Read' | 'Resolved';
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IBlockedDate {
  id?: string;
  _id?: string;
  startDate: string;
  endDate: string;
  reason: string;
  createdAt: string;
}

export interface ISocialLink {
  id?: string;
  platform: string;
  icon: string;
  url: string;
}

export interface ISiteSettings {
  businessName: string;
  tagline: string;
  logo: string;
  favicon?: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  businessHours: string;
  workingDays: string[];
  googleMapEmbed: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    twitter: string;
    youtube: string;
    behance: string;
    linkedin: string;
  };
  socialLinksList?: ISocialLink[];
  bookingNoticeDays: number;
  maxAdvanceBookingMonths: number;
  bookingDurations: string[];
}

export interface ISeoSettings {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonicalUrl: string;
  robotsTxt: string;
}

export interface INotification {
  id: string;
  title: string;
  message: string;
  type: 'booking' | 'message' | 'testimonial' | 'system';
  link?: string;
  isRead: boolean;
  createdAt: string;
}

// Database schema container
export interface SnapDbData {
  adminUsers: IAdminUser[];
  bookings: IBooking[];
  bookingActivities: IBookingActivity[];
  services: IService[];
  portfolioItems: IPortfolioItem[];
  portfolioCategories: IPortfolioCategory[];
  offers: IOffer[];
  siteContent: Record<string, any>;
  testimonials: ITestimonial[];
  clientBrands: IClientBrand[];
  contactMessages: IContactMessage[];
  blockedDates: IBlockedDate[];
  siteSettings: ISiteSettings;
  seoSettings: ISeoSettings;
  notifications?: INotification[];
  readNotifIds?: string[];
}

let dbMemory: SnapDbData = {
  adminUsers: [],
  bookings: [],
  bookingActivities: [],
  services: [],
  portfolioItems: [],
  portfolioCategories: [],
  offers: [],
  siteContent: {},
  testimonials: [],
  clientBrands: [],
  contactMessages: [],
  blockedDates: [],
  siteSettings: {} as any,
  seoSettings: {} as any,
  notifications: [],
  readNotifIds: [],
};

// Load database from file
export const loadDbFromFile = (): SnapDbData => {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      dbMemory = JSON.parse(raw);
      return dbMemory;
    }
  } catch (err) {
    console.error('Error loading DB from file:', err);
  }
  return dbMemory;
};

// Save database to file
export const saveDbToFile = () => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbMemory, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving DB to file:', err);
  }
};

export const getDb = () => dbMemory;
export const setDb = (newDb: SnapDbData) => {
  dbMemory = newDb;
  saveDbToFile();
};
