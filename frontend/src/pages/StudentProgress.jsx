import { useState, useEffect } from 'react';
import api from '../utils/api';

const StudentProgress = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    weekNo: '',
    tasksCompleted: '',
    problemsFaced: '',
    nextWeekPlan: '',
    progressPercentage: 5,
    githubCommits: ''
  });

  const fetchProgressHistory = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/progress/my-progress');
      setHistory(data);
    } catch (err) {
      setError('Failed to fetch weekly progress history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgressHistory();
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!formData.weekNo || !formData.tasksCompleted) {
      setError('Week number and completed tasks are required.');
      return;
    }

    try {
      await api.post('/progress', {
        ...formData,
        weekNo: Number(formData.weekNo),
        progressPercentage: Number(formData.progressPercentage)
      });
      setSuccess(`Week ${formData.weekNo} report submitted successfully.`);
      setFormData({
        weekNo: '',
        tasksCompleted: '',
        problemsFaced: '',
        nextWeekPlan: '',
        progressPercentage: 5,
        githubCommits: ''
      });
      fetchProgressHistory();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit report.');
    }
  };

  const getStatusBadge = (status) => {
    const s = status.toLowerCase().replace(' ', '');
    return `badge-${s}`;
  };

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Weekly Progress Tracking</h2>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="grid grid-2">
        {/* Submission Form */}
        <div className="glass-card">
          <h3 className="card-title">Submit Weekly Progress Report</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Week Number</label>
                <input
                  type="number"
                  name="weekNo"
                  className="form-control"
                  placeholder="e.g. 3"
                  min="1"
                  value={formData.weekNo}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Progress Percentage (0-100)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <input
                    type="range"
                    name="progressPercentage"
                    min="0"
                    max="100"
                    step="5"
                    className="form-control"
                    style={{ padding: 0, height: '8px', cursor: 'pointer', flexGrow: 1 }}
                    value={formData.progressPercentage}
                    onChange={handleInputChange}
                  />
                  <span style={{ fontWeight: 'bold', fontSize: '1rem', width: '40px', textRight: 'right' }}>
                    {formData.progressPercentage}%
                  </span>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Tasks Completed This Week</label>
              <textarea
                name="tasksCompleted"
                className="form-control"
                placeholder="List major features implemented, modules designed, or bugs fixed..."
                value={formData.tasksCompleted}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Problems Faced / Technical Obstacles</label>
              <textarea
                name="problemsFaced"
                className="form-control"
                placeholder="Mention any bugs, framework restrictions, or blockages..."
                value={formData.problemsFaced}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Plan for Next Week</label>
              <textarea
                name="nextWeekPlan"
                className="form-control"
                placeholder="What will you work on next?"
                value={formData.nextWeekPlan}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">GitHub Commits / Branch Details</label>
              <input
                type="text"
                name="githubCommits"
                className="form-control"
                placeholder="e.g. Commit hash, branch merge, or summary"
                value={formData.githubCommits}
                onChange={handleInputChange}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
              📈 Submit Progress Report
            </button>
          </form>
        </div>

        {/* History / Status Panel */}
        <div className="glass-card">
          <h3 className="card-title">Weekly History Log</h3>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>Loading updates history...</div>
          ) : history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No weekly updates submitted yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxHeight: '550px', overflowY: 'auto', paddingRight: '0.5rem' }}>
              {history.map((item) => (
                <div key={item._id} style={{ padding: '1rem', border: '1px solid var(--glass-border)', borderRadius: '8px', background: 'rgba(0,0,0,0.1)' }}>
                  <div className="flex-between">
                    <span style={{ fontWeight: 'bold', fontSize: '1rem', color: 'var(--accent-primary)' }}>
                      Week {item.weekNo} Report
                    </span>
                    <span className={`badge ${getStatusBadge(item.status)}`}>{item.status}</span>
                  </div>

                  <div style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
                    <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Tasks Completed:</div>
                    <p style={{ color: 'var(--text-muted)', margin: '0.2rem 0 0.5rem' }}>{item.tasksCompleted}</p>

                    {item.problemsFaced && (
                      <>
                        <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Issues faced:</div>
                        <p style={{ color: 'var(--status-rework)', margin: '0.2rem 0 0.5rem' }}>{item.problemsFaced}</p>
                      </>
                    )}

                    {item.nextWeekPlan && (
                      <>
                        <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Next Week Plan:</div>
                        <p style={{ color: 'var(--text-muted)', margin: '0.2rem 0 0.5rem' }}>{item.nextWeekPlan}</p>
                      </>
                    )}

                    <div className="flex-between" style={{ borderTop: '1px solid rgba(255,255,255,0.02)', paddingTop: '0.5rem', marginTop: '0.5rem', fontSize: '0.75rem' }}>
                      <span>Submitted by: {item.submittedBy.name}</span>
                      <span>Progress: <strong>{item.progressPercentage}%</strong></span>
                    </div>

                    {item.mentorComments && (
                      <div style={{ marginTop: '0.75rem', padding: '0.5rem 0.75rem', background: 'rgba(255, 193, 7, 0.05)', borderLeft: '3px solid var(--status-review)', borderRadius: '4px', fontSize: '0.8rem' }}>
                        <strong>Mentor Comments:</strong> {item.mentorComments}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentProgress;
