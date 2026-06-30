import Message from '../models/Message.js';
import Vehicle from '../models/Vehicle.js';
import User from '../models/User.js';
import {
  detectSpam,
  detectEmergency,
  summarizeMessage,
  analyzeSentiment,
} from '../services/aiService.js';
import { createNotification } from '../services/notificationService.js';
import { sendEmail, emailTemplates } from '../config/email.js';
import { AppError, asyncHandler, paginate, getPaginationMeta } from '../utils/helpers.js';
import { logActivity } from '../services/activityService.js';

export const sendAnonymousMessage = asyncHandler(async (req, res) => {
  const { smartTagId, content, category, location } = req.body;

  const vehicle = await Vehicle.findOne({ smartTagId, isActive: true });
  if (!vehicle) throw new AppError('SmartTag not found', 404);

  const owner = await User.findById(vehicle.owner);
  if (!owner || owner.isBlocked) throw new AppError('Vehicle owner unavailable', 400);

  // AI analysis
  const [isSpam, isEmergency, aiSummary, aiSentiment] = await Promise.all([
    detectSpam(content).catch(() => false),
    detectEmergency(content, category).catch(() => category === 'Emergency'),
    summarizeMessage(content).catch(() => null),
    analyzeSentiment(content).catch(() => 'neutral'),
  ]);

  if (isSpam) {
    throw new AppError('Message flagged as spam and was not delivered', 400);
  }

  const message = await Message.create({
    vehicle: vehicle._id,
    recipient: owner._id,
    content,
    category,
    isEmergency,
    isSpam,
    aiSummary,
    aiSentiment,
    location,
    senderIp: req.ip,
  });

  vehicle.messageCount += 1;
  await vehicle.save();

  // Real-time notification
  await createNotification({
    userId: owner._id,
    type: isEmergency ? 'emergency' : 'message',
    title: isEmergency ? '🚨 Emergency Message' : `New ${category} Message`,
    message: aiSummary || content.substring(0, 100),
    data: { messageId: message._id, vehicleId: vehicle._id },
  });

  // Email notification
  if (owner.preferences?.emailNotifications !== false) {
    try {
      const template = isEmergency
        ? emailTemplates.emergencyAlert(owner.name, vehicle.vehicleNumber, location?.address)
        : emailTemplates.newMessage(owner.name, category, vehicle.vehicleNumber);
      await sendEmail({ to: owner.email, ...template });
    } catch {
      console.warn('Email notification failed');
    }
  }

  res.status(201).json({
    success: true,
    message: 'Message sent anonymously',
    data: { messageId: message._id },
  });
});

export const getMyMessages = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, category, isRead, isEmergency, search, vehicleId } = req.query;
  const filter = { recipient: req.user._id, isSpam: false };

  if (category) filter.category = category;
  if (isRead !== undefined) filter.isRead = isRead === 'true';
  if (isEmergency !== undefined) filter.isEmergency = isEmergency === 'true';
  if (vehicleId) filter.vehicle = vehicleId;
  if (search) filter.content = { $regex: search, $options: 'i' };

  const total = await Message.countDocuments(filter);
  const messages = await paginate(
    Message.find(filter)
      .populate('vehicle', 'vehicleNumber brand model smartTagId color')
      .sort({ createdAt: -1 }),
    page,
    limit
  );

  res.status(200).json({
    success: true,
    messages,
    pagination: getPaginationMeta(total, page, limit),
  });
});

export const getMessage = asyncHandler(async (req, res) => {
  const message = await Message.findOne({
    _id: req.params.id,
    recipient: req.user._id,
  }).populate('vehicle', 'vehicleNumber brand model smartTagId');

  if (!message) throw new AppError('Message not found', 404);

  if (!message.isRead) {
    message.isRead = true;
    await message.save();
  }

  res.status(200).json({ success: true, message });
});

export const replyToMessage = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const message = await Message.findOne({
    _id: req.params.id,
    recipient: req.user._id,
  });

  if (!message) throw new AppError('Message not found', 404);

  message.reply = { content, repliedAt: new Date() };
  await message.save();

  res.status(200).json({ success: true, message: 'Reply saved (anonymous - not sent to sender)' });
});

export const toggleMessageFavorite = asyncHandler(async (req, res) => {
  const message = await Message.findOne({
    _id: req.params.id,
    recipient: req.user._id,
  });

  if (!message) throw new AppError('Message not found', 404);

  message.isFavorite = !message.isFavorite;
  await message.save();

  res.status(200).json({ success: true, isFavorite: message.isFavorite });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findOneAndDelete({
    _id: req.params.id,
    recipient: req.user._id,
  });

  if (!message) throw new AppError('Message not found', 404);
  res.status(200).json({ success: true, message: 'Message deleted' });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Message.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true }
  );
  res.status(200).json({ success: true, message: 'All messages marked as read' });
});

export const sendSOS = asyncHandler(async (req, res) => {
  const { vehicleId, location, message: sosMessage } = req.body;

  const vehicle = await Vehicle.findOne({ _id: vehicleId, owner: req.user._id });
  if (!vehicle) throw new AppError('Vehicle not found', 404);

  const content = sosMessage || 'SOS: Emergency assistance needed for my vehicle!';

  const message = await Message.create({
    vehicle: vehicle._id,
    recipient: req.user._id,
    content,
    category: 'Emergency',
    isEmergency: true,
    location,
    aiSummary: 'SOS Emergency Alert',
  });

  // Notify emergency contact if set
  const user = await User.findById(req.user._id);
  if (user.emergencyContact?.phone) {
    await createNotification({
      userId: user._id,
      type: 'emergency',
      title: '🚨 SOS Alert Sent',
      message: `Emergency alert for ${vehicle.vehicleNumber}`,
      data: { messageId: message._id, vehicleId: vehicle._id },
    });
  }

  await logActivity({
    userId: req.user._id,
    action: 'SOS triggered',
    entity: 'message',
    entityId: message._id,
    details: { vehicleId, location },
    ip: req.ip,
  });

  res.status(201).json({ success: true, message: 'SOS alert sent', data: message });
});

export const sendBreakdownRequest = asyncHandler(async (req, res) => {
  const { vehicleId, location, description } = req.body;

  const vehicle = await Vehicle.findOne({ _id: vehicleId, owner: req.user._id });
  if (!vehicle) throw new AppError('Vehicle not found', 404);

  const message = await Message.create({
    vehicle: vehicle._id,
    recipient: req.user._id,
    content: description || 'Vehicle breakdown - assistance needed',
    category: 'Emergency',
    isEmergency: true,
    location,
    aiSummary: 'Breakdown assistance request',
  });

  await createNotification({
    userId: req.user._id,
    type: 'emergency',
    title: 'Breakdown Request',
    message: `Breakdown reported for ${vehicle.vehicleNumber}`,
    data: { messageId: message._id, vehicleId: vehicle._id },
  });

  res.status(201).json({ success: true, message: 'Breakdown request logged' });
});
