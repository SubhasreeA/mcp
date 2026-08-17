import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const VerifyCertificate = () => {
  const { id } = useParams();
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCertificateDetails = async () => {
      try {
        const backendHost = window.location.hostname;
        const { data } = await axios.get(`http://${backendHost}:5000/api/certificates/verify/${id}`);
        setCert(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Certificate verification failed. The certificate is invalid or has been revoked.');
      } finally {
        setLoading(false);
      }
    };

    fetchCertificateDetails();
  }, [id]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '2rem',
      backgroundColor: 'var(--bg-primary)',
      backgroundImage: 'radial-gradient(circle at top right, rgba(102, 252, 241, 0.05), transparent 40%)'
    }}>
      {/* Brand logo header */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '2rem', fontWeight: '800', letterSpacing: '2px' }}>
          MONITOR <span style={{ color: 'var(--accent-primary)' }}>HUB</span>
        </h1>
        <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
          Official Registry & Verification System
        </p>
      </div>

      <div className="glass-card" style={{
        maxWidth: '600px',
        width: '100%',
        padding: '2.5rem',
        borderRadius: '16px',
        border: '1px solid var(--glass-border)',
        boxShadow: 'var(--glass-shadow)',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Top gold bar decorative */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: 'linear-gradient(90deg, var(--accent-primary), var(--text-secondary))'
        }} />

        {loading ? (
          <div style={{ padding: '3rem 0' }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '3px solid rgba(102, 252, 241, 0.1)',
              borderTopColor: 'var(--accent-primary)',
              borderRadius: '50%',
              margin: '0 auto 1.5rem auto',
              animation: 'spin 1s linear infinite'
            }} />
            <p style={{ color: 'var(--text-muted)' }}>Querying secure blockchain ledger...</p>
          </div>
        ) : error ? (
          <div style={{ padding: '1rem 0' }}>
            <div style={{ fontSize: '4.5rem', marginBottom: '1.5rem' }}>❌</div>
            <h2 style={{ color: 'var(--status-rework)', marginBottom: '1rem', fontWeight: '700' }}>Verification Failed</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>
              {error}
            </p>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
              <Link to="/login" className="btn btn-secondary" style={{ display: 'inline-block', padding: '0.6rem 1.5rem' }}>
                Go to Portal Login
              </Link>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: '4rem', marginBottom: '1rem', animation: 'pulse 2s infinite' }}>✅</div>
            <h2 style={{ color: 'var(--status-completed)', fontSize: '1.75rem', marginBottom: '0.5rem', fontWeight: '700' }}>
              Certificate Verified
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '2rem' }}>
              This certificate has been issued by an authorized institution and matches our system records.
            </p>

            <div style={{
              background: 'rgba(0, 0, 0, 0.2)',
              borderRadius: '12px',
              padding: '1.5rem',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              border: '1px solid rgba(255, 255, 255, 0.03)',
              marginBottom: '2rem'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>
                  Student Name
                </span>
                <span style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {cert.studentId?.name || 'Unknown Student'}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>
                    Register Number
                  </span>
                  <span style={{ fontSize: '1rem', fontWeight: '600' }}>
                    {cert.studentId?.registerNo || 'N/A'}
                  </span>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>
                    Department
                  </span>
                  <span style={{ fontSize: '1rem', fontWeight: '600' }}>
                    {cert.studentId?.department || 'N/A'}
                  </span>
                </div>
              </div>

              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '1rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>
                  Project Title
                </span>
                <span style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--accent-primary)', display: 'block', marginTop: '0.2rem' }}>
                  "{cert.projectTitle}"
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '1rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>
                    Faculty Mentor
                  </span>
                  <span style={{ fontSize: '0.95rem', fontWeight: '600' }}>
                    {cert.mentorName}
                  </span>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>
                    Academic Year
                  </span>
                  <span style={{ fontSize: '0.95rem', fontWeight: '600' }}>
                    {cert.academicYear}
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '1rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>
                    Issuing Authority
                  </span>
                  <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>
                    National Engineering College
                  </span>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>
                    Verification Date
                  </span>
                  <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>
                    {new Date(cert.issueDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <a 
                href={`http://${window.location.hostname}:5000${cert.certificateUrl}`} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.5rem' }}
              >
                <span>📄</span> Download Certificate PDF
              </a>
              <Link to="/login" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', padding: '0.6rem 1.5rem' }}>
                Go to Portal
              </Link>
            </div>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
      `}} />
    </div>
  );
};

export default VerifyCertificate;
