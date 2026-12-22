import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, Search, X } from 'lucide-react';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import {
  fetchAllComplaints,
  fetchComplaintHistory,
  updateComplaintStatus,
} from '../services/complaintService';
import { extractErrorMessage } from '../services/api';
import { formatDateTime } from '../utils/formatters';

export default function ManageComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [newStatus, setNewStatus] = useState('IN_PROGRESS');
  const [message, setMessage] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadComplaints = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search.trim()) params.search = search.trim();
      const data = await fetchAllComplaints(params);
      setComplaints(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch complaints.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadComplaints, 220);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, search]);

  const openComplaintModal = async (complaint) => {
    setSelected(complaint);
    setNewStatus(complaint.status === 'OPEN' ? 'IN_PROGRESS' : 'RESOLVED');
    setMessage('');
    setError('');
    setHistoryLoading(true);
    try {
      const timeline = await fetchComplaintHistory(complaint.complaintId);
      setHistory(timeline);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load complaint history.'));
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setUpdating(true);
    setError('');
    setSuccess('');
    try {
      await updateComplaintStatus({
        complaintId: selected.complaintId,
        status: newStatus,
        message: message.trim(),
      });
      setSuccess(`Complaint #${selected.complaintId} updated to ${newStatus.replace('_', ' ')}.`);
      const updatedHistory = await fetchComplaintHistory(selected.complaintId);
      setHistory(updatedHistory);
      setSelected((prev) => (prev ? { ...prev, status: newStatus } : prev));
      setMessage('');
      await loadComplaints();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not update complaint status.'));
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Layout title="Complaint Management" subtitle="Filter complaints, respond to students, and maintain status history">
      <div className="card">
        <div className="filter-bar">
          <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
            <Search
              size={16}
              color="#64748b"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="search"
              className="form-input search-input"
              style={{ paddingLeft: 36, width: '100%' }}
              placeholder="Search title, description, or student..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by complaint status"
          >
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        {error && !selected && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}
        {success && !selected && (
          <div className="alert alert-success">
            <CheckCircle2 size={18} />
            <span>{success}</span>
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading student complaints..." />
        ) : complaints.length === 0 ? (
          <div className="empty-state">
            <h4>No complaints match the current filter</h4>
            <p>All caught up or try selecting another complaint status.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Student</th>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Updates</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.complaintId}>
                    <td style={{ fontWeight: 700, color: '#0f172a' }}>#{c.complaintId}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{c.studentName}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{c.studentEmail}</div>
                    </td>
                    <td style={{ maxWidth: 320 }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{c.title}</div>
                      <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: 2 }}>
                        {c.description.length > 90 ? `${c.description.slice(0, 90)}...` : c.description}
                      </div>
                    </td>
                    <td><StatusBadge value={c.status} /></td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(c.complaintDate)}</td>
                    <td>{c.updateCount}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => openComplaintModal(c)}
                      >
                        <Eye size={14} />
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Manage complaint">
          <div className="modal-card" style={{ maxWidth: 640 }}>
            <div className="modal-header">
              <div>
                <h3 className="card-title">Complaint #{selected.complaintId}</h3>
                <p className="card-subtitle">Submitted by {selected.studentName} ({selected.studentEmail})</p>
              </div>
              <button type="button" className="modal-close" onClick={() => setSelected(null)}>
                <X size={18} />
              </button>
            </div>

            {error && (
              <div className="alert alert-error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="alert alert-success">
                <CheckCircle2 size={18} />
                <span>{success}</span>
              </div>
            )}

            <div style={{ padding: 14, borderRadius: 12, background: '#f8fafc', border: '1px solid var(--border)', marginBottom: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <strong style={{ color: '#0f172a' }}>{selected.title}</strong>
                <StatusBadge value={selected.status} />
              </div>
              <p style={{ fontSize: '0.9rem', color: '#334155' }}>{selected.description}</p>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 6 }}>
                Reported on {formatDateTime(selected.complaintDate)}
              </div>
            </div>

            <form onSubmit={handleStatusUpdate} style={{ marginBottom: 22 }}>
              <h4 style={{ fontSize: '0.95rem', marginBottom: 12, color: '#0f172a' }}>Add Status Update</h4>
              <div className="form-group">
                <label className="form-label" htmlFor="newStatus">New Status</label>
                <select
                  id="newStatus"
                  className="form-select"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  required
                >
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="adminMessage">Admin Response Message</label>
                <textarea
                  id="adminMessage"
                  className="form-textarea"
                  style={{ minHeight: 88 }}
                  placeholder="Describe the action taken or resolution plan..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  minLength={3}
                  maxLength={1000}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={updating}>
                {updating ? 'Saving Update...' : 'Save Status Update'}
              </button>
            </form>

            <h4 style={{ fontSize: '0.95rem', marginBottom: 12, color: '#0f172a' }}>Update History</h4>
            {historyLoading ? (
              <LoadingSpinner label="Loading timeline..." />
            ) : history.length === 0 ? (
              <p style={{ fontSize: '0.88rem', color: '#64748b' }}>No updates recorded yet.</p>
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
