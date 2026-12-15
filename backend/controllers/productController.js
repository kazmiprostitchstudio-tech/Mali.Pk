import mongoose from 'mongoose';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { uploadImage } from '../config/cloudinary.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { parseMultipartForm } from '../utils/fileParser.js';

export async function listProducts(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const isMasterCatalog = req.query.isMasterCatalog === 'true';
  const filter = {
    isActive: { $ne: false },
    isMasterCatalog: isMasterCatalog ? true : { $ne: true }
  };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) filter.$text = { $search: String(req.query.search).slice(0, 100) };
  const [items, total, categories] = await Promise.all([
    Product.find(filter).populate('vendor', 'fullName provider.city').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
    isMasterCatalog
      ? Product.distinct('category', { isActive: true, isMasterCatalog: true })
      : Promise.resolve(undefined)
  ]);
  return apiResponse(res, 200, {
    items,
    page,
    pages: Math.ceil(total / limit),
    total,
    ...(categories ? { categories: categories.sort((a, b) => a.localeCompare(b)) } : {})
  });
}

export async function listMyProducts(req, res) {
  const items = await Product.find({
    vendor: req.user.id,
    isActive: true,
    isMasterCatalog: { $ne: true }
  }).sort({ createdAt: -1 });
  return apiResponse(res, 200, { items });
}

export async function getProduct(req, res) {
  const product = await Product.findOne({ _id: req.params.id, isActive: true }).populate('vendor', 'fullName provider.city');
  if (!product) throw new ApiError(404, 'Product not found.');
  return apiResponse(res, 200, { product });
}

export async function createProduct(req, res) {
  const product = await Product.create({
    ...req.body,
    vendor: req.user.id,
    isMasterCatalog: req.user.role === 'admin' && req.body?.isMasterCatalog === true,
    masterCatalogRef: null
  });
  return apiResponse(res, 201, { product }, 'Product created.');
}

export async function cloneMasterProduct(req, res) {
  const { masterProductId, price: rawPrice, stock: rawStock } = req.body || {};
  if (!mongoose.isValidObjectId(masterProductId)) {
    throw new ApiError(400, 'A valid master product ID is required.');
  }

  const price = Number(rawPrice);
  const stock = Number(rawStock);
  const hasPrice = rawPrice !== undefined && rawPrice !== null && String(rawPrice).trim() !== '';
  const hasStock = rawStock !== undefined && rawStock !== null && String(rawStock).trim() !== '';
  if (!hasPrice || !Number.isFinite(price) || price < 0) {
    throw new ApiError(400, 'Enter a valid product price.');
  }
  if (!hasStock || !Number.isInteger(stock) || stock < 0) {
    throw new ApiError(400, 'Enter a valid stock quantity.');
  }

  const masterProduct = await Product.findOne({
    _id: masterProductId,
    isMasterCatalog: true,
    isActive: true
  });
  if (!masterProduct) throw new ApiError(404, 'Master catalog product not found.');

  const product = await Product.create({
    vendor: req.user.id,
    name: masterProduct.name,
    category: masterProduct.category,
    description: masterProduct.description,
    images: [...(masterProduct.images || [])],
    price,
    stock,
    isMasterCatalog: false,
    masterCatalogRef: masterProduct._id
  });
  return apiResponse(res, 201, { product }, 'Product added to your shop.');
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
