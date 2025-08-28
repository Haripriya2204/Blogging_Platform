import Blog from '../models/Blog.js';
import User from '../models/User.js';
import { deleteImageFromCloudinary } from '../middleware/uploadMiddleware.js';

// @desc    Create a new blog
// @route   POST /api/blogs/add
// @access  Private
export const createBlog = async (req, res) => {
  try {
    const { title, content, category, tags } = req.body;
    const imageUrl = req.file ? req.file.path : null;

    // Create blog
    const blog = await Blog.create({
      title,
      content,
      imageUrl,
      author: req.user.id,
      category,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : []
    });

    // Populate author information
    await blog.populate('author', 'username email');

    res.status(201).json({
      success: true,
      message: 'Blog created successfully',
      data: { blog }
    });

  } catch (error) {
    console.error('Create blog error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while creating blog'
    });
  }
};

// @desc    Get all blogs with optional filtering
// @route   GET /api/blogs
// @access  Public
export const getAllBlogs = async (req, res) => {
  try {
    const { 
      category, 
      tag, 
      keyword, 
      author, 
      startDate, 
      endDate, 
      page = 1, 
      limit = 10, 
      sort = 'createdAt' 
    } = req.query;
    
    // Build query
    let query = { isPublished: true };
    
    // Handle multiple filters with proper combination
    const andConditions = [];
    
    if (category) {
      andConditions.push({ category: new RegExp(category, 'i') });
    }
    
    if (tag) {
      andConditions.push({ tags: new RegExp(tag, 'i') });
    }
    
    if (keyword) {
      andConditions.push({
        $or: [
          { title: new RegExp(keyword, 'i') },
          { content: new RegExp(keyword, 'i') },
          { category: new RegExp(keyword, 'i') },
          { tags: new RegExp(keyword, 'i') }
        ]
      });
    }
    
    if (author) {
      // Search by author username (case-insensitive)
      const authorUsers = await User.find({ 
        username: new RegExp(author, 'i') 
      }).select('_id');
      
      if (authorUsers.length > 0) {
        andConditions.push({ 
          author: { $in: authorUsers.map(user => user._id) } 
        });
      } else {
        // If no author found, return empty result
        andConditions.push({ author: { $in: [] } });
      }
    }
    
    if (startDate || endDate) {
      const dateFilter = {};
      if (startDate) {
        dateFilter.$gte = new Date(startDate);
      }
      if (endDate) {
        dateFilter.$lte = new Date(endDate);
      }
      andConditions.push({ createdAt: dateFilter });
    }
    
    // Combine all conditions with $and if multiple filters are applied
    if (andConditions.length > 0) {
      query.$and = andConditions;
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Sort options
    const sortOptions = {};
    if (sort === 'likes') {
      sortOptions.likeCount = -1;
    } else if (sort === 'views') {
      sortOptions.viewCount = -1;
    } else {
      sortOptions[sort] = -1;
    }

    // Execute query
    const blogs = await Blog.find(query)
      .populate('author', 'username email')
      .populate('likes', 'username')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get total count for pagination
    const total = await Blog.countDocuments(query);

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
        }
      }
    });

  } catch (error) {
    console.error('Get all blogs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching blogs'
    });
  }
};

let recentViews = new Map(); // key: blogId:userId/ip -> timestamp

export const getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate('author', 'username email')
      .populate('likes', 'username avatarUrl')
      .populate('comments.user', 'username email avatarUrl')
      .populate('comments.replies.user', 'username email avatarUrl');

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    // increment views only if requester is not author and not repeated quickly
    try {
      const viewerId = req.user?.id || req.ip;
      const isAuthor = req.user && blog.author && blog.author._id.toString() === req.user.id;
      if (!isAuthor && viewerId) {
        const key = `${blog._id}:${viewerId}`;
        const now = Date.now();
        const prev = recentViews.get(key) || 0;
        if (now - prev > 60 * 1000) { // 1 minute window per viewer
          recentViews.set(key, now);
          await blog.incrementViewCount();
        }
      }
    } catch {}

    res.status(200).json({ success: true, data: { blog } });
  } catch (error) {
    console.error('Get blog by ID error:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching blog' });
  }
};

export const addReply = async (req, res) => {
  try {
    const { text } = req.body;
    const { id, commentId } = req.params;
    if (!text || text.trim().length === 0) return res.status(400).json({ success: false, message: 'Reply text is required' });

    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    const comment = blog.comments.id(commentId);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });

    comment.replies.push({ user: req.user.id, text: text.trim() });
    await blog.save();

    const updated = await Blog.findById(id).populate('comments.user', 'username email').populate('comments.replies.user', 'username email');
    return res.status(201).json({ success: true, message: 'Reply added', data: { comment: updated.comments.id(commentId) } });
  } catch (error) {
    console.error('Add reply error:', error);
    res.status(500).json({ success: false, message: 'Server error while adding reply' });
  }
};

export const deleteReply = async (req, res) => {
  try {
    const { id, commentId, replyId } = req.params;
    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });

    const comment = blog.comments.id(commentId);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });

    const reply = comment.replies.id(replyId);
    if (!reply) return res.status(404).json({ success: false, message: 'Reply not found' });

    if (reply.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied. You can only delete your own replies or be an admin.' });
    }

    reply.remove();
    await blog.save();

    return res.status(200).json({ success: true, message: 'Reply deleted' });
  } catch (error) {
    console.error('Delete reply error:', error);
    res.status(500).json({ success: false, message: 'Server error while deleting reply' });
  }
};

