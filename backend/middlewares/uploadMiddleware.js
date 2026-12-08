import multer from 'multer';
import { ApiError } from '../utils/apiResponse.js';

const maxFileSize = 5 * 1024 * 1024;
const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const documentTypes = [...imageTypes, 'application/pdf'];
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: maxFileSize, files: 6 },
  fileFilter(_req, file, callback) {
    if (!documentTypes.includes(file.mimetype)) {
      return callback(new ApiError(400, 'Only JPG, PNG, WEBP, and PDF files are accepted.'));
    }
    callback(null, true);
  }
});

export function matchesFileSignature(file) {
  const { buffer, mimetype } = file;
  if (mimetype === 'image/jpeg') return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mimetype === 'image/png') return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (mimetype === 'image/webp') return buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  if (mimetype === 'application/pdf') return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  return false;
}

function validateFiles(files, allowedTypes = documentTypes) {
  for (const file of files) {
    if (!allowedTypes.includes(file.mimetype) || !matchesFileSignature(file)) {
      throw new ApiError(400, 'An uploaded file does not match its declared file type.');
    }
  }
}

const providerUploadParser = upload.fields([
  { name: 'profilePhoto', maxCount: 1 },
  { name: 'documents', maxCount: 5 }
]);

export function providerUploads(req, res, next) {
  providerUploadParser(req, res, (error) => {
    if (error) return next(error);
    try {
      validateFiles(Object.values(req.files || {}).flat());
      next();
    } catch (validationError) {
      next(validationError);
    }
  });
}

const imageUpload = multer({
  storage,
  limits: { fileSize: maxFileSize, files: 5 },
  fileFilter(_req, file, callback) {
    if (!imageTypes.includes(file.mimetype)) {
      return callback(new ApiError(400, 'Only JPG, PNG, and WEBP images are accepted.'));
    }
    callback(null, true);
  }
});

function verifiedImageArray(fieldName) {
  const parser = imageUpload.array(fieldName, 5);
  return (req, res, next) => parser(req, res, (error) => {
    if (error) return next(error);
    try {
      validateFiles(req.files || [], imageTypes);
      next();
    } catch (validationError) {
      next(validationError);
    }
  });
}

export const postUploads = verifiedImageArray('images');
export const productImageUploads = verifiedImageArray('images');
