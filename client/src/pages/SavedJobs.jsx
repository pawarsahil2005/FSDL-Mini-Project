import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  HiOutlineStar, HiOutlineLocationMarker, HiOutlineCurrencyRupee,
  HiOutlineClock, HiOutlineTrash, HiOutlineBriefcase
} from 'react-icons/hi';

export default function SavedJobs() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const fetchSavedJobs = async () => {
    try {
      const res = await axios.get('/saved-jobs');
      setSavedJobs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const unsaveJob = async (jobId) => {
    try {
      await axios.delete(`/saved-jobs/${jobId}`);
      toast.success('Job removed from saved!');
      setSavedJobs(prev => prev.filter(s => s.jobId?._id !== jobId));
    } catch (err) {
      toast.error('Failed to remove job.');
    }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <h1>⭐ Saved Jobs</h1>
        <p>{savedJobs.length} jobs saved for later</p>
      </div>

      {savedJobs.length > 0 ? (
        <div className="saved-jobs-grid">
          {savedJobs.map((saved) => {
            const job = saved.jobId;
            if (!job) return null;
            return (
              <div key={saved._id} className="glass-card saved-job-card animate-in">
                <div className="saved-job-top">
                  <div className="saved-job-avatar">
                    {job.company?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="saved-job-info">
                    <h3>{job.title}</h3>
                    <p className="saved-job-company">{job.company}</p>
                  </div>
                  <button
                    className="unsave-btn"
                    onClick={() => unsaveJob(job._id)}
                    title="Remove from saved"
                  >
                    <HiOutlineTrash />
                  </button>
                </div>

                <div className="saved-job-meta">
                  <span><HiOutlineLocationMarker /> {job.location || 'Remote'}</span>
                  <span><HiOutlineCurrencyRupee /> {job.salary || 'Not Disclosed'}</span>
                  <span><HiOutlineClock /> {job.type || 'Full-time'}</span>
                </div>

                {job.skills?.length > 0 && (
                  <div className="saved-job-skills">
                    {job.skills.slice(0, 4).map((skill, i) => (
                      <span key={i} className="skill-tag">{skill}</span>
                    ))}
                    {job.skills.length > 4 && (
                      <span className="skill-tag" style={{ opacity: 0.6 }}>+{job.skills.length - 4}</span>
                    )}
                  </div>
                )}

                <div className="saved-job-actions">
                  <Link to={`/jobs/${job._id}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                    View & Apply
                  </Link>
                  <span className="saved-date">
                    Saved {new Date(saved.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state glass-card" style={{ padding: '60px 20px' }}>
          <HiOutlineStar />
          <h3>No Saved Jobs</h3>
          <p>Browse jobs and click the ⭐ icon to save them for later.</p>
          <Link to="/jobs" className="btn btn-primary btn-sm" style={{ marginTop: '16px' }}>
            Browse Jobs
          </Link>
        </div>
      )}

      <style>{`
        .saved-jobs-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 16px;
        }
        .saved-job-card {
          padding: 22px;
        }
        .saved-job-top {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          margin-bottom: 16px;
        }
        .saved-job-avatar {
          width: 46px;
          height: 46px;
          border-radius: var(--radius-md);
          background: var(--gradient-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          font-weight: 800;
          color: white;
          flex-shrink: 0;
        }
        .saved-job-info {
          flex: 1;
          min-width: 0;
        }
        .saved-job-info h3 {
          font-size: 1rem;
          font-weight: 700;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .saved-job-company {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 2px;
        }
        .unsave-btn {
          width: 34px;
          height: 34px;
          border-radius: var(--radius-sm);
          background: var(--bg-primary);
          border: 1px solid var(--border-color);
          color: var(--text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1rem;
          transition: all var(--transition-fast);
          flex-shrink: 0;
        }
        .unsave-btn:hover {
          background: #fef2f2;
          color: var(--accent-red);
          border-color: #fecaca;
        }
        .saved-job-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 14px;
        }
        .saved-job-meta span {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 0.82rem;
          color: var(--text-muted);
        }
        .saved-job-meta svg {
          color: var(--accent-cyan);
          font-size: 0.9rem;
        }
        .saved-job-skills {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
          margin-bottom: 16px;
        }
        .saved-job-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          padding-top: 14px;
          border-top: 1px solid var(--border-color);
        }
        .saved-date {
          font-size: 0.78rem;
          color: var(--text-muted);
          white-space: nowrap;
        }
        @media (max-width: 768px) {
          .saved-jobs-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
