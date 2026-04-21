import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import JobCard from '../components/JobCard';
import { HiOutlineSearch, HiOutlineLocationMarker, HiOutlineFilter, HiOutlineX } from 'react-icons/hi';

export default function Jobs() {
  const { user, isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const [allJobs, setAllJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [type, setType] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [savedIds, setSavedIds] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchJobs();
    if (isAuthenticated && user?.role === 'student') {
      fetchSavedIds();
    }
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/jobs');
      setAllJobs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedIds = async () => {
    try {
      const res = await axios.get('/saved-jobs/ids');
      setSavedIds(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleSave = async (jobId) => {
    if (!isAuthenticated) {
      toast.error('Please login to save jobs.');
      return;
    }
    try {
      if (savedIds.includes(jobId)) {
        await axios.delete(`/saved-jobs/${jobId}`);
        setSavedIds(prev => prev.filter(id => id !== jobId));
        toast.success('Job removed from saved!');
      } else {
        await axios.post('/saved-jobs', { jobId });
        setSavedIds(prev => [...prev, jobId]);
        toast.success('Job saved! ⭐');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update.');
    }
  };

  // ── Client-side filtering ─────────────────────────────────────────────────
  const jobs = useMemo(() => {
    let result = [...allJobs];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(j =>
        j.title?.toLowerCase().includes(q) ||
        j.company?.toLowerCase().includes(q) ||
        (j.skills || []).some(s => s.toLowerCase().includes(q))
      );
    }

    if (location.trim()) {
      const q = location.toLowerCase();
      result = result.filter(j => j.location?.toLowerCase().includes(q));
    }

    if (type) {
      result = result.filter(j => j.type === type);
    }

    if (skillFilter.trim()) {
      const q = skillFilter.toLowerCase();
      result = result.filter(j =>
        (j.skills || []).some(s => s.toLowerCase().includes(q))
      );
    }

    return result;
  }, [allJobs, search, location, type, skillFilter]);

  const clearFilters = () => {
    setSearch('');
    setLocation('');
    setType('');
    setSkillFilter('');
  };

  const hasFilters = search || location || type || skillFilter;

  return (
    <div className="jobs-page">
      <div className="container">
        <div className="page-header">
          <h1>Browse Jobs</h1>
          <p>Find the perfect opportunity for your career</p>
        </div>

        {/* Main search bar */}
        <div className="filters-bar glass-card">
          <div className="filter-form">
            <div className="filter-field">
              <HiOutlineSearch />
              <input
                type="text"
                placeholder="Search job title, company or skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="filter-field">
              <HiOutlineLocationMarker />
              <input
                type="text"
                placeholder="Location..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <div className="filter-field filter-select">
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="">All Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            <button
              type="button"
              className={`btn btn-secondary ${showFilters ? 'active-filter-btn' : ''}`}
              onClick={() => setShowFilters(!showFilters)}
              title="More filters"
            >
              <HiOutlineFilter /> Filters
            </button>
          </div>

          {/* Advanced filters */}
          {showFilters && (
            <div className="advanced-filters">
              <div className="filter-field" style={{ maxWidth: '280px' }}>
                <HiOutlineSearch />
                <input
                  type="text"
                  placeholder="Filter by skill (e.g. React, Python)..."
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        {/* Active filter chips + result count */}
        <div className="results-header">
          <p className="results-count">
            <strong>{jobs.length}</strong> job{jobs.length !== 1 ? 's' : ''} found
            {allJobs.length !== jobs.length && ` (of ${allJobs.length})`}
          </p>
          {hasFilters && (
            <button className="btn btn-secondary btn-sm clear-btn" onClick={clearFilters}>
              <HiOutlineX /> Clear filters
            </button>
          )}
        </div>

        {/* Results */}
        <div className="jobs-results">
          {loading ? (
            <div className="spinner" />
          ) : jobs.length > 0 ? (
            <div className="jobs-list">
              {jobs.map((job, i) => (
                <div key={job._id} className="animate-in" style={{ animationDelay: `${i * 0.05}s` }}>
                  <JobCard
                    job={job}
                    isSaved={savedIds.includes(job._id)}
                    onToggleSave={isAuthenticated && user?.role === 'student' ? toggleSave : undefined}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state glass-card" style={{ padding: '50px 20px' }}>
              <h3>No Jobs Found</h3>
              <p>Try adjusting or clearing your filters</p>
              {hasFilters && (
                <button className="btn btn-primary btn-sm" style={{ marginTop: '14px' }} onClick={clearFilters}>
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .jobs-page {
          padding-top: 64px;
          min-height: 100vh;
          padding-bottom: 48px;
        }
        .filters-bar {
          padding: 16px 20px;
          margin-bottom: 12px;
        }
        .filter-form {
          display: flex;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
        }
        .advanced-filters {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid var(--border-color);
        }
        .filter-field {
          flex: 1;
          min-width: 160px;
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 0 12px;
          transition: border-color var(--transition-fast);
        }
        .filter-field:focus-within {
          border-color: var(--accent-blue);
        }
        .filter-field svg {
          color: var(--text-muted);
          font-size: 1rem;
          flex-shrink: 0;
        }
        .filter-field input,
        .filter-field select {
          width: 100%;
          padding: 10px 0;
          background: none;
          border: none;
          color: var(--text-primary);
          font-size: 0.88rem;
        }
        .filter-field select { appearance: none; }
        .filter-field select option { background: #fff; }
        .filter-select { max-width: 180px; }
        .active-filter-btn {
          border-color: var(--accent-blue) !important;
          color: var(--accent-blue) !important;
        }
        .results-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }
        .results-count {
          font-size: 0.85rem;
          color: var(--text-muted);
          font-weight: 500;
        }
        .clear-btn {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 0.82rem;
        }
        .jobs-list {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 16px;
        }
        @media (max-width: 768px) {
          .filter-form { flex-direction: column; }
          .filter-field, .filter-select { width: 100%; max-width: none; }
          .jobs-list { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
