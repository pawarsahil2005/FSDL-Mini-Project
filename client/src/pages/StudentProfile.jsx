import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { HiOutlineX, HiOutlinePlus, HiOutlineUpload, HiOutlineDocumentText } from 'react-icons/hi';

const SKILL_SUGGESTIONS = [
  'React', 'Node.js', 'JavaScript', 'TypeScript', 'Python', 'Java', 'C++',
  'HTML', 'CSS', 'MongoDB', 'MySQL', 'PostgreSQL', 'Express.js', 'Django',
  'Flask', 'Spring Boot', 'Angular', 'Vue.js', 'Next.js', 'Docker',
  'Git', 'AWS', 'Azure', 'Firebase', 'REST API', 'GraphQL',
  'Machine Learning', 'Data Science', 'TensorFlow', 'Pandas',
  'Redux', 'Tailwind CSS', 'Bootstrap', 'PHP', 'Laravel', 'Kotlin',
  'Swift', 'Flutter', 'React Native', 'Linux', 'CI/CD'
];

export default function StudentProfile() {
  const [form, setForm] = useState({
    name: '', phone: '', bio: '',
    education: '', experience: ''
  });
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [currentResume, setCurrentResume] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/me');
      const u = res.data;
      setForm({
        name: u.name || '',
        phone: u.phone || '',
        bio: u.bio || '',
        education: u.education || '',
        experience: u.experience || ''
      });
      setSkills(u.skills || []);
      setCurrentResume(u.resume || '');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addSkill = (skill) => {
    const trimmed = skill.trim();
    if (trimmed && !skills.some(s => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkills([...skills, trimmed]);
    }
    setSkillInput('');
    setShowSuggestions(false);
  };

  const removeSkill = (index) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (skillInput.trim()) addSkill(skillInput);
    }
    if (e.key === 'Backspace' && !skillInput && skills.length > 0) {
      removeSkill(skills.length - 1);
    }
  };

  const filteredSuggestions = skillInput.trim()
    ? SKILL_SUGGESTIONS.filter(s =>
        s.toLowerCase().includes(skillInput.toLowerCase()) &&
        !skills.some(existing => existing.toLowerCase() === s.toLowerCase())
      ).slice(0, 6)
    : [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // 1. Save text-based profile fields
      await axios.put('/profile', {
        name: form.name,
        phone: form.phone,
        bio: form.bio,
        skills,
        education: form.education,
        experience: form.experience
      });

      // 2. If a new resume file was selected, upload it separately
      if (resumeFile) {
        const formData = new FormData();
        formData.append('resume', resumeFile);
        await axios.post('/profile/resume', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setCurrentResume(resumeFile.name);
        setResumeFile(null);
      }

      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <h1>👤 My Profile</h1>
        <p>Update your personal information, skills, and resume</p>
      </div>

      <div className="profile-grid">
        {/* Main Form */}
        <div className="glass-card profile-form-card">
          <form onSubmit={handleSubmit}>
            {/* Basic Info */}
            <div className="profile-section-title">📝 Basic Information</div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Enter phone number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea
                className="form-input"
                rows={3}
                placeholder="Tell us about yourself..."
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Smart Skill Input */}
            <div className="profile-section-title">🧠 Skills</div>
            <div className="form-group">
              <label className="form-label">Your Skills (press Enter or comma to add)</label>
              <div className="skill-input-container">
                <div className="skill-tags-wrap">
                  {skills.map((skill, i) => (
                    <span key={i} className="skill-chip">
                      {skill}
                      <button type="button" onClick={() => removeSkill(i)} className="skill-chip-remove">
                        <HiOutlineX />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    className="skill-inline-input"
                    placeholder={skills.length === 0 ? 'Type a skill...' : ''}
                    value={skillInput}
                    onChange={(e) => {
                      setSkillInput(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onKeyDown={handleSkillKeyDown}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  />
                </div>

                {/* Suggestions Dropdown */}
                {showSuggestions && filteredSuggestions.length > 0 && (
                  <div className="skill-suggestions">
                    {filteredSuggestions.map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        className="suggestion-item"
                        onMouseDown={() => addSkill(s)}
                      >
                        <HiOutlinePlus style={{ fontSize: '0.8rem' }} /> {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                {skills.length} skills added • These are used for skill matching with jobs
              </p>
            </div>

            {/* Quick Add Popular Skills */}
            {skills.length < 5 && (
              <div style={{ marginBottom: '20px' }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Quick add:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {SKILL_SUGGESTIONS.filter(s => !skills.some(sk => sk.toLowerCase() === s.toLowerCase()))
                    .slice(0, 10)
                    .map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        className="quick-add-btn"
                        onClick={() => addSkill(s)}
                      >
                        + {s}
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* Education & Experience */}
            <div className="profile-section-title">🎓 Education & Experience</div>
            <div className="form-group">
              <label className="form-label">Education</label>
              <textarea
                className="form-input"
                rows={3}
                placeholder="e.g., B.Tech in Computer Science from XYZ University (2022-2026)"
                value={form.education}
                onChange={(e) => setForm({ ...form, education: e.target.value })}
                style={{ resize: 'vertical' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Experience</label>
              <textarea
                className="form-input"
                rows={3}
                placeholder="e.g., Intern at ABC Company (June 2025 - Aug 2025)"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Resume */}
            <div className="profile-section-title">📎 Resume</div>
            <div className="form-group">
              <div className="resume-upload-area">
                <HiOutlineUpload style={{ fontSize: '1.5rem', color: 'var(--text-muted)' }} />
                <p>{resumeFile ? resumeFile.name : 'Click to upload resume (PDF/DOC)'}</p>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setResumeFile(e.target.files[0])}
                />
              </div>
              {currentResume && (
                <a
                  href={`http://localhost:5000/uploads/${currentResume}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                    marginTop: '10px', fontSize: '0.82rem', color: 'var(--accent-blue)',
                    fontWeight: 500
                  }}
                >
                  <HiOutlineDocumentText /> View Current Resume
                </a>
              )}
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving} style={{ width: '100%' }}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Preview Card */}
        <div className="glass-card profile-preview-card" style={{ alignSelf: 'start', position: 'sticky', top: '24px' }}>
          <div className="preview-avatar">
            {form.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <h3 className="preview-name">{form.name || 'Your Name'}</h3>
          <p className="preview-bio">{form.bio || 'No bio yet'}</p>
          {form.phone && (
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '6px' }}>📱 {form.phone}</p>
          )}

          <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '18px', paddingTop: '18px' }}>
            <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '10px' }}>Skills</p>
            {skills.length > 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                {skills.map((s, i) => (
                  <span key={i} className="skill-tag">{s}</span>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No skills added</p>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .profile-grid {
          display: grid;
          grid-template-columns: 1fr 300px;
          gap: 24px;
          align-items: start;
        }
        .profile-form-card {
          padding: 32px;
        }
        .profile-section-title {
          font-size: 0.92rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 16px;
          padding-bottom: 10px;
          border-bottom: 1px solid var(--border-color);
          margin-top: 10px;
        }
        .profile-section-title:first-child {
          margin-top: 0;
        }
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        /* Skill Input System */
        .skill-input-container {
          position: relative;
        }
        .skill-tags-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          padding: 10px 12px;
          background: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          min-height: 48px;
          transition: border-color var(--transition-normal);
          cursor: text;
        }
        .skill-tags-wrap:focus-within {
          border-color: var(--accent-blue);
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
          background: #fff;
        }
        .skill-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: 16px;
          font-size: 0.82rem;
          font-weight: 600;
          background: #eff6ff;
          color: var(--accent-blue);
          border: 1px solid #bfdbfe;
          animation: fadeIn 0.15s ease;
        }
        .skill-chip-remove {
          display: flex;
          align-items: center;
          background: none;
          border: none;
          color: var(--accent-blue);
          font-size: 0.8rem;
          padding: 0;
          cursor: pointer;
          opacity: 0.6;
        }
        .skill-chip-remove:hover {
          opacity: 1;
          color: var(--accent-red);
        }
        .skill-inline-input {
          flex: 1;
          min-width: 100px;
          border: none;
          background: none;
          padding: 4px 0;
          font-size: 0.88rem;
          color: var(--text-primary);
          outline: none;
        }
        .skill-inline-input::placeholder {
          color: var(--text-muted);
        }
        .skill-suggestions {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: #fff;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          box-shadow: var(--shadow-md);
          z-index: 10;
          margin-top: 4px;
          padding: 4px;
          animation: slideUp 0.15s ease;
        }
        .suggestion-item {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          padding: 10px 14px;
          background: none;
          border: none;
          border-radius: var(--radius-sm);
          font-size: 0.88rem;
          color: var(--text-primary);
          cursor: pointer;
          transition: background var(--transition-fast);
          text-align: left;
        }
        .suggestion-item:hover {
          background: var(--bg-primary);
          color: var(--accent-blue);
        }
        .quick-add-btn {
          padding: 4px 12px;
          border-radius: 14px;
          font-size: 0.76rem;
          font-weight: 500;
          background: var(--bg-primary);
          border: 1px dashed var(--border-color);
          color: var(--text-muted);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .quick-add-btn:hover {
          border-color: var(--accent-blue);
          color: var(--accent-blue);
          background: #eff6ff;
        }

        /* Resume */
        .resume-upload-area {
          position: relative;
          border: 2px dashed var(--border-color);
          border-radius: var(--radius-md);
          padding: 24px;
          text-align: center;
          cursor: pointer;
          transition: border-color var(--transition-normal);
        }
        .resume-upload-area:hover {
          border-color: var(--accent-blue);
        }
        .resume-upload-area p {
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-top: 6px;
        }
        .resume-upload-area input {
          position: absolute;
          inset: 0;
          opacity: 0;
          cursor: pointer;
        }

        /* Preview Card */
        .profile-preview-card {
          padding: 28px;
          text-align: center;
        }
        .preview-avatar {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: var(--gradient-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.8rem;
          font-weight: 800;
          color: white;
          margin: 0 auto 14px;
        }
        .preview-name {
          font-size: 1.1rem;
          font-weight: 700;
        }
        .preview-bio {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 4px;
          line-height: 1.5;
        }

        @media (max-width: 900px) {
          .profile-grid {
            grid-template-columns: 1fr;
          }
          .profile-preview-card {
            position: static !important;
          }
          .form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
