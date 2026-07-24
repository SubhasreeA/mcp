import { useEffect, useState } from 'react';
import api from '../utils/api';

const StudentDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const { data } = await api.get('/dashboard/student');
        setDashboard(data);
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

  return (
    <div className="animate-fade-in">
      <div className="topbar"><h2 className="page-title">Student Dashboard</h2></div>
      <div className="grid grid-2">
        <div className="glass-card">
          <h3 className="card-title">My Project Status</h3>
          {loading ? <p>Loading project details...</p> : project ? (
            <div>
              <h4 style={{ margin: '0 0 0.5rem', color: 'var(--accent-primary)' }}>{project.title}</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{project.abstract}</p>
              <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Status:</span>
                <span className={`badge badge-${project.status.toLowerCase().replaceAll(' ', '')}`}>{project.status}</span>
              </div>
            </div>
          ) : <p style={{ textAlign: 'center', padding: '1.5rem 0', color: 'var(--text-muted)' }}>You have not registered a project yet. Create a team and submit a proposal.</p>}
        </div>
        <div className="glass-card">
          <h3 className="card-title">Weekly Progress</h3>
          {loading ? <p>Loading progress...</p> : <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div className="flex-between" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}><span>Overall Completion</span><span>{completion}%</span></div>
              <div className="progress-container"><div className="progress-bar-fill" style={{ width: `${completion}%` }} /></div>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>LAST SUBMISSION</div>
              <div style={{ fontWeight: '600', fontSize: '0.9rem', marginTop: '0.2rem' }}>{latestProgress ? `Week ${latestProgress.weekNo} Report (${latestProgress.status})` : 'No progress report submitted yet'}</div>
            </div>
          </div>}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
