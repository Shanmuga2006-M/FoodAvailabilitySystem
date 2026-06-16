import React, { useState } from 'react';
import { useFoodData } from '../context/FoodDataContext';
import MapSection from './MapSection';
import './FoodBrowseSection.css';

// Static catalogue items — served from the browse grid as "available inventory".
// When a user requests one, an order is pushed into FoodDataContext so volunteers see it.
const FOOD_ITEMS = [
  {
    id: 'fi-1', name: 'Vegetable Biryani', donor: 'Hotel Grand Palace', quantity: 50,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop',
    freshness: 95, hoursLeft: 5, location: 'Connaught Place, Delhi', type: 'Cooked Meals',
    address: 'Connaught Place, New Delhi',
  },
  {
    id: 'fi-2', name: 'Paneer Butter Masala', donor: 'Spice Kitchen', quantity: 30,
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop',
    freshness: 88, hoursLeft: 4, location: 'Karol Bagh, Delhi', type: 'Cooked Meals',
    address: 'Karol Bagh, New Delhi',
  },
  {
    id: 'fi-3', name: 'Fresh Fruit Platter', donor: 'FreshMart Superstore', quantity: 20,
    image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400&h=300&fit=crop',
    freshness: 98, hoursLeft: 12, location: 'Saket, Delhi', type: 'Fruits & Vegetables',
    address: 'Saket, New Delhi',
  },
  {
    id: 'fi-4', name: 'Assorted Sandwiches', donor: 'Café Delight', quantity: 40,
    image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&h=300&fit=crop',
    freshness: 72, hoursLeft: 2, location: 'Hauz Khas, Delhi', type: 'Packaged Food',
    address: 'Hauz Khas, New Delhi',
  },
  {
    id: 'fi-5', name: 'Dal Makhani with Naan', donor: 'Punjab Grill', quantity: 60,
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop',
    freshness: 90, hoursLeft: 3, location: 'Rajouri Garden, Delhi', type: 'Cooked Meals',
    address: 'Rajouri Garden, New Delhi',
  },
  {
    id: 'fi-6', name: 'Pastries & Cakes', donor: 'The Bake Studio', quantity: 15,
    image: 'https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?w=400&h=300&fit=crop',
    freshness: 65, hoursLeft: 1, location: 'Lajpat Nagar, Delhi', type: 'Baked Goods',
    address: 'Lajpat Nagar, New Delhi',
  },
  {
    id: 'fi-7', name: 'Chole Bhature', donor: "Haldiram's", quantity: 45,
    image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400&h=300&fit=crop',
    freshness: 82, hoursLeft: 3, location: 'Chandni Chowk, Delhi', type: 'Cooked Meals',
    address: 'Chandni Chowk, New Delhi',
  },
  {
    id: 'fi-8', name: 'Mixed Vegetable Rice', donor: 'Community Kitchen', quantity: 80,
    image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&h=300&fit=crop',
    freshness: 92, hoursLeft: 6, location: 'Dwarka, Delhi', type: 'Cooked Meals',
    address: 'Dwarka, New Delhi',
  },
];

const FILTERS = ['All', 'Cooked Meals', 'Packaged Food', 'Baked Goods', 'Fruits & Vegetables'];

function getFreshnessColor(score) {
  if (score >= 80) return 'fresh-high';
  if (score >= 50) return 'fresh-mid';
  return 'fresh-low';
}
function getFreshnessLabel(score) {
  if (score >= 80) return 'Very Fresh';
  if (score >= 50) return 'Moderate';
  return 'Expiring Soon';
}

// Checkout step states
const CHECKOUT_STEPS = { BROWSE: 'browse', CONFIRM: 'confirm', TRACKING: 'tracking' };

