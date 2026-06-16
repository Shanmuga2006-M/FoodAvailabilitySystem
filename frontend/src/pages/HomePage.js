import React from 'react';
import Navbar from '../components/Navbar';
import MapSection from '../components/MapSection';
import DonorSection from '../components/DonorSection';
import FoodBrowseSection from '../components/FoodBrowseSection';
import MembershipSection from '../components/MembershipSection';
import NgoSection from '../components/NgoSection';
import VolunteerSection from '../components/VolunteerSection';
import './HomePage.css';

export default function HomePage({ user, onLogout }) {
  return (
    <div className="home-page">
      <Navbar user={user} onLogout={onLogout} />

      <main className="home-main">
        {/* Hero */}
        <div className="hero-banner">
          <div className="hero-bg-shape hero-bg-1"></div>
          <div className="hero-bg-shape hero-bg-2"></div>
          <div className="hero-content">
            <h1 className="hero-title">
              Connecting Surplus Food<br />
              <span className="hero-highlight">With Those Who Need It</span>
            </h1>
            <p className="hero-subtitle">
              Real-time food tracking • Donor matching • NGO partnerships • Volunteer delivery
            </p>
            <div className="hero-stats">
              <div className="stat-card">
                <span className="stat-number">2,450+</span>
                <span className="stat-label">Meals Shared</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">180+</span>
                <span className="stat-label">Active Donors</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">45</span>
                <span className="stat-label">Partner NGOs</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">90+</span>
                <span className="stat-label">Volunteers</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sections */}
        <MapSection />
        <DonorSection />
        <FoodBrowseSection />
        <MembershipSection />
        <NgoSection />
        <VolunteerSection />

        {/* Footer */}
        <footer className="home-footer">
          <div className="footer-inner">
            <div className="footer-brand">
              <span className="footer-logo">🍽️</span>
              <span className="footer-name">FoodShare</span>
            </div>
            <p className="footer-tagline">Together, we reduce food waste & feed communities 💚</p>
            <p className="footer-copy">© 2026 FoodShare. All rights reserved.</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
