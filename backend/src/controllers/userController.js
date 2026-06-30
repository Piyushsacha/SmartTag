import User from '../models/User.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../services/cloudinaryService.js';
import { sendEmail, emailTemplates } from '../config/email.js';
import { generateOTP } from '../utils/tokens.js';
import { AppError, asyncHandler } from '../utils/helpers.js';
import { logActivity } from '../services/activityService.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, emergencyContact, preferences } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (emergencyContact) user.emergencyContact = emergencyContact;
  if (preferences) user.preferences = { ...user.preferences, ...preferences };

  await user.save();

  await logActivity({
    userId: user._id,
    action: 'Profile updated',
    entity: 'user',
    entityId: user._id,
    ip: req.ip,
  });

  res.status(200).json({ success: true, message: 'Profile updated', user });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Please upload an image', 400);

  const user = await User.findById(req.user._id);

  if (user.avatar?.public_id) {
    await deleteFromCloudinary(user.avatar.public_id);
  }

  const result = await uploadToCloudinary(req.file.buffer, 'smarttag/avatars');
  user.avatar = { public_id: result.public_id, url: result.secure_url };
  await user.save();

  res.status(200).json({ success: true, message: 'Avatar uploaded', avatar: user.avatar });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect', 400);
  }

  user.password = newPassword;
  await user.save();

  await logActivity({
    userId: user._id,
    action: 'Password changed',
    entity: 'user',
    entityId: user._id,
    ip: req.ip,
  });

  res.status(200).json({ success: true, message: 'Password changed successfully' });
});

export const enable2FA = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const otp = generateOTP();
  user.otpCode = otp;
  user.otpExpire = Date.now() + 10 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  const template = emailTemplates.otpEmail(user.name, otp);
  await sendEmail({ to: user.email, ...template });

  res.status(200).json({ success: true, message: 'OTP sent to verify 2FA setup' });
});

export const confirm2FA = asyncHandler(async (req, res) => {
  const { otp, enable } = req.body;
  const user = await User.findById(req.user._id).select('+otpCode +otpExpire');

  if (!user.otpCode || user.otpExpire < Date.now()) {
    throw new AppError('OTP expired', 400);
  }

  if (user.otpCode !== otp) throw new AppError('Invalid OTP', 400);

  user.twoFactorEnabled = enable !== false;
  user.otpCode = undefined;
  user.otpExpire = undefined;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: user.twoFactorEnabled ? '2FA enabled' : '2FA disabled',
    twoFactorEnabled: user.twoFactorEnabled,
  });
});

export const toggleFavorite = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const vehicleId = req.params.vehicleId;
  const index = user.favorites.indexOf(vehicleId);

  if (index > -1) {
    user.favorites.splice(index, 1);
  } else {
    user.favorites.push(vehicleId);
  }

  await user.save();
  res.status(200).json({ success: true, favorites: user.favorites });
});
