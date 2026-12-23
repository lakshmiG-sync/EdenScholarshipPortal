import React, { useState } from 'react';
import { History, Search, RefreshCw, ShieldCheck, User } from 'lucide-react';
import './DisbursementDashboard.css';

const DisbursementAuditLogsPage = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const auditLogs = [
    { id: 104, action: 'BATCH_DISBURSEMENT_EXECUTE', actor: 'Aashiha Khan', role: 'TRANSACTION_MANAGER', detail: 'Executed payout batch #BATCH-2026-08A for 32 beneficiaries', time: '14 Aug 2026, 10:15 AM' },
    { id: 103, action: 'BANK_DETAILS_VERIFIED', actor: 'Aashiha Khan', role: 'TRANSACTION_MANAGER', detail: 'Approved bank details for application APP-2026-0148', time: '14 Aug 2026, 09:40 AM' },
    { id: 102, action: 'ACCOUNT_ACTIVATED', actor: 'Aashiha Khan', role: 'TRANSACTION_MANAGER', detail: 'Accepted invitation and activated Disbursement Manager profile', time: '13 Aug 2026, 06:14 PM' },
    { id: 101, action: 'MEMBER_INVITATION_SENT', actor: 'Organization Admin', role: 'ORGANIZATION_OWNER', detail: 'Disbursement Manager invitation sent to aashiha@example.com', time: '13 Aug 2026, 06:00 PM' }
  ];

  return (
    <div className="disbursement-dashboard-root">
      
      {/* HEADER BANNER */}
      <div className="disbursement-header-card">
        <div className="disbursement-header-left">
          <div className="header-icon-box">
            <History size={24} />
          </div>
          <div>
            <h1 className="disbursement-header-title">Disbursement Audit Trail</h1>
            <p className="disbursement-header-sub">Immutable security audit history of financial operations and disbursal actions</p>
          </div>
        </div>

        <div className="disbursement-header-actions">
          <button onClick={() => window.location.reload()} className="btn-disbursement-secondary">
            <RefreshCw size={16} /> Refresh Logs
          </button>
        </div>
      </div>

      {/* SEARCH AND CONTROLS */}
      <div className="disbursement-controls-card">
        <div className="disbursement-search-wrapper">
          <Search size={16} className="disbursement-search-icon" />
          <input
            type="text"
            placeholder="Search action, actor, or detail..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="disbursement-search-input"
          />
        </div>
      </div>

      {/* AUDIT TIMELINE TABLE */}
      <div className="disbursement-card">
        <div className="card-title-row">
          <h3 className="card-title">
            <ShieldCheck size={18} color="#2D1557" /> Financial Audit Feed
          </h3>
        </div>

        <div className="disbursement-table-container">
          <table className="disbursement-table">
            <thead>
              <tr>
                <th>Log ID</th>
                <th>Action Type</th>
                <th>Actor Email / Name</th>
                <th>Role</th>
                <th>Activity Description</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td style={{ fontWeight: 700, color: '#2D1557' }}>#{log.id}</td>
                  <td><span style={{ fontWeight: 700, color: '#0F172A', fontSize: '0.78rem' }}>{log.action}</span></td>
                  <td style={{ fontWeight: 600 }}>{log.actor}</td>
                  <td><span className="badge-ready">{log.role}</span></td>
                  <td style={{ color: '#334155' }}>{log.detail}</td>
                  <td style={{ color: '#64748B', fontSize: '0.78rem' }}>{log.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default DisbursementAuditLogsPage;
