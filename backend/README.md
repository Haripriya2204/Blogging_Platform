# MERN Blog Backend

A robust backend for a MERN stack blogging platform with JWT authentication.

## Features

- User authentication with JWT
- Password hashing with bcrypt
- Role-based access control (user/admin)
- Complete blog CRUD operations
- Image upload with Cloudinary integration
- Advanced blog filtering and search
- Like and comment system
- Input validation and error handling
- Clean ES6+ code structure

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- Cloudinary for image storage
- Multer for file uploads

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the backend directory with:
```
# Database
MONGODB_URI=mongodb://localhost:27017/mern-blog

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Server
PORT=5000
NODE_ENV=development

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
```

3. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile (protected)

### User Management
- `GET /api/users/profile` - Get current user profile with statistics (protected)
- `PUT /api/users/profile` - Update current user profile (protected)
- `GET /api/users/myblogs` - Get current user's blogs (protected)

### Admin Management (Admin Only)
- `GET /api/admin/dashboard` - Get admin dashboard statistics (admin only)
- `GET /api/admin/users` - Get all users with filtering (admin only)
- `DELETE /api/admin/users/:id` - Delete user and all associated data (admin only)
- `PUT /api/admin/users/:id/block` - Toggle user active/inactive status (admin only)
- `DELETE /api/admin/blogs/:id` - Delete any blog (admin only)

### Blogs
- `GET /api/blogs` - Get all blogs (with optional filtering)
- `GET /api/blogs/:id` - Get single blog by ID
- `GET /api/blogs/user/:userId` - Get blogs by specific user
- `POST /api/blogs/add` - Create new blog (protected)
- `PUT /api/blogs/:id` - Update blog (author only)
- `DELETE /api/blogs/:id` - Delete blog (author or admin only)
- `PUT /api/blogs/:id/like` - Like/Unlike blog (protected)
- `GET /api/blogs/:id/comments` - Get all comments for a blog (public)
- `POST /api/blogs/:id/comment` - Add comment to blog (protected)
- `DELETE /api/blogs/:id/comment/:commentId` - Delete comment (comment author or admin only)

### Health Check
- `GET /api/health` - Server health check

## Usage Examples

### Signup
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Protected Route
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get My Blogs
```bash
curl -X GET http://localhost:5000/api/users/myblogs \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "blogs": [
      {
        "_id": "blog_id",
        "title": "My Blog Post",
        "content": "Blog content...",
        "author": {
          "_id": "user_id",
          "username": "johndoe",
          "email": "john@example.com"
        },
        "likes": [],
        "viewCount": 10,
        "createdAt": "2024-01-01T12:00:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 1,
      "totalBlogs": 1,
      "hasNext": false,
      "hasPrev": false
    },
    "statistics": {
      "totalBlogs": 1,
      "totalLikes": 5,
      "totalViews": 25
    }
  }
}
```

### Get My Profile
```bash
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Update My Profile
```bash
curl -X PUT http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newusername",
    "email": "newemail@example.com"
  }'
```

### Create Blog (with image upload)
```bash
# Using curl with multipart/form-data for image upload
curl -X POST http://localhost:5000/api/blogs/add \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "title=My First Blog Post" \
  -F "content=This is the content of my blog post..." \
  -F "category=Technology" \
  -F "tags=javascript,nodejs,express" \
  -F "image=@/path/to/your/image.jpg"
```

### Create Blog (without image)
```bash
curl -X POST http://localhost:5000/api/blogs/add \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Blog Post",
    "content": "This is the content of my blog post...",
    "category": "Technology",
    "tags": "javascript,nodejs,express"
  }'
```

### Get All Blogs with Advanced Filtering
```bash
# Get blogs by category
curl "http://localhost:5000/api/blogs?category=technology&page=1&limit=10"

# Search blogs by keyword (searches title, content, category, and tags)
curl "http://localhost:5000/api/blogs?keyword=javascript&sort=likes"

# Get blogs by tag
curl "http://localhost:5000/api/blogs?tag=nodejs"

# Search by author username
curl "http://localhost:5000/api/blogs?author=johndoe"

# Date range filtering
curl "http://localhost:5000/api/blogs?startDate=2024-01-01&endDate=2024-12-31"

