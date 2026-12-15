import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  category: { type: String, required: true, trim: true, maxlength: 100 },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  images: [{ type: String }],
  isMasterCatalog: { type: Boolean, default: false, index: true },
  masterCatalogRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
  isActive: { type: Boolean, default: true, index: true }
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', category: 'text' });

export default mongoose.model('Product', productSchema);
