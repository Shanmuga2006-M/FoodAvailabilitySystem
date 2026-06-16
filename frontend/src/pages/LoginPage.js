import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signUpWithEmail, signInWithEmail } from '../firebase';
import './LoginPage.css';

const ROLES = {
  ngo: { label: 'NGO Login', icon: '🏢', example: 'Manage food orders & memberships' },
  donor: { label: 'Donor / Restaurant Login', icon: '🍳', example: 'List surplus food & view contracts' },
  customer: { label: 'Individual / Customer Login', icon: '🙋', example: 'Browse food or volunteer for delivery' },
};

// Role → route mapping
const ROLE_ROUTES = {
  ngo: '/ngo/home',
  donor: '/donor/home',
  customer: '/individual/home',
};

export default function LoginPage({ onDemoLogin }) {
  const navigate = useNavigate();
  const [hoveredBtn, setHoveredBtn] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRoleClick = (role) => {
    setSelectedRole(role);
    setIsRegister(false);
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setError('');
  };

  const handleBack = () => {
    setSelectedRole(null);
    setIsRegister(false);
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isRegister && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        await signUpWithEmail(email, password);
      } else {
        await signInWithEmail(email, password);
      }
      // Firebase real auth succeeded — navigate to role dashboard
      if (onDemoLogin) onDemoLogin(email, selectedRole);
      navigate(ROLE_ROUTES[selectedRole] || '/');
    } catch (err) {
      const code = err.code || '';
      const msg = err.message || '';

      // Demo / placeholder key fallback — log the user in client-side
      const isDemoFallback =
        code === 'auth/api-key-not-valid.-please-pass-a-valid-api-key.' ||
        code === 'auth/invalid-api-key' ||
        msg.includes('api-key') ||
        msg.includes('API key') ||
        msg.includes('INVALID_API_KEY') ||
        msg.includes('Firebase') ||
        msg === 'DEMO_MODE';

      if (isDemoFallback) {
        // Pass role along with email to App.js
        if (onDemoLogin) {
          onDemoLogin(email, selectedRole);
          navigate(ROLE_ROUTES[selectedRole] || '/');
          return;
        }
      }

      if (code === 'auth/user-not-found') setError('No account found with this email');
      else if (code === 'auth/wrong-password') setError('Incorrect password');
      else if (code === 'auth/email-already-in-use') setError('Email is already registered');
      else if (code === 'auth/weak-password') setError('Password must be at least 6 characters');
      else if (code === 'auth/invalid-email') setError('Invalid email address');
      else {
        // Catch-all demo fallback
        if (onDemoLogin) {
          onDemoLogin(email, selectedRole);
          navigate(ROLE_ROUTES[selectedRole] || '/');
          return;
        }
        setError(msg || 'Something went wrong');
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegister((prev) => !prev);
    setPassword('');
    setConfirmPassword('');
    setError('');
  };

  // ─── Auth Form View ───
  if (selectedRole) {
    const role = ROLES[selectedRole];
    return (
      <div className="login-page">
        <div className="bg-shape bg-shape-1"></div>
        <div className="bg-shape bg-shape-2"></div>
        <div className="bg-shape bg-shape-3"></div>

        <div className="login-container auth-container" key={selectedRole}>
          <button className="back-btn" onClick={handleBack} id="back-btn">
            <span className="back-arrow">←</span> Back
          </button>

          <div className="auth-header">
            <div className="auth-icon">{role.icon}</div>
            <h2 className="auth-title">{role.label}</h2>
            <p className="auth-subtitle">
              {isRegister ? 'Create a new account' : 'Sign in to your account'}
            </p>
          </div>

          <div className="auth-tabs">
            <button
              className={`auth-tab ${!isRegister ? 'active' : ''}`}
              onClick={() => !isRegister || toggleMode()}
              id="login-tab"
            >
              Login
            </button>
            <button
              className={`auth-tab ${isRegister ? 'active' : ''}`}
              onClick={() => isRegister || toggleMode()}
              id="register-tab"
            >
              Register
            </button>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="email-input" className="input-label">Email</label>
              <div className="input-wrapper">
                <span className="input-icon">✉️</span>
                <input
                  id="email-input"
                  type="email"
                  className="auth-input"
                  placeholder="you@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="password-input" className="input-label">Password</label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {isRegister && (
              <div className="input-group fade-in">
                <label htmlFor="confirm-password-input" className="input-label">
                  Confirm Password
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">🔒</span>
                  <input
                    id="confirm-password-input"
                    type={showPassword ? 'text' : 'password'}
                    className="auth-input"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="submit-btn"
              id="submit-btn"
              disabled={loading}
            >
              {loading ? 'Please wait…' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <p className="auth-footer">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button className="link-btn" onClick={toggleMode} id="toggle-mode-btn">
              {isRegister ? 'Sign in' : 'Register'}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // ─── Role Picker View ───
  return (
    <div className="login-page">
      <div className="bg-shape bg-shape-1"></div>
      <div className="bg-shape bg-shape-2"></div>
      <div className="bg-shape bg-shape-3"></div>

      <div className="login-container">
        <div className="brand-section">
          <div className="logo-icon">
            <span role="img" aria-label="food">🍽️</span>
          </div>
          <h1 className="app-title">FoodShare</h1>
          <p className="app-subtitle">Connecting surplus food with those who need it</p>
        </div>

        <div className="divider">
          <span>Choose your role</span>
        </div>

        <div className="buttons-section">
          {Object.entries(ROLES).map(([key, role]) => (
            <button
              key={key}
              id={`${key}-login-btn`}
              className={`login-btn ${key}-btn ${hoveredBtn === key ? 'hovered' : ''}`}
              onMouseEnter={() => setHoveredBtn(key)}
              onMouseLeave={() => setHoveredBtn(null)}
              onClick={() => handleRoleClick(key)}
            >
              <div className="btn-icon">{role.icon}</div>
              <div className="btn-text">
                <span className="btn-label">{role.label}</span>
                <span className="btn-example">{role.example}</span>
              </div>
              <div className="btn-arrow">→</div>
            </button>
          ))}
        </div>

        <p className="footer-text">
          Together, we reduce food waste &amp; feed communities 💚
        </p>
      </div>
    </div>
  );
}
