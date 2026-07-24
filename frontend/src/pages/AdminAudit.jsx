import { useState, useEffect } from 'react';
import api from '../utils/api';

const AdminAudit = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/audit');
      setLogs(data);
    } catch (err) {
      setError('Failed to fetch audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const filteredLogs = logs.filter(log => {
    if (!actionFilter) return true;
    return log.action.toLowerCase().includes(actionFilter.toLowerCase());
  });

  const getActionBadgeClass = (action) => {
    if (action.includes('DELETE')) return 'badge-rework';
    if (action.includes('ADD') || action.includes('CREATE') || action.includes('REGISTER')) return 'badge-approved';
    if (action.includes('LOGIN')) return 'badge-submitted';
    return 'badge-draft';
  };

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Audit & Activity History</h2>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="glass-card" style={{ borderLeft: '4px solid var(--accent-primary)' }}>
        <h3 className="card-title" style={{ color: 'var(--accent-primary)', border: 'none', padding: 0 }}>
          🕊️ SDG 16 – Peace, Justice, and Strong Institutions
        </h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
          To promote transparency and accountability in project monitoring, every state-modifying action—including log-in attempts, file uploads, mark additions, and student updates—is cryptographically recorded in this read-only audit log.
        </p>
      </div>

      {/* Filter Options */}
      <div className="glass-card">
        <h3 className="card-title">Filter Audit logs</h3>
        <div className="form-group" style={{ margin: 0 }}>
          <select 
            className="form-control"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
          >
            <option value="">All Activities</option>
            <option value="LOGIN">Login Attempts</option>
            <option value="REGISTER">User Registrations</option>
            <option value="STUDENT">Student Management Actions</option>
            <option value="MENTOR">Mentor Management Actions</option>
            <option value="MILESTONE">Milestone Management Actions</option>
            <option value="FILE">File Deliverables Uploads</option>
            <option value="PASSWORD">Password Changes</option>
            <option value="AUTO_ALLOCATION">Mentor Auto Allocations</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="glass-card">
        <h3 className="card-title">Security & Event Log</h3>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>Fetching secure audit database...</div>
        ) : filteredLogs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No matching security logs found.
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Actor (Name / Role)</th>
                  <th>Action Category</th>
                  <th>Activity Details</th>
                  <th>IP Address</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log._id}>
                    <td>{new Date(log.createdAt).toLocaleString()}</td>
                    <td>
                      {log.userId ? (
                        <div>
                          <div style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>{log.userId.name}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{log.userId.email} ({log.userId.role})</div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--status-rework)' }}>Unknown User</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${getActionBadgeClass(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-primary)' }}>{log.details}</td>
                    <td><code style={{ fontSize: '0.75rem' }}>{log.ipAddress || 'System'}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAudit;
