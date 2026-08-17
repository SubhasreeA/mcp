import { useEffect, useState } from 'react';
import api from '../utils/api';

const MentorDashboard = () => {
  const [dashboard, setDashboard] = useState({ assignedTeams: 0, pendingReviews: 0, upcomingMeetings: 0, reviewQueue: [] });

  useEffect(() => {
    api.get('/dashboard/mentor').then(({ data }) => setDashboard(data)).catch((error) => console.warn('Unable to load mentor dashboard', error));
  }, []);

  const cards = [
    ['Assigned Teams', dashboard.assignedTeams, '👥'],
    ['Pending Reviews', dashboard.pendingReviews, '🕒'],
    ['Upcoming Meetings', dashboard.upcomingMeetings, '🤝']
  ];

  return <div className="animate-fade-in">
    <div className="topbar"><h2 className="page-title">Mentor Dashboard</h2></div>
    <div className="grid grid-3">{cards.map(([label, value, icon]) => <div className="glass-card stat-card" key={label}><div><h3 className="stat-val">{value}</h3><div className="stat-lbl">{label}</div></div><span className="stat-icon">{icon}</span></div>)}</div>
    <div className="glass-card">
      <h3 className="card-title">Review Queue</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Weekly progress updates submitted by your student teams awaiting validation.</p>
      {dashboard.reviewQueue?.length ? dashboard.reviewQueue.map((report) => <div key={report._id} style={{ padding: '0.75rem 0', borderBottom: '1px solid rgba(13, 148, 136, 0.06)' }}><strong>{report.teamId?.name || 'Team'} — Week {report.weekNo}</strong><span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>{report.progressPercentage}% complete</span></div>) : <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No pending weekly reviews in queue.</div>}
    </div>
  </div>;
};

export default MentorDashboard;
