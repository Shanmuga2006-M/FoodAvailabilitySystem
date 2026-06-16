import React from 'react';
import Navbar from '../components/Navbar';
import MapSection from '../components/MapSection';
import NgoSection from '../components/NgoSection';
import NgoMembershipPanel from '../components/NgoMembershipPanel';
import './NgoHome.css';

export default function NgoHome({ user, onLogout }) {
  return (
    <div className="role-page ngo-home-page">
      <Navbar user={user} onLogout={onLogout} role="ngo" />

      <main className="role-main">
        {/* Hero banner */}
        <div className="role-hero ngo-hero">
          <div className="role-hero-content">
            <span className="role-hero-icon">🏢</span>
            <h1 className="role-hero-title">NGO Dashboard</h1>
            <p className="role-hero-subtitle">
              Browse available donations, place food orders, and manage your membership plan.
            </p>
          </div>
        </div>

        {/* Live donor map — filtered to donor pins only */}
        <MapSection filterType="donor" />

        {/* NGO portal — contact & place order tabs */}
        <NgoSection />

        {/* Membership plans specific to NGOs */}
        <NgoMembershipPanel />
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
