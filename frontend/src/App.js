import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { auth, onAuthStateChanged } from './firebase';
import { FoodDataProvider } from './context/FoodDataContext';
import LoginPage from './pages/LoginPage';
import NgoHome from './pages/NgoHome';
import DonorHome from './pages/DonorHome';
import IndividualHome from './pages/IndividualHome';
import './App.css';

// ── RequireRole guard ────────────────────────────────────────────────────────
// Redirects to "/" if the logged-in user's role doesn't match `allowedRole`.
function RequireRole({ user, allowedRole, children }) {
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== allowedRole) return <Navigate to="/" replace />;
  return children;
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Firebase auth listener — gracefully falls back to demo mode
  React.useEffect(() => {
    try {
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        if (currentUser) {
          // Real Firebase user — role unknown at this point (no Firestore).
          // Default to 'individual' so they see a valid dashboard.
          setUser({ email: currentUser.email, uid: currentUser.uid, role: 'individual' });
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } catch (err) {
      // Firebase not configured — demo mode
      console.warn('Firebase not configured, running in demo mode');
      setLoading(false);
    }
  }, []);

  // Called from LoginPage in demo mode (or any Firebase auth failure).
  // Now receives the role the user selected on the login screen.
  const handleDemoLogin = (email, role) => {
    setUser({ email, displayName: email.split('@')[0], uid: 'demo-user', role });
  };

  const handleLogout = () => setUser(null);

  if (loading) {
    return (
      <div className="app-loader">
        <div className="loader-spinner"></div>
        <p>Loading FoodShare…</p>
      </div>
    );
  }

  // Determine redirect destination for logged-in users
  const roleHome = user
    ? user.role === 'ngo'
      ? '/ngo/home'
      : user.role === 'donor'
      ? '/donor/home'
      : '/individual/home'
    : '/';

  return (
    <FoodDataProvider>
      <BrowserRouter>
        <Routes>
          {/* Login / role picker */}
          <Route
            path="/"
            element={
              user ? (
                <Navigate to={roleHome} replace />
              ) : (
                <LoginPage onDemoLogin={handleDemoLogin} />
              )
            }
          />

          {/* NGO Dashboard */}
          <Route
            path="/ngo/home"
            element={
              <RequireRole user={user} allowedRole="ngo">
                <NgoHome user={user} onLogout={handleLogout} />
              </RequireRole>
            }
          />

          {/* Donor Dashboard */}
          <Route
            path="/donor/home"
            element={
              <RequireRole user={user} allowedRole="donor">
                <DonorHome user={user} onLogout={handleLogout} />
              </RequireRole>
            }
          />

          {/* Individual (Volunteer / Customer) Dashboard */}
          <Route
            path="/individual/home"
            element={
              <RequireRole user={user} allowedRole="customer">
                <IndividualHome user={user} onLogout={handleLogout} />
              </RequireRole>
            }
          />

          {/* Legacy /home redirect — keeps old links working */}
          <Route
            path="/home"
            element={user ? <Navigate to={roleHome} replace /> : <Navigate to="/" replace />}
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </FoodDataProvider>
  );
}

export default App;
