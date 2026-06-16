import React, { useState } from 'react';
import { useFoodData } from '../context/FoodDataContext';
import MapSection from './MapSection';
import './ActiveDutySection.css';

const TABS = [
  { id: 'available', label: '📦 Available Orders', description: 'Pending pickups any volunteer can claim' },
  { id: 'listed',    label: '🚴 My Orders',        description: 'Orders you have claimed' },
  { id: 'completed', label: '✅ Completed',         description: 'Your past deliveries' },
];

export default function ActiveDutySection({ user }) {
  const { orders, volunteerProfile, claimOrder, completeOrder } = useFoodData();
  const [activeTab, setActiveTab] = useState('available');
  const [trackingOrderId, setTrackingOrderId] = useState(null);

  // Volunteer identity — from registered profile or fallback to user email
  const volunteerId   = volunteerProfile?.volunteerId  || 'VOL-' + (user?.email?.split('@')[0] || 'guest').toUpperCase();
  const volunteerName = volunteerProfile?.fullName     || user?.email?.split('@')[0] || 'Volunteer';

  const pendingOrders   = orders.filter((o) => o.status === 'pending');
  const myOrders        = orders.filter((o) => o.status === 'claimed' && o.volunteerId === volunteerId);
  const completedOrders = orders.filter((o) => o.status === 'completed' && o.volunteerId === volunteerId);

  const handleClaim = (orderId) => {
    claimOrder(orderId, volunteerId, volunteerName);
    setActiveTab('listed');
  };

  const handleComplete = (orderId) => {
    completeOrder(orderId);
    setActiveTab('completed');
    setTrackingOrderId(null);
  };

  const trackingOrder = trackingOrderId ? orders.find((o) => o.id === trackingOrderId) : null;

  // ── Route map panel ──────────────────────────────────────────────────────
  const renderRouteMap = (order) => (
    <div className="route-map-panel">
      <MapSection mode="delivery" deliveryOrder={order} />
      <div className="route-map-actions">
        <button className="duty-btn complete-btn" onClick={() => handleComplete(order.id)}>
          ✅ Mark as Delivered
        </button>
        <button className="duty-btn secondary-btn" onClick={() => setTrackingOrderId(null)}>
          ← Back to My Orders
        </button>
      </div>
    </div>
  );

  // ── Order card helper ────────────────────────────────────────────────────
  const renderOrderCard = (order, context) => (
    <div key={order.id} className={`duty-card status-${order.status}`}>
      <div className="duty-card-header">
        <span className="duty-order-id">#{order.id.slice(-5)}</span>
        <span className={`duty-status-badge badge-${order.status}`}>
          {order.status === 'pending'   ? '⏳ Pending'
           : order.status === 'claimed'  ? '🚴 En Route'
           : '✅ Delivered'}
        </span>
      </div>

      <div className="duty-card-body">
        <p className="duty-food"><strong>{order.foodDescription}</strong> — {order.quantity} servings</p>
        <p className="duty-route">
          <span className="duty-pin pickup-pin">📦 Pickup:</span> {order.pickupAddress || order.donorName}
        </p>
        <p className="duty-route">
          <span className="duty-pin drop-pin">🏁 Drop-off:</span> {order.dropAddress}
        </p>
        {order.volunteerName && order.status !== 'pending' && (
          <p className="duty-vol">🚴 {order.volunteerName}</p>
        )}
        {order.status === 'completed' && order.rating && (
          <div className="duty-feedback">
            <span className="duty-stars">{'⭐'.repeat(order.rating)}</span>
            {order.feedback && <p className="duty-feedback-text">"{order.feedback}"</p>}
          </div>
        )}
      </div>

      {context === 'available' && (
        <button className="duty-btn claim-btn" onClick={() => handleClaim(order.id)}>
          🤝 Claim This Order
        </button>
      )}

      {context === 'listed' && (
        <div className="duty-card-actions">
          <button
            className="duty-btn route-btn"
            onClick={() => setTrackingOrderId(order.id)}
          >
            🗺️ View Route
          </button>
          <button className="duty-btn complete-btn" onClick={() => handleComplete(order.id)}>
            ✅ Mark Delivered
          </button>
        </div>
      )}
    </div>
  );

  return (
    <section className="section duty-section" id="active-duty">
      <div className="section-header">
        <span className="section-icon">🚴</span>
        <h2>Active Duty</h2>
        <p>Claim and manage food delivery orders — every delivery feeds a community</p>
      </div>

      {/* Volunteer ID display */}
      <div className="duty-vol-card">
        <span className="duty-vol-icon">🪪</span>
        <div>
          <strong>{volunteerName}</strong>
          <span className="duty-vol-id">{volunteerId}</span>
        </div>
        <div className="duty-vol-stats">
          <span>{myOrders.length} active</span>
          <span>·</span>
          <span>{completedOrders.length} completed</span>
        </div>
      </div>

      {/* Tab nav */}
      <div className="duty-tabs">
        {TABS.map((t) => {
          const count =
            t.id === 'available' ? pendingOrders.length
            : t.id === 'listed'  ? myOrders.length
            : completedOrders.length;
          return (
            <button
              key={t.id}
              id={`duty-tab-${t.id}`}
              className={`duty-tab ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => { setActiveTab(t.id); setTrackingOrderId(null); }}
            >
              {t.label}
              {count > 0 && <span className="duty-tab-badge">{count}</span>}
            </button>
          );
        })}
      </div>

      <div className="duty-tab-content">
        {/* ── Available Orders ── */}
        {activeTab === 'available' && (
          <>
            {pendingOrders.length === 0 ? (
              <div className="duty-empty">
                <span>📭</span>
                <p>No pending orders right now. Check back soon!</p>
              </div>
            ) : (
              <div className="duty-grid">
                {pendingOrders.map((o) => renderOrderCard(o, 'available'))}
              </div>
            )}
          </>
        )}

        {/* ── My (Claimed) Orders ── */}
        {activeTab === 'listed' && (
          <>
            {trackingOrder ? (
              renderRouteMap(trackingOrder)
            ) : myOrders.length === 0 ? (
              <div className="duty-empty">
                <span>🚴</span>
                <p>You haven't claimed any orders yet. Head to <strong>Available Orders</strong> to start!</p>
              </div>
            ) : (
              <div className="duty-grid">
                {myOrders.map((o) => renderOrderCard(o, 'listed'))}
              </div>
            )}
          </>
        )}

        {/* ── Completed Orders ── */}
        {activeTab === 'completed' && (
          <>
            {completedOrders.length === 0 ? (
              <div className="duty-empty">
                <span>🏅</span>
                <p>No completed deliveries yet. Make your first delivery to see it here!</p>
              </div>
            ) : (
              <div className="duty-grid">
                {completedOrders.map((o) => renderOrderCard(o, 'completed'))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
