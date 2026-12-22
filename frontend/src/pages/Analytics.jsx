import { useEffect, useState } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { AlertCircle, CheckCircle2, ClipboardList, MessageSquareHeart, Users } from 'lucide-react';
import Layout from '../components/Layout';
import DashboardCard from '../components/DashboardCard';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  fetchAnalyticsSummary,
  fetchComplaintStatusDistribution,
  fetchMealRatings,
  fetchRecurringComplaints,
  fetchWeeklyFeedback,
} from '../services/analyticsService';
import { extractErrorMessage } from '../services/api';
import { formatStatusLabel } from '../utils/formatters';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

export default function Analytics() {
  const [summary, setSummary] = useState(null);
  const [mealRatings, setMealRatings] = useState([]);
  const [weeklyFeedback, setWeeklyFeedback] = useState([]);
  const [statusDist, setStatusDist] = useState([]);
  const [recurring, setRecurring] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadAnalytics = async () => {
      try {
        const [sumRes, mealRes, weekRes, statusRes, recRes] = await Promise.all([
          fetchAnalyticsSummary(),
          fetchMealRatings(),
          fetchWeeklyFeedback(),
          fetchComplaintStatusDistribution(),
          fetchRecurringComplaints(),
        ]);
        if (!active) return;
        setSummary(sumRes);
        setMealRatings(mealRes);
        setWeeklyFeedback(weekRes);
        setStatusDist(statusRes);
        setRecurring(recRes);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load analytics data.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAnalytics();
    return () => { active = false; };
  }, []);

  const mealBarData = {
    labels: mealRatings.map((m) => `${m.mealName} (${m.mealType.slice(0, 1)})`),
    datasets: [
      {
        label: 'Average Rating (1–5)',
        data: mealRatings.map((m) => m.averageRating),
        backgroundColor: mealRatings.map((m) => (m.lowRated ? '#f43f5e' : '#2563eb')),
        borderRadius: 6,
        maxBarThickness: 38,
      },
    ],
  };

  const weeklyLineData = {
    labels: weeklyFeedback.map((d) => d.label),
    datasets: [
      {
        label: 'Daily Avg Rating',
        data: weeklyFeedback.map((d) => d.averageRating),
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.14)',
        fill: true,
        tension: 0.35,
        pointRadius: 4,
        pointBackgroundColor: '#1d4ed8',
      },
    ],
  };

  const statusDoughnutData = {
    labels: statusDist.map((s) => formatStatusLabel(s.status)),
    datasets: [
      {
        data: statusDist.map((s) => s.count),
        backgroundColor: ['#e11d48', '#f59e0b', '#059669'],
        borderColor: '#ffffff',
        borderWidth: 3,
      },
    ],
  };

  const recurringBarData = {
    labels: recurring.map((r) => r.category),
    datasets: [
      {
        label: 'Reported Complaints',
        data: recurring.map((r) => r.complaintCount),
        backgroundColor: '#0f172a',
        borderRadius: 6,
        maxBarThickness: 26,
      },
    ],
  };

  return (
    <Layout
      title="Food Quality Analytics"
      subtitle="Real-time charts computed directly from Oracle database feedback & complaint records"
    >
      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading || !summary ? (
        <LoadingSpinner label="Calculating quality insights..." />
      ) : (
        <>
          <div className="stats-grid">
            <DashboardCard label="Total Students" value={summary.totalStudents} icon={Users} tone="blue" />
            <DashboardCard
              label="Total Feedback"
              value={summary.totalFeedback}
              helper={`Avg rating ${summary.averageFoodRating.toFixed(2)} / 5`}
              icon={MessageSquareHeart}
              tone="teal"
            />
            <DashboardCard label="Total Complaints" value={summary.totalComplaints} icon={ClipboardList} tone="rose" />
            <DashboardCard label="Resolved Complaints" value={summary.resolvedComplaints} icon={CheckCircle2} tone="emerald" />
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Average Food Rating per Meal</h3>
                  <p className="card-subtitle">Red bars highlight low-rated meals averaging below 3.0 ★</p>
                </div>
              </div>
              {mealRatings.length === 0 ? (
                <div className="empty-state"><h4>No meal ratings yet</h4></div>
              ) : (
                <div className="chart-box">
                  <Bar
                    data={mealBarData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: { y: { min: 0, max: 5, ticks: { stepSize: 1 } } },
                      plugins: { legend: { display: false } },
                    }}
                  />
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Weekly Food Quality Rating Trend</h3>
                  <p className="card-subtitle">Average daily rating across the past 7 days</p>
                </div>
              </div>
              <div className="chart-box">
                <Line
                  data={weeklyLineData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { min: 0, max: 5, ticks: { stepSize: 1 } } },
                    plugins: { legend: { display: false } },
                  }}
                />
              </div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Complaint Status Distribution</h3>
                  <p className="card-subtitle">Share of OPEN, IN PROGRESS, and RESOLVED tickets</p>
                </div>
              </div>
              {summary.totalComplaints === 0 ? (
                <div className="empty-state"><h4>No complaints recorded yet</h4></div>
              ) : (
                <div className="chart-box">
                  <Doughnut
                    data={statusDoughnutData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      cutout: '62%',
                      plugins: { legend: { position: 'bottom' } },
                    }}
                  />
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Most Frequently Reported Complaints</h3>
                  <p className="card-subtitle">Recurring quality categories identified via SQL classification</p>
                </div>
              </div>
              {recurring.length === 0 ? (
                <div className="empty-state"><h4>No recurring issues detected</h4></div>
              ) : (
                <div className="chart-box">
                  <Bar
                    data={recurringBarData}
                    options={{
                      indexAxis: 'y',
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: { x: { beginAtZero: true, ticks: { precision: 0 } } },
                      plugins: { legend: { display: false } },
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {recurring.length > 0 && (
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Recurring Complaint Summary Table</h3>
                  <p className="card-subtitle">Prioritize categories with the highest open complaint counts</p>
                </div>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Issue Category</th>
                      <th>Total Reports</th>
                      <th>Still Open</th>
                      <th>Share of Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recurring.map((row) => (
                      <tr key={row.category}>
                        <td style={{ fontWeight: 700, color: '#0f172a' }}>{row.category}</td>
                        <td>{row.complaintCount}</td>
                        <td>
                          <span className={`badge ${row.openCount > 0 ? 'badge-open' : 'badge-resolved'}`}>
                            {row.openCount} open
                          </span>
                        </td>
                        <td>{row.percentage.toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
