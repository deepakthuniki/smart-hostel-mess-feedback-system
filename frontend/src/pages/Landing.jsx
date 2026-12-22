import { Link } from 'react-router-dom';
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  MessageSquareHeart,
  ShieldCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { isAuthenticated, isAdmin } = useAuth();
  const dashboardPath = isAdmin ? '/admin/dashboard' : '/student/dashboard';

  return (
    <div>
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-mark">
              <UtensilsCrossed size={19} />
            </div>
            <div>
              <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.05rem' }}>MessPulse</div>
              <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Hostel Mess Analytics</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            {isAuthenticated ? (
              <Link to={dashboardPath} className="btn btn-primary btn-sm">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-sm">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Student Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="landing-hero-inner">
          <div>
            <div className="landing-pill">
              <ShieldCheck size={15} />
              Smart Hostel Mess Feedback &amp; Food Quality Analytics
            </div>
            <h1>Better campus dining starts with transparent student feedback.</h1>
            <p>
              View daily and upcoming hostel menus, submit star ratings in seconds, raise food
              quality complaints with live status tracking, and empower mess administrators with
              real-time Oracle-backed quality analytics.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary">
                Create Student Account
              </Link>
              <Link
                to="/login"
                className="btn btn-secondary"
                style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
              >
                Login to Portal
              </Link>
            </div>
          </div>

          <div className="landing-panel">
            <h3 style={{ fontSize: '1.05rem', marginBottom: 16, color: '#f8fafc' }}>
              Platform Capabilities
            </h3>
            <div style={{ display: 'grid', gap: 14 }}>
              {[
                'Daily Breakfast, Lunch & Dinner menus with live average ratings',
                '1-to-5 star student feedback linked directly to scheduled dishes',
                'Complaint lifecycle tracking: OPEN → IN PROGRESS → RESOLVED',
                'Admin audit trail with response timestamps and admin attribution',
                'Chart.js dashboards for meal ratings, weekly trends & recurring issues',
              ].map((item) => (
                <div key={item} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', color: '#e2e8f0', fontSize: '0.92rem' }}>
                  <CheckCircle2 size={18} color="#60a5fa" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="landing-section">
        <h2 className="landing-section-title">Designed for both students and mess committees</h2>
        <p className="landing-section-sub">
          Role-based JWT security separates everyday student actions from administrative controls
          and food quality monitoring.
        </p>

        <div className="grid-3">
          <div className="card">
            <div className="stat-icon blue" style={{ marginBottom: 14 }}>
              <CalendarDays size={22} />
            </div>
            <h3 className="card-title" style={{ marginBottom: 6 }}>Daily &amp; Upcoming Menus</h3>
            <p style={{ color: '#475569', fontSize: '0.9rem' }}>
              Browse organized meal cards across breakfast, lunch, and dinner with descriptions and
              live student satisfaction scores.
            </p>
          </div>

          <div className="card">
            <div className="stat-icon amber" style={{ marginBottom: 14 }}>
              <MessageSquareHeart size={22} />
            </div>
            <h3 className="card-title" style={{ marginBottom: 6 }}>Instant Food Ratings</h3>
            <p style={{ color: '#475569', fontSize: '0.9rem' }}>
              Rate scheduled dishes from 1 to 5 stars with optional comments so low-rated meals are
              flagged early for kitchen review.
            </p>
          </div>

          <div className="card">
            <div className="stat-icon emerald" style={{ marginBottom: 14 }}>
              <ClipboardList size={22} />
            </div>
            <h3 className="card-title" style={{ marginBottom: 6 }}>Complaint Tracking</h3>
            <p style={{ color: '#475569', fontSize: '0.9rem' }}>
              Submit quality or hygiene issues and follow every status change and administrator
              message in a chronological timeline.
            </p>
          </div>
        </div>

        <div className="card" style={{ marginTop: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="stat-icon teal">
              <BarChart3 size={22} />
            </div>
            <div>
              <h3 className="card-title">Powered by Oracle 21c, Spring JDBC &amp; Chart.js</h3>
              <p style={{ color: '#64748b', fontSize: '0.89rem' }}>
                Every metric, trend line, and recurring complaint breakdown is aggregated live from SQL queries.
              </p>
            </div>
          </div>
          <Link to="/login" className="btn btn-primary btn-sm">
            Launch Dashboard
          </Link>
        </div>
      </section>

      <footer className="landing-footer">
        Smart Hostel Mess Feedback &amp; Food Quality Analytics System · Built with Java 21, Spring Boot, JdbcTemplate, Oracle 21c &amp; React
      </footer>
    </div>
  );
}
