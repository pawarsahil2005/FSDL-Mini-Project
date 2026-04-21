import { Link } from 'react-router-dom';
import {
  HiOutlineLocationMarker, HiOutlineCurrencyRupee,
  HiOutlineClock, HiOutlineStar, HiOutlineLightningBolt
} from 'react-icons/hi';
import { HiStar } from 'react-icons/hi';

const TYPE_COLORS = {
  'full-time': { bg: '#EEF2FF', color: '#4F46E5', label: 'Full-Time' },
  'part-time': { bg: '#F0FDF4', color: '#059669', label: 'Part-Time' },
  'internship': { bg: '#FFF7ED', color: '#C2410C', label: 'Internship' },
  'remote': { bg: '#F0F9FF', color: '#0369A1', label: 'Remote' },
  'contract': { bg: '#FAF5FF', color: '#7C3AED', label: 'Contract' },
};

function getTypeStyle(type) {
  const key = (type || '').toLowerCase().replace(' ', '-');
  return TYPE_COLORS[key] || { bg: '#F3F4F6', color: '#374151', label: type || 'Full-Time' };
}

function isNewJob(createdAt) {
  if (!createdAt) return false;
  const diff = Date.now() - new Date(createdAt).getTime();
  return diff < 3 * 24 * 60 * 60 * 1000; // 3 days
}

export default function JobCard({ job, showApply = true, isSaved = false, onToggleSave }) {
  const typeStyle = getTypeStyle(job.type);
  const isNew = isNewJob(job.createdAt);

  return (
    <div className="job-card glass-card">
      {/* Top badges row */}
      <div className="job-top-row">
        <span className="job-type-badge" style={{ background: typeStyle.bg, color: typeStyle.color }}>
          {typeStyle.label}
        </span>
        <div className="job-top-right">
          {isNew && (
            <span className="job-new-badge">
              <HiOutlineLightningBolt />
              New
            </span>
          )}
          {onToggleSave && (
            <button
              className={`save-job-btn ${isSaved ? 'saved' : ''}`}
              onClick={(e) => { e.preventDefault(); onToggleSave(job._id); }}
              title={isSaved ? 'Remove from saved' : 'Save job'}
            >
              {isSaved ? <HiStar /> : <HiOutlineStar />}
            </button>
          )}
        </div>
      </div>

      {/* Company + Title */}
      <div className="job-card-header">
        <div className="company-initial" style={{ background: getCompanyGradient(job.company) }}>
          {job.company?.charAt(0)?.toUpperCase() || 'C'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 className="job-title">{job.title}</h3>
          <p className="job-company">{job.company}</p>
        </div>
      </div>

      {/* Meta */}
      <div className="job-meta">
        <span><HiOutlineLocationMarker /> {job.location || 'India'}</span>
        <span><HiOutlineCurrencyRupee /> {job.salary || 'Not Disclosed'}</span>
        <span><HiOutlineClock /> {job.experience || 'Any'}</span>
      </div>

      {/* Skills */}
      {job.skills && job.skills.length > 0 && (
        <div className="job-skills">
          {job.skills.slice(0, 4).map((skill, i) => (
            <span key={i} className="skill-tag">{skill}</span>
          ))}
          {job.skills.length > 4 && (
            <span className="skill-tag">+{job.skills.length - 4}</span>
          )}
        </div>
      )}

      {/* Footer */}
      {showApply && (
        <div className="job-card-footer">
          <Link to={`/jobs/${job._id}`} className="btn btn-primary btn-sm">
            View Details
          </Link>
          <span className="job-date">
            {new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          </span>
        </div>
      )}

      <style>{`
        .job-card {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          transition: transform 0.25s cubic-bezier(0.4,0,0.2,1), box-shadow 0.25s ease, border-color 0.25s ease;
          position: relative;
          overflow: hidden;
        }
        .job-card::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 3px;
          background: var(--gradient-button);
          opacity: 0;
          transition: opacity 0.25s ease;
          border-radius: 3px 0 0 3px;
        }
        .job-card:hover::before { opacity: 1; }
        .job-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 30px rgba(79,70,229,0.1), 0 4px 12px rgba(0,0,0,0.06);
          border-color: rgba(99,102,241,0.25);
        }
        .job-top-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .job-top-right {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .job-type-badge {
          display: inline-flex;
          align-items: center;
          padding: 3px 10px;
          font-size: 0.72rem;
          font-weight: 700;
          border-radius: 999px;
          letter-spacing: 0.03em;
          text-transform: uppercase;
        }
        .job-new-badge {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          padding: 3px 8px;
          font-size: 0.68rem;
          font-weight: 700;
          border-radius: 999px;
          background: linear-gradient(135deg, #F59E0B, #EF4444);
          color: white;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          animation: pulse 2s infinite;
        }
        .job-card-header {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .company-initial {
          width: 46px;
          height: 46px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.15rem;
          font-weight: 800;
          font-family: 'Poppins', sans-serif;
          color: white;
          flex-shrink: 0;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
        }
        .job-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.3;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .job-company {
          font-size: 0.83rem;
          color: var(--text-secondary);
          margin-top: 2px;
          font-weight: 500;
        }
        .job-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        .job-meta span {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.8rem;
          color: var(--text-muted);
          font-weight: 500;
        }
        .job-meta svg {
          font-size: 0.95rem;
          color: var(--accent-indigo);
          flex-shrink: 0;
        }
        .job-skills {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
        }
        .job-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 2px;
          padding-top: 14px;
          border-top: 1px solid var(--border-color);
        }
        .job-date {
          font-size: 0.76rem;
          color: var(--text-muted);
          font-weight: 500;
        }
        .save-job-btn {
          width: 34px;
          height: 34px;
          border-radius: var(--radius-sm);
          background: var(--bg-primary);
          border: 1px solid var(--border-color);
          color: var(--text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.05rem;
          transition: all 0.2s ease;
          flex-shrink: 0;
          cursor: pointer;
        }
        .save-job-btn:hover {
          border-color: #F59E0B;
          color: #F59E0B;
          background: rgba(245,158,11,0.06);
        }
        .save-job-btn.saved {
          border-color: #F59E0B;
          color: #F59E0B;
          background: rgba(245,158,11,0.08);
        }
      `}</style>
    </div>
  );
}

function getCompanyGradient(company) {
  const gradients = [
    'linear-gradient(135deg,#4F46E5,#7C3AED)',
    'linear-gradient(135deg,#059669,#0891B2)',
    'linear-gradient(135deg,#7C3AED,#BE185D)',
    'linear-gradient(135deg,#D97706,#DC2626)',
    'linear-gradient(135deg,#2563EB,#0891B2)',
    'linear-gradient(135deg,#DC2626,#EA580C)',
    'linear-gradient(135deg,#0891B2,#0E7490)',
    'linear-gradient(135deg,#BE185D,#9D174D)',
  ];
  if (!company) return gradients[0];
  let hash = 0;
  for (let i = 0; i < company.length; i++) hash = company.charCodeAt(i) + ((hash << 5) - hash);
  return gradients[Math.abs(hash) % gradients.length];
}
