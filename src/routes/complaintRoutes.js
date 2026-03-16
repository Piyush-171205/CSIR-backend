import express from 'express';
import {
  createComplaint,
  getUserComplaints,
  getComplaintById,
  addFeedback,
  trackComplaint,
  uploadImages
} from '../controllers/complaintController.js';
import { protect, authorize } from '../middleware/auth.js';
import { complaintValidation } from '../middleware/validation.js';
import { uploadComplaintImages } from '../middleware/upload.js';

const router = express.Router();

router.use(protect); // All complaint routes require authentication

// Citizen routes
router.post('/', authorize('citizen'), complaintValidation, createComplaint);
router.get('/user', authorize('citizen'), getUserComplaints);
router.get('/track/:id', trackComplaint);
router.post('/:id/feedback', authorize('citizen'), addFeedback);
router.post('/upload', authorize('citizen'), uploadComplaintImages, uploadImages);

// Shared route (citizen/authority/admin can view complaint)
router.get('/:id', getComplaintById);

export default router;