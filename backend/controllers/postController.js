import Post from '../models/Post.js';
import { uploadImage } from '../config/cloudinary.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { parseMultipartForm } from '../utils/fileParser.js';

export async function listPosts(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const [items, total] = await Promise.all([
    Post.find().populate('author', 'fullName role provider.profilePhoto').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Post.countDocuments()
  ]);
  return apiResponse(res, 200, { items, page, pages: Math.ceil(total / limit), total });
}

export async function createPost(req, res) {
  if (!req.body.body?.trim()) throw new ApiError(400, 'Post text is required.');

  const files = await parseMultipartForm(req, ['images']);
  const images = await Promise.all(files.map((file) => uploadImage(file.buffer, 'malli/community')));

  const post = await Post.create({ author: req.user.id, body: req.body.body, images });
  await post.populate('author', 'fullName role provider.profilePhoto');
  return apiResponse(res, 201, { post }, 'Post published.');
}

export async function toggleLike(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found.');
  const liked = post.likes.some((id) => String(id) === req.user.id);
  if (liked) post.likes.pull(req.user.id);
  else post.likes.addToSet(req.user.id);
  await post.save();
  return apiResponse(res, 200, { liked: !liked, likes: post.likes.length });
}

export async function addComment(req, res) {
  const body = req.body.body?.trim();
  if (!body) throw new ApiError(400, 'Comment text is required.');
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found.');
  post.comments.push({ author: req.user.id, body });
  await post.save();
  await post.populate('comments.author', 'fullName');
  return apiResponse(res, 201, { comments: post.comments }, 'Comment added.');
}
