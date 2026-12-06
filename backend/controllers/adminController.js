import crypto from 'node:crypto';
import Booking from '../models/Booking.js';
import Complaint from '../models/Complaint.js';
import ContactMessage from '../models/ContactMessage.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import ProviderApplication from '../models/ProviderApplication.js';
import User from '../models/User.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { hashToken } from '../utils/generateToken.js';
import { isEmailConfigured, sendEmail } from '../utils/sendEmail.js';
import { createNotification } from '../utils/notifications.js';

export async function getOverview(_req, res) {
  const [users, products, orders, bookings, pendingApplications, complaints, contactMessages] = await Promise.all([
    User.countDocuments({ role: { $ne: 'admin' } }),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    Booking.countDocuments(),
    ProviderApplication.countDocuments({ status: 'pending' }),
    Complaint.countDocuments({ status: { $ne: 'resolved' } }),
    ContactMessage.countDocuments({ status: 'new' })
  ]);
  return apiResponse(res, 200, { users, products, orders, bookings, pendingApplications, complaints, contactMessages });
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
        provider: {
          city: application.city,
          experience: application.experience,
          qualification: application.qualification,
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
      user.provider = {
        ...user.provider.toObject(),
        city: application.city,
        experience: application.experience,
        qualification: application.qualification,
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
