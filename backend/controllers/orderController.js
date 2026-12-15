import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import Product from '../models/Product.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { createNotification } from '../utils/notifications.js';
import { getPaymentMethod } from '../utils/paymentMethods.js';
import { createSafepayCheckout } from '../utils/safepay.js';

const FREE_DELIVERY_THRESHOLD = 2000;
const STANDARD_DELIVERY_FEE = 200;

async function rollbackUnpaidOrder(orderId, paymentId) {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const [order, payment] = await Promise.all([
        Order.findOne({ _id: orderId, paymentStatus: 'pending' }).session(session),
        Payment.findOne({ _id: paymentId, status: 'pending' }).session(session)
      ]);
      if (!order || !payment) throw new Error('Unable to safely roll back the unpaid order.');

      for (const item of order.items) {
        const result = await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } },
          { session }
        );
        if (result.matchedCount !== 1) throw new Error('Unable to restore product inventory after checkout failure.');
      }
      await Payment.deleteOne({ _id: payment.id }, { session });
      await Order.deleteOne({ _id: order.id }, { session });
    });
  } finally {
    await session.endSession();
  }
}

async function createOrderRecords(req, {
  items,
  shippingAddress,
  paymentMethod,
  customerId,
  guestInfo,
  paymentReference
}) {
  if (!Array.isArray(items) || items.length === 0 || typeof shippingAddress !== 'string' || !shippingAddress.trim()) {
    throw new ApiError(400, 'At least one product and a shipping address are required.');
  }
  if (items.length > 50) throw new ApiError(400, 'An order cannot contain more than 50 line items.');
  if (items.some((item) =>
    !item ||
    typeof item.productId !== 'string' ||
    !mongoose.isValidObjectId(item.productId) ||
    !Number.isInteger(item.quantity) ||
    item.quantity < 1
  )) throw new ApiError(400, 'Every order item must contain a valid product ID and positive integer quantity.');

  const selectedMethod = getPaymentMethod(paymentMethod);
  if (!selectedMethod || !selectedMethod.enabled) {
    throw new ApiError(400, 'Choose a configured payment method.');
  }

  const session = await mongoose.startSession();
  let order;
  let payment;
  let vendorIds = [];
  const paymentStatus = paymentReference ? 'awaiting-review' : 'pending';
  try {
    await session.withTransaction(async () => {
      const productIds = [...new Set(items.map((item) => item.productId))];
      const products = await Product.find({ _id: { $in: productIds }, isActive: true }).session(session);
      const byId = new Map(products.map((product) => [product.id, product]));
      const orderItems = items.map(({ productId, quantity }) => {
        const product = byId.get(String(productId));
        if (!product) throw new ApiError(400, 'One or more products are unavailable.');
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) {
          throw new ApiError(400, `Invalid quantity or insufficient stock for ${product.name}.`);
        }
        return { product: product.id, vendor: product.vendor, name: product.name, quantity, unitPrice: product.price };
      });

      for (const item of orderItems) {
        const result = await Product.updateOne(
          { _id: item.product, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { session }
        );
        if (result.modifiedCount !== 1) throw new ApiError(409, 'Product stock changed. Please refresh your cart.');
      }

      const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : STANDARD_DELIVERY_FEE;
      const total = subtotal + deliveryFee;
      [order] = await Order.create([{
        customer: customerId,
        guestInfo,
        items: orderItems,
        shippingAddress,
        subtotal,
        deliveryFee,
        total,
        paymentMethod: selectedMethod.id,
        paymentStatus
      }], { session });
      [payment] = await Payment.create([{
        order: order.id,
        customer: customerId,
        method: selectedMethod.id,
        amount: total,
        currency: 'PKR',
        status: paymentStatus,
        paymentReference
      }], { session });
      vendorIds = [...new Set(orderItems.map((item) => String(item.vendor)))];
    });
  } finally {
    await session.endSession();
  }
  return { order, payment, vendorIds, selectedMethod };
}

async function notifyVendors(req, order, vendorIds) {
  for (const vendorId of vendorIds) {
    await createNotification(req, {
      recipient: vendorId,
      title: 'New order received',
      message: `Order ${order.id} is awaiting confirmation.`,
      type: 'order',
      link: `/vendor/orders/${order.id}`
    });
  }
}

export async function listOrders(req, res) {
  const filter = req.user.role === 'admin'
    ? {}
    : req.user.role === 'nurseryvendor'
      ? { 'items.vendor': req.user.id }
      : { customer: req.user.id };
  const orders = await Order.find(filter)
    .populate('customer', 'fullName email phone')
    .populate('items.product', 'name category images')
    .sort({ createdAt: -1 });
  return apiResponse(res, 200, { items: orders });
}

