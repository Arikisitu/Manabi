import { useState, useEffect, useCallback } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search, Home, Calendar, Grid3X3, Film, Bookmark,
  LogIn, Menu, X, ChevronRight
} from 'lucide-react';
import SearchModal from './SearchModal';
import { cleanId } from '../lib/api';

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [langEn, setLangEn] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      setSearchOpen(true);
    }
    if (e.key === 'Escape') setSearchOpen(false);
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="app-root">
      {/* HEADER */}
      <header className="main-header">
        <div className="header-left">
          <button
            className="header-hamburger header-icon-btn"
            aria-label="Menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Link className="header-logo" to="/">
            <span className="logo-mark">ゆ</span>
            <span className="logo-text">Yoututsu</span>
          </Link>
        </div>

        <button
          className="header-search header-search-trigger"
          aria-label="Open search"
          onClick={() => setSearchOpen(true)}
        >
          <Search size={16} />
          <span className="header-search-placeholder">Search...</span>
        </button>

        <div className="header-right">
          <button
            className="lang-toggle"
            aria-label="Toggle title language"
            onClick={() => setLangEn(!langEn)}
          >
            <span className={`lang-toggle-knob ${langEn ? '' : 'jp'}`}>
              <span className="lang-toggle-label">{langEn ? 'EN' : 'JP'}</span>
            </span>
          </button>
          <Link to="/" className="header-icon-btn header-watchlist-desktop" aria-label="Watchlist">
            <Bookmark size={18} />
          </Link>
          <button className="header-icon-btn" aria-label="Login">
            <LogIn size={18} />
          </button>
        </div>
      </header>

      {/* SIDEBAR DRAWER (mobile) */}
      {menuOpen && <div className="sidebar-overlay" onClick={() => setMenuOpen(false)} />}
      <nav className={`sidebar-drawer ${menuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <span className="logo-mark">ゆ</span>
          <span className="logo-text">Yoututsu</span>
        </div>
        <div className="sidebar-links">
          <Link to="/" className="sidebar-link"><Home size={18} /> Home</Link>
          <Link to="/browse" className="sidebar-link"><Grid3X3 size={18} /> Browse</Link>
          <Link to="/schedule" className="sidebar-link"><Calendar size={18} /> Schedule</Link>
          <Link to="/movies" className="sidebar-link"><Film size={18} /> Movies</Link>
        </div>
        <div className="sidebar-footer">
          <p className="sidebar-disclaimer">
            This website does not retain any files on its server. It solely provides links to media
            content hosted by third-party services.
          </p>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-left">
            <div className="footer-logo">
              <span className="logo-mark large">ゆ</span>
            </div>
            <p className="footer-disclaimer">
              This website does not retain any files on its server. Rather, it solely provides links
              to media content hosted by third-party services.
            </p>
          </div>
          <div className="footer-nav">
            <div className="footer-nav-col">
              <Link to="/browse">Trending</Link>
              <Link to="/search">Search</Link>
              <Link to="/schedule">Schedule</Link>
            </div>
            <div className="footer-nav-col">
              <Link to="/movies">Movies</Link>
              <Link to="/browse">Browse</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p className="footer-copy">
            © 2026 Yoututsu — Anime, uninterrupted
            <span className="footer-version">v1.0.0</span>
          </p>
        </div>
      </footer>

      {/* MOBILE BOTTOM NAV */}
      <nav className="mob-nav">
        <Link
          to="/"
          className={`mob-nav-btn ${location.pathname === '/' ? 'active' : ''}`}
        >
          <Home size={22} />
          <span className="mob-nav-label">Home</span>
        </Link>
        <Link
          to="/schedule"
          className={`mob-nav-btn ${location.pathname === '/schedule' ? 'active' : ''}`}
        >
          <Calendar size={22} />
          <span className="mob-nav-label">Schedule</span>
        </Link>
        <Link
          to="/browse"
          className={`mob-nav-btn ${location.pathname === '/browse' ? 'active' : ''}`}
        >
          <Grid3X3 size={22} />
          <span className="mob-nav-label">Browse</span>
        </Link>
        <Link
          to="/movies"
          className={`mob-nav-btn ${location.pathname === '/movies' ? 'active' : ''}`}
        >
          <Film size={22} />
          <span className="mob-nav-label">Movies</span>
        </Link>
        <button
          className={`mob-nav-btn ${searchOpen ? 'active' : ''}`}
          onClick={() => setSearchOpen(true)}
        >
          <Search size={20} />
          <span className="mob-nav-label">Search</span>
        </button>
      </nav>

      {/* SEARCH MODAL */}
      {searchOpen && (
        <SearchModal
          onClose={() => setSearchOpen(false)}
          onSelect={(id) => {
            setSearchOpen(false);
            navigate(`/anime/${cleanId(id)}`);
          }}
        />
      )}
    </div>
  );
}
