import { v2 as cloudinary } from 'cloudinary';
import { ApiError } from '../utils/apiResponse.js';

const credentials = [
  process.env.CLOUDINARY_CLOUD_NAME,
  process.env.CLOUDINARY_API_KEY,
  process.env.CLOUDINARY_API_SECRET
];

export const cloudinaryConfigured = credentials.every(Boolean);

if (cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: credentials[0],
    api_key: credentials[1],
    api_secret: credentials[2],
    secure: true
  });
}

export async function uploadImage(buffer, folder) {
  if (!cloudinaryConfigured) {
    throw new ApiError(503, 'File uploads are unavailable until Cloudinary is configured.');
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

export default cloudinary;
