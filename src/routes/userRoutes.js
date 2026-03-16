import express from 'express';
import {
  getUserProfile,
  updateUserProfile,
  changePassword,
  getUserStats,
  getUserNotifications
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';
import { isSameUser } from '../middleware/roleCheck.js';

const router = express.Router();

router.use(protect); // All user routes require authentication

// Profile routes
router.get('/profile', getUserProfile);
router.put('/profile', updateUserProfile);
router.put('/change-password', changePassword);

// Stats and notifications
router.get('/stats', authorize('citizen'), getUserStats);
router.get('/notifications', getUserNotifications);

export default router;