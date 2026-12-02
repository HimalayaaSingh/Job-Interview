import mongoose from 'mongoose';
import { Notification } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(50).lean(),
    Notification.countDocuments({ userId: req.user.id, readAt: null })
  ]);
  res.json({ notifications, unreadCount });
});
export const markNotificationRead = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, 'The supplied ID is invalid.');
  const notification = await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { $set: { readAt: new Date() } }, { new: true });
  if (!notification) throw httpError(404, 'Notification not found.');
  res.json({ notification });
});
export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ userId: req.user.id, readAt: null }, { $set: { readAt: new Date() } });
  res.json({ message: 'Notifications marked as read.' });
});
