import React, { useState, useEffect } from 'react';
import { ShieldCheck, X, RefreshCw, CheckCircle2 } from 'lucide-react';
import OTPInput from '../../components/OTPInput';
import authService from '../../services/authService';
import DevOtpModal from '../../components/DevOtpModal';
import '../../components/DevOtpModal.css';

const AadhaarOtpModal = ({ aadhaarNumber, onVerified, onClose }) => {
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
      const res = await authService.sendAadhaarOTP(aadhaarNumber);
      if (res?.devOtp) {
        setDevOtpCode(res.devOtp);
      }
    } catch (err) {
      setError(err.message || 'Failed to resend Aadhaar OTP.');
    } finally {
      setResendLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.length < 6) {
      setError('Please enter the complete 6-digit OTP.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await authService.verifyAadhaarOTP(aadhaarNumber, otp);
      onVerified();
    } catch (err) {
      setError(err.message || 'Invalid Aadhaar verification code.');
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
    <div className="dev-otp-modal-backdrop animate-fade-in">
      <div className="dev-otp-modal-card" style={{ maxWidth: '460px' }}>
        <div className="dev-otp-header flex-between mb-12">
          <div className="flex-items-center gap-8 text-purple">
            <ShieldCheck size={20} color="#564468" />
            <h3 className="card-sub-title mb-0" style={{ fontSize: '1.1rem' }}>Verify Aadhaar OTP</h3>
          </div>
          <button type="button" onClick={onClose} className="icon-action-btn" aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>

        <p className="auth-subtitle mb-16" style={{ fontSize: '0.88rem' }}>
          Enter the 6-digit verification code sent to your Aadhaar linked mobile number (XXXX-XXXX-{aadhaarNumber.slice(-4)}).
        </p>

        {error && <div className="auth-error-alert mb-12">{error}</div>}

        <form onSubmit={handleVerify} className="text-center">
          <div className="my-16">
            <OTPInput length={6} value={otp} onChange={setOtp} disabled={loading} />
          </div>

          <div className="resend-row mb-16" style={{ fontSize: '0.85rem' }}>
            <span>Didn't receive code? </span>
            {canResend ? (
              <button
                type="button"
                onClick={handleResend}
                className="resend-btn"
                disabled={resendLoading}
              >
                {resendLoading ? 'Sending...' : 'Resend OTP'}
              </button>
            ) : (
              <span className="timer-text">Resend OTP in {formatTimer(timer)}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn-create-sch w-full flex-center gap-8 py-10"
            disabled={loading || otp.length < 6}
          >
            {loading ? <RefreshCw className="animate-spin" size={16} /> : <CheckCircle2 size={16} />}
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>

        {devOtpCode && (
          <DevOtpModal
            otpCode={devOtpCode}
            onClose={() => setDevOtpCode('')}
          />
        )}
      </div>
    </div>
  );
};

export default AadhaarOtpModal;
