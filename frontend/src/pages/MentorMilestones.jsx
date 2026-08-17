import { useState, useEffect } from 'react';
import api from '../utils/api';

const MentorMilestones = () => {
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMilestones = async () => {
      try {
        const { data } = await api.get('/milestones');
        setMilestones(data);
      } catch (err) {
        setError('Failed to fetch milestones.');
      } finally {
        setLoading(false);
      }
    };
    fetchMilestones();
  }, []);

  const calculateCountdown = (dueDateString) => {
    const due = new Date(dueDateString);
    const today = new Date();
    due.setHours(0,0,0,0);
    today.setHours(0,0,0,0);

    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return { text: 'Due Today ⚠️', class: 'badge-review' };
    if (diffDays > 0) return { text: `${diffDays} days left`, class: 'badge-progress' };
    return { text: `Overdue by ${Math.abs(diffDays)} days 🛑`, class: 'badge-rework' };
  };

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Milestones & Deadlines Checklist</h2>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="glass-card">
        <h3 className="card-title">Academic Milestones & Countdown</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          Monitor target completion milestones configured by the course administrator. Use this timeline to review weekly submissions alignment.
        </p>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading academic checkpoints...</div>
        ) : milestones.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No milestones configured by course admin.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {milestones.map((m) => {
              const countdown = calculateCountdown(m.dueDate);
              return (
                <div key={m._id} style={{ padding: '1.25rem', border: '1px solid var(--glass-border)', borderRadius: '10px', background: 'rgba(13, 148, 136, 0.04)' }}>
                  <div className="flex-between">
                    <span style={{ fontWeight: 'bold', fontSize: '1rem', color: 'var(--accent-primary)' }}>{m.title}</span>
                    <span className={`badge ${countdown.class}`}>{countdown.text}</span>
                  </div>
                  
                  <div style={{ marginTop: '0.5rem' }}>
                    <div className="flex-between" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <span>Deadline Date: {new Date(m.dueDate).toLocaleDateString()}</span>
                      <span>Target Phase Completion: {m.completionPercentage}%</span>
                    </div>
                    <div className="progress-container" style={{ height: '6px', marginTop: '0.3rem' }}>
                      <div className="progress-bar-fill" style={{ width: `${m.completionPercentage}%` }}></div>
                    </div>
                  </div>

                  {m.lateSubmissionRules && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--status-rework)', marginTop: '0.5rem', fontStyle: 'italic' }}>
                      ⚠️ Late Penalty Policy: {m.lateSubmissionRules}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MentorMilestones;
