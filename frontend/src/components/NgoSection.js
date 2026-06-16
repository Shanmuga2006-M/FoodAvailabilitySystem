import React, { useState } from 'react';
import { useFoodData } from '../context/FoodDataContext';
import './NgoSection.css';

export default function NgoSection() {
  // Read available donations from shared Context (replaces local AVAILABLE_FOOD array)
  const { donations, placeOrder } = useFoodData();

  const [tab, setTab] = useState('contact');
  const [contactForm, setContactForm] = useState({
    ngoName: '', regNumber: '', contactPerson: '', email: '', phone: '', message: '',
  });
  const [orderForm, setOrderForm] = useState({
    selectedFood: [], quantity: '', address: '', time: '',
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState(false);

  const handleContactChange = (e) =>
    setContactForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleOrderChange = (e) =>
    setOrderForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const toggleFood = (id) => {
    setOrderForm((prev) => ({
      ...prev,
      selectedFood: prev.selectedFood.includes(id)
        ? prev.selectedFood.filter((f) => f !== id)
        : [...prev.selectedFood, id],
    }));
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => setContactSubmitted(false), 3000);
    setContactForm({ ngoName: '', regNumber: '', contactPerson: '', email: '', phone: '', message: '' });
  };

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    // Push each selected donation as a separate order into shared Context
    orderForm.selectedFood.forEach((donationId) => {
      placeOrder({
        sourceId: donationId,
        requestedBy: contactForm.email || 'ngo@demo.com',
        dropAddress: orderForm.address,
        requestedQty: orderForm.quantity,
        requestedTime: orderForm.time,
      });
    });
    setOrderSubmitted(true);
    setTimeout(() => setOrderSubmitted(false), 3500);
    setOrderForm({ selectedFood: [], quantity: '', address: '', time: '' });
  };

  // Only show 'Available' donations for ordering
  const availableDonations = donations.filter((d) => d.status === 'Available');

  return (
    <section className="section ngo-section" id="ngo">
      <div className="section-header">
        <span className="section-icon">🏢</span>
        <h2>NGO Portal</h2>
        <p>Partner with us to receive surplus food for your communities</p>
      </div>

      {/* Tabs */}
      <div className="ngo-tabs">
        <button
          className={`ngo-tab ${tab === 'contact' ? 'active' : ''}`}
          onClick={() => setTab('contact')}
        >
          📋 Contact Us
        </button>
        <button
          className={`ngo-tab ${tab === 'order' ? 'active' : ''}`}
          onClick={() => setTab('order')}
        >
          📦 Place Order
        </button>
      </div>

      {/* Contact Form */}
      {tab === 'contact' && (
        <form className="ngo-form fade-section" onSubmit={handleContactSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>NGO Name *</label>
              <input name="ngoName" value={contactForm.ngoName} onChange={handleContactChange} placeholder="e.g., Green Earth Foundation" required />
            </div>
            <div className="form-group">
              <label>Registration Number</label>
              <input name="regNumber" value={contactForm.regNumber} onChange={handleContactChange} placeholder="e.g., NGO-MH-2024-1234" />
            </div>
            <div className="form-group">
              <label>Contact Person *</label>
              <input name="contactPerson" value={contactForm.contactPerson} onChange={handleContactChange} placeholder="e.g., Anjali Sharma" required />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input name="email" type="email" value={contactForm.email} onChange={handleContactChange} placeholder="contact@ngo.org" required />
            </div>
            <div className="form-group">
              <label>Phone *</label>
              <input name="phone" type="tel" value={contactForm.phone} onChange={handleContactChange} placeholder="+91 98765 43210" required />
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea name="message" value={contactForm.message} onChange={handleContactChange} placeholder="Tell us about your food requirements…" rows={3} />
            </div>
          </div>
          <button type="submit" className="ngo-submit">
            {contactSubmitted ? '✅ Message Sent!' : '📨 Send Message'}
          </button>
        </form>
      )}

      {/* Order Form — reads live donations from Context */}
      {tab === 'order' && (
        <form className="ngo-form fade-section" onSubmit={handleOrderSubmit}>
          <h4 className="order-title">
            Select Available Food Items
            <span className="order-count-badge">{availableDonations.length} available</span>
          </h4>

          {availableDonations.length === 0 ? (
            <p className="ngo-empty">No donations currently available. Check back soon!</p>
          ) : (
            <div className="food-select-list">
              {availableDonations.map((d) => (
                <label
                  key={d.id}
                  className={`food-select-item ${orderForm.selectedFood.includes(d.id) ? 'selected' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={orderForm.selectedFood.includes(d.id)}
                    onChange={() => toggleFood(d.id)}
                  />
                  <div>
                    <strong>{d.foodDescription} — {d.quantity} servings</strong>
                    <span>from {d.name}</span>
                    {d.expiryHours > 0 && (
                      <span className="food-expiry">🕐 {d.expiryHours}h left</span>
                    )}
                  </div>
                </label>
              ))}
            </div>
          )}

          <div className="form-grid" style={{ marginTop: 20 }}>
            <div className="form-group">
              <label>Total Meals Needed</label>
              <input name="quantity" type="number" min="1" value={orderForm.quantity} onChange={handleOrderChange} placeholder="e.g., 100" required />
            </div>
            <div className="form-group">
              <label>Preferred Pickup Time</label>
              <input name="time" type="time" value={orderForm.time} onChange={handleOrderChange} required />
            </div>
            <div className="form-group full-width">
              <label>Delivery Address *</label>
              <input name="address" value={orderForm.address} onChange={handleOrderChange} placeholder="Full delivery address" required />
            </div>
          </div>

          <button
            type="submit"
            className="ngo-submit"
            disabled={orderForm.selectedFood.length === 0}
          >
            {orderSubmitted ? '✅ Order Placed!' : '📦 Place Order'}
          </button>
        </form>
      )}
    </section>
  );
}
