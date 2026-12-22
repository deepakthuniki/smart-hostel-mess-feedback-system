import { useEffect, useState } from 'react';
import { AlertCircle, Calendar, Mail, Shield, User } from 'lucide-react';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { fetchCurrentProfile } from '../services/userService';
import { fetchMyComplaints } from '../services/complaintService';
import { fetchMyFeedback } from '../services/feedbackService';
import { extractErrorMessage } from '../services/api';
import { formatDateTime, getInitials } from '../utils/formatters';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [counts, setCounts] = useState({ feedback: 0, complaints: 0, resolved: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const [userData, complaintData, feedbackData] = await Promise.all([
          fetchCurrentProfile(),
          fetchMyComplaints(),
          fetchMyFeedback(),
        ]);
        if (!active) return;
        setProfile(userData);
        setCounts({
          feedback: feedbackData.length,
          complaints: complaintData.length,
          resolved: complaintData.filter((c) => c.status === 'RESOLVED').length,
        });
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Unable to load profile.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfile();
    return () => { active = false; };
  }, []);

  return (
    <Layout title="My Profile" subtitle="Your student account details and participation summary">
      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading profile..." />
      ) : profile ? (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22 }}>
              <div
                className="avatar-circle"
                style={{ width: 64, height: 64, fontSize: '1.35rem' }}
              >
                {getInitials(profile.fullName)}
              </div>
              <div>
                <h2 style={{ fontSize: '1.3rem', color: '#0f172a' }}>{profile.fullName}</h2>
                <div style={{ marginTop: 6 }}>
                  <StatusBadge value={profile.role} />
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#334155' }}>
                <User size={18} color="#2563eb" />
                <span><strong>User ID:</strong> #{profile.userId}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#334155' }}>
                <Mail size={18} color="#2563eb" />
                <span><strong>Email:</strong> {profile.email}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#334155' }}>
                <Shield size={18} color="#2563eb" />
                <span><strong>Account Status:</strong> {profile.active ? 'Active' : 'Inactive'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#334155' }}>
                <Calendar size={18} color="#2563eb" />
                <span><strong>Joined:</strong> {formatDateTime(profile.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 16 }}>Activity Summary</h3>
            <div style={{ display: 'grid', gap: 14 }}>
              <div style={{ padding: 16, borderRadius: 12, background: '#f8fafc', border: '1px solid var(--border)' }}>
                <div className="stat-label">Meals Rated</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>{counts.feedback}</div>
              </div>
              <div style={{ padding: 16, borderRadius: 12, background: '#f8fafc', border: '1px solid var(--border)' }}>
                <div className="stat-label">Complaints Submitted</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>{counts.complaints}</div>
              </div>
              <div style={{ padding: 16, borderRadius: 12, background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
                <div className="stat-label" style={{ color: '#047857' }}>Resolved Complaints</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#065f46' }}>{counts.resolved}</div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </Layout>
  );
}
