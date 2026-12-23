import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Send,
  ShieldCheck,
  Clock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Check,
  Lock,
  Mail,
  Building2,
  ListChecks,
  FileText,
  User,
  LogIn,
  Headphones,
  Info
} from 'lucide-react';
import OTPInput from '../../components/OTPInput';
import authService from '../../services/authService';
import './Auth.css';
import './VerifyEmailSuccess.css';
import './OrganizationVerifyEmail.css';

const OrganizationVerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const email = location.state?.email || localStorage.getItem('eden_pending_verify_email') || 'aashpicka@gmail.com';
  const isRegistration = location.state?.isRegistration !== false;
  const orgName = location.state?.orgName || 'Apex Tech Education Board';

  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(293); // 4 minutes 53 seconds initially (293 seconds)
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendMessage, setResendMessage] = useState('');
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    if (location.state?.email) {
      localStorage.setItem('eden_pending_verify_email', location.state.email);
    }
  }, [location.state]);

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

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleResend = async () => {
    if (!canResend || resendLoading) return;
    setResendLoading(true);
    setError('');
    setResendMessage('');

    try {
      await authService.sendOTP(email);
      setTimer(300);
      setCanResend(false);
      setResendMessage(`A new 6-digit verification code was sent to ${email}`);
    } catch (err) {
      let msg = err.message || 'Failed to resend verification code. Please try again.';
      if (msg.includes('EMAIL_DELIVERY_FAILED') || msg.includes('SMTP') || msg.includes('could not be verified')) {
        msg = "Email address could not be verified. Please check that the email address is correct and try again.";
      }
      setError(msg);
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
    setResendMessage('');

    try {
      if (isRegistration) {
        // Registration Email OTP Verification Flow
        await authService.verifyEmailOTP({ email, otp });
        setIsVerified(true);
      } else {
        // Password Reset OTP Verification Flow
        await authService.verifyOTP({ email, otp });
        navigate('/reset-password', { state: { email } });
      }
    } catch (err) {
      setError(err.message || 'Invalid verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // POST VERIFICATION SUCCESS STATE
  if (isVerified) {
    return (
      <div className="verify-success-wrapper">
        <header className="verify-header-bar">
          <div className="verify-brand">
            <div className="verify-logo-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L3 7V12C3 17.523 6.84 21.74 12 23C17.16 21.74 21 17.523 21 12V7L12 2Z" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9.5 11.5L11 13L14.5 9.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <span className="verify-brand-title">EDEN COMMUNITY</span>
              <span className="verify-brand-subtitle">Scholarship Governance Platform</span>
            </div>
          </div>

          <div className="verify-portal-badge">
            <ShieldCheck size={16} color="var(--primary-purple, #7C6C8E)" />
            <span>Enterprise Onboarding Portal</span>
          </div>
        </header>

        <main className="verify-main-container">
          <div className="verify-card">
            <div className="verify-hero-unit">
              <div className="verify-green-circle-outer">
                <div className="verify-green-circle-inner">
                  <Check size={32} strokeWidth={3} />
                </div>
              </div>

              <div className="verify-tag-green">Email Verified</div>
              <h1 className="verify-main-heading">Email Verified Successfully</h1>
              <p className="verify-subtext">Your official email address has been successfully verified.</p>

              <div>
                <div className="verify-email-pill">
                  <Mail size={16} color="var(--primary-purple, #7C6C8E)" />
                  <span>{email}</span>
                </div>
              </div>
            </div>

            <div>
              <div className="verify-stepper-row">
                <div className="verify-step-item">
                  <div className="verify-step-circle-green">
                    <Check size={20} strokeWidth={3} />
                  </div>
                  <span className="verify-step-title verify-step-title-green">Email Verified</span>
                  <span className="verify-step-subtitle">Completed</span>
                </div>

                <div className="verify-line-green"></div>

                <div className="verify-step-item">
                  <div className="verify-step-circle-purple">
                    <Clock size={20} strokeWidth={2.2} />
                  </div>
                  <span className="verify-step-title verify-step-title-purple">Organization Review</span>
                  <span className="verify-step-subtitle">In Progress</span>
                </div>

                <div className="verify-line-gray"></div>

                <div className="verify-step-item">
                  <div className="verify-step-circle-gray">
                    <Lock size={18} strokeWidth={2.2} />
                  </div>
                  <span className="verify-step-title verify-step-title-gray">Approval Complete</span>
                  <span className="verify-step-subtitle">Pending</span>
                </div>
              </div>
            </div>

            <div className="verify-status-grid">
              <div className="verify-status-card-green">
                <div className="verify-card-icon-green">
                  <ShieldCheck size={24} strokeWidth={2.5} />
                </div>
                <div className="verify-card-body">
                  <span className="verify-card-kicker-green">EMAIL STATUS</span>
                  <h3 className="verify-card-heading">Verified Successfully</h3>
                  <p className="verify-card-desc">Your email has been authenticated with 6-digit OTP verification.</p>
                </div>
              </div>

              <div className="verify-status-card-amber">
                <div className="verify-card-icon-amber">
                  <Building2 size={24} strokeWidth={2.2} />
                </div>
                <div className="verify-card-body">
                  <div className="verify-card-header-row">
                    <span className="verify-card-kicker-amber">ORGANIZATION STATUS</span>
                    <span className="verify-chip-amber">
                      <Clock size={11} /> Under Review
                    </span>
                  </div>
                  <h3 className="verify-card-heading">Approval Pending</h3>
                  <p className="verify-card-desc">
                    Your organization registration for <strong>{orgName}</strong> has been submitted to Eden Community for review.
                  </p>
                </div>
              </div>
            </div>

            <div className="verify-next-section">
              <div className="verify-next-title">
                <ListChecks size={20} color="var(--bg-dark-purple, #564468)" />
                <span>What Happens Next?</span>
              </div>

              <div className="verify-next-grid">
                <div className="verify-next-card">
                  <div className="verify-number-badge">1</div>
                  <div className="verify-next-icon-box"><FileText size={22} /></div>
                  <h4 className="verify-next-card-title">Application Review</h4>
                  <p className="verify-next-card-desc">Eden Community reviews your organization application and submitted documents.</p>
                </div>

                <div className="verify-next-card">
                  <div className="verify-number-badge">2</div>
                  <div className="verify-next-icon-box"><Mail size={22} /></div>
                  <h4 className="verify-next-card-title">Approval Email</h4>
                  <p className="verify-next-card-desc">Once approved, you will receive an official approval email.</p>
                </div>

                <div className="verify-next-card">
                  <div className="verify-number-badge">3</div>
                  <div className="verify-next-icon-box"><User size={22} /></div>
                  <h4 className="verify-next-card-title">Portal Access</h4>
                  <p className="verify-next-card-desc">After approval, sign in to access your Organization Admin portal and manage your members.</p>
                </div>
              </div>
            </div>

            <div className="verify-actions-block">
              <Link to="/login" className="btn-primary-purple">
                <LogIn size={20} />
                <span>Go to Sign In</span>
                <ArrowRight size={18} />
              </Link>

              <a href="mailto:support@eden.org" className="btn-secondary-white">
                <Headphones size={16} color="var(--bg-dark-purple, #564468)" />
                <span>Need assistance? Contact Eden Community Support</span>
              </a>
            </div>
          </div>
        </main>

        <footer>
          <p className="verify-footer-text">
            <Lock size={12} color="var(--text-muted, #7E7687)" />
            <span>Your data is secure with Eden Community. We use industry-standard encryption to protect your information.</span>
          </p>
        </footer>
      </div>
    );
  }

  // PENDING VERIFICATION STATE (REDESIGNED 2-COLUMN MATCHING USER REFERENCE IMAGE)
  return (
    <div className="verify-pending-wrapper">
      <div className="verify-split-card">
        
        {/* LEFT COLUMN: ENVELOPE ILLUSTRATION & SECURITY DESCRIPTION */}
        <div className="verify-left-panel">
          <div className="verify-illustration-container">
            <svg width="180" height="180" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Soft purple glow circles */}
              <circle cx="100" cy="100" r="85" fill="#F3EBF9" />
              <circle cx="100" cy="100" r="65" fill="#EAE0F5" />

              {/* Envelope Body */}
              <path d="M40 75C40 68.3726 45.3726 63 52 63H148C154.627 63 160 68.3726 160 75V137C160 143.627 154.627 149 148 149H52C45.3726 149 40 143.627 40 137V75Z" fill="#563494" />
              
              {/* Envelope Flap Back */}
              <path d="M40 75L100 115L160 75" stroke="#7C52C2" strokeWidth="4" strokeLinejoin="round" />
              
              {/* Paper Letter Coming Out */}
              <rect x="58" y="45" width="84" height="60" rx="8" fill="#FFFFFF" shadow="0 4px 10px rgba(0,0,0,0.1)" />
              <circle cx="100" cy="72" r="14" fill="#F3EBF9" />
              <text x="100" y="77" fontSize="16" fontWeight="bold" fill="#563494" textAnchor="middle">@</text>

              {/* Envelope Front Layer Cut */}
              <path d="M40 137L85 102" stroke="#4C2D82" strokeWidth="3" strokeLinecap="round" />
              <path d="M160 137L115 102" stroke="#4C2D82" strokeWidth="3" strokeLinecap="round" />

              {/* Paper Plane Graphic */}
              <g transform="translate(135, 30) rotate(-15) scale(0.7)">
                <path d="M0 20L35 0L15 35L10 22L0 20Z" fill="#7C52C2" />
                <path d="M10 22L35 0L15 35" fill="#563494" />
              </g>

              {/* Sparkle accents */}
              <path d="M30 40L33 46L39 49L33 52L30 58L27 52L21 49L27 46Z" fill="#C0A5E8" />
              <path d="M165 140L167 144L171 146L167 148L165 152L163 148L159 146L163 144Z" fill="#C0A5E8" />
            </svg>
          </div>

          <div className="verify-badge-pill">
            <ShieldCheck size={16} color="#563494" />
            <span>Secure Verification</span>
          </div>

          <p className="verify-left-body-text">
            We've sent a 6-digit OTP to your official email address. Please enter it below to verify your account.
          </p>
        </div>

        {/* RIGHT COLUMN: OTP VERIFICATION FORM */}
        <div className="verify-right-panel">
          <div className="verify-top-icon-circle">
            <Mail size={26} color="#563494" />
          </div>

          <h1 className="verify-main-title">Verify Your Email</h1>
          <p className="verify-sub-label">Enter the 6-digit OTP sent to</p>

          <div className="verify-recipient-pill-box">
            <div className="verify-recipient-pill">
              <Mail size={16} color="#563494" />
              <span>{email}</span>
            </div>
          </div>

          {/* DIDN'T RECEIVE THE EMAIL INFO BANNER */}
          <div className="verify-info-banner">
            <div className="verify-info-icon-box">
              <Info size={18} color="#563494" />
            </div>
            <div className="verify-info-content">
              <h4 className="verify-info-title">Didn't receive the email?</h4>
              <p className="verify-info-desc">Please check your inbox and spam folder.</p>
            </div>
          </div>

          {/* ERROR ALERT IF APPLICABLE */}
          {error && (
            <div className="auth-error-alert mb-20 p-12 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium flex items-center gap-8">
              <AlertCircle size={16} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* RESEND SUCCESS MESSAGE */}
          {resendMessage && (
            <div className="mb-20 p-12 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-medium flex items-center gap-8">
              <CheckCircle2 size={16} className="flex-shrink-0" />
              <span>{resendMessage}</span>
            </div>
          )}

          {/* OTP FORM */}
          <form onSubmit={handleSubmit}>
            <div className="verify-form-group">
              <label className="verify-otp-label">Enter 6-digit OTP</label>
              <OTPInput length={6} value={otp} onChange={setOtp} disabled={loading} />
            </div>

            {/* EXPIRY TIMER ROW */}
            <div className="verify-timer-row">
              <Clock size={15} color="#563494" />
              <span>OTP will expire in <strong className="verify-timer-highlight">{formatTimer(timer)}</strong> minutes</span>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={loading || otp.length < 6}
              className="btn-verify-submit"
            >
              <ShieldCheck size={18} />
              <span>{loading ? 'Verifying OTP...' : 'Verify Email'}</span>
            </button>
          </form>

          {/* RESEND OPTION */}
          <div className="verify-resend-row">
            <span>Didn't receive the code?</span>
            {canResend ? (
              <button
                type="button"
                onClick={handleResend}
                disabled={resendLoading}
                className="btn-resend-link inline-flex items-center gap-4"
              >
                <RefreshCw size={12} className={resendLoading ? 'animate-spin' : ''} />
                {resendLoading ? 'Sending...' : 'Resend OTP'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                className="btn-resend-link"
              >
                Resend OTP
              </button>
            )}
          </div>

          {/* SECURITY FOOTER NOTICE */}
          <div className="verify-footer-security">
            <Lock size={15} className="security-lock-icon" />
            <div className="security-text-group">
              <span className="security-text-title">Your data is secure with Eden Community.</span>
              <span>We use industry-standard encryption to protect your information.</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default OrganizationVerifyEmail;
