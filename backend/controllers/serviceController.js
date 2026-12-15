import crypto from 'node:crypto';
import ContactMessage from '../models/ContactMessage.js';
import ProviderApplication from '../models/ProviderApplication.js';
import User from '../models/User.js';
import { uploadImage } from '../config/cloudinary.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { createNotification } from '../utils/notifications.js';
import { parseMultipartForm } from '../utils/fileParser.js';

const providerRoles = {
  Gardener: 'gardener',
  'Plant Doctor': 'plantdoctor',
  'Nursery Vendor': 'nurseryvendor',
  vendor: 'nurseryvendor',
  doctor: 'plantdoctor'
};
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function listProviders(req, res) {
  const role = req.query.type ? providerRoles[req.query.type] || req.query.type : null;
  const filter = {
    role: role ? { $eq: role } : { $in: ['gardener', 'plantdoctor', 'nurseryvendor'] },
    isActive: { $ne: false },
    $and: [{
      $or: [
        { isApproved: true },
        { 'provider.applicationStatus': 'approved' }
      ]
    }]
  };
  if (req.query.city) filter['provider.city'] = new RegExp(`^${escapeRegex(String(req.query.city).slice(0, 60))}$`, 'i');
  const search = String(req.query.search || '').trim().slice(0, 100);
  if (search) filter.$and.push({ $or: [
    { fullName: new RegExp(escapeRegex(search), 'i') },
    { 'provider.specialization': new RegExp(escapeRegex(search), 'i') },
    { 'provider.description': new RegExp(escapeRegex(search), 'i') }
  ] });
  const users = await User.find(filter).select('fullName role city isActive isApproved isVerified provider createdAt').limit(50).sort({ createdAt: -1 });
  return apiResponse(res, 200, { items: users });
}

export async function submitProviderApplication(req, res) {
  const allFiles = await parseMultipartForm(req, ['profilePhoto', 'documents']);
  const profilePhotoFile = allFiles.find((f) => f.name === 'profilePhoto');
  const documentFiles = allFiles.filter((f) => f.name === 'documents');

  const fields = req.body;
  if (!profilePhotoFile || documentFiles.length === 0) {
    throw new ApiError(400, 'A profile photo and at least one supporting document are required.');
  }
  if (!profilePhotoFile.mimetype?.startsWith('image/') && !profilePhotoFile.originalName?.match(/\.(jpg|jpeg|png|webp)$/i)) {
    throw new ApiError(400, 'The profile photo must be an image.');
  }
  if (!providerRoles[fields.providerType]) throw new ApiError(400, 'Choose a valid provider type.');
  const email = fields.email?.toLowerCase().trim();
  if (!fields.fullName || !email || !fields.phone || !fields.city || !fields.experience || !fields.qualification || !fields.description) {
    throw new ApiError(400, 'Complete all required application fields.');
  }

  const profilePhoto = await uploadImage(profilePhotoFile.buffer, 'malli/provider-applications');
  const documents = await Promise.all(documentFiles.map((file) => uploadImage(file.buffer, 'malli/provider-applications')));
  const application = await ProviderApplication.create({
    reference: crypto.randomUUID(),
    fullName: fields.fullName.trim(),
    email,
    phone: fields.phone.trim(),
    city: fields.city.trim(),
    experience: fields.experience.trim(),
    qualification: fields.qualification.trim(),
    description: fields.description.trim(),
    providerType: providerRoles[fields.providerType],
    profilePhoto,
    documents
  });
  return apiResponse(res, 201, {
    application: {
      reference: application.reference,
      providerType: application.providerType,
      status: application.status,
      createdAt: application.createdAt
    }
  }, 'Application submitted for review.');
}

export async function getApplicationStatus(req, res) {
  const application = await ProviderApplication.findOne({ reference: req.params.reference })
    .select('reference providerType status createdAt reviewerNote');
  if (!application) throw new ApiError(404, 'Provider application not found.');
  return apiResponse(res, 200, { application });
}

export async function submitContactMessage(req, res) {
  const { name, email, subject, message } = req.body;
  if (![name, email, subject, message].every((value) => typeof value === 'string' && value.trim())) {
    throw new ApiError(400, 'Name, email, subject and message are required.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new ApiError(400, 'Enter a valid email address.');
  }
  const record = await ContactMessage.create({ name, email, subject, message });
  const admins = await User.find({ role: 'admin' }).select('_id');
  await Promise.all(admins.map(({ id }) => createNotification(req, {
    recipient: id,
    title: 'New contact message',
    message: subject,
    type: 'system',
    link: '/admin/contact'
  })));
  return apiResponse(res, 201, { id: record.id }, 'Your message has been received.');
}
