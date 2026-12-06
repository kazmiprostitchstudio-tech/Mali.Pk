import Notification from '../models/Notification.js';

export async function createNotification(req, { recipient, title, message, type, link = '' }) {
  const notification = await Notification.create({ recipient, title, message, type, link });
  const io = req.app.get('io');
  io?.to(`user:${recipient}`).emit('notification:new', notification);
  return notification;
}
