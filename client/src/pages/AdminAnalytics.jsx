import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler } from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler);

export default function AdminAnalytics() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get('/applications'),
      axios.get('/jobs')
    ]).then(([appsRes, jobsRes]) => {
      setApplications(appsRes.data);
      setJobs(jobsRes.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  // ── Status distribution doughnut ─────────────────────────────────────────
  const statusCounts = useMemo(() => ({
    Applied: applications.filter(a => a.status === 'Applied').length,
    Shortlisted: applications.filter(a => a.status === 'Shortlisted').length,
    Rejected: applications.filter(a => a.status === 'Rejected').length,
  }), [applications]);

  const doughnutData = {
    labels: ['Applied', 'Shortlisted', 'Rejected'],
    datasets: [{
      data: [statusCounts.Applied, statusCounts.Shortlisted, statusCounts.Rejected],
      backgroundColor: ['rgba(59,130,246,0.8)', 'rgba(16,185,129,0.8)', 'rgba(239,68,68,0.8)'],
      borderColor: ['#fff', '#fff', '#fff'],
      borderWidth: 3,
      hoverOffset: 8
    }]
  };

  // ── Applications per job (top 8) ─────────────────────────────────────────
  const jobAppCounts = useMemo(() => {
    const map = {};
    applications.forEach(a => {
      const title = a.jobId?.title || 'Unknown';
      map[title] = (map[title] || 0) + 1;
    });
    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 8);
    return { labels: sorted.map(e => e[0]), data: sorted.map(e => e[1]) };
  }, [applications]);

  const barData = {
    labels: jobAppCounts.labels,
    datasets: [{
      label: 'Applications',
      data: jobAppCounts.data,
      backgroundColor: 'rgba(37, 99, 235, 0.75)',
      borderRadius: 8,
      borderSkipped: false,
    }]
  };

  // ── Applications over last 6 months ──────────────────────────────────────
  const monthlyData = useMemo(() => {
    const months = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      months[key] = 0;
    }
    applications.forEach(a => {
      const d = new Date(a.createdAt);
      const key = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      if (months[key] !== undefined) months[key]++;
    });
    return { labels: Object.keys(months), data: Object.values(months) };
  }, [applications]);

  const lineData = {
    labels: monthlyData.labels,
    datasets: [{
      label: 'Applications',
      data: monthlyData.data,
      fill: true,
      borderColor: 'rgba(37, 99, 235, 0.9)',
      backgroundColor: 'rgba(37, 99, 235, 0.08)',
      pointBackgroundColor: 'rgba(37, 99, 235, 1)',
      pointBorderColor: '#fff', pointBorderWidth: 2, pointRadius: 5,
      tension: 0.4
    }]
  };

  // ── Top demanded skills ───────────────────────────────────────────────────
  const skillDemand = useMemo(() => {
    const map = {};
    jobs.forEach(j => (j.skills || []).forEach(s => { map[s] = (map[s] || 0) + 1; }));
    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10);
    return { labels: sorted.map(e => e[0]), data: sorted.map(e => e[1]) };
  }, [jobs]);

  const skillBarData = {
    labels: skillDemand.labels,
    datasets: [{
      label: 'Jobs requiring this skill',
      data: skillDemand.data,
      backgroundColor: 'rgba(6, 182, 212, 0.75)',
      borderRadius: 8,
      borderSkipped: false,
    }]
  };

  const chartOptions = (yLabel = '') => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1, font: { size: 11, family: 'Inter' } },
        grid: { color: 'rgba(0,0,0,0.04)' },
        title: yLabel ? { display: true, text: yLabel, font: { size: 11 } } : undefined
      },
      x: {
        ticks: { font: { size: 11, family: 'Inter' }, maxRotation: 35 },
        grid: { display: false }
      }
    }
  });

  const hiringRate = applications.length
    ? Math.round((statusCounts.Shortlisted / applications.length) * 100)
    : 0;

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <h1>📊 Analytics Dashboard</h1>
        <p>Platform performance and trends</p>
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Jobs', value: jobs.length, color: 'var(--accent-blue)', bg: 'rgba(37,99,235,0.08)' },
          { label: 'Total Applications', value: applications.length, color: 'var(--accent-cyan)', bg: 'rgba(6,182,212,0.08)' },
          { label: 'Shortlisted', value: statusCounts.Shortlisted, color: 'var(--accent-green)', bg: 'rgba(16,185,129,0.08)' },
          { label: 'Hiring Rate', value: `${hiringRate}%`, color: 'var(--accent-purple)', bg: 'rgba(139,92,246,0.08)' },
        ].map((kpi, i) => (
          <div key={i} className="glass-card" style={{ padding: '22px 20px', borderLeft: `4px solid ${kpi.color}` }}>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>{kpi.label}</p>
            <p style={{ fontSize: '2rem', fontWeight: 800, color: kpi.color }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px', marginBottom: '20px' }}>
        {/* Status Doughnut */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '18px' }}>🎯 Application Status</h2>
          <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {applications.length > 0
              ? <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { font: { size: 12, family: 'Inter' }, usePointStyle: true } } } }} />
              : <p style={{ color: 'var(--text-muted)' }}>No data yet</p>
            }
          </div>
        </div>

        {/* Applications over time */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '18px' }}>📈 Applications Over Time</h2>
          <div style={{ height: '220px' }}><Line data={lineData} options={chartOptions()} /></div>
        </div>
      </div>

      {/* Charts row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Applications per job */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '18px' }}>💼 Top Jobs by Applications</h2>
          <div style={{ height: '240px' }}>
            {jobAppCounts.labels.length > 0
              ? <Bar data={barData} options={chartOptions()} />
              : <p style={{ color: 'var(--text-muted)', paddingTop: '80px', textAlign: 'center' }}>No data yet</p>
            }
          </div>
        </div>

        {/* Skill demand */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '18px' }}>🧠 Top Skills in Demand</h2>
          <div style={{ height: '240px' }}>
            {skillDemand.labels.length > 0
              ? <Bar data={skillBarData} options={chartOptions('# of Jobs')} />
              : <p style={{ color: 'var(--text-muted)', paddingTop: '80px', textAlign: 'center' }}>Post jobs with skill requirements to see data</p>
            }
          </div>
        </div>
      </div>
    </div>
  );
}
