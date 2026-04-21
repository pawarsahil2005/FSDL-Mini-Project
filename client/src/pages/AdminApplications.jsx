import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  HiOutlineDocumentText, HiOutlineCheck, HiOutlineX,
  HiOutlineDownload, HiOutlineSearch, HiOutlineSortDescending,
  HiOutlineSortAscending, HiOutlineFilter, HiOutlineRefresh
} from 'react-icons/hi';

export default function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [statusFilter, setStatusFilter] = useState('all');
  const [skillSearch, setSkillSearch] = useState('');
  const [jobFilter, setJobFilter] = useState('all');
  const [sortByMatch, setSortByMatch] = useState('desc');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await axios.get('/applications');
      setApplications(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`/applications/${id}/status`, { status });
      toast.success(`Application ${status.toLowerCase()} successfully!`);
      fetchApplications();
    } catch (err) {
      toast.error('Failed to update status.');
    }
  };

  // ── Skill Matching Logic ──
  // Formula: match % = (matched skills / total required skills) * 100
  const getSkillMatch = (app) => {
    const userSkills = app.userId?.skills || [];
    const jobSkills = app.jobId?.skills || [];
    if (!userSkills.length || !jobSkills.length) return { percent: 0, matched: [], unmatched: jobSkills };

    const userSkillsLower = userSkills.map(s => s.toLowerCase().trim());
    const matchedSkills = [];
    const unmatchedSkills = [];

    jobSkills.forEach(skill => {
      const skillLower = skill.toLowerCase().trim();
      const isMatch = userSkillsLower.some(us =>
        us === skillLower || us.includes(skillLower) || skillLower.includes(us)
      );
      if (isMatch) {
        matchedSkills.push(skill);
      } else {
        unmatchedSkills.push(skill);
      }
    });

    const percent = Math.round((matchedSkills.length / jobSkills.length) * 100);
    return { percent, matched: matchedSkills, unmatched: unmatchedSkills };
  };

  // ── Filtered & Sorted Applications ──
  const processedApps = useMemo(() => {
    let result = [...applications];
    if (statusFilter !== 'all') result = result.filter(a => a.status === statusFilter);
    if (jobFilter !== 'all') result = result.filter(a => a.jobId?._id === jobFilter);
    if (skillSearch.trim()) {
      const searchTerms = skillSearch.toLowerCase().trim().split(',').map(s => s.trim()).filter(Boolean);
      result = result.filter(app => {
        const userSkills = (app.userId?.skills || []).map(s => s.toLowerCase());
        return searchTerms.some(term => userSkills.some(skill => skill.includes(term) || term.includes(skill)));
      });
    }
    if (sortByMatch !== 'none') {
      result.sort((a, b) => {
        const matchA = getSkillMatch(a).percent;
        const matchB = getSkillMatch(b).percent;
        return sortByMatch === 'desc' ? matchB - matchA : matchA - matchB;
      });
    }
    return result;
  }, [applications, statusFilter, skillSearch, jobFilter, sortByMatch]);

  // Unique job list for filter dropdown
  const uniqueJobs = useMemo(() => {
    const map = new Map();
    applications.forEach(a => { if (a.jobId) map.set(a.jobId._id, a.jobId); });
    return Array.from(map.values());
  }, [applications]);

  // Status counts
  const statusCounts = useMemo(() => ({
    all: applications.length,
    Applied: applications.filter(a => a.status === 'Applied').length,
    Shortlisted: applications.filter(a => a.status === 'Shortlisted').length,
    Rejected: applications.filter(a => a.status === 'Rejected').length,
  }), [applications]);


  const toggleSort = () => {
    const order = { none: 'desc', desc: 'asc', asc: 'none' };
    setSortByMatch(order[sortByMatch]);
  };

  const clearFilters = () => {
    setStatusFilter('all');
    setSkillSearch('');
    setSortByMatch('desc');
  };

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <h1>📋 Applications Management</h1>
        <p>{applications.length} total applications received</p>
      </div>

      {/* ── Filter Controls ── */}
      <div className="app-filters glass-card" style={{ padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <HiOutlineFilter style={{ color: 'var(--accent-blue)', fontSize: '1.1rem' }} />
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>Filters & Sorting</h3>
          <button
            onClick={clearFilters}
            className="btn btn-secondary btn-sm"
            style={{ marginLeft: 'auto', fontSize: '0.78rem' }}
          >
            <HiOutlineRefresh /> Reset
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '16px', alignItems: 'end' }}>
          {/* Skill Search */}
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label" style={{ fontSize: '0.82rem', marginBottom: '6px' }}>🔍 Filter by Skills</label>
            <div style={{ position: 'relative' }}>
              <HiOutlineSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '1rem' }} />
              <input type="text" className="form-input" placeholder="React, CSS, JavaScript..."
                value={skillSearch} onChange={(e) => setSkillSearch(e.target.value)}
                style={{ paddingLeft: '36px' }} />
            </div>
          </div>
          {/* Job Filter */}
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label" style={{ fontSize: '0.82rem', marginBottom: '6px' }}>💼 Filter by Job</label>
            <select className="form-select" value={jobFilter} onChange={e => setJobFilter(e.target.value)}>
              <option value="all">All Jobs</option>
              {uniqueJobs.map(j => <option key={j._id} value={j._id}>{j.title} — {j.company}</option>)}
            </select>
          </div>
          {/* Sort Button */}
          <button onClick={toggleSort}
            className={`btn ${sortByMatch !== 'none' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            title="Sort by Match %" style={{ height: '44px', whiteSpace: 'nowrap' }}>
            {sortByMatch === 'desc' ? <HiOutlineSortDescending /> : <HiOutlineSortAscending />}
            {sortByMatch === 'desc' ? 'Match ↓' : sortByMatch === 'asc' ? 'Match ↑' : 'Sort Match'}
          </button>
        </div>

        {/* Status Filter Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
          {['all', 'Applied', 'Shortlisted', 'Rejected'].map((f) => (
            <button
              key={f}
              className={`status-filter-btn ${statusFilter === f ? 'active' : ''} ${f !== 'all' ? `status-${f.toLowerCase()}` : ''}`}
              onClick={() => setStatusFilter(f)}
            >
              {f === 'all' ? '📊 All' : f === 'Applied' ? '📝 Applied' : f === 'Shortlisted' ? '✅ Shortlisted' : '❌ Rejected'}
              <span className="filter-count">{statusCounts[f]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Active Filters Summary ── */}
      {(skillSearch.trim() || statusFilter !== 'all' || sortByMatch !== 'none') && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px',
          fontSize: '0.85rem', color: 'var(--text-secondary)', flexWrap: 'wrap'
        }}>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Showing {processedApps.length} results</span>
          {skillSearch.trim() && (
            <span className="active-filter-tag">
              Skills: {skillSearch}
              <button onClick={() => setSkillSearch('')} style={{
                background: 'none', border: 'none', color: 'inherit', cursor: 'pointer',
                padding: '0 0 0 6px', fontSize: '0.9rem'
              }}>×</button>
            </span>
          )}
          {statusFilter !== 'all' && (
            <span className="active-filter-tag">
              Status: {statusFilter}
              <button onClick={() => setStatusFilter('all')} style={{
                background: 'none', border: 'none', color: 'inherit', cursor: 'pointer',
                padding: '0 0 0 6px', fontSize: '0.9rem'
              }}>×</button>
            </span>
          )}
          {sortByMatch !== 'none' && (
            <span className="active-filter-tag">
              Sorted: {sortByMatch === 'desc' ? 'Highest Match' : 'Lowest Match'}
            </span>
          )}
        </div>
      )}

      {/* ── Applications Table ── */}
      {processedApps.length > 0 ? (
        <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto', width: '100%' }}>
            <table className="data-table" style={{ minWidth: '960px', width: '100%', tableLayout: 'auto' }}>
              <thead>
                <tr>
                  <th style={{ width: '160px', minWidth: '140px' }}>Applicant</th>
                  <th style={{ width: '180px', minWidth: '160px' }}>Job</th>
                  <th style={{ width: '110px', minWidth: '100px' }}>Company</th>
                  <th style={{ width: '200px', minWidth: '180px' }}>Skills</th>
                  <th style={{ width: '130px', minWidth: '110px', cursor: 'pointer' }} onClick={toggleSort}>
                    Match {sortByMatch === 'desc' ? '↓' : sortByMatch === 'asc' ? '↑' : ''}
                  </th>
                  <th style={{ width: '90px', minWidth: '80px' }}>Resume</th>
                  <th style={{ width: '120px', minWidth: '110px' }}>Status</th>
                  <th style={{ width: '210px', minWidth: '200px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {processedApps.map((app) => {
                  const matchInfo = getSkillMatch(app);
                  return (
                    <tr key={app._id}>
                      {/* Applicant Name */}
                      <td title={app.userId?.name || 'N/A'} style={{
                        color: 'var(--text-primary)', fontWeight: 600,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                      }}>
                        {app.userId?.name || 'N/A'}
                      </td>

                      {/* Job Title */}
                      <td title={app.jobId?.title || 'N/A'} style={{
                        fontWeight: 500,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                      }}>
                        {app.jobId?.title || 'N/A'}
                      </td>

                      {/* Company */}
                      <td title={app.jobId?.company || 'N/A'} style={{
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                      }}>
                        {app.jobId?.company || 'N/A'}
                      </td>

                      {/* Applicant Skills — max 2 chips + count */}
                      <td style={{ whiteSpace: 'normal' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center' }}>
                          {(app.userId?.skills || []).length > 0 ? (
                            <>
                              {app.userId.skills.slice(0, 2).map((skill, i) => {
                                const isMatched = matchInfo.matched.some(m =>
                                  m.toLowerCase() === skill.toLowerCase() ||
                                  m.toLowerCase().includes(skill.toLowerCase()) ||
                                  skill.toLowerCase().includes(m.toLowerCase())
                                );
                                return (
                                  <span key={i} style={{
                                    padding: '3px 8px', borderRadius: '10px',
                                    fontSize: '0.72rem', fontWeight: 600,
                                    whiteSpace: 'nowrap',
                                    background: isMatched ? 'rgba(16,185,129,0.12)' : 'rgba(148,163,184,0.12)',
                                    color: isMatched ? 'var(--accent-green)' : 'var(--text-muted)',
                                    border: `1px solid ${isMatched ? 'rgba(16,185,129,0.3)' : 'rgba(148,163,184,0.2)'}`
                                  }}>{skill}</span>
                                );
                              })}
                              {app.userId.skills.length > 2 && (
                                <span style={{
                                  fontSize: '0.72rem', color: 'var(--text-muted)',
                                  background: 'rgba(148,163,184,0.1)', padding: '3px 6px',
                                  borderRadius: '8px', border: '1px solid rgba(148,163,184,0.2)'
                                }}>+{app.userId.skills.length - 2}</span>
                              )}
                            </>
                          ) : (
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontStyle: 'italic' }}>None</span>
                          )}
                        </div>
                      </td>

                      {/* Match % */}
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{
                              width: '64px', height: '6px', background: 'var(--border-color)',
                              borderRadius: '3px', overflow: 'hidden', flexShrink: 0
                            }}>
                              <div style={{
                                width: `${matchInfo.percent}%`, height: '100%',
                                background: matchInfo.percent >= 70 ? 'var(--accent-green)' :
                                  matchInfo.percent >= 40 ? 'var(--accent-amber)' : 'var(--accent-red)',
                                borderRadius: '3px', transition: 'width 0.5s'
                              }} />
                            </div>
                            <span style={{
                              fontSize: '0.88rem', fontWeight: 700,
                              color: matchInfo.percent >= 70 ? 'var(--accent-green)' :
                                matchInfo.percent >= 40 ? 'var(--accent-amber)' : 'var(--accent-red)'
                            }}>{matchInfo.percent}%</span>
                          </div>
                          <span style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>
                            {matchInfo.matched.length}/{(app.jobId?.skills || []).length} skills
                          </span>
                        </div>
                      </td>

                      {/* Resume */}
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {app.resume ? (
                          <a href={`http://localhost:5000/uploads/${app.resume}`}
                            target="_blank" rel="noreferrer"
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: '0.78rem', padding: '6px 12px' }}>
                            <HiOutlineDownload /> View
                          </a>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>—</span>
                        )}
                      </td>

                      {/* Status Badge */}
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className={`badge badge-${app.status.toLowerCase()}`}>{app.status}</span>
                      </td>

                      {/* Actions */}
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          {app.status !== 'Shortlisted' && (
                            <button className="btn btn-success btn-sm" title="Shortlist this candidate"
                              onClick={() => updateStatus(app._id, 'Shortlisted')}
                              style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
                              <HiOutlineCheck /> Shortlist
                            </button>
                          )}
                          {app.status !== 'Rejected' && (
                            <button className="btn btn-danger btn-sm" title="Reject this candidate"
                              onClick={() => updateStatus(app._id, 'Rejected')}
                              style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
                              <HiOutlineX /> Reject
                            </button>
                          )}
                          {(app.status === 'Shortlisted' || app.status === 'Rejected') && (
                            <button className="btn btn-secondary btn-sm" title="Reset to Applied"
                              onClick={() => updateStatus(app._id, 'Applied')}
                              style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
                              ↩ Reset
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="empty-state glass-card" style={{ padding: '60px 20px' }}>
          <HiOutlineDocumentText />
          <h3>No Applications Found</h3>
          <p>
            {skillSearch.trim() || statusFilter !== 'all'
              ? 'No applications match the current filters. Try adjusting your search.'
              : 'No applications have been submitted yet.'
            }
          </p>
          {(skillSearch.trim() || statusFilter !== 'all') && (
            <button className="btn btn-secondary" onClick={clearFilters} style={{ marginTop: '12px' }}>
              <HiOutlineRefresh /> Clear All Filters
            </button>
          )}
        </div>
      )}

      <style>{`
        .status-filter-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: var(--radius-md);
          font-size: 0.85rem;
          font-weight: 600;
          background: var(--bg-primary);
          border: 1.5px solid var(--border-color);
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .status-filter-btn:hover {
          border-color: var(--border-hover);
          background: var(--bg-secondary);
        }
        .status-filter-btn.active {
          border-color: var(--accent-blue);
          background: rgba(59,130,246,0.08);
          color: var(--accent-blue);
        }
        .status-filter-btn.active.status-applied {
          border-color: var(--accent-blue);
          background: rgba(59,130,246,0.08);
          color: var(--accent-blue);
        }
        .status-filter-btn.active.status-shortlisted {
          border-color: var(--accent-green);
          background: rgba(16,185,129,0.08);
          color: var(--accent-green);
        }
        .status-filter-btn.active.status-rejected {
          border-color: var(--accent-red);
          background: rgba(239,68,68,0.08);
          color: var(--accent-red);
        }
        .filter-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 22px;
          height: 22px;
          padding: 0 6px;
          border-radius: 11px;
          font-size: 0.75rem;
          font-weight: 700;
          background: rgba(148,163,184,0.15);
        }
        .status-filter-btn.active .filter-count {
          background: rgba(255,255,255,0.3);
        }
        .active-filter-tag {
          display: inline-flex;
          align-items: center;
          padding: 4px 10px;
          border-radius: 16px;
          font-size: 0.8rem;
          font-weight: 500;
          background: rgba(59,130,246,0.1);
          color: var(--accent-blue);
          border: 1px solid rgba(59,130,246,0.2);
        }
        .btn-success {
          background: var(--accent-green) !important;
          color: white !important;
          border: none !important;
        }
        .btn-success:hover {
          opacity: 0.9;
        }
        .btn-danger {
          background: var(--accent-red) !important;
          color: white !important;
          border: none !important;
        }
        .btn-danger:hover {
          opacity: 0.9;
        }
      `}</style>
    </div>
  );
}
