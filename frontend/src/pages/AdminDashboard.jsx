import { useEffect, useState } from 'react';
import adminService from '../services/adminService';
import { blogService } from '../services/blogService';
import AppShell from '../components/AppShell';
import styled from 'styled-components';
import { Button, Card } from '../styles/ui';

const Grid = styled.div`
  display: grid; gap: 12px; grid-template-columns: repeat(auto-fit,minmax(240px,1fr));
`;

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const [dash, usersRes, blogsRes] = await Promise.all([
        adminService.getDashboard(),
        adminService.getUsers({ page: 1, limit: 50 }),
        blogService.listBlogs({ page: 1, limit: 50 }),
      ]);
      setStats(dash.data || dash);
      setUsers(usersRes.data?.users || usersRes.data || []);
      setBlogs(blogsRes.data?.blogs || blogsRes.data || []);
    } catch (err) { setError(err?.response?.data?.message || 'Failed to load dashboard'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDeleteUser = async (id) => { if (!confirm('Delete this user and their data?')) return; await adminService.deleteUser(id); await load(); };
  const handleToggleUser = async (id) => { await adminService.toggleUserStatus(id); await load(); };
  const handleDeleteBlog = async (id) => { if (!confirm('Delete this blog?')) return; await adminService.deleteBlog(id); await load(); };

  return (
    <AppShell>
      <h2 style={{ marginTop: 0 }}>Admin Dashboard</h2>
      {loading && <div>Loading...</div>}
      {error && <div style={{ color: '#b91c1c' }}>{error}</div>}

      {stats && (
        <Grid>
          <Card><div className="pulse" style={{ color: '#64748b', fontSize: 13 }}>Total Users</div><div style={{ fontSize: 28, fontWeight: 800 }}>{stats.users?.totalUsers ?? 0}</div></Card>
          <Card><div style={{ color: '#64748b', fontSize: 13 }}>Active Users</div><div style={{ fontSize: 28, fontWeight: 800 }}>{stats.users?.activeUsers ?? 0}</div></Card>
          <Card><div style={{ color: '#64748b', fontSize: 13 }}>Total Blogs</div><div style={{ fontSize: 28, fontWeight: 800 }}>{stats.blogs?.totalBlogs ?? 0}</div></Card>
          <Card><div style={{ color: '#64748b', fontSize: 13 }}>Total Views</div><div style={{ fontSize: 28, fontWeight: 800 }}>{stats.blogs?.totalViews ?? 0}</div></Card>
        </Grid>
      )}

      <section style={{ marginTop: 16 }}>
        <h3>Users</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
            <thead>
              <tr style={{ background: '#f8fafc', textAlign: 'left' }}>
                <th style={{ padding: 10, borderBottom: '1px solid #e6eaf0' }}>Username</th>
                <th style={{ padding: 10, borderBottom: '1px solid #e6eaf0' }}>Email</th>
                <th style={{ padding: 10, borderBottom: '1px solid #e6eaf0' }}>Role</th>
                <th style={{ padding: 10, borderBottom: '1px solid #e6eaf0' }}>Status</th>
                <th style={{ padding: 10, borderBottom: '1px solid #e6eaf0' }} />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td style={{ padding: 10, borderBottom: '1px solid #eef2f7' }}>{u.username}</td>
                  <td style={{ padding: 10, borderBottom: '1px solid #eef2f7' }}>{u.email}</td>
                  <td style={{ padding: 10, borderBottom: '1px solid #eef2f7', textTransform: 'capitalize' }}>{u.role}</td>
                  <td style={{ padding: 10, borderBottom: '1px solid #eef2f7' }}>{u.isActive ? 'Active' : 'Blocked'}</td>
                  <td style={{ padding: 10, borderBottom: '1px solid #eef2f7', textAlign: 'right' }}>
                    <Button onClick={() => handleToggleUser(u._id)}>{u.isActive ? 'Block' : 'Unblock'}</Button>{' '}
                    <Button onClick={() => handleDeleteUser(u._id)}>Delete</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section style={{ marginTop: 16 }}>
        <h3>Blogs</h3>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
          {blogs.map((b) => (
            <Card key={b._id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{b.title}</div>
                  <div style={{ color: '#64748b' }}>{b.author?.username} • {new Date(b.createdAt).toLocaleString()}</div>
                </div>
                <Button onClick={() => handleDeleteBlog(b._id)}>Delete</Button>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
