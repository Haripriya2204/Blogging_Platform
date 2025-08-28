import Blog from '../models/Blog.js';
import User from '../models/User.js';
import { deleteImageFromCloudinary } from '../middleware/uploadMiddleware.js';
import cloudinary from '../config/cloudinary.js';

// @desc    Get current user's blogs
// @route   GET /api/users/myblogs
// @access  Private
export const getMyBlogs = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = 'createdAt' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build sort options
    const sortOptions = {};
    if (sort === 'likes') {
      sortOptions.likeCount = -1;
    } else if (sort === 'views') {
      sortOptions.viewCount = -1;
    } else if (sort === 'title') {
      sortOptions.title = 1;
    } else {
      sortOptions.createdAt = -1; // Default: newest first
    }

    // Find user's blogs
    const blogs = await Blog.find({ 
      author: req.user.id 
    })
      .populate('author', 'username email')
      .populate('likes', 'username')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Blog.countDocuments({ 
      author: req.user.id 
    });

    // Calculate additional statistics
    const totalLikes = await Blog.aggregate([
      { $match: { author: req.user._id } },
      { $project: { likesCount: { $size: '$likes' } } },
      { $group: { _id: null, totalLikes: { $sum: '$likesCount' } } }
    ]);

    const totalViews = await Blog.aggregate([
      { $match: { author: req.user._id } },
      { $group: { _id: null, totalViews: { $sum: '$viewCount' } } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        blogs,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalBlogs: total,
          hasNext: skip + parseInt(limit) < total,
          hasPrev: parseInt(page) > 1
        },
        statistics: {
          totalBlogs: total,
          totalLikes: totalLikes[0]?.totalLikes || 0,
          totalViews: totalViews[0]?.totalViews || 0
        }
      }
    });

  } catch (error) {
    console.error('Get my blogs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching your blogs'
    });
  }
};

// @desc    Get current user's profile
// @route   GET /api/users/profile
// @access  Private
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's blog statistics
    const blogStats = await Blog.aggregate([
      { $match: { author: req.user._id } },
      {
        $group: {
          _id: null,
          totalBlogs: { $sum: 1 },
          totalLikes: { $sum: { $size: '$likes' } },
          totalViews: { $sum: '$viewCount' },
          totalComments: { $sum: { $size: '$comments' } }
        }
      }
    ]);

    const stats = blogStats[0] || {
      totalBlogs: 0,
      totalLikes: 0,
      totalViews: 0,
      totalComments: 0
    };

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt
        },
        statistics: stats
      }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching profile'
    });
  }
};

// @desc    Update current user's profile
// @route   PUT /api/users/profile
// @access  Private
export const updateMyProfile = async (req, res) => {
  try {
    const { username, email, bio } = req.body;
    const userId = req.user.id;

    if (username || email) {
      const existingUser = await User.findOne({
        $and: [
          { _id: { $ne: userId } },
          { $or: [ ...(username ? [{ username }] : []), ...(email ? [{ email }] : []) ] }
        ]
      });
      if (existingUser) {
        return res.status(400).json({ success: false, message: existingUser.username === username ? 'Username already exists' : 'Email already exists' });
      }
    }

    const updateData = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (typeof bio !== 'undefined') updateData.bio = bio;

    // If file present, upload to Cloudinary and set avatarUrl
    if (req.file) {
      // delete old avatar if present
      if (req.user.avatarUrl) {
        try { await deleteImageFromCloudinary(req.user.avatarUrl); } catch {}
      }
      const upload = await cloudinary.uploader.upload(req.file.path, { folder: 'mern-blog/avatars', overwrite: true });
      updateData.avatarUrl = upload.secure_url;
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true, runValidators: true });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: {
          id: updatedUser._id,
          username: updatedUser.username,
          email: updatedUser.email,
          role: updatedUser.role,
          createdAt: updatedUser.createdAt,
          bio: updatedUser.bio,
          avatarUrl: updatedUser.avatarUrl
        }
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }
    res.status(500).json({ success: false, message: 'Server error while updating profile' });
  }
};
