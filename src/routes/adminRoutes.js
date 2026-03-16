import express from 'express';
import {
  getOfficers, createOfficer, updateOfficer, deleteOfficer,
  getCitizens, updateCitizenStatus, deleteCitizen,
  getAdminStats,
  getAllComplaints, assignComplaint, updateComplaintStatus,
  getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement,
  getReports,
  getDepartmentStats,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
router.use(authorize('admin'));

// Dashboard stats
router.get('/stats', getAdminStats);

// Officers
router.get('/officers',        getOfficers);
router.post('/officers',       createOfficer);
router.put('/officers/:id',    updateOfficer);
router.delete('/officers/:id', deleteOfficer);

// Citizens
router.get('/citizens',                  getCitizens);
router.put('/citizens/:id/status',       updateCitizenStatus);
router.delete('/citizens/:id',           deleteCitizen);

// Complaints
router.get('/complaints',                    getAllComplaints);
router.put('/complaints/:id/assign',         assignComplaint);
router.put('/complaints/:id/status',         updateComplaintStatus);

// Announcements
router.get('/announcements',        getAnnouncements);
router.post('/announcements',       createAnnouncement);
router.put('/announcements/:id',    updateAnnouncement);
router.delete('/announcements/:id', deleteAnnouncement);

// Reports
router.get('/reports',           getReports);
router.get('/department-stats',  getDepartmentStats);

export default router;