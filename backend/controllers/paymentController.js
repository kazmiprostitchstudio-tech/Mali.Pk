import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { getPaymentMethods } from '../utils/paymentMethods.js';
import {
  createSafepayCheckout,
  getSafepayConfiguration,
  isSafepayCheckoutConfigured,
  verifySafepaySignature
} from '../utils/safepay.js';

export async function listPaymentMethods(_req, res) {
  return apiResponse(res, 200, {
    methods: getPaymentMethods().filter((method) => method.enabled)
  });
}

export async function submitPaymentReference(req, res) {
  const reference = typeof req.body.reference === 'string' ? req.body.reference.trim() : '';
  if (reference.length < 4 || reference.length > 120) {
    throw new ApiError(400, 'Enter a valid payment transaction reference (4–120 characters).');
  }
  const order = await Order.findOne({ _id: req.params.orderId, customer: req.user.id });
  if (!order) throw new ApiError(404, 'Order not found.');
  if (order.status === 'cancelled' || order.paymentStatus === 'paid') {
    throw new ApiError(409, 'Payment reference cannot be submitted for this order.');
  }
  if (!['bank-transfer', 'jazzcash', 'easypaisa'].includes(order.paymentMethod)) {
    throw new ApiError(400, 'This order does not use a manual transfer payment method.');
  }
  const payment = await Payment.findOne({ order: order.id });
  if (!payment || payment.status !== 'pending') {
    throw new ApiError(409, 'This payment is no longer waiting for a reference.');
  }
  const duplicate = await Payment.findOne({ paymentReference: reference, _id: { $ne: payment.id } });
  if (duplicate) throw new ApiError(409, 'This transaction reference has already been submitted.');
  payment.paymentReference = reference;
  payment.status = 'awaiting-review';
  await payment.save();
  order.paymentStatus = payment.status;
  await order.save();
  return apiResponse(res, 200, { payment: { id: payment.id, status: payment.status } }, 'Payment reference submitted for review.');
}

export async function getPaymentStatus(req, res) {
  const order = await Order.findOne({ _id: req.params.orderId, customer: req.user.id });
  if (!order) throw new ApiError(404, 'Order not found.');
  const payment = await Payment.findOne({ order: order.id, customer: req.user.id });
  if (!payment) throw new ApiError(404, 'Payment record not found.');
  return apiResponse(res, 200, {
    payment: {
      orderId: order.id,
      method: payment.method,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status
    }
  });
}

export async function startSafepayCheckout(req, res) {
  if (!isSafepayCheckoutConfigured()) throw new ApiError(503, 'Safepay checkout is not configured.');
  const order = await Order.findOne({ _id: req.params.orderId, customer: req.user.id });
  if (!order) throw new ApiError(404, 'Order not found.');
  if (order.status === 'cancelled' || order.paymentStatus === 'paid') {
    throw new ApiError(409, 'Checkout cannot be started for this order.');
  }
  const payment = await Payment.findOne({ order: order.id, customer: req.user.id, method: 'safepay' });
  if (!payment) throw new ApiError(404, 'Safepay payment record not found.');
  if (payment.status === 'paid' || payment.status === 'cancelled') {
    throw new ApiError(409, 'This payment can no longer be started.');
  }

  const checkoutIsFresh = payment.status === 'initiated' &&
    payment.checkoutUrl &&
    Date.now() - payment.updatedAt.getTime() < 65 * 60 * 1000;
  if (checkoutIsFresh) {
    return apiResponse(res, 200, { checkoutUrl: payment.checkoutUrl }, 'Continue to Safepay checkout.');
  }

  let checkout;
  try {
    checkout = await createSafepayCheckout({ orderId: order.id, amount: payment.amount });
  } catch (error) {
    console.error('Safepay checkout restart failed.', error instanceof Error ? error.message : 'Unknown provider error.');
    throw new ApiError(502, 'Safepay checkout could not be opened. Please try again.');
  }
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const paymentResult = await Payment.updateOne(
        { _id: payment.id, status: { $in: ['pending', 'failed', 'initiated'] } },
        {
          $set: { providerReference: checkout.tracker, checkoutUrl: checkout.checkoutUrl, status: 'initiated' },
          $addToSet: { providerReferences: checkout.tracker }
        },
        { session }
      );
      const orderResult = await Order.updateOne(
        { _id: order.id, paymentStatus: { $ne: 'paid' } },
        { $set: { paymentStatus: 'initiated' } },
        { session }
      );
      if (paymentResult.modifiedCount !== 1 || orderResult.modifiedCount !== 1) {
        throw new ApiError(409, 'This payment can no longer be started.');
      }
    });
  } finally {
    await session.endSession();
  }
  return apiResponse(res, 200, { checkoutUrl: checkout.checkoutUrl }, 'Safepay checkout is ready.');
}

