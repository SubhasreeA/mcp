import { useContext, useState, useEffect } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const Icons = {
  grid: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>,
  users: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
  lightbulb: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 12 3a4.65 4.65 0 0 0-4.5 8.5c.76.76 1.23 1.52 1.41 2.5"></path></svg>,
  trending: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>,
  folder: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>,
  calendar: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>,
  clipboardList: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect><line x1="9" y1="14" x2="15" y2="14"></line><line x1="9" y1="10" x2="15" y2="10"></line></svg>,
  trophy: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline></svg>,
  gear: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>,
  graduationCap: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>,
  userTie: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline></svg>,
  flag: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>,
  fileText: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>,
  checkCircle: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>,
  clipboard: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>,
  video: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
};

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
        { path: '/admin', label: 'Dashboard', icon: Icons.grid },
        { path: '/admin/students', label: 'Students', icon: Icons.graduationCap },
        { path: '/admin/mentors', label: 'Mentors', icon: Icons.userTie },
        { path: '/admin/milestones', label: 'Milestones', icon: Icons.flag },
        { path: '/admin/audit', label: 'Audit Logs', icon: Icons.fileText },
      ];
    } else if (user.role === 'Mentor') {
      return [
        { path: '/mentor', label: 'Dashboard', icon: Icons.grid },
        { path: '/mentor/reviews', label: 'Review Queue', icon: Icons.checkCircle },
        { path: '/mentor/feedback', label: 'Marks & Grading', icon: Icons.clipboard },
        { path: '/mentor/meetings', label: 'Meetings', icon: Icons.video },
        { path: '/mentor/documents', label: 'Documents', icon: Icons.folder },
        { path: '/mentor/milestones', label: 'Milestones', icon: Icons.flag },
      ];
    } else {
      // Student
      return [
        { path: '/student', label: 'Dashboard', icon: Icons.grid },
        { path: '/student/team', label: 'My Team', icon: Icons.users },
        { path: '/student/project', label: 'Register Project', icon: Icons.lightbulb },
        { path: '/student/progress', label: 'Weekly Updates', icon: Icons.trending },
        { path: '/student/documents', label: 'Documents', icon: Icons.folder },
        { path: '/student/meetings', label: 'Meetings', icon: Icons.calendar },
        { path: '/student/feedback', label: 'Marks & Evaluation', icon: Icons.clipboardList },
        { path: '/student/certificate', label: 'Certificate', icon: Icons.trophy },
      ];
    }
  };

  const links = getNavLinks();
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="dashboard-layout" style={{ background: '#f9fafb', minHeight: '100vh', display: 'flex' }}>
      <style>
        {`
          .nav-item .nav-link {
            border: 1px solid transparent;
            border-radius: 8px;
            transition: all 0.3s ease;
            color: #4b5563;
            text-decoration: none;
            display: flex;
            align-items: center;
            padding: 0.75rem 1rem;
            gap: 0.75rem;
          }
          .nav-item .nav-link:hover {
            background: rgba(13, 148, 136, 0.04);
            color: #111827;
          }
          .nav-item .nav-link.active {
            box-shadow: 0 0 15px rgba(13, 148, 136, 0.1);
            border: 1px solid rgba(13, 148, 136, 0.2);
            background: rgba(13, 148, 136, 0.08);
            color: #0d9488;
            font-weight: 500;
          }
          .nav-menu {
            list-style: none;
            padding: 0 1rem;
            margin: 0;
          }
          .nav-item {
            margin-bottom: 0.25rem;
          }
        `}
      </style>
      {/* Sidebar for Desktop */}
      <aside className={`sidebar ${showMobileSidebar ? 'mobile-visible' : ''}`} style={{
        display: showMobileSidebar ? 'flex' : undefined,
        position: showMobileSidebar ? 'fixed' : undefined,
        top: 0, bottom: 0, left: 0, zIndex: 100, width: '270px',
        background: '#ffffff',
        borderRight: '1px solid rgba(13, 148, 136, 0.08)',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}>
        <div>
          <div className="brand-section" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
            <h1 className="brand-name" style={{ margin: 0, fontSize: '1.5rem' }}>MONITOR HUB</h1>
            <div className="brand-sub" style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: '0.25rem' }}>Progress Tracking</div>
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
                  <span>{Icons.gear}</span>
                  <span>Profile Settings</span>
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>

        <div className="sidebar-footer" style={{ padding: '1.25rem 1rem', borderTop: '1px solid rgba(13, 148, 136, 0.06)', background: '#ffffff' }}>
          <div className="user-profile-summary" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div className="user-avatar" style={{
              width: '36px', height: '36px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #0d9488, #14b8a6)',
              color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 'bold', flexShrink: 0
            }}>
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="user-info" style={{ overflow: 'hidden' }}>
              <div className="user-name" style={{ color: '#111827', fontWeight: '600', fontSize: '0.9rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{user.name}</div>
              <div className="user-role" style={{ color: '#6b7280', fontSize: '0.75rem' }}>{user.role}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ 
              width: '100%', padding: '0.6rem', fontSize: '0.85rem', display: 'flex', 
              alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
              color: '#4b5563', background: '#e6f7f2', border: 'none', borderRadius: '6px',
              cursor: 'pointer', transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = '#d1f5ea'; e.currentTarget.style.color = '#111827'; }}
            onMouseOut={(e) => { e.currentTarget.style.background = '#e6f7f2'; e.currentTarget.style.color = '#4b5563'; }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-content" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Mobile Header */}
        <header className="mobile-header" style={{
          display: 'none', // Managed by CSS media query in original, but inline we leave it as default or let CSS handle display
          padding: '1rem', background: '#ffffff', borderBottom: '1px solid rgba(13, 148, 136, 0.06)',
          alignItems: 'center', justifyContent: 'space-between'
        }}>
          <button 
            onClick={() => setShowMobileSidebar(!showMobileSidebar)}
            className="btn btn-secondary"
            style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#e6f7f2', border: 'none', borderRadius: '6px', color: '#4b5563' }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          </button>
          <h2 className="brand-name" style={{ margin: 0, fontSize: '1.1rem', color: '#111827' }}>MONITOR HUB</h2>
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setShowNotif(!showNotif)}
              className="btn btn-secondary"
              style={{ padding: '0.5rem', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#e6f7f2', border: 'none', borderRadius: '6px', color: '#4b5563' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
              {unreadCount > 0 && <span style={{
                position: 'absolute', top: '-5px', right: '-5px',
                background: 'linear-gradient(135deg, #0d9488, #14b8a6)', color: 'white', borderRadius: '50%',
                width: '18px', height: '18px', fontSize: '0.65rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(13, 148, 136, 0.3)'
              }}>{unreadCount}</span>}
            </button>
          </div>
        </header>

        {/* Desktop Topbar */}
        <div className="topbar" style={{ 
          display: showMobileSidebar ? 'none' : 'flex',
          justifyContent: 'space-between', alignItems: 'center',
          padding: '1.25rem 2rem', background: '#ffffff', borderBottom: '1px solid rgba(13, 148, 136, 0.06)'
        }}>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
              Welcome back,
            </div>
            <div style={{ fontWeight: '600', fontSize: '1.2rem', color: '#111827' }}>{user.name} ({user.role})</div>
          </div>
          
          <div className="topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {/* Notification Bell Dropdown */}
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setShowNotif(!showNotif)}
                className="btn btn-secondary"
                style={{ 
                  padding: '0.6rem 1rem', display: 'flex', gap: '0.5rem', alignItems: 'center',
                  background: '#f9fafb', border: '1px solid rgba(13, 148, 136, 0.06)', borderRadius: '8px',
                  color: '#4b5563', cursor: 'pointer', transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => { e.currentTarget.style.background = '#e6f7f2'; e.currentTarget.style.color = '#111827'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = '#f9fafb'; e.currentTarget.style.color = '#4b5563'; }}
              >
                <span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                </span>
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <span style={{
                    background: 'linear-gradient(135deg, #0d9488, #14b8a6)', color: 'white', borderRadius: '50%',
                    padding: '0.15rem 0.45rem', fontSize: '0.72rem', fontWeight: '700',
                    boxShadow: '0 2px 6px rgba(13, 148, 136, 0.3)'
                  }}>{unreadCount}</span>
                )}
              </button>

              {showNotif && (
                <div className="glass-card animate-fade-in" style={{
                  position: 'absolute', right: 0, top: '48px', width: '340px',
                  zIndex: 200, maxHeight: '400px', overflowY: 'auto', padding: '1rem',
                  backgroundColor: '#ffffff', border: '1px solid rgba(13, 148, 136, 0.08)',
                  borderRadius: '12px',
                  boxShadow: '0 10px 30px rgba(13, 148, 136, 0.08)'
                }}>
                  <div className="flex-between" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', borderBottom: '1px solid rgba(13, 148, 136, 0.06)', paddingBottom: '0.75rem' }}>
                    <span style={{ fontWeight: '600', fontSize: '0.9rem', color: '#111827' }}>Notifications</span>
                    {unreadCount > 0 && (
                      <button 
                        onClick={markAllRead}
                        style={{ background: 'none', border: 'none', color: '#0d9488', fontSize: '0.8rem', cursor: 'pointer', fontWeight: '500' }}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <div style={{ textAlign: 'center', color: '#6b7280', padding: '1.5rem 0', fontSize: '0.85rem' }}>
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div 
                        key={notif._id} 
                        style={{
                          padding: '0.75rem', borderBottom: '1px solid rgba(13, 148, 136, 0.04)',
                          fontSize: '0.85rem', color: notif.read ? '#6b7280' : '#111827',
                          background: notif.read ? 'transparent' : 'rgba(13, 148, 136, 0.04)',
                          borderRadius: '8px', marginBottom: '0.35rem'
                        }}
                      >
                        {notif.message}
                        <div style={{ fontSize: '0.7rem', color: '#9ca3af', marginTop: '0.4rem' }}>
                          {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <button onClick={handleLogout} className="btn btn-secondary" style={{ 
              padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem',
              background: '#ffffff', border: '1px solid rgba(13, 148, 136, 0.1)', borderRadius: '8px',
              color: '#374151', cursor: 'pointer', transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = '#e6f7f2'; e.currentTarget.style.borderColor = 'rgba(13, 148, 136, 0.12)'; }}
            onMouseOut={(e) => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.borderColor = 'rgba(13, 148, 136, 0.1)'; }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
              Sign Out
            </button>
          </div>
        </div>

        {/* Content Wrapper */}
        <main style={{ flexGrow: 1, padding: '2rem', overflowY: 'auto' }}>
          {children}
        </main>
      </div>

      {/* Style for Mobile Sidebar Overlay */}
      {showMobileSidebar && (
        <div 
          onClick={() => setShowMobileSidebar(false)}
          style={{
            position: 'fixed', top: 0, bottom: 0, left: 0, right: 0,
            background: 'rgba(13, 148, 136, 0.08)', zIndex: 90,
            transition: 'background 0.3s ease'
          }}
        />
      )}
    </div>
  );
};

export default SidebarLayout;
