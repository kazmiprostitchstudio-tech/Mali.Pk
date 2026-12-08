import crypto from 'node:crypto';
import Safepay from '@sfpy/node-core';

export function getSafepayConfiguration() {
  const secretKey = process.env.SAFEPAY_SECRET_KEY?.trim() || '';
  const apiKey = process.env.SAFEPAY_API_KEY?.trim() || '';
  const webhookSecret = process.env.SAFEPAY_WEBHOOK_SECRET?.trim() || '';
  const environment = (process.env.SAFEPAY_ENVIRONMENT || 'sandbox').trim().toLowerCase();

  if (!secretKey || !apiKey || !webhookSecret) return null;
  if (!['sandbox', 'production'].includes(environment)) {
    throw new Error('SAFEPAY_ENVIRONMENT must be sandbox or production.');
  }

  return { secretKey, apiKey, webhookSecret, environment };
}

export function isSafepayCheckoutConfigured() {
  const config = getSafepayConfiguration();
  const clientUrl = process.env.CLIENT_URL?.split(',')[0].trim();
  if (!config || !clientUrl) return false;
  const parsedUrl = new URL(clientUrl);
  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('CLIENT_URL must use HTTP or HTTPS for Safepay redirects.');
  }
  if (config.environment === 'production' && parsedUrl.protocol !== 'https:') {
    throw new Error('Production Safepay redirects require an HTTPS CLIENT_URL.');
  }
  return true;
}

export async function createSafepayCheckout({ orderId, amount }) {
  const config = getSafepayConfiguration();
  if (!config) throw new Error('Safepay API and webhook credentials are not configured.');

  const clientUrl = process.env.CLIENT_URL?.split(',')[0].trim();
  if (!clientUrl) throw new Error('CLIENT_URL must be configured for Safepay redirects.');

  const apiHost = config.environment === 'sandbox'
    ? 'https://sandbox.api.getsafepay.com'
    : 'https://api.getsafepay.com';
  const safepay = new Safepay(config.secretKey, {
    authType: 'secret',
    host: apiHost,
    timeout: 15000
  });
  const session = await safepay.payments.session.setup({
    merchant_api_key: config.apiKey,
    intent: 'CYBERSOURCE',
    mode: 'payment',
    entry_mode: 'raw',
    currency: 'PKR',
    amount: Math.round(amount * 100),
    metadata: { order_id: String(orderId) },
    include_fees: false
  });
  const tracker = session?.data?.tracker?.token;
  if (typeof tracker !== 'string' || !tracker) {
    throw new Error('Safepay did not return a payment tracker.');
  }

  const passport = await safepay.client.passport.create();
  if (typeof passport?.data !== 'string' || !passport.data) {
    throw new Error('Safepay did not return a checkout authentication token.');
  }

  const returnUrl = new URL('/marketplace', clientUrl);
  returnUrl.searchParams.set('payment_order', String(orderId));
  const cancelUrl = new URL(returnUrl);
  cancelUrl.searchParams.set('payment_result', 'cancelled');
  const checkoutUrl = safepay.checkout.createCheckoutUrl({
    env: config.environment,
    tbt: passport.data,
    tracker,
    source: 'hosted',
    order_id: String(orderId),
    redirect_url: returnUrl.toString(),
    cancel_url: cancelUrl.toString()
  });

  return { tracker, checkoutUrl };
}

export function verifySafepaySignature(payload, signature, secret) {
  if (!Buffer.isBuffer(payload) || typeof signature !== 'string' || !secret) return false;
  const normalizedSignature = signature.trim().replace(/^sha512=/i, '');
  if (!/^[\da-f]{128}$/i.test(normalizedSignature)) return false;

  const expected = crypto.createHmac('sha512', secret).update(payload).digest();
  const supplied = Buffer.from(normalizedSignature, 'hex');
  return supplied.length === expected.length && crypto.timingSafeEqual(supplied, expected);
}
