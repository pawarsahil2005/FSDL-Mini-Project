import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiOutlineMenu, HiOutlineX, HiOutlineBriefcase } from 'react-icons/hi';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };
  const getDashboardLink = () => (user?.role === 'admin' ? '/admin' : '/student');
  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container navbar-inner">
          <Link to="/" className="nav-logo">
            <div className="nav-logo-icon"><HiOutlineBriefcase /></div>
            <span className="logo-text">JobNest</span>
          </Link>

          <div className="nav-links">
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Home</Link>
            <Link to="/jobs" className={`nav-link ${isActive('/jobs') ? 'active' : ''}`}>Browse Jobs</Link>
            {isAuthenticated ? (
              <>
                <Link to={getDashboardLink()} className={`nav-link ${location.pathname.startsWith('/student') || location.pathname.startsWith('/admin') ? 'active' : ''}`}>Dashboard</Link>
                <div className="nav-user-area">
                  <div className="nav-avatar">{user?.name?.charAt(0)?.toUpperCase()}</div>
                  <div className="nav-dropdown">
                    <div className="nav-dropdown-header">
                      <p className="nav-dropdown-name">{user?.name}</p>
                      <span className={`nav-dropdown-role ${user?.role}`}>{user?.role}</span>
                    </div>
                    <button className="nav-dropdown-logout" onClick={handleLogout}>Sign Out</button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
              </>
            )}
          </div>

          <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <HiOutlineX /> : <HiOutlineMenu />}
          </button>
        </div>

        {mobileOpen && (
          <div className="mobile-menu">
            <Link to="/" onClick={() => setMobileOpen(false)}>Home</Link>
            <Link to="/jobs" onClick={() => setMobileOpen(false)}>Browse Jobs</Link>
            {isAuthenticated ? (
              <>
                <Link to={getDashboardLink()} onClick={() => setMobileOpen(false)}>Dashboard</Link>
                <button onClick={() => { setMobileOpen(false); handleLogout(); }}>Sign Out</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>Sign In</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>Get Started</Link>
              </>
            )}
          </div>
        )}
      </nav>

      <style>{`
        .navbar {
          position: fixed; top: 0; left: 0; right: 0; z-index: 500;
          background: rgba(255,255,255,0.85);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(229,231,235,0.5);
          transition: all 0.25s ease;
        }
        .navbar.scrolled {
          background: rgba(255,255,255,0.97);
          box-shadow: 0 1px 20px rgba(0,0,0,0.06);
          border-bottom-color: rgba(229,231,235,0.9);
        }
        .navbar-inner {
          display: flex; align-items: center;
          justify-content: space-between;
          height: 64px; gap: 20px;
        }
        .nav-logo {
          display: flex; align-items: center;
          gap: 10px; text-decoration: none; flex-shrink: 0;
        }
        .nav-logo-icon {
          width: 34px; height: 34px;
          background: linear-gradient(135deg,#4F46E5,#2563EB);
          border-radius: 9px;
          display: flex; align-items: center; justify-content: center;
          color: white; font-size: 1.05rem;
          box-shadow: 0 2px 8px rgba(79,70,229,0.35);
          transition: transform 0.2s ease;
        }
        .nav-logo:hover .nav-logo-icon { transform: rotate(-5deg) scale(1.05); }
        .logo-text {
          font-family: 'Poppins', sans-serif;
          font-size: 1.2rem; font-weight: 700;
          background: linear-gradient(135deg,#1E3A8A,#4F46E5);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .nav-links {
          display: flex; align-items: center; gap: 4px;
        }
        .nav-link {
          padding: 7px 14px; font-size: 0.875rem; font-weight: 500;
          color: var(--text-secondary);
          border-radius: var(--radius-full);
          transition: all 0.15s ease;
          text-decoration: none;
        }
        .nav-link:hover { color: var(--text-primary); background: rgba(79,70,229,0.06); }
        .nav-link.active {
          color: var(--accent-indigo);
          background: #EEF2FF; font-weight: 600;
        }
        .nav-user-area { position: relative; margin-left: 6px; }
        .nav-avatar {
          width: 36px; height: 36px; border-radius: 50%;
          background: linear-gradient(135deg,#4F46E5,#7C3AED);
          color: white; display: flex;
          align-items: center; justify-content: center;
          font-size: 0.9rem; font-weight: 700; cursor: pointer;
          box-shadow: 0 2px 8px rgba(79,70,229,0.35);
          border: 2px solid rgba(255,255,255,0.8);
          transition: transform 0.2s ease;
        }
        .nav-avatar:hover { transform: scale(1.06); }
        .nav-dropdown {
          position: absolute; top: calc(100% + 10px); right: 0;
          background: #fff; border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          box-shadow: 0 8px 30px rgba(0,0,0,0.12);
          min-width: 180px; padding: 12px;
          opacity: 0; pointer-events: none;
          transform: translateY(-6px) scale(0.97);
          transition: all 0.2s cubic-bezier(0.34,1.56,0.64,1);
          z-index: 999;
        }
        .nav-user-area:hover .nav-dropdown {
          opacity: 1; pointer-events: all; transform: translateY(0) scale(1);
        }
        .nav-dropdown-header {
          padding-bottom: 10px; margin-bottom: 8px;
          border-bottom: 1px solid var(--border-color);
        }
        .nav-dropdown-name {
          font-size: 0.88rem; font-weight: 600; color: var(--text-primary);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .nav-dropdown-role {
          display: inline-block; margin-top: 3px;
          padding: 2px 8px; border-radius: 999px;
          font-size: 0.65rem; font-weight: 700;
          text-transform: uppercase; letter-spacing: 0.06em;
        }
        .nav-dropdown-role.student {
          background: #ECFDF5; color: #047857; border: 1px solid #A7F3D0;
        }
        .nav-dropdown-role.admin {
          background: #FFFBEB; color: #92400E; border: 1px solid #FDE68A;
        }
        .nav-dropdown-logout {
          width: 100%; padding: 8px 12px;
          border-radius: var(--radius-md);
          font-size: 0.85rem; font-weight: 500;
          color: var(--accent-red); background: transparent;
          border: none; cursor: pointer; text-align: left;
          transition: background 0.15s ease; font-family: inherit;
        }
        .nav-dropdown-logout:hover { background: #FEF2F2; }
        .mobile-toggle {
          display: none; background: none;
          color: var(--text-primary); font-size: 1.4rem;
          padding: 4px; border-radius: var(--radius-sm);
        }
        .mobile-menu {
          display: flex; flex-direction: column; gap: 2px;
          padding: 10px 16px 16px;
          background: rgba(255,255,255,0.99);
          border-top: 1px solid var(--border-color);
        }
        .mobile-menu a, .mobile-menu button {
          padding: 11px 14px; font-size: 0.9rem; font-weight: 500;
          color: var(--text-secondary); border-radius: var(--radius-md);
          text-decoration: none; background: none; border: none;
          text-align: left; cursor: pointer;
          transition: all 0.15s ease; font-family: inherit;
        }
        .mobile-menu a:hover, .mobile-menu button:hover {
          background: #F5F7FE; color: var(--accent-indigo);
        }
        @media (max-width: 768px) {
          .mobile-toggle { display: flex; }
          .nav-links { display: none; }
        }
      `}</style>
    </>
  );
}
