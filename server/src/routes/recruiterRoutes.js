// src/api/routes/recruiterRoutes.js
import express from 'express';
import {
  createRecruiter,
  getAllRecruiters,
  getRecruiterById,
  getRecruiterByUserId,
  updateRecruiter,
  deleteRecruiter,
  verifyRecruiter,
  getRecruiterStatistics
} from '../controllers/recruiterController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getAllRecruiters);
router.get('/:id', getRecruiterById);

// Protected routes
router.post('/', protect, authorize('recruiter', 'admin'), createRecruiter);
router.get('/user/:userId', protect, getRecruiterByUserId);
router.put('/:id', protect, updateRecruiter);
router.delete('/:id', protect, authorize('admin'), deleteRecruiter);
router.put('/:id/verify', protect, authorize('admin'), verifyRecruiter);
router.get('/:id/statistics', protect, getRecruiterStatistics);

export default router;