import { useState, useEffect } from 'react';
import api from '../utils/api';

const MentorMeetings = () => {
  const [meetings, setMeetings] = useState([]);
  const [projects, setProjects] = useState([]); // to extract assigned teams
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);

  // Form - Schedule
  const [formData, setFormData] = useState({
    title: '',
    agenda: '',
    dateTime: '',
    teamId: ''
  });

  // Form - Update / Log Attendance & Notes
  const [notesData, setNotesData] = useState({
    status: 'Completed',
    discussionNotes: '',
    actionItemsText: '', // comma separated or lines
    attendance: [] // array of { studentId, present }
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const meetRes = await api.get('/meetings');
      setMeetings(meetRes.data);

      const projRes = await api.get('/projects');
      setProjects(projRes.data);
    } catch (err) {
      setError('Failed to fetch meetings and projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.teamId) {
      setError('Please select a student team');
      return;
    }
    setError('');
    setSuccess('');

    try {
      await api.post('/meetings', formData);
      setSuccess(`Meeting "${formData.title}" scheduled successfully.`);
      setShowAddModal(false);
      setFormData({ title: '', agenda: '', dateTime: '', teamId: '' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to schedule meeting.');
    }
  };

  const handleEditClick = (meeting) => {
    setSelectedMeeting(meeting);
    setNotesData({
      status: meeting.status || 'Completed',
      discussionNotes: meeting.discussionNotes || '',
      actionItemsText: meeting.actionItems ? meeting.actionItems.join('\n') : '',
      attendance: meeting.attendance.map(a => ({
        studentId: a.studentId._id || a.studentId,
        name: a.studentId.name || 'Student',
        present: a.present
      }))
    });
    setShowEditModal(true);
  };

  const handleAttendanceToggle = (studentId) => {
    setNotesData(prev => ({
      ...prev,
      attendance: prev.attendance.map(a => a.studentId === studentId ? { ...a, present: !a.present } : a)
    }));
  };

  const handleNotesChange = (e) => {
    setNotesData({
      ...notesData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.put(`/meetings/${selectedMeeting._id}`, {
        status: notesData.status,
        discussionNotes: notesData.discussionNotes,
        actionItems: notesData.actionItemsText.split('\n').map(s => s.trim()).filter(Boolean),
        attendance: notesData.attendance.map(a => ({
          studentId: a.studentId,
          present: a.present
        }))
      });
      setSuccess('Meeting review log updated successfully.');
      setShowEditModal(false);
      fetchData();
    } catch (err) {
      setError('Failed to update meeting details.');
    }
  };

  const getMeetingStatusBadge = (status) => {
    if (status === 'Completed') return 'badge-approved';
    if (status === 'Scheduled') return 'badge-progress';
    if (status === 'Rescheduled') return 'badge-review';
    return 'badge-rework'; // Cancelled
  };

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Meetings & Reviews Coordinator</h2>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            📅 Schedule Review Slot
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="glass-card">
        <h3 className="card-title">Scheduled Review slots</h3>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading meetings tracker...</div>
        ) : meetings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No meetings scheduled yet. Create a slot to review student progress.
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Topic</th>
                  <th>Team</th>
                  <th>Date & Time</th>
                  <th>Agenda</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {meetings.map((meeting) => (
                  <tr key={meeting._id}>
                    <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{meeting.title}</td>
                    <td>{meeting.teamId ? meeting.teamId.name : 'N/A'}</td>
                    <td>{new Date(meeting.dateTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</td>
                    <td>{meeting.agenda}</td>
                    <td>
                      <span className={`badge ${getMeetingStatusBadge(meeting.status)}`}>{meeting.status}</span>
                    </td>
                    <td>
                      <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleEditClick(meeting)}>
                        ✏️ Log Review Notes
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Schedule Meeting Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setShowAddModal(false)}>&times;</button>
            <h3 className="modal-title">Schedule Review Meeting</h3>
            <form onSubmit={handleScheduleSubmit}>
              <div className="form-group">
                <label className="form-label">Meeting Title</label>
                <input type="text" name="title" className="form-control" placeholder="e.g. Sprint 1 Review" value={formData.title} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label className="form-label font-bold">Select Team</label>
                <select name="teamId" className="form-control" value={formData.teamId} onChange={handleInputChange} required>
                  <option value="">Choose Assigned Team</option>
                  {projects.map(p => (
                    p.teamId && <option key={p.teamId._id} value={p.teamId._id}>{p.teamId.name} ({p.title})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Date & Time</label>
                <input type="datetime-local" name="dateTime" className="form-control" value={formData.dateTime} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Agenda</label>
                <textarea name="agenda" className="form-control" placeholder="Define meeting points..." value={formData.agenda} onChange={handleInputChange} required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                Schedule & Email Team
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Log Review Notes Modal */}
      {showEditModal && selectedMeeting && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <button className="modal-close" onClick={() => setShowEditModal(false)}>&times;</button>
            <h3 className="modal-title">Log Review Notes: {selectedMeeting.title}</h3>
            
            <form onSubmit={handleUpdateSubmit}>
              <div className="grid grid-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Meeting Status</label>
                  <select name="status" className="form-control" value={notesData.status} onChange={handleNotesChange}>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Rescheduled">Rescheduled</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                
                {/* Attendance Checkbox List */}
                <div className="form-group">
                  <label className="form-label">Record Student Attendance</label>
                  <div style={{ maxHeight: '120px', overflowY: 'auto', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '8px', background: 'rgba(13, 148, 136, 0.08)' }}>
                    {notesData.attendance.map(a => (
                      <div key={a.studentId} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.25rem 0' }}>
                        <input
                          type="checkbox"
                          checked={a.present}
                          onChange={() => handleAttendanceToggle(a.studentId)}
                          style={{ cursor: 'pointer' }}
                        />
                        <span style={{ fontSize: '0.85rem' }}>{a.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Discussion Notes</label>
                <textarea
                  name="discussionNotes"
                  className="form-control"
                  placeholder="Record summary of issues discussed, codebase review results, etc..."
                  value={notesData.discussionNotes}
                  onChange={handleNotesChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Action Items (One item per line)</label>
                <textarea
                  name="actionItemsText"
                  className="form-control"
                  placeholder="e.g. Fix JWT session cookies&#10;Implement backend schemas&#10;Add unit tests"
                  value={notesData.actionItemsText}
                  onChange={handleNotesChange}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                💾 Save Review Notes & Deliverables
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MentorMeetings;
