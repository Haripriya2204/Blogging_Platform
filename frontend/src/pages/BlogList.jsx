import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { blogService } from '../services/blogService';
import AppShell from '../components/AppShell';
import styled from 'styled-components';
import { Button, Card, Input } from '../styles/ui';

const Filters = styled.div`
  display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 10px; margin-bottom: 14px;
  @media (max-width: 720px) { grid-template-columns: 1fr; }
`;

const List = styled.div`
  display: grid; gap: 12px; grid-template-columns: repeat(auto-fit,minmax(280px,1fr));
`;

export default function BlogList() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [query, setQuery] = useState({ keyword: '', category: '', tag: '' });

  const loadBlogs = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await blogService.listBlogs({
        keyword: query.keyword || undefined,
        category: query.category || undefined,
        tag: query.tag || undefined,
      });
      setBlogs(res.data?.blogs || res.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load blogs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadBlogs(); }, []);

  return (
    <AppShell>
      <h2 style={{ marginTop: 0 }}>All Blogs</h2>
      <Filters>
        <Input placeholder="Search keyword" value={query.keyword} onChange={(e) => setQuery({ ...query, keyword: e.target.value })} />
        <Input placeholder="Category" value={query.category} onChange={(e) => setQuery({ ...query, category: e.target.value })} />
        <Input placeholder="Tag" value={query.tag} onChange={(e) => setQuery({ ...query, tag: e.target.value })} />
        <Button onClick={loadBlogs}>Filter</Button>
      </Filters>

      {loading && <div>Loading...</div>}
      {error && <div style={{ color: '#b91c1c' }}>{error}</div>}

      <List>
        {blogs.map((b) => (
          <Card key={b._id}>
            <Link to={`/blogs/${b._id}`} style={{ color: 'inherit' }}>
              <h3 style={{ marginTop: 0 }}>{b.title}</h3>
              <div style={{ color: '#475569' }}>by {b.author?.username || 'Unknown'} • {new Date(b.createdAt).toLocaleString()}</div>
            </Link>
          </Card>
        ))}
      </List>

      {!loading && blogs.length === 0 && (
        <div style={{ color: '#475569', marginTop: 12 }}>No blogs found.</div>
      )}
    </AppShell>
  );
}
