import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const StudentTeam = () => {
  const { user } = useContext(AuthContext);
  const [hasTeam, setHasTeam] = useState(false);
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Creation state
  const [teamName, setTeamName] = useState('');
  
  // Add Member state
  const [memberRegNo, setMemberRegNo] = useState('');
  
  // Edit Contribution states
  const [editContributions, setEditContributions] = useState(false);
  const [contributionsData, setContributionsData] = useState([]); // local array to edit

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchTeamDetails = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/teams/my-team');
      setHasTeam(data.hasTeam);
      if (data.hasTeam) {
        setTeam(data.team);
        // Initialize local contributions state
        setContributionsData(data.team.members.map(member => {
          const contrib = data.team.contributions.find(c => c.studentId === member._id);
          return {
            studentId: member._id,
            name: member.name,
            percentage: contrib ? contrib.percentage : 0
          };
        }));
      }
    } catch (err) {
      setError('Failed to load team details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamDetails();
  }, []);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!teamName) return;
    setError('');
    setSuccess('');
    try {
      await api.post('/teams', { name: teamName });
      setSuccess(`Team "${teamName}" created successfully!`);
      fetchTeamDetails();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create team.');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberRegNo) return;
    setError('');
    setSuccess('');
    try {
      await api.post('/teams/members', { registerNo: memberRegNo });
      setSuccess('Teammate added successfully.');
      setMemberRegNo('');
      fetchTeamDetails();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add member.');
    }
  };

  const handleRemoveMember = async (id, name) => {
    if (window.confirm(`Are you sure you want to remove teammate ${name} from this team?`)) {
      setError('');
      setSuccess('');
      try {
        await api.delete(`/teams/members/${id}`);
        setSuccess('Member removed successfully.');
        fetchTeamDetails();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to remove member.');
      }
    }
  };

  const handleContribChange = (studentId, value) => {
    setContributionsData(prev => 
      prev.map(c => c.studentId === studentId ? { ...c, percentage: value } : c)
    );
  };

  const handleSaveContributions = async () => {
    // Validate sums to 100
    const total = contributionsData.reduce((sum, c) => sum + Number(c.percentage), 0);
    if (total !== 100) {
      setError(`Percentages must sum up to exactly 100%. Current sum: ${total}%`);
      return;
    }

    setError('');
    setSuccess('');
    try {
      await api.put('/teams/contributions', {
        contributions: contributionsData.map(c => ({
          studentId: c.studentId,
          percentage: Number(c.percentage)
        }))
      });
      setSuccess('Contribution percentages updated successfully!');
      setEditContributions(false);
      fetchTeamDetails();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save contributions.');
    }
  };

  const isLeader = team && team.leaderId._id === user._id;

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading team configuration...</div>;
  }

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Team Management</h2>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {!hasTeam ? (
        /* Create Team Panel */
        <div className="glass-card" style={{ maxWidth: '600px', margin: '2rem auto' }}>
          <h3 className="card-title">Form a Project Team</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Collaborative projects require forming a team first. Once you create a team, you will act as the Team Leader and can add your classmates using their Register Numbers.
          </p>
          <form onSubmit={handleCreateTeam}>
            <div className="form-group">
              <label className="form-label">Team Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Code Knights / IT Team Alpha"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              👥 Create Team & Become Leader
            </button>
          </form>
        </div>
      ) : (
        /* Team Dashboard Panel */
        <div className="grid grid-2">
          {/* Members list */}
          <div className="glass-card">
            <div className="flex-between" style={{ borderBottom: '1px solid rgba(13, 148, 136, 0.06)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              <h3 className="card-title" style={{ border: 'none', margin: 0 }}>Team: {team.name}</h3>
              {isLeader && (
                <span className="badge badge-admin">Team Leader</span>
              )}
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              Leader: <strong>{team.leaderId.name}</strong> ({team.leaderId.registerNo})
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {team.members.map((member) => {
                const contrib = team.contributions.find(c => c.studentId === member._id);
                return (
                  <div key={member._id} style={{ padding: '0.75rem', border: '1px solid var(--glass-border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '600' }}>{member.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Reg No: {member.registerNo} | {member.year} {member.department}
                      </div>
                    </div>
                    
                    <div className="flex-gap">
                      <span className="badge badge-approved">{contrib ? contrib.percentage : 0}% Work Share</span>
                      {isLeader && member._id !== user._id && (
                        <button 
                          className="btn btn-danger" 
                          style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}
                          onClick={() => handleRemoveMember(member._id, member.name)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            
            {isLeader && team.members.length < 5 && (
              <form onSubmit={handleAddMember} className="flex-gap" style={{ marginTop: '1.5rem', alignItems: 'flex-end' }}>
                <div style={{ flexGrow: 1 }}>
                  <label className="form-label">Add Teammate (Register No)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. 312217104002"
                    value={memberRegNo}
                    onChange={(e) => setMemberRegNo(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary">➕ Add</button>
              </form>
            )}
          </div>

          {/* Contribution tracking & settings */}
          <div className="glass-card">
            <h3 className="card-title">Team Workload Contribution</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              Assign work allocation shares for each team member. This acts as a transparency tracker for mentor evaluations.
            </p>

            {editContributions ? (
              <div>
                {contributionsData.map((c) => (
                  <div key={c.studentId} className="form-group" style={{ borderBottom: '1px solid rgba(13, 148, 136, 0.04)', paddingBottom: '0.75rem' }}>
                    <div className="flex-between" style={{ marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '0.9rem' }}>{c.name}</span>
                      <span style={{ fontWeight: 'bold' }}>{c.percentage}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      className="form-control"
                      style={{ padding: 0, height: '8px', cursor: 'pointer' }}
                      value={c.percentage}
                      onChange={(e) => handleContribChange(c.studentId, e.target.value)}
                    />
                  </div>
                ))}

                <div className="flex-gap" style={{ marginTop: '1.5rem' }}>
                  <button className="btn btn-primary" onClick={handleSaveContributions} style={{ flexGrow: 1 }}>
                    💾 Save Allocations
                  </button>
                  <button className="btn btn-secondary" onClick={() => setEditContributions(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {team.members.map((member) => {
                    const contrib = team.contributions.find(c => c.studentId === member._id);
                    const percentage = contrib ? contrib.percentage : 0;
                    return (
                      <div key={member._id}>
                        <div className="flex-between" style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                          <span>{member.name}</span>
                          <span style={{ fontWeight: 'bold' }}>{percentage}%</span>
                        </div>
                        <div className="progress-container" style={{ height: '8px', margin: 0 }}>
                          <div className="progress-bar-fill" style={{ width: `${percentage}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {isLeader && (
                  <button 
                    className="btn btn-secondary" 
                    style={{ width: '100%', marginTop: '1.5rem' }}
                    onClick={() => setEditContributions(true)}
                  >
                    ✏️ Adjust Contribution Ratios
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentTeam;
