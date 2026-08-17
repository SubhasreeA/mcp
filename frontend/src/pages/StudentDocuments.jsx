import { useState, useEffect } from 'react';
import api from '../utils/api';

const StudentDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploadType, setUploadType] = useState('Proposal');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/documents/my-documents');
      setDocuments(data);
    } catch (err) {
      setError('Failed to fetch deliverables list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 25 * 1024 * 1024) {
      setError('File size must be less than 25MB.');
      setSelectedFile(null);
      e.target.value = ''; // Reset input
    } else {
      setError('');
      setSelectedFile(file);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a file to upload.');
      return;
    }

    setError('');
    setSuccess('');
    setUploading(true);

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('type', uploadType);

    try {
      await api.post('/documents', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setSuccess(`Deliverable "${uploadType}" uploaded successfully.`);
      setSelectedFile(null);
      document.getElementById('documentFileInput').value = '';
      fetchDocuments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload document.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Document & Deliverables Center</h2>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="grid grid-2">
        {/* Upload Deliverable Panel */}
        <div className="glass-card">
          <h3 className="card-title">Upload Project Deliverable</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
            Submit your project proposal, PPT, literature survey, intermediate code files, or video demos. File size limit is 25MB.
          </p>

          <form onSubmit={handleUploadSubmit}>
            <div className="form-group">
              <label className="form-label">Deliverable Type</label>
              <select
                className="form-control"
                value={uploadType}
                onChange={(e) => setUploadType(e.target.value)}
              >
                <option value="Proposal">Project Proposal (PDF)</option>
                <option value="Literature Survey">Literature Survey (PDF)</option>
                <option value="PPT">Presentation Slide Deck (PPTX/PDF)</option>
                <option value="Interim Report">Interim Project Report (PDF)</option>
                <option value="Final Report">Final Project Thesis (PDF)</option>
                <option value="Source Code ZIP">Source Code ZIP Archive (ZIP/RAR)</option>
                <option value="Demo Video">Demo Walkthrough Video (MP4)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Select File</label>
              <input
                id="documentFileInput"
                type="file"
                className="form-control"
                onChange={handleFileChange}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '1.5rem' }}
              disabled={uploading}
            >
              {uploading ? 'Uploading Secure Archive...' : '📤 Upload Document'}
            </button>
          </form>
        </div>

        {/* Deliverables List Archive */}
        <div className="glass-card">
          <h3 className="card-title">Uploaded Deliverables History</h3>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>Fetching secure files archive...</div>
          ) : documents.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No documents uploaded yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '500px', overflowY: 'auto' }}>
              {documents.map((doc) => (
                <div key={doc._id} style={{ padding: '0.85rem', border: '1px solid var(--glass-border)', borderRadius: '8px', background: 'rgba(13, 148, 136, 0.04)' }}>
                  <div className="flex-between">
                    <span style={{ fontWeight: 'bold', fontSize: '0.9rem', color: 'var(--accent-primary)' }}>
                      {doc.type}
                    </span>
                    <span className="badge badge-admin" style={{ fontSize: '0.65rem' }}>
                      Version {doc.version}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.2rem 0 0.5rem', wordBreak: 'break-all' }}>
                    File Name: {doc.name}
                  </p>

                  <div className="flex-between" style={{ fontSize: '0.7rem', color: '#5f8a82', borderTop: '1px solid rgba(13, 148, 136, 0.04)', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                    <span>Uploaded: {new Date(doc.createdAt).toLocaleDateString()}</span>
                    <a
                      href={`http://localhost:5000${doc.fileUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem', display: 'inline-flex', gap: '0.25rem' }}
                    >
                      💾 Download
                    </a>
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

export default StudentDocuments;
