import React, { useState } from 'react';
import { useFoodData } from '../context/FoodDataContext';
import './DonorSection.css';

const FOOD_TYPES = [
  'Cooked Meals', 'Raw Ingredients', 'Packaged Food',
  'Baked Goods', 'Beverages', 'Fruits & Vegetables', 'Dairy', 'Other',
];

const DONOR_CATEGORIES = [
  { value: 'wedding', label: '💒 Wedding / Event', description: 'One-time or occasional surplus — free, ad-hoc listing' },
  { value: 'commercial', label: '🏪 Commercial (Restaurant / Canteen)', description: 'Regular donor under a platform contract' },
];

export default function DonorSection({ user }) {
  const { donations, addDonation, activeContract } = useFoodData();

  const [form, setForm] = useState({
    name: '', address: '', phone: '', foodType: '', foodDescription: '',
    quantity: '', prepTime: '', expiryHours: '',
    donorCategory: '', // 'wedding' | 'commercial'
  });
  const [submitted, setSubmitted] = useState(false);
  const [contractWarning, setContractWarning] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    // Clear contract warning when category changes
    if (e.target.name === 'donorCategory') setContractWarning(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Commercial donors must have an active contract (mocked)
    if (form.donorCategory === 'commercial' && (!activeContract || activeContract.status !== 'active')) {
      setContractWarning(true);
      return;
    }

    addDonation({
      name: form.name,
      address: form.address,
      phone: form.phone,
      foodType: form.foodType,
      foodDescription: form.foodDescription,
      quantity: Number(form.quantity),
      prepTime: form.prepTime,
      expiryHours: Number(form.expiryHours) || 0,
      donorCategory: form.donorCategory,
      submittedBy: user?.email || 'anonymous',
    });

    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
    setForm({
      name: '', address: '', phone: '', foodType: '', foodDescription: '',
      quantity: '', prepTime: '', expiryHours: '', donorCategory: '',
    });
    setContractWarning(false);
  };

  // Show only this donor's own recent donations at top, then all others
  const recentDonations = donations.slice(0, 5);

  return (
    <section className="section donor-section" id="donate">
      <div className="section-header">
        <span className="section-icon">🤲</span>
        <h2>Donate Food</h2>
        <p>List your surplus food for pickup — it reaches those who need it in minutes</p>
      </div>

      <div className="donor-layout">
        {/* Form */}
        <form className="donor-form" onSubmit={handleSubmit}>
          <h3 className="form-title">📋 Donation Details</h3>

          {/* Donor Category — required field */}
          <div className="form-group full-width donor-category-group">
            <label>Donor Type *</label>
            <div className="donor-category-cards">
              {DONOR_CATEGORIES.map((cat) => (
                <label
                  key={cat.value}
                  className={`donor-cat-card ${form.donorCategory === cat.value ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="donorCategory"
                    value={cat.value}
                    checked={form.donorCategory === cat.value}
                    onChange={handleChange}
                    required
                  />
                  <div>
                    <strong>{cat.label}</strong>
                    <p>{cat.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Commercial donor gating warning */}
          {contractWarning && (
            <div className="donor-contract-warning">
              ⚠️ Commercial donors must have an active platform contract before listing food.
              Please accept a payout contract in the <strong>Contract & Payout</strong> panel below.
            </div>
          )}

          {/* Active contract badge */}
          {form.donorCategory === 'commercial' && activeContract?.status === 'active' && (
            <div className="donor-contract-badge">
              ✅ Active {activeContract.term} contract — you're cleared to list food
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label>Restaurant / Donor Name *</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="e.g., Hotel Grand Palace" required />
            </div>

            <div className="form-group">
              <label>Phone Number *</label>
              <input name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" required />
            </div>

            <div className="form-group full-width">
              <label>Pickup Address *</label>
              <input name="address" value={form.address} onChange={handleChange} placeholder="Full address with landmark" required />
            </div>

            <div className="form-group">
              <label>Food Type *</label>
              <select name="foodType" value={form.foodType} onChange={handleChange} required>
                <option value="">Select type</option>
                {FOOD_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Quantity (servings) *</label>
              <input name="quantity" type="number" min="1" value={form.quantity} onChange={handleChange} placeholder="e.g., 50" required />
            </div>

            <div className="form-group full-width">
              <label>Food Description *</label>
              <input name="foodDescription" value={form.foodDescription} onChange={handleChange} placeholder="e.g., Veg Biryani with Raita" required />
            </div>

            <div className="form-group">
              <label>Prepared At</label>
              <input name="prepTime" type="time" value={form.prepTime} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label>Edible For (hours)</label>
              <input name="expiryHours" type="number" min="1" max="48" value={form.expiryHours} onChange={handleChange} placeholder="e.g., 6" />
            </div>
          </div>

          <button type="submit" className="donor-submit">
            {submitted ? '✅ Donation Listed!' : '🤲 Submit Donation'}
          </button>
        </form>

        {/* Recent donations from shared Context */}
        <div className="donor-recent">
          <h3 className="form-title">📦 Recent Donations</h3>
          <div className="donation-list">
            {recentDonations.map((d) => (
              <div key={d.id} className="donation-card">
                <div className="donation-info">
                  <strong>{d.name}</strong>
                  <p>{d.foodDescription} — {d.quantity} servings</p>
                  <span className="donation-time">{d.time}</span>
                  {d.donorCategory && (
                    <span className={`donor-cat-tag cat-${d.donorCategory}`}>
                      {d.donorCategory === 'wedding' ? '💒 Event' : '🏪 Commercial'}
                    </span>
                  )}
                </div>
                <span className={`donation-status status-${(d.status || '').toLowerCase().replace(' ', '-')}`}>
                  {d.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
