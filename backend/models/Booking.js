import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  serviceType: { type: String, enum: ['gardener', 'consultation'], required: true },
  service: { type: String, required: true, trim: true, maxlength: 160 },
  plant: { type: String, trim: true, default: '' },
  issue: { type: String, trim: true, default: '', maxlength: 3000 },
  details: { type: String, trim: true, default: '', maxlength: 3000 },
  images: [{ type: String }],
  scheduledAt: { type: Date, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'],
    default: 'pending',
    index: true
  },
  diagnosis: { type: String, trim: true, default: '' },
  treatment: { type: String, trim: true, default: '' },
  price: { type: Number, min: 0, default: 0 }
}, { timestamps: true });

export default mongoose.model('Booking', bookingSchema);
