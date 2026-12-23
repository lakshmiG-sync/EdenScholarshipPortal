import React, { useState } from 'react';
import { Mail, User, Shield, Calendar, Clock, X, Copy, Check } from 'lucide-react';

const AdminInvitationDetailModal = ({ isOpen, onClose, invitation }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !invitation) return null;

  const formatRoleLabel = (role) => {
    if (!role) return 'Super Admin';
    if (role === 'SUPER_ADMIN' || role === 'ADMIN') return 'Super Admin';
    if (role === 'ORGANIZATION_ADMIN') return 'Organization Admin';
    if (role === 'STUDENT_ADMIN') return 'Student Admin';
    return role.replace('_', ' ');
  };

  const handleCopyLink = () => {
    const url = invitation.acceptUrl || `${window.location.origin}/admin/accept-invitation?token=${invitation.token || ''}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="admin-modal-backdrop animate-fade-in">
      <div className="admin-modal-box max-w-md">
        <div className="modal-header flex-between p-16 border-b">
          <h3 className="modal-title flex-items-center gap-8 m-0 text-slate-900">
            <Mail size={20} color="#6B46C1" /> Invitation Details
          </h3>
          <button onClick={onClose} className="close-btn border-none bg-transparent cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body p-20 flex-column gap-16 text-sm">
          <div className="p-16 bg-purple-50 border border-purple-200 rounded-lg flex-column gap-12">
            <div className="flex-between">
              <span className="text-slate-500 font-medium">Invited Name:</span>
              <strong className="text-slate-900">{invitation.invitedName || invitation.name}</strong>
            </div>

            <div className="flex-between">
              <span className="text-slate-500 font-medium">Email Address:</span>
              <strong className="text-slate-900">{invitation.invitedEmail || invitation.email}</strong>
            </div>

            <div className="flex-between">
              <span className="text-slate-500 font-medium">Assigned Role:</span>
              <span className="role-badge organization-admin">
                {formatRoleLabel(invitation.invitedRole || invitation.role)}
              </span>
            </div>

            <div className="flex-between">
              <span className="text-slate-500 font-medium">Invitation Status:</span>
              <span className="status-badge invited font-bold">
                INVITED
              </span>
            </div>

            <div className="flex-between">
              <span className="text-slate-500 font-medium">Invited By:</span>
              <span className="text-slate-700 font-semibold">{invitation.invitedByEmail || 'Super Admin'}</span>
            </div>

            <div className="flex-between">
              <span className="text-slate-500 font-medium">Sent Date:</span>
              <span className="text-slate-700 font-semibold">{invitation.createdAt}</span>
            </div>

            <div className="flex-between">
              <span className="text-slate-500 font-medium">Expires On:</span>
              <span className="text-slate-700 font-semibold">{invitation.expiresAt}</span>
            </div>
          </div>

          <div className="modal-form-group">
            <label className="modal-form-label">Setup / Acceptance Link</label>
            <div className="link-copy-box">
              <input
                type="text"
                readOnly
                value={invitation.acceptUrl || `${window.location.origin}/admin/accept-invitation?token=${invitation.token || ''}`}
                className="modal-text-input readonly-link-input"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="btn-copy-link"
                title="Copy acceptance URL"
              >
                {copied ? <><Check size={14} color="#059669" /> Copied</> : <><Copy size={14} /> Copy</>}
              </button>
            </div>
          </div>
        </div>

        <div className="modal-footer p-16 border-t flex-end">
          <button onClick={onClose} className="btn-modal-cancel-outlined">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminInvitationDetailModal;
