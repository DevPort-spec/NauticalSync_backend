// src/api/routes/userRoutes.js
import express from 'express';
import { getAllSeafarers, searchSeafarers, getSeafarerById, updateSeafarer, deleteSeafarer } from '../controllers/seafarerController.js'
import { protect,  } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', protect, getAllSeafarers);
router.get('/search/:query', protect, searchSeafarers);

// Protected routes
router.get('/;id', protect, getSeafarerById);
router.put('/;id', protect, updateSeafarer);
router.delete('/:id', protect, deleteSeafarer);

export default router;
