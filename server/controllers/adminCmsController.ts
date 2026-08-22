import { Request, Response } from 'express';
import { getDb, saveDbToFile } from '../services/dbStore.js';
import { formatDisplayDate } from '../utils/formatters.js';

// 1. Dashboard Overview Analytics (Strictly NO pricing/revenue)
export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const bookings = db.bookings || [];
    const now = new Date();
    const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const todayStr = now.toISOString().split('T')[0];

    const totalBookings = bookings.length;
    const pending = bookings.filter((b) => b.status === 'Pending').length;
    const approved = bookings.filter((b) => b.status === 'Approved').length;
    const rejected = bookings.filter((b) => b.status === 'Rejected').length;
    const cancelled = bookings.filter((b) => b.status === 'Cancelled').length;

    const thisMonth = bookings.filter(
      (b) => b.startDate?.startsWith(currentYearMonth) || b.createdAt?.startsWith(currentYearMonth)
    ).length;

    const upcomingShoots = bookings
      .filter((b) => b.status === 'Approved' && b.startDate >= todayStr)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .slice(0, 5)
      .map((b) => ({
        id: b.id || b._id,
        bookingId: b.bookingId,
        service: b.service,
        customerName: b.customerName,
        startDate: b.startDate,
        startDateFormatted: formatDisplayDate(b.startDate),
        location: b.location,
      }));

    const newMessages = (db.contactMessages || []).filter((m) => m.status === 'New').length;
    const activePortfolio = (db.portfolioItems || []).filter((p) => p.isVisible !== false).length;
    const activeOffers = (db.offers || []).filter((o) => o.isActive).length;

    const recentBookings = bookings
      .slice(0, 5)
      .map((b) => ({
        id: b.id || b._id,
        bookingId: b.bookingId,
        service: b.service,
        customerName: b.customerName,
        startDate: b.startDate,
        startDateFormatted: formatDisplayDate(b.startDate),
        status: b.status,
      }));

    return res.json({
      success: true,
      data: {
        stats: {
          totalBookings,
          pending,
          approved,
          rejected,
          cancelled,
          thisMonth,
          newMessages,
          activePortfolio,
          activeOffers,
        },
        upcomingShoots,
        recentBookings,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load dashboard metrics.' });
  }
};

// 2. Services Management
export const getAdminServices = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const services = [...(db.services || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    return res.json({ success: true, data: services });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to fetch services.' });
  }
};

export const createService = async (req: Request, res: Response) => {
  try {
    const { title, slug, description, shortDescription, image, icon, category, features, sortOrder, isActive } = req.body;
    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required.' });
    }

    const db = getDb();
    const serviceSlug = slug ? slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-') : title.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');

    const newService = {
      id: `srv_${Date.now()}`,
      _id: `srv_${Date.now()}`,
      title: title.trim(),
      slug: serviceSlug,
      description: description.trim(),
      shortDescription: shortDescription || '',
      image: image || 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
      icon: icon || 'bi-camera',
      category: category || 'General',
      features: Array.isArray(features) ? features : (features ? String(features).split('\n').map(s => s.trim()).filter(Boolean) : []),
      sortOrder: Number(sortOrder) || 0,
      isActive: isActive !== false,
    };

    if (!db.services) db.services = [];
    db.services.push(newService);
    saveDbToFile();

    return res.status(201).json({ success: true, message: 'Service created successfully.', data: newService });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to create service.' });
  }
};

export const updateService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    const service = (db.services || []).find((s) => s.id === id || s._id === id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    const { title, slug, description, shortDescription, image, icon, category, features, sortOrder, isActive } = req.body;

    if (title !== undefined) service.title = title.trim();
    if (slug !== undefined) service.slug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
    if (description !== undefined) service.description = description.trim();
    if (shortDescription !== undefined) service.shortDescription = shortDescription;
    if (image !== undefined) service.image = image;
    if (icon !== undefined) service.icon = icon;
    if (category !== undefined) service.category = category;
    if (features !== undefined) {
      service.features = Array.isArray(features) ? features : String(features).split('\n').map(s => s.trim()).filter(Boolean);
    }
    if (sortOrder !== undefined) service.sortOrder = Number(sortOrder);
    if (isActive !== undefined) service.isActive = Boolean(isActive);

    saveDbToFile();
    return res.json({ success: true, message: 'Service updated successfully.', data: service });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to update service.' });
  }
};

