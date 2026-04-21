import { useState, useEffect } from 'react';
import axios from 'axios';
import { HiOutlineUsers, HiOutlineSearch, HiOutlineMail, HiOutlinePhone, HiOutlineInformationCircle } from 'react-icons/hi';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      users.filter(u =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        (u.skills || []).some(s => s.toLowerCase().includes(q))
      )
    );
  }, [search, users]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/users');
      setUsers(res.data);
      setFiltered(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1>👥 Manage Users</h1>
          <p>{users.length} registered job seekers</p>
        </div>
      </div>

      {/* Search */}
      <div className="glass-card" style={{ padding: '16px 20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <HiOutlineSearch style={{ color: 'var(--text-muted)', fontSize: '1.1rem', flexShrink: 0 }} />
          <input
            type="text"
            className="form-input"
            placeholder="Search by name, email or skill..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ border: 'none', padding: '8px 0', background: 'none', boxShadow: 'none' }}
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="glass-card" style={{ padding: '24px', overflow: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Skills</th>
                <th>Bio</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u, idx) => (
                <tr key={u._id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{idx + 1}</td>
                  <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: 'var(--gradient-primary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontWeight: 800, fontSize: '0.85rem', flexShrink: 0
                      }}>
                        {u.name?.charAt(0)?.toUpperCase()}
                      </div>
                      {u.name}
                    </div>
                  </td>
                  <td>
                    <a href={`mailto:${u.email}`} style={{ color: 'var(--accent-blue)', textDecoration: 'none', fontSize: '0.85rem' }}>
                      <HiOutlineMail style={{ verticalAlign: 'middle', marginRight: 4 }} />{u.email}
                    </a>
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>
                    {u.phone ? <><HiOutlinePhone style={{ verticalAlign: 'middle', marginRight: 4 }} />{u.phone}</> : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '220px' }}>
                      {(u.skills || []).length > 0
                        ? u.skills.slice(0, 4).map((s, i) => <span key={i} className="skill-tag">{s}</span>)
                        : <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>No skills</span>
                      }
                      {u.skills?.length > 4 && <span className="skill-tag">+{u.skills.length - 4}</span>}
                    </div>
                  </td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', maxWidth: '160px' }}>
                    {u.bio
                      ? <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{u.bio}</span>
                      : <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>—</span>
                    }
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {new Date(u.createdAt).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state glass-card" style={{ padding: '60px 20px' }}>
          <HiOutlineUsers />
          <h3>{search ? 'No users match your search' : 'No Users Yet'}</h3>
          <p>{search ? 'Try a different search term.' : 'Job seekers will appear here once they register.'}</p>
        </div>
      )}
    </div>
  );
}
