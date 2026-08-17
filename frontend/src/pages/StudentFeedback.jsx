import { useState, useEffect } from 'react';
import api from '../utils/api';

const StudentFeedback = () => {
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const { data } = await api.get('/feedbacks');
        if (data && data.length > 0) {
          setFeedback(data[0]); // Get the latest feedback for the team
        }
      } catch (err) {
        setError('Failed to fetch marks and evaluation feedback.');
      } finally {
        setLoading(false);
      }
    };
    fetchFeedback();
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading marks card...</div>;
  }

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Marks & Evaluation Card</h2>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {!feedback ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>
            ⏳ No evaluation has been published for your project yet. Check back after your next milestone review meeting.
          </p>
        </div>
      ) : (
        <div className="grid grid-2">
          {/* Cumulative Score Card */}
          <div className="glass-card">
            <h3 className="card-title">Rubric Score Breakdown</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.5rem' }}>
              <div>
                <div className="flex-between" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span>Technical Progress</span>
                  <span>{feedback.marks.technicalProgress} / 20</span>
                </div>
                <div className="progress-container" style={{ height: '6px' }}>
                  <div className="progress-bar-fill" style={{ width: `${(feedback.marks.technicalProgress / 20) * 100}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex-between" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span>Documentation</span>
                  <span>{feedback.marks.documentation} / 10</span>
                </div>
                <div className="progress-container" style={{ height: '6px' }}>
                  <div className="progress-bar-fill" style={{ width: `${(feedback.marks.documentation / 10) * 100}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex-between" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span>Communication Skills</span>
                  <span>{feedback.marks.communication} / 10</span>
                </div>
                <div className="progress-container" style={{ height: '6px' }}>
                  <div className="progress-bar-fill" style={{ width: `${(feedback.marks.communication / 10) * 100}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex-between" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span>Innovation & Research</span>
                  <span>{feedback.marks.innovation} / 10</span>
                </div>
                <div className="progress-container" style={{ height: '6px' }}>
                  <div className="progress-bar-fill" style={{ width: `${(feedback.marks.innovation / 10) * 100}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex-between" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span>Code Quality & Architecture</span>
                  <span>{feedback.marks.codeQuality} / 10</span>
                </div>
                <div className="progress-container" style={{ height: '6px' }}>
                  <div className="progress-bar-fill" style={{ width: `${(feedback.marks.codeQuality / 10) * 100}%` }}></div>
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid rgba(13, 148, 136, 0.06)', paddingTop: '1rem', marginTop: '1.5rem' }}>
              <div className="flex-between">
                <span style={{ fontWeight: 'bold' }}>Total Mark Share Score:</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>
                  {Object.values(feedback.marks).reduce((sum, v) => sum + v, 0)} / 60
                </span>
              </div>
            </div>
          </div>

          {/* Star rating & Signatures */}
          <div className="glass-card">
            <h3 className="card-title">Mentor Evaluation Remarks</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>STAR EVALUATION</div>
                <div style={{ fontSize: '1.5rem', marginTop: '0.25rem' }}>
                  {'⭐'.repeat(feedback.starRating)}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>MENTOR COMMENTS</div>
                <div style={{
                  fontSize: '0.95rem',
                  lineHeight: '1.6',
                  color: 'var(--text-primary)',
                  background: 'rgba(13, 148, 136, 0.06)',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid var(--glass-border)',
                  marginTop: '0.25rem'
                }}>
                  {feedback.comments}
                </div>
              </div>

              <div style={{
                marginTop: 'auto',
                padding: '0.75rem',
                border: '1px dashed var(--glass-border)',
                borderRadius: '8px',
                background: 'rgba(25, 135, 84, 0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>DIGITAL SIGNATURE APPROVAL</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#059669', fontFamily: 'monospace' }}>
                    ✍️ {feedback.digitalSignature}
                  </div>
                </div>
                <span className="badge badge-approved" style={{ fontSize: '0.65rem' }}>Approved✓</span>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentFeedback;
