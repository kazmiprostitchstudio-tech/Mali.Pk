import multer from 'multer';
import { ApiError } from '../utils/apiResponse.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
  fileFilter(_req, file, callback) {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.mimetype)) {
      return callback(new ApiError(400, 'Only JPG, PNG, WEBP, and PDF files are accepted.'));
    }
    callback(null, true);
  }
});

export const providerUploads = upload.fields([
  { name: 'profilePhoto', maxCount: 1 },
  { name: 'documents', maxCount: 5 }
]);

export const postUploads = upload.array('images', 5);
