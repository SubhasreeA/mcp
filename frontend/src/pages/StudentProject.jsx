import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const StudentProject = () => {
  const { user } = useContext(AuthContext);
  const [project, setProject] = useState(null);
  const [hasTeam, setHasTeam] = useState(false);
  const [isLeader, setIsLeader] = useState(false);
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    title: '',
    abstract: '',
    domain: 'Full Stack Development',
    techStack: '',
    githubRepo: '',
    mentorId: ''
  });

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Check team
      const teamRes = await api.get('/teams/my-team');
      setHasTeam(teamRes.data.hasTeam);
      
      if (teamRes.data.hasTeam) {
        setIsLeader(teamRes.data.team.leaderId._id === user._id);
        
        // 2. Fetch project
        if (teamRes.data.team.projectId) {
          const projRes = await api.get('/projects/my-project');
          setProject(projRes.data);
        } else {
          // Fetch mentors list for registration dropdown
          const mentorsRes = await api.get('/mentors/available');
          setMentors(mentorsRes.data.filter(m => m.status === 'Active'));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/projects', formData);
      setSuccess('Project abstract submitted successfully for review!');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register project.');
    }
  };

  const statusSteps = ['Draft', 'Submitted', 'Under Review', 'Approved', 'In Progress', 'Completed'];

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading project details...</div>;
  }

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Project Registration</h2>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {!hasTeam ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>
            ⚠️ You must form or join a team before you can register a project abstract.
          </p>
        </div>
      ) : project ? (
        /* Project Dashboard & Progress Stepper */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Stepper Flow */}
          <div className="glass-card">
            <h3 className="card-title">Project Lifecycle Stage</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', marginTop: '2rem', marginBottom: '1rem', padding: '0 1rem' }}>
              {/* Connector line */}
              <div style={{
                position: 'absolute', top: '15px', left: '2rem', right: '2rem',
                height: '4px', background: 'rgba(13, 148, 136, 0.06)', zIndex: 1
              }} />
              
              {statusSteps.map((step, idx) => {
                const currentIdx = statusSteps.indexOf(project.status);
                const isPassed = idx <= currentIdx;
                const isCurrent = idx === currentIdx;

                return (
                  <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, position: 'relative' }}>
                    <div style={{
                      width: '32px', height: '32px', borderRadius: '50%',
                      background: isPassed ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                      border: isCurrent ? '3px solid var(--text-secondary)' : '1px solid var(--glass-border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: isPassed ? 'var(--bg-primary)' : 'var(--text-muted)',
                      fontWeight: 'bold', fontSize: '0.85rem'
                    }}>
                      {idx + 1}
                    </div>
                    <div style={{
                      fontSize: '0.75rem', marginTop: '0.5rem',
                      fontWeight: isCurrent ? 'bold' : 'normal',
                      color: isCurrent ? 'var(--accent-primary)' : 'var(--text-muted)'
                    }}>{step}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-2">
            {/* Details Card */}
            <div className="glass-card">
              <h3 className="card-title">Registered Proposal</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PROJECT TITLE</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>{project.title}</div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ABSTRACT PROPOSAL</div>
                  <div style={{ fontSize: '0.9rem', lineHeight: '1.5' }}>{project.abstract}</div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TECHNOLOGY STACK</div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                    {project.techStack.map(tech => (
                      <span key={tech} className="badge badge-student" style={{ fontSize: '0.7rem' }}>{tech}</span>
                    ))}
                  </div>
                </div>

                {project.githubRepo && (
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>GITHUB REPOSITORY</div>
                    <a href={project.githubRepo} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.9rem', wordBreak: 'break-all' }}>
                      🔗 {project.githubRepo}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Mentor Info */}
            <div className="glass-card">
              <h3 className="card-title">Assigned Faculty Mentor</h3>
              {project.mentorId ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>NAME</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: '600' }}>{project.mentorId.name}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DEPARTMENT</div>
                    <div style={{ fontSize: '1rem' }}>{project.mentorId.department}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>EMAIL CONTACT</div>
                    <div style={{ fontSize: '1rem' }}>{project.mentorId.email}</div>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
                  No mentor assigned yet. Wait for auto mentor allocation or admin assignment.
                </div>
              )}
            </div>
          </div>

        </div>
      ) : (
        /* Registration Form (Leader only) */
        <div className="glass-card" style={{ maxWidth: '700px', margin: '0 auto' }}>
          <h3 className="card-title">Register Project Abstract Proposal</h3>
          {!isLeader ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
              ℹ️ Only your Team Leader can fill and submit the project registration details.
            </p>
          ) : (
            <form onSubmit={handleRegisterSubmit}>
              <div className="form-group">
                <label className="form-label">Project Title</label>
                <input
                  type="text"
                  name="title"
                  className="form-control"
                  placeholder="e.g. Smart Health Monitoring System"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Proposal Abstract</label>
                <textarea
                  name="abstract"
                  className="form-control"
                  placeholder="Summarize the project's goal, implementation workflow, and core deliverables..."
                  value={formData.abstract}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Domain Selection</label>
                  <select
                    name="domain"
                    className="form-control"
                    value={formData.domain}
                    onChange={handleInputChange}
                  >
                    <option value="Full Stack Development">Full Stack Development</option>
                    <option value="Machine Learning / AI">Machine Learning / AI</option>
                    <option value="Mobile App Development">Mobile App Development</option>
                    <option value="Internet of Things (IoT)">Internet of Things (IoT)</option>
                    <option value="Blockchain Technology">Blockchain Technology</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Tech Stack (comma-separated)</label>
                  <input
                    type="text"
                    name="techStack"
                    className="form-control"
                    placeholder="React, Node.js, Express, MongoDB"
                    value={formData.techStack}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">GitHub Repository Link</label>
                  <input
                    type="url"
                    name="githubRepo"
                    className="form-control"
                    placeholder="https://github.com/username/project"
                    value={formData.githubRepo}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Request Mentor (Optional)</label>
                  <select
                    name="mentorId"
                    className="form-control"
                    value={formData.mentorId}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Preferred Mentor</option>
                    {mentors.map(m => (
                      <option key={m._id} value={m._id}>{m.name} ({m.department})</option>
                    ))}
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                🚀 Submit Project Abstract Proposal
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentProject;
