import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const StudentMeetings = () => {
  const { user } = useContext(AuthContext);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        const { data } = await api.get('/meetings');
        setMeetings(data);
      } catch (err) {
        setError('Failed to fetch scheduled meetings calendar.');
      } finally {
        setLoading(false);
      }
    };
    fetchMeetings();
  }, []);

  const getMeetingStatusBadge = (status) => {
    if (status === 'Completed') return 'badge-approved';
    if (status === 'Scheduled') return 'badge-progress';
    if (status === 'Rescheduled') return 'badge-review';
    return 'badge-rework'; // Cancelled
  };

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Meetings Calendar</h2>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="glass-card">
        <h3 className="card-title">Review meetings Schedule</h3>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading review calendar...</div>
        ) : meetings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No meetings scheduled for your team.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {meetings.map((meeting) => {
              const myAttendance = meeting.attendance.find(a => a.studentId?._id === user._id || a.studentId === user._id);
              
              return (
                <div key={meeting._id} style={{ padding: '1.25rem', border: '1px solid var(--glass-border)', borderRadius: '12px', background: 'rgba(0,0,0,0.15)' }}>
                  <div className="flex-between">
                    <div>
                      <h4 style={{ margin: 0, color: 'var(--accent-primary)', fontSize: '1.1rem' }}>{meeting.title}</h4>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        Scheduled by: <strong>{meeting.mentorId.name}</strong> ({meeting.mentorId.department})
                      </div>
                    </div>
                    <div className="flex-gap">
                      {myAttendance && (
                        <span className={`badge ${myAttendance.present ? 'badge-approved' : 'badge-rework'}`}>
                          {myAttendance.present ? 'Attended' : 'Absent'}
                        </span>
                      )}
                      <span className={`badge ${getMeetingStatusBadge(meeting.status)}`}>{meeting.status}</span>
                    </div>
                  </div>

                  <div style={{ marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem', fontSize: '0.85rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Date & Time</div>
                        <div style={{ fontWeight: '600', marginTop: '0.2rem' }}>
                          📅 {new Date(meeting.dateTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Agenda</div>
                        <div style={{ marginTop: '0.2rem' }}>{meeting.agenda}</div>
                      </div>
                    </div>

                    {meeting.status === 'Completed' && (
                      <div style={{ marginTop: '1rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Review Summary</div>
                        {meeting.discussionNotes ? (
                          <p style={{ margin: '0 0 0.5rem 0' }}><strong>Discussion:</strong> {meeting.discussionNotes}</p>
                        ) : (
                          <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', margin: '0 0 0.5rem 0' }}>No discussion notes recorded.</p>
                        )}
                        
                        {meeting.actionItems && meeting.actionItems.length > 0 && (
                          <div style={{ marginTop: '0.5rem' }}>
                            <strong>Action Items:</strong>
                            <ul style={{ margin: '0.2rem 0 0 0', paddingLeft: '1.25rem', color: 'var(--text-muted)' }}>
                              {meeting.actionItems.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentMeetings;
