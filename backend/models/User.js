import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const providerSchema = new mongoose.Schema({
  whatsappNumber: { type: String, trim: true, default: '', maxlength: 30 },
  city: { type: String, trim: true, default: '' },
  experience: { type: String, trim: true, default: '' },
  qualification: { type: String, trim: true, default: '' },
  businessName: { type: String, trim: true, default: '' },
  specialization: { type: String, trim: true, default: '' },
  description: { type: String, trim: true, default: '' },
  profilePhoto: { type: String, default: '' },
  avatar: { type: String, default: '' },
  rating: { type: Number, min: 0, max: 5, default: 0 },
  hourlyRate: { type: Number, min: 0, default: null },
  dailyRate: { type: Number, min: 0, default: null },
  monthlyRate: { type: Number, min: 0, default: null },
  googleMapsUrl: { type: String, trim: true, default: '' },
  available: { type: Boolean, default: true },
  applicationStatus: {
    type: String,
    enum: ['not-applied', 'pending', 'approved', 'rejected'],
    default: 'not-applied'
  }
}, { _id: false });

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true, default: '', maxlength: 30 },
  whatsappNumber: { type: String, trim: true, default: '', maxlength: 30 },
  city: { type: String, trim: true, default: '', maxlength: 120 },
  password: { type: String, required: true, minlength: 8, select: false },
  role: {
    type: String,
    enum: ['customer', 'gardener', 'plantdoctor', 'nurseryvendor', 'admin'],
    default: 'customer',
    index: true
  },
  isActive: { type: Boolean, default: true, index: true },
  isApproved: { type: Boolean, default: false, index: true },
  isVerified: { type: Boolean, default: false },
  authVersion: { type: Number, default: 0 },
  address: { type: String, trim: true, default: '' },
  provider: { type: providerSchema, default: () => ({}) },
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  settings: {
    emailNotifications: { type: Boolean, default: true },
    orderUpdates: { type: Boolean, default: true },
    bookingUpdates: { type: Boolean, default: true },
    consultationUpdates: { type: Boolean, default: true }
  },
  refreshTokenHash: { type: String, select: false },
  passwordResetTokenHash: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false }
}, { timestamps: true });

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.password);
};

export default mongoose.model('User', userSchema);
