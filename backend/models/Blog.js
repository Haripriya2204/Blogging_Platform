import mongoose from 'mongoose';

const replySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now }
}, { _id: true, timestamps: false });

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: [true, 'Comment text is required'], trim: true, maxlength: [500, 'Comment cannot exceed 500 characters'] },
  createdAt: { type: Date, default: Date.now },
  replies: [replySchema]
}, { timestamps: false });

const blogSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Blog title is required'], trim: true, maxlength: [200, 'Title cannot exceed 200 characters'] },
  content: { type: String, required: [true, 'Blog content is required'], trim: true },
  imageUrl: { type: String, default: null },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'Blog author is required'] },
  category: { type: String, trim: true, maxlength: [50, 'Category cannot exceed 50 characters'] },
  tags: [{ type: String, trim: true, maxlength: [30, 'Tag cannot exceed 30 characters'] }],
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [commentSchema],
  status: { type: String, enum: ['draft', 'pending', 'approved', 'rejected'], default: 'pending' },
  featured: { type: Boolean, default: false },
  isPublished: { type: Boolean, default: true },
  viewCount: { type: Number, default: 0 }
}, { timestamps: true });

blogSchema.index({ title: 'text', content: 'text' });
blogSchema.index({ category: 1 });
blogSchema.index({ tags: 1 });
blogSchema.index({ author: 1 });
blogSchema.index({ createdAt: -1 });

blogSchema.virtual('likeCount').get(function() { return this.likes.length; });
blogSchema.virtual('commentCount').get(function() { return this.comments.length; });

blogSchema.set('toJSON', { virtuals: true });
blogSchema.set('toObject', { virtuals: true });

blogSchema.pre('save', function(next) { if (this.tags && this.tags.length > 0) { this.tags = [...new Set(this.tags.map(tag => tag.toLowerCase().trim()))]; } next(); });

blogSchema.statics.findByCategory = function(category) { return this.find({ category: new RegExp(category, 'i'), isPublished: true }); };
blogSchema.statics.findByTag = function(tag) { return this.find({ tags: new RegExp(tag, 'i'), isPublished: true }); };
blogSchema.statics.searchBlogs = function(keyword) { return this.find({ $and: [ { isPublished: true }, { $or: [ { title: new RegExp(keyword, 'i') }, { content: new RegExp(keyword, 'i') }, { category: new RegExp(keyword, 'i') }, { tags: new RegExp(keyword, 'i') } ] } ] }); };

blogSchema.methods.addLike = function(userId) { if (!this.likes.includes(userId)) { this.likes.push(userId); return this.save(); } return Promise.resolve(this); };
blogSchema.methods.removeLike = function(userId) { this.likes = this.likes.filter(like => like.toString() !== userId.toString()); return this.save(); };
blogSchema.methods.addComment = function(userId, text) { this.comments.push({ user: userId, text }); return this.save(); };
blogSchema.methods.removeComment = function(commentId) { this.comments = this.comments.filter(comment => comment._id.toString() !== commentId.toString()); return this.save(); };
blogSchema.methods.incrementViewCount = function() { this.viewCount += 1; return this.save(); };

const Blog = mongoose.model('Blog', blogSchema);
export default Blog;
