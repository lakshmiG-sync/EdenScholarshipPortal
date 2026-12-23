import React, { useState, useEffect } from 'react';
import { Mail, CheckCircle2, AlertTriangle, RefreshCw, ShieldCheck } from 'lucide-react';
import OTPInput from './OTPInput';
import authService from '../services/authService';
import './EmailOtpVerificationField.css';

const EmailOtpVerificationField = ({
  email,
  onEmailChange,
  purpose = 'STUDENT_REGISTRATION',
  isVerified = false,
  onVerificationSuccess,
  error,
  id = 'email'
}) => {
  const [showOtpSection, setShowOtpSection] = useState(false);
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(45);
  const [canResend, setCanResend] = useState(false);
  const [sendLoading, setSendLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [fieldErrorMessage, setFieldErrorMessage] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isEmailValid = email && emailRegex.test(email.trim());

  useEffect(() => {
    let interval = null;
    if (showOtpSection && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setCanResend(true);
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [showOtpSection, timer]);

  const handleSendOtp = async () => {
    if (!isEmailValid || sendLoading) return;

    setSendLoading(true);
    setFieldErrorMessage('');
    setSuccessMsg('');
    setTimer(45);
    setCanResend(false);

    try {
      await authService.sendOTP(email.trim(), purpose);
      setShowOtpSection(true);
      setSuccessMsg(`Verification code sent to ${email.trim()}`);
    } catch (err) {
      console.error("Failed to send OTP:", err);
      setShowOtpSection(false);
      setFieldErrorMessage(err.message || 'Failed to send OTP verification code.');
    } finally {
      setSendLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length < 6 || verifyLoading) {
      setFieldErrorMessage('Please enter the full 6-digit OTP code.');
      return;
    }

    setVerifyLoading(true);
    setFieldErrorMessage('');

    try {
      await authService.verifyOTP({ email: email.trim(), otp, purpose });
      setShowOtpSection(false);
      setSuccessMsg('Email address verified successfully via OTP!');
      if (onVerificationSuccess) {
        onVerificationSuccess(true);
      }
    } catch (err) {
      console.error("OTP verification failed:", err);
      setFieldErrorMessage(err.message || 'Invalid or expired OTP code.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleEmailInputChange = (e) => {
    onEmailChange(e.target.value);
    if (isVerified && onVerificationSuccess) {
      onVerificationSuccess(false);
    }
    setShowOtpSection(false);
    setSuccessMsg('');
    setFieldErrorMessage('');
  };

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const seconds = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const displayError = error || fieldErrorMessage;

  return (
    <div className="email-otp-field-container">
      <label className="input-label" htmlFor={id}>
        Email Address <span className="required-star">*</span>
      </label>

      <div className="email-input-action-group">
        <div className={`input-wrapper flex-1 ${displayError ? 'has-error' : ''} ${isVerified ? 'is-disabled' : ''}`}>
          <Mail className="input-icon" size={18} />
          <input
            id={id}
            type="email"
            placeholder="e.g. amina23@gmail.com"
            value={email}
            onChange={handleEmailInputChange}
            disabled={isVerified}
            className={`custom-input ${isVerified ? 'input-field-verified' : ''}`}
          />
        </div>

        {isVerified ? (
          <div className="email-verified-pill animate-fade-in">
            <CheckCircle2 size={16} /> Verified
          </div>
        ) : (
          <button
            type="button"
            onClick={handleSendOtp}
            disabled={!isEmailValid || sendLoading}
            className="btn-send-email-otp"
          >
            {sendLoading ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <ShieldCheck size={16} />
            )}
            {sendLoading ? 'Sending...' : 'Send OTP'}
          </button>
        )}
      </div>

      {displayError && !isVerified && (
        <div className="field-error-message mt-6">
          <AlertTriangle size={14} /> <span>{displayError}</span>
        </div>
      )}

      {successMsg && (
        <div className="field-success-message mt-6">
          <CheckCircle2 size={14} /> <span>{successMsg}</span>
        </div>
      )}

      {/* Expandable OTP Verification Panel */}
      {showOtpSection && !isVerified && (
        <div className="otp-verification-inline-box mt-14 animate-fade-in">
          <div className="inline-otp-header">
            <span className="font-semibold text-slate-800">Enter 6-Digit Email Verification Code</span>
            <span className="text-xs text-slate-500">Sent to {email}</span>
          </div>

          <div className="mt-12">
            <OTPInput value={otp} onChange={setOtp} length={6} disabled={verifyLoading} />
          </div>

          <div className="inline-otp-actions mt-14">
            <button
              type="button"
              onClick={handleVerifyOtp}
              disabled={otp.length < 6 || verifyLoading}
              className="btn-verify-otp-submit"
            >
              {verifyLoading ? 'Verifying...' : 'Verify OTP Code'}
            </button>

            <div className="otp-resend-timer-block">
              {canResend ? (
                <button type="button" onClick={handleSendOtp} className="btn-link-resend">
                  Resend OTP Code
                </button>
              ) : (
                <span className="resend-countdown-text">Resend in {formatTimer(timer)}</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailOtpVerificationField;
