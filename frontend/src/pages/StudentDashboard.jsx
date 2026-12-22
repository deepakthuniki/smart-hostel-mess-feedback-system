import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  MessageSquareHeart,
  MessageSquareWarning,
  Star,
} from 'lucide-react';
import Layout from '../components/Layout';
import DashboardCard from '../components/DashboardCard';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { fetchTodayMenu } from '../services/menuService';
import { fetchMyComplaints } from '../services/complaintService';
import { fetchMyFeedback } from '../services/feedbackService';
import { extractErrorMessage } from '../services/api';
import { formatDateTime } from '../utils/formatters';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [todayMenu, setTodayMenu] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const [menuData, complaintData, feedbackData] = await Promise.all([
          fetchTodayMenu(),
          fetchMyComplaints(),
          fetchMyFeedback(),
        ]);
        if (!active) return;
        setTodayMenu(menuData);
        setComplaints(complaintData);
        setFeedback(feedbackData);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Unable to load dashboard data.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => { active = false; };
  }, []);

  const openCount = complaints.filter((c) => c.status === 'OPEN').length;
  const resolvedCount = complaints.filter((c) => c.status === 'RESOLVED').length;

  return (
    <Layout
      title="Student Dashboard"
      subtitle="Overview of today's menu, your ratings, and complaints"
    >
      <div className="welcome-banner">
        <div>
          <h2>Welcome back, {user?.fullName}!</h2>
          <p>Check today&apos;s meals, share quick feedback, or track your hostel mess complaints.</p>
        </div>
        <div className="banner-actions">
          <Link to="/student/feedback" className="btn btn-primary" style={{ background: '#fff', color: '#1d4ed8' }}>
            <MessageSquareHeart size={17} />
            Submit Feedback
          </Link>
          <Link
            to="/student/submit-complaint"
            className="btn btn-secondary"
            style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
          >
            <MessageSquareWarning size={17} />
            Raise Complaint
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading your mess dashboard..." />
      ) : (
        <>
          <div className="stats-grid">
            <DashboardCard
              label="Total Complaints"
              value={complaints.length}
              helper="Submitted by you"
              icon={ClipboardList}
              tone="blue"
            />
            <DashboardCard
              label="Open Complaints"
              value={openCount}
              helper="Awaiting resolution"
              icon={MessageSquareWarning}
              tone="rose"
            />
            <DashboardCard
              label="Resolved Complaints"
              value={resolvedCount}
              helper="Closed by admin"
              icon={CheckCircle2}
              tone="emerald"
            />
            <DashboardCard
              label="Ratings Submitted"
              value={feedback.length}
              helper="Total meals rated"
              icon={Star}
              tone="amber"
            />
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Today&apos;s Food Menu</h3>
                  <p className="card-subtitle">Freshly scheduled meals for today</p>
                </div>
                <Link to="/student/menu" className="btn btn-secondary btn-sm">
                  <CalendarDays size={15} />
                  Full Menu
                </Link>
              </div>

              {todayMenu.length === 0 ? (
                <div className="empty-state">
                  <h4>No meals scheduled for today</h4>
                  <p>Check the upcoming menu page or ask your mess admin to publish today&apos;s schedule.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  {todayMenu.map((item) => (
                    <div
                      key={item.menuId}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        border: '1px solid var(--border)',
                        background: '#f8fafc',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 12,
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <div style={{ marginBottom: 6 }}>
                          <StatusBadge value={item.mealType} />
                        </div>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{item.mealName}</div>
                        {item.description && (
                          <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: 2 }}>
                            {item.description}
                          </div>
                        )}
                      </div>
                      <Link
                        to={`/student/feedback?menuId=${item.menuId}`}
                        className="btn btn-primary btn-sm"
                      >
                        Rate
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Recent Complaints</h3>
                  <p className="card-subtitle">Latest updates on your raised issues</p>
                </div>
                <Link to="/student/complaints" className="btn btn-secondary btn-sm">
                  View All
                </Link>
              </div>

              {complaints.length === 0 ? (
                <div className="empty-state">
                  <h4>No complaints raised yet</h4>
                  <p>If you notice a food quality or hygiene issue, report it anytime.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  {complaints.slice(0, 4).map((complaint) => (
                    <div
                      key={complaint.complaintId}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        border: '1px solid var(--border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 12,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{complaint.title}</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 3 }}>
                          #{complaint.complaintId} · {formatDateTime(complaint.complaintDate)}
                        </div>
                      </div>
                      <StatusBadge value={complaint.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
