import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

export default function Login() {
  const { login, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
    if (sessionMessage) clearSessionMessage();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const profile = await login(form);
      navigate(profile.role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard', {
        replace: true,
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-mark">
              <UtensilsCrossed size={20} />
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.15rem', color: '#fff' }}>MessPulse</span>
          </Link>

          <h2 className="auth-hero-title">Smart Hostel Mess Feedback &amp; Quality Analytics</h2>
          <p className="auth-hero-text">
            A unified workspace for hostel residents to rate meals and track complaints, and for
            mess administrators to drive measurable food quality improvements.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature">
              <ShieldCheck size={18} color="#60a5fa" />
              <span>Role-based JWT authentication with BCrypt password protection</span>
            </div>
            <div className="auth-feature">
              <CheckCircle2 size={18} color="#60a5fa" />
              <span>Live Oracle SQL analytics for ratings &amp; recurring complaints</span>
            </div>
            <div className="auth-feature">
              <CheckCircle2 size={18} color="#60a5fa" />
              <span>End-to-end complaint history with admin response timestamps</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
          Java 21 · Spring Boot · JdbcTemplate · Oracle 21c · React
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <h1>Welcome back</h1>
          <p className="auth-card-sub">Sign in with your student or administrator credentials.</p>

          {(error || sessionMessage) && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{error || sessionMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-input"
                placeholder="you@hostel.edu"
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                className="form-input"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-footer-link">
            New student? <Link to="/register">Create an account</Link>
          </div>

          <div className="demo-box">
            <strong>Seeded demo accounts</strong> (after running <code>02_seed_data.sql</code>):
            <div style={{ marginTop: 4 }}>
              Admin: <code>admin@hostelmess.com</code> / <code>Admin@123</code>
            </div>
            <div>
              Student: <code>aarav.sharma@hostel.edu</code> / <code>Student@123</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
