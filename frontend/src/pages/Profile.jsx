import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { blogService } from '../services/blogService';
import AppShell from '../components/AppShell';
import { Button, Card, Field, Input, Label } from '../styles/ui';
import toast from 'react-hot-toast';

export default function Profile() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const [profile, setProfile] = useState({ username: '', email: '', bio: '', avatarUrl: '' });
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const [blogsRes, meRes] = await Promise.all([
        blogService.getMyBlogs(),
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/me`, {
          headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('user'))?.token || ''}` }
        }).then(r => r.json())
      ]);
      const me = meRes?.data?.user || {};
      setProfile({ username: me.username || '', email: me.email || '', bio: me.bio || '', avatarUrl: me.avatarUrl || '' });
      setBlogs(blogsRes.data?.blogs || blogsRes.data || []);
    } catch (err) { setError(err?.response?.data?.message || 'Failed to load profile'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this blog?')) return;
    setDeletingId(id);
    try { await blogService.deleteBlog(id); toast.success('Blog deleted'); await load(); }
    catch (err) { toast.error(err?.response?.data?.message || 'Delete failed'); }
    finally { setDeletingId(''); }
  };

  const handlePick = () => fileRef.current?.click();

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = JSON.parse(localStorage.getItem('user'))?.token;
      const form = new FormData();
      form.append('username', profile.username);
      form.append('email', profile.email);
      form.append('bio', profile.bio || '');
      if (fileRef.current?.files?.[0]) form.append('image', fileRef.current.files[0]);

      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/users/profile`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Update failed');
      toast.success('Profile updated');
      setProfile((p) => ({ ...p, avatarUrl: data?.data?.user?.avatarUrl || p.avatarUrl }));
    } catch (err) { toast.error(err.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  return (
    <AppShell>
      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: '1fr 1.4fr' }}>
        <Card>
          <h2 style={{ marginTop: 0 }}>My Profile</h2>
          <form onSubmit={handleSave} style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', overflow: 'hidden', background: '#e2e8f0' }}>
                {profile.avatarUrl ? (
                  <img src={profile.avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : null}
              </div>
              <div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} />
                <Button type="button" onClick={handlePick}>Change Avatar</Button>
              </div>
            </div>
            <Field>
              <Label>Username</Label>
              <Input value={profile.username} onChange={(e) => setProfile({ ...profile, username: e.target.value })} />
            </Field>
            <Field>
              <Label>Email</Label>
              <Input value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
            </Field>
            <Field>
              <Label>Bio</Label>
              <textarea value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} rows={4} style={{ width: '100%', padding: 12, border: '1px solid #e6eaf0', borderRadius: 12 }} />
            </Field>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
            </div>
          </form>
        </Card>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ marginTop: 0 }}>My Blogs</h2>
            <Link to="/blogs/new"><Button>New Blog</Button></Link>
          </div>

          {loading && <div>Loading...</div>}
          {error && <div style={{ color: '#b91c1c' }}>{error}</div>}

          <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
            {blogs.map((b) => (
              <Card key={b._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 10 }}>
                  <div>
                    <Link to={`/blogs/${b._id}`} style={{ color: 'inherit' }}>
                      <h3 style={{ marginTop: 0 }}>{b.title}</h3>
                    </Link>
                    <div style={{ color: '#475569' }}>{new Date(b.createdAt).toLocaleString()}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Link to={`/blogs/${b._id}/edit`}><Button>Edit</Button></Link>
                    <Button onClick={() => handleDelete(b._id)} disabled={deletingId === b._id}>{deletingId === b._id ? 'Deleting...' : 'Delete'}</Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
