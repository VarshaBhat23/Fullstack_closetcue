import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Shirt,
  Sparkles,
  Layers,
  LogOut,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/wardrobe', label: 'My Wardrobe', icon: Shirt },
  { to: '/create-outfit', label: 'Outfit Creator', icon: Sparkles },
  { to: '/outfits', label: 'My Outfits', icon: Layers },
];

export default function Sidebar({ isOpen, onClose, user, onLogout }) {
  const initial = (user?.name || user?.email || 'C').charAt(0).toUpperCase();

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div>
          <div className="sidebar-brand" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="brand-mark">
                <Shirt size={20} />
              </div>
              <div>
                <div className="brand-title">ClosetCue</div>
                <div className="brand-subtitle">Digital Wardrobe</div>
              </div>
            </div>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={onClose}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="sidebar-nav" aria-label="Main navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
                onClick={onClose}
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-user-section">
          {user && (
            <div className="sidebar-user-card">
              <div className="user-avatar">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} referrerPolicy="no-referrer" />
                ) : (
                  <span>{initial}</span>
                )}
              </div>
              <div className="user-info-text">
                <strong>{user.name}</strong>
                <span title={user.email}>{user.email}</span>
              </div>
            </div>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm logout-btn"
            onClick={onLogout}
            style={{ width: '100%' }}
          >
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
