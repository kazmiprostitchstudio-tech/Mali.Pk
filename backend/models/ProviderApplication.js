import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  reference: { type: String, required: true, unique: true, index: true },
  fullName: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  providerType: { type: String, enum: ['plantdoctor', 'gardener', 'nurseryvendor'], required: true },
  city: { type: String, required: true, trim: true },
  experience: { type: String, required: true, trim: true },
  qualification: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  profilePhoto: { type: String, required: true },
  documents: [{ type: String }],
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
  reviewerNote: { type: String, default: '' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

export default mongoose.model('ProviderApplication', applicationSchema);
