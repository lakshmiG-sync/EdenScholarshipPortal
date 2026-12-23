import React, { useState } from 'react';
import { Mail, User, Shield, Send, X, AlertCircle, CheckCircle2, Copy, Check, Info, RefreshCw } from 'lucide-react';
import adminService from '../../../services/adminService';
import './AdminInvitationModal.css';

const ROLE_DESCRIPTIONS = {
  ORGANIZATION_ADMIN: 'Manages institution verification & organization programs.',
  STUDENT_ADMIN: 'Manages student applications, documents, & identity verification.',
  SUPER_ADMIN: 'Full platform governance, invitation management, & system settings.'
};

const AdminInvitationModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'ORGANIZATION_ADMIN'
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [deliveryFailedError, setDeliveryFailedError] = useState(null);
  const [createdInvitation, setCreatedInvitation] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleResetAndClose = () => {
    setFormData({ name: '', email: '', role: 'ORGANIZATION_ADMIN' });
    setCreatedInvitation(null);
    setCopied(false);
    setError(null);
    setDeliveryFailedError(null);
    onClose();
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      setError('Please fill in both full name and email address.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setDeliveryFailedError(null);

    try {
      const result = await adminService.sendAdminInvitation(
        formData.name.trim(),
        formData.email.trim(),
        formData.role
      );

      setCreatedInvitation(result);
      if (onSuccess) onSuccess(result);
    } catch (err) {
      const errMsg = err.message || '';
      if (errMsg.toLowerCase().includes('google oauth') || errMsg.toLowerCase().includes('email dispatch failed') || errMsg.toLowerCase().includes('delivery failed')) {
        setDeliveryFailedError("Invitation created but email delivery failed. You may retry sending the invitation or manually share the invitation link.");
      } else {
        setError(errMsg || 'Failed to send administrator invitation.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyLink = () => {
    if (!createdInvitation) return;
    const url = createdInvitation.acceptUrl || `${window.location.origin}/admin/accept-invitation?token=${createdInvitation.token}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleFinishSuccess = () => {
    if (createdInvitation && onSuccess) {
      onSuccess(createdInvitation);
    }
    handleResetAndClose();
  };

  return (
    <div className="admin-modal-backdrop animate-fade-in">
      <div className="admin-modal-box max-w-md">
        <div className="modal-header">
          <h3 className="modal-title">
            <Mail size={20} color="#6B46C1" /> {createdInvitation ? (deliveryFailedError ? 'Delivery Warning' : 'Invitation Sent') : 'Invite New Administrator'}
          </h3>
          <button onClick={handleResetAndClose} className="close-btn" disabled={submitting}>
            <X size={18} />
          </button>
        </div>

        {createdInvitation && !deliveryFailedError ? (
          <div className="modal-body">
            <div className="modal-success-banner">
              <CheckCircle2 size={24} color="#059669" />
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', color: '#065F46', fontWeight: 700 }}>
                  Invitation Sent Successfully!
                </h4>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#047857' }}>
                  Email sent to: <strong>{createdInvitation.email}</strong>
                </p>
              </div>
            </div>

            <div className="p-16 bg-slate-50 border border-slate-200 rounded-lg mb-20 text-xs">
              <p style={{ fontWeight: 600, color: '#334155', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Info size={14} color="#6B46C1" /> If the recipient cannot locate the message:
              </p>
              <ul style={{ margin: 0, paddingLeft: '18px', color: '#475569', lineHeight: 1.6 }}>
                <li>Check Inbox</li>
                <li>Check Spam / Junk folder</li>
                <li>Check Promotions tab</li>
                <li>Search for <strong>"EDEN"</strong></li>
              </ul>
              <p style={{ margin: '10px 0 0 0', color: '#64748B' }}>
                You may also copy and share the invitation link manually.
              </p>
            </div>

            <div className="modal-form-group">
              <label className="modal-form-label">Single-Use Acceptance Link</label>
              <div className="link-copy-box">
                <input
                  type="text"
                  readOnly
                  value={createdInvitation.acceptUrl || `${window.location.origin}/admin/accept-invitation?token=${createdInvitation.token}`}
                  className="modal-text-input readonly-link-input"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="btn-copy-link"
                  title="Copy direct invitation link"
                >
                  {copied ? <><Check size={14} color="#059669" /> Copied!</> : <><Copy size={14} /> Copy Link</>}
                </button>
              </div>
            </div>

            <div className="modal-footer" style={{ paddingLeft: 0, paddingRight: 0, backgroundColor: 'transparent', borderTop: 'none', display: 'flex', gap: '10px' }}>
              <button type="button" onClick={handleCopyLink} className="btn-modal-cancel-outlined" style={{ flex: 1 }}>
                {copied ? 'Copied to Clipboard' : 'Copy Invitation Link'}
              </button>
              <button type="button" onClick={handleFinishSuccess} className="btn-modal-submit-purple" style={{ flex: 1, justifyContent: 'center' }}>
                Close
              </button>
            </div>
          </div>
        ) : deliveryFailedError ? (
          <div className="modal-body">
            <div className="p-16 bg-red-50 border border-red-200 rounded-lg mb-20 text-xs">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <AlertCircle size={20} color="#DC2626" />
                <strong style={{ color: '#991B1B', fontSize: '0.9rem' }}>Email Delivery Failed</strong>
              </div>
              <p style={{ margin: 0, color: '#B91C1C', lineHeight: 1.5 }}>
                {deliveryFailedError}
              </p>
            </div>

            {createdInvitation && (
              <div className="modal-form-group mb-20">
                <label className="modal-form-label">Manual Setup Acceptance URL</label>
                <div className="link-copy-box">
                  <input
                    type="text"
                    readOnly
                    value={createdInvitation.acceptUrl || `${window.location.origin}/admin/accept-invitation?token=${createdInvitation.token}`}
                    className="modal-text-input readonly-link-input"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="btn-copy-link"
                  >
                    {copied ? <><Check size={14} color="#059669" /> Copied!</> : <><Copy size={14} /> Copy Link</>}
                  </button>
                </div>
              </div>
            )}

            <div className="modal-footer" style={{ paddingLeft: 0, paddingRight: 0, backgroundColor: 'transparent', borderTop: 'none', display: 'flex', gap: '10px' }}>
              <button type="button" onClick={handleSubmit} disabled={submitting} className="btn-modal-cancel-outlined" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <RefreshCw size={14} className={submitting ? 'animate-spin' : ''} /> Retry Delivery
              </button>
              {createdInvitation && (
                <button type="button" onClick={handleCopyLink} className="btn-modal-submit-purple" style={{ flex: 1, justifyContent: 'center' }}>
                  Copy Link
                </button>
              )}
              <button type="button" onClick={handleResetAndClose} className="btn-modal-cancel-outlined" style={{ padding: '8px 14px' }}>
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {error && (
                <div className="modal-error-banner mb-16">
                  <AlertCircle size={16} color="#DC2626" />
                  <span>{error}</span>
                </div>
              )}

              <div className="modal-info-banner mb-16">
                Send an official single-use invitation link (valid for 72 hours) to grant administrator access to the platform.
              </div>

              <div className="modal-form-group mb-16">
                <label className="modal-form-label">Full Name *</label>
                <div className="input-with-icon">
                  <User size={16} color="#94A3B8" className="input-icon" />
                  <input
                    type="text"
                    placeholder="e.g. Eleanor Vance"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="modal-text-input"
                    required
                    disabled={submitting}
                  />
                </div>
              </div>

              <div className="modal-form-group mb-16">
                <label className="modal-form-label">Email Address *</label>
                <div className="input-with-icon">
                  <Mail size={16} color="#94A3B8" className="input-icon" />
                  <input
                    type="email"
                    placeholder="e.g. eleanor@organization.org"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="modal-text-input"
                    required
                    disabled={submitting}
                  />
                </div>
              </div>

              <div className="modal-form-group mb-16">
                <label className="modal-form-label">Administrative Role *</label>
                <div className="input-with-icon mb-6">
                  <Shield size={16} color="#94A3B8" className="input-icon" />
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="modal-text-input cursor-pointer"
                    disabled={submitting}
                  >
                    <option value="ORGANIZATION_ADMIN">Organization Admin</option>
                    <option value="STUDENT_ADMIN">Student Admin</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                  </select>
                </div>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748B', lineHeight: 1.4 }}>
                  {ROLE_DESCRIPTIONS[formData.role]}
                </p>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" onClick={handleResetAndClose} className="btn-modal-cancel-outlined" disabled={submitting}>
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn-modal-submit-purple">
                {submitting ? 'Sending Email...' : (
                  <><Send size={14} /> Send Invitation</>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AdminInvitationModal;
