import React from 'react';
import { Download, CreditCard, Clock, CheckCircle2, AlertTriangle, FileText } from 'lucide-react';
import './AdminDisbursements.css';

const AdminDisbursements = () => {
  return (
    <div className="admin-disbursements-page animate-fade-in">
      <div className="comm-subpage-header">
        <div>
          <h1 className="comm-subpage-title">Disbursements Monitoring</h1>
          <p className="comm-subpage-subtitle">Track system-wide scholarship payments, fund allocations, and failed transaction resolution.</p>
        </div>
        <div className="header-actions-group">
          <button onClick={() => alert('Exporting platform payment dataset...')} className="btn-export-data"><Download size={16} /> Export CSV</button>
        </div>
      </div>

      {/* 3 Summary Cards */}
      <div className="award-stats-grid">
        <div className="award-stat-card">
          <span className="stat-card-title">TOTAL PLATFORM FUNDS</span>
          <strong className="stat-big-num">₹2,48,75,000</strong>
          <small className="text-purple">+16.3% from last month</small>
        </div>

        <div className="award-stat-card">
          <span className="stat-card-title">COMPLETED PAYMENTS</span>
          <strong className="stat-big-num">₹1,95,00,000</strong>
          <small className="text-green">78% of total funds</small>
        </div>

        <div className="award-stat-card">
          <span className="stat-card-title">PENDING / FAILED</span>
          <strong className="stat-big-num">₹53,75,000</strong>
          <small className="text-red">Requires action</small>
        </div>
      </div>
    </div>
  );
};

export default AdminDisbursements;
