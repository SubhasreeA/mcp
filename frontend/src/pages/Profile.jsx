import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const Profile = () => {
  const { user, changePassword } = useContext(AuthContext);
  const [certificate, setCertificate] = useState(null);

  useEffect(() => {
    if (user && user.role === 'Student') {
      api.get('/certificates/my-certificate')
        .then(({ data }) => setCertificate(data))
        .catch(err => console.warn('No certificate generated or verified yet', err));
    }
  }, [user]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Please fill in all password fields');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const msg = await changePassword(currentPassword, newPassword);
      setSuccess(msg || 'Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Failed to change password. Please check your current password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Profile Settings</h2>
      </div>

      <div className="grid grid-2">
        {/* User Details */}
        <div className="glass-card">
          <h3 className="card-title">Account Details</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Full Name</div>
              <div style={{ fontSize: '1.2rem', fontWeight: '600' }}>{user.name}</div>
            </div>
            
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Email Address</div>
              <div style={{ fontSize: '1.1rem' }}>{user.email}</div>
            </div>

            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>System Role</div>
              <div style={{ marginTop: '0.25rem' }}>
                <span className={`badge badge-${user.role.toLowerCase()}`}>{user.role}</span>
              </div>
            </div>

            {user.registerNo && (
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Register Number</div>
                <div style={{ fontSize: '1.1rem' }}>{user.registerNo}</div>
              </div>
            )}

            {user.department && (
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Department</div>
                <div style={{ fontSize: '1.1rem' }}>{user.department}</div>
              </div>
            )}

            {user.year && (
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Year</div>
                <div style={{ fontSize: '1.1rem' }}>{user.year}</div>
              </div>
            )}

            {user.phone && (
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Phone Number</div>
                <div style={{ fontSize: '1.1rem' }}>{user.phone}</div>
              </div>
            )}

            {user.role === 'Student' && certificate && (
              <div style={{ borderTop: '1px dashed var(--glass-border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Project Certificate</div>
                <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="badge badge-completed" style={{ background: 'var(--status-completed)', color: 'var(--bg-primary)', fontWeight: 'bold' }}>Completed ✅</span>
                  <a 
                    href={`http://localhost:5000${certificate.certificateUrl}`} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn btn-primary"
                    style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                  >
                    📄 Download Certificate
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Change Password Form */}
        <div className="glass-card">
          <h3 className="card-title">Security & Password</h3>

          {error && (
            <div className="alert alert-danger" style={{ padding: '0.75rem', fontSize: '0.85rem' }}>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success" style={{ padding: '0.75rem', fontSize: '0.85rem' }}>
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1rem' }}
              disabled={loading}
            >
              {loading ? 'Updating...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
