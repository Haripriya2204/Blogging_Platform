import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('user');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (parsed?.token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${parsed.token}`;
      }
    } catch {}
  }
  return config;
});

export const adminService = {
  async getUsers(params = {}) {
    const res = await api.get('/admin/users', { params });
    return res.data;
  },
  async deleteUser(userId) {
    const res = await api.delete(`/admin/users/${userId}`);
    return res.data;
  },
  async toggleUserStatus(userId) {
    const res = await api.put(`/admin/users/${userId}/block`);
    return res.data;
  },
  async deleteBlog(blogId) {
    const res = await api.delete(`/admin/blogs/${blogId}`);
    return res.data;
  },
  async getDashboard() {
    const res = await api.get('/admin/dashboard');
    return res.data;
  }
};

export default adminService;
