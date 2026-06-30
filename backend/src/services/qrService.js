import QRCode from 'qrcode';
import { uploadToCloudinary } from './cloudinaryService.js';

export const generateQRCode = async (smartTagId) => {
  const contactUrl = `${process.env.CLIENT_URL}/contact/${smartTagId}`;

  const dataUrl = await QRCode.toDataURL(contactUrl, {
    width: 400,
    margin: 2,
    color: { dark: '#1e40af', light: '#ffffff' },
    errorCorrectionLevel: 'H',
  });

  // Upload QR to Cloudinary
  const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');
  const buffer = Buffer.from(base64Data, 'base64');

  let cloudinaryUrl = null;
  try {
    const result = await uploadToCloudinary(buffer, 'smarttag/qrcodes');
    cloudinaryUrl = result.secure_url;
  } catch {
    // Fallback to data URL only
  }

  return { dataUrl, cloudinaryUrl, contactUrl };
};

export const generateQRBuffer = async (smartTagId) => {
  const contactUrl = `${process.env.CLIENT_URL}/contact/${smartTagId}`;
  return QRCode.toBuffer(contactUrl, {
    width: 400,
    margin: 2,
    type: 'png',
  });
};
