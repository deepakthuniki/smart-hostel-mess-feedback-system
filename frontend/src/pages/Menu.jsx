import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CalendarDays, MessageSquareHeart, Star } from 'lucide-react';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { fetchMenus } from '../services/menuService';
import { extractErrorMessage } from '../services/api';
import { formatDate } from '../utils/formatters';

export default function Menu() {
  const [menus, setMenus] = useState([]);
  const [mealType, setMealType] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [upcomingOnly, setUpcomingOnly] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadMenus = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (mealType) params.mealType = mealType;
        if (dateFilter) params.date = dateFilter;
        else if (upcomingOnly) params.upcoming = true;
        const data = await fetchMenus(params);
        if (active) setMenus(data);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load food menus.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadMenus();
    return () => { active = false; };
  }, [mealType, dateFilter, upcomingOnly]);

  const groupedByDate = menus.reduce((acc, item) => {
    const key = item.menuDate;
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <Layout title="Food Menu" subtitle="Browse daily and upcoming breakfast, lunch, and dinner items">
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <select
            className="form-select"
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
            aria-label="Filter by meal type"
          >
            <option value="">All Meal Types</option>
            <option value="BREAKFAST">Breakfast</option>
            <option value="LUNCH">Lunch</option>
            <option value="DINNER">Dinner</option>
          </select>

          <input
            type="date"
            className="form-input"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by date"
          />

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.89rem', color: '#475569' }}>
            <input
              type="checkbox"
              checked={upcomingOnly}
              disabled={Boolean(dateFilter)}
              onChange={(e) => setUpcomingOnly(e.target.checked)}
            />
            Today &amp; upcoming only
          </label>

          {(mealType || dateFilter || !upcomingOnly) && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setMealType('');
                setDateFilter('');
                setUpcomingOnly(true);
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading food menus..." />
      ) : menus.length === 0 ? (
        <div className="card empty-state">
          <h4>No menu items matched your filter</h4>
          <p>Try clearing the date filter or switching off &ldquo;Today &amp; upcoming only&rdquo;.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 26 }}>
          {Object.entries(groupedByDate).map(([date, items]) => (
            <section key={date}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <CalendarDays size={18} color="#2563eb" />
                <h3 style={{ fontSize: '1.08rem', color: '#0f172a' }}>{formatDate(date)}</h3>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>({items.length} meals)</span>
              </div>
              <div className="menu-grid">
                {items.map((item) => (
                  <article key={item.menuId} className="menu-card">
                    <div className="menu-card-top">
                      <StatusBadge value={item.mealType} />
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: '0.85rem', color: '#b45309' }}>
                        <Star size={15} fill={item.averageRating ? '#f59e0b' : 'none'} color="#f59e0b" />
                        {item.averageRating ? `${item.averageRating.toFixed(1)} (${item.feedbackCount})` : 'No ratings'}
                      </span>
                    </div>
                    <h4 className="menu-card-title">{item.mealName}</h4>
                    <p className="menu-card-desc">
                      {item.description || 'Prepared fresh in the hostel mess kitchen.'}
                    </p>
                    <div className="menu-card-footer">
                      <span style={{ color: '#64748b' }}>{formatDate(item.menuDate)}</span>
                      <Link to={`/student/feedback?menuId=${item.menuId}`} className="btn btn-primary btn-sm">
                        <MessageSquareHeart size={14} />
                        Rate Meal
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </Layout>
  );
}
