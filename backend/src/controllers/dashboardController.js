import User from '../models/User.js';
import Vehicle from '../models/Vehicle.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import ActivityLog from '../models/ActivityLog.js';
import { generateCSV } from '../services/pdfService.js';
import { AppError, asyncHandler, paginate, getPaginationMeta } from '../utils/helpers.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [
    vehicleCount,
    messageCount,
    unreadMessages,
    emergencyCount,
    recentMessages,
    categoryStats,
    monthlyMessages,
  ] = await Promise.all([
    Vehicle.countDocuments({ owner: userId, isActive: true }),
    Message.countDocuments({ recipient: userId, isSpam: false }),
    Message.countDocuments({ recipient: userId, isRead: false, isSpam: false }),
    Message.countDocuments({ recipient: userId, isEmergency: true }),
    Message.find({ recipient: userId, isSpam: false })
      .populate('vehicle', 'vehicleNumber brand model')
      .sort({ createdAt: -1 })
      .limit(5),
    Message.aggregate([
      { $match: { recipient: userId, isSpam: false } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
    Message.aggregate([
      {
        $match: {
          recipient: userId,
          isSpam: false,
          createdAt: { $gte: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const vehicleStats = await Vehicle.aggregate([
    { $match: { owner: userId, isActive: true } },
    {
      $group: {
        _id: null,
        totalMessages: { $sum: '$messageCount' },
        byType: { $push: { type: '$vehicleType', count: '$messageCount' } },
      },
    },
  ]);

  const recentActivity = await ActivityLog.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(10);

  res.status(200).json({
    success: true,
    stats: {
      vehicles: vehicleCount,
      messages: messageCount,
      unreadMessages,
      emergencies: emergencyCount,
    },
    recentMessages,
    categoryStats,
    monthlyMessages,
    vehicleStats: vehicleStats[0] || {},
    recentActivity,
  });
});

export const getVehicleDashboard = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id });
  if (!vehicle) throw new AppError('Vehicle not found', 404);

  const messageStats = await Message.aggregate([
    { $match: { vehicle: vehicle._id, isSpam: false } },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        emergencies: { $sum: { $cond: ['$isEmergency', 1, 0] } },
      },
    },
  ]);

  const recentMessages = await Message.find({ vehicle: vehicle._id, isSpam: false })
    .sort({ createdAt: -1 })
    .limit(10);

  res.status(200).json({
    success: true,
    vehicle,
    messageStats,
    recentMessages,
  });
});

// Admin controllers
export const adminDashboard = asyncHandler(async (req, res) => {
  const [userCount, vehicleCount, messageCount, spamCount, blockedUsers, recentUsers] =
    await Promise.all([
      User.countDocuments({ role: 'user' }),
      Vehicle.countDocuments({ isActive: true }),
      Message.countDocuments(),
      Message.countDocuments({ isSpam: true }),
      User.countDocuments({ isBlocked: true }),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email createdAt'),
    ]);

  const monthlyGrowth = await User.aggregate([
    {
      $match: { createdAt: { $gte: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000) } },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    stats: { userCount, vehicleCount, messageCount, spamCount, blockedUsers },
    monthlyGrowth,
    recentUsers,
  });
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search, isBlocked } = req.query;
  const filter = {};

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (isBlocked !== undefined) filter.isBlocked = isBlocked === 'true';

  const total = await User.countDocuments(filter);
  const users = await paginate(
    User.find(filter).select('-password').sort({ createdAt: -1 }),
    page,
    limit
  );

  res.status(200).json({ success: true, users, pagination: getPaginationMeta(total, page, limit) });
});

export const blockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  if (user.role === 'admin') throw new AppError('Cannot block admin', 403);

  user.isBlocked = !user.isBlocked;
  await user.save();

  res.status(200).json({
    success: true,
    message: user.isBlocked ? 'User blocked' : 'User unblocked',
    user,
  });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  if (user.role === 'admin') throw new AppError('Cannot delete admin', 403);

  await User.findByIdAndDelete(req.params.id);
  await Vehicle.updateMany({ owner: user._id }, { isActive: false });

  res.status(200).json({ success: true, message: 'User deleted' });
});

export const getAllVehicles = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  const filter = { isActive: true };

  if (search) {
    filter.$or = [
      { vehicleNumber: { $regex: search, $options: 'i' } },
      { smartTagId: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await Vehicle.countDocuments(filter);
  const vehicles = await paginate(
    Vehicle.find(filter).populate('owner', 'name email').sort({ createdAt: -1 }),
    page,
    limit
  );

  res.status(200).json({ success: true, vehicles, pagination: getPaginationMeta(total, page, limit) });
});

export const getAllMessages = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, isSpam, isEmergency } = req.query;
  const filter = {};

  if (isSpam !== undefined) filter.isSpam = isSpam === 'true';
  if (isEmergency !== undefined) filter.isEmergency = isEmergency === 'true';

  const total = await Message.countDocuments(filter);
  const messages = await paginate(
    Message.find(filter)
      .populate('vehicle', 'vehicleNumber smartTagId')
      .populate('recipient', 'name email')
      .sort({ createdAt: -1 }),
    page,
    limit
  );

  res.status(200).json({ success: true, messages, pagination: getPaginationMeta(total, page, limit) });
});

export const deleteSpamMessage = asyncHandler(async (req, res) => {
  await Message.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true, message: 'Message deleted' });
});

export const exportUsersCSV = asyncHandler(async (req, res) => {
  const users = await User.find().select('name email role isEmailVerified isBlocked createdAt');
  const csv = generateCSV(users, [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'isEmailVerified', label: 'Verified' },
    { key: 'isBlocked', label: 'Blocked' },
    { key: 'createdAt', label: 'Joined' },
  ]);

  res.set('Content-Type', 'text/csv');
  res.set('Content-Disposition', 'attachment; filename=users-export.csv');
  res.send(csv);
});

export const getActivityLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50 } = req.query;
  const total = await ActivityLog.countDocuments();
  const logs = await paginate(
    ActivityLog.find().populate('user', 'name email').sort({ createdAt: -1 }),
    page,
    limit
  );

  res.status(200).json({ success: true, logs, pagination: getPaginationMeta(total, page, limit) });
});

export const exportMessagesCSV = asyncHandler(async (req, res) => {
  const messages = await Message.find()
    .populate('vehicle', 'vehicleNumber')
    .populate('recipient', 'email')
    .select('content category isEmergency isSpam createdAt');

  const data = messages.map((m) => ({
    vehicle: m.vehicle?.vehicleNumber || '',
    recipient: m.recipient?.email || '',
    content: m.content,
    category: m.category,
    isEmergency: m.isEmergency,
    isSpam: m.isSpam,
    createdAt: m.createdAt,
  }));

  const csv = generateCSV(data, [
    { key: 'vehicle', label: 'Vehicle' },
    { key: 'recipient', label: 'Recipient' },
    { key: 'content', label: 'Content' },
    { key: 'category', label: 'Category' },
    { key: 'isEmergency', label: 'Emergency' },
    { key: 'isSpam', label: 'Spam' },
    { key: 'createdAt', label: 'Date' },
  ]);

  res.set('Content-Type', 'text/csv');
  res.set('Content-Disposition', 'attachment; filename=messages-export.csv');
  res.send(csv);
});
