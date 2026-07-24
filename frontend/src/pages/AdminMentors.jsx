import { useState, useEffect } from 'react';
import api from '../utils/api';

const AdminMentors = () => {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    department: '',
    phone: '',
    status: 'Active'
  });

  const fetchMentors = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/mentors', {
        params: {
          search,
          department: deptFilter
        }
      });
      setMentors(data);
    } catch (err) {
      setError('Failed to fetch mentors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentors();
  }, [search, deptFilter]);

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
      await api.post('/mentors', formData);
      setSuccess('Mentor added successfully.');
      setShowAddModal(false);
      resetForm();
      fetchMentors();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add mentor.');
    }
  };

  const handleEditClick = (mentor) => {
    setSelectedMentor(mentor);
    setFormData({
      name: mentor.name || '',
      email: mentor.email || '',
      password: '',
      department: mentor.department || '',
      phone: mentor.phone || '',
      status: mentor.status || 'Active'
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.put(`/mentors/${selectedMentor._id}`, formData);
      setSuccess('Mentor updated successfully.');
      setShowEditModal(false);
      resetForm();
      fetchMentors();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update mentor.');
    }
  };

  const handleDeleteClick = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete mentor ${name}?`)) {
      setError('');
      setSuccess('');
      try {
        await api.delete(`/mentors/${id}`);
        setSuccess('Mentor deleted successfully.');
        fetchMentors();
      } catch (err) {
        setError('Failed to delete mentor.');
      }
    }
  };

  const handleAutoAllocate = async () => {
    if (window.confirm('Do you want to run the Auto Mentor Allocation algorithm? This will distribute unallocated teams equally among active mentors.')) {
      setError('');
      setSuccess('');
      try {
        const { data } = await api.post('/mentors/allocate');
        setSuccess(data.message);
        fetchMentors();
      } catch (err) {
        setError(err.response?.data?.message || 'Allocation algorithm failed.');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      department: '',
      phone: '',
      status: 'Active'
    });
    setSelectedMentor(null);
  };

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Mentor Management</h2>
        <div className="topbar-actions flex-gap">
          <button className="btn btn-secondary" onClick={handleAutoAllocate}>
            ⚡ Auto Allocate Mentors
          </button>
          <button className="btn btn-primary" onClick={() => { resetForm(); setShowAddModal(true); }}>
            ➕ Add Mentor
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Filters and search */}
      <div className="glass-card">
        <h3 className="card-title">Search & Filter Mentors</h3>
        <div className="form-row">
          <div style={{ flexGrow: 2 }}>
            <input
              type="text"
              placeholder="Search by Name or Email..."
              className="form-control"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div>
            <select
              className="form-control"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="">All Departments</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Information Technology">IT</option>
              <option value="Electrical Engineering">EEE</option>
              <option value="Electronics Engineering">ECE</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mentor Directory Table */}
      <div className="glass-card">
        <h3 className="card-title">Faculty Mentor Directory</h3>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading directory...</div>
        ) : mentors.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No mentors found.
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Assigned Teams (Workload)</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mentors.map((mentor) => (
                  <tr key={mentor._id}>
                    <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{mentor.name}</td>
                    <td>{mentor.department}</td>
                    <td>{mentor.email}</td>
                    <td>{mentor.phone || 'N/A'}</td>
                    <td>
                      <div className="flex-gap" style={{ justifyContent: 'flex-start' }}>
                        <span style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>
                          {mentor.workload}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>teams</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${mentor.status === 'Active' ? 'badge-approved' : 'badge-rework'}`}>
                        {mentor.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex-gap" style={{ gap: '0.5rem' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleEditClick(mentor)}>
                          ✏️ Edit
                        </button>
                        <button className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleDeleteClick(mentor._id, mentor.name)}>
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

      {/* Add Mentor Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => { setShowAddModal(false); resetForm(); }}>&times;</button>
            <h3 className="modal-title">Add Faculty Mentor</h3>
            <form onSubmit={handleAddSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" name="name" className="form-control" value={formData.name} onChange={handleInputChange} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" name="email" className="form-control" value={formData.email} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input type="password" name="password" className="form-control" placeholder="Default: password123" value={formData.password} onChange={handleInputChange} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <input type="text" name="department" className="form-control" placeholder="Computer Science" value={formData.department} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input type="text" name="phone" className="form-control" value={formData.phone} onChange={handleInputChange} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                Create Mentor Account
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Mentor Modal */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => { setShowEditModal(false); resetForm(); }}>&times;</button>
            <h3 className="modal-title">Edit Mentor Details</h3>
            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" name="name" className="form-control" value={formData.name} onChange={handleInputChange} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" name="email" className="form-control" value={formData.email} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password (leave blank to keep current)</label>
                  <input type="password" name="password" className="form-control" placeholder="Enter new password" value={formData.password} onChange={handleInputChange} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <input type="text" name="department" className="form-control" value={formData.department} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input type="text" name="phone" className="form-control" value={formData.phone} onChange={handleInputChange} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Account Status</label>
                <select name="status" className="form-control" value={formData.status} onChange={handleInputChange}>
                  <option value="Active">Active</option>
                  <option value="Suspended">Suspended</option>
                </select>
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

export default AdminMentors;