export const deleteService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    const initialLen = db.services.length;
    db.services = (db.services || []).filter((s) => s.id !== id && s._id !== id);

    if (db.services.length === initialLen) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    saveDbToFile();
    return res.json({ success: true, message: 'Service deleted successfully.' });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to delete service.' });
  }
};

// 3. Portfolio Items Management
export const getAdminPortfolio = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const items = [...(db.portfolioItems || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    const categories = [...(db.portfolioCategories || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    return res.json({ success: true, data: { items, categories } });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load portfolio items.' });
  }
};

export const createPortfolioItem = async (req: Request, res: Response) => {
  try {
    const { title, description, mediaType, mediaUrl, thumbnailUrl, category, tags, client, location, shootDate, isFeatured, isVisible, sortOrder } = req.body;

    if (!title || !mediaUrl || !category) {
      return res.status(400).json({ success: false, message: 'Title, media URL, and category are required.' });
    }

    const newItem = {
      id: `port_${Date.now()}`,
      _id: `port_${Date.now()}`,
      title: title.trim(),
      description: (description || '').trim(),
      mediaType: mediaType === 'video' ? ('video' as const) : ('image' as const),
      mediaUrl: mediaUrl.trim(),
      thumbnailUrl: thumbnailUrl ? thumbnailUrl.trim() : mediaUrl.trim(),
      category: category.trim().toLowerCase(),
      tags: Array.isArray(tags) ? tags : (tags ? String(tags).split(',').map(t => t.trim()).filter(Boolean) : []),
      client: client || '',
      location: location || '',
      shootDate: shootDate || '',
      isFeatured: Boolean(isFeatured),
      isVisible: isVisible !== false,
      sortOrder: Number(sortOrder) || 0,
    };

    const db = getDb();
    if (!db.portfolioItems) db.portfolioItems = [];
    db.portfolioItems.push(newItem);
    saveDbToFile();

    return res.status(201).json({ success: true, message: 'Portfolio item added successfully.', data: newItem });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to create portfolio item.' });
  }
};

export const updatePortfolioItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    const item = (db.portfolioItems || []).find((p) => p.id === id || p._id === id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Portfolio item not found.' });
    }

    const { title, description, mediaType, mediaUrl, thumbnailUrl, category, tags, client, location, shootDate, isFeatured, isVisible, sortOrder } = req.body;

    if (title !== undefined) item.title = title.trim();
    if (description !== undefined) item.description = description.trim();
    if (mediaType !== undefined) item.mediaType = mediaType === 'video' ? 'video' : 'image';
    if (mediaUrl !== undefined) item.mediaUrl = mediaUrl.trim();
    if (thumbnailUrl !== undefined) item.thumbnailUrl = thumbnailUrl.trim();
    if (category !== undefined) item.category = category.trim().toLowerCase();
    if (tags !== undefined) {
      item.tags = Array.isArray(tags) ? tags : String(tags).split(',').map(t => t.trim()).filter(Boolean);
    }
    if (client !== undefined) item.client = client;
    if (location !== undefined) item.location = location;
    if (shootDate !== undefined) item.shootDate = shootDate;
    if (isFeatured !== undefined) item.isFeatured = Boolean(isFeatured);
    if (isVisible !== undefined) item.isVisible = Boolean(isVisible);
    if (sortOrder !== undefined) item.sortOrder = Number(sortOrder);

    saveDbToFile();
    return res.json({ success: true, message: 'Portfolio item updated successfully.', data: item });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to update portfolio item.' });
  }
};

export const deletePortfolioItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    const initialLen = db.portfolioItems.length;
    db.portfolioItems = (db.portfolioItems || []).filter((p) => p.id !== id && p._id !== id);

    if (db.portfolioItems.length === initialLen) {
      return res.status(404).json({ success: false, message: 'Portfolio item not found.' });
    }

    saveDbToFile();
    return res.json({ success: true, message: 'Portfolio item deleted successfully.' });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to delete portfolio item.' });
  }
};

