import test from 'node:test';
import assert from 'node:assert/strict';
import User from '../models/User.js';
import { listPublicProviders } from './publicProviderController.js';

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

test('public providers map legacy role aliases and return only approved active profile data', async (t) => {
  let queryFilter;
  const record = {
    _id: 'provider-id',
    fullName: 'Nursery Owner',
    role: 'nurseryvendor',
    city: 'Lahore',
    isActive: true,
    isApproved: true,
    isVerified: true,
    provider: {
      applicationStatus: 'approved',
      qualification: 'Green Nursery',
      profilePhoto: 'https://images.example.test/profile.jpg',
      rating: 4.7,
      hourlyRate: null,
      dailyRate: null,
      monthlyRate: null,
      googleMapsUrl: 'https://maps.google.com/example',
      available: true
    }
  };
  t.mock.method(User, 'find', (filter) => {
    queryFilter = filter;
    return {
      select() { return this; },
      sort() { return this; },
      skip() { return this; },
      limit() { return { lean: async () => [record] }; }
    };
  });
  t.mock.method(User, 'countDocuments', async () => 1);

  const response = makeResponse();
  await listPublicProviders({ query: { role: 'vendor' } }, response);

  assert.deepEqual(queryFilter.role, { $in: ['nurseryvendor', 'vendor'] });
  assert.deepEqual(queryFilter.isActive, { $ne: false });
  assert.equal(response.body.data.items[0].name, 'Nursery Owner');
  assert.equal(response.body.data.items[0].businessName, 'Green Nursery');
  assert.equal(response.body.data.items[0].avatar, 'https://images.example.test/profile.jpg');
  assert.equal(response.body.data.items[0].rating, 4.7);
  assert.equal(response.body.data.items[0].googleMapsUrl, 'https://maps.google.com/example');
});

test('public providers reject unknown roles instead of silently returning no results', async () => {
  await assert.rejects(
    listPublicProviders({ query: { role: 'customer' } }, makeResponse()),
    (error) => error.statusCode === 400
  );
});
