import User from '../models/User.js';
import { sendEmail, emailTemplates } from '../config/email.js';
import { sendTokenResponse } from '../utils/jwt.js';
import { generateOTP, generateResetToken, generateVerifyToken, hashToken } from '../utils/tokens.js';
import { AppError, asyncHandler } from '../utils/helpers.js';
import { logActivity } from '../services/activityService.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email already registered', 400);
  }

  const { verifyToken, hashedToken, expire } = generateVerifyToken();

  const user = await User.create({
    name,
    email,
    password,
    phone,
    emailVerifyToken: hashedToken,
    emailVerifyExpire: expire,
  });

  try {
    const template = emailTemplates.verifyEmail(name, verifyToken);
    await sendEmail({ to: email, ...template });
  } catch {
    console.warn('Verification email failed to send');
  }

  await logActivity({
    userId: user._id,
    action: 'User registered',
    entity: 'user',
    entityId: user._id,
    ip: req.ip,
  });

  sendTokenResponse(user, 201, res, 'Registration successful. Please verify your email.');
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  if (user.isBlocked) {
    throw new AppError('Your account has been blocked', 403);
  }

  // Two-factor authentication
  if (user.twoFactorEnabled) {
    const otp = generateOTP();
    user.otpCode = otp;
    user.otpExpire = Date.now() + 10 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    try {
      const template = emailTemplates.otpEmail(user.name, otp);
      await sendEmail({ to: user.email, ...template });
    } catch {
      throw new AppError('Failed to send OTP email', 500);
    }

    return res.status(200).json({
      success: true,
      requires2FA: true,
      message: 'OTP sent to your email',
      userId: user._id,
    });
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  await logActivity({
    userId: user._id,
    action: 'User logged in',
    entity: 'user',
    entityId: user._id,
    ip: req.ip,
  });

  sendTokenResponse(user, 200, res, 'Login successful');
});

export const verify2FA = asyncHandler(async (req, res) => {
  const { userId, otp } = req.body;

  const user = await User.findById(userId).select('+otpCode +otpExpire');
  if (!user) throw new AppError('User not found', 404);

  if (!user.otpCode || user.otpExpire < Date.now()) {
    throw new AppError('OTP expired, please login again', 400);
  }

  if (user.otpCode !== otp) {
    throw new AppError('Invalid OTP', 400);
  }

  user.otpCode = undefined;
  user.otpExpire = undefined;
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res, 'Login successful');
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return res.status(200).json({
      success: true,
      message: 'If an account exists, a reset link has been sent',
    });
  }

  const { resetToken, hashedToken, expire } = generateResetToken();
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpire = expire;
  await user.save({ validateBeforeSave: false });

  try {
    const template = emailTemplates.resetPassword(user.name, resetToken);
    await sendEmail({ to: user.email, ...template });
  } catch {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    throw new AppError('Failed to send reset email', 500);
  }

  res.status(200).json({ success: true, message: 'Password reset email sent' });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = hashToken(req.params.token);
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) throw new AppError('Invalid or expired reset token', 400);

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenResponse(user, 200, res, 'Password reset successful');
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const hashedToken = hashToken(req.params.token);
  const user = await User.findOne({
    emailVerifyToken: hashedToken,
    emailVerifyExpire: { $gt: Date.now() },
  });

  if (!user) throw new AppError('Invalid or expired verification token', 400);

  user.isEmailVerified = true;
  user.emailVerifyToken = undefined;
  user.emailVerifyExpire = undefined;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({ success: true, message: 'Email verified successfully' });
});

export const resendVerification = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user.isEmailVerified) {
    throw new AppError('Email already verified', 400);
  }

  const { verifyToken, hashedToken, expire } = generateVerifyToken();
  user.emailVerifyToken = hashedToken;
  user.emailVerifyExpire = expire;
  await user.save({ validateBeforeSave: false });

  const template = emailTemplates.verifyEmail(user.name, verifyToken);
  await sendEmail({ to: user.email, ...template });

  res.status(200).json({ success: true, message: 'Verification email sent' });
});

export const logout = asyncHandler(async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 1000),
    httpOnly: true,
  });
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.status(200).json({ success: true, user });
});
