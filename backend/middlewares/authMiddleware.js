import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/apiResponse.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required.');
  }

  let payload;
  try {
    payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, 'Access token is invalid or expired.');
  }

  const user = await User.findById(payload.sub).select('_id role email fullName');
  if (!user) throw new ApiError(401, 'Account no longer exists.');
  req.user = user;
  next();
});
