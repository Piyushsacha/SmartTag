import express from 'express';
import {
  getDashboardStats,
  getVehicleDashboard,
  adminDashboard,
  getAllUsers,
  blockUser,
  deleteUser,
  getAllVehicles,
  getAllMessages,
  deleteSpamMessage,
  exportUsersCSV,
  exportMessagesCSV,
  getActivityLogs,
} from '../controllers/dashboardController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { mongoIdValidation } from '../middleware/validators.js';

const router = express.Router();

router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/vehicle/:id', mongoIdValidation, validate, getVehicleDashboard);

// Admin routes
router.use(authorize('admin'));

router.get('/admin/stats', adminDashboard);
router.get('/admin/users', getAllUsers);
router.put('/admin/users/:id/block', mongoIdValidation, validate, blockUser);
router.delete('/admin/users/:id', mongoIdValidation, validate, deleteUser);
router.get('/admin/vehicles', getAllVehicles);
router.get('/admin/messages', getAllMessages);
router.delete('/admin/messages/:id', mongoIdValidation, validate, deleteSpamMessage);
router.get('/admin/export/users', exportUsersCSV);
router.get('/admin/export/messages', exportMessagesCSV);
router.get('/admin/activity', getActivityLogs);

export default router;
