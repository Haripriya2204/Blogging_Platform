import styled from 'styled-components';

const Wrapper = styled.div`
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 0;
  position: relative;
`;

const Hero = styled.div`
  position: relative;
  display: none;
  background: linear-gradient(180deg, rgba(255,255,255,.15), rgba(255,255,255,.05));
  backdrop-filter: blur(6px);
  padding: 48px;
  color: #fff;
  @media (min-width: 900px) {
    display: block;
  }
`;

const Quote = styled.blockquote`
  font-family: 'Playfair Display', serif;
  font-size: 34px;
  line-height: 1.25;
  margin-top: 60px;
  text-shadow: 0 6px 24px rgba(0,0,0,.25);
`;

const Credit = styled.div`
  margin-top: 18px;
  opacity: .85;
`;

const FormCol = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
`;

export default function AuthLayout({ title, children }) {
  return (
    <Wrapper>
      <Hero>
        <div className="blob blob--1" />
        <div className="blob blob--2" />
        <h1 style={{ fontWeight: 800, fontSize: 28 }}>BloggSpace</h1>
        <Quote>
          "Write your story. Share your ideas. Inspire the world."
        </Quote>
        <Credit>Join our community of creators and developers.</Credit>
      </Hero>
      <FormCol>
        <div style={{ width: 460, maxWidth: '100%' }}>{children}</div>
      </FormCol>
    </Wrapper>
  );
}
