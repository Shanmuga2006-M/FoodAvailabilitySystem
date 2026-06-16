import React, { useState, useEffect, useRef } from 'react';
import { useFoodData } from '../context/FoodDataContext';
import './NotificationBell.css';

export default function NotificationBell({ user }) {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useFoodData();

  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const ref = useRef();
  const prevCountRef = useRef(notifications.length);

  const unread = notifications.filter((n) => !n.read).length;

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Show a toast whenever a new notification is pushed into Context (real app events, no fake timer)
  useEffect(() => {
    if (notifications.length > prevCountRef.current) {
      const newest = notifications[0];
      if (newest && !newest.read) {
        setToast(newest.message);
        const t = setTimeout(() => setToast(null), 4000);
        return () => clearTimeout(t);
      }
    }
    prevCountRef.current = notifications.length;
  }, [notifications]);

  return (
    <div className="notif-wrapper" ref={ref}>
      <button
        className="notif-bell"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
      >
        🔔
        {unread > 0 && <span className="notif-badge">{unread}</span>}
      </button>

      {open && (
        <div className="notif-dropdown">
          <div className="notif-header">
            <h4>Notifications</h4>
            {unread > 0 && (
              <button className="notif-mark-all" onClick={markAllNotificationsRead}>
                Mark all read
              </button>
            )}
          </div>
          <ul className="notif-list">
            {notifications.length === 0 && (
              <li className="notif-item" style={{ color: '#a0aec0', textAlign: 'center', padding: '20px' }}>
                No notifications yet
              </li>
            )}
            {notifications.map((n) => (
              <li
                key={n.id}
                className={`notif-item ${n.read ? '' : 'unread'}`}
                onClick={() => markNotificationRead(n.id)}
              >
                <p className="notif-msg">{n.message}</p>
                <span className="notif-time">{n.time}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Toast — fires on real in-app events (donation, claim, etc.), not a fake timer */}
      {toast && (
        <div className="notif-toast">
          <span className="notif-toast-icon">🔔</span>
          {toast}
        </div>
      )}
    </div>
  );
}
