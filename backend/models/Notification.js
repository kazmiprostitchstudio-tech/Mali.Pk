import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  message: { type: String, required: true, trim: true, maxlength: 1000 },
  type: { type: String, enum: ['order', 'booking', 'consultation', 'message', 'system'], default: 'system' },
  readAt: { type: Date, default: null },
  link: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Notification', notificationSchema);
