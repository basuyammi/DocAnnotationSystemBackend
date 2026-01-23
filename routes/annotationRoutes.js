import express from 'express';
import { createAnnotation, getAnnotations, deleteAnnotation } from '../controllers/annotationController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createAnnotation);
router.get('/:documentId', protect, getAnnotations); // Assuming we want read protection too, or optional? The error was on create.
router.delete('/:annotationId', protect, deleteAnnotation);

export default router;
