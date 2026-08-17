import { useEffect, useState } from 'react';
import api from '../utils/api';

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState({ totalStudents: 0, totalMentors: 0, totalTeams: 0, totalProjects: 0, recentActivity: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/admin')
      .then(({ data }) => setDashboard(data))
      .catch((error) => console.warn('Unable to load admin dashboard', error))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    ['Total Students', dashboard.totalStudents, '🎓'],
    ['Faculties/Mentors', dashboard.totalMentors, '👨‍🏫'],
    ['Student Teams', dashboard.totalTeams, '👥'],
    ['Registered Projects', dashboard.totalProjects, '💡']
  ];

  return <div className="animate-fade-in">
    <div className="topbar"><h2 className="page-title">Admin Dashboard</h2></div>
    <div className="grid grid-4">{cards.map(([label, value, icon]) => <div className="glass-card stat-card" key={label}><div><h3 className="stat-val">{loading ? '—' : value}</h3><div className="stat-lbl">{label}</div></div><span className="stat-icon">{icon}</span></div>)}</div>
    <div className="grid grid-2">
      <div className="glass-card">
        <h3 className="card-title">System Activity Log</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Recent activities recorded by the audit system.</p>
        <div style={{ marginTop: '1rem', textAlign: 'left', fontSize: '0.85rem' }}>
          {!loading && dashboard.recentActivity.length === 0 ? <div style={{ padding: '0.5rem', color: 'var(--text-muted)' }}>No recorded activity yet.</div> : dashboard.recentActivity.map((activity) => <div key={activity._id} style={{ padding: '0.5rem', borderBottom: '1px solid rgba(13, 148, 136, 0.06)' }}><strong>{activity.action}</strong>: {activity.details} <span style={{ color: 'var(--text-muted)' }}>({new Date(activity.createdAt).toLocaleString()})</span></div>)}
        </div>
      </div>
      <div className="glass-card">
        <h3 className="card-title">Quick Actions</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Use the Students, Mentors, and Milestones pages to manage records stored in MongoDB.</p>
      </div>
    </div>
  </div>;
};

export default AdminDashboard;
