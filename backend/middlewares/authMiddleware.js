import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/apiResponse.js';
import { isAllowedAdmin } from '../utils/adminAccess.js';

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

  const user = await User.findById(payload.sub).select('_id role email fullName isActive authVersion');
  if (!user) throw new ApiError(401, 'Account no longer exists.');
  if ((payload.authVersion || 0) !== (user.authVersion || 0)) {
    throw new ApiError(401, 'This session has been revoked. Please sign in again.');
  }
  if (user.isActive === false) throw new ApiError(403, 'This account has been disabled.');
  if (user.role === 'admin' && !isAllowedAdmin(user)) {
    throw new ApiError(403, 'This administrator account is not authorized for the control panel.');
  }
  req.user = user;
  next();
});
