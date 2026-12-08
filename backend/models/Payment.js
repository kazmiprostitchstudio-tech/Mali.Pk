import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true, index: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  method: {
    type: String,
    enum: ['cash-on-delivery', 'bank-transfer', 'jazzcash', 'easypaisa', 'safepay'],
    required: true,
    index: true
  },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, enum: ['PKR'], default: 'PKR' },
  status: {
    type: String,
    enum: ['pending', 'awaiting-review', 'initiated', 'paid', 'failed', 'cancelled'],
    default: 'pending',
    index: true
  },
  paymentReference: { type: String, trim: true, maxlength: 120, unique: true, sparse: true },
  providerReference: { type: String, trim: true, maxlength: 160, sparse: true },
  providerReferences: [{ type: String, trim: true, maxlength: 160 }],
  checkoutUrl: { type: String, trim: true, maxlength: 2000 },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  verifiedAt: { type: Date, default: null }
}, { timestamps: true });

paymentSchema.index({ providerReferences: 1 });

export default mongoose.model('Payment', paymentSchema);
