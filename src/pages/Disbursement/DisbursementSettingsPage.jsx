import React from 'react';
import { Settings, ShieldCheck, Lock, Bell } from 'lucide-react';
import './DisbursementDashboard.css';

const DisbursementSettingsPage = () => {
  return (
    <div className="disbursement-dashboard-root">
      
      {/* HEADER BANNER */}
      <div className="disbursement-header-card">
        <div className="disbursement-header-left">
          <div className="header-icon-box">
            <Settings size={24} />
          </div>
          <div>
            <h1 className="disbursement-header-title">Officer Account Settings</h1>
            <p className="disbursement-header-sub">Configure notification preferences and security settings</p>
          </div>
        </div>
      </div>

      {/* SECURITY SETTINGS CARD */}
      <div className="disbursement-card">
        <div className="card-title-row">
          <h3 className="card-title">
            <Lock size={18} color="#2D1557" /> Security & Authentication Settings
          </h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', backgroundColor: '#FAF8F5', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0F172A' }}>Two-Factor Authentication (2FA)</div>
              <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Add an extra layer of security to your financial officer account</div>
            </div>
            <span className="badge-ready">✓ Enabled</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', backgroundColor: '#FAF8F5', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0F172A' }}>Payout Approval Email Notifications</div>
              <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Receive instant email alerts when new application payouts are ready</div>
            </div>
            <span className="badge-ready">✓ Active</span>
          </div>
        </div>
      </div>

    </div>
  );
};

export default DisbursementSettingsPage;
