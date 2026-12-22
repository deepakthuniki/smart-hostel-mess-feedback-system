import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MessageSquareHeart,
  MessageSquareWarning,
  UserCircle2,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';

const STUDENT_LINKS = [
  { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/student/menu', label: 'Food Menu', icon: CalendarDays },
  { to: '/student/feedback', label: 'Submit Feedback', icon: MessageSquareHeart },
  { to: '/student/submit-complaint', label: 'Raise Complaint', icon: MessageSquareWarning },
  { to: '/student/complaints', label: 'My Complaints', icon: ClipboardList },
  { to: '/student/profile', label: 'My Profile', icon: UserCircle2 },
];

const ADMIN_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/menu', label: 'Manage Menu', icon: CalendarDays },
  { to: '/admin/feedback', label: 'Feedback Review', icon: MessageSquareHeart },
  { to: '/admin/complaints', label: 'Complaints', icon: ClipboardList },
  { to: '/admin/analytics', label: 'Food Analytics', icon: BarChart3 },
];

export default function Sidebar({ open, onClose }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const links = isAdmin ? ADMIN_LINKS : STUDENT_LINKS;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <UtensilsCrossed size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="brand-title">MessPulse</div>
            <div className="brand-subtitle">{isAdmin ? 'Admin Portal' : 'Student Portal'}</div>
          </div>
          {open && (
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={onClose}
              aria-label="Close navigation"
              style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', border: 'none' }}
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          <div className="sidebar-section-label">
            {isAdmin ? 'Administration' : 'Student Services'}
          </div>
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar-circle">{getInitials(user?.fullName)}</div>
            <div style={{ minWidth: 0 }}>
              <div className="sidebar-user-name">{user?.fullName}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
          </div>
          <button type="button" className="sidebar-logout" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
