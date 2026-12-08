import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: { type: [orderItemSchema], validate: [(items) => items.length > 0, 'Order must contain items'] },
  shippingAddress: { type: String, required: true, trim: true, maxlength: 1000 },
  total: { type: Number, required: true, min: 0 },
  paymentMethod: {
    type: String,
    enum: ['cash-on-delivery', 'bank-transfer', 'jazzcash', 'easypaisa', 'safepay'],
    default: 'cash-on-delivery'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'awaiting-review', 'initiated', 'paid', 'failed', 'cancelled'],
    default: 'pending',
    index: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending',
    index: true
  }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
