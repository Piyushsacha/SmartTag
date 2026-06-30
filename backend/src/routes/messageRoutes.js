import express from 'express';
import {
  sendAnonymousMessage,
  getMyMessages,
  getMessage,
  replyToMessage,
  toggleMessageFavorite,
  deleteMessage,
  markAllRead,
  sendSOS,
  sendBreakdownRequest,
} from '../controllers/messageController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { messageLimiter } from '../middleware/rateLimiter.js';
import { messageValidation, mongoIdValidation } from '../middleware/validators.js';

const router = express.Router();

// Public anonymous message
router.post('/anonymous', messageLimiter, messageValidation, validate, sendAnonymousMessage);

router.use(protect);

router.get('/', getMyMessages);
router.get('/:id', mongoIdValidation, validate, getMessage);
router.post('/:id/reply', mongoIdValidation, validate, replyToMessage);
router.put('/:id/favorite', mongoIdValidation, validate, toggleMessageFavorite);
router.delete('/:id', mongoIdValidation, validate, deleteMessage);
router.put('/mark-all-read', markAllRead);
router.post('/sos', sendSOS);
router.post('/breakdown', sendBreakdownRequest);

export default router;
