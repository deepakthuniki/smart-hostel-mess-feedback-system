import { useEffect, useState } from 'react';
import { AlertCircle, ClipboardList, Search, X } from 'lucide-react';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { fetchAllUsers } from '../services/userService';
import { fetchStudentComplaints } from '../services/complaintService';
import { extractErrorMessage } from '../services/api';
import { formatDateTime } from '../utils/formatters';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentComplaints, setStudentComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(false);

  const loadStudents = async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAllUsers({ role: 'STUDENT', search: query || undefined });
      setStudents(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load students.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => loadStudents(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const handleViewComplaints = async (student) => {
    setSelectedStudent(student);
    setStudentComplaints([]);
    setComplaintsLoading(true);
    try {
      const data = await fetchStudentComplaints(student.userId);
      setStudentComplaints(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load complaints for this student.'));
    } finally {
      setComplaintsLoading(false);
    }
  };

  return (
    <Layout title="Student Management" subtitle="Search registered students and inspect their complaint history">
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Registered Students ({students.length})</h3>
            <p className="card-subtitle">Password hashes are never exposed by the API</p>
          </div>
          <div style={{ position: 'relative', minWidth: 260 }}>
            <Search
              size={16}
              color="#64748b"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="search"
              className="form-input"
              style={{ paddingLeft: 36 }}
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading students..." />
        ) : students.length === 0 ? (
          <div className="empty-state">
            <h4>No students found</h4>
            <p>Try a different name or email search term.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Complaints</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.userId}>
                    <td style={{ fontWeight: 700, color: '#0f172a' }}>#{student.userId}</td>
                    <td style={{ fontWeight: 600, color: '#0f172a' }}>{student.fullName}</td>
                    <td>{student.email}</td>
                    <td>
                      <span className={`badge ${student.active ? 'badge-resolved' : 'badge-open'}`}>
                        {student.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{formatDateTime(student.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleViewComplaints(student)}
                      >
                        <ClipboardList size={14} />
                        View Complaints
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedStudent && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Student complaints">
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h3 className="card-title">{selectedStudent.fullName}&apos;s Complaints</h3>
                <p className="card-subtitle">{selectedStudent.email}</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedStudent(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {complaintsLoading ? (
              <LoadingSpinner label="Loading student complaints..." />
            ) : studentComplaints.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 12px' }}>
                <h4>No complaints submitted</h4>
                <p>This student has not filed any complaints yet.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                {studentComplaints.map((c) => (
                  <div key={c.complaintId} style={{ padding: 14, borderRadius: 12, border: '1px solid var(--border)', background: '#f8fafc' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <strong style={{ color: '#0f172a' }}>#{c.complaintId} · {c.title}</strong>
                      <StatusBadge value={c.status} />
                    </div>
                    <p style={{ fontSize: '0.88rem', color: '#475569' }}>{c.description}</p>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 6 }}>
                      {formatDateTime(c.complaintDate)} · {c.updateCount} admin update(s)
                    </div>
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
