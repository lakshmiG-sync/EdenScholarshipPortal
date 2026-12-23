import React from 'react';
import { Bell, ShieldAlert, Building2, Landmark, CheckCircle2, User } from 'lucide-react';
import '../AuditLogs/AuditLogs.css';

const AdminNotifications = () => {
  return (
    <div className="admin-notifications-page animate-fade-in">
      <div className="comm-subpage-header">
        <div>
          <h1 className="comm-subpage-title">Notifications & Alerts</h1>
          <p className="comm-subpage-subtitle">Real-time system notifications, security alerts, and verification requests.</p>
        </div>
      </div>

      <div className="settings-content-card">
        <div className="activity-log-list">
          <div className="activity-log-item">
            <Building2 size={20} color="#564468" />
            <div>
              <strong>New Organization Registration</strong>
              <p>Cambridge Education Board submitted registration details for verification.</p>
            </div>
            <span className="log-time">10 min ago</span>
          </div>

          <div className="activity-log-item">
            <Landmark size={20} color="#564468" />
            <div>
              <strong>New Scholarship Created</strong>
              <p>MIT published STEM Excellence Award 2026 program.</p>
            </div>
            <span className="log-time">25 min ago</span>
          </div>

          <div className="activity-log-item">
            <User size={20} color="#2E7D32" />
            <div>
              <strong>Verification Complete</strong>
              <p>Student Amina Khan document verification passed OCR scan.</p>
            </div>
            <span className="log-time">35 min ago</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminNotifications;
