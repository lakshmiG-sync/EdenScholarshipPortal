import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Send, Lock, Check, ShieldAlert, ArrowRight } from 'lucide-react';
import AuthLayout from '../../components/AuthLayout';
import InputField from '../../components/InputField';
import authService from '../../services/authService';
import './Auth.css';

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || 'example@email.com';

  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.newPassword || !formData.confirmPassword) {
      setError('Please fill in both password fields.');
      return;
    }
    if (formData.newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (formData.newPassword !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await authService.resetPassword({ email, newPassword: formData.newPassword });
      setSuccessMsg('Your password has been reset successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout illustrationType="reset">
      <h1 className="auth-title">Reset Your Password</h1>

      {/* Step Progress Header */}
      <div className="auth-step-progress">
        <div className="step-item done">
          <div className="step-circle"><Check size={18} /></div>
          <span className="step-label">Enter Email</span>
        </div>
        <div className="step-item done">
          <div className="step-circle"><Check size={18} /></div>
          <span className="step-label">Verify Email</span>
        </div>
        <div className="step-item active">
          <div className="step-circle">3</div>
          <span className="step-label">Reset Password</span>
        </div>
      </div>

      {error && <div className="auth-error-alert">{error}</div>}
      {successMsg && <div className="auth-success-alert">{successMsg}</div>}

      <form onSubmit={handleSubmit} className="auth-form">
        <InputField
          label="New Password"
          type="password"
          name="newPassword"
          value={formData.newPassword}
          onChange={handleChange}
          placeholder="Enter your new password"
          icon={Lock}
          helperText="Use at least 8 characters with a mix of letters, numbers & symbols."
          disabled={loading}
          required
        />

        <InputField
          label="Confirm Password"
          type="password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Confirm your new password"
          icon={Lock}
          disabled={loading}
          required
        />

        <button type="submit" className="btn-auth-submit btn-with-icon" disabled={loading}>
          <Send size={18} /> {loading ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>

      <div className="auth-divider">
        <span>or</span>
      </div>

      {/* Support Box */}
      <div className="auth-support-box">
        <ShieldAlert className="support-icon" size={20} />
        <div>
          <h4 className="support-title">Still having trouble?</h4>
          <p className="support-desc">Contact our support team and we'll help you recover your account.</p>
          <Link to="/faq" className="support-link">
            Contact Support <ArrowRight size={14} />
          </Link>
        </div>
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

export default ResetPassword;
