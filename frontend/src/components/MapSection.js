import React, { useState, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { useFoodData } from '../context/FoodDataContext';
import './MapSection.css';

const MAP_CENTER = { lat: 28.6139, lng: 77.209 }; // Delhi
const MAP_STYLE = { width: '100%', height: '100%' };

// Static mock markers — used in 'full' mode (all pins)
const STATIC_MOCK_MARKERS = [
  { id: 1, lat: 28.628, lng: 77.219, title: 'Hotel Grand Palace', food: 'Biryani — 50 servings', quantity: 50, expiryHours: 5, type: 'donor' },
  { id: 2, lat: 28.605, lng: 77.225, title: 'Green Earth NGO', food: 'Requesting 100 meals', quantity: null, expiryHours: null, type: 'ngo' },
  { id: 3, lat: 28.635, lng: 77.198, title: 'Spice Kitchen', food: 'Dal Makhani — 30 servings', quantity: 30, expiryHours: 3, type: 'donor' },
  { id: 4, lat: 28.595, lng: 77.21, title: 'Community Center', food: 'Distribution point', quantity: null, expiryHours: null, type: 'pickup' },
  { id: 5, lat: 28.62, lng: 77.235, title: 'Café Delight', food: 'Pastries — 20 boxes', quantity: 20, expiryHours: 2, type: 'donor' },
  { id: 6, lat: 28.61, lng: 77.19, title: 'Helping Hands NGO', food: 'Requesting 75 meals', quantity: null, expiryHours: null, type: 'ngo' },
];

const MARKER_COLORS = { donor: '🟢', ngo: '🔵', pickup: '🟡' };

/**
 * MapSection props:
 *   filterType?: 'all' | 'donor'   — which marker types to show (default 'all')
 *   mode?: 'full' | 'delivery'     — 'delivery' shows exactly 2 pins (pickup + dropoff)
 *   deliveryOrder?: order object from FoodDataContext
 */
export default function MapSection({ filterType = 'all', mode = 'full', deliveryOrder = null }) {
  const { donations } = useFoodData();
  const [selected, setSelected] = useState(null);

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_KEY || '',
  });

  const onLoad = useCallback(() => {}, []);

  // ── Build marker set ─────────────────────────────────────────────────────
  const buildMarkers = () => {
    if (mode === 'delivery' && deliveryOrder) {
      // Two-pin delivery mode: pickup + dropoff only
      return [
        {
          id: 'pickup',
          lat: deliveryOrder.pickupLat ?? 28.628,
          lng: deliveryOrder.pickupLng ?? 77.219,
          title: `📦 Pickup: ${deliveryOrder.donorName || 'Donor'}`,
          food: deliveryOrder.pickupAddress || '',
          quantity: deliveryOrder.quantity,
          expiryHours: null,
          type: 'donor',
        },
        {
          id: 'dropoff',
          lat: deliveryOrder.dropLat ?? 28.595,
          lng: deliveryOrder.dropLng ?? 77.21,
          title: `🏁 Delivery: ${deliveryOrder.dropAddress || 'Destination'}`,
          food: deliveryOrder.dropAddress || '',
          quantity: null,
          expiryHours: null,
          type: 'ngo',
        },
      ];
    }

    // Full mode — start from static markers, then merge Context donations for 'donor' pins
    const contextDonorMarkers = donations
      .filter((d) => d.lat && d.lng)
      .map((d) => ({
        id: `ctx-${d.id}`,
        lat: d.lat,
        lng: d.lng,
        title: d.name,
        food: `${d.foodDescription} — ${d.quantity} servings`,
        quantity: d.quantity,
        expiryHours: d.expiryHours,
        type: 'donor',
      }));

    const allMarkers = [
      ...STATIC_MOCK_MARKERS,
      ...contextDonorMarkers,
    ];

    if (filterType === 'donor') {
      return allMarkers.filter((m) => m.type === 'donor');
    }
    return allMarkers;
  };

  const markers = buildMarkers();

  // ── Section title helper ─────────────────────────────────────────────────
  const sectionTitle = mode === 'delivery'
    ? 'Delivery Route Map'
    : filterType === 'donor'
    ? 'Available Donor Locations'
    : 'Live Food Map';

  const sectionSubtitle = mode === 'delivery'
    ? 'Pickup and drop-off points for your active delivery'
    : filterType === 'donor'
    ? 'Real-time donor pins — click a marker for food details'
    : 'Real-time tracking of food donations and pickup points across your city';

  // ── Mock-card fallback (no Google Maps API key) ──────────────────────────
  const renderMockFallback = () => (
    <section className="section map-section" id="map">
      <div className="section-header">
        <span className="section-icon">🗺️</span>
        <h2>{sectionTitle}</h2>
        <p>{sectionSubtitle}</p>
      </div>
      <div className="map-placeholder">
        <div className="map-placeholder-inner">
          <span className="map-placeholder-icon">🗺️</span>
          <h3>Google Maps</h3>
          <p>Add your Google Maps API key to <code>.env</code> to enable the live map.</p>
          <code className="map-placeholder-key">REACT_APP_GOOGLE_MAPS_KEY=your_key_here</code>
        </div>
        <div className="map-mock-grid">
          {markers.map((m) => (
            <div key={m.id} className={`map-mock-card type-${m.type}`}>
              <span className="map-mock-type">{MARKER_COLORS[m.type]}</span>
              <div>
                <strong>{m.title}</strong>
                <p>{m.food}</p>
                {m.quantity != null && <span className="map-mock-fresh">🍽️ {m.quantity} servings</span>}
                {m.expiryHours != null && <span className="map-mock-fresh">🕐 {m.expiryHours}h left</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  if (loadError) return renderMockFallback();

  if (!isLoaded) {
    return (
      <section className="section map-section" id="map">
        <div className="section-header">
          <span className="section-icon">🗺️</span>
          <h2>{sectionTitle}</h2>
          <p>Loading map…</p>
        </div>
        <div className="map-loading"><div className="map-spinner"></div></div>
      </section>
    );
  }

  return (
    <section className="section map-section" id="map">
      <div className="section-header">
        <span className="section-icon">🗺️</span>
        <h2>{sectionTitle}</h2>
        <p>{sectionSubtitle}</p>
      </div>

      {mode === 'full' && (
        <div className="map-legend">
          {filterType !== 'donor' && (
            <>
              <span className="legend-item"><span className="legend-dot ngo"></span> NGOs</span>
              <span className="legend-item"><span className="legend-dot pickup"></span> Pickup Points</span>
            </>
          )}
          <span className="legend-item"><span className="legend-dot donor"></span> Donors</span>
        </div>
      )}

      <div className="map-container">
        <GoogleMap
          mapContainerStyle={MAP_STYLE}
          center={
            mode === 'delivery' && deliveryOrder
              ? { lat: deliveryOrder.pickupLat ?? 28.628, lng: deliveryOrder.pickupLng ?? 77.219 }
              : MAP_CENTER
          }
          zoom={mode === 'delivery' ? 12 : 13}
          onLoad={onLoad}
          options={{
            styles: [
              { featureType: 'poi', stylers: [{ visibility: 'off' }] },
              { featureType: 'water', stylers: [{ color: '#c8e6f0' }] },
            ],
            disableDefaultUI: false,
            zoomControl: true,
            mapTypeControl: false,
            streetViewControl: false,
          }}
        >
          {markers.map((m) => (
            <Marker
              key={m.id}
              position={{ lat: m.lat, lng: m.lng }}
              title={m.title}
              onClick={() => setSelected(m)}
              label={{ text: MARKER_COLORS[m.type], fontSize: '18px' }}
            />
          ))}

          {selected && (
            <InfoWindow
              position={{ lat: selected.lat, lng: selected.lng }}
              onCloseClick={() => setSelected(null)}
            >
              <div className="info-window">
                <h4>{selected.title}</h4>
                <p>{selected.food}</p>
                {selected.quantity != null && (
                  <span className="info-fresh">🍽️ {selected.quantity} servings</span>
                )}
                {selected.expiryHours != null && (
                  <span className="info-fresh">🕐 {selected.expiryHours}h left</span>
                )}
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </div>
    </section>
  );
}
