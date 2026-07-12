import { Request, Response, NextFunction } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import { AppError } from '../utils/errors';
import { Media } from '../models/Media';
import { getCache, setCache, invalidateCache } from '../utils/redis';

// Configure Cloudinary from environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

export const getUploadSignature = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return next(new AppError('Cloudinary credentials are not properly configured on the server.', 500));
    }

    const timestamp = Math.round(new Date().getTime() / 1000);
    const folder = req.body.folder || 'portfolio';

    // Parameters to sign (must be sorted alphabetically by Cloudinary client)
    const paramsToSign = {
      folder,
      timestamp,
    };

    const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

    res.status(200).json({
      success: true,
      signature,
      timestamp,
      folder,
      apiKey,
      cloudName,
    });
  } catch (error) {
    next(error);
  }
};

// Persist a Cloudinary asset record after the client-side direct upload succeeds.
export const registerMedia = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { url, publicId, filename, folder, bytes, format, resourceType } = req.body;

    if (!url || !publicId) {
      return next(new AppError('An asset url and publicId are required to persist media.', 400));
    }

    // Idempotent upsert: re-registering the same publicId refreshes the record
    // instead of throwing a duplicate-key error.
    const media = await Media.findOneAndUpdate(
      { publicId },
      {
        url,
        publicId,
        filename: filename || '',
        folder: folder || 'portfolio',
        bytes: bytes || 0,
        format: format || '',
        resourceType: resourceType || 'image',
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    await invalidateCache('media:list');

    res.status(201).json({ success: true, data: media });
  } catch (error) {
    next(error);
  }
};

export const listMedia = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const cacheKey = 'media:list';
    const cachedData = await getCache(cacheKey);

    if (cachedData) {
      res.status(200).json({ success: true, fromCache: true, data: cachedData });
      return;
    }

    const media = await Media.find().sort({ createdAt: -1 });
    await setCache(cacheKey, media, 3600);

    res.status(200).json({ success: true, data: media });
  } catch (error) {
    next(error);
  }
};

export const deleteMedia = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const media = await Media.findById(id);

    if (!media) {
      return next(new AppError('Media asset not found', 404));
    }

    // Best-effort remote destroy; still remove the DB record even if the remote
    // asset was already deleted so the library never shows dangling entries.
    try {
      await cloudinary.uploader.destroy(media.publicId, {
        resource_type: media.resourceType || 'image',
      });
    } catch (destroyErr) {
      console.error('Cloudinary destroy failed (continuing with DB removal):', destroyErr);
    }

    await media.deleteOne();
    await invalidateCache('media:list');

    res.status(200).json({ success: true, message: 'Media asset deleted successfully' });
  } catch (error) {
    next(error);
  }
};
