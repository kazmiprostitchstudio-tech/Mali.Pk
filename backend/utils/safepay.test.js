import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { verifySafepaySignature } from './safepay.js';

test('Safepay webhook signatures are verified against the exact raw payload', () => {
  const payload = Buffer.from('{"type":"payment.succeeded"}');
  const secret = 'local-test-webhook-secret';
  const signature = crypto.createHmac('sha512', secret).update(payload).digest('hex');

  assert.equal(verifySafepaySignature(payload, signature, secret), true);
  assert.equal(verifySafepaySignature(Buffer.from(`${payload.toString()} `), signature, secret), false);
  assert.equal(verifySafepaySignature(payload, 'invalid', secret), false);
});
