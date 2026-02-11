import express from 'express';
import {
  createApplication,
  getAllApplications,
  getSeafarerApplications,
  getRecruiterApplications,
  getJobApplications,
  getApplicationById,
  updateApplicationStatus,
  markApplicationAsViewed,
  scheduleInterview,
  addRecruiterNote,
  withdrawApplication,
  getSeafarerStatistics,
  getRecruiterStatistics
} from '../controllers/applicationController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Statistics
router.get('/seafarer/:seafarerId/statistics', protect, getSeafarerStatistics);
router.get('/recruiter/:recruiterId/statistics', protect, getRecruiterStatistics);

// Get applications
router.get('/seafarer/:seafarerId', protect, getSeafarerApplications);
router.get('/recruiter/:recruiterId', protect, authorize('recruiter', 'admin'), getRecruiterApplications);
router.get('/job/:jobId', protect, authorize('recruiter', 'admin'), getJobApplications);

// CRUD operations
router.post('/', protect, authorize('seafarer'), createApplication);
router.get('/', protect, authorize('admin'), getAllApplications);
router.get('/:id', protect, getApplicationById);

// Application management
router.put('/:id/status', protect, authorize('recruiter', 'admin'), updateApplicationStatus);
router.put('/:id/view', protect, authorize('recruiter', 'admin'), markApplicationAsViewed);
router.put('/:id/interview', protect, authorize('recruiter', 'admin'), scheduleInterview);
router.post('/:id/notes', protect, authorize('recruiter', 'admin'), addRecruiterNote);
router.put('/:id/withdraw', protect, authorize('seafarer'), withdrawApplication);

export default router;