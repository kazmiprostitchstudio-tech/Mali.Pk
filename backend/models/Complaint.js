import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  subject: { type: String, required: true, trim: true, maxlength: 200 },
  category: { type: String, required: true, trim: true, maxlength: 100 },
  message: { type: String, required: true, trim: true, maxlength: 5000 },
  status: { type: String, enum: ['pending', 'in-progress', 'resolved'], default: 'pending' }
}, { timestamps: true });

export default mongoose.model('Complaint', complaintSchema);
