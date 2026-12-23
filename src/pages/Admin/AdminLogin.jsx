import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, Shield } from 'lucide-react';
import InputField from '../../components/InputField';
import authService from '../../services/authService';
import { getCanonicalRole, getRouteForRole } from '../../utils/roleUtils';
import './AdminLogin.css';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please fill in both admin email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await authService.login({
        email: formData.email,
        password: formData.password
      });

      const canonicalRole = getCanonicalRole(res?.role);
      const adminRoles = ['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'STUDENT_ADMIN'];

      if (!adminRoles.includes(canonicalRole)) {
        authService.logout();
        throw new Error('Access Denied: Only administrative accounts can sign in to the Admin Portal.');
      }

      const targetRoute = getRouteForRole(canonicalRole);
      navigate(targetRoute, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid admin credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="portal-auth-page">
      <div className="portal-auth-card">
        {/* Left Branding Panel */}
        <div className="portal-auth-left" style={{ background: '#3B2C4A' }}>
          <div className="brand-logo-row">
            <Shield size={36} color="#FFFFFF" />
            <span className="brand-title" style={{ color: '#FFFFFF' }}>EDEN</span>
          </div>
          <h2 className="left-hero-title" style={{ color: '#FFFFFF' }}>Platform Owner & Super Admin Portal</h2>
          <p className="left-hero-subtitle" style={{ color: 'rgba(255, 255, 255, 0.85)' }}>
            Sign in to manage the entire scholarship platform system, users, organizations, security policies, and analytics.
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="portal-auth-right">
          <div className="form-header-row">
            <Link to="/" className="back-arrow-btn">
              <ArrowLeft size={18} />
            </Link>
            <h1 className="auth-title">Admin Login</h1>
          </div>

          {error && <div className="auth-error-alert">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <InputField
              label="Admin Email"
              type="email"
              placeholder="admin@sfs.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              icon={Mail}
              disabled={loading}
              required
            />

            <InputField
              label="Password"
              type="password"
              placeholder="Enter admin password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              icon={Lock}
              disabled={loading}
              required
            />

            <div className="form-remember-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.rememberMe}
                  onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                />
                <span>Remember Me</span>
              </label>
              <Link to="/forgot-password" className="forgot-link">
                Forgot Password?
              </Link>
            </div>

            <button type="submit" className="btn-portal-submit" disabled={loading} style={{ background: '#3B2C4A' }}>
              {loading ? 'Authenticating...' : 'Sign in to Platform Portal'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
