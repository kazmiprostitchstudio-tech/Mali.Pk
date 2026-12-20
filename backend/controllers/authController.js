import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { isEmailConfigured, sendEmail } from '../utils/sendEmail.js';
import { isAllowedAdmin } from '../utils/adminAccess.js';
import {
  hashToken,
  refreshCookieOptions,
  clearRefreshCookieOptions,
  signAccessToken,
  signRefreshToken
} from '../utils/generateToken.js';

const publicUser = (user) => ({
  id: user.id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  city: user.city,
  role: user.role,
  isActive: user.isActive !== false,
  address: user.address,
  provider: user.provider,
  settings: user.settings,
  wishlist: user.wishlist
});

function issueTokens(res, user, rememberMe = true) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, rememberMe);
  user.refreshTokenHash = hashToken(refreshToken);
  return user.save().then(() => {
    res.cookie('refreshToken', refreshToken, refreshCookieOptions(rememberMe));
    return accessToken;
  });
}

export async function register(req, res) {
  const { fullName, email, phone, whatsappNumber, whatsappSameAsContact, password, role, city, serviceAreas, experience, hourlyRate, specialties, qualification, university, specialization, consultationFee, nurseryName, nurseryAddress, categories, cnicNumber, licenseNumber, documentUrl } = req.body;
  const userRole = role || 'customer';
  const validRoles = ['customer', 'gardener', 'plantdoctor', 'nurseryvendor'];
  if (!validRoles.includes(userRole)) {
    throw new ApiError(400, `Invalid role. Must be one of: ${validRoles.join(', ')}`);
  }
  // Validate required fields
  if (
    typeof fullName !== 'string' || !fullName.trim() ||
    typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72
  ) {
    throw new ApiError(400, 'Name, valid email and a password of at least 8 characters are required.');
  }
  // Set approval status based on role
  const approvalConfig = {
    customer: { isApproved: true, verificationStatus: 'approved' },
    gardener: { isApproved: false, verificationStatus: 'pending' },
    plantdoctor: { isApproved: false, verificationStatus: 'pending' },
    nurseryvendor: { isApproved: false, verificationStatus: 'pending' },
    admin: { isApproved: true, verificationStatus: 'approved' }
  };
  const approvalStatus = approvalConfig[userRole];
  // Build user object with all fields
  const userData = {
    fullName,
    email,
    phone,
    password,
    role: userRole,
    isApproved: approvalStatus.isApproved,
    verificationStatus: approvalStatus.verificationStatus,
    whatsappNumber: whatsappNumber || '',
    whatsappSameAsContact: whatsappSameAsContact || false,
    city: city || '',
    serviceAreas: serviceAreas || '',
    experience: experience || '',
    hourlyRate: hourlyRate || 0,
    specialties: specialties || '',
    qualification: qualification || '',
    university: university || '',
    specialization: specialization || '',
    consultationFee: consultationFee || 0,
    nurseryName: nurseryName || '',
    nurseryAddress: nurseryAddress || '',
    categories: categories || '',
    cnicNumber: cnicNumber || '',
    licenseNumber: licenseNumber || '',
    documentUrl: documentUrl || ''
  };
  const user = await User.create(userData);
  const accessToken = await issueTokens(res, user, req.body.rememberMe !== false);
  return apiResponse(res, 201, { user: publicUser(user), accessToken }, 'Account created.');
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Email or password is incorrect.');
  }
  if (user.isActive === false) throw new ApiError(403, 'This account has been disabled.');
  if (user.role === 'admin' && !isAllowedAdmin(user)) {
    throw new ApiError(403, 'This administrator account is not authorized for the control panel.');
  }
  if (user.role !== 'customer' && user.role !== 'admin' && (!user.provider || user.provider.applicationStatus !== 'approved')) {
    throw new ApiError(403, 'Your provider account is not approved yet.');
  }

  const accessToken = await issueTokens(res, user, req.body.rememberMe === true);
  return apiResponse(res, 200, { user: publicUser(user), accessToken }, 'Signed in.');
}

