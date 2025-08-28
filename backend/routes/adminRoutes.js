import express from 'express';
import {
  getAllUsers,
  deleteUser,
  toggleUserStatus,
  deleteAnyBlog,
  getAdminDashboard,
} from '../controllers/adminController.js';
import {
  createUser,
  updateUser,
  assignRole,
  approveBlog,
  rejectBlog,
  featureBlog,
  unfeatureBlog,
} from '../controllers/adminController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(restrictTo('admin'));

router.get('/dashboard', getAdminDashboard);

// User management
router.get('/users', getAllUsers);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.put('/users/:id/role', assignRole);
router.put('/users/:id/suspend', toggleUserStatus); // backward compatible toggle
router.put('/users/:id/ban', toggleUserStatus); // alias
router.delete('/users/:id', deleteUser);

// Blog moderation
router.put('/blogs/:id/approve', approveBlog);
router.put('/blogs/:id/reject', rejectBlog);
router.put('/blogs/:id/feature', featureBlog);
router.put('/blogs/:id/unfeature', unfeatureBlog);
router.delete('/blogs/:id', deleteAnyBlog);

export default router;