# Combine multiple filters
curl "http://localhost:5000/api/blogs?category=technology&tag=react&keyword=tutorial&sort=views&page=1&limit=5"
```

**Available Query Parameters:**
- `keyword` - Search in title, content, category, and tags (case-insensitive)
- `category` - Filter by category (case-insensitive)
- `tag` - Filter by tag (case-insensitive)
- `author` - Filter by author username (case-insensitive)
- `startDate` - Filter blogs created after this date (YYYY-MM-DD)
- `endDate` - Filter blogs created before this date (YYYY-MM-DD)
- `page` - Page number for pagination (default: 1)
- `limit` - Number of blogs per page (default: 10)
- `sort` - Sort by: `createdAt`, `likes`, `views`, `title` (default: createdAt)

**Response Example:**
```json
{
  "success": true,
  "data": {
    "blogs": [
      {
        "_id": "blog_id",
        "title": "JavaScript Tutorial",
        "content": "Learn JavaScript basics...",
        "category": "Technology",
        "tags": ["javascript", "tutorial"],
        "author": {
          "_id": "user_id",
          "username": "johndoe",
          "email": "john@example.com"
        },
        "likes": ["user1", "user2"],
        "viewCount": 150,
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalBlogs": 25,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

### Like/Unlike a Blog
```bash
curl -X PUT http://localhost:5000/api/blogs/BLOG_ID/like \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "message": "Blog liked successfully",
  "data": {
    "liked": true,
    "likeCount": 5,
    "likes": ["user_id_1", "user_id_2", "user_id_3", "user_id_4", "user_id_5"]
  }
}
```

### Get Blog Comments
```bash
# Get all comments for a blog (with pagination)
curl "http://localhost:5000/api/blogs/BLOG_ID/comments?page=1&limit=10"
```

### Add Comment
```bash
curl -X POST http://localhost:5000/api/blogs/BLOG_ID/comment \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"text": "Great blog post!"}'
```

**Response:**
```json
{
  "success": true,
  "message": "Comment added successfully",
  "data": {
    "comment": {
      "_id": "comment_id",
      "user": {
        "_id": "user_id",
        "username": "johndoe",
        "email": "john@example.com"
      },
      "text": "Great blog post!",
      "createdAt": "2024-01-01T12:00:00.000Z"
    },
    "commentCount": 3
  }
}
```

### Delete Comment
```bash
curl -X DELETE http://localhost:5000/api/blogs/BLOG_ID/comment/COMMENT_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Admin Endpoints (Admin Only)

### Get Admin Dashboard
```bash
curl -X GET http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"
```

### Get All Users
```bash
# Get all users with pagination
curl -X GET "http://localhost:5000/api/admin/users?page=1&limit=10" \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"

# Search users
curl -X GET "http://localhost:5000/api/admin/users?search=johndoe" \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"

# Filter by role
curl -X GET "http://localhost:5000/api/admin/users?role=user" \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"

# Filter by status
curl -X GET "http://localhost:5000/api/admin/users?isActive=false" \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"
```

### Delete User
```bash
curl -X DELETE http://localhost:5000/api/admin/users/USER_ID \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"
```

### Block/Unblock User
```bash
curl -X PUT http://localhost:5000/api/admin/users/USER_ID/block \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"
```

### Delete Any Blog
```bash
curl -X DELETE http://localhost:5000/api/admin/blogs/BLOG_ID \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"
```

## Project Structure

```
backend/
├── config/
│   ├── db.js              # Database connection
│   └── cloudinary.js      # Cloudinary configuration
├── controllers/
│   ├── authController.js  # Authentication logic
│   ├── blogController.js  # Blog CRUD operations
│   ├── userController.js  # User profile and blog management
│   └── adminController.js # Admin management operations
├── middleware/
│   ├── authMiddleware.js  # JWT middleware
│   └── uploadMiddleware.js # File upload middleware
├── models/
│   ├── User.js           # User schema
│   └── Blog.js           # Blog schema
├── routes/
│   ├── authRoutes.js     # Authentication routes
│   ├── blogRoutes.js     # Blog routes
│   ├── userRoutes.js     # User management routes
│   └── adminRoutes.js    # Admin management routes
├── server.js             # Main server file
└── package.json          # Dependencies
```
