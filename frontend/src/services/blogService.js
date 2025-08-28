import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('user');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (parsed?.token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${parsed.token}`;
      }
    } catch {
      // ignore
    }
  }
  return config;
});

export const blogService = {
  async listBlogs(params = {}) {
    const response = await api.get('/blogs', { params });
    return response.data;
  },

  async getBlog(blogId) {
    const response = await api.get(`/blogs/${blogId}`);
    return response.data;
  },

  async getMyBlogs(params = {}) {
    const response = await api.get('/users/myblogs', { params });
    return response.data;
  },

  async createBlog({ title, content, category, tags = [], imageFile }) {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    if (category) formData.append('category', category);
    if (Array.isArray(tags) && tags.length > 0) {
      formData.append('tags', tags.join(','));
    }
    if (imageFile) formData.append('image', imageFile);

    const response = await api.post('/blogs/add', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async updateBlog(blogId, { title, content, category, tags = [], imageFile }) {
    const formData = new FormData();
    if (title) formData.append('title', title);
    if (content) formData.append('content', content);
    if (category) formData.append('category', category);
    if (Array.isArray(tags) && tags.length > 0) {
      formData.append('tags', tags.join(','));
    }
    if (imageFile) formData.append('image', imageFile);

    const response = await api.put(`/blogs/${blogId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async deleteBlog(blogId) {
    const response = await api.delete(`/blogs/${blogId}`);
    return response.data;
  },

  async toggleLike(blogId) {
    const response = await api.put(`/blogs/${blogId}/like`);
    return response.data;
  },

  async addComment(blogId, text) {
    const response = await api.post(`/blogs/${blogId}/comment`, { text });
    return response.data;
  },

  async deleteComment(blogId, commentId) {
    const response = await api.delete(`/blogs/${blogId}/comment/${commentId}`);
    return response.data;
  },
};

export default blogService;
