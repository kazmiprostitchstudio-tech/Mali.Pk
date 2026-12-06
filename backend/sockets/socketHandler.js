import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { conversationKey } from '../controllers/chatController.js';

export function initializeSocket(server, allowedOrigins) {
  const io = new Server(server, {
    cors: { origin: allowedOrigins, credentials: true },
    maxHttpBufferSize: 1e6
  });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required.'));
    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return next(new Error(error.name === 'TokenExpiredError' ? 'Access token expired.' : 'Invalid access token.'));
    }
    try {
      const user = await User.findById(payload.sub).select('_id role');
      if (!user) return next(new Error('Account no longer exists.'));
      socket.data.user = { id: user.id, role: user.role };
      next();
    } catch (error) {
      next(error);
    }
  });

  io.on('connection', (socket) => {
    const { id: userId } = socket.data.user;
    socket.join(`user:${userId}`);

    socket.on('conversation:join', async ({ peerId } = {}) => {
      try {
        if (!peerId || peerId === userId || !(await User.exists({ _id: peerId }))) {
          return socket.emit('socket:error', { message: 'Invalid conversation participant.' });
        }
        const room = `conversation:${conversationKey(userId, peerId)}`;
        socket.join(room);
        socket.emit('conversation:joined', { peerId });
      } catch (error) {
        console.error('Socket conversation join failed:', error);
        socket.emit('socket:error', { message: 'Unable to join conversation.' });
      }
    });

    socket.on('message:send', async ({ peerId, body } = {}) => {
      try {
        if (!peerId || peerId === userId || typeof body !== 'string' || !body.trim()) {
          return socket.emit('socket:error', { message: 'A valid recipient and message are required.' });
        }
        const recipient = await User.findById(peerId).select('_id fullName');
        if (!recipient) return socket.emit('socket:error', { message: 'Conversation participant not found.' });

        const message = await Message.create({
          conversationId: conversationKey(userId, peerId),
          sender: userId,
          recipient: peerId,
          body: body.trim().slice(0, 4000)
        });
        await message.populate('sender recipient', 'fullName role');
        io.to(`user:${peerId}`).to(`user:${userId}`).emit('message:new', message);
        const notification = await Notification.create({
          recipient: peerId,
          title: 'New message',
          message: 'You received a new message.',
          type: 'message',
          link: `/messages/${userId}`
        });
        io.to(`user:${peerId}`).emit('notification:new', notification);
      } catch (error) {
        console.error('Socket message send failed:', error);
        socket.emit('socket:error', { message: 'Unable to send message.' });
      }
    });
  });

  return io;
}
