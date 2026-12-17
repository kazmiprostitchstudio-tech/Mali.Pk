import User from '../models/User.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';

const roleAliases = {
  gardener: ['gardener'],
  nurseryvendor: ['nurseryvendor', 'vendor'],
  vendor: ['nurseryvendor', 'vendor'],
  plantdoctor: ['plantdoctor', 'doctor'],
  doctor: ['plantdoctor', 'doctor']
};
const providerRoles = [...new Set(Object.values(roleAliases).flat())];

export async function listPublicProviders(req, res) {
  const requestedRole = String(req.query.role || req.query.type || '').trim().toLowerCase();
  const roles = requestedRole ? roleAliases[requestedRole] : providerRoles;
  if (!roles) throw new ApiError(400, 'Choose a valid provider role.');

  const filter = {
    role: { $in: roles },
    isActive: { $ne: false },
    $or: [
      { isApproved: true },
      { 'provider.applicationStatus': 'approved' }
    ]
  };
  const search = String(req.query.search || '').trim().slice(0, 100);
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$and = [{
      $or: [
        { fullName: { $regex: escapedSearch, $options: 'i' } },
        { 'provider.businessName': { $regex: escapedSearch, $options: 'i' } },
        { 'provider.qualification': { $regex: escapedSearch, $options: 'i' } },
        { city: { $regex: escapedSearch, $options: 'i' } },
        { 'provider.city': { $regex: escapedSearch, $options: 'i' } }
      ]
    }];
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 50));
  const [users, total] = await Promise.all([
    User.find(filter)
      .select('_id fullName role city isActive isApproved isVerified provider')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter)
  ]);
  const items = users.map((user) => {
    const profile = user.provider || {};
    const approved = user.isApproved === true || profile.applicationStatus === 'approved';
    const isNursery = ['nurseryvendor', 'vendor'].includes(user.role);
    return {
      _id: user._id,
      name: user.fullName,
      fullName: user.fullName,
      role: user.role,
      whatsappNumber: profile.whatsappNumber || user.whatsappNumber || '',
      businessName: profile.businessName || (isNursery ? profile.qualification : '') || '',
      city: profile.city || user.city || '',
      avatar: profile.avatar || profile.profilePhoto || '',
      isActive: user.isActive !== false,
      isApproved: approved,
      isVerified: user.isVerified === true || approved,
      rating: Number(profile.rating) || 0,
      hourlyRate: profile.hourlyRate ?? null,
      dailyRate: profile.dailyRate ?? null,
      monthlyRate: profile.monthlyRate ?? null,
      googleMapsUrl: profile.googleMapsUrl || '',
      available: profile.available !== false,
      specialization: profile.specialization || profile.qualification || '',
      description: profile.description || '',
      profilePhoto: profile.profilePhoto || profile.avatar || ''
    };
  });

  return apiResponse(res, 200, { items, page, pages: Math.ceil(total / limit), total });
}
