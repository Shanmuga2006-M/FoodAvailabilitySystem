import React from 'react';
import Navbar from '../components/Navbar';
import DonorSection from '../components/DonorSection';
import DonorContractPanel from '../components/DonorContractPanel';
import './DonorHome.css';

export default function DonorHome({ user, onLogout }) {
  return (
    <div className="role-page donor-home-page">
      <Navbar user={user} onLogout={onLogout} role="donor" />

      <main className="role-main">
        {/* Hero */}
        <div className="role-hero donor-hero">
          <div className="role-hero-content">
            <span className="role-hero-icon">🍳</span>
            <h1 className="role-hero-title">Donor Dashboard</h1>
            <p className="role-hero-subtitle">
              List your surplus food for pickup, manage your donor category, and view your platform contract.
            </p>
          </div>
        </div>

        {/* Donation form — category-aware, Context-wired */}
        <DonorSection user={user} />

        {/* Payout contract panel — platform pays the commercial donor */}
        <DonorContractPanel />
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
