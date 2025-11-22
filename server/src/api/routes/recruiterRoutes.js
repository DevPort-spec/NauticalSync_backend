// src/api/routes/recruiterRoutes.js
import express from 'express';
const router = express.Router();
// import { getDashboard } from '../controllers/recruiterController.js';
import { protect, recruiter } from '../middlewares/authMiddleware.js';

// router.route('/dashboard').get(protect, recruiter, getDashboard);

export default router;
