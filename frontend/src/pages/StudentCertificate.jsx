import { useState, useEffect } from 'react';
import api from '../utils/api';

const TrophyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '0.5rem', display: 'inline-block', verticalAlign: 'middle'}}>
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
    <path d="M4 22h16"/>
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
    <path d="M18 2H6v7c0 3.31 2.69 6 6 6s6-2.69 6-6V2Z"/>
  </svg>
);

const DocumentIcon = ({ size = 32, style = {} }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <polyline points="10 9 9 9 8 9"/>
  </svg>
);

const ShieldAlertIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
);

const StarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '0.4rem', display: 'inline-block', verticalAlign: 'middle'}}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);

const CheckCircleIcon = ({ size = 24, style = {} }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
);

const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '0.5rem', display: 'inline-block', verticalAlign: 'middle'}}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);

const ExternalLinkIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '0.5rem', display: 'inline-block', verticalAlign: 'middle'}}>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
    <polyline points="15 3 21 3 21 9"/>
    <line x1="10" y1="14" x2="21" y2="3"/>
  </svg>
);

const QrIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '0.5rem', display: 'inline-block', verticalAlign: 'middle'}}>
    <rect x="3" y="3" width="7" height="7"/>
    <rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/>
    <rect x="3" y="14" width="7" height="7"/>
  </svg>
);

