import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { HiOutlineDocumentText, HiOutlineFilter, HiOutlineSearch } from 'react-icons/hi';

export default function StudentApplications() {
  const [applications, setApplications] = useState([]);
  const [userSkills, setUserSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [companyFilter, setCompanyFilter] = useState('');
  const [dateSort, setDateSort] = useState('desc');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [appsRes, profileRes] = await Promise.all([
        axios.get('/applications/my'),
        axios.get('/me')
      ]);
      setApplications(appsRes.data);
      setUserSkills((profileRes.data.skills || []).map(s => s.toLowerCase()));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Skill match calculation — combines profile skills + resume-extracted skills
  const getMatchPercent = (app) => {
    const jobSkills = (app.jobId?.skills || []).map(s => s.toLowerCase().trim());
    if (!jobSkills.length) return 0;

    // Merge profile skills with skills auto-extracted from the resume file
    const resumeSkills = (app.resumeSkills || []).map(s => s.toLowerCase().trim());
    const allMySkills = [...new Set([...userSkills, ...resumeSkills])];

    if (!allMySkills.length) return 0;

    const matched = jobSkills.filter(js =>
      allMySkills.some(ms => ms.includes(js) || js.includes(ms))
    );
    return Math.round((matched.length / jobSkills.length) * 100);
  };

  // Unique companies for filter
  const companies = useMemo(() => {
    const set = new Set();
    applications.forEach(a => {
      if (a.jobId?.company) set.add(a.jobId.company);
    });
    return Array.from(set).sort();
  }, [applications]);

  // Filtered & sorted
  const processedApps = useMemo(() => {
    let result = [...applications];

    if (statusFilter !== 'all') {
      result = result.filter(a => a.status === statusFilter);
    }

    if (companyFilter) {
      result = result.filter(a => a.jobId?.company === companyFilter);
    }

    result.sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return dateSort === 'desc' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [applications, statusFilter, companyFilter, dateSort]);

  // Status counts
  const statusCounts = useMemo(() => ({
    all: applications.length,
    Applied: applications.filter(a => a.status === 'Applied').length,
    Shortlisted: applications.filter(a => a.status === 'Shortlisted').length,
    Rejected: applications.filter(a => a.status === 'Rejected').length,
  }), [applications]);

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <h1>📄 My Applications</h1>
        <p>Track the status of all your job applications</p>
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ padding: '20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <HiOutlineFilter style={{ color: 'var(--accent-blue)' }} />
          <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Filters</span>
        </div>

        {/* Status Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
          {['all', 'Applied', 'Shortlisted', 'Rejected'].map((f) => (
            <button
              key={f}
              className={`btn btn-sm ${statusFilter === f ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setStatusFilter(f)}
            >
              {f === 'all' ? '📊 All' : f === 'Applied' ? '🟡 Applied' : f === 'Shortlisted' ? '🟢 Shortlisted' : '🔴 Rejected'}
              ({statusCounts[f]})
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {/* Company Filter */}
          <div style={{ flex: 1, minWidth: '180px' }}>
            <select
              className="form-select"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              style={{ padding: '9px 14px', fontSize: '0.85rem' }}
            >
              <option value="">All Companies</option>
              {companies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Date Sort */}
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setDateSort(dateSort === 'desc' ? 'asc' : 'desc')}
          >
            📅 {dateSort === 'desc' ? 'Newest First' : 'Oldest First'}
          </button>
        </div>
      </div>

      {/* Results Info */}
      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
        Showing {processedApps.length} of {applications.length} applications
      </p>

      {/* Table */}
      {processedApps.length > 0 ? (
        <div className="glass-card" style={{ padding: '24px', overflow: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Location</th>
                <th>Match %</th>
                <th>Applied Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {processedApps.map((app) => {
                const match = getMatchPercent(app);
                return (
                  <tr key={app._id}>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{app.jobId?.title || 'N/A'}</td>
                    <td>{app.jobId?.company || 'N/A'}</td>
                    <td>{app.jobId?.location || 'N/A'}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                          width: '50px', height: '5px', background: 'var(--border-color)',
                          borderRadius: '3px', overflow: 'hidden'
                        }}>
                          <div style={{
                            width: `${match}%`, height: '100%',
                            background: match >= 70 ? 'var(--accent-green)' :
                              match >= 40 ? 'var(--accent-amber)' : 'var(--accent-red)',
                            borderRadius: '3px'
                          }} />
                        </div>
                        <span style={{
                          fontSize: '0.82rem', fontWeight: 700,
                          color: match >= 70 ? 'var(--accent-green)' :
                            match >= 40 ? 'var(--accent-amber)' : 'var(--accent-red)'
                        }}>{match}%</span>
                      </div>
                    </td>
                    <td>{new Date(app.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>
                      <span className={`badge badge-${app.status.toLowerCase()}`}>{app.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state glass-card" style={{ padding: '60px 20px' }}>
          <HiOutlineDocumentText />
          <h3>No Applications Found</h3>
          <p>
            {statusFilter !== 'all' || companyFilter
              ? 'Try adjusting your filters.'
              : "You haven't applied to any jobs yet."
            }
          </p>
        </div>
      )}
    </div>
  );
}
