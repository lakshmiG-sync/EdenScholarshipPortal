import React, { useState, useEffect } from 'react';
import { ShieldCheck, Info, Lock, AlertTriangle, X, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './TermsConsentModal.css';

const TermsConsentModal = ({ isOpen, roleTitle = 'Student', onClose, onProceed }) => {
  const [consentAccepted, setConsentAccepted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setConsentAccepted(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleProceed = () => {
    if (consentAccepted && onProceed) {
      onProceed();
    }
  };

  return (
    <div className="terms-modal-backdrop animate-fade-in">
      <div className="terms-modal-card">
        {/* Header */}
        <div className="terms-modal-header flex-between">
          <div className="flex-items-center gap-10 text-purple">
            <ShieldCheck size={24} color="#564468" />
            <h2 className="terms-modal-title mb-0">Platform Terms & User Consent</h2>
          </div>
        </div>

        {/* Scrollable Body Content */}
        <div className="terms-modal-body">
          <p className="terms-intro-text">
            Welcome to the <strong>EDEN Scholarship Platform</strong> — the central scholarship disbursement, verification, and oversight ecosystem connecting registered students with accredited scholarship boards and institutional providers.
          </p>

          <div className="terms-info-grid">
            <div className="terms-info-card">
              <div className="flex-items-center gap-8 mb-6">
                <Info size={18} color="#564468" />
                <strong>Purpose & Information Collected</strong>
              </div>
              <p>
                We collect personal identity (Name, DOB, Aadhaar), academic history, financial support background, and official verification certificates solely for assessing scholarship eligibility, preventing duplicate applications, and processing transparent disbursements.
              </p>
            </div>

            <div className="terms-info-card">
              <div className="flex-items-center gap-8 mb-6">
                <Lock size={18} color="#564468" />
                <strong>Privacy & Document Security</strong>
              </div>
              <p>
                All uploaded marksheets, income certificates, and government accreditation documents are securely stored outside client storage in isolated storage directories and accessible only by authorized verification officers and platform administrators.
              </p>
            </div>
          </div>

          <div className="terms-warning-banner my-16">
            <AlertTriangle size={20} color="#D97706" className="flex-shrink-0" />
            <span>
              <strong>Important Warning:</strong> Submission of false, fabricated, or inaccurate documentation is strictly prohibited and will result in immediate disqualification and permanent account suspension.
            </span>
          </div>

          <div className="terms-consent-box">
            <label className="checkbox-label flex-items-center gap-12 cursor-pointer">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="custom-checkbox"
                id="termsConsentCheckbox"
              />
              <span style={{ fontSize: '0.9rem', color: '#1E293B', fontWeight: '500' }}>
                I have read and agree to the <Link to="/terms-of-use" target="_blank" className="text-purple underline">Terms & Conditions</Link> and <Link to="/privacy-policy" target="_blank" className="text-purple underline">Privacy Policy</Link>. I certify that all information provided during {roleTitle} Registration will be accurate and authentic. *
              </span>
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="terms-modal-footer flex-between">
          <button type="button" onClick={onClose} className="btn-wizard-cancel" style={{margin:"30px"}}>
            Cancel
          </button>
          <button
            type="button"
            onClick={handleProceed}
            className="btn-create-sch flex-items-center gap-8 py-10 px-24"
            disabled={!consentAccepted}
          >
            Accept & Continue to {roleTitle} Form <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsConsentModal;
