import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  HiOutlineArrowRight, HiOutlineBriefcase,
  HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff
} from 'react-icons/hi';

const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
function validateEmail(email) {
  if (!email) return 'Email is required.';
  if (!email.includes('@')) return 'Email must contain @.';
  if (!emailRegex.test(email)) return 'Enter a valid email (e.g. user@example.com).';
  return null;
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const validate = () => ({
    email: validateEmail(form.email),
    password: form.password ? null : 'Password is required.',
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
    setTouched({ email: true, password: true });
    if (Object.values(errs).some(Boolean)) return;
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      setForm({ email: '', password: '' });
      navigate(user.role === 'admin' ? '/admin' : '/student');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Check your credentials.');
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
          <h2>Welcome back</h2>
          <p>Sign in to continue your journey</p>
        </div>

        <form onSubmit={handleSubmit} autoComplete="off" noValidate>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-icon-wrap">
              <HiOutlineMail className="input-icon" />
              <input
                id="login-email"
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

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-icon-wrap">
              <HiOutlineLockClosed className="input-icon" />
              <input
                id="login-password"
                type={showPass ? 'text' : 'password'}
                className={`form-input input-with-icon input-with-icon-right ${touched.password && errors.password ? 'input-error' : ''}`}
                placeholder="Enter your password"
                value={form.password}
                autoComplete="new-password"
                onChange={(e) => handleChange('password', e.target.value)}
                onBlur={() => handleBlur('password')}
              />
              <button type="button" className="input-icon-right" onClick={() => setShowPass(!showPass)}>
                {showPass ? <HiOutlineEyeOff /> : <HiOutlineEye />}
              </button>
            </div>
            {touched.password && errors.password && <p className="field-error">{errors.password}</p>}
          </div>

          <button id="login-submit" type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
            {loading ? <span className="auth-spinner" /> : null}
            {loading ? 'Signing in...' : 'Sign In'}
            {!loading && <HiOutlineArrowRight />}
          </button>
        </form>

        <p className="auth-footer-text">
          Don&apos;t have an account?{' '}
          <Link to="/register">Create one free</Link>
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
          max-width: 440px;
          background: #fff;
          border: 1px solid var(--border-color);
          border-radius: 24px;
          padding: 40px;
          box-shadow: 0 8px 40px rgba(79,70,229,0.1), 0 2px 12px rgba(0,0,0,0.05);
        }
        .auth-logo-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-bottom: 28px;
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
        .auth-form-header {
          margin-bottom: 28px;
          text-align: center;
        }
        .auth-form-header h2 {
          font-family: 'Poppins', sans-serif;
          font-size: 1.75rem; font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 6px; letter-spacing: -0.02em;
        }
        .auth-form-header p {
          color: var(--text-secondary); font-size: 0.92rem;
        }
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
          display: flex; align-items: center;
          transition: color 0.15s ease;
        }
        .input-icon-right:hover { color: var(--accent-indigo); }
        .input-with-icon { padding-left: 42px; }
        .input-with-icon-right { padding-right: 42px; }
        .auth-submit {
          width: 100%; margin-top: 8px;
          font-size: 0.95rem;
          display: flex; align-items: center;
          justify-content: center; gap: 8px;
        }
        .auth-spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: white; border-radius: 50%;
          animation: spin 0.7s linear infinite;
          display: inline-block;
        }
        .auth-footer-text {
          text-align: center; margin-top: 24px;
          font-size: 0.88rem; color: var(--text-secondary);
        }
        .auth-footer-text a { color: var(--accent-indigo); font-weight: 600; }
        .auth-footer-text a:hover { text-decoration: underline; }
      `}</style>
    </div>
  );
}