// 4. Portfolio Categories
export const createPortfolioCategory = async (req: Request, res: Response) => {
  try {
    const { name, slug, description, sortOrder } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Category name is required.' });

    const newCategory = {
      id: `cat_${Date.now()}`,
      _id: `cat_${Date.now()}`,
      name: name.trim(),
      slug: (slug || name).trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      description: description || '',
      sortOrder: Number(sortOrder) || 0,
      isActive: true,
    };

    const db = getDb();
    if (!db.portfolioCategories) db.portfolioCategories = [];
    db.portfolioCategories.push(newCategory);
    saveDbToFile();

    return res.status(201).json({ success: true, message: 'Category created.', data: newCategory });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to create category.' });
  }
};

export const deletePortfolioCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    db.portfolioCategories = (db.portfolioCategories || []).filter((c) => c.id !== id && c._id !== id);
    saveDbToFile();
    return res.json({ success: true, message: 'Category deleted.' });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to delete category.' });
  }
};

// 5. Offers Management
export const getAdminOffers = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const offers = [...(db.offers || [])].sort((a, b) => (b.priority || 0) - (a.priority || 0));
    return res.json({ success: true, data: offers });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load offers.' });
  }
};

export const createOffer = async (req: Request, res: Response) => {
  try {
    const { title, description, badge, image, ctaText, ctaUrl, startDate, endDate, priority, popupEnabled, isActive } = req.body;
    if (!title || !description || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Title, description, start and end dates are required.' });
    }

    const newOffer = {
      id: `off_${Date.now()}`,
      _id: `off_${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      badge: badge || 'Special',
      image: image || '',
      ctaText: ctaText || 'Inquire Now',
      ctaUrl: ctaUrl || '/booking',
      startDate,
      endDate,
      priority: Number(priority) || 1,
      popupEnabled: Boolean(popupEnabled),
      isActive: isActive !== false,
    };

    const db = getDb();
    if (!db.offers) db.offers = [];
    db.offers.push(newOffer);
    saveDbToFile();

    return res.status(201).json({ success: true, message: 'Offer created successfully.', data: newOffer });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to create offer.' });
  }
};

export const updateOffer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    const offer = (db.offers || []).find((o) => o.id === id || o._id === id);

    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offer not found.' });
    }

    const { title, description, badge, image, ctaText, ctaUrl, startDate, endDate, priority, popupEnabled, isActive } = req.body;

    if (title !== undefined) offer.title = title.trim();
    if (description !== undefined) offer.description = description.trim();
    if (badge !== undefined) offer.badge = badge;
    if (image !== undefined) offer.image = image;
    if (ctaText !== undefined) offer.ctaText = ctaText;
    if (ctaUrl !== undefined) offer.ctaUrl = ctaUrl;
    if (startDate !== undefined) offer.startDate = startDate;
    if (endDate !== undefined) offer.endDate = endDate;
    if (priority !== undefined) offer.priority = Number(priority);
    if (popupEnabled !== undefined) offer.popupEnabled = Boolean(popupEnabled);
    if (isActive !== undefined) offer.isActive = Boolean(isActive);

    saveDbToFile();
    return res.json({ success: true, message: 'Offer updated successfully.', data: offer });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to update offer.' });
  }
};

export const deleteOffer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    db.offers = (db.offers || []).filter((o) => o.id !== id && o._id !== id);
    saveDbToFile();
    return res.json({ success: true, message: 'Offer deleted.' });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to delete offer.' });
  }
};

// 6. Testimonials Management
export const getAdminTestimonials = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const list = [...(db.testimonials || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    return res.json({ success: true, data: list });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load testimonials.' });
  }
};

export const createTestimonial = async (req: Request, res: Response) => {
  try {
    const { name, photo, designation, company, service, testimonial, rating, isVisible, sortOrder } = req.body;
    if (!name || !testimonial) {
      return res.status(400).json({ success: false, message: 'Name and testimonial quote are required.' });
    }

    const newTestimonial = {
      id: `test_${Date.now()}`,
      _id: `test_${Date.now()}`,
      name: name.trim(),
      photo: photo || '',
      designation: designation || 'Client',
      company: company || '',
      service: service || '',
      testimonial: testimonial.trim(),
      rating: Number(rating) || 5,
      isVisible: isVisible !== false,
      sortOrder: Number(sortOrder) || 0,
    };

    const db = getDb();
    if (!db.testimonials) db.testimonials = [];
    db.testimonials.push(newTestimonial);
    saveDbToFile();

    return res.status(201).json({ success: true, message: 'Testimonial created.', data: newTestimonial });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to create testimonial.' });
  }
};

export const updateTestimonial = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    const item = (db.testimonials || []).find((t) => t.id === id || t._id === id);

    if (!item) return res.status(404).json({ success: false, message: 'Testimonial not found.' });

    const { name, photo, designation, company, service, testimonial, rating, isVisible, sortOrder } = req.body;
    if (name !== undefined) item.name = name.trim();
    if (photo !== undefined) item.photo = photo;
    if (designation !== undefined) item.designation = designation;
    if (company !== undefined) item.company = company;
    if (service !== undefined) item.service = service;
    if (testimonial !== undefined) item.testimonial = testimonial.trim();
    if (rating !== undefined) item.rating = Number(rating);
    if (isVisible !== undefined) item.isVisible = Boolean(isVisible);
    if (sortOrder !== undefined) item.sortOrder = Number(sortOrder);

    saveDbToFile();
    return res.json({ success: true, message: 'Testimonial updated.', data: item });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to update testimonial.' });
  }
};

export const deleteTestimonial = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    db.testimonials = (db.testimonials || []).filter((t) => t.id !== id && t._id !== id);
    saveDbToFile();
    return res.json({ success: true, message: 'Testimonial deleted.' });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to delete testimonial.' });
  }
};

// 7. Client Brands Management
export const getAdminClientBrands = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const list = [...(db.clientBrands || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    return res.json({ success: true, data: list });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load client brands.' });
  }
};

export const createClientBrand = async (req: Request, res: Response) => {
  try {
    const { name, logo, website, sortOrder, isActive } = req.body;
    if (!name || !logo) {
      return res.status(400).json({ success: false, message: 'Brand name and logo URL are required.' });
    }

    const newBrand = {
      id: `brand_${Date.now()}`,
      _id: `brand_${Date.now()}`,
      name: name.trim(),
      logo: logo.trim(),
      website: website || '',
      sortOrder: Number(sortOrder) || 0,
      isActive: isActive !== false,
    };

    const db = getDb();
    if (!db.clientBrands) db.clientBrands = [];
    db.clientBrands.push(newBrand);
    saveDbToFile();

    return res.status(201).json({ success: true, message: 'Client brand added.', data: newBrand });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to add brand.' });
  }
};

export const updateClientBrand = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    const brand = (db.clientBrands || []).find((b) => b.id === id || b._id === id);

    if (!brand) return res.status(404).json({ success: false, message: 'Brand not found.' });

    const { name, logo, website, sortOrder, isActive } = req.body;
    if (name !== undefined) brand.name = name.trim();
    if (logo !== undefined) brand.logo = logo.trim();
    if (website !== undefined) brand.website = website;
    if (sortOrder !== undefined) brand.sortOrder = Number(sortOrder);
    if (isActive !== undefined) brand.isActive = Boolean(isActive);

    saveDbToFile();
    return res.json({ success: true, message: 'Brand updated.', data: brand });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to update brand.' });
  }
};

export const deleteClientBrand = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    db.clientBrands = (db.clientBrands || []).filter((b) => b.id !== id && b._id !== id);
    saveDbToFile();
    return res.json({ success: true, message: 'Brand deleted.' });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to delete brand.' });
  }
};

// 8. Contact Messages Management
export const getAdminContactMessages = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const messages = [...(db.contactMessages || [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return res.json({ success: true, data: messages });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load messages.' });
  }
};

export const updateContactMessage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const db = getDb();
    const msg = (db.contactMessages || []).find((m) => m.id === id || m._id === id);

    if (!msg) return res.status(404).json({ success: false, message: 'Message not found.' });

    if (status) msg.status = status;
    if (adminNotes !== undefined) msg.adminNotes = adminNotes;
    msg.updatedAt = new Date().toISOString();

    saveDbToFile();
    return res.json({ success: true, message: 'Message status updated.', data: msg });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to update message.' });
  }
};

export const deleteContactMessage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    db.contactMessages = (db.contactMessages || []).filter((m) => m.id !== id && m._id !== id);
    saveDbToFile();
    return res.json({ success: true, message: 'Message deleted.' });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to delete message.' });
  }
};

// 9. Website CMS Content Sections (Hero, About, Custom Quote, Why Choose, Navigation, Footer)
export const getAdminContent = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    return res.json({ success: true, data: db.siteContent || {} });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load site content.' });
  }
};

export const updateContentSection = async (req: Request, res: Response) => {
  try {
    const { key } = req.params;
    const updatedData = req.body;

    const db = getDb();
    if (!db.siteContent) db.siteContent = {};

    db.siteContent[key] = {
      ...db.siteContent[key],
      ...updatedData,
    };

    saveDbToFile();
    return res.json({
      success: true,
      message: `Section "${key}" updated and permanently saved.`,
      data: db.siteContent[key],
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to update content.' });
  }
};

// 10. Calendar & Blocked Dates
export const getCalendarData = async (req: Request, res: Response) => {
  try {
    const db = getDb();

    // Map bookings to calendar events
    const bookingEvents = (db.bookings || []).map((b) => ({
      id: b.bookingId,
      title: `${b.service} — ${b.customerName}`,
      startDate: b.startDate,
      endDate: b.endDate,
      status: b.status,
      type: 'booking',
      customerName: b.customerName,
      location: b.location,
      duration: b.dailyDuration,
    }));

    const blockedEvents = (db.blockedDates || []).map((b) => ({
      id: b.id || b._id,
      title: `Blocked: ${b.reason || 'Unavailable'}`,
      startDate: b.startDate,
      endDate: b.endDate,
      status: 'Blocked',
      type: 'blocked',
      reason: b.reason,
    }));

    return res.json({
      success: true,
      data: {
        events: [...bookingEvents, ...blockedEvents],
        blockedDates: db.blockedDates || [],
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load calendar data.' });
  }
};

export const createBlockedDate = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, reason } = req.body;
    if (!startDate) {
      return res.status(400).json({ success: false, message: 'Start date is required.' });
    }

    const newBlock = {
      id: `block_${Date.now()}`,
      _id: `block_${Date.now()}`,
      startDate,
      endDate: endDate || startDate,
      reason: reason || 'Studio Closed / Private Production',
      createdAt: new Date().toISOString(),
    };

    const db = getDb();
    if (!db.blockedDates) db.blockedDates = [];
    db.blockedDates.push(newBlock);
    saveDbToFile();

    return res.status(201).json({ success: true, message: 'Date(s) blocked on calendar.', data: newBlock });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to block dates.' });
  }
};

export const deleteBlockedDate = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();
    db.blockedDates = (db.blockedDates || []).filter((b) => b.id !== id && b._id !== id);
    saveDbToFile();
    return res.json({ success: true, message: 'Blocked date removed.' });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to remove blocked date.' });
  }
};

// 11. Business Settings
export const getAdminSettings = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    return res.json({ success: true, data: db.siteSettings || {} });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load settings.' });
  }
};

export const updateAdminSettings = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    db.siteSettings = {
      ...db.siteSettings,
      ...req.body,
    };
    saveDbToFile();
    return res.json({ success: true, message: 'Business settings updated successfully.', data: db.siteSettings });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to update settings.' });
  }
};

// 12. SEO Settings
export const getAdminSeo = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    return res.json({ success: true, data: db.seoSettings || {} });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to load SEO settings.' });
  }
};

export const updateAdminSeo = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    db.seoSettings = {
      ...db.seoSettings,
      ...req.body,
    };
    saveDbToFile();
    return res.json({ success: true, message: 'SEO configuration updated successfully.', data: db.seoSettings });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to update SEO configuration.' });
  }
};
