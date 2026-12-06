import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { createNotification } from '../utils/notifications.js';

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
  const { items, shippingAddress } = req.body;
  if (!Array.isArray(items) || items.length === 0 || !shippingAddress?.trim()) {
    throw new ApiError(400, 'At least one product and a shipping address are required.');
  }
  const session = await mongoose.startSession();
  let order;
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

      const total = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      [order] = await Order.create([{
        customer: req.user.id,
        items: orderItems,
        shippingAddress,
        total,
        paymentMethod: 'cash-on-delivery'
      }], { session });
    });
  } finally {
    await session.endSession();
  }
  for (const vendorId of new Set(orderItems.map((item) => String(item.vendor)))) {
    await createNotification(req, {
      recipient: vendorId,
      title: 'New order received',
      message: `Order ${order.id} is awaiting confirmation.`,
      type: 'order',
      link: `/vendor/orders/${order.id}`
    });
  }
  return apiResponse(res, 201, { order }, 'Order placed.');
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
  await createNotification(req, {
    recipient: order.customer,
    title: 'Order status updated',
    message: `Your order is now ${order.status}.`,
    type: 'order',
    link: `/customer-dashboard`
  });
  return apiResponse(res, 200, { order }, 'Order status updated.');
}
