import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineX, HiOutlineBriefcase } from 'react-icons/hi';

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editJob, setEditJob] = useState(null);
  const [form, setForm] = useState({
    title: '', company: '', location: '', salary: '',
    type: 'Full-time', skills: '', description: ''
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await axios.get('/jobs');
      setJobs(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openNew = () => {
    setEditJob(null);
    setForm({ title: '', company: '', location: '', salary: '', type: 'Full-time', skills: '', description: '' });
    setShowModal(true);
  };

  const openEdit = (job) => {
    setEditJob(job);
    setForm({
      title: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary || '',
      type: job.type || 'Full-time',
      skills: (job.skills || []).join(', '),
      description: job.description || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editJob) {
        await axios.put(`/jobs/${editJob._id}`, form);
        toast.success('Job updated!');
      } else {
        await axios.post('/jobs', form);
        toast.success('Job posted!');
      }
      setShowModal(false);
      fetchJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    try {
      await axios.delete(`/jobs/${id}`);
      toast.success('Job deleted!');
      fetchJobs();
    } catch (err) {
      toast.error('Failed to delete job.');
    }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1>Manage Jobs</h1>
          <p>{jobs.length} total jobs posted</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>
          <HiOutlinePlus /> Post New Job
        </button>
      </div>

      {jobs.length > 0 ? (
        <div className="glass-card" style={{ padding: '24px', overflow: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Company</th>
                <th>Location</th>
                <th>Type</th>
                <th>Salary</th>
                <th>Posted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job._id}>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{job.title}</td>
                  <td>{job.company}</td>
                  <td>{job.location}</td>
                  <td><span className="badge badge-applied">{job.type}</span></td>
                  <td>{job.salary || 'N/A'}</td>
                  <td>{new Date(job.createdAt).toLocaleDateString('en-IN')}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(job)}>
                        <HiOutlinePencil />
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(job._id)}>
                        <HiOutlineTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state glass-card" style={{ padding: '60px 20px' }}>
          <HiOutlineBriefcase />
          <h3>No Jobs Posted Yet</h3>
          <p>Create your first job listing to get started.</p>
        </div>
      )}

      {/* Job Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editJob ? 'Edit Job' : 'Post New Job'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><HiOutlineX /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Job Title *</label>
                <input className="form-input" required value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Frontend Developer" />
              </div>
              <div className="form-group">
                <label className="form-label">Company *</label>
                <input className="form-input" required value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="e.g. TCS" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Location *</label>
                  <input className="form-input" required value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Pune" />
                </div>
                <div className="form-group">
                  <label className="form-label">Salary</label>
                  <input className="form-input" value={form.salary}
                    onChange={(e) => setForm({ ...form, salary: e.target.value })} placeholder="e.g. ₹6-8 LPA" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Job Type</label>
                <select className="form-select" value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Internship</option>
                  <option>Contract</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Skills (comma-separated)</label>
                <input className="form-input" value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="React, Node.js, MongoDB" />
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="form-input" required rows={4} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Job description..." style={{ resize: 'vertical' }} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                {editJob ? 'Update Job' : 'Post Job'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
