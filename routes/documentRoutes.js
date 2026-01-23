import express from 'express';
import multer from 'multer';
import { createDocument, getDocumentById, getDocuments, deleteAllDocuments, deleteDocument } from '../controllers/documentController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

const storage = multer.memoryStorage(); // Store files in memory as buffers
const upload = multer({ storage: storage });

router.get('/', protect, getDocuments);
router.delete('/', protect, deleteAllDocuments);
router.post('/upload', protect, upload.single('document'), createDocument);
router.get('/:id', protect, getDocumentById);
router.delete('/:id', protect, deleteDocument);

export default router;
