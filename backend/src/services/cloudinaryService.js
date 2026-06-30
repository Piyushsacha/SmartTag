import streamifier from 'streamifier';
import cloudinary from '../config/cloudinary.js';
import { AppError } from '../utils/helpers.js';

export const uploadToCloudinary = (buffer, folder = 'smarttag') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (error, result) => {
        if (error) reject(new AppError('Image upload failed', 500));
        else resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
};

export const deleteFromCloudinary = async (publicId) => {
  if (publicId) {
    await cloudinary.uploader.destroy(publicId);
  }
};
