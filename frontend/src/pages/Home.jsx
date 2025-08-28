import AppShell from '../components/AppShell';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import styled from 'styled-components';
import { Button, Card } from '../styles/ui';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { blogService } from '../services/blogService';
import { motion } from 'framer-motion';

const Hero = styled.section`
  padding: 24px 0 8px;
  color: #0f172a;
`;

const Title = styled.h1`
  font-size: 36px; font-weight: 800; letter-spacing: -0.02em; margin: 0 0 6px;
`;

const Subtitle = styled.p`
  margin: 0; color: #334155;
`;

const Grid = styled.div`
  display: grid; gap: 16px; grid-template-columns: repeat(auto-fit,minmax(280px,1fr)); margin-top: 18px;
`;

export default function Home() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [stats, setStats] = useState({ blogs: 0, likes: 0, views: 0 });

  useEffect(() => {
    (async () => {
      try {
        const res = await blogService.getMyBlogs({ limit: 100 });
        const items = res.data?.blogs || res.data || [];
        const blogs = items.length;
        const likes = items.reduce((acc, b) => acc + (b.likes?.length || 0), 0);
        const views = items.reduce((acc, b) => acc + (b.viewCount || 0), 0);
        setStats({ blogs, likes, views });
      } catch {}
    })();
  }, []);

  const handleLogout = () => dispatch(logout());

  return (
    <AppShell>
      <Hero>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <Title>Welcome, {user?.username}!</Title>
            <Subtitle>This is your dashboard to write and manage blogs.</Subtitle>
          </div>
          <Button onClick={handleLogout}>Logout</Button>
        </div>
      </Hero>

      <Grid>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .2 }}>
          <Card>
            <h3 style={{ marginTop: 0 }}>Your Stats</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
              <Stat label="Blogs" value={stats.blogs} />
              <Stat label="Total Likes" value={stats.likes} />
              <Stat label="Total Views" value={stats.views} />
            </div>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22, delay: .05 }}>
          <Card>
            <h3 style={{ marginTop: 0 }}>Quick Actions</h3>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/blogs/new"><Button>Create New Blog</Button></Link>
              <Link to="/blogs"><Button>Explore Blogs</Button></Link>
              <Link to="/profile"><Button>View My Blogs</Button></Link>
            </div>
          </Card>
        </motion.div>
      </Grid>
    </AppShell>
  );
}

function Stat({ label, value }) {
  return (
    <div style={{ padding: 14, border: '1px solid #e6eaf0', borderRadius: 12, background: '#fff' }}>
      <div style={{ color: '#64748b', fontSize: 13 }}>{label}</div>
      <div style={{ fontWeight: 800, fontSize: 24 }}>{value}</div>
    </div>
  );
}
