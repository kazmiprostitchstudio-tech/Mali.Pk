import crypto from 'node:crypto';
import Booking from '../models/Booking.js';
import Complaint from '../models/Complaint.js';
import ContactMessage from '../models/ContactMessage.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import Product from '../models/Product.js';
import ProviderApplication from '../models/ProviderApplication.js';
import User from '../models/User.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { hashToken } from '../utils/generateToken.js';
import { isEmailConfigured, sendEmail } from '../utils/sendEmail.js';
import { createNotification } from '../utils/notifications.js';

const userRoles = ['customer', 'gardener', 'plantdoctor', 'nurseryvendor'];

export async function getOverview(_req, res) {
  const [
    users,
    activeUsers,
    products,
    allProducts,
    orders,
    bookings,
    pendingApplications,
    complaints,
    contactMessages,
    pendingPayments,
    paidPayments,
    roleBreakdown,
    fulfilledSales,
    recentOrders
  ] = await Promise.all([
    User.countDocuments({ role: { $ne: 'admin' } }),
    User.countDocuments({ role: { $ne: 'admin' }, isActive: { $ne: false } }),
    Product.countDocuments({ isActive: true }),
    Product.countDocuments(),
    Order.countDocuments(),
    Booking.countDocuments(),
    ProviderApplication.countDocuments({ status: 'pending' }),
    Complaint.countDocuments({ status: { $ne: 'resolved' } }),
    ContactMessage.countDocuments({ status: 'new' }),
    Payment.countDocuments({ status: 'awaiting-review' }),
    Payment.countDocuments({ status: 'paid' }),
    User.aggregate([
      { $match: { role: { $ne: 'admin' } } },
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]),
    Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]),
    Order.find().populate('customer', 'fullName email').sort({ createdAt: -1 }).limit(5)
  ]);
  return apiResponse(res, 200, {
    users,
    activeUsers,
    inactiveUsers: users - activeUsers,
    products,
    allProducts,
    orders,
    bookings,
    pendingApplications,
    complaints,
    contactMessages,
    pendingPayments,
    paidPayments,
    roleBreakdown: Object.fromEntries(roleBreakdown.map(({ _id, count }) => [_id, count])),
    fulfilledSales: fulfilledSales[0]?.total || 0,
    recentOrders
  });
}

export async function listUsers(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const filter = { role: { $in: userRoles } };
  const role = String(req.query.role || '');
  if (role && userRoles.includes(role)) filter.role = role;
  const search = String(req.query.search || '').trim().slice(0, 100);
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { fullName: { $regex: escapedSearch, $options: 'i' } },
      { email: { $regex: escapedSearch, $options: 'i' } },
      { phone: { $regex: escapedSearch, $options: 'i' } }
    ];
  }
  const [items, total] = await Promise.all([
    User.find(filter)
      .select('fullName email phone city role isActive provider createdAt')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter)
  ]);
  return apiResponse(res, 200, { items, page, pages: Math.ceil(total / limit), total });
}

export async function listPayments(_req, res) {
  const items = await Payment.find()
    .populate('customer', 'fullName email')
    .populate('order', 'items total status createdAt guestInfo')
    .sort({ createdAt: -1 })
    .limit(200);
  return apiResponse(res, 200, { items });
}

export async function reviewPayment(req, res) {
  if (!['pending', 'paid', 'failed'].includes(req.body.status)) {
    throw new ApiError(400, 'Payment status must be pending, paid, or failed.');
  }
  const payment = await Payment.findById(req.params.id);
  if (!payment) throw new ApiError(404, 'Payment record not found.');
  if (payment.method === 'safepay') {
    throw new ApiError(400, 'Safepay payments are updated only by verified provider webhooks.');
  }
  if (req.body.status === 'pending' && payment.status !== 'failed') {
    throw new ApiError(409, 'Only rejected payments can be reopened.');
  }
  if (req.body.status !== 'pending' && ['paid', 'failed', 'cancelled'].includes(payment.status)) {
    throw new ApiError(409, 'This payment has already been reviewed.');
  }
  if (req.body.status !== 'pending' && ['bank-transfer', 'jazzcash', 'easypaisa'].includes(payment.method) &&
      payment.status !== 'awaiting-review') {
    throw new ApiError(409, 'A customer transaction reference is required before review.');
  }
  payment.status = req.body.status;
  payment.verifiedBy = req.body.status === 'pending' ? null : req.user.id;
  payment.verifiedAt = req.body.status === 'pending' ? null : new Date();
  await payment.save();
  await Order.updateOne({ _id: payment.order }, { $set: { paymentStatus: payment.status } });
  if (payment.customer) {
    await createNotification(req, {
      recipient: payment.customer,
      title: 'Payment status updated',
      message: `Your ${payment.method} payment was marked ${payment.status}.`,
      type: 'order'
    });
  }
  return apiResponse(res, 200, { payment }, 'Payment review saved.');
}

export async function updateUserStatus(req, res) {
  if (typeof req.body.isActive !== 'boolean') {
    throw new ApiError(400, 'Account status must be true or false.');
  }
  const user = await User.findOne({ _id: req.params.id, role: { $in: userRoles } }).select('+refreshTokenHash');
  if (!user) throw new ApiError(404, 'User account not found.');
  user.isActive = req.body.isActive;
  if (req.body.isActive && user.role !== 'customer') {
    user.isApproved = true;
    user.isVerified = true;
    user.provider.applicationStatus = 'approved';
  }
  if (!user.isActive) {
    user.refreshTokenHash = undefined;
    user.authVersion = (user.authVersion || 0) + 1;
  }
  await user.save();
  if (!user.isActive && user.role === 'nurseryvendor') {
    await Product.updateMany({ vendor: user.id }, { $set: { isActive: false } });
  }
  return apiResponse(res, 200, { user: { id: user.id, isActive: user.isActive } }, 'Account status updated.');
}

