import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import {
  cloneMasterProduct,
  createProduct,
  listProducts
} from './productController.js';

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

test('product schema defaults listings to non-master catalog items', () => {
  const product = new Product({
    vendor: new mongoose.Types.ObjectId(),
    name: 'Test plant',
    description: 'A catalog test item',
    category: 'Plants',
    price: 100
  });

  assert.equal(product.isMasterCatalog, false);
  assert.equal(product.masterCatalogRef, null);
});

test('listProducts separates master catalog and marketplace queries', async (t) => {
  const filters = [];
  const distinctFilters = [];
  t.mock.method(Product, 'find', (filter) => {
    filters.push(filter);
    return {
      populate() { return this; },
      sort() { return this; },
      skip() { return this; },
      limit: async () => []
    };
  });
  t.mock.method(Product, 'countDocuments', async () => 0);
  t.mock.method(Product, 'distinct', async (_field, filter) => {
    distinctFilters.push(filter);
    return ['Plants'];
  });

  const masterResponse = makeResponse();
  await listProducts({ query: { isMasterCatalog: 'true' } }, masterResponse);
  const marketplaceResponse = makeResponse();
  await listProducts({ query: {} }, marketplaceResponse);

  assert.equal(filters[0].isMasterCatalog, true);
  assert.deepEqual(filters[1].isMasterCatalog, { $ne: true });
  assert.deepEqual(distinctFilters[0], { isActive: true, isMasterCatalog: true });
  assert.deepEqual(masterResponse.body.data.categories, ['Plants']);
  assert.equal(marketplaceResponse.body.data.categories, undefined);
});

test('cloneMasterProduct copies catalog fields and applies vendor pricing and stock', async (t) => {
  const masterProductId = new mongoose.Types.ObjectId();
  const vendorId = new mongoose.Types.ObjectId();
  const masterProduct = {
    _id: masterProductId,
    name: 'Catalog plant',
    category: 'Plants',
    description: 'Master description',
    images: ['https://example.test/plant.jpg']
  };
  let createdProduct;

  t.mock.method(Product, 'findOne', async (filter) => {
    assert.deepEqual(filter, {
      _id: masterProductId.toString(),
      isMasterCatalog: true,
      isActive: true
    });
    return masterProduct;
  });
  t.mock.method(Product, 'create', async (product) => {
    createdProduct = product;
    return product;
  });

  const response = makeResponse();
  await assert.rejects(
    cloneMasterProduct({
      body: { masterProductId: masterProductId.toString(), price: '350', stock: '1.5' },
      user: { id: vendorId.toString() }
    }, response),
    (error) => error.statusCode === 400
  );
  await cloneMasterProduct({
    body: { masterProductId: masterProductId.toString(), price: '350', stock: '8' },
    user: { id: vendorId.toString() }
  }, response);

  assert.equal(response.statusCode, 201);
  assert.equal(createdProduct.vendor, vendorId.toString());
  assert.equal(createdProduct.name, masterProduct.name);
  assert.equal(createdProduct.category, masterProduct.category);
  assert.equal(createdProduct.description, masterProduct.description);
  assert.deepEqual(createdProduct.images, masterProduct.images);
  assert.equal(createdProduct.price, 350);
  assert.equal(createdProduct.stock, 8);
  assert.equal(createdProduct.isMasterCatalog, false);
  assert.equal(createdProduct.masterCatalogRef, masterProductId);
});

test('createProduct only permits admins to add master catalog entries', async (t) => {
  const createdProducts = [];
  t.mock.method(Product, 'create', async (product) => {
    createdProducts.push(product);
    return product;
  });

  await createProduct({
    body: { name: 'Master item', isMasterCatalog: true, masterCatalogRef: 'forged' },
    user: { id: 'admin-id', role: 'admin' }
  }, makeResponse());
  await createProduct({
    body: { name: 'Vendor item', isMasterCatalog: true, masterCatalogRef: 'forged' },
    user: { id: 'vendor-id', role: 'nurseryvendor' }
  }, makeResponse());

  assert.equal(createdProducts[0].isMasterCatalog, true);
  assert.equal(createdProducts[0].masterCatalogRef, null);
  assert.equal(createdProducts[1].isMasterCatalog, false);
  assert.equal(createdProducts[1].masterCatalogRef, null);
});
