import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Send, ShieldAlert, ArrowRight } from 'lucide-react';
import AuthLayout from '../../components/AuthLayout';
import InputField from '../../components/InputField';
import DevOtpModal from '../../components/DevOtpModal';
import authService from '../../services/authService';
import './Auth.css';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [devOtpCode, setDevOtpCode] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await authService.sendOTP(email.trim(), 'PASSWORD_RESET');
      if (res?.devOtp) {
        setDevOtpCode(res.devOtp);
      } else {
        navigate('/verify-email', { state: { email: email.trim(), purpose: 'PASSWORD_RESET' } });
      }
    } catch (err) {
      setError(err.message || 'Failed to send verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseDevModal = () => {
    setDevOtpCode('');
    navigate('/verify-email', { state: { email: email.trim(), purpose: 'PASSWORD_RESET' } });
  };

  return (
    <AuthLayout illustrationType="otp">
      <Link to="/login" className="back-link-text">
        <ArrowLeft size={16} /> Back to Sign In
      </Link>

      <h1 className="auth-title mt-12">Forgot your Password?</h1>
      <p className="auth-subtitle">
        No worries! Enter your email address and we'll send you a link to reset your password.
      </p>

      {/* Step Progress Header */}
      <div className="auth-step-progress">
        <div className="step-item active">
          <div className="step-circle">1</div>
          <span className="step-label">Enter Email</span>
        </div>
        <div className="step-item">
          <div className="step-circle">2</div>
          <span className="step-label">Verify Email</span>
        </div>
        <div className="step-item">
          <div className="step-circle">3</div>
          <span className="step-label">Reset Password</span>
        </div>
      </div>

      {error && <div className="auth-error-alert">{error}</div>}

      <form onSubmit={handleSubmit} className="auth-form">
        <InputField
          label="Email Address"
          type="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your mail address"
          icon={Mail}
          disabled={loading}
          required
        />

        <button type="submit" className="btn-auth-submit btn-with-icon" disabled={loading}>
          <Send size={18} /> {loading ? 'Sending Code...' : 'Send Code'}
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
          <Link to="/help-center" className="support-link">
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

      {/* Development Mode OTP Modal */}
      {devOtpCode && (
        <DevOtpModal
          otpCode={devOtpCode}
          onClose={handleCloseDevModal}
        />
      )}
    </AuthLayout>
  );
};

export default ForgotPassword;
