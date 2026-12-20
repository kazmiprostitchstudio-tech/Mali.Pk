import Booking from '../models/Booking.js';
import User from '../models/User.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { createNotification } from '../utils/notifications.js';

export async function listBookings(req, res) {
  let filter;
  if (req.user.role === 'admin') filter = {};
  else if (['gardener', 'plantdoctor'].includes(req.user.role)) filter = { provider: req.user.id };
  else filter = { customer: req.user.id };
  const items = await Booking.find(filter)
    .populate('customer', 'fullName email phone')
    .populate('provider', 'fullName role provider')
    .sort({ scheduledAt: -1 });
  return apiResponse(res, 200, { items });
}

export async function createBooking(req, res) {
  const { providerId, serviceType, service, plant, issue, details, scheduledAt, images, packageType } = req.body;
  if (!['gardener', 'consultation'].includes(serviceType) || !service || !scheduledAt) {
    throw new ApiError(400, 'Service type, service name and scheduled date are required.');
  }
  const date = new Date(scheduledAt);
  if (Number.isNaN(date.getTime()) || date <= new Date()) {
    throw new ApiError(400, 'Choose a valid future date and time.');
  }
  let provider = null;
  if (providerId) {
    provider = await User.findOne({
      _id: providerId,
      role: serviceType === 'gardener' ? 'gardener' : 'plantdoctor',
      'provider.applicationStatus': 'approved',
      'provider.available': true
    });
    if (!provider) throw new ApiError(404, 'The selected professional is unavailable.');
  }

  let price = 0;
  if (serviceType === 'gardener' && provider) {
    const rateField = { hourly: 'hourlyRate', daily: 'dailyRate', monthly: 'monthlyRate' }[packageType];
    const rateValue = rateField ? provider.provider[rateField] : 0;
    if (Number.isFinite(rateValue) && rateValue > 0) price = rateValue;
  }

  const booking = await Booking.create({
    customer: req.user.id,
    provider: provider?.id || null,
    serviceType,
    service,
    plant,
    issue,
    details,
    images,
    scheduledAt: date,
    price
  });
  if (provider) await createNotification(req, {
    recipient: provider.id,
    title: 'New service request',
    message: `A customer requested ${service}.`,
    type: serviceType === 'consultation' ? 'consultation' : 'booking',
    link: '/provider/bookings'
  });
  return apiResponse(res, 201, { booking }, 'Service request created.');
}

export async function updateBooking(req, res) {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new ApiError(404, 'Booking not found.');
  const isCustomer = String(booking.customer) === req.user.id;
  const isProvider = booking.provider && String(booking.provider) === req.user.id;
  if (!isCustomer && !isProvider && req.user.role !== 'admin') throw new ApiError(403, 'You cannot update this booking.');

  if (isCustomer) {
    if (req.body.status !== 'cancelled' || !['pending', 'confirmed'].includes(booking.status)) {
      throw new ApiError(403, 'Customers may only cancel pending or confirmed bookings.');
    }
    booking.status = 'cancelled';
  } else {
    if (!['confirmed', 'in-progress', 'completed', 'cancelled'].includes(req.body.status)) {
      throw new ApiError(400, 'Invalid booking status.');
    }
    booking.status = req.body.status;
    if (typeof req.body.diagnosis === 'string') booking.diagnosis = req.body.diagnosis;
    if (typeof req.body.treatment === 'string') booking.treatment = req.body.treatment;
  }
  await booking.save();
  const recipient = isCustomer ? booking.provider : booking.customer;
  if (recipient) await createNotification(req, {
    recipient,
    title: 'Booking updated',
    message: `The ${booking.serviceType} request is now ${booking.status}.`,
    type: booking.serviceType === 'consultation' ? 'consultation' : 'booking'
  });
  return apiResponse(res, 200, { booking }, 'Booking updated.');
}