const StudentCertificate = () => {
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        const { data } = await api.get('/certificates/my-certificate');
        setCert(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to fetch certificate.');
      } finally {
        setLoading(false);
      }
    };

    fetchCertificate();
  }, []);

  const handleDownload = async () => {
    if (!cert?.certificateUrl) return;
    setDownloading(true);
    try {
      const link = document.createElement('a');
      link.href = `http://localhost:5000${cert.certificateUrl}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setTimeout(() => setDownloading(false), 1500);
    }
  };

  // — Shared inline styles —
  const labelStyle = {
    fontSize: '0.7rem',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '1.5px',
    marginBottom: '0.35rem',
    display: 'block',
    fontWeight: '600'
  };

  const valueStyle = {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#111827',
    lineHeight: '1.4'
  };

  // ─── Loading State ──────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '56px',
            height: '56px',
            border: '4px solid rgba(13, 148, 136, 0.1)',
            borderTopColor: '#0d9488',
            borderRadius: '50%',
            margin: '0 auto 1.5rem',
            animation: 'spin 1s linear infinite'
          }} />
          <p style={{ color: '#6b7280', fontSize: '0.95rem' }}>Checking certificate status...</p>
        </div>
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes spin { to { transform: rotate(360deg); } }
        `}} />
      </div>
    );
  }

  // ─── Error / No Certificate State ──────────────────────────
  if (error || !cert) {
    const isNoProject = error?.toLowerCase().includes('not found') || error?.toLowerCase().includes('completed');
    return (
      <div className="animate-fade-in" style={{ color: '#111827' }}>
        <h1 className="page-title" style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', color: '#111827' }}>
          <TrophyIcon /> My Certificate
        </h1>
        <p style={{ color: '#4b5563', marginBottom: '2rem', fontSize: '0.9rem' }}>
          View and download your project completion certificate
        </p>

        <div className="glass-card" style={{
          maxWidth: '600px',
          margin: '3rem auto',
          padding: '3rem 2rem',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: '#ffffff',
          border: '1px solid #d1f5ea',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02)'
        }}>
          {/* Decorative top bar */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: '4px',
            background: isNoProject
              ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
              : 'linear-gradient(90deg, #ef4444, #f87171)'
          }} />

          <div style={{
            width: '80px', height: '80px', borderRadius: '50%',
            background: isNoProject
              ? '#fffbeb'
              : '#fef2f2',
            color: isNoProject ? '#d97706' : '#dc2626',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.5rem', fontSize: '2.5rem'
          }}>
            {isNoProject ? <DocumentIcon /> : <ShieldAlertIcon />}
          </div>

          <h2 style={{
            color: isNoProject ? '#d97706' : '#dc2626',
            fontSize: '1.4rem', fontWeight: '700', marginBottom: '0.75rem'
          }}>
            {isNoProject ? 'Certificate Not Available Yet' : 'Something Went Wrong'}
          </h2>

          <p style={{
            color: '#4b5563', fontSize: '0.95rem', lineHeight: '1.7',
            maxWidth: '420px', margin: '0 auto 2rem'
          }}>
            {isNoProject
              ? 'Your certificate will be generated automatically once your project status is marked as "Completed" by your mentor.'
              : error
            }
          </p>

          {isNoProject && (
            <div style={{
              background: '#fffbeb',
              border: '1px solid #fde68a',
              borderRadius: '10px',
              padding: '1.25rem',
              textAlign: 'left',
              maxWidth: '400px',
              margin: '0 auto'
            }}>
              <div style={{ fontWeight: '600', fontSize: '0.85rem', color: '#d97706', marginBottom: '1rem', display: 'flex', alignItems: 'center' }}>
                <StarIcon /> Prerequisites for Certificate:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div style={{ color: '#d97706', marginTop: '0.15rem' }}>
                    <DocumentIcon size={16} />
                  </div>
                  <div style={{ color: '#4b5563', fontSize: '0.85rem', lineHeight: '1.5' }}>
                    Register and submit a project proposal
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div style={{ color: '#d97706', marginTop: '0.15rem' }}>
                    <CheckCircleIcon size={16} />
                  </div>
                  <div style={{ color: '#4b5563', fontSize: '0.85rem', lineHeight: '1.5' }}>
                    Complete all milestones and get project marked as <strong style={{ color: '#10b981' }}>Completed</strong>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── Certificate Ready State ──────────────────────────────
  return (
    <div className="animate-fade-in" style={{ color: '#111827' }}>
      <h1 className="page-title" style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', color: '#111827' }}>
        <TrophyIcon /> My Certificate
      </h1>
      <p style={{ color: '#4b5563', marginBottom: '2rem', fontSize: '0.9rem' }}>
        Your project completion certificate has been issued
      </p>

      {/* Success Banner */}
      <div className="glass-card glowing" style={{
        background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
        border: '1px solid #a7f3d0',
        display: 'flex',
        alignItems: 'center',
        gap: '1.25rem',
        padding: '1.25rem 1.5rem',
        marginBottom: '2rem',
        borderRadius: '12px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)'
      }}>
        <div style={{
          width: '50px', height: '50px', borderRadius: '50%',
          background: '#d1fae5',
          color: '#059669',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0
        }}>
          <CheckCircleIcon size={24} />
        </div>
        <div>
          <div style={{ fontWeight: '700', color: '#059669', fontSize: '1rem', marginBottom: '0.2rem' }}>
            Certificate Issued & Verified
          </div>
          <div style={{ fontSize: '0.82rem', color: '#4b5563' }}>
            Issued on {new Date(cert.issueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
            &nbsp;•&nbsp; Status: <span style={{ color: cert.status === 'Verified' ? '#059669' : '#dc2626', fontWeight: '600' }}>{cert.status}</span>
          </div>
        </div>
      </div>

      {/* Main Certificate Card */}
      <div className="glass-card" style={{
        position: 'relative',
        overflow: 'hidden',
        padding: '0',
        background: '#ffffff',
        border: '1px solid #d1f5ea',
        borderRadius: '16px',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02)'
      }}>
        {/* Gold gradient top bar */}
        <div style={{
          height: '6px',
          background: 'linear-gradient(90deg, #d97706, #fbbf24, #d97706)'
        }} />

        {/* Certificate Header */}
        <div style={{
          textAlign: 'center',
          padding: '2.5rem 2rem 2rem',
          borderBottom: '1px solid #e6f7f2'
        }}>
          <div style={{
            fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '3px',
            color: '#6b7280', marginBottom: '0.5rem'
          }}>
            Certificate of Completion
          </div>
          <div style={{
            fontSize: '1.8rem', fontWeight: '800',
            background: 'linear-gradient(45deg, #0d9488, #d97706)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            letterSpacing: '1px'
          }}>
            MONITOR HUB
          </div>
          <div style={{
            fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '2px',
            color: '#6b7280', marginTop: '0.5rem'
          }}>
            Project Progress Monitoring System
          </div>
        </div>

        {/* Certificate Body */}
        <div style={{ padding: '2rem' }}>
          {/* Student Info */}
          <div style={{
            background: '#f0fdf9',
            borderRadius: '12px',
            padding: '1.5rem',
            marginBottom: '1.5rem',
            border: '1px solid #d1f5ea'
          }}>
            <div style={{ marginBottom: '1.25rem' }}>
              <span style={labelStyle}>Student Name</span>
              <span style={{ ...valueStyle, fontSize: '1.2rem', color: '#0d9488' }}>
                {cert.studentId?.name || 'N/A'}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div>
                <span style={labelStyle}>Register No.</span>
                <span style={valueStyle}>{cert.studentId?.registerNo || 'N/A'}</span>
              </div>
              <div>
                <span style={labelStyle}>Department</span>
                <span style={valueStyle}>{cert.studentId?.department || 'N/A'}</span>
              </div>
              <div>
                <span style={labelStyle}>Year</span>
                <span style={valueStyle}>{cert.studentId?.year || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Project Info */}
          <div style={{
            background: '#f0fdf9',
            borderRadius: '12px',
            padding: '1.5rem',
            marginBottom: '1.5rem',
            border: '1px solid #d1f5ea'
          }}>
            <div style={{ marginBottom: '1.25rem' }}>
              <span style={labelStyle}>Project Title</span>
              <span style={{ ...valueStyle, fontSize: '1.1rem', color: '#d97706' }}>
                "{cert.projectTitle}"
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <span style={labelStyle}>Domain</span>
                <span style={valueStyle}>{cert.projectId?.domain || 'N/A'}</span>
              </div>
              <div>
                <span style={labelStyle}>Project Status</span>
                <span className="badge badge-completed" style={{ fontSize: '0.75rem', background: '#d1fae5', color: '#059669', padding: '0.35rem 0.75rem', borderRadius: '999px', fontWeight: '500' }}>
                  {cert.projectId?.status || 'Completed'}
                </span>
              </div>
            </div>
          </div>

          {/* Mentor & Academic Info */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{
              background: '#f0fdf9',
              borderRadius: '12px',
              padding: '1.25rem',
              border: '1px solid #d1f5ea'
            }}>
              <span style={labelStyle}>Faculty Mentor</span>
              <span style={valueStyle}>{cert.mentorName}</span>
            </div>
            <div style={{
              background: '#f0fdf9',
              borderRadius: '12px',
              padding: '1.25rem',
              border: '1px solid #d1f5ea'
            }}>
              <span style={labelStyle}>Academic Year</span>
              <span style={valueStyle}>{cert.academicYear}</span>
            </div>
          </div>

          {/* Certificate ID & Verification */}
          <div style={{
            background: 'rgba(13, 148, 136, 0.03)',
            border: '1px solid rgba(13, 148, 136, 0.08)',
            borderRadius: '12px',
            padding: '1.25rem',
            marginBottom: '2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div>
              <span style={labelStyle}>Certificate ID</span>
              <span style={{
                ...valueStyle,
                fontSize: '0.85rem',
                fontFamily: "'Fira Code', 'Courier New', monospace",
                color: '#0d9488',
                wordBreak: 'break-all'
              }}>
                {cert._id}
              </span>
            </div>
            <a
              href={`/verify-certificate/${cert._id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', background: '#fff', border: '1px solid #d1f5ea', color: '#4b5563', borderRadius: '8px', textDecoration: 'none', fontWeight: '500' }}
            >
              <ExternalLinkIcon /> Verify Online
            </a>
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            gap: '1rem',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="btn btn-primary"
              style={{
                padding: '0.85rem 2rem',
                fontSize: '0.95rem',
                minWidth: '220px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #0d9488, #0f766e)',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '500',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(13, 148, 136, 0.2)'
              }}
            >
              {downloading ? (
                <>
                  <span style={{
                    display: 'inline-block', width: '16px', height: '16px',
                    border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff',
                    borderRadius: '50%', animation: 'spin 0.8s linear infinite', marginRight: '0.5rem'
                  }} />
                  Opening...
                </>
              ) : (
                <><DownloadIcon /> Download Certificate PDF</>
              )}
            </button>

            <a
              href={`/verify-certificate/${cert._id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{ padding: '0.85rem 2rem', fontSize: '0.95rem', display: 'inline-flex', alignItems: 'center', background: '#fff', border: '1px solid #d1f5ea', color: '#111827', borderRadius: '8px', textDecoration: 'none', fontWeight: '500' }}
            >
              <QrIcon /> QR Verification Page
            </a>
          </div>
        </div>
      </div>

      {/* Footer info */}
      <div style={{
        textAlign: 'center',
        marginTop: '1.5rem',
        color: '#6b7280',
        fontSize: '0.78rem',
        lineHeight: '1.6'
      }}>
        <p style={{ margin: 0 }}>
          This certificate is digitally verified and can be authenticated using the QR code embedded in the PDF.
        </p>
        <p style={{ margin: '0.25rem 0 0 0' }}>
          Issuing Authority: <strong style={{ color: '#111827' }}>National Engineering College</strong> — Monitor Hub Platform
        </p>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 768px) {
          .grid-3-resp { grid-template-columns: 1fr !important; }
        }
      `}} />
    </div>
  );
};

export default StudentCertificate;
