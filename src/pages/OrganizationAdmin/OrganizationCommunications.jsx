import React, { useState, useEffect } from 'react';
import {
  MessageSquare, Search, Filter, RefreshCw, Send, CheckCircle2, AlertCircle, ArrowUpRight, X, User, MessageCircle
} from 'lucide-react';
import organizationAdminService from '../../services/organizationAdminService';

const OrganizationCommunications = () => {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [issues, setIssues] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Response Modal State
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [responseMsg, setResponseMsg] = useState('');
  const [actionType, setActionType] = useState('REPLY'); // REPLY, CLOSE, ESCALATE

  useEffect(() => {
    fetchCommunications();
  }, [search, statusFilter]);

  const fetchCommunications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await organizationAdminService.getCommunications(search, statusFilter);
      setIssues(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch Organization Communications.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenRespondModal = (issue, defaultAction = 'REPLY') => {
    setSelectedIssue(issue);
    setActionType(defaultAction);
    setResponseMsg(issue.governanceResponse || '');
  };

  const handleRespondSubmit = async (e) => {
    e.preventDefault();
    if (!responseMsg.trim()) {
      alert('Please enter a response message.');
      return;
    }
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await organizationAdminService.respondToIssue(selectedIssue.id, actionType, responseMsg.trim());
      setSuccess(`Governance response recorded for Ticket ${selectedIssue.ticketNumber}. Action: ${actionType}. Audit log created.`);
      setSelectedIssue(null);
      setResponseMsg('');
      fetchCommunications();
    } catch (err) {
      setError(err.message || 'Failed to record response.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="org-communications-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Organization Communications Center</h1>
          <p className="page-subtitle">Manage organization verification, document, scholarship, and account inquiry tickets.</p>
        </div>
        <button onClick={fetchCommunications} className="btn-secondary-sm flex-items-center gap-6">
          <RefreshCw size={14} /> Refresh Inbox
        </button>
      </div>

      {success && <div className="auth-success-alert mb-16">{success}</div>}
      {error && <div className="auth-error-alert mb-16">{error}</div>}

      {/* Controls Bar: Search & Filter Pills */}
      <div className="dashboard-card mb-24">
        <div className="flex-between flex-wrap gap-16">
          <div className="input-field-wrapper flex-1" style={{ maxWidth: '400px' }}>
            <Search className="input-field-icon" size={18} />
            <input
              type="text"
              placeholder="Search by org name, ticket #, subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field-control"
              style={{ height: '42px', paddingLeft: '40px' }}
            />
          </div>

          <div className="flex-items-center gap-8">
            <Filter size={16} color="#64748b" />
            <span className="text-xs font-semibold text-slate-600">Ticket Status:</span>
            {['ALL', 'OPEN', 'IN_PROGRESS', 'CLOSED'].map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setStatusFilter(filter)}
                className={`range-btn ${statusFilter === filter ? 'active' : ''}`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Inbox Tickets Card */}
      <div className="dashboard-card">
        {loading ? (
          <div className="flex-center py-36">
            <RefreshCw className="animate-spin" size={24} color="#564468" />
            <span className="ml-10 font-semibold text-slate-600">Loading Inbox...</span>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ticket #</th>
                  <th>Organization Name</th>
                  <th>Category</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Created Date</th>
                  <th>Governance Actions</th>
                </tr>
              </thead>
              <tbody>
                {issues.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-24 text-slate-500">
                      No communication tickets matching search criteria.
                    </td>
                  </tr>
                ) : (
                  issues.map((issue) => (
                    <tr key={issue.id}>
                      <td className="font-mono text-xs font-bold text-slate-700">{issue.ticketNumber}</td>
                      <td className="font-semibold text-slate-800">{issue.organizationName}</td>
                      <td>
                        <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-8 py-2 rounded border border-slate-200">
                          {issue.category?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="text-slate-700 font-medium max-w-xs truncate">{issue.subject}</td>
                      <td>
                        <span className={`status-pill ${issue.status === 'OPEN' ? 'pending' : (issue.status === 'IN_PROGRESS' ? 'requires_info' : 'approved')}`}>
                          {issue.status}
                        </span>
                      </td>
                      <td className="text-slate-500 text-xs">{issue.createdAt}</td>
                      <td>
                        <div className="flex-items-center gap-6">
                          <button
                            type="button"
                            onClick={() => handleOpenRespondModal(issue, 'REPLY')}
                            className="btn-table-action flex-items-center gap-4"
                          >
                            <MessageCircle size={14} /> Reply
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenRespondModal(issue, 'CLOSE')}
                            className="btn-table-action flex-items-center gap-4 text-green-700"
                          >
                            <CheckCircle2 size={14} /> Close
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenRespondModal(issue, 'ESCALATE')}
                            className="btn-table-action flex-items-center gap-4 text-amber-700"
                          >
                            <ArrowUpRight size={14} /> Escalate
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Governance Response Modal */}
      {selectedIssue && (
        <div className="dev-otp-modal-backdrop animate-fade-in">
          <div className="dev-otp-modal-card" style={{ maxWidth: '580px', width: '90%' }}>
            <div className="dev-otp-header flex-between mb-16">
              <div className="flex-items-center gap-8 text-purple">
                <MessageSquare size={20} color="#564468" />
                <h3 className="card-sub-title mb-0" style={{ fontSize: '1.05rem' }}>Governance Action: {selectedIssue.ticketNumber}</h3>
              </div>
              <button type="button" onClick={() => setSelectedIssue(null)} className="icon-action-btn">
                <X size={18} />
              </button>
            </div>

            <div className="p-14 bg-slate-50 border border-slate-200 rounded mb-16">
              <span className="font-bold text-slate-800 text-sm block mb-4">{selectedIssue.subject}</span>
              <p className="text-xs text-slate-600 mb-8">{selectedIssue.description}</p>
              <span className="text-xs text-slate-500">From: <strong>{selectedIssue.organizationName}</strong></span>
            </div>

            <form onSubmit={handleRespondSubmit}>
              <div className="mb-14">
                <label className="input-label mb-6 block text-xs font-bold text-slate-700">Action Type:</label>
                <div className="flex-items-center gap-12">
                  {['REPLY', 'CLOSE', 'ESCALATE'].map((act) => (
                    <label key={act} className="flex-items-center gap-6 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="actionType"
                        value={act}
                        checked={actionType === act}
                        onChange={(e) => setActionType(e.target.value)}
                      />
                      {act}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-16">
                <label className="input-label mb-6 block text-xs font-bold text-slate-700">Governance Response / Action Notes:</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Type official governance response to organization..."
                  value={responseMsg}
                  onChange={(e) => setResponseMsg(e.target.value)}
                  className="input-field-control w-full p-10 text-xs border border-slate-300 rounded"
                />
              </div>

              <div className="flex-end gap-12">
                <button type="button" onClick={() => setSelectedIssue(null)} className="btn-secondary-sm">
                  Cancel
                </button>
                <button type="submit" disabled={actionLoading} className="btn-send-email-otp" style={{ height: '40px' }}>
                  {actionLoading ? 'Saving...' : 'Submit Governance Response'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationCommunications;
