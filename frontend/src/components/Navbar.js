import React, { useState } from 'react';
import { signOutUser } from '../firebase';
import NotificationBell from './NotificationBell';
import './Navbar.css';

// Role-specific navigation links — only show what's relevant per dashboard
const NAV_LINKS_BY_ROLE = {
  ngo: [
    { id: 'map',           label: 'Donor Map',    icon: '🗺️' },
    { id: 'ngo',           label: 'Place Order',  icon: '📦' },
    { id: 'ngo-membership',label: 'Membership',   icon: '💎' },
  ],
  donor: [
    { id: 'donate',         label: 'Donate Food',  icon: '🤲' },
    { id: 'donor-contract', label: 'Contract',     icon: '📝' },
  ],
  customer: [
    { id: 'browse',      label: 'Browse Food',   icon: '🍱' },
    { id: 'volunteer',   label: 'Register',      icon: '🚴' },
    { id: 'active-duty', label: 'Active Duty',   icon: '📦' },
  ],
};

// Role display labels & badge colours
const ROLE_META = {
  ngo:      { label: 'NGO',       color: '#2a4365', bg: '#ebf8ff' },
  donor:    { label: 'Donor',     color: '#744210', bg: '#fffaf0' },
  customer: { label: 'Individual',color: '#276749', bg: '#f0fff4' },
};

export default function Navbar({ user, onLogout, role }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = NAV_LINKS_BY_ROLE[role] || [];
  const roleMeta = ROLE_META[role];

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  const handleSignOut = async () => {
    try { await signOutUser(); } catch (e) { console.error(e); }
    if (onLogout) onLogout();
  };

  return (
    <nav className="navbar" id="main-navbar">
      <div className="nav-inner">
        {/* Logo */}
        <div className="nav-logo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <span className="nav-logo-emoji">🍽️</span>
          <span className="nav-logo-text">FoodShare</span>
          {roleMeta && (
            <span
              className="nav-role-badge"
              style={{ color: roleMeta.color, background: roleMeta.bg }}
            >
              {roleMeta.label}
            </span>
          )}
        </div>

        {/* Desktop links — role-specific */}
        <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {links.map((l) => (
            <li key={l.id}>
              <button className="nav-link" onClick={() => scrollTo(l.id)}>
                <span className="nav-link-icon">{l.icon}</span>
                {l.label}
              </button>
            </li>
          ))}
        </ul>

        {/* Right actions */}
        <div className="nav-actions">
          <NotificationBell user={user} />
          <div className="nav-user">
            <div className="nav-avatar">{(user?.email?.[0] || 'U').toUpperCase()}</div>
            <button className="nav-signout" onClick={handleSignOut} title="Sign out">
              Sign Out
            </button>
          </div>
        </div>

        {/* Hamburger */}
        <button
          className={`hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Menu"
        >
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
}
