import { Request, Response } from 'express';
import { getDb, saveDbToFile, INotification } from '../services/dbStore.js';

export const getAdminNotifications = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    const readIds = new Set(db.readNotifIds || []);
    const notifMap = new Map<string, INotification>();

    // 1. Explicit stored notifications
    (db.notifications || []).forEach((n) => {
      notifMap.set(n.id, {
        ...n,
        isRead: n.isRead || readIds.has(n.id),
      });
    });

    // 2. All Bookings in DB
    (db.bookings || []).forEach((b) => {
      const notifId = `notif_book_${b.bookingId}`;
      if (!notifMap.has(notifId)) {
        notifMap.set(notifId, {
          id: notifId,
          title: b.status === 'Pending' ? 'New Booking Request' : `Booking ${b.status}`,
          message: `${b.customerName} requested ${b.service} (${b.startDate})`,
          type: 'booking',
          link: `/admin/bookings`,
          isRead: readIds.has(notifId) || b.status !== 'Pending',
          createdAt: b.createdAt || new Date().toISOString(),
        });
      }
    });

    // 3. All Contact Messages
    (db.contactMessages || []).forEach((m) => {
      const notifId = `notif_msg_${m.id || m._id}`;
      if (!notifMap.has(notifId)) {
        notifMap.set(notifId, {
          id: notifId,
          title: 'New Inquiry Message',
          message: `From ${m.name}: "${m.subject || m.message.substring(0, 45)}..."`,
          type: 'message',
          link: `/admin/messages`,
          isRead: readIds.has(notifId) || (m.status as string) === 'Read',
          createdAt: m.createdAt || new Date().toISOString(),
        });
      }
    });

    const notifications = Array.from(notifMap.values());

    // 4. Default Studio Operational Alert if empty
    if (notifications.length === 0) {
      notifications.push({
        id: 'notif_sys_welcome',
        title: 'SnapCentral CRM Ready',
        message: 'Studio booking system and notifications are fully operational.',
        type: 'system',
        link: '/admin/dashboard',
        isRead: readIds.has('notif_sys_welcome'),
        createdAt: new Date().toISOString(),
      });
    }

    // Sort by createdAt descending
    notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return res.json({
      success: true,
      data: {
        notifications,
        unreadCount,
      },
    });
  } catch (err: any) {
    console.error('Error fetching admin notifications:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications.',
    });
  }
};

export const markNotificationRead = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = getDb();

    if (!db.readNotifIds) {
      db.readNotifIds = [];
    }

    if (!db.readNotifIds.includes(id)) {
      db.readNotifIds.push(id);
    }

    // If it's a contact message notification, mark message read
    if (id.startsWith('notif_msg_')) {
      const msgId = id.replace('notif_msg_', '');
      const msg = (db.contactMessages || []).find((m) => m.id === msgId || m._id === msgId);
      if (msg) {
        msg.status = 'Read';
        msg.updatedAt = new Date().toISOString();
      }
    }

    // If stored in db.notifications, set isRead = true
    if (db.notifications) {
      const stored = db.notifications.find((n) => n.id === id);
      if (stored) {
        stored.isRead = true;
      }
    }

    saveDbToFile();

    return res.json({
      success: true,
      message: 'Notification marked as read.',
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update notification status.',
    });
  }
};

export const markAllNotificationsRead = async (req: Request, res: Response) => {
  try {
    const db = getDb();
    if (!db.readNotifIds) {
      db.readNotifIds = [];
    }

    // Mark all pending bookings as read in notification list
    (db.bookings || []).forEach((b) => {
      if (b.status === 'Pending') {
        const notifId = `notif_book_${b.bookingId}`;
        if (!db.readNotifIds!.includes(notifId)) {
          db.readNotifIds!.push(notifId);
        }
      }
    });

    // Mark all messages as read
    (db.contactMessages || []).forEach((m) => {
      const notifId = `notif_msg_${m.id || m._id}`;
      if (!db.readNotifIds!.includes(notifId)) {
        db.readNotifIds!.push(notifId);
      }
      if (m.status === 'New') {
        m.status = 'Read';
        m.updatedAt = new Date().toISOString();
      }
    });

    // Mark stored notifications
    if (db.notifications) {
      db.notifications.forEach((n) => {
        n.isRead = true;
        if (!db.readNotifIds!.includes(n.id)) {
          db.readNotifIds!.push(n.id);
        }
      });
    }

    saveDbToFile();

    return res.json({
      success: true,
      message: 'All notifications marked as read.',
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to mark all notifications as read.',
    });
  }
};
