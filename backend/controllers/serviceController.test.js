import test from 'node:test';
import assert from 'node:assert/strict';
import User from '../models/User.js';
import { listProviders } from './serviceController.js';

function makeResponse() {
  return {
    body: null,
    status() { return this; },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('provider search keeps approval filtering and supports legacy provider role names', async (t) => {
  let filter;
  t.mock.method(User, 'find', (query) => {
    filter = query;
    return {
      select() { return this; },
      limit() { return this; },
      sort: async () => []
    };
  });

  await listProviders({ query: { type: 'vendor', search: 'green' } }, makeResponse());

  assert.deepEqual(filter.role, { $eq: 'nurseryvendor' });
  assert.deepEqual(filter.isActive, { $ne: false });
  assert.deepEqual(filter.$and[0], {
    $or: [
      { isApproved: true },
      { 'provider.applicationStatus': 'approved' }
    ]
  });
  assert.equal(filter.$and.length, 2);
});
