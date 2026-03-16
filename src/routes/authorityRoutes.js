import express from 'express';
import {
  getDepartmentComplaints,
  getDepartmentComplaint,
  updateComplaintStatus,
  updateProgress,
  getDepartmentStats,
  getDepartmentFeedback,
  getAvailableOfficers,
} from '../controllers/authorityController.js';
import { getAuthorityNotifications, markNotificationRead, markAllNotificationsRead, deleteNotification } from '../controllers/notificationController.js';
import { protect, authorize } from '../middleware/auth.js';
import { getUserProfile, updateUserProfile, changePassword } from '../controllers/userController.js';

const router = express.Router();
router.use(protect);
router.use(authorize('authority'));

// Complaints
router.get('/complaints',              getDepartmentComplaints);
router.get('/complaints/:id',          getDepartmentComplaint);
router.put('/complaints/:id/status',   updateComplaintStatus);
router.put('/complaints/:id/progress', updateProgress);

// Stats
router.get('/stats', getDepartmentStats);

// Feedback
router.get('/feedback', getDepartmentFeedback);

// Officers in same dept
router.get('/officers', getAvailableOfficers);

// Profile (reuse userController)
router.get('/profile',          getUserProfile);
router.put('/profile',          updateUserProfile);
router.put('/change-password',  changePassword);

// Notifications
router.get('/notifications',              getAuthorityNotifications);
router.put('/notifications/:id/read',     markNotificationRead);
router.put('/notifications/mark-all-read',markAllNotificationsRead);
router.delete('/notifications/:id',       deleteNotification);

export default router;