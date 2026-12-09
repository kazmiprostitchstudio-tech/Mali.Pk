import { ApiError } from '../utils/apiResponse.js';

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error, _req, res, _next) {
  if (error.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: error.message });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid resource identifier.' });
  }
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: 'A record with that value already exists.' });
  }
  if (error.name === 'MulterError') {
    return res.status(400).json({ success: false, message: error.message });
  }

  const statusCode = error instanceof ApiError ? error.statusCode : 500;
  if (statusCode >= 500) console.error(error);
  return res.status(statusCode).json({
    success: false,
    message: error.message || 'An unexpected server error occurred.',
    errorDetail: error.message,
    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
  });
}
