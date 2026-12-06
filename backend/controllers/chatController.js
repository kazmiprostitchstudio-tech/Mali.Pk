import Message from '../models/Message.js';
import User from '../models/User.js';
import { ApiError, apiResponse } from '../utils/apiResponse.js';
import { createNotification } from '../utils/notifications.js';

export function conversationKey(userA, userB) {
  return [String(userA), String(userB)].sort().join(':');
}

export async function listMessages(req, res) {
  if (req.params.peerId === req.user.id) throw new ApiError(400, 'You cannot start a conversation with yourself.');
  const peer = await User.findById(req.params.peerId).select('_id');
  if (!peer) throw new ApiError(404, 'Conversation participant not found.');
  const conversationId = conversationKey(req.user.id, peer.id);
  const items = await Message.find({ conversationId }).sort({ createdAt: 1 }).limit(200)
    .populate('sender', 'fullName role')
    .populate('recipient', 'fullName role');
  await Message.updateMany(
    { conversationId, recipient: req.user.id, readAt: null },
    { $set: { readAt: new Date() } }
  );
  return apiResponse(res, 200, { conversationId, items });
}

export async function sendMessage(req, res) {
  const peer = await User.findById(req.params.peerId).select('_id fullName');
  if (!peer) throw new ApiError(404, 'Conversation participant not found.');
  const body = req.body.body?.trim();
  if (!body) throw new ApiError(400, 'Message text is required.');
  const message = await Message.create({
    conversationId: conversationKey(req.user.id, peer.id),
    sender: req.user.id,
    recipient: peer.id,
    body
  });
  await message.populate('sender recipient', 'fullName role');
  req.app.get('io')?.to(`user:${peer.id}`).emit('message:new', message);
  await createNotification(req, {
    recipient: peer.id,
    title: 'New message',
    message: `${req.user.fullName} sent you a message.`,
    type: 'message',
    link: `/messages/${req.user.id}`
  });
  return apiResponse(res, 201, { message }, 'Message sent.');
}
