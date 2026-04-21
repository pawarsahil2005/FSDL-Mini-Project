import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  HiOutlineBell, HiOutlineCheck, HiOutlineCheckCircle,
  HiOutlineXCircle, HiOutlineBriefcase, HiOutlineInformationCircle
} from 'react-icons/hi';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markAllRead = async () => {
    try {
      await axios.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      toast.success('All notifications marked as read!');
    } catch (err) {
      toast.error('Failed to update.');
    }
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case 'shortlisted':
        return <HiOutlineCheckCircle style={{ color: 'var(--accent-green)', fontSize: '1.4rem' }} />;
      case 'rejected':
        return <HiOutlineXCircle style={{ color: 'var(--accent-red)', fontSize: '1.4rem' }} />;
      case 'applied':
        return <HiOutlineBriefcase style={{ color: 'var(--accent-blue)', fontSize: '1.4rem' }} />;
      default:
        return <HiOutlineInformationCircle style={{ color: 'var(--accent-cyan)', fontSize: '1.4rem' }} />;
    }
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(date).toLocaleDateString('en-IN');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1>🔔 Notifications</h1>
          <p>{unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}</p>
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={markAllRead}>
            <HiOutlineCheck /> Mark All as Read
          </button>
        )}
      </div>

      {notifications.length > 0 ? (
        <div className="notif-list">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className={`glass-card notif-item ${!notif.read ? 'notif-unread' : ''}`}
            >
              <div className="notif-icon-wrap">
                {getNotifIcon(notif.type)}
              </div>
              <div className="notif-content">
                <p className="notif-message">{notif.message}</p>
                <span className="notif-time">{getTimeAgo(notif.createdAt)}</span>
              </div>
              {!notif.read && <div className="notif-dot" />}
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state glass-card" style={{ padding: '60px 20px' }}>
          <HiOutlineBell />
          <h3>No Notifications</h3>
          <p>You'll be notified when your applications are reviewed.</p>
        </div>
      )}

      <style>{`
        .notif-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .notif-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 18px 22px;
          transition: all var(--transition-fast);
          position: relative;
        }
        .notif-unread {
          background: #f0f4ff;
          border-color: rgba(37, 99, 235, 0.15);
        }
        .notif-icon-wrap {
          width: 42px;
          height: 42px;
          border-radius: var(--radius-md);
          background: var(--bg-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .notif-unread .notif-icon-wrap {
          background: white;
        }
        .notif-content {
          flex: 1;
          min-width: 0;
        }
        .notif-message {
          font-size: 0.9rem;
          color: var(--text-primary);
          line-height: 1.5;
        }
        .notif-unread .notif-message {
          font-weight: 600;
        }
        .notif-time {
          font-size: 0.78rem;
          color: var(--text-muted);
          margin-top: 4px;
          display: block;
        }
        .notif-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--accent-blue);
          flex-shrink: 0;
          animation: pulse 2s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
