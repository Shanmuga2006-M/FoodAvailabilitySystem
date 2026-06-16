import React, { useState } from 'react';
import { useFoodData } from '../context/FoodDataContext';
import './MembershipSection.css';

// ── NGO Plans — Bronze/Silver/Gold as per product spec ───────────────────────
const NGO_PLANS = [
  {
    tier: 'Bronze',
    price: '₹1,500',
    duration: '1 month',
    popular: false,
    emoji: '🥉',
    benefits: [
      'Up to 20 orders/month',
      'Email support',
      'Basic analytics',
      'Order tracking',
    ],
  },
  {
    tier: 'Silver',
    price: '₹3,500',
    duration: '3 months',
    popular: true,
    emoji: '🥈',
    benefits: [
      'Unlimited orders',
      'Priority food matching',
      'Real-time notifications',
      'Phone + email support',
      'Volunteer coordination',
    ],
  },
  {
    tier: 'Gold',
    price: '₹6,500',
    duration: '6 months',
    popular: false,
    emoji: '🥇',
    benefits: [
      'All Silver features',
      'API access',
      'Dedicated relationship manager',
      'Custom reports',
      'Multi-branch support',
    ],
  },
];

export default function NgoMembershipPanel() {
  const { ngoMembership, activateNgoMembership } = useFoodData();
  const [modal, setModal] = useState(null);

  const handleBuy = (plan) => setModal(plan);

  const confirmPurchase = () => {
    // MOCKED: In production this would call a payment gateway.
    // Writes active tier to Context only — no backend/Firestore.
    activateNgoMembership({ tier: modal.tier, price: modal.price, duration: modal.duration });
    setModal(null);
  };

  return (
    <section className="section membership-section" id="ngo-membership">
      <div className="section-header">
        <span className="section-icon">💎</span>
        <h2>NGO Membership Plans</h2>
        <p>Unlock premium features to maximise your community impact</p>
      </div>

      {/* Active membership badge */}
      {ngoMembership && (
        <div className="active-membership-banner">
          {ngoMembership.tier === 'Gold' ? '🥇' : ngoMembership.tier === 'Silver' ? '🥈' : '🥉'}
          &nbsp;<strong>{ngoMembership.tier} Plan Active</strong>&nbsp;—&nbsp;
          {ngoMembership.duration} membership
          <span className="mock-note">(simulated — no real payment)</span>
        </div>
      )}

      <div className="plans-grid">
        {NGO_PLANS.map((plan) => (
          <div
            key={plan.tier}
            className={`plan-card ${plan.popular ? 'popular' : ''} ${ngoMembership?.tier === plan.tier ? 'active-plan' : ''}`}
          >
            {plan.popular && <span className="popular-badge">Most Popular</span>}
            {ngoMembership?.tier === plan.tier && (
              <span className="active-plan-badge">✅ Active</span>
            )}
            <h4 className="plan-tier">{plan.emoji} {plan.tier}</h4>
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
              onClick={() => handleBuy(plan)}
              disabled={ngoMembership?.tier === plan.tier}
            >
              {ngoMembership?.tier === plan.tier ? 'Current Plan' : 'Activate Plan'}
            </button>
          </div>
        ))}
      </div>

      {/* Payment confirmation modal (mocked shell) */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            <div className="modal-icon">💳</div>
            <h3>Confirm Purchase</h3>
            <p className="modal-detail">
              <strong>NGO Membership — {modal.tier}</strong>
            </p>
            <p className="modal-price">
              {modal.price} <span>for {modal.duration}</span>
            </p>
            <div className="modal-actions">
              <button className="modal-cancel" onClick={() => setModal(null)}>Cancel</button>
              <button className="modal-confirm" onClick={confirmPurchase}>
                ✅ Confirm &amp; Pay
              </button>
            </div>
            <p className="modal-note">
              This is a demo. No real payment will be charged. Membership state is stored in-memory and resets on refresh.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
