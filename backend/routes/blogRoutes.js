import express from 'express';
import {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
  toggleLike,
  addComment,
  deleteComment,
  getUserBlogs,
  addReply,
  deleteReply
} from '../controllers/blogController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { uploadSingle, handleUploadError } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getAllBlogs);
router.get('/user/:userId', getUserBlogs);
router.get('/:id', optionalAuth, getBlogById);

// Protected routes
router.post('/add', protect, uploadSingle, handleUploadError, createBlog);
router.put('/:id', protect, uploadSingle, handleUploadError, updateBlog);
router.delete('/:id', protect, deleteBlog);
router.put('/:id/like', protect, toggleLike);
router.post('/:id/comment', protect, addComment);
router.delete('/:id/comment/:commentId', protect, deleteComment);
router.post('/:id/comment/:commentId/reply', protect, addReply);
router.delete('/:id/comment/:commentId/reply/:replyId', protect, deleteReply);

export default router;
