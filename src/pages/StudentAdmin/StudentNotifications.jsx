import React, { useState, useEffect } from 'react';
import {
  Bell, Search, Filter, Send, Plus, RefreshCw, Mail, CheckCircle2, Clock, X, MessageSquare
} from 'lucide-react';
import studentAdminService from '../../services/studentAdminService';

const StudentNotifications = () => {
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [view, setView] = useState('ALL');
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Send Notification Modal
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendName, setSendName] = useState('');
  const [sendEmail, setSendEmail] = useState('');
  const [sendSubject, setSendSubject] = useState('');
  const [sendMessage, setSendMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, [query, view]);

  const fetchNotifications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentAdminService.getNotifications(query, view);
      setNotifications(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch Student Notifications.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendSubmit = async (e) => {
    e.preventDefault();
    if (!sendEmail || !sendSubject || !sendMessage) {
      alert('Please complete all required fields.');
      return;
    }
    setSending(true);
    setError('');
    setSuccess('');
    try {
      await studentAdminService.sendNotification({
        studentName: sendName || 'Student Scholar',
        studentEmail: sendEmail,
        subject: sendSubject,
        message: sendMessage
      });
      setSuccess(`Notification successfully dispatched to student "${sendEmail}" and audit log created!`);
      setShowSendModal(false);
      setSendName('');
      setSendEmail('');
      setSendSubject('');
      setSendMessage('');
      fetchNotifications();
    } catch (err) {
      setError(err.message || 'Failed to send student notification.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="student-notifications-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Student Communications Hub</h1>
          <p className="page-subtitle">Dispatch student verification alerts, Aadhaar requests, and compliance notifications.</p>
        </div>
        <div className="flex-items-center gap-10">
          <button type="button" onClick={() => setShowSendModal(true)} className="btn-primary flex-items-center gap-6" style={{ height: '36px', fontSize: '13px' }}>
            <Plus size={15} /> Send Student Alert
          </button>
          <button type="button" onClick={fetchNotifications} className="btn-secondary-sm flex-items-center gap-6">
            <RefreshCw size={14} /> Refresh Inbox
          </button>
        </div>
      </div>

      {success && <div className="auth-success-alert mb-16">{success}</div>}
      {error && <div className="auth-error-alert mb-16">{error}</div>}

      {/* Controls Bar */}
      <div className="dashboard-card mb-24">
        <div className="flex-between flex-wrap gap-16">
          <div className="input-field-wrapper flex-1" style={{ maxWidth: '400px' }}>
            <Search className="input-field-icon" size={18} />
            <input
              type="text"
              placeholder="Search student, subject, ticket number..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input-field-control"
            />
          </div>

          <div className="flex-items-center gap-8">
            <Filter size={16} color="#64748b" />
            <span className="text-xs font-semibold text-slate-600">View:</span>
            {['ALL', 'INBOX', 'SENT', 'DRAFTS'].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`range-btn ${view === v ? 'active' : ''}`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="dashboard-card">
        {loading ? (
          <div className="flex-center py-36">
            <RefreshCw className="animate-spin" size={24} color="#564468" />
            <span className="ml-10 font-semibold text-slate-600">Loading Student Communications...</span>
          </div>
        ) : (
          <div className="space-y-12">
            {notifications.length === 0 ? (
              <div className="text-center py-32 text-slate-500">
                No notifications found.
              </div>
            ) : (
              notifications.map((notif) => (
                <div key={notif.id} className="p-16 border border-slate-200 rounded-lg bg-white flex-between">
                  <div className="space-y-4">
                    <div className="flex-items-center gap-8">
                      <span className="font-mono font-bold text-xs text-purple">{notif.ticketNumber}</span>
                      <span className="font-bold text-slate-800 text-sm">{notif.subject}</span>
                      <span className="status-pill approved">{notif.category}</span>
                    </div>
                    <p className="text-xs text-slate-600">{notif.message}</p>
                    <div className="flex-items-center gap-12 text-xs text-slate-400">
                      <span>Student: <strong>{notif.studentName}</strong></span>
                      <span>•</span>
                      <span>Dispatched: {notif.createdAt}</span>
                    </div>
                  </div>
                  <span className="status-pill approved">{notif.status}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Send Alert Modal */}
      {showSendModal && (
        <div className="dev-otp-modal-backdrop animate-fade-in">
          <div className="dev-otp-modal-card" style={{ maxWidth: '520px' }}>
            <div className="dev-otp-header flex-between mb-16">
              <h3 className="card-sub-title mb-0 text-purple">Send Student Governance Alert</h3>
              <button type="button" onClick={() => setShowSendModal(false)} className="icon-action-btn">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSendSubmit} className="space-y-12 text-xs">
              <div>
                <label className="text-slate-700 font-semibold block mb-4">Student Name</label>
                <input
                  type="text"
                  placeholder="e.g. Rohan Sharma"
                  value={sendName}
                  onChange={(e) => setSendName(e.target.value)}
                  className="input-field-control w-full p-8"
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-4">Student Email Address</label>
                <input
                  type="email"
                  placeholder="student@gmail.com"
                  value={sendEmail}
                  onChange={(e) => setSendEmail(e.target.value)}
                  className="input-field-control w-full p-8"
                  required
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-4">Subject</label>
                <input
                  type="text"
                  placeholder="e.g. Action Required: Aadhaar Document Verification"
                  value={sendSubject}
                  onChange={(e) => setSendSubject(e.target.value)}
                  className="input-field-control w-full p-8"
                  required
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-4">Message Content</label>
                <textarea
                  rows="4"
                  placeholder="Write official student governance alert message..."
                  value={sendMessage}
                  onChange={(e) => setSendMessage(e.target.value)}
                  className="input-field-control w-full p-8"
                  style={{ height: 'auto' }}
                  required
                ></textarea>
              </div>

              <div className="flex-end gap-8 pt-8 border-t border-slate-200">
                <button type="button" onClick={() => setShowSendModal(false)} className="btn-secondary-sm">
                  Cancel
                </button>
                <button type="submit" disabled={sending} className="btn-primary-sm flex-items-center gap-6">
                  <Send size={14} /> Send Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentNotifications;
