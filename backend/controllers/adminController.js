import User from '../models/User.js';
import Blog from '../models/Blog.js';
import { deleteImageFromCloudinary } from '../middleware/uploadMiddleware.js';

// @desc    Get all users (admin only)
// @route   GET /api/admin/users
// @access  Private (Admin only)
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, role, isActive } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build query
    let query = {};
    
    if (search) {
      query.$or = [
        { username: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') }
      ];
    }
    
    if (role) {
      query.role = role;
    }
    
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    // Get users with pagination
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count
    const total = await User.countDocuments(query);

    // Get user statistics
    const stats = await User.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } },
          inactiveUsers: { $sum: { $cond: ['$isActive', 0, 1] } },
          adminUsers: { $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] } },
          regularUsers: { $sum: { $cond: [{ $eq: ['$role', 'user'] }, 1, 0] } }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalUsers: total,
          hasNext: skip + parseInt(limit) < total,
          hasPrev: parseInt(page) > 1
        },
        statistics: stats[0] || {
          totalUsers: 0,
          activeUsers: 0,
          inactiveUsers: 0,
          adminUsers: 0,
          regularUsers: 0
        }
      }
    });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
};

// @desc    Delete user (admin only)
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
export const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account'
      });
    }

    // Delete all user's blogs and their images from Cloudinary
    const userBlogs = await Blog.find({ author: userId });
    for (const blog of userBlogs) {
      if (blog.imageUrl) {
        try {
          await deleteImageFromCloudinary(blog.imageUrl);
        } catch (error) {
          console.error('Error deleting blog image:', error);
        }
      }
    }
    await Blog.deleteMany({ author: userId });

    // Delete user
    await User.findByIdAndDelete(userId);

    res.status(200).json({
      success: true,
      message: 'User and all associated data deleted successfully'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting user'
    });
  }
};

// @desc    Toggle user active/inactive status (admin only)
// @route   PUT /api/admin/users/:id/block
// @access  Private (Admin only)
export const toggleUserStatus = async (req, res) => {
  try {
    const userId = req.params.id;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent admin from blocking themselves
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot block your own account'
      });
    }

    // Toggle user status
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { isActive: !user.isActive },
      { new: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: `User ${updatedUser.isActive ? 'activated' : 'blocked'} successfully`,
      data: {
        user: updatedUser
      }
    });

  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating user status'
    });
  }
};

export const createUser = async (req, res) => {
  try {
    const { username, email, password, role = 'user' } = req.body;
    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) return res.status(400).json({ success: false, message: 'Username or email already exists' });
    const user = await User.create({ username, email, password, role, isActive: true });
    res.status(201).json({ success: true, data: { user } });
  } catch (e) { res.status(500).json({ success: false, message: 'Failed to create user' }); }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params; const { username, email, role, isSuspended, suspendedReason, isActive } = req.body;
    const update = { }; if (username) update.username = username; if (email) update.email = email; if (role) update.role = role;
    if (typeof isSuspended !== 'undefined') update.isSuspended = isSuspended;
    if (typeof suspendedReason !== 'undefined') update.suspendedReason = suspendedReason;
    if (typeof isActive !== 'undefined') update.isActive = isActive;
    const user = await User.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.status(200).json({ success: true, data: { user } });
  } catch (e) { res.status(500).json({ success: false, message: 'Failed to update user' }); }
};

export const suspendUser = async (req, res) => {
  try {
    const { id } = req.params; const { reason = '' } = req.body;
    const user = await User.findByIdAndUpdate(id, { isSuspended: true, suspendedReason: reason }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.status(200).json({ success: true, message: 'User suspended', data: { user } });
  } catch (e) { res.status(500).json({ success: false, message: 'Failed to suspend user' }); }
};

export const assignRole = async (req, res) => {
  try {
    const { id } = req.params; const { role } = req.body;
    const user = await User.findByIdAndUpdate(id, { role }, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.status(200).json({ success: true, message: 'Role updated', data: { user } });
  } catch (e) { res.status(500).json({ success: false, message: 'Failed to assign role' }); }
};

export const approveBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndUpdate(req.params.id, { status: 'approved', isPublished: true }, { new: true });
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.status(200).json({ success: true, message: 'Blog approved', data: { blog } });
  } catch (e) { res.status(500).json({ success: false, message: 'Failed to approve blog' }); }
};

export const rejectBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndUpdate(req.params.id, { status: 'rejected', isPublished: false }, { new: true });
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.status(200).json({ success: true, message: 'Blog rejected', data: { blog } });
  } catch (e) { res.status(500).json({ success: false, message: 'Failed to reject blog' }); }
};

export const featureBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndUpdate(req.params.id, { featured: true }, { new: true });
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.status(200).json({ success: true, message: 'Blog featured', data: { blog } });
  } catch (e) { res.status(500).json({ success: false, message: 'Failed to feature blog' }); }
};

export const unfeatureBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndUpdate(req.params.id, { featured: false }, { new: true });
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.status(200).json({ success: true, message: 'Blog unfeatured', data: { blog } });
  } catch (e) { res.status(500).json({ success: false, message: 'Failed to unfeature blog' }); }
};

export const deleteAnyBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    if (blog.imageUrl) { try { await deleteImageFromCloudinary(blog.imageUrl); } catch {} }
    await Blog.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Blog deleted successfully' });
  } catch (e) { res.status(500).json({ success: false, message: 'Failed to delete blog' }); }
};

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
export const getAdminDashboard = async (req, res) => {
  try {
    // Get user statistics
    const userStats = await User.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } },
          inactiveUsers: { $sum: { $cond: ['$isActive', 0, 1] } },
          adminUsers: { $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] } },
          regularUsers: { $sum: { $cond: [{ $eq: ['$role', 'user'] }, 1, 0] } }
        }
      }
    ]);

    // Get blog statistics
    const blogStats = await Blog.aggregate([
      {
        $group: {
          _id: null,
          totalBlogs: { $sum: 1 },
          publishedBlogs: { $sum: { $cond: ['$isPublished', 1, 0] } },
          totalLikes: { $sum: { $size: '$likes' } },
          totalViews: { $sum: '$viewCount' },
          totalComments: { $sum: { $size: '$comments' } }
        }
      }
    ]);

    // Get recent users (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentUsers = await User.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    // Get recent blogs (last 7 days)
    const recentBlogs = await Blog.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    // Get top categories
    const topCategories = await Blog.aggregate([
      { $match: { category: { $exists: true, $ne: null } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: userStats[0] || {
          totalUsers: 0,
          activeUsers: 0,
          inactiveUsers: 0,
          adminUsers: 0,
          regularUsers: 0
        },
        blogs: blogStats[0] || {
          totalBlogs: 0,
          publishedBlogs: 0,
          totalLikes: 0,
          totalViews: 0,
          totalComments: 0
        },
        recent: {
          usersLast7Days: recentUsers,
          blogsLast7Days: recentBlogs
        },
        topCategories
      }
    });

  } catch (error) {
    console.error('Get admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard data'
    });
  }
};
