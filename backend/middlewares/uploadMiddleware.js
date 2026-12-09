import { ApiError } from '../utils/apiResponse.js';
import { parseMultipartForm } from '../utils/fileParser.js';

export function matchesFileSignature(file) {
  const { buffer, mimetype } = file;
  if (!buffer || !mimetype) return false;
  if (mimetype === 'image/jpeg') return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mimetype === 'image/png') return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (mimetype === 'image/webp') return buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  if (mimetype === 'application/pdf') return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  return false;
}

export function validateFiles(files, allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']) {
  for (const file of files) {
    if (!allowedTypes.includes(file.mimetype) || !matchesFileSignature(file)) {
      throw new ApiError(400, 'An uploaded file does not match its declared file type.');
    }
  }
}

// Multer-based upload middleware for product images
// Uses parseMultipartForm to extract files, validates them, and attaches to req.files
export function productImageUploads(req, res, next) {
  try {
    // Parse the multipart form to extract files
    parseMultipartForm(req, ['images']).then((files) => {
      if (!files?.length) {
        return next(new ApiError(400, 'Choose at least one product image.'));
      }
      // Validate the files
      validateFiles(files, ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
      // Attach validated files to req for the controller
      req.uploadedFiles = files;
      next();
    }).catch((error) => {
      next(error);
    });
  } catch (error) {
    next(error);
  }
}

// Multer-based upload middleware for post creation
// Uses parseMultipartForm to extract files, validates them, and attaches to req.files
export function postUploads(req, res, next) {
  try {
    // Parse the multipart form to extract files
    parseMultipartForm(req, ['images']).then((files) => {
      if (!files?.length) {
        return next(new ApiError(400, 'Choose at least one post image.'));
      }
      // Validate the files
      validateFiles(files, ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
      // Attach validated files to req for the controller
      req.uploadedFiles = files;
      next();
    }).catch((error) => {
      next(error);
    });
  } catch (error) {
    next(error);
  }
}

// Multer-based upload middleware for provider applications
// Uses parseMultipartForm to extract files, validates them, and attaches to req.files
export function providerUploads(req, res, next) {
  try {
    // Parse the multipart form to extract files
    parseMultipartForm(req, ['documents']).then((files) => {
      if (!files?.length) {
        return next(new ApiError(400, 'Choose at least one document.'));
      }
      // Validate the files
      validateFiles(files, ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
      // Attach validated files to req for the controller
      req.uploadedFiles = files;
      next();
    }).catch((error) => {
      next(error);
    });
  } catch (error) {
    next(error);
  }
}
