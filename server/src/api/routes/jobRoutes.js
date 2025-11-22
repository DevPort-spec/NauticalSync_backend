// src/routes/jobRoutes.js
import express from 'express';
import {
  createJob,
  getAllJobs,
  applyToJob,
  getJobApplicants,
} from '../controllers/jobController.js';
import { protect, recruiter } from '../middlewares/authMiddleware.js';

const router = express.Router();

/**
 * @description Job related routes.
 * All routes are protected.
 */
router.route('/')
  .post(protect, recruiter, createJob) // Recruiters create jobs
  .get(protect, getAllJobs); // All authenticated users can see jobs

router.route('/:id/apply')
  .post(protect, applyToJob); // Seafarers apply to jobs

router.route('/:id/applicants')
  .get(protect, recruiter, getJobApplicants); // Recruiters see applicants

export default router;