import { Link } from 'react-router-dom';
import { HiOutlineMail, HiOutlinePhone } from 'react-icons/hi';
import { FaLinkedin, FaGithub, FaTwitter } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>&copy; {new Date().getFullYear()} JobNest. Built with MERN Stack.</p>
          <p className="footer-bottom-right">Made with care for job seekers &amp; recruiters</p>
        </div>
      </div>

      <style>{`
        .site-footer {
          background: var(--bg-sidebar);
          margin-top: auto;
          border-top: 1px solid rgba(255,255,255,0.06);
        }
        .footer-top { padding: 48px 0 32px; }
        .footer-grid {
          display: grid;
          grid-template-columns: 1.6fr 1fr 1fr;
          gap: 40px;
        }
        .footer-brand-col {}
        .footer-logo-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
        }
        .footer-logo-icon {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg,#4F46E5,#2563EB);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(79,70,229,0.4);
          flex-shrink: 0;
        }
        .footer-brand-name {
          font-family: 'Poppins', sans-serif;
          font-size: 1.2rem;
          font-weight: 700;
          color: #fff;
          letter-spacing: -0.01em;
        }
        .footer-tagline {
          font-size: 0.88rem;
          color: rgba(255,255,255,0.45);
          line-height: 1.7;
          max-width: 280px;
          margin-bottom: 20px;
        }
        .footer-socials {
          display: flex;
          gap: 10px;
        }
        .social-link {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-sm);
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.1);
          color: rgba(255,255,255,0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1rem;
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .social-link:hover {
          background: rgba(79,70,229,0.2);
          border-color: rgba(99,102,241,0.4);
          color: #A5B4FC;
          transform: translateY(-2px);
        }
        .footer-col-title {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: rgba(255,255,255,0.4);
          margin-bottom: 16px;
        }
        .footer-links {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .footer-links a {
          font-size: 0.88rem;
          color: rgba(255,255,255,0.5);
          transition: color 0.15s ease;
          text-decoration: none;
        }
        .footer-links a:hover { color: #fff; }
        .footer-bottom {
          border-top: 1px solid rgba(255,255,255,0.06);
          padding: 18px 0;
        }
        .footer-bottom-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px;
        }
        .footer-bottom-inner p {
          font-size: 0.8rem;
          color: rgba(255,255,255,0.3);
        }
        .footer-bottom-right {
          font-size: 0.78rem;
          color: rgba(255,255,255,0.25);
        }
        @media (max-width: 768px) {
          .footer-grid {
            grid-template-columns: 1fr;
            gap: 28px;
          }
          .footer-tagline { max-width: 100%; }
          .footer-bottom-inner { flex-direction: column; align-items: flex-start; gap: 4px; }
        }
      `}</style>
    </footer>
  );
}
