import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  MessageSquareHeart,
  MessageSquareWarning,
  Star,
  Users,
} from 'lucide-react';
import Layout from '../components/Layout';
import DashboardCard from '../components/DashboardCard';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { fetchAnalyticsSummary, fetchMealRatings } from '../services/analyticsService';
import { fetchAllComplaints } from '../services/complaintService';
import { extractErrorMessage } from '../services/api';
import { formatDateTime } from '../utils/formatters';

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [lowRatedMeals, setLowRatedMeals] = useState([]);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const [summaryData, ratingData, complaintData] = await Promise.all([
          fetchAnalyticsSummary(),
          fetchMealRatings(),
          fetchAllComplaints(),
        ]);
        if (!active) return;
        setSummary(summaryData);
        setLowRatedMeals(ratingData.filter((m) => m.lowRated).slice(0, 5));
        setRecentComplaints(complaintData.slice(0, 5));
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load admin overview.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => { active = false; };
  }, []);

  return (
    <Layout
      title="Admin Dashboard"
      subtitle="Live hostel mess metrics, low-rated meals, and complaint queue"
    >
      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading || !summary ? (
        <LoadingSpinner label="Aggregating live mess metrics..." />
      ) : (
        <>
          <div className="stats-grid">
            <DashboardCard label="Total Students" value={summary.totalStudents} icon={Users} tone="blue" />
            <DashboardCard label="Total Feedback" value={summary.totalFeedback} icon={MessageSquareHeart} tone="teal" />
            <DashboardCard label="Total Complaints" value={summary.totalComplaints} icon={ClipboardList} tone="blue" />
            <DashboardCard label="Open Complaints" value={summary.openComplaints} icon={MessageSquareWarning} tone="rose" />
            <DashboardCard label="In Progress" value={summary.inProgressComplaints} icon={Clock} tone="amber" />
            <DashboardCard label="Resolved" value={summary.resolvedComplaints} icon={CheckCircle2} tone="emerald" />
            <DashboardCard
              label="Avg Food Rating"
              value={`${summary.averageFoodRating.toFixed(2)} / 5`}
              helper="Across all student reviews"
              icon={Star}
              tone="amber"
            />
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Recent Student Complaints</h3>
                  <p className="card-subtitle">Latest issues awaiting committee action</p>
                </div>
                <Link to="/admin/complaints" className="btn btn-primary btn-sm">
                  Manage All
                </Link>
              </div>

              {recentComplaints.length === 0 ? (
                <div className="empty-state">
                  <h4>No complaints logged</h4>
                  <p>Great news — students haven&apos;t reported any issues yet.</p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Issue</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentComplaints.map((c) => (
                        <tr key={c.complaintId}>
                          <td style={{ fontWeight: 600, color: '#0f172a' }}>{c.studentName}</td>
                          <td>{c.title}</td>
                          <td><StatusBadge value={c.status} /></td>
                          <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(c.complaintDate)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Low-Rated Meals Alert</h3>
                  <p className="card-subtitle">Dishes averaging below 3.0 stars</p>
                </div>
                <Link to="/admin/analytics" className="btn btn-secondary btn-sm">
                  <BarChart3 size={15} />
                  Analytics
                </Link>
              </div>

              {lowRatedMeals.length === 0 ? (
                <div className="empty-state">
                  <h4>No low-rated dishes flagged</h4>
                  <p>All rated meals are currently scoring 3.0 stars or above.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  {lowRatedMeals.map((meal) => (
                    <div
                      key={`${meal.mealId}-${meal.mealType}`}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        border: '1px solid #fecdd3',
                        background: '#fff1f2',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, color: '#881337' }}>{meal.mealName}</div>
                        <div style={{ fontSize: '0.8rem', color: '#9f1239' }}>
                          {meal.mealType} · {meal.ratingCount} rating(s)
                        </div>
                      </div>
                      <span className="badge badge-low">{meal.averageRating.toFixed(2)} ★</span>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
                <Link to="/admin/menu" className="btn btn-secondary btn-sm">
                  <CalendarDays size={15} />
                  Manage Menu
                </Link>
                <Link to="/admin/feedback" className="btn btn-secondary btn-sm">
                  <MessageSquareHeart size={15} />
                  Review Feedback
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