export async function refresh(req, res) {
  const token = req.cookies.refreshToken;
  if (!token) throw new ApiError(401, 'Refresh token is missing.');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new ApiError(401, 'Refresh token is invalid or expired.');
  }
  if (payload.type !== 'refresh') throw new ApiError(401, 'Invalid refresh token.');

  const user = await User.findById(payload.sub).select('+refreshTokenHash');
  if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashToken(token)) {
    throw new ApiError(401, 'Refresh token has been revoked.');
  }
  if (user.isActive === false) throw new ApiError(403, 'This account has been disabled.');
  if (user.role === 'admin' && !isAllowedAdmin(user)) {
    throw new ApiError(403, 'This administrator account is not authorized for the control panel.');
  }
  const accessToken = await issueTokens(res, user, payload.rememberMe === true);
  return apiResponse(res, 200, { user: publicUser(user), accessToken });
}

export async function logout(req, res) {
  const token = req.cookies.refreshToken;
  if (token) {
    const user = await User.findOne({ refreshTokenHash: hashToken(token) }).select('+refreshTokenHash');
    if (user) {
      user.refreshTokenHash = undefined;
      await user.save();
    }
  }
  res.clearCookie('refreshToken', { ...clearRefreshCookieOptions(), maxAge: undefined });
  return apiResponse(res, 200, null, 'Signed out.');
}

export async function getMe(req, res) {
  const user = await User.findById(req.user.id).populate('wishlist', 'name category price images');
  return apiResponse(res, 200, { user: publicUser(user) });
}

export async function updateMe(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) throw new ApiError(404, 'Account no longer exists.');
  const allowed = ['fullName', 'phone', 'address'];
  for (const key of allowed) {
    if (typeof req.body[key] === 'string') user[key] = req.body[key].trim();
  }
  if (typeof req.body.city === 'string') user.city = req.body.city.trim();
  if (req.body.settings && typeof req.body.settings === 'object') {
    const settingKeys = ['emailNotifications', 'orderUpdates', 'bookingUpdates', 'consultationUpdates'];
    for (const key of settingKeys) {
      if (typeof req.body.settings[key] === 'boolean') user.settings[key] = req.body.settings[key];
    }
  }
  if (req.body.provider && ['gardener', 'plantdoctor', 'nurseryvendor'].includes(user.role)) {
    const providerKeys = ['city', 'experience', 'qualification', 'specialization', 'description', 'available', 'whatsappNumber'];
    for (const key of providerKeys) {
      if (req.body.provider[key] !== undefined) user.provider[key] = req.body.provider[key];
    }
  }
  await user.save();
  return apiResponse(res, 200, { user: publicUser(user) }, 'Profile updated.');
}

export async function requestPasswordReset(req, res) {
  if (typeof req.body.email !== 'string') throw new ApiError(400, 'A valid email is required.');
  const email = req.body.email.toLowerCase().trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, 'A valid email is required.');
  if (!isEmailConfigured()) {
    throw new ApiError(503, 'Password reset is unavailable until SMTP email settings are configured.');
  }
  const clientUrl = process.env.CLIENT_URL?.split(',')[0].trim()
    || process.env.RENDER_EXTERNAL_URL
    || (process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`);
  if (!clientUrl) throw new ApiError(503, 'CLIENT_URL or a deployment URL must be configured to send password reset links.');

  const user = await User.findOne({ email }).select('+passwordResetTokenHash +passwordResetExpires');
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.passwordResetTokenHash = hashToken(token);
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    const resetUrl = `${clientUrl}/reset-password?token=${encodeURIComponent(token)}`;
    await sendEmail({
      to: user.email,
      subject: 'Reset your Mali.pk password',
      text: `Use this link within 30 minutes to reset your password: ${resetUrl}`
    });
  }
  return apiResponse(res, 200, null, 'If an account exists for that email, a reset link has been sent.');
}

export async function resetPassword(req, res) {
  const { token, password } = req.body;
  if (typeof token !== 'string' || typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new ApiError(400, 'A valid reset token and password of at least 8 characters are required.');
  }
  const user = await User.findOne({
    passwordResetTokenHash: hashToken(token),
    passwordResetExpires: { $gt: new Date() }
  }).select('+passwordResetTokenHash +passwordResetExpires +refreshTokenHash');
  if (!user) throw new ApiError(400, 'The password reset link is invalid or expired.');
  if (user.role === 'admin' && password.length < 12) {
    throw new ApiError(400, 'Administrator passwords must be at least 12 characters long.');
  }

  user.password = password;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  user.refreshTokenHash = undefined;
  user.authVersion = (user.authVersion || 0) + 1;
  await user.save();
  res.clearCookie('refreshToken', { ...clearRefreshCookieOptions(), maxAge: undefined });
  return apiResponse(res, 200, null, 'Password updated. Please sign in.');
}
