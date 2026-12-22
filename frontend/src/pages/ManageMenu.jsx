import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Edit3, Plus, Star, Trash2, X } from 'lucide-react';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { createMenu, deleteMenu, fetchMeals, fetchMenus, updateMenu } from '../services/menuService';
import { extractErrorMessage } from '../services/api';
import { formatDate, getTodayIsoDate } from '../utils/formatters';

const EMPTY_FORM = {
  mealId: '',
  mealName: '',
  description: '',
  menuDate: getTodayIsoDate(),
  mealType: 'BREAKFAST',
};

export default function ManageMenu() {
  const [menus, setMenus] = useState([]);
  const [meals, setMeals] = useState([]);
  const [mealTypeFilter, setMealTypeFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMenuId, setEditingMenuId] = useState(null);
  const [useNewDish, setUseNewDish] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (mealTypeFilter) params.mealType = mealTypeFilter;
      if (dateFilter) params.date = dateFilter;
      const [menuList, mealList] = await Promise.all([fetchMenus(params), fetchMeals()]);
      setMenus(menuList);
      setMeals(mealList);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load menu records.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mealTypeFilter, dateFilter]);

  const openAddModal = () => {
    setEditingMenuId(null);
    setUseNewDish(meals.length === 0);
    setForm({
      ...EMPTY_FORM,
      mealId: meals[0] ? String(meals[0].mealId) : '',
    });
    setModalOpen(true);
    setError('');
    setSuccess('');
  };

  const openEditModal = (entry) => {
    setEditingMenuId(entry.menuId);
    setUseNewDish(false);
    setForm({
      mealId: String(entry.mealId),
      mealName: entry.mealName,
      description: entry.description || '',
      menuDate: entry.menuDate,
      mealType: entry.mealType,
    });
    setModalOpen(true);
    setError('');
    setSuccess('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      menuDate: form.menuDate,
      mealType: form.mealType,
      description: form.description.trim() || null,
    };

    if (useNewDish) {
      payload.mealName = form.mealName.trim();
    } else {
      payload.mealId = Number(form.mealId);
    }

    try {
      if (editingMenuId) {
        await updateMenu(editingMenuId, payload);
        setSuccess('Menu entry updated successfully.');
      } else {
        await createMenu(payload);
        setSuccess('Menu entry added successfully.');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not save menu entry.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entry) => {
    if (!window.confirm(`Delete "${entry.mealName}" scheduled for ${formatDate(entry.menuDate)}?`)) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await deleteMenu(entry.menuId);
      setSuccess('Menu entry deleted successfully.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Cannot delete this menu item.'));
    }
  };

  return (
    <Layout title="Menu Management" subtitle="Schedule, edit, and maintain daily hostel mess meals">
      <div className="card">
        <div className="card-header">
          <div className="filter-bar" style={{ marginBottom: 0 }}>
            <select
              className="form-select"
              value={mealTypeFilter}
              onChange={(e) => setMealTypeFilter(e.target.value)}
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
            />
            {(mealTypeFilter || dateFilter) && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setMealTypeFilter('');
                  setDateFilter('');
                }}
              >
                Clear
              </button>
            )}
          </div>

          <button type="button" className="btn btn-primary btn-sm" onClick={openAddModal}>
            <Plus size={16} />
            Add Menu Item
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

        {loading ? (
          <LoadingSpinner label="Loading scheduled menus..." />
        ) : menus.length === 0 ? (
          <div className="empty-state">
            <h4>No menus found</h4>
            <p>Click &ldquo;Add Menu Item&rdquo; to schedule a dish for a specific date and meal.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Meal Type</th>
                  <th>Dish Name</th>
                  <th>Avg Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {menus.map((entry) => (
                  <tr key={entry.menuId}>
                    <td style={{ whiteSpace: 'nowrap', fontWeight: 600, color: '#0f172a' }}>
                      {formatDate(entry.menuDate)}
                    </td>
                    <td><StatusBadge value={entry.mealType} /></td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{entry.mealName}</div>
                      {entry.description && (
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{entry.description}</div>
                      )}
                    </td>
                    <td>
                      {entry.averageRating ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                          <Star size={14} fill="#f59e0b" color="#f59e0b" />
                          {entry.averageRating.toFixed(2)} ({entry.feedbackCount})
                        </span>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>No ratings</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEditModal(entry)}
                        >
                          <Edit3 size={14} />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(entry)}
                          title={entry.feedbackCount > 0 ? 'Protected: feedback exists' : 'Delete menu item'}
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Menu form">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="card-title">{editingMenuId ? 'Edit Menu Item' : 'Add Menu Item'}</h3>
              <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', color: '#334155' }}>
                  <input
                    type="checkbox"
                    checked={useNewDish}
                    onChange={(e) => setUseNewDish(e.target.checked)}
                  />
                  Create a new food dish in the catalog
                </label>
              </div>

              {useNewDish ? (
                <div className="form-group">
                  <label className="form-label" htmlFor="mealName">New Dish Name</label>
                  <input
                    id="mealName"
                    className="form-input"
                    placeholder="e.g., Veg Biryani & Raita"
                    value={form.mealName}
                    onChange={(e) => setForm((p) => ({ ...p, mealName: e.target.value }))}
                    required
                  />
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label" htmlFor="mealSelect">Select Existing Dish</label>
                  <select
                    id="mealSelect"
                    className="form-select"
                    value={form.mealId}
                    onChange={(e) => {
                      const picked = meals.find((m) => String(m.mealId) === e.target.value);
                      setForm((p) => ({
                        ...p,
                        mealId: e.target.value,
                        description: picked?.description || '',
                      }));
                    }}
                    required
                  >
                    <option value="">-- Choose a dish --</option>
                    {meals.map((m) => (
                      <option key={m.mealId} value={m.mealId}>{m.mealName}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label className="form-label" htmlFor="description">Dish Description (Optional)</label>
                <textarea
                  id="description"
                  className="form-textarea"
                  style={{ minHeight: 80 }}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Short description shown on student menu cards"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="menuDate">Menu Date</label>
                  <input
                    id="menuDate"
                    type="date"
                    className="form-input"
                    value={form.menuDate}
                    onChange={(e) => setForm((p) => ({ ...p, menuDate: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="mealType">Meal Type</label>
                  <select
                    id="mealType"
                    className="form-select"
                    value={form.mealType}
                    onChange={(e) => setForm((p) => ({ ...p, mealType: e.target.value }))}
                    required
                  >
                    <option value="BREAKFAST">Breakfast</option>
                    <option value="LUNCH">Lunch</option>
                    <option value="DINNER">Dinner</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingMenuId ? 'Save Changes' : 'Add to Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
