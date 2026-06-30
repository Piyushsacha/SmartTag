import crypto from 'crypto';

export const generateSmartTagId = () => {
  const prefix = 'ST';
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  const timestamp = Date.now().toString(36).toUpperCase().slice(-4);
  return `${prefix}-${random}-${timestamp}`;
};

export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

export const generateResetToken = () => {
  const resetToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = hashToken(resetToken);
  const expire = Date.now() + 60 * 60 * 1000; // 1 hour
  return { resetToken, hashedToken, expire };
};

export const generateVerifyToken = () => {
  const verifyToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = hashToken(verifyToken);
  const expire = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  return { verifyToken, hashedToken, expire };
};
