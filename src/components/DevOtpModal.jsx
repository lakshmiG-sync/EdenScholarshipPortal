import React, { useState } from 'react';
import { Copy, Check, Info, X } from 'lucide-react';
import './DevOtpModal.css';

const DevOtpModal = ({ otpCode, onClose, onCopySuccess }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (otpCode) {
      navigator.clipboard.writeText(otpCode);
      setCopied(true);
      if (onCopySuccess) onCopySuccess();
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!otpCode) return null;

  return (
    <div className="dev-otp-modal-backdrop animate-fade-in">
      <div className="dev-otp-modal-card">
        <div className="dev-otp-header flex-between mb-12">
          <div className="flex-items-center gap-8 text-amber-600">
            <Info size={18} color="#D97706" />
            <span className="dev-otp-badge">Development Mode</span>
          </div>
          <button type="button" onClick={onClose} className="icon-action-btn" aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>

        <div className="dev-otp-body text-center py-12">
          <p className="dev-notice-tag mb-8">
            [Development Only — Simulated Email / SMS Dispatch]
          </p>
          <p className="dev-text-main mb-8">Your 6-digit verification code is:</p>
          <div className="dev-otp-display-box my-12">
            <span className="dev-otp-digits">{otpCode}</span>
          </div>

          <div className="flex-items-center justify-center gap-12 mt-16">
            <button
              type="button"
              onClick={handleCopy}
              className="btn-create-sch flex-items-center gap-8"
              style={{ padding: '8px 24px', fontSize: '0.85rem' }}
            >
              {copied ? <Check size={16} color="#10B981" /> : <Copy size={16} />}
              {copied ? 'Code Copied!' : 'Copy Code'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DevOtpModal;
