import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useState, useEffect } from 'react';
import '../styles/Header.css';
import Icon from './Icon';

function LogoMark() {
  return (
    <svg
      className="logo-mark"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
    >
      <rect
        width="32"
        height="32"
        rx="7"
        fill="var(--primary)"
        className="logo-bg"
      />
      <path
        d="M9 11l6 5-6 5"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="19"
        y1="21"
        x2="24"
        y2="21"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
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

  useEffect(() => {
    const target =
      location.hash === '#categories'
        ? 'categories'
        : location.hash === '#how'
          ? 'how'
          : '';
    if (target && location.pathname === '/')
      document.getElementById(target)?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location.pathname, location.hash, location.key]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header className="pv pv-header">
        <div className="wrap row">
          <Link to="/" className="brand">
            <LogoMark />
            PromptVicinity
          </Link>
          <nav aria-label="Main">
            <Link
              to="/"
              className={
                location.pathname === '/' && !location.hash ? 'active' : ''
              }
            >
              Home
            </Link>
            <Link
              to="/generator"
              className={location.pathname === '/generator' ? 'active' : ''}
            >
              Generator
            </Link>
            <Link
              to="/#categories"
              className={location.hash === '#categories' ? 'active' : ''}
            >
              Categories
            </Link>
          </nav>
          <div className="actions">
            <button
              onClick={toggleTheme}
              className="circle"
              aria-label="Toggle theme"
            >
              <Icon name={theme === 'light' ? 'moon' : 'sun'} />
            </button>
            <Link className="outline" to="/my-prompts" aria-label="My Prompts">
              <Icon name="save" />
              My Prompts
            </Link>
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
