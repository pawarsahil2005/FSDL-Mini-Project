import { useState, useEffect } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import StatsCard from '../components/StatsCard';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  HiOutlineHome, HiOutlineBriefcase, HiOutlineDocumentText,
  HiOutlineUsers, HiOutlineLogout, HiOutlineMenu, HiOutlineX,
  HiOutlinePlus, HiOutlineChartBar, HiOutlineMoon, HiOutlineSun,
  HiOutlineShieldCheck, HiOutlineCheckCircle
} from 'react-icons/hi';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalJobs: 0, totalUsers: 0, totalApplications: 0, appliedCount: 0, shortlistedCount: 0, rejectedCount: 0 });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => document.body.classList.contains('dark-mode'));

  const isHome = location.pathname === '/admin';

  useEffect(() => { if (isHome) fetchStats(); }, [isHome]);

  const fetchStats = async () => {
    try { const res = await axios.get('/applications/stats/overview'); setStats(res.data); }
    catch (err) { console.error(err); }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  const toggleDark = () => {
    document.body.classList.toggle('dark-mode');
    setDarkMode(d => !d);
  };

  const navItems = [
    { path: '/admin', icon: <HiOutlineHome />, label: 'Dashboard' },
    { path: '/admin/jobs', icon: <HiOutlineBriefcase />, label: 'Manage Jobs' },
    { path: '/admin/applications', icon: <HiOutlineDocumentText />, label: 'Applications' },
    { path: '/admin/users', icon: <HiOutlineUsers />, label: 'Users' },
    { path: '/admin/analytics', icon: <HiOutlineChartBar />, label: 'Analytics' },
  ];

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'AD';

  // Doughnut chart
  const doughnutData = {
    labels: ['Applied', 'Shortlisted', 'Rejected'],
    datasets: [{
      data: [stats.appliedCount, stats.shortlistedCount, stats.rejectedCount],
      backgroundColor: ['rgba(79,70,229,0.85)', 'rgba(16,185,129,0.85)', 'rgba(239,68,68,0.85)'],
      borderColor: ['#fff', '#fff', '#fff'],
      borderWidth: 3, hoverOffset: 8
    }]
  };

  const doughnutOptions = {
    responsive: true, maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: { padding: 20, usePointStyle: true, pointStyleWidth: 10, font: { size: 12, family: 'Inter', weight: '500' } }
      }
    }
  };

  // Bar chart
  const barData = {
    labels: ['Applied', 'Shortlisted', 'Rejected'],
    datasets: [{
      label: 'Count',
      data: [stats.appliedCount, stats.shortlistedCount, stats.rejectedCount],
      backgroundColor: [
        'rgba(79,70,229,0.75)',
        'rgba(16,185,129,0.75)',
        'rgba(239,68,68,0.75)'
      ],
      borderRadius: 8,
      borderSkipped: false,
    }]
  };

  const barOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 11, family: 'Inter' } }, grid: { color: 'rgba(0,0,0,0.04)' } },
      x: { ticks: { font: { size: 12, family: 'Inter', weight: '600' } }, grid: { display: false } }
    }
  };

  const quickStats = [
    { label: 'Applied', value: stats.appliedCount, color: '#4F46E5', bg: 'rgba(79,70,229,0.08)' },
    { label: 'Shortlisted', value: stats.shortlistedCount, color: '#10B981', bg: 'rgba(16,185,129,0.08)' },
    { label: 'Rejected', value: stats.rejectedCount, color: '#EF4444', bg: 'rgba(239,68,68,0.08)' },
  ];

  return (
    <div className="dashboard-layout">
      {sidebarOpen && <div className="sidebar-overlay active" onClick={() => setSidebarOpen(false)} />}

      <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
        {sidebarOpen ? <HiOutlineX /> : <HiOutlineMenu />}
      </button>

      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo-row">
            <div className="sidebar-logo-icon">
              <HiOutlineBriefcase style={{ color: 'white', fontSize: '1.1rem' }} />
            </div>
            <span className="sidebar-brand">JobNest</span>
          </div>
          <div className="sidebar-user-card">
            <div className="sidebar-avatar admin-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <p className="sidebar-user-name">{user?.name}</p>
              <span className="sidebar-role-badge admin">
                <HiOutlineShieldCheck style={{ fontSize: '0.7rem' }} />
                Admin
              </span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-nav-group-label">Administration</div>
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
        </nav>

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

      {/* Main */}
      <main className="dashboard-main">
        {isHome ? (
          <>
            {/* Topbar */}
            <div className="dash-topbar">
              <div>
                <h1 className="dash-greeting">Admin Dashboard</h1>
                <p className="dash-date">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
              <Link to="/admin/jobs" className="btn btn-primary">
                <HiOutlinePlus /> Post New Job
              </Link>
            </div>

            {/* Stats */}
            <div className="stats-grid">
              <StatsCard icon={<HiOutlineBriefcase />} label="Total Jobs" value={stats.totalJobs} color="#4F46E5" />
              <StatsCard icon={<HiOutlineUsers />} label="Total Users" value={stats.totalUsers} color="#7C3AED" />
              <StatsCard icon={<HiOutlineDocumentText />} label="Total Applications" value={stats.totalApplications} color="#0891B2" />
              <StatsCard icon={<HiOutlineCheckCircle />} label="Shortlisted" value={stats.shortlistedCount} color="#10B981" />
            </div>

            {/* Charts Row */}
            <div className="charts-row">
              {/* Doughnut */}
              <div className="glass-card chart-card">
                <div className="chart-header">
                  <HiOutlineChartBar className="chart-header-icon" />
                  <h2 className="chart-title">Application Status</h2>
                </div>
                <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {stats.totalApplications > 0
                    ? <Doughnut data={doughnutData} options={doughnutOptions} />
                    : <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No applications yet</p>
                  }
                </div>
              </div>

              {/* Bar Chart */}
              <div className="glass-card chart-card" style={{ flex: 1.5 }}>
                <div className="chart-header">
                  <HiOutlineChartBar className="chart-header-icon" />
                  <h2 className="chart-title">Status Breakdown</h2>
                </div>
                <div style={{ height: '240px' }}>
                  <Bar data={barData} options={barOptions} />
                </div>
              </div>
            </div>

            {/* Quick Stats Cards */}
            <div className="glass-card" style={{ padding: '28px' }}>
              <div className="chart-header" style={{ marginBottom: '24px' }}>
                <HiOutlineDocumentText className="chart-header-icon" />
                <h2 className="chart-title">Application Overview</h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px' }}>
                {quickStats.map((s, i) => (
                  <div key={i} className="quick-stat-card" style={{ background: s.bg }}>
                    <p className="quick-stat-value" style={{ color: s.color }}>{s.value}</p>
                    <p className="quick-stat-label">{s.label}</p>
                    <div className="quick-stat-bar">
                      <div className="quick-stat-fill" style={{
                        width: stats.totalApplications > 0 ? `${Math.round((s.value / stats.totalApplications) * 100)}%` : '0%',
                        background: s.color
                      }} />
                    </div>
                    <p className="quick-stat-pct" style={{ color: s.color }}>
                      {stats.totalApplications > 0 ? `${Math.round((s.value / stats.totalApplications) * 100)}%` : '0%'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <Outlet />
        )}
      </main>

      <style>{`
        .admin-avatar {
          background: linear-gradient(135deg,#F59E0B,#D97706) !important;
        }
        .sidebar-nav-group-label {
          font-size: 0.65rem; font-weight: 700;
          text-transform: uppercase; letter-spacing: 0.1em;
          color: rgba(255,255,255,0.25); padding: 8px 14px 4px;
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
          background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.85);
        }
        .sidebar-logout-btn {
          display: flex; align-items: center; gap: 10px;
          width: 100%; padding: 10px 14px;
          background: rgba(239,68,68,0.1);
          border: 1px solid rgba(239,68,68,0.2);
          border-radius: var(--radius-md); color: #FCA5A5;
          font-size: 0.85rem; font-weight: 500;
          cursor: pointer; font-family: inherit; transition: all 0.15s ease;
        }
        .sidebar-logout-btn:hover { background: rgba(239,68,68,0.18); color: #FEE2E2; }
        .dash-topbar {
          display: flex; align-items: center;
          justify-content: space-between;
          margin-bottom: 28px; gap: 16px; flex-wrap: wrap;
        }
        .dash-greeting {
          font-family: 'Poppins', sans-serif;
          font-size: 1.6rem; font-weight: 800;
          color: var(--text-primary); letter-spacing: -0.02em; margin-bottom: 4px;
        }
        .dash-date { font-size: 0.85rem; color: var(--text-muted); }
        .charts-row { display: flex; gap: 20px; margin-bottom: 24px; }
        .chart-card { padding: 24px; flex: 1; }
        .chart-header {
          display: flex; align-items: center; gap: 10px; margin-bottom: 20px;
        }
        .chart-header-icon { font-size: 1.1rem; color: var(--accent-indigo); }
        .chart-title { font-size: 1rem; font-weight: 700; color: var(--text-primary); }
        /* Quick stats */
        .quick-stat-card {
          padding: 20px 18px; border-radius: var(--radius-lg);
          text-align: center;
        }
        .quick-stat-value {
          font-family: 'Poppins', sans-serif;
          font-size: 2.2rem; font-weight: 900; line-height: 1;
        }
        .quick-stat-label {
          font-size: 0.82rem; color: var(--text-muted);
          margin-top: 4px; font-weight: 500;
        }
        .quick-stat-bar {
          height: 4px; background: rgba(0,0,0,0.06);
          border-radius: 4px; margin: 14px 0 6px;
          overflow: hidden;
        }
        .quick-stat-fill {
          height: 100%; border-radius: 4px;
          transition: width 1s cubic-bezier(0.4,0,0.2,1);
        }
        .quick-stat-pct {
          font-size: 0.78rem; font-weight: 700;
        }
        @media (max-width: 1024px) {
          .charts-row { flex-direction: column; }
          .quick-stat-value { font-size: 1.7rem; }
        }
        @media (max-width: 768px) {
          div[style*="repeat(3,1fr)"] { grid-template-columns: 1fr !important; }
          .dash-greeting { font-size: 1.3rem; }
        }
      `}</style>
    </div>
  );
}
