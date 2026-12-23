import React from 'react';
import { ShieldCheck, Info, Lock, FileText, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import './RegistrationConsentSection.css';

const RegistrationConsentSection = ({ roleTitle = 'Student', consentAccepted, onConsentChange }) => {
  return (
    <div className="registration-intro-consent-card animate-fade-in mb-24">
      <div className="flex-items-center gap-8 mb-12 text-purple">
        <ShieldCheck size={22} color="#564468" />
        <h2 className="card-sub-title mb-0" style={{ fontSize: '1.2rem' }}>
          Platform Information & User Consent
        </h2>
      </div>

      <p className="auth-subtitle mb-16" style={{ fontSize: '0.92rem', lineHeight: '1.6' }}>
        Welcome to the <strong>EDEN Scholarship Platform</strong> — the central scholarship disbursement, verification, and oversight ecosystem connecting registered students with accredited scholarship boards and institutional providers.
      </p>

      <div className="consent-details-grid form-grid-2 mb-16">
        <div className="consent-info-box">
          <div className="flex-items-center gap-8 mb-6">
            <Info size={16} color="#7C6C8E" />
            <strong className="text-purple">Collected Information & Purpose</strong>
          </div>
          <p className="sub-text-id" style={{ lineHeight: '1.5' }}>
            We collect personal identity (Name, DOB, Aadhaar), academic history, financial support background, and official verification certificates solely for assessing scholarship eligibility, preventing duplicate applications, and processing transparent disbursements.
          </p>
        </div>

        <div className="consent-info-box">
          <div className="flex-items-center gap-8 mb-6">
            <Lock size={16} color="#7C6C8E" />
            <strong className="text-purple">Data Privacy & Document Security</strong>
          </div>
          <p className="sub-text-id" style={{ lineHeight: '1.5' }}>
            All uploaded marksheets, income certificates, and government accreditation documents are securely stored outside client storage in isolated storage directories and accessible only by authorized verification officers and platform administrators.
          </p>
        </div>
      </div>

      <div className="consent-warning-banner mb-16">
        <AlertTriangle size={18} color="#D97706" className="flex-shrink-0" />
        <span>
          <strong>Important Notice:</strong> Submission of false, fabricated, or inaccurate documentation is strictly prohibited and will result in immediate disqualification and permanent account suspension.
        </span>
      </div>

      <div className="consent-checkbox-row">
        <label className="checkbox-label flex-items-center gap-10 cursor-pointer">
          <input
            type="checkbox"
            checked={consentAccepted}
            onChange={(e) => onConsentChange(e.target.checked)}
            className="custom-checkbox"
          />
          <span style={{ fontSize: '0.9rem', color: '#1E293B', fontWeight: '500' }}>
            I have read and agree to the <Link to="/terms-of-use" target="_blank" className="text-purple underline">Terms & Conditions</Link> and <Link to="/privacy-policy" target="_blank" className="text-purple underline">Privacy Policy</Link>. I certify that all information provided during {roleTitle} Registration will be accurate and authentic. *
          </span>
        </label>
      </div>
    </div>
  );
};

export default RegistrationConsentSection;
