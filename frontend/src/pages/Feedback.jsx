import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import StarRating from '../components/StarRating';
import StatusBadge from '../components/StatusBadge';
import { fetchMenus } from '../services/menuService';
import { fetchMyFeedback, submitFeedback } from '../services/feedbackService';
import { extractErrorMessage } from '../services/api';
import { formatDate, formatDateTime } from '../utils/formatters';

export default function Feedback() {
  const [searchParams] = useSearchParams();
  const initialMenuId = searchParams.get('menuId') || '';

  const [menus, setMenus] = useState([]);
  const [myFeedback, setMyFeedback] = useState([]);
  const [menuId, setMenuId] = useState(initialMenuId);
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      const [menuList, feedbackList] = await Promise.all([
        fetchMenus(),
        fetchMyFeedback(),
      ]);
      const sortedMenus = [...menuList].sort((a, b) => b.menuDate.localeCompare(a.menuDate));
      setMenus(sortedMenus);
      setMyFeedback(feedbackList);
      if (!menuId && sortedMenus.length > 0) {
        setMenuId(String(sortedMenus[0].menuId));
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load menu items for feedback.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!menuId) {
      setError('Please select a menu item.');
      return;
    }

    setSubmitting(true);
    try {
      await submitFeedback({
        menuId: Number(menuId),
        rating,
        comments: comments.trim() || null,
      });
      setSuccess('Thank you! Your meal feedback has been recorded.');
      setComments('');
      setRating(5);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to submit feedback.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout title="Submit Feedback" subtitle="Rate hostel mess dishes and review your past submissions">
      {loading ? (
        <LoadingSpinner label="Loading menu options..." />
      ) : (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Rate a Meal</h3>
                <p className="card-subtitle">Your rating is linked automatically to your student account</p>
              </div>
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

            {menus.length === 0 ? (
              <div className="empty-state">
                <h4>No menu items available</h4>
                <p>Wait for the hostel mess admin to publish scheduled menu items.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="menuId">Select Menu Item</label>
                  <select
                    id="menuId"
                    className="form-select"
                    value={menuId}
                    onChange={(e) => setMenuId(e.target.value)}
                    required
                  >
                    <option value="">-- Choose a dish --</option>
                    {menus.map((m) => (
                      <option key={m.menuId} value={m.menuId}>
                        {formatDate(m.menuDate)} · {m.mealType} — {m.mealName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <span className="form-label">Your Rating ({rating} / 5)</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <StarRating value={rating} onChange={setRating} size={28} />
                    <span style={{ fontSize: '0.86rem', color: '#64748b' }}>
                      {rating === 5 && 'Excellent'}
                      {rating === 4 && 'Good'}
                      {rating === 3 && 'Average'}
                      {rating === 2 && 'Needs Improvement'}
                      {rating === 1 && 'Poor'}
                    </span>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="comments">Comments (Optional)</label>
                  <textarea
                    id="comments"
                    className="form-textarea"
                    placeholder="Share thoughts on taste, temperature, freshness, or portion size..."
                    maxLength={1000}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </form>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">My Feedback History</h3>
                <p className="card-subtitle">{myFeedback.length} rating(s) submitted</p>
              </div>
            </div>

            {myFeedback.length === 0 ? (
              <div className="empty-state">
                <h4>No ratings submitted yet</h4>
                <p>Select a dish on the left to share your first review.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 12, maxHeight: 520, overflowY: 'auto' }}>
                {myFeedback.map((fb) => (
                  <div
                    key={fb.feedbackId}
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      border: '1px solid var(--border)',
                      background: '#f8fafc',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <StatusBadge value={fb.mealType} />
                      <StarRating value={fb.rating} size={16} />
                    </div>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{fb.mealName}</div>
                    {fb.comments && (
                      <p style={{ fontSize: '0.86rem', color: '#475569', marginTop: 4 }}>{fb.comments}</p>
                    )}
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 6 }}>
                      Served {formatDate(fb.menuDate)} · Rated {formatDateTime(fb.feedbackDate)}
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
