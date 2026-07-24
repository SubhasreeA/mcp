import { useState, useEffect } from 'react';
import api from '../utils/api';

const MentorDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const { data } = await api.get('/documents');
        setDocuments(data);
      } catch (err) {
        setError('Failed to fetch student deliverables.');
      } finally {
        setLoading(false);
      }
    };
    fetchDocuments();
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="topbar">
        <h2 className="page-title">Deliverables Archive</h2>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="glass-card">
        <h3 className="card-title">Student Deliverables Repository</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          Access all proposal PDFs, literature survey documents, PPT decks, code ZIPs, and video walkthroughs uploaded by your assigned teams.
        </p>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading deliverables library...</div>
        ) : documents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No deliverables uploaded by your teams yet.
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Team</th>
                  <th>Deliverable Type</th>
                  <th>Version</th>
                  <th>File Name</th>
                  <th>Submitted Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc._id}>
                    <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                      {doc.teamId ? doc.teamId.name : 'Unknown Team'}
                    </td>
                    <td><span className="badge badge-student">{doc.type}</span></td>
                    <td><span className="badge badge-admin">v{doc.version}</span></td>
                    <td>{doc.name}</td>
                    <td>{new Date(doc.createdAt).toLocaleDateString()}</td>
                    <td>
                      <a
                        href={`http://localhost:5000${doc.fileUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'inline-flex', gap: '0.25rem' }}
                      >
                        💾 Download
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MentorDocuments;
