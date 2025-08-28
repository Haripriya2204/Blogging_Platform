import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { blogService } from '../services/blogService';
import AppShell from '../components/AppShell';
import styled from 'styled-components';
import { Button, Card, Input } from '../styles/ui';
import toast from 'react-hot-toast';

const Title = styled.h1`
  font-size: 34px; font-weight: 800; letter-spacing: -0.02em;
`;

const Content = styled.div`
  line-height: 1.75; color: #0f172a; font-size: 17px;
  h2, h3 { margin-top: 1.25em; }
  img { max-width: 100%; border-radius: 12px; }
`;

export default function BlogDetail() {
  const { id } = useParams();
  const { user } = useSelector((s) => s.auth);
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const res = await blogService.getBlog(id);
      setBlog(res.data?.blog || res.data || null);
    } catch (err) { setError(err?.response?.data?.message || 'Failed to load blog'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const handleLike = async () => { try { await blogService.toggleLike(id); await load(); } catch {} };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    setSubmitting(true);
    try { await blogService.addComment(id, commentText.trim()); setCommentText(''); await load(); }
    finally { setSubmitting(false); }
  };

  const canEdit = blog && user && blog.author?._id === user.id;
  const isLikedByUser = blog?.likes?.some((u) => (u._id || u) === user?.id);

  const handleReply = async (commentId, text, setText) => {
    if (!text.trim()) return;
    try {
      const token = JSON.parse(localStorage.getItem('user'))?.token;
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/blogs/${id}/comment/${commentId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ text })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Failed to add reply');
      toast.success('Reply added');
      setText('');
      await load();
    } catch (err) { toast.error(err.message || 'Failed to add reply'); }
  };

  const handleDeleteReply = async (commentId, replyId) => {
    try {
      const token = JSON.parse(localStorage.getItem('user'))?.token;
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/blogs/${id}/comment/${commentId}/reply/${replyId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Failed to delete reply');
      toast.success('Reply deleted');
      await load();
    } catch (err) { toast.error(err.message || 'Failed to delete reply'); }
  };

  return (
    <AppShell>
      {loading && <div>Loading...</div>}
      {error && <div style={{ color: '#b91c1c' }}>{error}</div>}
      {blog && (
        <div style={{ display: 'grid', gap: 14 }}>
          <Title>{blog.title}</Title>
          <div style={{ color: '#475569' }}>by {blog.author?.username || 'Unknown'} • {new Date(blog.createdAt).toLocaleString()}</div>
          {blog.imageUrl && (<img src={blog.imageUrl} alt={blog.title} style={{ width: '100%', borderRadius: 12 }} />)}
          <Card>
            <Content dangerouslySetInnerHTML={{ __html: blog.content }} />
          </Card>
          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <Button onClick={handleLike}>{isLikedByUser ? 'Unlike' : 'Like'} ({blog.likes?.length || 0})</Button>
              {canEdit && <Link to={`/blogs/${id}/edit`}><Button>Edit</Button></Link>}
            </div>
            {blog.likes?.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {blog.likes.slice(0, 12).map((u) => (
                  <div key={u._id || u} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px', border: '1px solid #e6eaf0', borderRadius: 999, background: '#fff' }}>
                    {u.avatarUrl ? (
                      <img src={u.avatarUrl} alt={u.username} style={{ width: 20, height: 20, borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#e2e8f0' }} />
                    )}
                    <span style={{ fontSize: 13 }}>{u.username || 'User'}</span>
                  </div>
                ))}
                {blog.likes.length > 12 && <span style={{ fontSize: 13, color: '#64748b' }}>+{blog.likes.length - 12} more</span>}
              </div>
            )}
          </div>

          <section>
            <h3>Comments ({blog.comments?.length || 0})</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <Input placeholder="Write a comment..." value={commentText} onChange={(e) => setCommentText(e.target.value)} />
              <Button onClick={handleAddComment} disabled={submitting}>{submitting ? 'Posting...' : 'Post'}</Button>
            </div>
            <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
              {blog.comments?.map((c) => (
                <Card key={c._id}>
                  <div style={{ color: '#475569', marginBottom: 6 }}>
                    {c.user?.username || 'Unknown'} • {new Date(c.createdAt).toLocaleString()}
                  </div>
                  <div style={{ marginBottom: 10 }}>{c.text}</div>

                  {/* Replies */}
                  {c.replies?.length > 0 && (
                    <div style={{ paddingLeft: 12, display: 'grid', gap: 8 }}>
                      {c.replies.map((r) => (
                        <div key={r._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderLeft: '2px solid #e6eaf0', paddingLeft: 10 }}>
                          <div>
                            <div style={{ color: '#64748b', fontSize: 13 }}>{r.user?.username || 'Unknown'} • {new Date(r.createdAt).toLocaleString()}</div>
                            <div>{r.text}</div>
                          </div>
                          {(user?.role === 'admin' || (r.user?._id || r.user) === user?.id) && (
                            <Button onClick={() => handleDeleteReply(c._id, r._id)}>Delete</Button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply form */}
                  <ReplyForm onSubmit={(text, clear) => handleReply(c._id, text, clear)} />
                </Card>
              ))}
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}

function ReplyForm({ onSubmit }) {
  const [text, setText] = useState('');
  return (
    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
      <Input placeholder="Write a reply..." value={text} onChange={(e) => setText(e.target.value)} />
      <Button onClick={() => onSubmit(text, setText)} disabled={!text.trim()}>Reply</Button>
    </div>
  );
}