export async function listProducts(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const filter = {};
  const search = String(req.query.search || '').trim().slice(0, 100);
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: escapedSearch, $options: 'i' } },
      { category: { $regex: escapedSearch, $options: 'i' } }
    ];
  }
  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('vendor', 'fullName email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter)
  ]);
  return apiResponse(res, 200, { items, page, pages: Math.ceil(total / limit), total });
}

export async function updateProductStatus(req, res) {
  if (typeof req.body.isActive !== 'boolean') {
    throw new ApiError(400, 'Product visibility must be true or false.');
  }
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found.');
  product.isActive = req.body.isActive;
  await product.save();
  return apiResponse(res, 200, { product: { id: product.id, isActive: product.isActive } }, 'Product visibility updated.');
}

export async function listApplications(_req, res) {
  const items = await ProviderApplication.find().sort({ createdAt: -1 }).limit(100);
  return apiResponse(res, 200, { items });
}

export async function reviewApplication(req, res) {
  const { status, reviewerNote } = req.body;
  if (!['approved', 'rejected'].includes(status)) throw new ApiError(400, 'Status must be approved or rejected.');
  const application = await ProviderApplication.findOne({ reference: req.params.reference });
  if (!application) throw new ApiError(404, 'Provider application not found.');
  if (application.status !== 'pending') throw new ApiError(409, 'This application has already been reviewed.');

  if (status === 'approved') {
    let user = await User.findOne({ email: application.email });
    if (user?.role === 'admin') throw new ApiError(409, 'An administrator account cannot be converted to a provider account.');
    if (!user) {
      if (!isEmailConfigured()) {
        throw new ApiError(503, 'Configure SMTP before approving an application that needs a new provider account.');
      }
      const clientUrl = process.env.CLIENT_URL?.split(',')[0].trim()
        || process.env.RENDER_EXTERNAL_URL
        || (process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`);
      if (!clientUrl) throw new ApiError(503, 'CLIENT_URL or a deployment URL is required to send the provider account setup link.');
      user = await User.create({
        fullName: application.fullName,
        email: application.email,
        phone: application.phone,
        password: crypto.randomBytes(32).toString('hex'),
        role: application.providerType,
        isActive: true,
        isApproved: true,
        isVerified: true,
        provider: {
          city: application.city,
          experience: application.experience,
          qualification: application.qualification,
          businessName: application.providerType === 'nurseryvendor' ? application.qualification : '',
          specialization: application.qualification,
          description: application.description,
          profilePhoto: application.profilePhoto,
          applicationStatus: 'approved'
        }
      });
      const resetToken = crypto.randomBytes(32).toString('hex');
      user.passwordResetTokenHash = hashToken(resetToken);
      user.passwordResetExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await user.save();
      try {
        await sendEmail({
          to: user.email,
          subject: 'Your Mali.pk professional account',
          text: `Your provider account is ready. Set a password within 24 hours: ${clientUrl}/reset-password?token=${encodeURIComponent(resetToken)}`
        });
      } catch (error) {
        await User.deleteOne({ _id: user._id });
        throw error;
      }
    } else {
      user.role = application.providerType;
      user.isActive = true;
      user.isApproved = true;
      user.isVerified = true;
      user.provider = {
        ...user.provider.toObject(),
        city: application.city,
        experience: application.experience,
        qualification: application.qualification,
        businessName: application.providerType === 'nurseryvendor' ? application.qualification : user.provider.businessName,
        specialization: application.qualification,
        description: application.description,
        profilePhoto: application.profilePhoto,
        applicationStatus: 'approved'
      };
      await user.save();
    }
    await createNotification(req, {
      recipient: user.id,
      title: 'Provider application approved',
      message: 'Your professional profile has been approved. You can now sign in.',
      type: 'system'
    });
  }

  application.status = status;
  application.reviewerNote = String(reviewerNote || '').slice(0, 1000);
  application.reviewedBy = req.user.id;
  await application.save();
  return apiResponse(res, 200, { application }, 'Application reviewed.');
}

export async function listComplaints(_req, res) {
  const items = await Complaint.find().populate('customer', 'fullName email').sort({ createdAt: -1 }).limit(100);
  return apiResponse(res, 200, { items });
}

export async function updateComplaint(req, res) {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw new ApiError(404, 'Complaint not found.');
  if (!['pending', 'in-progress', 'resolved'].includes(req.body.status)) throw new ApiError(400, 'Invalid complaint status.');
  complaint.status = req.body.status;
  await complaint.save();
  await createNotification(req, {
    recipient: complaint.customer,
    title: 'Complaint status updated',
    message: `Your complaint is now ${complaint.status}.`,
    type: 'system'
  });
  return apiResponse(res, 200, { complaint });
}

export async function listContactMessages(_req, res) {
  const items = await ContactMessage.find().sort({ createdAt: -1 }).limit(100);
  return apiResponse(res, 200, { items });
}

export async function updateContactMessage(req, res) {
  const message = await ContactMessage.findById(req.params.id);
  if (!message) throw new ApiError(404, 'Contact message not found.');
  if (!['new', 'in-progress', 'resolved'].includes(req.body.status)) {
    throw new ApiError(400, 'Invalid contact message status.');
  }
  message.status = req.body.status;
  await message.save();
  return apiResponse(res, 200, { message }, 'Contact message status updated.');
}
