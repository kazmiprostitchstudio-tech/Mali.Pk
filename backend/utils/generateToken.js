import crypto from 'node:crypto';

import jwt from 'jsonwebtoken';

function getUserId(user) {
  const id = user?._id ?? user?.id;
  if (!id) throw new Error('Cannot sign token without a user identifier.');
  return String(id);
}

function getCookieSettings() {
  const isProd = process.env.NODE_ENV === 'production';
  const rawSameSite = (process.env.COOKIE_SAME_SITE || 'strict').trim().toLowerCase();
  const sameSite = ['strict', 'lax', 'none'].includes(rawSameSite) ? rawSameSite : 'strict';
  const secure = sameSite === 'none' ? true : isProd;
  return { sameSite, secure };
}

export function signAccessToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is missing.');
  }
  return jwt.sign(
    { sub: getUserId(user), role: user.role, authVersion: user.authVersion || 0 },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' }
  );
}

export function signRefreshToken(user, rememberMe = true) {
  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_REFRESH_SECRET environment variable is missing.');
  }
  const persist = Boolean(rememberMe);
  return jwt.sign(
    { sub: getUserId(user), type: 'refresh', rememberMe: persist, authVersion: user.authVersion || 0 },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: persist ? (process.env.JWT_REFRESH_EXPIRES_IN || '7d') : '1d' }
  );
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function refreshCookieOptions(rememberMe = true) {
  const { sameSite, secure } = getCookieSettings();
  const options = {
    httpOnly: true,
    secure,
    sameSite,
    path: '/api/v1/auth'
  };
  if (Boolean(rememberMe)) {
    options.maxAge = 7 * 24 * 60 * 60 * 1000;
  }
  return options;
}

export function clearRefreshCookieOptions() {
  const { sameSite, secure } = getCookieSettings();
  return {
    httpOnly: true,
    secure,
    sameSite,
    path: '/api/v1/auth'
  };
}