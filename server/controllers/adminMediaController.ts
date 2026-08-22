import { Request, Response } from 'express';
import { getServerUrl } from '../config/urls.js';

export const handleFileUpload = (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    const relativeUrl = `/uploads/${req.file.filename}`;
    const serverUrl = getServerUrl(req);
    const absoluteUrl = `${serverUrl}${relativeUrl}`;
    const isVideo = req.file.mimetype.startsWith('video/');

    return res.status(201).json({
      success: true,
      message: `${isVideo ? 'Video' : 'Image'} uploaded successfully to local storage.`,
      data: {
        url: relativeUrl,
        absoluteUrl,
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        mediaType: isVideo ? 'video' : 'image',
        size: req.file.size,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: 'Failed to process file upload.' });
  }
};