export async function handleSafepayWebhook(req, res) {
  const config = getSafepayConfiguration();
  if (!config) throw new ApiError(503, 'Safepay webhook verification is not configured.');
  const signature = req.headers['x-sfpy-signature'];
  if (!verifySafepaySignature(req.rawBody, signature, config.webhookSecret)) {
    throw new ApiError(400, 'Safepay webhook signature is invalid.');
  }

  let event;
  try {
    event = JSON.parse(req.rawBody.toString('utf8'));
  } catch {
    throw new ApiError(400, 'Safepay webhook payload is not valid JSON.');
  }
  if (!event || event.merchant_api_key !== config.apiKey) {
    throw new ApiError(400, 'Safepay webhook account does not match this store.');
  }
  if (!['payment.succeeded', 'payment.failed'].includes(event.type)) {
    return apiResponse(res, 200, null, 'Safepay event acknowledged.');
  }

  const tracker = event.data?.tracker;
  if (typeof tracker !== 'string' || !tracker) {
    throw new ApiError(400, 'Safepay webhook is missing its payment tracker.');
  }
  const payment = await Payment.findOne({
    method: 'safepay',
    $or: [{ providerReference: tracker }, { providerReferences: tracker }]
  });
  if (!payment) return apiResponse(res, 200, null, 'Unknown Safepay tracker acknowledged.');

  const order = await Order.findById(payment.order);
  if (!order) throw new ApiError(409, 'Safepay payment has no matching order.');
  if (event.type === 'payment.succeeded' &&
      (event.data.state !== 'TRACKER_ENDED' ||
       event.data.currency !== 'PKR' ||
       event.data.amount !== Math.round(payment.amount * 100) ||
       event.data.metadata?.order_id !== String(order.id))) {
    throw new ApiError(400, 'Safepay payment amount or order details did not match.');
  }
  if (event.type === 'payment.failed' &&
      event.data.metadata?.order_id &&
      event.data.metadata.order_id !== String(order.id)) {
    throw new ApiError(400, 'Safepay payment order details did not match.');
  }
  if (event.type === 'payment.failed' && payment.providerReference !== tracker) {
    return apiResponse(res, 200, null, 'Stale Safepay failure acknowledged.');
  }

  const nextStatus = event.type === 'payment.succeeded' ? 'paid' : 'failed';
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const updatedPayment = await Payment.findOneAndUpdate(
        {
          _id: payment.id,
          providerReferences: tracker,
          status: { $nin: ['paid', 'cancelled'] }
        },
        { $set: { status: nextStatus } },
        { new: true, session }
      );
      const currentPayment = updatedPayment || await Payment.findOne({
        _id: payment.id,
        providerReferences: tracker,
        status: 'paid'
      }).session(session);
      if (currentPayment) {
        await Order.updateOne(
          { _id: order.id },
          { $set: { paymentStatus: currentPayment.status } },
          { session }
        );
      }
    });
  } finally {
    await session.endSession();
  }
  return apiResponse(res, 200, null, 'Safepay payment status updated.');
}
