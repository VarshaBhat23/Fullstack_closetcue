import { Menu, Search, Shirt, X, Plus, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Header({
  searchQuery,
  onSearchChange,
  onOpenMenu,
  onQuickAdd,
  user,
  onLogout,
}) {
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate('/wardrobe');
  };

  const firstName = user?.name ? user.name.split(' ')[0] : '';

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <div className="header-brand-mobile">
          <div className="brand-mark" style={{ width: 32, height: 32, borderRadius: 10 }}>
            <Shirt size={16} />
          </div>
          <span className="brand-title" style={{ fontSize: '1.35rem' }}>
            ClosetCue
          </span>
        </div>
      </div>

      <form className="header-search-form" onSubmit={handleSubmit}>
        <Search size={17} className="header-search-icon" />
        <input
          type="text"
          className="header-search-input"
          placeholder="Search clothes by name..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search clothes by name"
        />
        {searchQuery && (
          <button
            type="button"
            className="header-search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </form>

      <div className="header-actions">
        {firstName && (
          <span className="header-user-pill" title={user.email}>
            Hi, {firstName}
          </span>
        )}
        <button type="button" className="btn btn-primary btn-sm" onClick={onQuickAdd}>
          <Plus size={16} />
          <span>Add Clothing</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm header-logout-btn"
          onClick={onLogout}
          title="Log out"
        >
          <LogOut size={15} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
