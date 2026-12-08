import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { hashToken, signAccessToken, signRefreshToken } from './generateToken.js';

process.env.JWT_SECRET = 'test-access-secret-with-at-least-32-characters';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-with-at-least-32-characters';

test('access tokens identify the user and assigned role', () => {
  const token = signAccessToken({ id: 'user-123', role: 'customer', authVersion: 4 });
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  assert.equal(payload.sub, 'user-123');
  assert.equal(payload.role, 'customer');
  assert.equal(payload.authVersion, 4);
});

test('refresh tokens have a separate signing secret and token purpose', () => {
  const token = signRefreshToken({ id: 'user-123' });
  const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  assert.equal(payload.sub, 'user-123');
  assert.equal(payload.type, 'refresh');
  assert.throws(() => jwt.verify(token, process.env.JWT_SECRET));
});

test('refresh token hashes are deterministic and do not expose the token', () => {
  const token = 'sample-refresh-token';
  assert.equal(hashToken(token), hashToken(token));
  assert.notEqual(hashToken(token), token);
});
