import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Lock } from 'lucide-react';
import AuthLayout from '../../components/AuthLayout';
import InputField from '../../components/InputField';
import authService from '../../services/authService';
import { getCanonicalRole, getRouteForRole } from '../../utils/roleUtils';
import './Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    usernameOrEmail: '',
    password: '',
    rememberMe: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.usernameOrEmail || !formData.password) {
      setError('Please fill in both email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await authService.login(formData);
      if (res && res.role) {
        const canonicalRole = getCanonicalRole(res.role);
        const targetRoute = getRouteForRole(canonicalRole);
        navigate(targetRoute, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid login credentials or pending account approval.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout illustrationType="signin">
      <div className="auth-header-row">
        <Link to="/" className="back-arrow-btn" aria-label="Back to home">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="auth-title">SIGN IN</h1>
      </div>

      {error && <div className="auth-error-alert">{error}</div>}

      <form onSubmit={handleSubmit} className="auth-form">
        <InputField
          name="usernameOrEmail"
          value={formData.usernameOrEmail}
          onChange={handleChange}
          placeholder="Email address"
          icon={User}
          required
        />

        <InputField
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Password"
          icon={Lock}
          required
        />

        <div className="form-remember-row">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
            />
            <span>Remember Me</span>
          </label>
          <Link to="/forgot-password" className="forgot-link">
            Forget your password?
          </Link>
        </div>

        <button type="submit" className="btn-auth-submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <div className="auth-divider">
        <span>or</span>
      </div>
      <div className="auth-bottom-switch">
        <span>Don't you have an account? </span>
        <Link to="/register" className="switch-link">
          Register Now
        </Link>
      </div>
    </AuthLayout>
  );
};

export default Login;
