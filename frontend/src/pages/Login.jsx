import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setLocalError('Please fill in all fields');
      return;
    }
    setLocalError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      if (user.role === 'Admin') {
        navigate('/admin');
      } else if (user.role === 'Mentor') {
        navigate('/mentor');
      } else {
        navigate('/student');
      }
    } catch (err) {
      setLocalError(err.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <style>{`
        /* Premium Background Animation & Orbs */
        .premium-bg {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          overflow: hidden;
          background: linear-gradient(135deg, #ffffff 0%, #f0fdf9 100%);
          z-index: -1;
        }

        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.6;
          animation: float 20s infinite ease-in-out alternate;
        }

        .orb-1 {
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(13, 148, 136, 0.4), transparent 70%);
          top: -100px;
          left: -100px;
          animation-delay: 0s;
        }

        .orb-2 {
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(94, 234, 212, 0.5), transparent 70%);
          bottom: -150px;
          right: -100px;
          animation-delay: -5s;
        }

        .orb-3 {
          width: 300px;
          height: 300px;
          background: radial-gradient(circle, rgba(167, 139, 250, 0.4), transparent 70%);
          top: 40%;
          left: 60%;
          animation-delay: -10s;
        }

        @keyframes float {
          0% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(50px, 30px) scale(1.1); }
          100% { transform: translate(-30px, 50px) scale(0.9); }
        }

        /* Particles */
        .particles {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background-image: 
            radial-gradient(circle at center, #0d9488 1px, transparent 1px),
            radial-gradient(circle at center, #0d9488 1px, transparent 1px);
          background-size: 50px 50px;
          background-position: 0 0, 25px 25px;
          opacity: 0.05;
          animation: drift 60s linear infinite;
        }

        @keyframes drift {
          from { transform: translateY(0); }
          to { transform: translateY(-50px); }
        }

        /* Enhanced Card */
        .premium-card {
          position: relative;
          background: #ffffff;
          border-radius: 20px;
          padding: 2.5rem;
          width: 100%;
          max-width: 440px;
          box-shadow: 0 10px 40px -10px rgba(13, 148, 136, 0.06);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          border: 1px solid rgba(13, 148, 136, 0.05);
        }

        .premium-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 50px -10px rgba(13, 148, 136, 0.08);
        }

        /* Animated Glowing Border */
        .premium-card::before {
          content: '';
          position: absolute;
          top: -2px; left: -2px; right: -2px; bottom: -2px;
          background: linear-gradient(45deg, rgba(13,148,136,0.5), rgba(94,234,212,0.5), rgba(167,139,250,0.4), rgba(13,148,136,0.5));
          z-index: -1;
          border-radius: 22px;
          background-size: 300% 300%;
          animation: glow-border 4s ease infinite;
          opacity: 0;
          transition: opacity 0.3s ease;
        }
        
        .premium-card:hover::before {
          opacity: 1;
        }

        @keyframes glow-border {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        /* Form Inputs */
        .input-group {
          position: relative;
          margin-bottom: 1.5rem;
        }

        .input-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #94b8b2;
          width: 20px;
          height: 20px;
          pointer-events: none;
          transition: color 0.3s ease;
        }

        .premium-input:focus ~ .input-icon,
        .premium-input:not(:placeholder-shown) ~ .input-icon {
          color: #0d9488;
        }

        .premium-input {
          width: 100%;
          background: #f0fdf9;
          border: 1px solid #d1f5ea;
          color: #1f2937;
          padding: 0.75rem 1rem 0.75rem 2.75rem;
          border-radius: 12px;
          font-size: 1rem;
          transition: all 0.3s ease;
        }

        .premium-input:focus {
          outline: none;
          border-color: #0d9488;
          box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.15);
          background: #ffffff;
        }

        /* Button */
        .premium-btn {
          background: linear-gradient(135deg, #0d9488 0%, #14b8a6 100%);
          border: none;
          border-radius: 12px;
          padding: 0.875rem;
          color: white;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .premium-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px -10px rgba(13, 148, 136, 0.5);
        }
        
        .premium-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div className="premium-bg">
        <div className="particles"></div>
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      <div className="auth-container" style={{ position: 'relative', zIndex: 1, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="premium-card animate-fade-in">
          <div className="auth-header" style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="url(#logo-grad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <defs>
                  <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0d9488" />
                    <stop offset="100%" stopColor="#14b8a6" />
                  </linearGradient>
                </defs>
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                <line x1="8" y1="21" x2="16" y2="21"></line>
                <line x1="12" y1="17" x2="12" y2="21"></line>
                <path d="M6 10l3-3 3 3 6-6"></path>
              </svg>
            </div>
            <div className="auth-logo" style={{ fontSize: '1.25rem', fontWeight: 'bold', letterSpacing: '2px', background: 'linear-gradient(to right, #1e3a34, #0d9488)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>PROGRESS MONITOR</div>
            <h2 className="auth-title" style={{ marginTop: '0.5rem', fontSize: '1.75rem', fontWeight: '700', color: '#111827' }}>Welcome Back</h2>
            <p className="auth-subtitle" style={{ color: '#6b7280', marginTop: '0.5rem', fontSize: '0.9rem' }}>Sign in to monitor and track project milestones</p>
          </div>

          {localError && (
            <div className="alert alert-danger" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem', textAlign: 'center' }}>
              <span>{localError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem', color: '#374151', fontSize: '0.9rem', fontWeight: '500' }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  className="premium-input"
                  placeholder="e.g. name@department.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
              </div>
            </div>

            <div className="input-group">
              <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem', color: '#374151', fontSize: '0.9rem', fontWeight: '500' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  className="premium-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
              </div>
            </div>

            <button
              type="submit"
              className="premium-btn"
              style={{ width: '100%', marginTop: '0.5rem' }}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <svg className="spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="2" x2="12" y2="6"></line>
                    <line x1="12" y1="18" x2="12" y2="22"></line>
                    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
                    <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
                    <line x1="2" y1="12" x2="6" y2="12"></line>
                    <line x1="18" y1="12" x2="22" y2="12"></line>
                    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
                    <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
                  </svg>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="auth-footer" style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem', color: '#6b7280' }}>
            <p>
              New student? <Link to="/register" style={{ color: '#0d9488', textDecoration: 'none', fontWeight: '500' }}>Create an Account</Link>
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              <Link to="/forgot-password" style={{ color: '#0d9488', textDecoration: 'none', fontWeight: '500' }}>Forgot Password?</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
