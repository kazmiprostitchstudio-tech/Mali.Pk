import test from 'node:test';
import assert from 'node:assert/strict';
import { isAllowedAdmin } from './adminAccess.js';

test('only the configured admin email is authorized for admin access', () => {
  process.env.ADMIN_EMAIL = 'owner@example.com';
  assert.equal(isAllowedAdmin({ role: 'admin', email: 'OWNER@example.com' }), true);
  assert.equal(isAllowedAdmin({ role: 'admin', email: 'other@example.com' }), false);
  assert.equal(isAllowedAdmin({ role: 'customer', email: 'owner@example.com' }), false);
});

test('admin access fails closed when the owner email is not configured', () => {
  delete process.env.ADMIN_EMAIL;
  assert.equal(isAllowedAdmin({ role: 'admin', email: 'owner@example.com' }), false);
});
