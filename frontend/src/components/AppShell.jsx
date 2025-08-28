import styled from 'styled-components';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../theme/ThemeProvider';
import { useSelector } from 'react-redux';

const Header = styled.header`
  position: sticky;
  top: 0;
  z-index: 10;
  backdrop-filter: blur(8px);
  background: rgba(15,23,42,.35);
  border-bottom: 1px solid rgba(255,255,255,.12);
`;

const Row = styled.div`
  max-width: 1100px; margin: 0 auto; padding: 14px 20px;
  display: flex; align-items: center; justify-content: space-between;
  color: #e2e8f0;
`;

const Left = styled.div`
  display: flex; align-items: center; gap: 10px;
`;

const BackBtn = styled.button`
  appearance: none; border: 1px solid rgba(255,255,255,.25); color: #e2e8f0;
  background: transparent; border-radius: 10px; padding: 6px 10px; cursor: pointer;
  &:hover { background: rgba(255,255,255,.08); }
`;

const Brand = styled(Link)`
  font-weight: 800; letter-spacing: -0.02em; color: #fff;
`;

const Nav = styled.nav`
  display: flex; gap: 14px; align-items: center;
  a { color: #e2e8f0; }
  a:hover { color: #fff; }
`;

const Toggle = styled.button`
  appearance: none; border: 1px solid rgba(255,255,255,.25); color: #e2e8f0;
  background: transparent; border-radius: 10px; padding: 6px 10px; cursor: pointer;
  &:hover { background: rgba(255,255,255,.08); }
`;

const Content = styled.main`
  max-width: 1100px; margin: 0 auto; padding: 24px 20px 48px;
`;

export default function AppShell({ children }) {
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();
  const { user } = useSelector((s) => s.auth);
  return (
    <>
      <Header>
        <Row>
          <Left>
            <BackBtn onClick={() => navigate(-1)} aria-label="Go back">←</BackBtn>
            <Brand to="/">BloggSpace</Brand>
          </Left>
          <Nav>
            <Link to="/blogs">Blogs</Link>
            <Link to="/blogs/new">Write</Link>
            <Link to="/profile">Profile</Link>
            {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
            <Toggle onClick={toggle}>{theme === 'dark' ? 'Light' : 'Dark'}</Toggle>
          </Nav>
        </Row>
      </Header>
      <Content>{children}</Content>
    </>
  );
}