export default function FoodBrowseSection({ user }) {
  const { placeOrder, orders } = useFoodData();

  const [filter, setFilter] = useState('All');
  const [requestedIds, setRequestedIds] = useState(new Set());

  // Checkout flow state
  const [checkoutStep, setCheckoutStep] = useState(CHECKOUT_STEPS.BROWSE);
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [checkoutForm, setCheckoutForm] = useState({ address: '', time: '' });
  const [activeOrderId, setActiveOrderId] = useState(null);

  const filtered = filter === 'All' ? FOOD_ITEMS : FOOD_ITEMS.filter((f) => f.type === filter);

  const handleRequest = (item) => {
    setCheckoutItem(item);
    setCheckoutStep(CHECKOUT_STEPS.CONFIRM);
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    // Push order into shared Context so Volunteer "Available Orders" sees it
    const newOrder = placeOrder({
      sourceId: checkoutItem.id,
      requestedBy: user?.email || 'customer@demo.com',
      dropAddress: checkoutForm.address,
      requestedTime: checkoutForm.time,
      donorName: checkoutItem.donor,
      foodDescription: checkoutItem.name,
      quantity: checkoutItem.quantity,
      pickupAddress: checkoutItem.address,
    });
    setRequestedIds((prev) => new Set(prev).add(checkoutItem.id));
    setActiveOrderId(newOrder.id);
    setCheckoutStep(CHECKOUT_STEPS.TRACKING);
  };

  // Find the active order for tracking view
  const activeOrder = orders.find((o) => o.id === activeOrderId);

  // ── Tracking view ────────────────────────────────────────────────────────
  if (checkoutStep === CHECKOUT_STEPS.TRACKING && activeOrder) {
    return (
      <section className="section browse-section" id="browse">
        <div className="section-header">
          <span className="section-icon">📍</span>
          <h2>Order Tracking</h2>
          <p>Your request has been placed — a volunteer will pick it up shortly</p>
        </div>

        <div className="checkout-tracking-card">
          <div className="tracking-status">
            <span className="tracking-badge status-pending">
              🕐 {activeOrder.status === 'claimed' ? '🚴 En Route' : 'Awaiting Volunteer'}
            </span>
          </div>
          <p><strong>Food:</strong> {activeOrder.foodDescription}</p>
          <p><strong>From:</strong> {activeOrder.donorName} — {activeOrder.pickupAddress}</p>
          <p><strong>Delivering to:</strong> {activeOrder.dropAddress}</p>
          {activeOrder.volunteerName && (
            <p><strong>Volunteer:</strong> {activeOrder.volunteerName}</p>
          )}

          {/* Two-pin delivery map */}
          <MapSection
            mode="delivery"
            deliveryOrder={activeOrder}
          />

          <button className="browse-back-btn" onClick={() => {
            setCheckoutStep(CHECKOUT_STEPS.BROWSE);
            setCheckoutItem(null);
            setActiveOrderId(null);
          }}>
            ← Browse More Food
          </button>
        </div>
      </section>
    );
  }

  // ── Confirm / checkout view ──────────────────────────────────────────────
  if (checkoutStep === CHECKOUT_STEPS.CONFIRM && checkoutItem) {
    return (
      <section className="section browse-section" id="browse">
        <div className="section-header">
          <span className="section-icon">🛒</span>
          <h2>Confirm Your Request</h2>
          <p>Provide your delivery details to complete the request</p>
        </div>

        <div className="checkout-card">
          <div className="checkout-item-preview">
            <img src={checkoutItem.image} alt={checkoutItem.name} className="checkout-img" />
            <div>
              <h3>{checkoutItem.name}</h3>
              <p>🍳 {checkoutItem.donor}</p>
              <p>📍 {checkoutItem.location}</p>
              <p>🍽️ {checkoutItem.quantity} servings</p>
            </div>
          </div>

          <form className="checkout-form" onSubmit={handleCheckoutSubmit}>
            <div className="form-group">
              <label>Delivery Address *</label>
              <input
                value={checkoutForm.address}
                onChange={(e) => setCheckoutForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="Your full address with landmark"
                required
              />
            </div>
            <div className="form-group">
              <label>Preferred Time *</label>
              <input
                type="time"
                value={checkoutForm.time}
                onChange={(e) => setCheckoutForm((p) => ({ ...p, time: e.target.value }))}
                required
              />
            </div>

            <div className="checkout-actions">
              <button type="button" className="checkout-cancel" onClick={() => setCheckoutStep(CHECKOUT_STEPS.BROWSE)}>
                Cancel
              </button>
              <button type="submit" className="checkout-confirm">
                ✅ Confirm Request
              </button>
            </div>
          </form>
        </div>
      </section>
    );
  }

  // ── Browse grid view (default) ───────────────────────────────────────────
  return (
    <section className="section browse-section" id="browse">
      <div className="section-header">
        <span className="section-icon">🍱</span>
        <h2>Browse Available Food</h2>
        <p>Find surplus food near you — every item includes a real-time freshness rating</p>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={`filter-chip ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Food Grid */}
      <div className="food-grid">
        {filtered.map((item) => (
          <div key={item.id} className="food-card">
            <div className="food-img-wrapper">
              <img src={item.image} alt={item.name} className="food-img" loading="lazy" />
              <span className={`freshness-badge ${getFreshnessColor(item.freshness)}`}>
                {getFreshnessLabel(item.freshness)}
              </span>
            </div>

            <div className="food-body">
              <h4 className="food-name">{item.name}</h4>
              <p className="food-donor">🍳 {item.donor}</p>
              <p className="food-location">📍 {item.location}</p>

              <div className="food-meta">
                <span className="food-qty">🍽️ {item.quantity} servings</span>
                <span className="food-hours">🕐 {item.hoursLeft}h left</span>
              </div>

              {/* Freshness Bar */}
              <div className="freshness-bar-wrapper">
                <div className="freshness-bar-label">
                  <span>Freshness</span>
                  <span className={`freshness-pct ${getFreshnessColor(item.freshness)}`}>
                    {item.freshness}%
                  </span>
                </div>
                <div className="freshness-bar-track">
                  <div
                    className={`freshness-bar-fill ${getFreshnessColor(item.freshness)}`}
                    style={{ width: `${item.freshness}%` }}
                  ></div>
                </div>
              </div>

              <button
                className={`food-request-btn ${requestedIds.has(item.id) ? 'requested' : ''}`}
                onClick={() => handleRequest(item)}
                disabled={requestedIds.has(item.id)}
              >
                {requestedIds.has(item.id) ? '✅ Requested' : '🙋 Request This Food'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