// @desc    Update blog
// @route   PUT /api/blogs/:id
// @access  Private (Author only)
export const updateBlog = async (req, res) => {
  try {
    const { title, content, category, tags } = req.body;
    const imageUrl = req.file ? req.file.path : undefined;

    // Find blog
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Check if user is the author
    if (blog.author.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update your own blogs.'
      });
    }

    // Delete old image from Cloudinary if new image is being uploaded
    if (imageUrl && blog.imageUrl) {
      try {
        await deleteImageFromCloudinary(blog.imageUrl);
      } catch (cloudinaryError) {
        console.error('Error deleting old image from Cloudinary:', cloudinaryError);
        // Continue with update even if old image deletion fails
      }
    }

    // Update blog
    const updateData = {
      title: title || blog.title,
      content: content || blog.content,
      category: category || blog.category,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : blog.tags
    };

    if (imageUrl) {
      updateData.imageUrl = imageUrl;
    }

    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('author', 'username email');

    res.status(200).json({
      success: true,
      message: 'Blog updated successfully',
      data: { blog: updatedBlog }
    });

  } catch (error) {
    console.error('Update blog error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while updating blog'
    });
  }
};

// @desc    Delete blog
// @route   DELETE /api/blogs/:id
// @access  Private (Author or Admin only)
export const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Check if user is the author or admin
    if (blog.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own blogs or be an admin.'
      });
    }

    // Delete image from Cloudinary if it exists
    if (blog.imageUrl) {
      try {
        await deleteImageFromCloudinary(blog.imageUrl);
      } catch (cloudinaryError) {
        console.error('Error deleting image from Cloudinary:', cloudinaryError);
        // Continue with blog deletion even if image deletion fails
      }
    }

    await Blog.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Blog deleted successfully'
    });

  } catch (error) {
    console.error('Delete blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting blog'
    });
  }
};

// @desc    Like/Unlike blog
// @route   PUT /api/blogs/:id/like
// @access  Private
export const toggleLike = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    const userId = req.user.id;
    const isLiked = blog.likes.some(like => like.toString() === userId.toString());

    if (isLiked) {
      await blog.removeLike(userId);
      // Fetch updated blog to get accurate like count
      const updatedBlog = await Blog.findById(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Blog unliked successfully',
        data: { 
          liked: false, 
          likeCount: updatedBlog.likes.length,
          likes: updatedBlog.likes
        }
      });
    } else {
      await blog.addLike(userId);
      // Fetch updated blog to get accurate like count
      const updatedBlog = await Blog.findById(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Blog liked successfully',
        data: { 
          liked: true, 
          likeCount: updatedBlog.likes.length,
          likes: updatedBlog.likes
        }
      });
    }

  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while toggling like'
    });
  }
};

// @desc    Add comment to blog
// @route   POST /api/blogs/:id/comment
// @access  Private
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Comment text is required'
      });
    }

    if (text.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Comment text cannot exceed 500 characters'
      });
    }

    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    await blog.addComment(req.user.id, text.trim());

    // Fetch updated blog with populated comments
    const updatedBlog = await Blog.findById(req.params.id)
      .populate('comments.user', 'username email');

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: { 
        comment: updatedBlog.comments[updatedBlog.comments.length - 1],
        commentCount: updatedBlog.comments.length
      }
    });

  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding comment'
    });
  }
};

// @desc    Delete comment
// @route   DELETE /api/blogs/:id/comment/:commentId
// @access  Private (Comment author or Admin only)
export const deleteComment = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    const comment = blog.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check if user is the comment author or admin
    if (comment.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own comments or be an admin.'
      });
    }

    await blog.removeComment(req.params.commentId);

    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully',
      data: { commentCount: blog.comments.length - 1 }
    });

  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting comment'
    });
  }
};

// @desc    Get user's blogs
// @route   GET /api/blogs/user/:userId
// @access  Public
export const getUserBlogs = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const blogs = await Blog.find({ 
      author: req.params.userId, 
      isPublished: true 
    })
      .populate('author', 'username email')
      .populate('likes', 'username')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Blog.countDocuments({ 
      author: req.params.userId, 
      isPublished: true 
    });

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
        }
      }
    });

  } catch (error) {
    console.error('Get user blogs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user blogs'
    });
  }
};

// @desc    Get all comments for a blog
// @route   GET /api/blogs/:id/comments
// @access  Public
export const getBlogComments = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const blog = await Blog.findById(req.params.id)
      .populate({
        path: 'comments.user',
        select: 'username email'
      })
      .select('comments');

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Sort comments by creation date (newest first)
    const sortedComments = blog.comments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // Apply pagination
    const paginatedComments = sortedComments.slice(skip, skip + parseInt(limit));

    res.status(200).json({
      success: true,
      data: {
        comments: paginatedComments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(blog.comments.length / parseInt(limit)),
          totalComments: blog.comments.length,
          hasNext: skip + parseInt(limit) < blog.comments.length,
          hasPrev: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get blog comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching comments'
    });
  }
};
