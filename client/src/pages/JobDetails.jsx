import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiOutlineLocationMarker, HiOutlineCurrencyRupee, HiOutlineClock, HiOutlineCalendar, HiOutlineUser, HiOutlineUpload, HiOutlineArrowLeft, HiOutlineStar } from 'react-icons/hi';
import { HiStar } from 'react-icons/hi';

export default function JobDetails() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [resume, setResume] = useState(null);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    fetchJob();
    if (isAuthenticated && user?.role === 'student') {
      checkIfSaved();
    }
  }, [id]);

  const checkIfSaved = async () => {
    try {
      const res = await axios.get('/saved-jobs/ids');
      setIsSaved(res.data.includes(id));
    } catch (err) { console.error(err); }
  };

  const toggleSave = async () => {
    if (!isAuthenticated) { toast.error('Please login to save jobs.'); return; }
    try {
      if (isSaved) {
        await axios.delete(`/saved-jobs/${id}`);
        setIsSaved(false);
        toast.success('Job removed from saved!');
      } else {
        await axios.post('/saved-jobs', { jobId: id });
        setIsSaved(true);
        toast.success('Job saved! ⭐');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update.');
    }
  };

  const fetchJob = async () => {
    try {
      const res = await axios.get(`/jobs/${id}`);
      setJob(res.data);
    } catch (err) {
      toast.error('Job not found.');
      navigate('/jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to apply.');
      navigate('/login');
      return;
    }

    setApplying(true);
    try {
      const formData = new FormData();
      formData.append('jobId', id);
      if (resume) formData.append('resume', resume);

      await axios.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Application submitted successfully!');
      setShowApplyForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply.');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div style={{ paddingTop: '100px' }}><div className="spinner" /></div>;
  if (!job) return null;

  return (
    <div className="job-details-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <HiOutlineArrowLeft /> Back
        </button>

        <div className="job-detail-grid">
          {/* Main Content */}
          <div className="job-main glass-card animate-in">
            <div className="job-detail-header">
              <div className="company-avatar-lg">
                {job.company?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <h1>{job.title}</h1>
                <p className="detail-company">{job.company}</p>
              </div>
            </div>

            <div className="job-detail-meta">
              <span><HiOutlineLocationMarker /> {job.location}</span>
              <span><HiOutlineCurrencyRupee /> {job.salary || 'Not Disclosed'}</span>
              <span><HiOutlineClock /> {job.type}</span>
              <span><HiOutlineCalendar /> {new Date(job.createdAt).toLocaleDateString('en-IN')}</span>
              {job.postedBy && <span><HiOutlineUser /> Posted by {job.postedBy.name}</span>}
            </div>

            {job.skills?.length > 0 && (
              <div className="detail-section">
                <h3>Required Skills</h3>
                <div className="skills-wrap">
                  {job.skills.map((skill, i) => (
                    <span key={i} className="skill-tag">{skill}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="detail-section">
              <h3>Job Description</h3>
              <div className="job-description">
                {job.description?.split('\n').map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="job-sidebar">
            <div className="apply-card glass-card animate-in" style={{ animationDelay: '0.1s' }}>
              {!showApplyForm ? (
                <>
                  <h3>Interested in this job?</h3>
                  <p>Apply now and take the next step in your career.</p>
                  {user?.role === 'student' ? (
                    <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={() => setShowApplyForm(true)}>
                      Apply Now
                    </button>
                  ) : !isAuthenticated ? (
                    <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={() => navigate('/login')}>
                      Login to Apply
                    </button>
                  ) : (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Admin accounts cannot apply to jobs.</p>
                  )}
                  {isAuthenticated && user?.role === 'student' && (
                    <button
                      className={`btn ${isSaved ? 'btn-secondary' : 'btn-secondary'} btn-lg`}
                      style={{ width: '100%', marginTop: '10px' }}
                      onClick={toggleSave}
                    >
                      {isSaved ? <><HiStar style={{ color: 'var(--accent-amber)' }} /> Saved</> : <><HiOutlineStar /> Save Job</>}
                    </button>
                  )}
                </>
              ) : (
                <form onSubmit={handleApply}>
                  <h3>Upload Resume & Apply</h3>
                  <div className="upload-area">
                    <HiOutlineUpload />
                    <p>{resume ? resume.name : 'Click to upload resume (PDF/DOC)'}</p>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => setResume(e.target.files[0])}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                    <button type="submit" className="btn btn-primary" disabled={applying} style={{ flex: 1 }}>
                      {applying ? 'Submitting...' : 'Submit Application'}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => setShowApplyForm(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .job-details-page {
          padding-top: 90px;
          min-height: 100vh;
          padding-bottom: 60px;
        }
        .back-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: none;
          color: var(--text-secondary);
          font-size: 0.92rem;
          font-weight: 500;
          margin-bottom: 24px;
          transition: color var(--transition-fast);
        }
        .back-btn:hover {
          color: var(--text-primary);
        }
        .job-detail-grid {
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 24px;
          align-items: start;
        }
        .job-main {
          padding: 32px;
        }
        .job-detail-header {
          display: flex;
          align-items: center;
          gap: 18px;
          margin-bottom: 24px;
        }
        .company-avatar-lg {
          width: 64px;
          height: 64px;
          border-radius: var(--radius-lg);
          background: var(--gradient-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.6rem;
          font-weight: 800;
          color: white;
          flex-shrink: 0;
        }
        .job-detail-header h1 {
          font-size: 1.5rem;
          font-weight: 700;
        }
        .detail-company {
          color: var(--text-secondary);
          font-size: 1rem;
          margin-top: 4px;
        }
        .job-detail-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--border-color);
          margin-bottom: 28px;
        }
        .job-detail-meta span {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.9rem;
          color: var(--text-secondary);
        }
        .job-detail-meta svg {
          color: var(--accent-cyan);
        }
        .detail-section {
          margin-bottom: 28px;
        }
        .detail-section h3 {
          font-size: 1.05rem;
          font-weight: 700;
          margin-bottom: 14px;
        }
        .skills-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .job-description p {
          color: var(--text-secondary);
          line-height: 1.8;
          margin-bottom: 12px;
        }
        .apply-card {
          padding: 28px;
          position: sticky;
          top: 90px;
        }
        .apply-card h3 {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 8px;
        }
        .apply-card p {
          color: var(--text-secondary);
          font-size: 0.92rem;
          margin-bottom: 20px;
        }
        .upload-area {
          position: relative;
          border: 2px dashed var(--border-color);
          border-radius: var(--radius-md);
          padding: 30px;
          text-align: center;
          cursor: pointer;
          transition: border-color var(--transition-normal);
        }
        .upload-area:hover {
          border-color: var(--accent-blue);
        }
        .upload-area svg {
          font-size: 2rem;
          color: var(--text-muted);
          margin-bottom: 8px;
        }
        .upload-area p {
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-bottom: 0;
        }
        .upload-area input {
          position: absolute;
          inset: 0;
          opacity: 0;
          cursor: pointer;
        }
        @media (max-width: 900px) {
          .job-detail-grid {
            grid-template-columns: 1fr;
          }
          .apply-card {
            position: static;
          }
        }
      `}</style>
    </div>
  );
}
