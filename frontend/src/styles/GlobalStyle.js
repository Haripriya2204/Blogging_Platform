import { createGlobalStyle, keyframes } from 'styled-components';

const float = keyframes`
  0% { transform: translateY(0px) }
  50% { transform: translateY(-12px) }
  100% { transform: translateY(0px) }
`;

const pulse = keyframes`
  0% { opacity: .7 }
  50% { opacity: 1 }
  100% { opacity: .7 }
`;

const gradient = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const GlobalStyle = createGlobalStyle`
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700&display=swap');

  :root {
    --color-bg: #0b1220;
    --color-surface: rgba(255,255,255,.7);
    --color-card: #ffffff;
    --color-text: #0f172a;
    --color-muted: #64748b;
    --primary: #2563eb;
    --primary-700: #1d4ed8;
    --danger: #dc2626;
  }

  * { box-sizing: border-box; }
  html, body, #root { height: 100%; }
  body {
    margin: 0;
    font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial;
    color: var(--color-text);
    background: linear-gradient(120deg,#0ea5e9,#6366f1,#22c55e);
    background-size: 200% 200%;
    animation: ${gradient} 18s ease infinite;
  }
  a { color: var(--primary); text-decoration: none; }
  a:hover { color: var(--primary-700); }

  .container { max-width: 1100px; margin: 0 auto; padding: 24px; }

  /* Decorative animated blobs for auth */
  .blob {
    position: absolute; filter: blur(60px); opacity: .55; will-change: transform;
  }
  .blob--1 { width: 320px; height: 320px; background: #60a5fa; border-radius: 40% 60% 65% 35%/60% 30% 70% 40%; top: 10%; left: -60px; animation: ${float} 8s ease-in-out infinite; }
  .blob--2 { width: 380px; height: 380px; background: #34d399; border-radius: 60% 40% 60% 40%/35% 65% 35% 65%; bottom: -60px; right: -80px; animation: ${float} 10s ease-in-out infinite; animation-delay: .5s; }
  .pulse { animation: ${pulse} 2.5s ease-in-out infinite; }
`;

export default GlobalStyle;
