import { useEffect, useState } from 'react';
import { AlertCircle, Search } from 'lucide-react';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import StarRating from '../components/StarRating';
import StatusBadge from '../components/StatusBadge';
import { fetchAllFeedback } from '../services/feedbackService';
import { extractErrorMessage } from '../services/api';
import { formatDate, formatDateTime } from '../utils/formatters';

export default function ManageFeedback() {
  const [feedbackList, setFeedbackList] = useState([]);
  const [dateFilter, setDateFilter] = useState('');
  const [mealTypeFilter, setMealTypeFilter] = useState('');
  const [maxRating, setMaxRating] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (dateFilter) params.date = dateFilter;
        if (mealTypeFilter) params.mealType = mealTypeFilter;
        if (maxRating) params.maxRating = Number(maxRating);
        if (search.trim()) params.search = search.trim();
        const data = await fetchAllFeedback(params);
        if (active) setFeedbackList(data);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Unable to load feedback records.'));
      } finally {
        if (active) setLoading(false);
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [dateFilter, mealTypeFilter, maxRating, search]);

  const lowRatedCount = feedbackList.filter((f) => f.rating <= 2).length;

  return (
    <Layout title="Feedback Review" subtitle="Inspect student ratings, comments, and low-rated meals">
      <div className="card">
        <div className="filter-bar">
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <Search
              size={16}
              color="#64748b"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="search"
              className="form-input search-input"
              style={{ paddingLeft: 36, width: '100%' }}
              placeholder="Search meal, student, or comment..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <input
            type="date"
            className="form-input"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by menu date"
          />

          <select
            className="form-select"
            value={mealTypeFilter}
            onChange={(e) => setMealTypeFilter(e.target.value)}
            aria-label="Filter by meal type"
          >
            <option value="">All Meal Types</option>
            <option value="BREAKFAST">Breakfast</option>
            <option value="LUNCH">Lunch</option>
            <option value="DINNER">Dinner</option>
          </select>

          <select
            className="form-select"
            value={maxRating}
            onChange={(e) => setMaxRating(e.target.value)}
            aria-label="Filter by rating ceiling"
          >
            <option value="">All Ratings</option>
            <option value="2">Low-rated (1–2 ★)</option>
            <option value="3">3 ★ &amp; below</option>
          </select>

          {(dateFilter || mealTypeFilter || maxRating || search) && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setDateFilter('');
                setMealTypeFilter('');
                setMaxRating('');
                setSearch('');
              }}
            >
              Reset
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 14, fontSize: '0.86rem', color: '#475569' }}>
          <span>Showing <strong>{feedbackList.length}</strong> feedback record(s)</span>
          <span>·</span>
          <span style={{ color: '#be123c', fontWeight: 600 }}>{lowRatedCount} low-rated (≤ 2 ★)</span>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading feedback entries..." />
        ) : feedbackList.length === 0 ? (
          <div className="empty-state">
            <h4>No feedback matches these filters</h4>
            <p>Try widening the date, meal type, or rating filter.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Menu Item</th>
                  <th>Meal Date</th>
                  <th>Rating</th>
                  <th>Comments</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {feedbackList.map((fb) => (
                  <tr key={fb.feedbackId}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{fb.studentName}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{fb.studentEmail}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a', marginBottom: 4 }}>{fb.mealName}</div>
                      <StatusBadge value={fb.mealType} />
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDate(fb.menuDate)}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <StarRating value={fb.rating} size={15} />
                        {fb.rating <= 2 && <span className="badge badge-low">Low</span>}
                      </div>
                    </td>
                    <td style={{ maxWidth: 290 }}>{fb.comments || <span style={{ color: '#94a3b8' }}>—</span>}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(fb.feedbackDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
