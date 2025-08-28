# MERN Blog Platform

A full-stack blogging platform built with the MERN stack (MongoDB, Express.js, React, Node.js) featuring user authentication, blog management, and admin functionality.

## 🚀 Features

### Backend Features
- **User Authentication**: JWT-based authentication with bcrypt password hashing
- **Blog Management**: Complete CRUD operations for blogs
- **Image Upload**: Cloudinary integration for blog images
- **Search & Filter**: Advanced search and filtering capabilities
- **Comment System**: Like and comment functionality
- **Admin Panel**: Comprehensive admin management system
- **Role-based Access**: User and admin role management

### Frontend Features
- **Modern UI**: Beautiful, responsive design with Tailwind CSS
- **Authentication Flow**: Complete signup and login functionality
- **Protected Routes**: Secure routing with JWT validation
- **State Management**: Redux Toolkit for global state
- **Real-time Updates**: Dynamic UI updates

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Cloudinary** - Image storage
- **Multer** - File upload handling

### Frontend
- **React 19** - UI library
- **Vite** - Build tool and dev server
- **Redux Toolkit** - State management
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling framework
- **Axios** - HTTP client

## 📁 Project Structure

```
mern-blog-platform/
├── backend/
│   ├── config/
│   │   ├── db.js              # Database connection
│   │   └── cloudinary.js      # Cloudinary configuration
│   ├── controllers/
│   │   ├── authController.js  # Authentication logic
│   │   ├── blogController.js  # Blog CRUD operations
│   │   ├── userController.js  # User management
│   │   └── adminController.js # Admin operations
│   ├── middleware/
│   │   ├── authMiddleware.js  # JWT middleware
│   │   └── uploadMiddleware.js # File upload middleware
│   ├── models/
│   │   ├── User.js           # User schema
│   │   └── Blog.js           # Blog schema
│   ├── routes/
│   │   ├── authRoutes.js     # Authentication routes
│   │   ├── blogRoutes.js     # Blog routes
│   │   ├── userRoutes.js     # User routes
│   │   └── adminRoutes.js    # Admin routes
│   ├── server.js             # Main server file
│   └── package.json          # Backend dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── Home.jsx
│   │   ├── services/
│   │   │   └── authService.js
│   │   ├── store/
│   │   │   ├── index.js
│   │   │   └── slices/
│   │   │       └── authSlice.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json          # Frontend dependencies
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- Cloudinary account (for image uploads)

### Backend Setup

1. **Navigate to backend directory:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create environment file:**
Create a `.env` file in the backend directory:
```env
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

4. **Start the backend server:**
```bash
npm run dev
```

The backend will be running on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the development server:**
```bash
npm run dev
```

The frontend will be running on `http://localhost:5173`

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

### Blog Endpoints
- `GET /api/blogs` - Get all blogs (with filtering)
- `GET /api/blogs/:id` - Get single blog
- `POST /api/blogs/add` - Create new blog
- `PUT /api/blogs/:id` - Update blog
- `DELETE /api/blogs/:id` - Delete blog
- `PUT /api/blogs/:id/like` - Like/unlike blog
- `POST /api/blogs/:id/comment` - Add comment
- `DELETE /api/blogs/:id/comment/:commentId` - Delete comment

### User Endpoints
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/myblogs` - Get user's blogs

### Admin Endpoints (Admin Only)
- `GET /api/admin/dashboard` - Admin dashboard
- `GET /api/admin/users` - Get all users
- `DELETE /api/admin/users/:id` - Delete user
- `PUT /api/admin/users/:id/block` - Block/unblock user
- `DELETE /api/admin/blogs/:id` - Delete any blog

## 🔐 Authentication Flow

1. **Registration**: Users create accounts with username, email, and password
2. **Login**: Users authenticate with email and password
3. **JWT Token**: Server returns JWT token for authenticated requests
4. **Protected Routes**: Frontend uses token to access protected resources
5. **Auto-logout**: Users are logged out when token expires

## 🎨 Frontend Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern UI**: Clean, professional interface with Tailwind CSS
- **State Management**: Redux Toolkit for predictable state updates
- **Form Validation**: Client-side validation with error handling
- **Loading States**: User feedback during API calls
- **Error Handling**: Graceful error display and recovery

## 🛡️ Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure authentication tokens
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Cross-origin request security
- **Role-based Access**: Admin and user permission levels
- **Rate Limiting**: API request rate limiting (can be added)

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or local MongoDB
2. Configure Cloudinary for image storage
3. Set environment variables in production
4. Deploy to platforms like Heroku, Railway, or DigitalOcean

### Frontend Deployment
1. Build the production bundle: `npm run build`
2. Deploy to platforms like Vercel, Netlify, or AWS S3
3. Update API URLs for production environment

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support, email your-email@example.com or create an issue in the repository.

---

**Happy Blogging! 🎉**
