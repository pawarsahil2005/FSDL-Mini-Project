import { useState, useEffect } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import StatsCard from '../components/StatsCard';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Filler } from 'chart.js';
import { Pie, Line } from 'react-chartjs-2';
import {
  HiOutlineHome, HiOutlineBriefcase, HiOutlineDocumentText,
  HiOutlineUser, HiOutlineLogout, HiOutlineMenu, HiOutlineX,
  HiOutlineLightBulb, HiOutlineClock, HiOutlineStar,
  HiOutlineBell, HiOutlineCog, HiOutlineMoon, HiOutlineSun,
  HiOutlineChartPie, HiOutlineTrendingUp, HiOutlineCheckCircle
} from 'react-icons/hi';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Filler);

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalApplied: 0, shortlisted: 0, rejected: 0, pending: 0 });
  const [recentApps, setRecentApps] = useState([]);
  const [allApps, setAllApps] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => document.body.classList.contains('dark-mode'));

  const isHome = location.pathname === '/student';

  useEffect(() => {
    if (isHome) { fetchStats(); fetchRecent(); fetchRecommendations(); }
  }, [isHome]);

  const toggleDark = () => {
    document.body.classList.toggle('dark-mode');
    setDarkMode(d => !d);
  };

  const fetchStats = async () => {
    try { const res = await axios.get('/applications/stats/student'); setStats(res.data); }
    catch (err) { console.error(err); }
  };

  const fetchRecent = async () => {
    try {
      const res = await axios.get('/applications/my');
      setAllApps(res.data); setRecentApps(res.data.slice(0, 5));
    } catch (err) { console.error(err); }
  };

  const fetchRecommendations = async () => {
    try {
      const profileRes = await axios.get('/me');
      const userSkills = (profileRes.data.skills || []).map(s => s.toLowerCase());
      if (userSkills.length === 0) { setRecommendedJobs([]); return; }
      const jobsRes = await axios.get('/jobs');
      const scored = jobsRes.data.map(job => {
        const jobSkills = (job.skills || []).map(s => s.toLowerCase());
        if (jobSkills.length === 0) return { ...job, matchScore: 0 };
        const matched = jobSkills.filter(js => userSkills.some(us => us.includes(js) || js.includes(us)));
        return { ...job, matchScore: Math.round((matched.length / jobSkills.length) * 100) };
      });
      scored.sort((a, b) => b.matchScore - a.matchScore);
      setRecommendedJobs(scored.filter(j => j.matchScore > 0).slice(0, 5));
    } catch (err) { console.error(err); }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  // Chart data
  const pieData = {
    labels: ['Pending', 'Shortlisted', 'Rejected'],
    datasets: [{
      data: [stats.pending, stats.shortlisted, stats.rejected],
      backgroundColor: ['rgba(79,70,229,0.85)', 'rgba(16,185,129,0.85)', 'rgba(239,68,68,0.85)'],
      borderColor: ['#fff', '#fff', '#fff'],
      borderWidth: 3, hoverOffset: 8
    }]
  };
  const pieOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { padding: 20, usePointStyle: true, pointStyleWidth: 10, font: { size: 12, family: 'Inter', weight: '500' } }
      }
    }, cutout: '60%'
  };

  const getMonthlyData = () => {
    const months = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months[d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })] = 0;
    }
    allApps.forEach(app => {
      const key = new Date(app.createdAt).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      if (months[key] !== undefined) months[key]++;
    });
    return { labels: Object.keys(months), data: Object.values(months) };
  };

  const monthlyData = getMonthlyData();
  const lineData = {
    labels: monthlyData.labels,
    datasets: [{
      label: 'Applications',
      data: monthlyData.data, fill: true,
      borderColor: 'rgba(79,70,229,0.9)',
      backgroundColor: 'rgba(79,70,229,0.06)',
      pointBackgroundColor: 'rgba(79,70,229,1)',
      pointBorderColor: '#fff', pointBorderWidth: 2, pointRadius: 5, tension: 0.45
    }]
  };
  const lineOptions = {
    responsive: true, maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 11, family: 'Inter' } }, grid: { color: 'rgba(0,0,0,0.04)' } },
      x: { ticks: { font: { size: 11, family: 'Inter' } }, grid: { display: false } }
    },
    plugins: { legend: { display: false } }
  };

  const getStatusDot = (status) => {
    if (status === 'Shortlisted') return 'dot-shortlisted';
    if (status === 'Rejected') return 'dot-rejected';
    return 'dot-applied';
  };

  const getTimeAgo = (date) => {
    const s = Math.floor((Date.now() - new Date(date)) / 1000);
    if (s < 60) return 'Just now';
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  const navItems = [
    { path: '/student', icon: <HiOutlineHome />, label: 'Dashboard' },
    { path: '/jobs', icon: <HiOutlineBriefcase />, label: 'Browse Jobs' },
    { path: '/student/applications', icon: <HiOutlineDocumentText />, label: 'My Applications' },
    { path: '/student/saved', icon: <HiOutlineStar />, label: 'Saved Jobs' },
    { path: '/student/notifications', icon: <HiOutlineBell />, label: 'Notifications' },
  ];

  const bottomNavItems = [
    { path: '/student/profile', icon: <HiOutlineUser />, label: 'Profile' },
  ];

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'ST';

  return (
    <div className="dashboard-layout">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="sidebar-overlay active" onClick={() => setSidebarOpen(false)} />}

      <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
        {sidebarOpen ? <HiOutlineX /> : <HiOutlineMenu />}
      </button>

      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Header */}
        <div className="sidebar-header">
          <div className="sidebar-logo-row">
            <div className="sidebar-logo-icon">
              <HiOutlineBriefcase style={{ color: 'white', fontSize: '1.1rem' }} />
            </div>
            <span className="sidebar-brand">JobNest</span>
          </div>
          <div className="sidebar-user-card">
            <div className="sidebar-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <p className="sidebar-user-name">{user?.name}</p>
              <span className="sidebar-role-badge student">
                <HiOutlineCheckCircle style={{ fontSize: '0.7rem' }} />
                Job Seeker
              </span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          <div className="sidebar-nav-group-label">Main Menu</div>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={location.pathname === item.path ? 'active' : ''}
              onClick={() => setSidebarOpen(false)}
            >
              {item.icon} {item.label}
            </Link>
          ))}
          <div className="sidebar-nav-separator" />
          <div className="sidebar-nav-group-label">Account</div>
          {bottomNavItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={location.pathname === item.path ? 'active' : ''}
              onClick={() => setSidebarOpen(false)}
            >
              {item.icon} {item.label}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <button className="sidebar-dark-toggle" onClick={toggleDark}>
            {darkMode ? <HiOutlineSun /> : <HiOutlineMoon />}
            <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button className="sidebar-logout-btn" onClick={handleLogout}>
            <HiOutlineLogout /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        {isHome ? (
          <>
            {/* Top bar */}
            <div className="dash-topbar">
              <div>
                <h1 className="dash-greeting">Welcome back, {user?.name?.split(' ')[0]}</h1>
                <p className="dash-date">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
              <Link to="/jobs" className="btn btn-primary">
                <HiOutlineBriefcase /> Browse Jobs
              </Link>
            </div>

            {/* Stats */}
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
              <StatsCard icon={<HiOutlineDocumentText />} label="Total Applications" value={stats.totalApplied} color="#4F46E5" />
              <StatsCard icon={<HiOutlineCheckCircle />} label="Shortlisted" value={stats.shortlisted} color="#10B981" />
              <StatsCard icon={<HiOutlineX />} label="Rejected" value={stats.rejected} color="#EF4444" />
              <StatsCard icon={<HiOutlineClock />} label="Pending" value={stats.pending} color="#F59E0B" />
            </div>

            {/* Charts */}
            <div className="charts-row">
              <div className="glass-card chart-card">
                <div className="chart-header">
                  <HiOutlineChartPie className="chart-header-icon" />
                  <h2 className="chart-title">Application Status</h2>
                </div>
                <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {stats.totalApplied > 0
                    ? <Pie data={pieData} options={pieOptions} />
                    : <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No applications yet</p>
                  }
                </div>
              </div>
              <div className="glass-card chart-card" style={{ flex: 1.5 }}>
                <div className="chart-header">
                  <HiOutlineTrendingUp className="chart-header-icon" />
                  <h2 className="chart-title">Applications Over Time</h2>
                </div>
                <div style={{ height: '240px' }}>
                  <Line data={lineData} options={lineOptions} />
                </div>
              </div>
            </div>

            {/* Bottom Row */}
            <div className="bottom-row">
              {/* Recent Activity */}
              <div className="glass-card activity-card">
                <div className="card-header-row">
                  <div className="card-header-left">
                    <HiOutlineClock style={{ color: 'var(--accent-indigo)', fontSize: '1.1rem' }} />
                    <h2 className="chart-title" style={{ margin: 0 }}>Recent Activity</h2>
                  </div>
                  <Link to="/student/applications" className="btn btn-secondary btn-sm">View All</Link>
                </div>
                {recentApps.length > 0 ? (
                  <div className="activity-feed">
                    {recentApps.map((app) => (
                      <div key={app._id} className="activity-item">
                        <div className={`activity-dot ${getStatusDot(app.status)}`} />
                        <div className="activity-content">
                          <p className="activity-title">{app.jobId?.title || 'Position'}</p>
                          <p className="activity-company">{app.jobId?.company || 'Company'}</p>
                        </div>
                        <div className="activity-right">
                          <span className={`badge badge-${app.status.toLowerCase()}`}>{app.status}</span>
                          <span className="activity-time">{getTimeAgo(app.updatedAt || app.createdAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state" style={{ padding: '30px 15px' }}>
                    <HiOutlineDocumentText />
                    <h3>No Activity Yet</h3>
                    <p>Start applying to jobs!</p>
                  </div>
                )}
              </div>

              {/* Recommendations */}
              <div className="glass-card recommend-card">
                <div className="card-header-row">
                  <div className="card-header-left">
                    <HiOutlineLightBulb style={{ color: '#F59E0B', fontSize: '1.1rem' }} />
                    <h2 className="chart-title" style={{ margin: 0 }}>Recommended for You</h2>
                  </div>
                  <Link to="/jobs" className="btn btn-secondary btn-sm">Browse All</Link>
                </div>
                {recommendedJobs.length > 0 ? (
                  <div className="recommend-list">
                    {recommendedJobs.map((job) => (
                      <Link to={`/jobs/${job._id}`} key={job._id} className="recommend-item">
                        <div className="recommend-avatar">{job.company?.charAt(0)?.toUpperCase()}</div>
                        <div className="recommend-info">
                          <h4>{job.title}</h4>
                          <p>{job.company}</p>
                        </div>
                        <div className="recommend-match">
                          <span className="match-value">{job.matchScore}%</span>
                          <span className="match-label">match</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state" style={{ padding: '30px 15px' }}>
                    <HiOutlineLightBulb />
                    <h3>Add Skills to Get Recommendations</h3>
                    <p>Update your profile with skills to see matched jobs.</p>
                    <Link to="/student/profile" className="btn btn-primary btn-sm" style={{ marginTop: '12px' }}>
                      Update Profile
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <Outlet />
        )}
      </main>

      <style>{`
        .sidebar-nav-group-label {
          font-size: 0.65rem; font-weight: 700;
          text-transform: uppercase; letter-spacing: 0.1em;
          color: rgba(255,255,255,0.25);
          padding: 8px 14px 4px;
        }
        .sidebar-dark-toggle {
          display: flex; align-items: center; gap: 10px;
          width: 100%; padding: 10px 14px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: var(--radius-md);
          color: rgba(255,255,255,0.55);
          font-size: 0.85rem; font-weight: 500;
          cursor: pointer; font-family: inherit;
          transition: all 0.15s ease; margin-bottom: 8px;
        }
        .sidebar-dark-toggle:hover {
          background: rgba(255,255,255,0.1);
          color: rgba(255,255,255,0.85);
        }
        .sidebar-logout-btn {
          display: flex; align-items: center; gap: 10px;
          width: 100%; padding: 10px 14px;
          background: rgba(239,68,68,0.1);
          border: 1px solid rgba(239,68,68,0.2);
          border-radius: var(--radius-md);
          color: #FCA5A5;
          font-size: 0.85rem; font-weight: 500;
          cursor: pointer; font-family: inherit;
          transition: all 0.15s ease;
        }
        .sidebar-logout-btn:hover {
          background: rgba(239,68,68,0.18);
          color: #FEE2E2;
        }
        /* Topbar */
        .dash-topbar {
          display: flex; align-items: center;
          justify-content: space-between;
          margin-bottom: 28px; gap: 16px;
          flex-wrap: wrap;
        }
        .dash-greeting {
          font-family: 'Poppins', sans-serif;
          font-size: 1.6rem; font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.02em; margin-bottom: 4px;
        }
        .dash-date { font-size: 0.85rem; color: var(--text-muted); }
        /* Charts */
        .charts-row { display: flex; gap: 20px; margin-bottom: 24px; }
        .chart-card { padding: 24px; flex: 1; }
        .chart-header {
          display: flex; align-items: center; gap: 10px; margin-bottom: 20px;
        }
        .chart-header-icon {
          font-size: 1.1rem; color: var(--accent-indigo);
        }
        .chart-title {
          font-size: 1rem; font-weight: 700; color: var(--text-primary);
        }
        /* Bottom row */
        .bottom-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .activity-card, .recommend-card { padding: 24px; }
        .card-header-row {
          display: flex; justify-content: space-between;
          align-items: center; margin-bottom: 20px;
        }
        .card-header-left {
          display: flex; align-items: center; gap: 10px;
        }
        /* Activity */
        .activity-feed { display: flex; flex-direction: column; gap: 2px; }
        .activity-item {
          display: flex; align-items: center; gap: 12px;
          padding: 12px; border-radius: var(--radius-md);
          transition: background var(--transition-fast);
        }
        .activity-item:hover { background: var(--bg-primary); }
        .activity-dot {
          width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0;
        }
        .dot-applied { background: #4F46E5; }
        .dot-shortlisted { background: #10B981; }
        .dot-rejected { background: #EF4444; }
        .activity-content { flex: 1; min-width: 0; }
        .activity-title {
          font-size: 0.875rem; font-weight: 600;
          color: var(--text-primary);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .activity-company {
          font-size: 0.775rem; color: var(--text-muted); margin-top: 1px;
        }
        .activity-right {
          display: flex; flex-direction: column;
          align-items: flex-end; gap: 4px; flex-shrink: 0;
        }
        .activity-time { font-size: 0.72rem; color: var(--text-muted); }
        /* Recommendations */
        .recommend-list { display: flex; flex-direction: column; gap: 4px; }
        .recommend-item {
          display: flex; align-items: center; gap: 12px;
          padding: 12px; border-radius: var(--radius-md);
          transition: all var(--transition-fast);
          text-decoration: none; color: inherit;
        }
        .recommend-item:hover { background: var(--bg-primary); transform: translateX(4px); }
        .recommend-avatar {
          width: 40px; height: 40px; border-radius: var(--radius-md);
          background: var(--gradient-primary);
          display: flex; align-items: center; justify-content: center;
          font-size: 1rem; font-weight: 800; color: white; flex-shrink: 0;
        }
        .recommend-info { flex: 1; min-width: 0; }
        .recommend-info h4 {
          font-size: 0.875rem; font-weight: 600;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          color: var(--text-primary);
        }
        .recommend-info p { font-size: 0.775rem; color: var(--text-muted); margin-top: 2px; }
        .recommend-match { text-align: center; flex-shrink: 0; }
        .match-value { display: block; font-size: 1rem; font-weight: 700; color: #10B981; font-family: 'Poppins', sans-serif; }
        .match-label { font-size: 0.65rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
        @media (max-width: 1024px) {
          .charts-row { flex-direction: column; }
          .bottom-row { grid-template-columns: 1fr; }
          .stats-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (max-width: 480px) {
          .stats-grid { grid-template-columns: 1fr !important; }
          .dash-greeting { font-size: 1.3rem; }
        }
      `}</style>
    </div>
  );
}
