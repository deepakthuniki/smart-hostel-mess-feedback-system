import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, History, PlusCircle, X } from 'lucide-react';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { fetchComplaintHistory, fetchMyComplaints } from '../services/complaintService';
import { extractErrorMessage } from '../services/api';
import { formatDateTime } from '../utils/formatters';

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await fetchMyComplaints();
        if (active) setComplaints(data);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Unable to load your complaints.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const openHistory = async (complaint) => {
    setSelectedComplaint(complaint);
    setHistory([]);
    setHistoryError('');
    setHistoryLoading(true);
    try {
      const data = await fetchComplaintHistory(complaint.complaintId);
      setHistory(data);
    } catch (err) {
      setHistoryError(extractErrorMessage(err, 'Failed to load complaint history.'));
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <Layout title="My Complaints" subtitle="Track status updates and admin responses for your complaints">
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Complaint Records ({complaints.length})</h3>
            <p className="card-subtitle">Only complaints submitted by your account are shown</p>
          </div>
          <Link to="/student/submit-complaint" className="btn btn-primary btn-sm">
            <PlusCircle size={15} />
            New Complaint
          </Link>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading your complaints..." />
        ) : complaints.length === 0 ? (
          <div className="empty-state">
            <h4>You have not submitted any complaints yet</h4>
            <p>Raise a complaint whenever you encounter food quality or service issues.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title &amp; Description</th>
                  <th>Submitted On</th>
                  <th>Status</th>
                  <th>Updates</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.complaintId}>
                    <td style={{ fontWeight: 700, color: '#0f172a' }}>#{c.complaintId}</td>
                    <td style={{ maxWidth: 380 }}>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>{c.title}</div>
                      <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: 3 }}>
                        {c.description}
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(c.complaintDate)}</td>
                    <td><StatusBadge value={c.status} /></td>
                    <td>{c.updateCount}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openHistory(c)}
                      >
                        <History size={14} />
                        History
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedComplaint && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Complaint history">
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h3 className="card-title">Complaint #{selectedComplaint.complaintId} History</h3>
                <p className="card-subtitle">{selectedComplaint.title}</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedComplaint(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ marginBottom: 18, padding: 14, background: '#f8fafc', borderRadius: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <StatusBadge value={selectedComplaint.status} />
                <span className="timeline-time">{formatDateTime(selectedComplaint.complaintDate)}</span>
              </div>
              <p style={{ fontSize: '0.89rem', color: '#334155' }}>{selectedComplaint.description}</p>
            </div>

            {historyError && (
              <div className="alert alert-error">
                <AlertCircle size={18} />
                <span>{historyError}</span>
              </div>
            )}

            {historyLoading ? (
              <LoadingSpinner label="Loading status timeline..." />
            ) : history.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 12px' }}>
                <h4>No admin updates yet</h4>
                <p>This complaint is currently OPEN and awaiting administrator review.</p>
              </div>
            ) : (
              <div className="timeline">
                {history.map((item) => (
                  <div key={item.updateId} className="timeline-item">
                    <div className="timeline-dot" />
                    <div className="timeline-meta">
                      <StatusBadge value={item.status} />
                      <span style={{ fontWeight: 600, fontSize: '0.83rem', color: '#0f172a' }}>
                        {item.adminName}
                      </span>
                      <span className="timeline-time">{formatDateTime(item.updatedAt)}</span>
                    </div>
                    <p className="timeline-msg">{item.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
