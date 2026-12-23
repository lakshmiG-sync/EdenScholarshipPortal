import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, ShieldAlert, CheckCircle2, XCircle, HelpCircle, RefreshCw, AlertTriangle, Send, X, FileText, Info
} from 'lucide-react';
import organizationAdminService from '../../services/organizationAdminService';

const OrganizationVerification = () => {
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const userRole = localStorage.getItem('eden_user_role') || 'ORGANIZATION_ADMIN';
  const isSuperAdmin = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';

  // Action Modals State
  const [rejectModalOrg, setRejectModalOrg] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const [reqInfoModalOrg, setReqInfoModalOrg] = useState(null);
  const [reqInfoMessage, setReqInfoMessage] = useState('');

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await organizationAdminService.getVerificationQueue();
      setQueue(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch Organization Verification Queue.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id, name) => {
    if (isSuperAdmin) {
      alert("Super Admin Oversight Mode is read-only. Operational actions are restricted to Organization Admin.");
      return;
    }
    if (!window.confirm(`Are you sure you want to APPROVE registration for "${name}"?`)) return;
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await organizationAdminService.approveOrganization(id);
      setSuccess(`Organization "${name}" approved successfully! Notification email sent & audit log created.`);
      fetchQueue();
    } catch (err) {
      setError(err.message || 'Failed to approve organization.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (isSuperAdmin) {
      alert("Super Admin Oversight Mode is read-only. Operational actions are restricted to Organization Admin.");
      return;
    }
    if (!rejectReason.trim()) {
      alert('Please enter a mandatory rejection reason.');
      return;
    }
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await organizationAdminService.rejectOrganization(rejectModalOrg.id, rejectReason.trim());
      setSuccess(`Organization "${rejectModalOrg.organizationName}" registration rejected.`);
      setRejectModalOrg(null);
      setRejectReason('');
      fetchQueue();
    } catch (err) {
      setError(err.message || 'Failed to reject organization.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReqInfoSubmit = async (e) => {
    e.preventDefault();
    if (isSuperAdmin) {
      alert("Super Admin Oversight Mode is read-only. Operational actions are restricted to Organization Admin.");
      return;
    }
    if (!reqInfoMessage.trim()) {
      alert('Please enter the document clarification message.');
      return;
    }
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await organizationAdminService.requestAdditionalInfo(reqInfoModalOrg.id, reqInfoMessage.trim());
      setSuccess(`Clarification requested from "${reqInfoModalOrg.organizationName}".`);
      setReqInfoModalOrg(null);
      setReqInfoMessage('');
      fetchQueue();
    } catch (err) {
      setError(err.message || 'Failed to request clarification.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="org-verification-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Organization Verification Center</h1>
          <p className="page-subtitle">Priority review queue sorted by Highest Risk First. Human review is authoritative.</p>
        </div>
        <button onClick={fetchQueue} className="btn-secondary-sm flex-items-center gap-6">
          <RefreshCw size={14} /> Refresh Queue
        </button>
      </div>

      {/* Super Admin Read-Only Oversight Banner */}
      {isSuperAdmin && (
        <div className="p-12 mb-16 rounded-lg text-xs font-semibold flex-items-center gap-8" style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a' }}>
          <AlertTriangle size={16} color="#d97706" />
          <span><strong>Super Admin Oversight Mode:</strong> Operational actions are disabled. Operational actions are restricted to Organization Admin.</span>
        </div>
      )}

      {/* Mandatory Notice Banner */}
      <div className="governance-notice-banner">
        <Info size={18} className="notice-icon" />
        <span>
          <strong>AI Auto-Approval Governance:</strong> Organizations with AI Score <strong>&ge; 85</strong> are automatically approved upon submission and omitted from this queue. This queue displays <strong>ONLY organizations requiring manual review (AI Score &lt; 85)</strong>, sorted Highest Risk First.
        </span>
      </div>

      {success && <div className="auth-success-alert mb-16">{success}</div>}
      {error && <div className="auth-error-alert mb-16">{error}</div>}

      {/* Main Queue Card */}
      <div className="dashboard-card">
        {loading ? (
          <div className="flex-center py-36">
            <RefreshCw className="animate-spin" size={24} color="#564468" />
            <span className="ml-10 font-semibold text-slate-600">Loading Verification Queue...</span>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Organization Name</th>
                  <th>Reg Number</th>
                  <th>AI Score</th>
                  <th>Risk Level</th>
                  <th>Submitted Date</th>
                  <th>Governance Tag</th>
                  <th>Verification Actions</th>
                </tr>
              </thead>
              <tbody>
                {queue.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-24 text-slate-500">
                      No pending organizations requiring verification review.
                    </td>
                  </tr>
                ) : (
                  queue.map((org) => (
                    <tr key={org.id}>
                      <td className="font-semibold text-slate-800">{org.organizationName}</td>
                      <td className="text-slate-600">{org.registrationNumber || 'N/A'}</td>
                      <td>
                        <span className={`ai-score-pill ${org.aiVerificationScore < 70 ? 'low' : (org.aiVerificationScore < 85 ? 'medium' : 'high')}`}>
                          {org.aiVerificationScore}/100
                        </span>
                      </td>
                      <td>
                        <span className={`risk-pill ${org.riskLevel?.toLowerCase()}`}>
                          {org.riskLevel} Risk
                        </span>
                      </td>
                      <td className="text-slate-500 text-xs">{org.submittedDate}</td>
                      <td>
                        <span className="status-pill pending">
                          MANUAL_REVIEW
                        </span>
                      </td>
                      <td>
                        {isSuperAdmin ? (
                          <span className="text-slate-400 text-xs italic font-semibold">Read-Only Oversight</span>
                        ) : (
                          <div className="flex-items-center gap-6">
                            <button
                              type="button"
                              onClick={() => handleApprove(org.id, org.organizationName)}
                              disabled={actionLoading}
                              className="btn-secondary-sm"
                              style={{ background: '#dcfce7', color: '#15803d', borderColor: '#86efac' }}
                            >
                              <CheckCircle2 size={13} /> Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => setRejectModalOrg(org)}
                              disabled={actionLoading}
                              className="btn-secondary-sm"
                              style={{ background: '#fee2e2', color: '#b91c1c', borderColor: '#fca5a5' }}
                            >
                              <XCircle size={13} /> Reject
                            </button>
                            <button
                              type="button"
                              onClick={() => setReqInfoModalOrg(org)}
                              disabled={actionLoading}
                              className="btn-secondary-sm"
                            >
                              <HelpCircle size={13} /> Request Info
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {rejectModalOrg && (
        <div className="dev-otp-modal-backdrop animate-fade-in">
          <div className="dev-otp-modal-card" style={{ maxWidth: '480px' }}>
            <div className="dev-otp-header flex-between mb-16">
              <h3 className="card-sub-title mb-0 text-red-600">Reject Organization</h3>
              <button type="button" onClick={() => setRejectModalOrg(null)} className="icon-action-btn">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleRejectSubmit}>
              <p className="text-xs text-slate-600 mb-12">
                Rejecting registration for <strong>{rejectModalOrg.organizationName}</strong>. Please provide a mandatory reason.
              </p>
              <textarea
                rows="4"
                placeholder="Enter mandatory rejection reason..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="input-field-control w-full p-10 mb-16"
                style={{ height: 'auto' }}
                required
              ></textarea>
              <div className="flex-end gap-8">
                <button type="button" onClick={() => setRejectModalOrg(null)} className="btn-secondary-sm">
                  Cancel
                </button>
                <button type="submit" disabled={actionLoading} className="btn-primary-sm" style={{ background: '#dc2626', borderColor: '#dc2626' }}>
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Request Info Modal */}
      {reqInfoModalOrg && (
        <div className="dev-otp-modal-backdrop animate-fade-in">
          <div className="dev-otp-modal-card" style={{ maxWidth: '480px' }}>
            <div className="dev-otp-header flex-between mb-16">
              <h3 className="card-sub-title mb-0 text-amber-600">Request Additional Information</h3>
              <button type="button" onClick={() => setReqInfoModalOrg(null)} className="icon-action-btn">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleReqInfoSubmit}>
              <p className="text-xs text-slate-600 mb-12">
                Requesting info from <strong>{reqInfoModalOrg.organizationName}</strong>. State the exact documents/clarifications required.
              </p>
              <textarea
                rows="4"
                placeholder="e.g. Please upload renewed 80G certificate..."
                value={reqInfoMessage}
                onChange={(e) => setReqInfoMessage(e.target.value)}
                className="input-field-control w-full p-10 mb-16"
                style={{ height: 'auto' }}
                required
              ></textarea>
              <div className="flex-end gap-8">
                <button type="button" onClick={() => setReqInfoModalOrg(null)} className="btn-secondary-sm">
                  Cancel
                </button>
                <button type="submit" disabled={actionLoading} className="btn-primary-sm">
                  Send Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationVerification;
