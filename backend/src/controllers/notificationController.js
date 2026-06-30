import Notification from '../models/Notification.js';
import { getUnreadCount } from '../services/notificationService.js';
import { AppError, asyncHandler, paginate, getPaginationMeta } from '../utils/helpers.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, isRead } = req.query;
  const filter = { user: req.user._id };
  if (isRead !== undefined) filter.isRead = isRead === 'true';

  const total = await Notification.countDocuments(filter);
  const notifications = await paginate(
    Notification.find(filter).sort({ createdAt: -1 }),
    page,
    limit
  );

  const unreadCount = await getUnreadCount(req.user._id);

  res.status(200).json({
    success: true,
    notifications,
    unreadCount,
    pagination: getPaginationMeta(total, page, limit),
  });
});

export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true },
    { new: true }
  );

  if (!notification) throw new AppError('Notification not found', 404);

  const unreadCount = await getUnreadCount(req.user._id);
  res.status(200).json({ success: true, notification, unreadCount });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.status(200).json({ success: true, unreadCount: 0 });
});

export const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!notification) throw new AppError('Notification not found', 404);

  const unreadCount = await getUnreadCount(req.user._id);
  res.status(200).json({ success: true, unreadCount });
});

export const getUnreadCountHandler = asyncHandler(async (req, res) => {
  const count = await getUnreadCount(req.user._id);
  res.status(200).json({ success: true, unreadCount: count });
});
