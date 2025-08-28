# MERN Blog Frontend

A modern React frontend for the MERN Blog Platform built with Vite, Tailwind CSS, and Redux Toolkit.

## Features

- **Authentication Flow**: Complete signup and login functionality
- **Protected Routes**: Secure routing with JWT token validation
- **State Management**: Redux Toolkit for global state management
- **Modern UI**: Beautiful, responsive design with Tailwind CSS
- **API Integration**: Axios-based service layer for backend communication

## Tech Stack

- **React 19** - Latest React with modern features
- **Vite** - Fast build tool and development server
- **Redux Toolkit** - State management
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API requests

## Project Structure

```
src/
├── components/
│   └── ProtectedRoute.jsx    # Route protection component
├── pages/
│   ├── Login.jsx            # Login page
│   ├── Signup.jsx           # Signup page
│   └── Home.jsx             # Dashboard/Home page
├── services/
│   └── authService.js       # API service for authentication
├── store/
│   ├── index.js             # Redux store configuration
│   └── slices/
│       └── authSlice.js     # Authentication state slice
├── App.jsx                  # Main app component with routing
├── main.jsx                 # App entry point
└── index.css                # Global styles with Tailwind
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Authentication Flow

1. **Signup**: Users can create new accounts with username, email, and password
2. **Login**: Existing users can sign in with email and password
3. **JWT Storage**: Tokens are stored in localStorage for persistence
4. **Protected Routes**: Authenticated users can access the dashboard
5. **Auto-logout**: Users are automatically logged out on token expiration

## API Integration

The frontend communicates with the backend API running on `http://localhost:5000`:

- **Authentication**: `/api/auth/signup`, `/api/auth/login`, `/api/auth/me`
- **User Management**: `/api/users/profile`, `/api/users/myblogs`
- **Blog Management**: `/api/blogs/*` (CRUD operations)
- **Admin Functions**: `/api/admin/*` (admin-only endpoints)

## Environment Configuration

The API base URL is configured in `src/services/authService.js`. For production, update the `API_URL` constant to point to your production backend.

## Features Implemented

- ✅ User registration and login
- ✅ JWT token management
- ✅ Protected route system
- ✅ Redux state management
- ✅ Responsive design
- ✅ Error handling
- ✅ Loading states
- ✅ Form validation

## Next Steps

- Blog creation and management pages
- User profile management
- Blog listing and search
- Admin dashboard
- Image upload functionality
- Real-time notifications