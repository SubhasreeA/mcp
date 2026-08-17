import { useEffect, useState } from 'react';
import api from '../utils/api';

const StudentDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const { data } = await api.get('/dashboard/student');
        setDashboard(data);

        // Fetch certificate if project is completed
        if (data.project?.status === 'Completed') {
          try {
            const certRes = await api.get('/certificates/my-certificate');
            setCertificate(certRes.data);
          } catch (certErr) {
            console.warn('Certificate details not generated yet or unavailable', certErr);
          }
        }
      } catch (error) {
        console.warn('Unable to load student dashboard', error);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const project = dashboard?.project;
  const latestProgress = dashboard?.latestProgress;
  const completion = dashboard?.overallCompletion || 0;
  const teamSize = project?.members?.length || dashboard?.teamSize || '-';

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="animate-fade-in" style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto', color: '#111827' }}>
      {/* Premium Header */}
      <div style={{ marginBottom: '2.5rem', position: 'relative', paddingBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '2.25rem', fontWeight: '700', margin: '0 0 0.5rem', letterSpacing: '-0.02em', color: '#111827' }}>
          Welcome back
        </h2>
        <p style={{ color: '#4b5563', fontSize: '1.05rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          {currentDate}
        </p>
        {/* Animated Gradient Bar */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          height: '2px',
          width: '100%',
          background: 'linear-gradient(90deg, var(--accent-primary, #0d9488) 0%, rgba(13, 148, 136, 0.6) 50%, transparent 100%)',
          borderRadius: '2px',
          opacity: 0.7
        }}></div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0', color: '#6b7280' }}>
          <svg style={{ animation: 'spin 1s linear infinite' }} width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="2" x2="12" y2="6"></line>
            <line x1="12" y1="18" x2="12" y2="22"></line>
            <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
            <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
            <line x1="2" y1="12" x2="6" y2="12"></line>
            <line x1="18" y1="12" x2="22" y2="12"></line>
            <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
            <line x1="16.24" y1="4.93" x2="19.07" y2="7.76"></line>
          </svg>
        </div>
      ) : (
        <>
          {/* Top 4 Stat Cards */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '1.5rem', 
            marginBottom: '2.5rem' 
          }}>
            {/* Stat Card: Project Status */}
            <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', background: '#ffffff', border: '1px solid rgba(13, 148, 136, 0.08)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)', borderRadius: '12px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(13, 148, 136, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0d9488' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
              </div>
              <div>
                <p style={{ margin: '0 0 0.25rem', fontSize: '0.85rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</p>
                <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '600', color: '#111827' }}>{project ? project.status : 'No Project'}</h4>
              </div>
            </div>

            {/* Stat Card: Completion % */}
            <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', background: '#ffffff', border: '1px solid rgba(13, 148, 136, 0.08)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)', borderRadius: '12px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              </div>
              <div>
                <p style={{ margin: '0 0 0.25rem', fontSize: '0.85rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Completion</p>
                <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '600', color: '#111827' }}>{completion}%</h4>
              </div>
            </div>

            {/* Stat Card: Latest Week */}
            <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', background: '#ffffff', border: '1px solid rgba(13, 148, 136, 0.08)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)', borderRadius: '12px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              </div>
              <div>
                <p style={{ margin: '0 0 0.25rem', fontSize: '0.85rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Latest Week</p>
                <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '600', color: '#111827' }}>{latestProgress ? `Week ${latestProgress.weekNo}` : 'N/A'}</h4>
              </div>
            </div>

            {/* Stat Card: Team Size */}
            <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', background: '#ffffff', border: '1px solid rgba(13, 148, 136, 0.08)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)', borderRadius: '12px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(236, 72, 153, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ec4899' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              </div>
              <div>
                <p style={{ margin: '0 0 0.25rem', fontSize: '0.85rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Team Size</p>
                <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '600', color: '#111827' }}>{teamSize} Members</h4>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
            {/* Project Details Card */}
            <div className="glass-card" style={{ position: 'relative', overflow: 'hidden', padding: '2rem', display: 'flex', flexDirection: 'column', background: '#ffffff', border: '1px solid #d1f5ea', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02)' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '4px', background: 'linear-gradient(90deg, #0d9488, rgba(13, 148, 136, 0.6))' }}></div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
                <h3 className="card-title" style={{ margin: 0, fontSize: '1.25rem', color: '#111827' }}>Project Overview</h3>
              </div>

              {project ? (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h4 style={{ margin: '0 0 0.75rem', color: '#0d9488', fontSize: '1.4rem', fontWeight: '600', lineHeight: 1.3 }}>{project.title}</h4>
                  <p style={{ fontSize: '0.95rem', color: '#4b5563', lineHeight: 1.6, flex: 1 }}>{project.abstract}</p>
                  
                  <div style={{ 
                    marginTop: '2rem', 
                    padding: '1.25rem', 
                    background: '#f0fdf9', 
                    borderRadius: '12px', 
                    border: '1px solid #e6f7f2',
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between', 
                    gap: '1rem', 
                    flexWrap: 'wrap' 
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '0.9rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Current Status</span>
                      <span className={`badge badge-${project.status.toLowerCase().replaceAll(' ', '')}`} style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}>{project.status}</span>
                    </div>
                    {project.status === 'Completed' && certificate && (
                      <a
                        href={`http://localhost:5000${certificate.certificateUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                        style={{ 
                          fontSize: '0.9rem', 
                          padding: '0.6rem 1.25rem', 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          gap: '0.5rem',
                          background: 'linear-gradient(135deg, #0d9488, #0f766e)',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff',
                          fontWeight: '500',
                          textDecoration: 'none',
                          boxShadow: '0 4px 12px rgba(13, 148, 136, 0.2)'
                        }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                        Download Certificate
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#6b7280', background: '#f0fdf9', borderRadius: '12px' }}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 1rem', opacity: 0.5 }}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                  <p style={{ margin: 0, fontSize: '1.05rem' }}>You have not registered a project yet.</p>
                  <p style={{ margin: '0.5rem 0 0', fontSize: '0.9rem', opacity: 0.8 }}>Create a team and submit a proposal to get started.</p>
                </div>
              )}
            </div>

            {/* Weekly Progress Card */}
            <div className="glass-card" style={{ position: 'relative', overflow: 'hidden', padding: '2rem', display: 'flex', flexDirection: 'column', background: '#ffffff', border: '1px solid #d1f5ea', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02)' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '4px', background: 'linear-gradient(90deg, #10b981, #34d399)' }}></div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
                <h3 className="card-title" style={{ margin: 0, fontSize: '1.25rem', color: '#111827' }}>Progress Tracking</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', flex: 1 }}>
                {/* Overall Progress */}
                <div>
                  <div className="flex-between" style={{ fontSize: '0.95rem', color: '#111827', marginBottom: '0.75rem', fontWeight: '500' }}>
                    <span>Overall Completion</span>
                    <span style={{ color: '#10b981' }}>{completion}%</span>
                  </div>
                  <div className="progress-container" style={{ height: '10px', background: '#e5e7eb', borderRadius: '10px', overflow: 'hidden' }}>
                    <div className="progress-bar-fill" style={{ 
                      width: `${completion}%`, 
                      height: '100%',
                      background: 'linear-gradient(90deg, #10b981, #34d399)',
                      borderRadius: '10px',
                      transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)'
                    }} />
                  </div>
                </div>

                {/* Latest Submission Details */}
                <div style={{ 
                  background: '#f0fdf9', 
                  borderRadius: '12px', 
                  padding: '1.5rem',
                  border: '1px solid #e6f7f2',
                  marginTop: 'auto'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: '#6b7280', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    Latest Submission
                  </div>
                  
                  {latestProgress ? (
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '1.15rem', color: '#111827', marginBottom: '0.25rem' }}>
                        Week {latestProgress.weekNo} Report
                      </div>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.25rem 0.6rem', background: '#e6f7f2', borderRadius: '6px', fontSize: '0.8rem', color: '#4a5568' }}>
                        <span style={{ 
                          width: '6px', 
                          height: '6px', 
                          borderRadius: '50%', 
                          background: latestProgress.status === 'Approved' ? '#10b981' : latestProgress.status === 'Pending' ? '#f59e0b' : '#ef4444' 
                        }}></span>
                        {latestProgress.status}
                      </div>
                    </div>
                  ) : (
                    <div style={{ color: '#6b7280', fontSize: '0.95rem' }}>
                      No progress report submitted yet.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentDashboard;
