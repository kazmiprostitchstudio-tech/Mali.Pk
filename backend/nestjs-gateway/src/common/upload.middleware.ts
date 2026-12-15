import { diskStorage } from 'multer';
import { cloudinary } from './cloudinary.config';
import { v2 as cloudinaryUploader } from 'cloudinary';
import { Request } from 'express';
import { extname } from 'path';
import { promises as fs } from 'fs';

cloudinaryUploader.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = diskStorage({
  destination: async (req: Request, file, callback) => {
    // Save temporarily to local disk for Cloudinary upload
    const tmpPath = `/tmp/${Date.now()}${extname(file.originalname)}`;
    try {
      await fs.mkdir(path.dirname(tmpPath), { recursive: true });
      callback(null, path.dirname(tmpPath));
    } catch (error) {
      callback(error);
    }
  },
  filename: (req: Request, file, callback) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    callback(null, `${uniqueSuffix}${extname(file.originalname)}`);
  },
});

export const upload = require('multer')({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

export const uploadToCloudinary = async (filePath: string) => {
  try {
    const result = await cloudinaryUploader.uploader.upload(filePath, {
      folder: 'mali_pk',
      resource_type: 'auto',
      format: 'auto',
    });
    // Clean up local file
    await fs.unlink(filePath);
    return result.secure_url;
  } catch (error) {
    await fs.unlink(filePath).catch(() => {});
    throw error;
  }
};
