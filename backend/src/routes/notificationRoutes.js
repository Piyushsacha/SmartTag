import express from 'express';
import {
  getNotifications,
  markAsRead,
  markAllRead,
  deleteNotification,
  getUnreadCountHandler,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { mongoIdValidation } from '../middleware/validators.js';

const router = express.Router();

router.use(protect);

router.get('/', getNotifications);
router.get('/unread-count', getUnreadCountHandler);
router.put('/:id/read', mongoIdValidation, validate, markAsRead);
router.put('/mark-all-read', markAllRead);
router.delete('/:id', mongoIdValidation, validate, deleteNotification);

export default router;
