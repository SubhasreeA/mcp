import { useContext, useState, useEffect } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const SidebarLayout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const { data } = await api.get('/notifications');
        setNotifications(data);
      } catch (err) {
        console.error('Error fetching notifications:', err);
      }
    };

    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 15000); // Check every 15s
      return () => clearInterval(interval);
    }
  }, [user]);

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  // Determine sidebar navigation links based on role
  const getNavLinks = () => {
    if (user.role === 'Admin') {
      return [
        { path: '/admin', label: 'Dashboard', icon: '📊' },
        { path: '/admin/students', label: 'Students', icon: '🎓' },
        { path: '/admin/mentors', label: 'Mentors', icon: '👨‍🏫' },
        { path: '/admin/milestones', label: 'Milestones', icon: '📅' },
        { path: '/admin/audit', label: 'Audit Logs', icon: '📝' },
      ];
    } else if (user.role === 'Mentor') {
      return [
        { path: '/mentor', label: 'Dashboard', icon: '📊' },
        { path: '/mentor/reviews', label: 'Review Queue', icon: '✅' },
        { path: '/mentor/feedback', label: 'Marks & Grading', icon: '📝' },
        { path: '/mentor/meetings', label: 'Meetings', icon: '🤝' },
        { path: '/mentor/documents', label: 'Documents', icon: '📁' },
        { path: '/mentor/milestones', label: 'Milestones', icon: '📅' },
      ];
    } else {
      // Student
      return [
        { path: '/student', label: 'Dashboard', icon: '📊' },
        { path: '/student/team', label: 'My Team', icon: '👥' },
        { path: '/student/project', label: 'Register Project', icon: '💡' },
        { path: '/student/progress', label: 'Weekly Updates', icon: '📈' },
        { path: '/student/documents', label: 'Documents', icon: '📁' },
        { path: '/student/meetings', label: 'Meetings', icon: '🤝' },
        { path: '/student/feedback', label: 'Marks & Evaluation', icon: '📝' },
      ];
    }
  };

  const links = getNavLinks();
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="dashboard-layout">
      {/* Sidebar for Desktop */}
      <aside className={`sidebar ${showMobileSidebar ? 'mobile-visible' : ''}`} style={{
        display: showMobileSidebar ? 'flex' : undefined,
        position: showMobileSidebar ? 'fixed' : undefined,
        top: 0, bottom: 0, left: 0, zIndex: 100, width: '260px'
      }}>
        <div>
          <div className="brand-section">
            <h1 className="brand-name">MONITOR HUB</h1>
            <div className="brand-sub">Progress Tracking</div>
          </div>
          <nav>
            <ul className="nav-menu">
              {links.map((link) => (
                <li key={link.path} className="nav-item">
                  <NavLink
                    to={link.path}
                    onClick={() => setShowMobileSidebar(false)}
                    className={({ isActive }) =>
                      isActive ? 'nav-link active' : 'nav-link'
                    }
                    end
                  >
                    <span>{link.icon}</span>
                    <span>{link.label}</span>
                  </NavLink>
                </li>
              ))}
              <li className="nav-item" style={{ marginTop: '1.5rem' }}>
                <NavLink
                  to="/profile"
                  onClick={() => setShowMobileSidebar(false)}
                  className={({ isActive }) =>
                    isActive ? 'nav-link active' : 'nav-link'
                  }
                >
                  <span>⚙️</span>
                  <span>Profile Settings</span>
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-profile-summary">
            <div className="user-avatar">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="user-info">
              <div className="user-name">{user.name}</div>
              <div className="user-role">{user.role}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ width: '100%', padding: '0.5rem', fontSize: '0.8rem' }}
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-content">
        {/* Mobile Header */}
        <header className="mobile-header">
          <button 
            onClick={() => setShowMobileSidebar(!showMobileSidebar)}
            className="btn btn-secondary"
            style={{ padding: '0.5rem' }}
          >
            ☰
          </button>
          <h2 className="brand-name" style={{ margin: 0, fontSize: '1.1rem' }}>MONITOR HUB</h2>
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setShowNotif(!showNotif)}
              className="btn btn-secondary"
              style={{ padding: '0.5rem', position: 'relative' }}
            >
              🔔 {unreadCount > 0 && <span style={{
                position: 'absolute', top: '-5px', right: '-5px',
                background: '#dc3545', color: 'white', borderRadius: '50%',
                width: '18px', height: '18px', fontSize: '0.65rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>{unreadCount}</span>}
            </button>
          </div>
        </header>

        {/* Desktop Topbar */}
        <div className="topbar" style={{ display: showMobileSidebar ? 'none' : undefined }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Welcome back,
            </div>
            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{user.name} ({user.role})</div>
          </div>
          
          <div className="topbar-actions">
            {/* Notification Bell Dropdown */}
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setShowNotif(!showNotif)}
                className="btn btn-secondary"
                style={{ padding: '0.6rem 1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}
              >
                <span>🔔</span>
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <span style={{
                    background: '#dc3545', color: 'white', borderRadius: '50%',
                    padding: '0.1rem 0.4rem', fontSize: '0.75rem', fontWeight: 'bold'
                  }}>{unreadCount}</span>
                )}
              </button>

              {showNotif && (
                <div className="glass-card animate-fade-in" style={{
                  position: 'absolute', right: 0, top: '45px', width: '320px',
                  zIndex: 200, maxHeight: '400px', overflowY: 'auto', padding: '1rem',
                  backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--glass-border)'
                }}>
                  <div className="flex-between" style={{ marginBottom: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>Notifications</span>
                    {unreadCount > 0 && (
                      <button 
                        onClick={markAllRead}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontSize: '0.75rem', cursor: 'pointer' }}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1rem 0', fontSize: '0.8rem' }}>
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div 
                        key={notif._id} 
                        style={{
                          padding: '0.6rem', borderBottom: '1px solid rgba(255,255,255,0.02)',
                          fontSize: '0.8rem', color: notif.read ? 'var(--text-muted)' : 'var(--text-primary)',
                          background: notif.read ? 'transparent' : 'rgba(102, 252, 241, 0.05)',
                          borderRadius: '4px', marginBottom: '0.25rem'
                        }}
                      >
                        {notif.message}
                        <div style={{ fontSize: '0.65rem', color: '#5a6678', marginTop: '0.25rem' }}>
                          {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.6rem 1rem' }}>
              🚪 Sign Out
            </button>
          </div>
        </div>

        {/* Content Wrapper */}
        <main style={{ flexGrow: 1 }}>
          {children}
        </main>
      </div>

      {/* Style for Mobile Sidebar Overlay */}
      {showMobileSidebar && (
        <div 
          onClick={() => setShowMobileSidebar(false)}
          style={{
            position: 'fixed', top: 0, bottom: 0, left: 0, right: 0,
            background: 'rgba(0,0,0,0.5)', zIndex: 90
          }}
        />
      )}
    </div>
  );
};

export default SidebarLayout;
