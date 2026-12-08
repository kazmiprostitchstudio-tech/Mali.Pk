import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, authVersion: user.authVersion || 0 },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' }
  );
}

export function signRefreshToken(user, rememberMe = true) {
  return jwt.sign(
    { sub: user.id, type: 'refresh', rememberMe },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: rememberMe ? (process.env.JWT_REFRESH_EXPIRES_IN || '7d') : '1d' }
  );
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function refreshCookieOptions(rememberMe = true) {
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.COOKIE_SAME_SITE || 'strict',
    path: '/api/v1/auth'
  };
  if (rememberMe) options.maxAge = 7 * 24 * 60 * 60 * 1000;
  return options;
}
