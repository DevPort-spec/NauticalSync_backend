import express from 'express';
import {
  createJob,
  getAllJobs,
  getActiveJobs,
  getJobById,
  getJobsByRecruiter,
  updateJob,
  deleteJob,
  closeJob,
  searchJobs,
  getJobStatistics
} from '../controllers/jobController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Statistics
router.get('/statistics/overview', getJobStatistics);

// Search
router.get('/search/:query', searchJobs);

// Public routes
router.get('/active', getActiveJobs);
router.get('/', getAllJobs);
router.get('/:id', getJobById);

// Recruiter routes
router.get('/recruiter/:recruiterId', protect, getJobsByRecruiter);

// Protected routes
router.post('/', protect, authorize('recruiter', 'admin'), createJob);
router.put('/:id', protect, authorize('recruiter', 'admin'), updateJob);
router.delete('/:id', protect, authorize('recruiter', 'admin'), deleteJob);
router.put('/:id/close', protect, authorize('recruiter', 'admin'), closeJob);

export default router;