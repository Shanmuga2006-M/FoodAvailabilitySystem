import React, { useState } from 'react';
import './MembershipSection.css';

const RESTAURANT_PLANS = [
  {
    tier: 'Basic', price: '₹1,500', duration: '3 months', popular: false,
    benefits: ['List up to 10 donations/month', 'Basic pickup scheduling', 'Email support', 'Donation history'],
  },
  {
    tier: 'Pro', price: '₹3,500', duration: '6 months', popular: true,
    benefits: ['Unlimited donations', 'Priority pickup', 'Analytics dashboard', 'Phone + email support', 'Featured in search'],
  },
  {
    tier: 'Premium', price: '₹6,000', duration: '12 months', popular: false,
    benefits: ['All Pro features', 'Featured listing on homepage', 'Dedicated account manager', 'API access', 'Custom branding'],
  },
];

const NGO_PLANS = [
  {
    tier: 'Starter', price: '₹2,000', duration: '3 months', popular: false,
    benefits: ['Up to 20 orders/month', 'Email support', 'Basic analytics', 'Order tracking'],
  },
  {
    tier: 'Growth', price: '₹4,500', duration: '6 months', popular: true,
    benefits: ['Unlimited orders', 'Priority food matching', 'Real-time notifications', 'Phone + email support', 'Volunteer coordination'],
  },
  {
    tier: 'Enterprise', price: '₹8,000', duration: '12 months', popular: false,
    benefits: ['All Growth features', 'API access', 'Dedicated relationship manager', 'Custom reports', 'Multi-branch support'],
  },
];

export default function MembershipSection() {
  const [modal, setModal] = useState(null);

  const handleBuy = (category, plan) => {
    setModal({ category, plan });
  };

  const confirmPurchase = () => {
    setModal(null);
    // Mock success — in production this would go to a payment gateway
  };

  return (
    <section className="section membership-section" id="membership">
      <div className="section-header">
        <span className="section-icon">💎</span>
        <h2>Membership Plans</h2>
        <p>Unlock premium features to maximize your impact — for restaurants and NGOs</p>
      </div>

      {/* Restaurant Plans */}
      <div className="plan-category">
        <h3 className="plan-category-title">
          <span>🍳</span> Restaurant / Donor Memberships
        </h3>
        <div className="plans-grid">
          {RESTAURANT_PLANS.map((plan) => (
            <div key={plan.tier} className={`plan-card ${plan.popular ? 'popular' : ''}`}>
              {plan.popular && <span className="popular-badge">Most Popular</span>}
              <h4 className="plan-tier">{plan.tier}</h4>
              <div className="plan-price">
                <span className="plan-amount">{plan.price}</span>
                <span className="plan-duration">/ {plan.duration}</span>
              </div>
              <ul className="plan-benefits">
                {plan.benefits.map((b, i) => (
                  <li key={i}><span className="benefit-check">✓</span> {b}</li>
                ))}
              </ul>
              <button
                className={`plan-buy-btn ${plan.popular ? 'primary' : ''}`}
                onClick={() => handleBuy('Restaurant', plan)}
              >
                Buy Now
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* NGO Plans */}
      <div className="plan-category">
        <h3 className="plan-category-title">
          <span>🏢</span> NGO Memberships
        </h3>
        <div className="plans-grid">
          {NGO_PLANS.map((plan) => (
            <div key={plan.tier} className={`plan-card ${plan.popular ? 'popular' : ''}`}>
              {plan.popular && <span className="popular-badge">Most Popular</span>}
              <h4 className="plan-tier">{plan.tier}</h4>
              <div className="plan-price">
                <span className="plan-amount">{plan.price}</span>
                <span className="plan-duration">/ {plan.duration}</span>
              </div>
              <ul className="plan-benefits">
                {plan.benefits.map((b, i) => (
                  <li key={i}><span className="benefit-check">✓</span> {b}</li>
                ))}
              </ul>
              <button
                className={`plan-buy-btn ${plan.popular ? 'primary' : ''}`}
                onClick={() => handleBuy('NGO', plan)}
              >
                Buy Now
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Mock Payment Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            <div className="modal-icon">💳</div>
            <h3>Confirm Purchase</h3>
            <p className="modal-detail">
              <strong>{modal.category} — {modal.plan.tier}</strong>
            </p>
            <p className="modal-price">{modal.plan.price} <span>for {modal.plan.duration}</span></p>
            <div className="modal-actions">
              <button className="modal-cancel" onClick={() => setModal(null)}>Cancel</button>
              <button className="modal-confirm" onClick={confirmPurchase}>
                ✅ Confirm & Pay
              </button>
            </div>
            <p className="modal-note">This is a demo. No real payment will be charged.</p>
          </div>
        </div>
      )}
    </section>
  );
}
