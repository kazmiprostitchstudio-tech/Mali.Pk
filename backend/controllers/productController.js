import Product from '../models/Product.js';
import User from '../models/User.js';
import { uploadImage } from '../config/cloudinary.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { parseMultipartForm } from '../utils/fileParser.js';

export async function listProducts(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const filter = { isActive: true };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) filter.$text = { $search: String(req.query.search).slice(0, 100) };
  const [items, total] = await Promise.all([
    Product.find(filter).populate('vendor', 'fullName provider.city').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter)
  ]);
  return apiResponse(res, 200, { items, page, pages: Math.ceil(total / limit), total });
}

export async function listMyProducts(req, res) {
  const items = await Product.find({ vendor: req.user.id, isActive: true }).sort({ createdAt: -1 });
  return apiResponse(res, 200, { items });
}

export async function getProduct(req, res) {
  const product = await Product.findOne({ _id: req.params.id, isActive: true }).populate('vendor', 'fullName provider.city');
  if (!product) throw new ApiError(404, 'Product not found.');
  return apiResponse(res, 200, { product });
}

export async function createProduct(req, res) {
  const product = await Product.create({ ...req.body, vendor: req.user.id });
  return apiResponse(res, 201, { product }, 'Product created.');
}

export async function uploadProductImages(req, res) {
  const files = await parseMultipartForm(req, ['images']);
  if (!files?.length) throw new ApiError(400, 'Choose at least one product image.');
  const images = await Promise.all(files.map((file) => uploadImage(file.buffer, 'malli/products')));
  return apiResponse(res, 201, { images }, 'Product images uploaded.');
}

export async function updateProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found.');
  if (String(product.vendor) !== req.user.id && req.user.role !== 'admin') {
    throw new ApiError(403, 'You cannot modify this product.');
  }
  const allowed = ['name', 'description', 'category', 'price', 'stock', 'images', 'isActive'];
  for (const key of allowed) if (req.body[key] !== undefined) product[key] = req.body[key];
  await product.save();
  return apiResponse(res, 200, { product }, 'Product updated.');
}

export async function deleteProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found.');
  if (String(product.vendor) !== req.user.id && req.user.role !== 'admin') {
    throw new ApiError(403, 'You cannot modify this product.');
  }
  product.isActive = false;
  await product.save();
  return apiResponse(res, 200, null, 'Product removed.');
}

export async function wishlist(req, res) {
  const user = await User.findById(req.user.id).populate('wishlist', 'name category price images');
  return apiResponse(res, 200, { items: user.wishlist });
}

export async function toggleWishlist(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) throw new ApiError(404, 'Account no longer exists.');
  const product = await Product.findOne({ _id: req.params.id, isActive: true });
  if (!product) throw new ApiError(404, 'Product not found.');
  const hasProduct = user.wishlist.some((id) => String(id) === product.id);
  if (hasProduct) user.wishlist.pull(product.id);
  else user.wishlist.addToSet(product.id);
  await user.save();
  return apiResponse(res, 200, { saved: !hasProduct }, hasProduct ? 'Removed from wishlist.' : 'Added to wishlist.');
}
