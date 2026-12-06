import Notification from '../models/Notification.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';

export async function listNotifications(req, res) {
  const items = await Notification.find({ recipient: req.user.id }).sort({ createdAt: -1 }).limit(100);
  return apiResponse(res, 200, { items });
}

export async function markNotificationRead(req, res) {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user.id },
    { $set: { readAt: new Date() } },
    { new: true }
  );
  if (!notification) throw new ApiError(404, 'Notification not found.');
  return apiResponse(res, 200, { notification });
}

export async function listComplaints(req, res) {
  const Complaint = (await import('../models/Complaint.js')).default;
  const items = await Complaint.find({ customer: req.user.id }).sort({ createdAt: -1 });
  return apiResponse(res, 200, { items });
}

export async function createComplaint(req, res) {
  const Complaint = (await import('../models/Complaint.js')).default;
  const { subject, category, message } = req.body;
  if (![subject, category, message].every((value) => typeof value === 'string' && value.trim())) {
    throw new ApiError(400, 'Subject, category and complaint details are required.');
  }
  const complaint = await Complaint.create({ customer: req.user.id, subject, category, message });
  return apiResponse(res, 201, { complaint }, 'Complaint submitted.');
}
