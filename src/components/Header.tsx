import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useState, useEffect } from 'react';
import '../styles/Header.css';

function LogoMark() {
  return (
    <svg className="logo-mark" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" width="28" height="28">
      <rect width="32" height="32" rx="8" fill="currentColor" className="logo-bg"/>
      <path d="M9 10h14M9 16h10M9 22h7" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="23" cy="22" r="4" fill="#D97706"/>
      <path d="M22 22l1 1 2-2.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export default function Header() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY;
      const clientHeight = window.innerHeight;
      const scrolledToBottom = scrollHeight - scrollTop - clientHeight < 100;
      setShowScrollTop(scrolledToBottom);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
    <header className="app-header">
      <div className="header-container">
        <Link to="/" className="logo">
          <LogoMark />
          <span className="logo-text">
            <span className="logo-prompt">Prompt</span>
            <span className="logo-vicinity">Vicinity</span>
          </span>
        </Link>

        <nav className="nav-links">
          <Link
            to="/"
            className={location.pathname === '/' ? 'nav-link active' : 'nav-link'}
          >
            Home
          </Link>
          <Link
            to="/generator"
            className={location.pathname === '/generator' ? 'nav-link active' : 'nav-link'}
          >
            Generator
          </Link>
          <Link
            to="/my-prompts"
            className={location.pathname === '/my-prompts' ? 'nav-link active' : 'nav-link'}
          >
            My Prompts
          </Link>
        </nav>

        <div className="header-actions">
          <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle theme">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </div>
    </header>

    <button
      className={`scroll-to-top ${showScrollTop ? 'visible' : ''}`}
      onClick={scrollToTop}
      aria-label="Scroll to top"
    >
      ↑
    </button>
    </>
  );
}
