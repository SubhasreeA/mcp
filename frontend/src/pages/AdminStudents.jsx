import { useState, useEffect } from 'react';
import api from '../utils/api';

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    registerNo: '',
    department: '',
    year: '1st Year',
    phone: '',
    status: 'Active'
  });

  const [csvFile, setCsvFile] = useState(null);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/students', {
        params: {
          search,
          department: deptFilter,
          batch: yearFilter
        }
      });
      setStudents(data);
    } catch (err) {
      setError('Failed to fetch students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search, deptFilter, yearFilter]);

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
      await api.post('/students', formData);
      setSuccess('Student added successfully.');
      setShowAddModal(false);
      resetForm();
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add student.');
    }
  };

  const handleEditClick = (student) => {
    setSelectedStudent(student);
    setFormData({
      name: student.name || '',
      email: student.email || '',
      password: '', // blank by default unless changing
      registerNo: student.registerNo || '',
      department: student.department || '',
      year: student.year || '1st Year',
      phone: student.phone || '',
      status: student.status || 'Active'
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.put(`/students/${selectedStudent._id}`, formData);
      setSuccess('Student updated successfully.');
      setShowEditModal(false);
      resetForm();
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update student.');
    }
  };

  const handleDeleteClick = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete student ${name}?`)) {
      setError('');
      setSuccess('');
      try {
        await api.delete(`/students/${id}`);
        setSuccess('Student deleted successfully.');
        fetchStudents();
      } catch (err) {
        setError('Failed to delete student.');
      }
    }
  };

  const handleCsvChange = (e) => {
    setCsvFile(e.target.files[0]);
  };

  const handleCsvUpload = async (e) => {
    e.preventDefault();
    if (!csvFile) {
      setError('Please select a CSV file first.');
      return;
    }
    setError('');
    setSuccess('');
    const uploadData = new FormData();
    uploadData.append('file', csvFile);

    try {
      const { data } = await api.post('/students/import', uploadData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setSuccess(data.message);
      if (data.errors && data.errors.length > 0) {
        console.warn('Import alerts:', data.errors);
      }
      setCsvFile(null);
      // Reset input element
      document.getElementById('csvFileInput').value = '';
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to import CSV.');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      registerNo: '',
      department: '',
      year: '1st Year',
      phone: '',
      status: 'Active'
    });
    setSelectedStudent(null);
  };

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Student Management</h2>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => { resetForm(); setShowAddModal(true); }}>
            ➕ Add Student
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* CSV Import & Filter section */}
      <div className="grid grid-2">
        {/* CSV Import */}
        <div className="glass-card">
          <h3 className="card-title">Bulk Import Students (CSV)</h3>
          <form onSubmit={handleCsvUpload} className="flex-gap" style={{ alignItems: 'flex-end' }}>
            <div style={{ flexGrow: 1 }}>
              <label className="form-label">Upload CSV File</label>
              <input
                id="csvFileInput"
                type="file"
                accept=".csv"
                className="form-control"
                onChange={handleCsvChange}
              />
            </div>
            <button type="submit" className="btn btn-secondary">📥 Import</button>
          </form>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Format: Name, Email, RegisterNo, Department, Year, Phone (Include headers)
          </div>
        </div>

        {/* Filters & Search */}
        <div className="glass-card">
          <h3 className="card-title">Search & Filters</h3>
          <div className="form-group" style={{ marginBottom: '0.75rem' }}>
            <input
              type="text"
              placeholder="Search by Name, Reg No or Email..."
              className="form-control"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="form-row">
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
            <div>
              <select
                className="form-control"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
              >
                <option value="">All Years</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Student List Table */}
      <div className="glass-card">
        <h3 className="card-title">Student Directory</h3>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading directory...</div>
        ) : students.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No students found.
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Reg No</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>
                    <td>{student.registerNo}</td>
                    <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{student.name}</td>
                    <td>{student.department}</td>
                    <td>{student.year}</td>
                    <td>{student.email}</td>
                    <td>{student.phone || 'N/A'}</td>
                    <td>
                      <span className={`badge ${student.status === 'Active' ? 'badge-approved' : 'badge-rework'}`}>
                        {student.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex-gap" style={{ gap: '0.5rem' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleEditClick(student)}>
                          ✏️ Edit
                        </button>
                        <button className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleDeleteClick(student._id, student.name)}>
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

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => { setShowAddModal(false); resetForm(); }}>&times;</button>
            <h3 className="modal-title">Add New Student</h3>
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
                  <label className="form-label">Register Number</label>
                  <input type="text" name="registerNo" className="form-control" value={formData.registerNo} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Academic Year</label>
                  <select name="year" className="form-control" value={formData.year} onChange={handleInputChange}>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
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
                Create Student Account
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => { setShowEditModal(false); resetForm(); }}>&times;</button>
            <h3 className="modal-title">Edit Student Details</h3>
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
                  <label className="form-label">Register Number</label>
                  <input type="text" name="registerNo" className="form-control" value={formData.registerNo} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Academic Year</label>
                  <select name="year" className="form-control" value={formData.year} onChange={handleInputChange}>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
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

export default AdminStudents;
