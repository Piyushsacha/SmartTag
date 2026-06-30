import Notification from '../models/Notification.js';

let ioInstance = null;

export const setIO = (io) => {
  ioInstance = io;
};

export const createNotification = async ({ userId, type, title, message, data = {} }) => {
  const notification = await Notification.create({
    user: userId,
    type,
    title,
    message,
    data,
  });

  if (ioInstance) {
    ioInstance.to(`user:${userId}`).emit('notification', {
      _id: notification._id,
      type,
      title,
      message,
      data,
      isRead: false,
      createdAt: notification.createdAt,
    });

    const unreadCount = await Notification.countDocuments({ user: userId, isRead: false });
    ioInstance.to(`user:${userId}`).emit('notificationCount', unreadCount);
  }

  return notification;
};

export const getUnreadCount = async (userId) => {
  return Notification.countDocuments({ user: userId, isRead: false });
};
