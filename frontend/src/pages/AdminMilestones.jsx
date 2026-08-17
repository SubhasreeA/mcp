import { useState, useEffect } from 'react';
import api from '../utils/api';

const AdminMilestones = () => {
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState(null);

  // Form
  const [formData, setFormData] = useState({
    title: '',
    dueDate: '',
    completionPercentage: 0,
    lateSubmissionRules: ''
  });

  const fetchMilestones = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/milestones');
      setMilestones(data);
    } catch (err) {
      setError('Failed to fetch milestones.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMilestones();
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/milestones', formData);
      setSuccess('Milestone created and broadcast successfully.');
      setShowAddModal(false);
      resetForm();
      fetchMilestones();
    } catch (err) {
      setError('Failed to create milestone.');
    }
  };

  const handleEditClick = (milestone) => {
    setSelectedMilestone(milestone);
    const dateObj = new Date(milestone.dueDate);
    const formattedDate = dateObj.toISOString().split('T')[0]; // Format for date input (YYYY-MM-DD)
    
    setFormData({
      title: milestone.title || '',
      dueDate: formattedDate || '',
      completionPercentage: milestone.completionPercentage || 0,
      lateSubmissionRules: milestone.lateSubmissionRules || ''
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.put(`/milestones/${selectedMilestone._id}`, formData);
      setSuccess('Milestone updated successfully.');
      setShowEditModal(false);
      resetForm();
      fetchMilestones();
    } catch (err) {
      setError('Failed to update milestone.');
    }
  };

  const handleDeleteClick = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete milestone: "${title}"?`)) {
      setError('');
      setSuccess('');
      try {
        await api.delete(`/milestones/${id}`);
        setSuccess('Milestone deleted successfully.');
        fetchMilestones();
      } catch (err) {
        setError('Failed to delete milestone.');
      }
    }
  };

  const calculateCountdown = (dueDateString) => {
    const due = new Date(dueDateString);
    const today = new Date();
    // Zero out times
    due.setHours(0,0,0,0);
    today.setHours(0,0,0,0);

    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return { text: 'Due Today ⚠️', class: 'badge-review' };
    if (diffDays > 0) return { text: `${diffDays} days left`, class: 'badge-progress' };
    return { text: `Overdue by ${Math.abs(diffDays)} days 🛑`, class: 'badge-rework' };
  };

  const resetForm = () => {
    setFormData({
      title: '',
      dueDate: '',
      completionPercentage: 0,
      lateSubmissionRules: ''
    });
    setSelectedMilestone(null);
  };

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Milestone & Deadline Tracking</h2>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => { resetForm(); setShowAddModal(true); }}>
            ➕ Create Milestone
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Gantt / Timeline visualization */}
      <div className="glass-card">
        <h3 className="card-title">Project Timeline & Phase Progress</h3>
        {milestones.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No milestones configured yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.5rem' }}>
            {milestones.map((m) => {
              const countdown = calculateCountdown(m.dueDate);
              return (
                <div key={m._id} style={{ padding: '1rem', border: '1px solid var(--glass-border)', borderRadius: '8px', background: 'rgba(13, 148, 136, 0.04)' }}>
                  <div className="flex-between">
                    <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{m.title}</span>
                    <span className={`badge ${countdown.class}`}>{countdown.text}</span>
                  </div>
                  
                  <div style={{ marginTop: '0.5rem' }}>
                    <div className="flex-between" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span>Due Date: {new Date(m.dueDate).toLocaleDateString()}</span>
                      <span>Target: {m.completionPercentage}% Complete</span>
                    </div>
                    <div className="progress-container" style={{ height: '6px', marginTop: '0.25rem' }}>
                      <div className="progress-bar-fill" style={{ width: `${m.completionPercentage}%` }}></div>
                    </div>
                  </div>

                  {m.lateSubmissionRules && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--status-rework)', marginTop: '0.5rem', fontStyle: 'italic' }}>
                      ⚠️ Late Rule: {m.lateSubmissionRules}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Milestones Directory */}
      <div className="glass-card">
        <h3 className="card-title">Milestone Configurations</h3>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading milestones...</div>
        ) : milestones.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No milestones configured.
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Milestone Title</th>
                  <th>Due Date</th>
                  <th>Target Completion</th>
                  <th>Late Submission Rules</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {milestones.map((milestone) => (
                  <tr key={milestone._id}>
                    <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{milestone.title}</td>
                    <td>{new Date(milestone.dueDate).toLocaleDateString()}</td>
                    <td>{milestone.completionPercentage}%</td>
                    <td>{milestone.lateSubmissionRules || 'None'}</td>
                    <td>
                      <div className="flex-gap" style={{ gap: '0.5rem' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleEditClick(milestone)}>
                          ✏️ Edit
                        </button>
                        <button className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleDeleteClick(milestone._id, milestone.title)}>
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Milestone Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => { setShowAddModal(false); resetForm(); }}>&times;</button>
            <h3 className="modal-title">Create Milestone</h3>
            <form onSubmit={handleAddSubmit}>
              <div className="form-group">
                <label className="form-label">Milestone Title</label>
                <input type="text" name="title" className="form-control" placeholder="e.g. Proposal Submission" value={formData.title} onChange={handleInputChange} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Due Date</label>
                  <input type="date" name="dueDate" className="form-control" value={formData.dueDate} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Target Completion Percentage</label>
                  <input type="number" name="completionPercentage" className="form-control" min="0" max="100" value={formData.completionPercentage} onChange={handleInputChange} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Late Submission Penalty Rules</label>
                <textarea name="lateSubmissionRules" className="form-control" placeholder="e.g. 5% mark deduction per day late" value={formData.lateSubmissionRules} onChange={handleInputChange}></textarea>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                Publish Milestone & Notify Users
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Milestone Modal */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => { setShowEditModal(false); resetForm(); }}>&times;</button>
            <h3 className="modal-title">Edit Milestone Details</h3>
            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label className="form-label">Milestone Title</label>
                <input type="text" name="title" className="form-control" value={formData.title} onChange={handleInputChange} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Due Date</label>
                  <input type="date" name="dueDate" className="form-control" value={formData.dueDate} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Target Completion Percentage</label>
                  <input type="number" name="completionPercentage" className="form-control" min="0" max="100" value={formData.completionPercentage} onChange={handleInputChange} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Late Submission Penalty Rules</label>
                <textarea name="lateSubmissionRules" className="form-control" value={formData.lateSubmissionRules} onChange={handleInputChange}></textarea>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMilestones;
