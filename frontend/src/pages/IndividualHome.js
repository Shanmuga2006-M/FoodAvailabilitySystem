import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import FoodBrowseSection from '../components/FoodBrowseSection';
import VolunteerSection from '../components/VolunteerSection';
import ActiveDutySection from '../components/ActiveDutySection';
import './IndividualHome.css';

// Sub-role picker shown once per session (resets on logout)
const SUB_ROLES = {
  volunteer: {
    label: 'Volunteer',
    icon: '🚴',
    description: 'Register & manage food deliveries',
  },
  customer: {
    label: 'Customer / Recipient',
    icon: '🙋',
    description: 'Browse available food & place requests',
  },
};

export default function IndividualHome({ user, onLogout }) {
  const [subRole, setSubRole] = useState(null);

  // ── Sub-role picker ──────────────────────────────────────────────────────
  if (!subRole) {
    return (
      <div className="role-page individual-home-page">
        <Navbar user={user} onLogout={onLogout} role="customer" />
        <main className="role-main">
          <div className="role-hero individual-hero">
            <div className="role-hero-content">
              <span className="role-hero-icon">🙋</span>
              <h1 className="role-hero-title">Individual Dashboard</h1>
              <p className="role-hero-subtitle">
                Are you volunteering to deliver food, or looking to receive food?
              </p>
            </div>
          </div>

          <div className="sub-role-picker">
            <h2 className="sub-role-heading">Select how you'd like to participate</h2>
            <div className="sub-role-cards">
              {Object.entries(SUB_ROLES).map(([key, sr]) => (
                <button
                  key={key}
                  id={`sub-role-${key}`}
                  className="sub-role-card"
                  onClick={() => setSubRole(key)}
                >
                  <span className="sub-role-icon">{sr.icon}</span>
                  <h3 className="sub-role-label">{sr.label}</h3>
                  <p className="sub-role-desc">{sr.description}</p>
                  <span className="sub-role-arrow">→ Get Started</span>
                </button>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ── Volunteer branch ─────────────────────────────────────────────────────
  if (subRole === 'volunteer') {
    return (
      <div className="role-page individual-home-page">
        <Navbar user={user} onLogout={onLogout} role="customer" />
        <main className="role-main">
          <div className="role-hero volunteer-hero">
            <div className="role-hero-content">
              <span className="role-hero-icon">🚴</span>
              <h1 className="role-hero-title">Volunteer Portal</h1>
              <p className="role-hero-subtitle">
                Register as a volunteer, then claim available delivery orders.
              </p>
              <button className="switch-sub-role-btn" onClick={() => setSubRole(null)}>
                ← Switch Role
              </button>
            </div>
          </div>

          {/* Registration form + ID proof upload */}
          <VolunteerSection user={user} />

          {/* Active duty — claim & manage orders */}
          <ActiveDutySection user={user} />
        </main>

        <footer className="role-footer">
          <span className="footer-logo">🍽️</span>
          <span className="footer-name">FoodShare</span>
          <p>Together, we reduce food waste &amp; feed communities 💚</p>
          <p className="footer-copy">© 2026 FoodShare. All rights reserved.</p>
        </footer>
      </div>
    );
  }

  // ── Customer / Recipient branch ──────────────────────────────────────────
  return (
    <div className="role-page individual-home-page">
      <Navbar user={user} onLogout={onLogout} role="customer" />
      <main className="role-main">
        <div className="role-hero customer-hero">
          <div className="role-hero-content">
            <span className="role-hero-icon">🍱</span>
            <h1 className="role-hero-title">Browse Available Food</h1>
            <p className="role-hero-subtitle">
              Find surplus food near you — request items and track your delivery.
            </p>
            <button className="switch-sub-role-btn" onClick={() => setSubRole(null)}>
              ← Switch Role
            </button>
          </div>
        </div>

        {/* Filterable food grid — requests wired to Context */}
        <FoodBrowseSection user={user} />
      </main>

      <footer className="role-footer">
        <span className="footer-logo">🍽️</span>
        <span className="footer-name">FoodShare</span>
        <p>Together, we reduce food waste &amp; feed communities 💚</p>
        <p className="footer-copy">© 2026 FoodShare. All rights reserved.</p>
      </footer>
    </div>
  );
}
