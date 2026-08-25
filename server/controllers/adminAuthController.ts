import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { getDb, saveDbToFile } from '../services/dbStore.js';

export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    const db = getDb();
    const admin = (db.adminUsers || []).find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    let isMatch = false;
    if (admin.password) {
      try {
        isMatch = await bcrypt.compare(password, admin.password);
      } catch (e) {
        console.error('[Bcrypt compare error]:', e);
      }
    }

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Set session
    admin.lastLogin = new Date();
    saveDbToFile();

    (req.session as any).adminUser = {
      id: admin.id || admin._id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };

    return res.json({
      success: true,
      message: 'Login successful. Welcome back to SnapCentral CRM.',
      data: {
        id: admin.id || admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err: any) {
    console.error('[Admin Login Error]:', err);
    return res.status(500).json({
      success: false,
      message: 'An error occurred during authentication.',
    });
  }
};

export const adminLogout = async (req: Request, res: Response) => {
  try {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ success: false, message: 'Could not log out.' });
      }
      res.clearCookie('connect.sid');
      return res.json({
        success: true,
        message: 'Logged out successfully.',
      });
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Error during logout.' });
  }
};

export const getAdminProfile = async (req: Request, res: Response) => {
  try {
    const sessionUser = (req.session as any).adminUser;
    if (!sessionUser) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }

    const db = getDb();
    const admin =
      (db.adminUsers || []).find(
        (u) =>
          (u.id && u.id === sessionUser.id) ||
          (u._id && u._id === sessionUser.id) ||
          (u.email && sessionUser.email && u.email.toLowerCase() === sessionUser.email.toLowerCase())
      ) || db.adminUsers?.[0];

    const activeName = admin?.name || sessionUser.name || 'Harsh Girkar';

    if (sessionUser && admin) {
      sessionUser.name = activeName;
    }

    return res.json({
      success: true,
      data: {
        id: admin?.id || admin?._id || sessionUser.id,
        name: activeName,
        email: admin?.email || sessionUser.email,
        role: admin?.role || sessionUser.role,
        lastLogin: admin?.lastLogin,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve profile.' });
  }
};

export const updateAdminPassword = async (req: Request, res: Response) => {
  try {
    const sessionUser = (req.session as any).adminUser;
    const { currentPassword, newPassword, name } = req.body;

    const db = getDb();
    const admin = (db.adminUsers || []).find((u) => (u.id || u._id) === sessionUser.id);

    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin account not found.' });
    }

    if (name && name.trim()) {
      admin.name = name.trim();
      if ((req.session as any)?.adminUser) {
        (req.session as any).adminUser.name = admin.name;
      }
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, message: 'Current password is required to set a new password.' });
      }
      const isMatch = await bcrypt.compare(currentPassword, admin.password);
      if (!isMatch) {
        return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long.' });
      }
      const salt = await bcrypt.genSalt(10);
      admin.password = await bcrypt.hash(newPassword, salt);
    }

    admin.updatedAt = new Date().toISOString();
    saveDbToFile();

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      data: {
        id: admin.id || admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
};

export const testEmailSystem = async (req: Request, res: Response) => {
  try {
    const { verifyAndTestEmailSystem } = await import('../services/emailService.js');
    const result = await verifyAndTestEmailSystem();
    if (result.success) {
      return res.json({ success: true, message: result.message });
    } else {
      return res.status(400).json({ success: false, message: result.message, details: result.details });
    }
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Test execution failed.', details: err.message });
  }
};
