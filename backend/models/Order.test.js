import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Order from './Order.js';
import Payment from './Payment.js';

function orderFields() {
  return {
    items: [{
      product: new mongoose.Types.ObjectId(),
      vendor: new mongoose.Types.ObjectId(),
      name: 'Garden soil',
      quantity: 1,
      unitPrice: 100
    }],
    shippingAddress: 'Main Road, Lahore',
    total: 100
  };
}

test('guest orders validate with guest contact details and no customer account', () => {
  const order = new Order({
    ...orderFields(),
    guestInfo: {
      fullName: 'A customer',
      phone: '03001234567',
      city: 'Lahore',
      address: 'Main Road'
    }
  });

  assert.equal(order.validateSync(), undefined);
  assert.equal(order.customer, null);
});

test('orders without a customer account require guest contact details', () => {
  const order = new Order(orderFields());
  const validationError = order.validateSync();

  assert.ok(validationError);
  assert.ok(validationError.errors.guestInfo);
});

test('guest payment records can be reviewed without a customer account', () => {
  const payment = new Payment({
    order: new mongoose.Types.ObjectId(),
    method: 'cash-on-delivery',
    amount: 100
  });

  assert.equal(payment.validateSync(), undefined);
  assert.equal(payment.customer, null);
});
