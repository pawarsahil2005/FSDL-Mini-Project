import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  HiOutlineArrowRight, HiOutlineBriefcase,
  HiOutlineMail, HiOutlineLockClosed, HiOutlineUser,
  HiOutlineEye, HiOutlineEyeOff, HiOutlineCheckCircle, HiOutlineXCircle
} from 'react-icons/hi';

const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
function validateEmail(email) {
  if (!email) return 'Email is required.';
  if (!email.includes('@')) return 'Email must contain @.';
  if (!emailRegex.test(email)) return 'Enter a valid email (e.g. user@example.com).';
  return null;
}
function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 6) return 'Minimum 6 characters required.';
  if (!/[A-Z]/.test(password)) return 'Must include at least 1 uppercase letter.';
  if (!/[0-9]/.test(password)) return 'Must include at least 1 number.';
  return null;
}

function PasswordRule({ met, text }) {
  return (
    <span className={`pw-rule ${met ? 'met' : ''}`}>
      {met ? <HiOutlineCheckCircle /> : <HiOutlineXCircle />}
      {text}
    </span>
  );
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const pw = form.password;
  const pwRules = { length: pw.length >= 6, upper: /[A-Z]/.test(pw), number: /[0-9]/.test(pw) };
  const pwStrength = Object.values(pwRules).filter(Boolean).length;
  const strengthColors = ['#EF4444', '#F59E0B', '#10B981'];
  const strengthLabels = ['Weak', 'Medium', 'Strong'];

  const validate = () => ({
    name: form.name.trim() ? null : 'Full name is required.',
    email: validateEmail(form.email),
    password: validatePassword(form.password),
  });

  const handleBlur = (field) => {
    setTouched(p => ({ ...p, [field]: true }));
    const errs = validate();
    setErrors(p => ({ ...p, [field]: errs[field] }));
  };

  const handleChange = (field, value) => {
    setForm(p => ({ ...p, [field]: value }));
    if (touched[field]) {
      const errs = validate();
      setErrors(p => ({ ...p, [field]: errs[field] }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    setTouched({ name: true, email: true, password: true });
    if (Object.values(errs).some(Boolean)) return;
    setLoading(true);
    try {
      const user = await register(form.name, form.email, form.password, 'student');
      toast.success(`Welcome, ${user.name}! Your account is ready.`);
      navigate('/student');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-center-page">
      <div className="auth-card animate-in">

        {/* Logo */}
        <div className="auth-logo-wrap">
          <div className="auth-logo-icon"><HiOutlineBriefcase /></div>
          <span className="auth-logo-text">JobNest</span>
        </div>

        {/* Header */}
        <div className="auth-form-header">
          <div className="auth-badge-pill">Job Seeker Account</div>
          <h2>Create Account</h2>
          <p>Join us and start your career journey</p>
        </div>

        <form onSubmit={handleSubmit} autoComplete="off" noValidate>
          {/* Name */}
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div className="input-icon-wrap">
              <HiOutlineUser className="input-icon" />
              <input
                type="text"
                className={`form-input input-with-icon ${touched.name && errors.name ? 'input-error' : touched.name && !errors.name ? 'input-ok' : ''}`}
                placeholder="Your full name"
                value={form.name}
                autoComplete="off"
                onChange={(e) => handleChange('name', e.target.value)}
                onBlur={() => handleBlur('name')}
              />
            </div>
            {touched.name && errors.name && <p className="field-error">{errors.name}</p>}
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-icon-wrap">
              <HiOutlineMail className="input-icon" />
              <input
                type="email"
                className={`form-input input-with-icon ${touched.email && errors.email ? 'input-error' : touched.email && !errors.email ? 'input-ok' : ''}`}
                placeholder="you@example.com"
                value={form.email}
                autoComplete="off"
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
              />
            </div>
            {touched.email && errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-icon-wrap">
              <HiOutlineLockClosed className="input-icon" />
              <input
                type={showPass ? 'text' : 'password'}
                className={`form-input input-with-icon input-with-icon-right ${touched.password && errors.password ? 'input-error' : touched.password && !errors.password ? 'input-ok' : ''}`}
                placeholder="Min 6 chars, 1 uppercase, 1 number"
                value={form.password}
                autoComplete="new-password"
                onChange={(e) => handleChange('password', e.target.value)}
                onBlur={() => handleBlur('password')}
              />
              <button type="button" className="input-icon-right" onClick={() => setShowPass(!showPass)}>
                {showPass ? <HiOutlineEyeOff /> : <HiOutlineEye />}
              </button>
            </div>

            {pw.length > 0 && (
              <div className="pw-strength-wrap">
                <div className="pw-strength-bar">
                  {[0,1,2].map(i => (
                    <div key={i} className="pw-strength-seg" style={{ background: i < pwStrength ? strengthColors[pwStrength-1] : '#E5E7EB' }} />
                  ))}
                </div>
                <span className="pw-strength-label" style={{ color: pwStrength > 0 ? strengthColors[pwStrength-1] : '#9CA3AF' }}>
                  {pwStrength > 0 ? strengthLabels[pwStrength-1] : ''}
                </span>
              </div>
            )}

            {pw.length > 0 && (
              <div className="pw-rules-grid">
                <PasswordRule met={pwRules.length} text="6+ chars" />
                <PasswordRule met={pwRules.upper} text="Uppercase" />
                <PasswordRule met={pwRules.number} text="Number" />
              </div>
            )}
            {touched.password && errors.password && <p className="field-error">{errors.password}</p>}
          </div>

          <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
            {loading ? <span className="auth-spinner" /> : null}
            {loading ? 'Creating Account...' : 'Create Account'}
            {!loading && <HiOutlineArrowRight />}
          </button>
        </form>

        <p className="auth-footer-text">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>

      <style>{`
        .auth-center-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 80px 20px 40px;
          background: linear-gradient(160deg, #F0F4FF 0%, #F9FAFB 50%, #F0F9FF 100%);
        }
        .auth-card {
          width: 100%;
          max-width: 460px;
          background: #fff;
          border: 1px solid var(--border-color);
          border-radius: 24px;
          padding: 40px;
          box-shadow: 0 8px 40px rgba(79,70,229,0.1), 0 2px 12px rgba(0,0,0,0.05);
        }
        .auth-logo-wrap {
          display: flex; align-items: center;
          justify-content: center;
          gap: 10px; margin-bottom: 24px;
        }
        .auth-logo-icon {
          width: 40px; height: 40px;
          background: linear-gradient(135deg,#4F46E5,#2563EB);
          border-radius: 11px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.2rem; color: white;
          box-shadow: 0 4px 12px rgba(79,70,229,0.35);
        }
        .auth-logo-text {
          font-family: 'Poppins', sans-serif;
          font-size: 1.25rem; font-weight: 700;
          background: linear-gradient(135deg,#1E3A8A,#4F46E5);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .auth-form-header { margin-bottom: 24px; text-align: center; }
        .auth-badge-pill {
          display: inline-block; margin-bottom: 10px;
          background: #EEF2FF; color: var(--accent-indigo);
          font-size: 0.72rem; font-weight: 700;
          letter-spacing: 0.06em; text-transform: uppercase;
          padding: 4px 12px; border-radius: 999px;
          border: 1px solid #E0E7FF;
        }
        .auth-form-header h2 {
          font-family: 'Poppins', sans-serif;
          font-size: 1.7rem; font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 6px; letter-spacing: -0.02em;
        }
        .auth-form-header p { color: var(--text-secondary); font-size: 0.92rem; }
        .input-icon-wrap { position: relative; }
        .input-icon {
          position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
          color: var(--text-muted); font-size: 1rem; pointer-events: none;
        }
        .input-icon-right {
          position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
          color: var(--text-muted); font-size: 1rem;
          background: none; border: none; cursor: pointer;
          padding: 4px; border-radius: 6px;
          display: flex; align-items: center; transition: color 0.15s ease;
        }
        .input-icon-right:hover { color: var(--accent-indigo); }
        .input-with-icon { padding-left: 42px; }
        .input-with-icon-right { padding-right: 42px; }
        .pw-strength-wrap {
          display: flex; align-items: center; gap: 10px; margin-top: 8px;
        }
        .pw-strength-bar { display: flex; gap: 4px; flex: 1; }
        .pw-strength-seg {
          height: 4px; flex: 1; border-radius: 4px; transition: background 0.3s ease;
        }
        .pw-strength-label {
          font-size: 0.75rem; font-weight: 700; letter-spacing: 0.03em;
          white-space: nowrap; transition: color 0.3s ease;
        }
        .pw-rules-grid {
          display: flex; gap: 12px; margin-top: 8px; flex-wrap: wrap;
        }
        .pw-rule {
          display: flex; align-items: center; gap: 4px;
          font-size: 0.77rem; color: var(--text-muted); transition: color 0.2s ease;
        }
        .pw-rule svg { font-size: 0.9rem; }
        .pw-rule.met { color: #10B981; }
        .auth-submit {
          width: 100%; margin-top: 8px; font-size: 0.95rem;
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .auth-spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: white; border-radius: 50%;
          animation: spin 0.7s linear infinite; display: inline-block;
        }
        .auth-footer-text {
          text-align: center; margin-top: 20px;
          font-size: 0.88rem; color: var(--text-secondary);
        }
        .auth-footer-text a { color: var(--accent-indigo); font-weight: 600; }
        .auth-footer-text a:hover { text-decoration: underline; }
      `}</style>
    </div>
  );
}
