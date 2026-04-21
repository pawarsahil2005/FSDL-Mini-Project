import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import JobCard from '../components/JobCard';
import {
  HiOutlineSearch, HiOutlineLocationMarker, HiOutlineArrowRight,
  HiOutlineBriefcase, HiOutlineBell
} from 'react-icons/hi';

export default function Home() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    try {
      const res = await axios.get('/jobs');
      setJobs(res.data.slice(0, 6));
    } catch (err) { console.error(err); }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?search=${search}&location=${location}`);
  };

  return (
    <div className="home-page">

      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-bg-shapes">
          <div className="hero-shape shape-1" />
          <div className="hero-shape shape-2" />
          <div className="hero-shape shape-3" />
        </div>

        <div className="container hero-content">
          <h1 className="hero-title animate-in">
            Find Your <span className="hero-highlight">Dream Job</span><br />Start Today
          </h1>

          <p className="hero-subtitle animate-in" style={{ animationDelay: '0.1s' }}>
            Discover thousands of opportunities from top companies worldwide. Apply in one click,
            track your applications, and get hired faster.
          </p>

          <form className="hero-search animate-in" onSubmit={handleSearch} style={{ animationDelay: '0.2s' }}>
            <div className="search-field">
              <HiOutlineSearch />
              <input
                type="text"
                placeholder="Job title, company, or skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="search-divider" />
            <div className="search-field">
              <HiOutlineLocationMarker />
              <input
                type="text"
                placeholder="Location (city or remote)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary search-btn">
              Search Jobs <HiOutlineArrowRight />
            </button>
          </form>

          <div className="hero-tags animate-in" style={{ animationDelay: '0.3s' }}>
            <span className="hero-tag-label">Popular:</span>
            {['React Developer', 'Data Analyst', 'UI Designer', 'Node.js', 'Python'].map(tag => (
              <button key={tag} className="hero-tag" onClick={() => navigate(`/jobs?search=${tag}`)}>
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Latest Jobs ── */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-label">Latest Listings</span>
              <h2 className="section-title">Latest Openings</h2>
              <p className="section-subtitle">Explore recent opportunities from top recruiters</p>
            </div>
            <Link to="/jobs" className="btn btn-secondary">
              View All Jobs <HiOutlineArrowRight />
            </Link>
          </div>

          {jobs.length > 0 ? (
            <div className="jobs-grid">
              {jobs.map((job, i) => (
                <div key={job._id} className="animate-in" style={{ animationDelay: `${i * 0.07}s` }}>
                  <JobCard job={job} />
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state glass-card" style={{ padding: '60px 20px' }}>
              <HiOutlineBriefcase />
              <h3>No Jobs Posted Yet</h3>
              <p>Check back later for exciting opportunities!</p>
            </div>
          )}
        </div>
      </section>

      {/* ── CTA (guests only) ── */}
      {!isAuthenticated && (
        <section className="cta-section">
          <div className="container">
            <div className="cta-card animate-in">
              <div className="cta-icon-wrap"><HiOutlineBell /></div>
              <h2>Ready to Launch Your Career?</h2>
              <p>Join 2,000+ job seekers who&apos;ve found their dream jobs through JobNest.</p>
              <div className="cta-buttons">
                <Link to="/register" className="btn btn-primary btn-lg">
                  Get Started Free <HiOutlineArrowRight />
                </Link>
                <Link to="/jobs" className="btn btn-ghost btn-lg cta-ghost">
                  Browse Jobs
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <style>{`
        /* ── Page wrapper ── */
        .home-page { padding-top: 64px; }

        /* ── Hero ── */
        .hero {
          background: var(--gradient-hero);
          padding: 80px 0 72px;
          position: relative;
          overflow: hidden;
        }

        /* Ambient blobs */
        .hero-bg-shapes { position: absolute; inset: 0; pointer-events: none; }
        .hero-shape {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(79,70,229,0.18) 0%, transparent 70%);
        }
        .shape-1 { width: 600px; height: 600px; top: -200px; right: -100px; }
        .shape-2 {
          width: 400px; height: 400px; bottom: -80px; left: -80px;
          background: radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%);
        }
        .shape-3 {
          width: 200px; height: 200px; top: 40%; left: 30%;
          background: radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%);
        }

        /* Hero content */
        .hero-content {
          position: relative;
          z-index: 1;
          text-align: center;
          max-width: 720px;
          margin: 0 auto;
        }

        .hero-title {
          font-family: 'Poppins', sans-serif;
          font-size: 3.2rem;
          font-weight: 900;
          line-height: 1.1;
          margin-bottom: 20px;
          color: #fff;
          letter-spacing: -0.03em;
        }
        .hero-highlight {
          background: linear-gradient(135deg, #818CF8, #60A5FA);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-subtitle {
          font-size: 1.05rem;
          color: rgba(255,255,255,0.6);
          line-height: 1.8;
          max-width: 520px;
          margin: 0 auto 36px;
        }

        /* Search bar */
        .hero-search {
          display: flex;
          align-items: center;
          background: #fff;
          border-radius: 999px;
          padding: 6px 6px 6px 0;
          max-width: 640px;
          margin: 0 auto 28px;
          box-shadow: 0 8px 40px rgba(0,0,0,0.2);
        }
        .search-field {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 18px;
        }
        .search-field svg { color: var(--text-muted); font-size: 1.1rem; flex-shrink: 0; }
        .search-field input {
          width: 100%;
          background: none;
          border: none;
          color: var(--text-primary);
          font-size: 0.92rem;
          font-family: inherit;
        }
        .search-field input::placeholder { color: #9CA3AF; }
        .search-divider { width: 1px; height: 32px; background: #E5E7EB; flex-shrink: 0; }
        .search-btn {
          border-radius: 999px !important;
          white-space: nowrap;
          padding: 12px 28px;
          margin-left: 6px;
          flex-shrink: 0;
        }

        /* Popular tags */
        .hero-tags {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: center;
        }
        .hero-tag-label {
          font-size: 0.82rem;
          color: rgba(255,255,255,0.4);
          font-weight: 500;
        }
        .hero-tag {
          padding: 5px 14px;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.13);
          color: rgba(255,255,255,0.65);
          font-size: 0.8rem;
          font-weight: 500;
          border-radius: 999px;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s ease;
        }
        .hero-tag:hover {
          background: rgba(255,255,255,0.16);
          color: #fff;
          border-color: rgba(255,255,255,0.3);
          transform: translateY(-1px);
        }

        /* ── Featured Jobs ── */
        .featured-section { padding: 72px 0 80px; }

        .section-label {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--accent-indigo);
          background: #EEF2FF;
          padding: 4px 12px;
          border-radius: 999px;
          margin-bottom: 12px;
          border: 1px solid #E0E7FF;
        }
        .section-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: 36px;
          flex-wrap: wrap;
          gap: 16px;
        }
        .section-title {
          font-family: 'Poppins', sans-serif;
          font-size: 1.9rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 6px;
          letter-spacing: -0.02em;
        }
        .section-subtitle {
          font-size: 0.95rem;
          color: var(--text-secondary);
          line-height: 1.6;
        }
        .jobs-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 20px;
        }

        /* ── CTA ── */
        .cta-section { padding: 0 0 80px; }
        .cta-card {
          text-align: center;
          padding: 64px 40px;
          background: linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 50%, #F0F9FF 100%);
          border: 1px solid #C7D2FE;
          border-radius: var(--radius-xl);
          position: relative;
          overflow: hidden;
        }
        .cta-card::before {
          content: '';
          position: absolute;
          width: 320px; height: 320px;
          background: radial-gradient(circle, rgba(79,70,229,0.07) 0%, transparent 70%);
          top: -100px; right: -80px;
          border-radius: 50%;
          pointer-events: none;
        }
        .cta-icon-wrap {
          width: 56px; height: 56px;
          background: linear-gradient(135deg, #4F46E5, #2563EB);
          border-radius: 16px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.5rem; color: white;
          margin: 0 auto 24px;
          box-shadow: 0 4px 20px rgba(79,70,229,0.3);
        }
        .cta-card h2 {
          font-family: 'Poppins', sans-serif;
          font-size: 2rem; font-weight: 800;
          margin-bottom: 12px; color: var(--text-primary);
          letter-spacing: -0.02em;
        }
        .cta-card > p {
          color: var(--text-secondary);
          font-size: 1rem;
          max-width: 400px;
          margin: 0 auto 32px;
          line-height: 1.7;
        }
        .cta-buttons {
          display: flex;
          justify-content: center;
          gap: 14px;
          flex-wrap: wrap;
          position: relative;
          z-index: 1;
        }
        .cta-ghost {
          color: var(--accent-indigo) !important;
          border: 1.5px solid var(--accent-indigo) !important;
        }
        .cta-ghost:hover {
          background: rgba(79,70,229,0.05) !important;
        }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .hero { padding: 60px 0 56px; }
          .hero-title { font-size: 2.1rem; }
          .hero-subtitle { font-size: 0.95rem; }

          .hero-search {
            flex-direction: column;
            border-radius: var(--radius-lg);
            padding: 6px;
          }
          .search-divider { width: 100%; height: 1px; }
          .search-btn {
            width: 100%;
            margin-left: 0;
            border-radius: var(--radius-lg) !important;
          }
          .search-field { padding: 10px 14px; }
          .hero-tags { display: none; }

          .featured-section { padding: 48px 0 64px; }
          .jobs-grid { grid-template-columns: 1fr; }
          .section-header { flex-direction: column; align-items: flex-start; }

          .cta-card { padding: 44px 24px; }
          .cta-card h2 { font-size: 1.5rem; }
        }

        @media (max-width: 480px) {
          .hero-title { font-size: 1.8rem; }
        }
      `}</style>
    </div>
  );
}
