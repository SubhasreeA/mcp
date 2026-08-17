import { useState, useEffect } from 'react';
import api from '../utils/api';

const MentorReviews = () => {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal states
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  
  // Review form states
  const [reviewStatus, setReviewStatus] = useState('Approved');
  const [mentorComments, setMentorComments] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/progress/review-queue');
      setQueue(data);
    } catch (err) {
      setError('Failed to fetch pending reviews queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleReviewClick = (report) => {
    setSelectedReport(report);
    setReviewStatus(report.status === 'Pending' ? 'Approved' : report.status);
    setMentorComments(report.mentorComments || '');
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await api.put(`/progress/${selectedReport._id}/review`, {
        status: reviewStatus,
        mentorComments
      });
      setSuccess(`Week ${selectedReport.weekNo} report review for team "${selectedReport.teamId.name}" logged successfully.`);
      setShowReviewModal(false);
      fetchQueue();
    } catch (err) {
      setError('Failed to log review decision.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const s = status.toLowerCase().replace(' ', '');
    return `badge-${s}`;
  };

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Progress Reviews Queue</h2>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="glass-card">
        <h3 className="card-title">Pending Weekly progress Reports</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          Evaluate weekly progress reports submitted by your allocated student teams. You can approve their work or request rework with comments.
        </p>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading review queue...</div>
        ) : queue.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            🎉 No reports pending review. All teams are up to date!
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Team</th>
                  <th>Week</th>
                  <th>Tasks Completed</th>
                  <th>Problems Faced</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {queue.map((report) => (
                  <tr key={report._id}>
                    <td style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>
                      {report.teamId ? report.teamId.name : 'Unknown Team'}
                    </td>
                    <td style={{ fontWeight: 'bold' }}>Week {report.weekNo}</td>
                    <td style={{ maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {report.tasksCompleted}
                    </td>
                    <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--status-rework)' }}>
                      {report.problemsFaced || 'None'}
                    </td>
                    <td><strong>{report.progressPercentage}%</strong></td>
                    <td>
                      <span className={`badge ${getStatusBadge(report.status)}`}>{report.status}</span>
                    </td>
                    <td>
                      <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleReviewClick(report)}>
                        ✏️ Evaluate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Dialog Modal */}
      {showReviewModal && selectedReport && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <button className="modal-close" onClick={() => setShowReviewModal(false)}>&times;</button>
            <h3 className="modal-title">Evaluate Weekly Report</h3>
            
            <div style={{ background: 'rgba(13, 148, 136, 0.06)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
              <div><strong>Team:</strong> {selectedReport.teamId?.name} | Submitted by {selectedReport.submittedBy?.name}</div>
              <div style={{ marginTop: '0.5rem' }}><strong>Completed:</strong> {selectedReport.tasksCompleted}</div>
              {selectedReport.problemsFaced && (
                <div style={{ marginTop: '0.5rem', color: 'var(--status-rework)' }}><strong>Issues:</strong> {selectedReport.problemsFaced}</div>
              )}
              {selectedReport.nextWeekPlan && (
                <div style={{ marginTop: '0.5rem' }}><strong>Next Plan:</strong> {selectedReport.nextWeekPlan}</div>
              )}
              {selectedReport.githubCommits && (
                <div style={{ marginTop: '0.5rem', fontFamily: 'monospace' }}><strong>Github:</strong> {selectedReport.githubCommits}</div>
              )}
            </div>

            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label className="form-label">Review Status Decision</label>
                <select 
                  className="form-control"
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value)}
                >
                  <option value="Approved">Approved ✅</option>
                  <option value="Reviewed">Reviewed 👁️</option>
                  <option value="Rework Required">Rework Required 🛑</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Feedback Comments / Instructions</label>
                <textarea
                  className="form-control"
                  placeholder="Explain why rework is required or comment on their technical progress..."
                  value={mentorComments}
                  onChange={(e) => setMentorComments(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={submitting}>
                {submitting ? 'Saving Review Decision...' : '💾 Submit Evaluation'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MentorReviews;
