import test from 'node:test';
import assert from 'node:assert/strict';
import { getPaymentMethods } from './paymentMethods.js';

test('only cash on delivery and fully configured payment options are exposed', () => {
  delete process.env.BANK_TRANSFER_ACCOUNT_NAME;
  delete process.env.BANK_TRANSFER_ACCOUNT_NUMBER;
  delete process.env.JAZZCASH_ACCOUNT_NAME;
  delete process.env.JAZZCASH_ACCOUNT_NUMBER;
  delete process.env.EASYPAISA_ACCOUNT_NAME;
  delete process.env.EASYPAISA_ACCOUNT_NUMBER;
  delete process.env.SAFEPAY_SECRET_KEY;
  delete process.env.SAFEPAY_API_KEY;
  delete process.env.SAFEPAY_WEBHOOK_SECRET;
  let methods = getPaymentMethods();
  assert.deepEqual(methods.filter((method) => method.enabled).map((method) => method.id), ['cash-on-delivery']);

  process.env.BANK_TRANSFER_ACCOUNT_NAME = 'Mali PK';
  process.env.BANK_TRANSFER_ACCOUNT_NUMBER = 'account-placeholder';
  methods = getPaymentMethods();
  assert.equal(methods.find((method) => method.id === 'bank-transfer').enabled, true);
  assert.equal(methods.find((method) => method.id === 'jazzcash').enabled, false);

  process.env.SAFEPAY_SECRET_KEY = 'sandbox-secret';
  process.env.SAFEPAY_API_KEY = 'sandbox-public';
  process.env.SAFEPAY_WEBHOOK_SECRET = 'sandbox-webhook';
  process.env.SAFEPAY_ENVIRONMENT = 'sandbox';
  process.env.CLIENT_URL = 'http://localhost:5173';
  assert.equal(getPaymentMethods().find((method) => method.id === 'safepay').enabled, true);
});
