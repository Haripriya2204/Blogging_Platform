import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import BlogList from './pages/BlogList';
import BlogDetail from './pages/BlogDetail';
import BlogForm from './components/BlogForm';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import GlobalStyle from './styles/GlobalStyle';
import { ThemeProvider } from './theme/ThemeProvider';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
        <Routes location={location}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/blogs" element={<ProtectedRoute><BlogList /></ProtectedRoute>} />
          <Route path="/blogs/new" element={<ProtectedRoute><BlogForm /></ProtectedRoute>} />
          <Route path="/blogs/:id" element={<ProtectedRoute><BlogDetail /></ProtectedRoute>} />
          <Route path="/blogs/:id/edit" element={<ProtectedRoute><BlogDetailWrapper /></ProtectedRoute>} />
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <Router>
          <GlobalStyle />
          <Toaster position="top-right" />
          <AnimatedRoutes />
        </Router>
      </ThemeProvider>
    </Provider>
  );
}

function BlogDetailWrapper() {
  const { id } = require('react-router-dom').useParams();
  const React = require('react');
  const [blog, setBlog] = React.useState(null);
  React.useEffect(() => {
    (async () => {
      const { blogService } = require('./services/blogService');
      try {
        const res = await blogService.getBlog(id);
        setBlog(res.data?.blog || res.data || null);
      } catch {}
    })();
  }, [id]);
  if (!blog) return <div style={{ padding: 24 }}>Loading...</div>;
  const BlogFormComp = require('./components/BlogForm').default;
  return <BlogFormComp initialBlog={blog} onSuccess={() => (window.location.href = `/blogs/${id}`)} />;
}

export default App;
