import React, { useState } from 'react';
import { useFoodData } from '../context/FoodDataContext';
import './MembershipSection.css';

// ── Payout contract offers — platform pays the commercial donor (NOT donor pays platform) ──
const CONTRACT_OFFERS = [
  {
    term: '1-month',
    payout: '₹1,000',
    payoutNum: 1000,
    duration: '1 month',
    popular: false,
    emoji: '📄',
    description: 'Trial agreement — list unlimited food donations for 1 month',
    benefits: [
      'Platform payout: ₹1,000 at term end',
      'Unlimited food listings',
      'Priority volunteer pickup',
      'Email support',
    ],
  },
  {
    term: '3-month',
    payout: '₹3,000',
    payoutNum: 3000,
    duration: '3 months',
    popular: true,
    emoji: '📋',
    description: 'Standard agreement — our most popular contract for active donors',
    benefits: [
      'Platform payout: ₹3,000 at term end',
      'All 1-month benefits',
      'Analytics dashboard',
      'Featured in NGO search results',
      'Phone + email support',
    ],
  },
  {
    term: '6-month',
    payout: '₹6,000',
    payoutNum: 6000,
    duration: '6 months',
    popular: false,
    emoji: '🏆',
    description: 'Premium agreement — maximum payout for committed commercial donors',
    benefits: [
      'Platform payout: ₹6,000 at term end',
      'All 3-month benefits',
      'Dedicated account manager',
      'API access & custom branding',
      'Certificate of social contribution',
    ],
  },
];

export default function DonorContractPanel() {
  const { activeContract, acceptContract } = useFoodData();
  const [modal, setModal] = useState(null);

  const handleAccept = (offer) => setModal(offer);

  const confirmAccept = () => {
    // MOCKED: In production this would create a real legal/payment contract.
    // This writes to Context only — no backend, no real payout triggered.
    acceptContract({ term: modal.term, payout: modal.payout, duration: modal.duration });
    setModal(null);
  };

  return (
    <section className="section membership-section" id="donor-contract">
      <div className="section-header">
        <span className="section-icon">📝</span>
        <h2>Contract &amp; Payout</h2>
        <p>
          As a commercial donor, <strong>the platform pays you</strong> for regular food contributions.
          Accept a payout agreement to activate your commercial donor account.
        </p>
      </div>

      {/* Active contract banner */}
      {activeContract?.status === 'active' && (
        <div className="active-membership-banner" style={{ background: 'linear-gradient(135deg, #276749, #2f855a)' }}>
          ✅ <strong>Active Contract: {activeContract.term}</strong>&nbsp;—&nbsp;
          Payout of <strong>{activeContract.payout}</strong> scheduled at term end.
          <span className="mock-note">(simulated payout — no real money transferred)</span>
        </div>
      )}

      {/* Payout disclaimer */}
      <div className="payout-disclaimer">
        <span>⚠️</span>
        <p>
          <strong>Demo Mode:</strong> All payout contracts below are simulated for demonstration purposes.
          Accepting a contract activates your commercial donor account in-session only.
          No real money is transferred and no legal agreement is created.
        </p>
      </div>

      <div className="plans-grid">
        {CONTRACT_OFFERS.map((offer) => (
          <div
            key={offer.term}
            className={`plan-card ${offer.popular ? 'popular' : ''} ${activeContract?.term === offer.term ? 'active-plan' : ''}`}
          >
            {offer.popular && <span className="popular-badge">Most Popular</span>}
            {activeContract?.term === offer.term && (
              <span className="active-plan-badge">✅ Active</span>
            )}
            <h4 className="plan-tier">{offer.emoji} {offer.duration} Agreement</h4>
            <div className="plan-price">
              <span className="plan-amount payout-amount">{offer.payout}</span>
              <span className="plan-duration"> payout to you</span>
            </div>
            <p className="plan-desc">{offer.description}</p>
            <ul className="plan-benefits">
              {offer.benefits.map((b, i) => (
                <li key={i}><span className="benefit-check">✓</span> {b}</li>
              ))}
            </ul>
            <button
              className={`plan-buy-btn payout-btn ${offer.popular ? 'primary' : ''}`}
              onClick={() => handleAccept(offer)}
              disabled={activeContract?.status === 'active' && activeContract?.term === offer.term}
            >
              {activeContract?.term === offer.term ? 'Contract Active' : '✅ Accept Payout Offer'}
            </button>
          </div>
        ))}
      </div>

      {/* Acceptance confirmation modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            <div className="modal-icon">📝</div>
            <h3>Accept Payout Agreement</h3>
            <p className="modal-detail">
              <strong>{modal.duration} Donor Contract</strong>
            </p>
            <p className="modal-price">
              You receive: <strong style={{ color: '#38a169' }}>{modal.payout}</strong>
              <span> at end of term</span>
            </p>
            <div className="modal-actions">
              <button className="modal-cancel" onClick={() => setModal(null)}>Decline</button>
              <button className="modal-confirm" onClick={confirmAccept} style={{ background: '#38a169' }}>
                ✅ Accept Contract
              </button>
            </div>
            <p className="modal-note">
              <strong>Simulated only.</strong> This activates your commercial donor status in-session.
              No real payout is initiated and no legal contract is created.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