export async function createOrder(req, res) {
  const { items, shippingAddress, paymentMethod = 'cash-on-delivery' } = req.body;
  const { order, payment, vendorIds, selectedMethod } = await createOrderRecords(req, {
    items,
    shippingAddress,
    paymentMethod,
    customerId: req.user.id
  });
  let checkoutUrl = null;
  if (selectedMethod.id === 'safepay') {
    try {
      const checkout = await createSafepayCheckout({ orderId: order.id, amount: payment.amount });
      const updateSession = await mongoose.startSession();
      try {
        await updateSession.withTransaction(async () => {
          const paymentResult = await Payment.updateOne(
            { _id: payment.id, status: 'pending' },
            {
              $set: { providerReference: checkout.tracker, checkoutUrl: checkout.checkoutUrl, status: 'initiated' },
              $addToSet: { providerReferences: checkout.tracker }
            },
            { session: updateSession }
          );
          const orderResult = await Order.updateOne(
            { _id: order.id, paymentStatus: 'pending' },
            { $set: { paymentStatus: 'initiated' } },
            { session: updateSession }
          );
          if (paymentResult.modifiedCount !== 1 || orderResult.modifiedCount !== 1) {
            throw new Error('Unable to save the Safepay checkout session.');
          }
        });
      } finally {
        await updateSession.endSession();
      }
      payment.status = 'initiated';
      payment.providerReference = checkout.tracker;
      payment.checkoutUrl = checkout.checkoutUrl;
      order.paymentStatus = 'initiated';
      checkoutUrl = checkout.checkoutUrl;
    } catch (error) {
      await rollbackUnpaidOrder(order.id, payment.id);
      console.error('Safepay checkout initialization failed.', error instanceof Error ? error.message : 'Unknown provider error.');
      throw new ApiError(502, 'Safepay checkout could not be initialized. No order was placed. Please try again.');
    }
  }
  await notifyVendors(req, order, vendorIds);
  return apiResponse(res, 201, {
    order,
    payment: {
      id: payment.id,
      method: payment.method,
      status: payment.status,
      amount: payment.amount,
      instructions: selectedMethod.instructions,
      checkoutUrl
    }
  }, 'Order placed.');
}

export async function createGuestOrder(req, res) {
  const { items, guestInfo: submittedGuestInfo, paymentMethod, paymentReference } = req.body;
  const guestFields = ['fullName', 'phone', 'city', 'address'];
  const guestInfo = {};
  for (const field of guestFields) {
    const value = submittedGuestInfo?.[field];
    if (typeof value !== 'string') throw new ApiError(400, `A valid guest ${field} is required.`);
    guestInfo[field] = value.trim();
  }
  if (guestInfo.fullName.length < 2 || guestInfo.fullName.length > 120) {
    throw new ApiError(400, 'Enter a name between 2 and 120 characters.');
  }
  if (guestInfo.phone.length < 7 || guestInfo.phone.length > 30) {
    throw new ApiError(400, 'Enter a valid phone number.');
  }
  if (guestInfo.city.length < 2 || guestInfo.city.length > 120) {
    throw new ApiError(400, 'Enter a valid city.');
  }
  if (guestInfo.address.length < 4 || guestInfo.address.length > 950) {
    throw new ApiError(400, 'Enter an address between 4 and 950 characters.');
  }
  if (!['cash-on-delivery', 'jazzcash', 'easypaisa'].includes(paymentMethod)) {
    throw new ApiError(400, 'Guest checkout supports cash on delivery, JazzCash, and Easypaisa only.');
  }

  const isManualPayment = ['jazzcash', 'easypaisa'].includes(paymentMethod);
  const reference = typeof paymentReference === 'string' ? paymentReference.trim() : '';
  if (isManualPayment && (reference.length < 4 || reference.length > 120)) {
    throw new ApiError(400, 'Enter a valid payment transaction reference (4–120 characters).');
  }
  if (!isManualPayment && reference) {
    throw new ApiError(400, 'A payment reference is only accepted for wallet payments.');
  }

  const shippingAddress = `${guestInfo.address}, ${guestInfo.city}`;
  if (shippingAddress.length > 1000) throw new ApiError(400, 'The shipping address is too long.');
  let result;
  try {
    result = await createOrderRecords(req, {
      items,
      shippingAddress,
      paymentMethod,
      customerId: null,
      guestInfo,
      paymentReference: reference || undefined
    });
  } catch (error) {
    if (error?.code === 11000 && error.keyPattern?.paymentReference) {
      throw new ApiError(409, 'This transaction reference has already been submitted.');
    }
    throw error;
  }
  const { order, payment, vendorIds, selectedMethod } = result;
  await notifyVendors(req, order, vendorIds);
  return apiResponse(res, 201, {
    order,
    payment: {
      id: payment.id,
      method: payment.method,
      status: payment.status,
      amount: payment.amount,
      instructions: selectedMethod.instructions
    }
  }, 'Guest order placed.');
}

export async function updateOrderStatus(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found.');
  const isVendor = order.items.some((item) => String(item.vendor) === req.user.id);
  if (req.user.role !== 'admin' && !isVendor) throw new ApiError(403, 'You cannot update this order.');
  const allowedStatuses = ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!allowedStatuses.includes(req.body.status)) throw new ApiError(400, 'Invalid order status.');
  order.status = req.body.status;
  await order.save();
  if (order.customer) {
    await createNotification(req, {
      recipient: order.customer,
      title: 'Order status updated',
      message: `Your order is now ${order.status}.`,
      type: 'order',
      link: `/customer-dashboard`
    });
  }
  return apiResponse(res, 200, { order }, 'Order status updated.');
}
