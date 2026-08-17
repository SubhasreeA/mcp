import { useState, useEffect } from 'react';
import api from '../utils/api';

const MentorFeedback = () => {
  const [projects, setProjects] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Selected evaluation target
  const [selectedProj, setSelectedProj] = useState(null);

  // Form states
  const [marks, setMarks] = useState({
    technicalProgress: 0,
    documentation: 0,
    communication: 0,
    innovation: 0,
    codeQuality: 0
  });
  const [starRating, setStarRating] = useState(5);
  const [comments, setComments] = useState('');
  const [signName, setSignName] = useState('');
  const [isSigned, setIsSigned] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const projRes = await api.get('/projects');
      setProjects(projRes.data);

      const feedRes = await api.get('/feedbacks');
      setFeedbacks(feedRes.data);
    } catch (err) {
      setError('Failed to fetch projects and feedback logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleProjectSelect = (proj) => {
    setSelectedProj(proj);
    // Reset form or load existing if exists
    const existing = feedbacks.find(f => f.projectId?._id === proj._id || f.projectId === proj._id);
    if (existing) {
      setMarks({
        technicalProgress: existing.marks.technicalProgress || 0,
        documentation: existing.marks.documentation || 0,
        communication: existing.marks.communication || 0,
        innovation: existing.marks.innovation || 0,
        codeQuality: existing.marks.codeQuality || 0
      });
      setStarRating(existing.starRating || 5);
      setComments(existing.comments || '');
      setSignName(existing.digitalSignature || '');
      setIsSigned(!!existing.digitalSignature);
    } else {
      setMarks({ technicalProgress: 0, documentation: 0, communication: 0, innovation: 0, codeQuality: 0 });
      setStarRating(5);
      setComments('');
      setSignName('');
      setIsSigned(false);
    }
  };

  const handleMarkChange = (e) => {
    const { name, value } = e.target;
    const maxLimits = {
      technicalProgress: 20,
      documentation: 10,
      communication: 10,
      innovation: 10,
      codeQuality: 10
    };
    
    // Constraint check
    let val = Number(value);
    if (val < 0) val = 0;
    if (val > maxLimits[name]) val = maxLimits[name];

    setMarks(prev => ({
      ...prev,
      [name]: val
    }));
  };

  const handleSubmitEvaluation = async (e) => {
    e.preventDefault();
    if (!isSigned || !signName) {
      setError('Please tick the digital approval box and type your signature name.');
      return;
    }

    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await api.post('/feedbacks', {
        projectId: selectedProj._id,
        teamId: selectedProj.teamId._id,
        marks,
        starRating,
        comments,
        digitalSignature: signName
      });
      setSuccess(`Project evaluation for team "${selectedProj.teamId.name}" logged successfully.`);
      setSelectedProj(null);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  const totalMarks = Object.values(marks).reduce((sum, val) => sum + val, 0);

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Digital Marks & Feedback Evaluation</h2>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="grid grid-2">
        {/* Allocated Teams List */}
        <div className="glass-card">
          <h3 className="card-title">Assigned Projects Checklist</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
            Select a project team from the directory below to grade their milestones and record digital marks.
          </p>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>Loading assigned projects...</div>
          ) : projects.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No teams assigned to you yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {projects.map((p) => {
                const isSelected = selectedProj && selectedProj._id === p._id;
                const hasGrade = feedbacks.some(f => f.projectId?._id === p._id || f.projectId === p._id);
                return (
                  <div
                    key={p._id}
                    onClick={() => handleProjectSelect(p)}
                    style={{
                      padding: '1rem',
                      borderRadius: '8px',
                      border: `1px solid ${isSelected ? 'var(--accent-primary)' : 'var(--glass-border)'}`,
                      background: isSelected ? 'rgba(13, 148, 136, 0.06)' : 'rgba(13, 148, 136, 0.04)',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 'bold', color: isSelected ? 'var(--accent-primary)' : 'var(--text-primary)' }}>
                        {p.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Team: {p.teamId?.name || 'N/A'} | Domain: {p.domain}
                      </div>
                    </div>

                    <span className={`badge ${hasGrade ? 'badge-approved' : 'badge-review'}`}>
                      {hasGrade ? 'Graded ✓' : 'Pending'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Rubric Evaluation Form */}
        <div className="glass-card">
          <h3 className="card-title">Rubric Evaluation Form</h3>
          
          {!selectedProj ? (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
              👈 Choose a project team from the checklist to start grading.
            </div>
          ) : (
            <form onSubmit={handleSubmitEvaluation}>
              <div style={{ background: 'rgba(13, 148, 136, 0.06)', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>Evaluating: <strong>{selectedProj.title}</strong> (Team: {selectedProj.teamId.name})</div>
                <div>
                  <span className={`badge badge-${selectedProj.status.toLowerCase().replaceAll(' ', '')}`}>{selectedProj.status}</span>
                </div>
              </div>

              {/* Project Lifecycle Status Update */}
              <div style={{ padding: '1rem', border: '1px dashed var(--glass-border)', borderRadius: '8px', background: 'rgba(13, 148, 136, 0.04)', marginBottom: '1.25rem' }}>
                <label className="form-label">Update Project Lifecycle Status</label>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <select 
                    className="form-control" 
                    value={selectedProj.status} 
                    onChange={async (e) => {
                      try {
                        const newStatus = e.target.value;
                        const { data } = await api.put(`/projects/${selectedProj._id}/status`, { status: newStatus });
                        setSelectedProj(data);
                        setSuccess(`Project status updated to "${newStatus}" successfully.`);
                        // Update the projects list too
                        setProjects(prev => prev.map(p => p._id === data._id ? { ...p, status: newStatus } : p));
                      } catch (err) {
                        setError(err.response?.data?.message || 'Failed to update project status.');
                      }
                    }}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Approved">Approved</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              {/* Rubric Parameters */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label" style={{ margin: 0 }}>Technical Progress (Max 20)</label>
                  <input type="number" name="technicalProgress" min="0" max="20" className="form-control" style={{ width: '80px', padding: '0.25rem' }} value={marks.technicalProgress} onChange={handleMarkChange} required />
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label" style={{ margin: 0 }}>Documentation (Max 10)</label>
                  <input type="number" name="documentation" min="0" max="10" className="form-control" style={{ width: '80px', padding: '0.25rem' }} value={marks.documentation} onChange={handleMarkChange} required />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label" style={{ margin: 0 }}>Communication (Max 10)</label>
                  <input type="number" name="communication" min="0" max="10" className="form-control" style={{ width: '80px', padding: '0.25rem' }} value={marks.communication} onChange={handleMarkChange} required />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label" style={{ margin: 0 }}>Innovation (Max 10)</label>
                  <input type="number" name="innovation" min="0" max="10" className="form-control" style={{ width: '80px', padding: '0.25rem' }} value={marks.innovation} onChange={handleMarkChange} required />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label" style={{ margin: 0 }}>Code Quality (Max 10)</label>
                  <input type="number" name="codeQuality" min="0" max="10" className="form-control" style={{ width: '80px', padding: '0.25rem' }} value={marks.codeQuality} onChange={handleMarkChange} required />
                </div>
              </div>

              {/* Total Marks */}
              <div style={{ margin: '1.25rem 0', borderTop: '1px solid rgba(13, 148, 136, 0.06)', paddingTop: '1rem' }}>
                <div className="flex-between" style={{ fontWeight: 'bold' }}>
                  <span>Cumulative Score</span>
                  <span style={{ color: 'var(--accent-primary)', fontSize: '1.15rem' }}>{totalMarks} / 60 Marks</span>
                </div>
                <div className="progress-container">
                  <div className="progress-bar-fill" style={{ width: `${(totalMarks / 60) * 100}%` }}></div>
                </div>
              </div>

              {/* Star rating */}
              <div className="form-group">
                <label className="form-label">Star Evaluation ({starRating} Stars)</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  className="form-control"
                  style={{ padding: 0, height: '8px', cursor: 'pointer' }}
                  value={starRating}
                  onChange={(e) => setStarRating(Number(e.target.value))}
                />
                <div style={{ fontSize: '1.25rem', marginTop: '0.25rem' }}>
                  {'⭐'.repeat(starRating)}
                </div>
              </div>

              {/* Review Comments */}
              <div className="form-group">
                <label className="form-label">Feedback Comments / Evaluation Remarks</label>
                <textarea
                  className="form-control"
                  placeholder="Record summary observations, code errors, or presentation warnings..."
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  required
                />
              </div>

              {/* Digital signature */}
              <div style={{ padding: '0.75rem', border: '1px dashed var(--glass-border)', borderRadius: '8px', background: 'rgba(13, 148, 136, 0.04)', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={isSigned}
                    onChange={(e) => setIsSigned(e.target.checked)}
                    style={{ cursor: 'pointer' }}
                    required
                  />
                  <label className="form-label" style={{ margin: 0, textTransform: 'none' }}>
                    I authorize the digital signature approval of these marks.
                  </label>
                </div>
                {isSigned && (
                  <div style={{ marginTop: '0.5rem' }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Type your name to sign (e.g. Dr. Sarah Connor)"
                      value={signName}
                      onChange={(e) => setSignName(e.target.value)}
                      required
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                {submitting ? 'Signing digital sheet...' : '🖋️ Sign & Publish Grades'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default MentorFeedback;
