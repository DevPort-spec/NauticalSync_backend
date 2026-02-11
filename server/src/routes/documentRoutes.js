import express from 'express';
import {
  createDocument,
  getAllDocuments,
  getSeafarerDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument,
  verifyDocument,
  getExpiringSoonDocuments,
  getExpiredDocuments,
  getDocumentTypes,
  getDocumentStatistics
} from '../controllers/documentController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Statistics and aggregations
router.get('/types/list', protect, getDocumentTypes);
router.get('/statistics/overview', protect, getDocumentStatistics);
router.get('/status/expired', protect, getExpiredDocuments);
router.get('/expiring-soon/:days?', protect, getExpiringSoonDocuments);

// Seafarer documents
router.get('/seafarer/:seafarerId', protect, getSeafarerDocuments);

// CRUD operations
router.post('/', protect, createDocument);
router.get('/', protect, getAllDocuments);
router.get('/:id', protect, getDocumentById);
router.put('/:id', protect, updateDocument);
router.delete('/:id', protect, deleteDocument);

// Verification
router.put('/:id/verify', protect, authorize('admin', 'recruiter'), verifyDocument);

export default router;