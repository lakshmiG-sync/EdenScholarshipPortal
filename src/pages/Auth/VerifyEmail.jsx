import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Send, ShieldAlert, ArrowRight, Check } from 'lucide-react';
import AuthLayout from '../../components/AuthLayout';
import OTPInput from '../../components/OTPInput';
import DevOtpModal from '../../components/DevOtpModal';
import authService from '../../services/authService';
import './Auth.css';

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || 'example@email.com';
  const purpose = location.state?.purpose || 'GENERAL_VERIFICATION';

  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(45);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState('');
  const [devOtpCode, setDevOtpCode] = useState('');

  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleResend = async () => {
    if (!canResend || resendLoading) return;
    setResendLoading(true);
    setTimer(45);
    setCanResend(false);
    setError('');
    try {
      const res = await authService.sendOTP(email, purpose);
      if (res?.devOtp) {
        setDevOtpCode(res.devOtp);
      }
    } catch (err) {
      setError(err.message || 'Failed to resend verification code.');
    } finally {
      setResendLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (otp.length < 6) {
      setError('Please enter the complete 6-digit verification code.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await authService.verifyOTP({ email, otp, purpose });
      // Navigate to step 3 Reset Password page
      navigate('/reset-password', { state: { email, purpose } });
    } catch (err) {
      setError(err.message || 'Invalid verification code.');
    } finally {
      setLoading(false);
    }
  };

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const seconds = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <AuthLayout illustrationType="otp">
      <h1 className="auth-title">Verify your email</h1>
      <p className="auth-subtitle">
        We've sent a 6-digit verification code to <strong>{email}</strong>. Please enter the code below to verify your email address.
      </p>

      {/* Step Progress Header */}
      <div className="auth-step-progress">
        <div className="step-item done">
          <div className="step-circle"><Check size={18} /></div>
          <span className="step-label">Enter Email</span>
        </div>
        <div className="step-item active">
          <div className="step-circle">2</div>
          <span className="step-label">Verify Email</span>
        </div>
        <div className="step-item">
          <div className="step-circle">3</div>
          <span className="step-label">Reset Password</span>
        </div>
      </div>

      {error && <div className="auth-error-alert">{error}</div>}

      <form onSubmit={handleSubmit} className="auth-form text-center">
        <label className="input-label mb-2 block">Verification Code</label>
        <OTPInput length={6} value={otp} onChange={setOtp} disabled={loading} />

        <div className="resend-row">
          <span>Didn't receive the code? </span>
          {canResend ? (
            <button type="button" onClick={handleResend} className="resend-btn" disabled={resendLoading}>
              {resendLoading ? 'Sending...' : 'Resend Code'}
            </button>
          ) : (
            <span className="timer-text">Resend Code ({formatTimer(timer)})</span>
          )}
        </div>

        <button type="submit" className="btn-auth-submit btn-with-icon" disabled={loading}>
          <Send size={18} /> {loading ? 'Verifying...' : 'Verify Email'}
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
        <span>Remember your password? </span>
        <Link to="/login" className="switch-link">
          Sign In
        </Link>
      </div>

      {/* Development Mode OTP Modal (for Resend Code) */}
      {devOtpCode && (
        <DevOtpModal
          otpCode={devOtpCode}
          onClose={() => setDevOtpCode('')}
        />
      )}
    </AuthLayout>
  );
};

export default VerifyEmail;
