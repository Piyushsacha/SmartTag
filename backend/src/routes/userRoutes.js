import express from 'express';
import {
  updateProfile,
  uploadAvatar,
  changePassword,
  enable2FA,
  confirm2FA,
  toggleFavorite,
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadSingle } from '../middleware/upload.js';
import { changePasswordValidation, mongoIdValidation } from '../middleware/validators.js';

const router = express.Router();

router.use(protect);

router.put('/profile', updateProfile);
router.post('/avatar', uploadSingle('avatar'), uploadAvatar);
router.put('/change-password', changePasswordValidation, validate, changePassword);
router.post('/2fa/enable', enable2FA);
router.post('/2fa/confirm', confirm2FA);
router.post('/favorites/:vehicleId', mongoIdValidation, validate, toggleFavorite);

export default router;
