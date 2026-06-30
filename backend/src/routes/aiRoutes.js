import express from 'express';
import {
  getSuggestions,
  rewriteMessage,
  translate,
  getReplySuggestions,
  checkSpam,
  checkEmergency,
  getSummary,
} from '../controllers/aiController.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(aiLimiter);

// Public AI endpoints for anonymous contact page
router.post('/suggestions', optionalAuth, getSuggestions);
router.post('/rewrite', optionalAuth, rewriteMessage);
router.post('/translate', optionalAuth, translate);
router.post('/check-spam', optionalAuth, checkSpam);
router.post('/check-emergency', optionalAuth, checkEmergency);
router.post('/summarize', optionalAuth, getSummary);

// Protected
router.post('/reply-suggestions', protect, getReplySuggestions);

export default router;
