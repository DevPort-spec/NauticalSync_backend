// src/routes/documentRoutes.js
import express from 'express';
import {
  uploadDocument,
  getDocumentsByUser,
  verifyDocument,
} from '../controllers/documentController.js';
import { protect, admin, recruiter } from '../middlewares/authMiddleware.js';
import upload from '../middlewares/uploadMiddleware.js';

const router = express.Router();

/**
 * @description Document related routes.
 * All routes are protected.
 */
router.route('/upload')
  .post(protect, upload, uploadDocument);

router.route('/user/:userId')
  .get(protect, getDocumentsByUser);

router.route('/:id/verify')
  .patch(protect, recruiter, verifyDocument); // Recruiters and Admins can verify

export default router;