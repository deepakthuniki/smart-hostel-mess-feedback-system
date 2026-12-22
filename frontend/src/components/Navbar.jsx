import { Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';

export default function Navbar({ title, subtitle, onMenuClick }) {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <div className="topbar-title">{title}</div>
          {subtitle && <div className="topbar-subtitle">{subtitle}</div>}
        </div>
      </div>

      <div className="topbar-right">
        <span className={`badge badge-${(user?.role || 'student').toLowerCase()}`}>
          {user?.role}
        </span>
        <div className="avatar-circle" title={user?.email}>
          {getInitials(user?.fullName)}
        </div>
      </div>
    </header>
  );
}
