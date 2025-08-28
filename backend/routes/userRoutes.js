import express from 'express';
import { getMyBlogs, getMyProfile, updateMyProfile } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadSingle, handleUploadError } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// User profile routes
router.get('/profile', getMyProfile);
router.put('/profile', uploadSingle, handleUploadError, updateMyProfile);

// User blog routes
router.get('/myblogs', getMyBlogs);

export default router;
