import { Request, Response, NextFunction } from 'express';

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.session && (req.session as any).adminUser) {
    return next();
  }
  return res.status(401).json({
    success: false,
    message: 'Unauthorized. Please login as administrator to access this resource.',
  });
};
