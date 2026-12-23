import React, { useState, useEffect } from 'react';
import {
  Bell, Search, Filter, RefreshCw, Send, Plus, X, Inbox, SendHorizontal, FileEdit, CheckCircle2, AlertCircle, Clock
} from 'lucide-react';
import organizationAdminService from '../../services/organizationAdminService';

const OrganizationNotifications = () => {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [viewTab, setViewTab] = useState('ALL'); // ALL, INBOX, SENT, DRAFTS
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sendLoading, setSendLoading] = useState(false);

  // Send New Notification Modal state
  const [showSendModal, setShowSendModal] = useState(false);
  const [targetOrg, setTargetOrg] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [selectedNotifDetail, setSelectedNotifDetail] = useState(null);

  useEffect(() => {
    fetchNotifications();
  }, [search, viewTab]);

  const fetchNotifications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await organizationAdminService.getNotifications(search, viewTab);
      setNotifications(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch notifications.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendSubmit = async (e) => {
    e.preventDefault();
    if (!targetOrg.trim() || !subject.trim() || !message.trim()) {
      alert('Please fill in all required fields.');
      return;
    }
    setSendLoading(true);
    setError('');
    setSuccess('');
    try {
      await organizationAdminService.sendNotification(targetOrg.trim(), subject.trim(), message.trim());
      setSuccess(`Governance notification sent to "${targetOrg.trim()}". Audit log recorded.`);
      setShowSendModal(false);
      setTargetOrg('');
      setSubject('');
      setMessage('');
      fetchNotifications();
    } catch (err) {
      setError(err.message || 'Failed to send notification.');
    } finally {
      setSendLoading(false);
    }
  };

  return (
    <div className="org-notifications-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Organization Governance Notifications</h1>
          <p className="page-subtitle">Communication hub for clarification requests, document requests, and accreditation notices.</p>
        </div>
        <div className="flex-items-center gap-10">
          <button onClick={() => setShowSendModal(true)} className="btn-send-email-otp flex-items-center gap-6" style={{ height: '36px', fontSize: '13px' }}>
            <Plus size={16} /> Send Notification
          </button>
          <button onClick={fetchNotifications} className="btn-secondary-sm flex-items-center gap-6">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {success && <div className="auth-success-alert mb-16">{success}</div>}
      {error && <div className="auth-error-alert mb-16">{error}</div>}

      {/* Controls Bar: Search & View Tabs */}
      <div className="dashboard-card mb-24">
        <div className="flex-between flex-wrap gap-16">
          <div className="input-field-wrapper flex-1" style={{ maxWidth: '400px' }}>
            <Search className="input-field-icon" size={18} />
            <input
              type="text"
              placeholder="Search organization, subject, date..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field-control"
              style={{ height: '42px', paddingLeft: '40px' }}
            />
          </div>

          <div className="flex-items-center gap-8">
            <span className="text-xs font-semibold text-slate-600">View:</span>
            {[
              { id: 'ALL', label: 'All Notifications', icon: Bell },
              { id: 'INBOX', label: 'Inbox', icon: Inbox },
              { id: 'SENT', label: 'Sent', icon: SendHorizontal },
              { id: 'DRAFTS', label: 'Drafts', icon: FileEdit }
            ].map((tab) => {
              const IconComp = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewTab(tab.id)}
                  className={`range-btn flex-items-center gap-4 ${viewTab === tab.id ? 'active' : ''}`}
                >
                  <IconComp size={14} /> {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="dashboard-card">
        {loading ? (
          <div className="flex-center py-36">
            <RefreshCw className="animate-spin" size={24} color="#564468" />
            <span className="ml-10 font-semibold text-slate-600">Loading Communications...</span>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ticket / ID</th>
                  <th>Organization Name</th>
                  <th>Type / Subject</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {notifications.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-24 text-slate-500">
                      No notifications found in {viewTab} view.
                    </td>
                  </tr>
                ) : (
                  notifications.map((item) => (
                    <tr key={item.id}>
                      <td className="font-mono text-xs font-bold text-slate-700">{item.ticketNumber}</td>
                      <td className="font-semibold text-slate-800">{item.organizationName}</td>
                      <td>
                        <div className="flex-direction-column">
                          <span className="font-semibold text-slate-800 text-xs">{item.subject}</span>
                          <span className="text-slate-400 text-xs truncate max-w-xs">{item.description}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`status-pill ${item.status === 'OPEN' ? 'pending' : (item.status === 'CLOSED' ? 'approved' : 'requires_info')}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="text-slate-500 text-xs">{item.createdAt}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => setSelectedNotifDetail(item)}
                          className="btn-table-action"
                        >
                          View Message
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Send Notification Modal */}
      {showSendModal && (
        <div className="dev-otp-modal-backdrop animate-fade-in">
          <div className="dev-otp-modal-card" style={{ maxWidth: '540px', width: '90%' }}>
            <div className="dev-otp-header flex-between mb-16">
              <div className="flex-items-center gap-8 text-purple">
                <Send size={20} color="#564468" />
                <h3 className="card-sub-title mb-0" style={{ fontSize: '1.05rem' }}>Send Governance Notification</h3>
              </div>
              <button type="button" onClick={() => setShowSendModal(false)} className="icon-action-btn">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSendSubmit} className="space-y-12 text-xs">
              <div>
                <label className="text-slate-700 font-bold block mb-4">Target Organization Name:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tata Trust Educational Foundation"
                  value={targetOrg}
                  onChange={(e) => setTargetOrg(e.target.value)}
                  className="input-field-control w-full p-8 border border-slate-300 rounded"
                />
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-4">Notification Subject:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Additional Document Request — FCRA Renewal"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="input-field-control w-full p-8 border border-slate-300 rounded"
                />
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-4">Message Content:</label>
                <textarea
                  required
                  rows={4}
                  placeholder="State clarification or official notice..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="input-field-control w-full p-8 border border-slate-300 rounded"
                />
              </div>

              <div className="flex-end gap-12 pt-8">
                <button type="button" onClick={() => setShowSendModal(false)} className="btn-secondary-sm">
                  Cancel
                </button>
                <button type="submit" disabled={sendLoading} className="btn-send-email-otp" style={{ height: '38px', fontSize: '12px' }}>
                  {sendLoading ? 'Sending...' : 'Dispatch Notification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Viewer Modal */}
      {selectedNotifDetail && (
        <div className="dev-otp-modal-backdrop animate-fade-in">
          <div className="dev-otp-modal-card" style={{ maxWidth: '540px', width: '90%' }}>
            <div className="dev-otp-header flex-between mb-16">
              <span className="font-bold text-slate-800 text-sm">Ticket {selectedNotifDetail.ticketNumber}</span>
              <button type="button" onClick={() => setSelectedNotifDetail(null)} className="icon-action-btn">
                <X size={18} />
              </button>
            </div>

            <div className="p-14 bg-slate-50 border border-slate-200 rounded mb-16 text-xs">
              <span className="font-bold text-slate-800 text-sm block mb-4">{selectedNotifDetail.subject}</span>
              <span className="text-slate-500 block mb-8">Organization: <strong>{selectedNotifDetail.organizationName}</strong></span>
              <p className="text-slate-700 mb-12">{selectedNotifDetail.description}</p>
              {selectedNotifDetail.governanceResponse && (
                <div className="p-10 bg-purple-50 border border-purple-200 rounded text-purple-900">
                  <strong>Governance Response:</strong> {selectedNotifDetail.governanceResponse}
                </div>
              )}
            </div>

            <div className="flex-end">
              <button type="button" onClick={() => setSelectedNotifDetail(null)} className="btn-secondary-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationNotifications;
