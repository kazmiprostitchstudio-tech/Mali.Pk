import test from 'node:test';
import assert from 'node:assert/strict';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { updateUserStatus } from './adminController.js';

function makeResponse() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('enabling a provider activates and verifies the account for public discovery', async (t) => {
  const user = {
    id: 'provider-id',
    role: 'gardener',
    isActive: false,
    isApproved: false,
    isVerified: false,
    authVersion: 0,
    provider: { applicationStatus: 'not-applied' },
    async save() {}
  };
  t.mock.method(User, 'findOne', () => ({
    select: async () => user
  }));
  t.mock.method(Product, 'updateMany', async () => ({ modifiedCount: 0 }));

  const response = makeResponse();
  await updateUserStatus({
    params: { id: 'provider-id' },
    body: { isActive: true },
    user: { id: 'admin-id' }
  }, response);

  assert.equal(user.isActive, true);
  assert.equal(user.isApproved, true);
  assert.equal(user.isVerified, true);
  assert.equal(user.provider.applicationStatus, 'approved');
  assert.equal(response.body.data.user.isActive, true);
});
