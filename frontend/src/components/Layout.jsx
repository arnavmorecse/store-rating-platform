import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth';
import { IconGrid, IconKey, IconLogout, IconMenu, IconStar, IconStore, IconUsers } from './Icons';
import ThemeToggle from './ThemeToggle';

const NAV = {
  ADMIN: [
    { to: '/admin', label: 'Overview', icon: IconGrid, end: true },
    { to: '/admin/users', label: 'Users', icon: IconUsers },
    { to: '/admin/stores', label: 'Stores', icon: IconStore },
  ],
  USER: [{ to: '/stores', label: 'Browse stores', icon: IconStore }],
  OWNER: [{ to: '/owner', label: 'My store', icon: IconStar }],
};

const ROLE_LABEL = { ADMIN: 'Administrator', USER: 'Normal user', OWNER: 'Store owner' };

const initials = (name) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuFor, setMenuFor] = useState(null);
  // The mobile menu stays open only on the page where it was opened, so navigating closes it.
  const menuOpen = menuFor === location.pathname;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="shell">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="sidebar-top">
          <span className="brand">
            <span className="brand-mark" aria-hidden="true"><IconStar width={16} height={16} /></span>
            StoreRate
          </span>
          <div className="mobile-actions">
            <ThemeToggle />
            <button
              type="button"
              className="icon-btn"
              aria-label="Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuFor(menuOpen ? null : location.pathname)}
            >
              <IconMenu />
            </button>
          </div>
        </div>

        <nav className="side-nav">
          <span className="nav-heading">Menu</span>
          {NAV[user.role].map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon /> {label}
            </NavLink>
          ))}
          <span className="nav-heading">Account</span>
          <NavLink to="/password">
            <IconKey /> Change password
          </NavLink>
          <button type="button" className="nav-btn" onClick={handleLogout}>
            <IconLogout /> Log out
          </button>
        </nav>

        <div className="sidebar-user">
          <span className="avatar" aria-hidden="true">{initials(user.name)}</span>
          <span className="who">
            <strong title={user.name}>{user.name}</strong>
            <small>{ROLE_LABEL[user.role]}</small>
          </span>
          <ThemeToggle className="desktop-only" />
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
