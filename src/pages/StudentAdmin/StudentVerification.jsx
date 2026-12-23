import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, ShieldAlert, CheckCircle2, XCircle, HelpCircle, RefreshCw, AlertTriangle, Send, X, FileText, Info
} from 'lucide-react';
import studentAdminService from '../../services/studentAdminService';

const StudentVerification = () => {
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const userRole = localStorage.getItem('eden_user_role') || 'STUDENT_ADMIN';
  const isSuperAdmin = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';

  // Reject & Request Info Modals
  const [rejectModalStudent, setRejectModalStudent] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [requestInfoModalStudent, setRequestInfoModalStudent] = useState(null);
  const [infoMessage, setInfoMessage] = useState('');

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentAdminService.getVerificationQueue();
      setQueue(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch Student Verification Queue.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id, name) => {
    if (isSuperAdmin) {
      alert("Super Admin Oversight Mode is read-only. Operational actions are restricted to Student Admin.");
      return;
    }
    if (!window.confirm(`Are you sure you want to APPROVE verification for student "${name}"?`)) return;
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await studentAdminService.approveStudent(id);
      setSuccess(`Student "${name}" has been approved! Verification email dispatched & audit log recorded.`);
      fetchQueue();
    } catch (err) {
      setError(err.message || 'Failed to approve student verification.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (isSuperAdmin) {
      alert("Super Admin Oversight Mode is read-only. Operational actions are restricted to Student Admin.");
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
      await studentAdminService.rejectStudent(rejectModalStudent.id, rejectReason.trim());
      setSuccess(`Student "${rejectModalStudent.studentName}" verification rejected. Notice email sent.`);
      setRejectModalStudent(null);
      setRejectReason('');
      fetchQueue();
    } catch (err) {
      setError(err.message || 'Failed to reject student verification.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestInfoSubmit = async (e) => {
    e.preventDefault();
    if (isSuperAdmin) {
      alert("Super Admin Oversight Mode is read-only. Operational actions are restricted to Student Admin.");
      return;
    }
    if (!infoMessage.trim()) {
      alert('Please enter the information request message.');
      return;
    }
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await studentAdminService.requestAdditionalInfo(requestInfoModalStudent.id, infoMessage.trim());
      setSuccess(`Additional document information requested from "${requestInfoModalStudent.studentName}". Email dispatched.`);
      setRequestInfoModalStudent(null);
      setInfoMessage('');
      fetchQueue();
    } catch (err) {
      setError(err.message || 'Failed to request information.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="student-verification-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Student Verification Queue</h1>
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
          <span><strong>Super Admin Oversight Mode:</strong> Operational actions are disabled. Operational actions are restricted to Student Admin.</span>
        </div>
      )}

      {/* Mandatory Notice Banner */}
      <div className="governance-notice-banner">
        <Info size={18} className="notice-icon" />
        <span>
          <strong>AI Auto-Verification Governance:</strong> Students with successful Aadhaar validation and AI Score <strong>&ge; 85</strong> are automatically verified upon registration and omitted from this queue. This queue displays <strong>ONLY students requiring manual review (AI Score &lt; 85)</strong>, sorted Highest Risk First.
        </span>
      </div>

      {success && <div className="auth-success-alert mb-16">{success}</div>}
      {error && <div className="auth-error-alert mb-16">{error}</div>}

      {/* Main Queue Table Card */}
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
                  <th>Student Name</th>
                  <th>Student ID</th>
                  <th>Aadhaar Status</th>
                  <th>AI Score</th>
                  <th>Risk Level</th>
                  <th>Submitted Date</th>
                  <th>Governance Actions</th>
                </tr>
              </thead>
              <tbody>
                {queue.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-32 text-slate-500">
                      🎉 Verification queue is empty! No pending students requiring manual review.
                    </td>
                  </tr>
                ) : (
                  queue.map((item) => (
                    <tr key={item.id}>
                      <td className="font-semibold text-slate-800">{item.studentName}</td>
                      <td className="text-slate-600 text-xs font-mono">{item.studentIdCode}</td>
                      <td>
                        <span className={`status-pill ${item.aadhaarStatus === 'VERIFIED' ? 'approved' : 'pending'}`}>
                          {item.aadhaarStatus}
                        </span>
                      </td>
                      <td>
                        <span className={`ai-score-pill ${item.aiVerificationScore < 70 ? 'low' : (item.aiVerificationScore < 85 ? 'medium' : 'high')}`}>
                          {item.aiVerificationScore}/100
                        </span>
                      </td>
                      <td>
                        <span className={`risk-pill ${item.riskLevel?.toLowerCase()}`}>
                          {item.riskLevel} Risk
                        </span>
                      </td>
                      <td className="text-slate-500 text-xs">{item.submittedDate}</td>
                      <td>
                        {isSuperAdmin ? (
                          <span className="text-slate-400 text-xs italic font-semibold">Read-Only Oversight</span>
                        ) : (
                          <div className="flex-items-center gap-6">
                            <button
                              type="button"
                              onClick={() => handleApprove(item.id, item.studentName)}
                              disabled={actionLoading}
                              className="btn-secondary-sm"
                              style={{ background: '#dcfce7', color: '#15803d', borderColor: '#86efac' }}
                            >
                              <CheckCircle2 size={13} /> Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => setRejectModalStudent(item)}
                              disabled={actionLoading}
                              className="btn-secondary-sm"
                              style={{ background: '#fee2e2', color: '#b91c1c', borderColor: '#fca5a5' }}
                            >
                              <XCircle size={13} /> Reject
                            </button>
                            <button
                              type="button"
                              onClick={() => setRequestInfoModalStudent(item)}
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
      {rejectModalStudent && (
        <div className="dev-otp-modal-backdrop animate-fade-in">
          <div className="dev-otp-modal-card" style={{ maxWidth: '480px' }}>
            <div className="dev-otp-header flex-between mb-16">
              <h3 className="card-sub-title mb-0 text-red-600">Reject Student Verification</h3>
              <button type="button" onClick={() => setRejectModalStudent(null)} className="icon-action-btn">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleRejectSubmit}>
              <p className="text-xs text-slate-600 mb-12">
                Rejecting verification for <strong>{rejectModalStudent.studentName}</strong>. Please provide a mandatory reason.
              </p>
              <textarea
                rows="4"
                placeholder="Enter mandatory rejection reason (e.g. Invalid marksheet, Aadhaar name mismatch)..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="input-field-control w-full p-10 mb-16"
                style={{ height: 'auto' }}
                required
              ></textarea>
              <div className="flex-end gap-8">
                <button type="button" onClick={() => setRejectModalStudent(null)} className="btn-secondary-sm">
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
      {requestInfoModalStudent && (
        <div className="dev-otp-modal-backdrop animate-fade-in">
          <div className="dev-otp-modal-card" style={{ maxWidth: '480px' }}>
            <div className="dev-otp-header flex-between mb-16">
              <h3 className="card-sub-title mb-0 text-amber-600">Request Additional Information</h3>
              <button type="button" onClick={() => setRequestInfoModalStudent(null)} className="icon-action-btn">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleRequestInfoSubmit}>
              <p className="text-xs text-slate-600 mb-12">
                Requesting additional documents/clarification from <strong>{requestInfoModalStudent.studentName}</strong>.
              </p>
              <textarea
                rows="4"
                placeholder="Specify required documents (e.g. Upload clear copy of income certificate)..."
                value={infoMessage}
                onChange={(e) => setInfoMessage(e.target.value)}
                className="input-field-control w-full p-10 mb-16"
                style={{ height: 'auto' }}
                required
              ></textarea>
              <div className="flex-end gap-8">
                <button type="button" onClick={() => setRequestInfoModalStudent(null)} className="btn-secondary-sm">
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

export default StudentVerification;
