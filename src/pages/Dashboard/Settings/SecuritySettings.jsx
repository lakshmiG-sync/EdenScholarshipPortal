import React from 'react';
import SettingsNav from '../../../components/dashboard/SettingsNav';
import { ShieldCheck, KeyRound, Smartphone, Laptop, Clock, AlertTriangle } from 'lucide-react';
import './AccountSettings.css';

const SecuritySettings = () => {
  return (
    <div className="settings-page-wrapper animate-fade-in">
      <div className="settings-header">
        <h1 className="settings-title">Security Settings</h1>
        <p className="settings-subtitle">Manage password and account protection</p>
      </div>

      <div className="settings-layout-grid">
        <SettingsNav />

        <div className="settings-content-card">
          <div className="security-score-banner">
            <div className="score-circle-gauge">
              <strong>92%</strong>
            </div>
            <div>
              <h3>Strong Protection</h3>
              <p>Great! Your account is highly secure.</p>
            </div>
          </div>

          <div className="settings-bottom-grid mt-24">
            <div className="info-block-card">
              <h3 className="block-title">Security Credentials</h3>

              <div className="block-row">
                <div>
                  <strong>Password</strong>
                  <span>Last changed 5 days ago</span>
                </div>
                <button className="btn-edit-link">Change →</button>
              </div>

              <div className="block-row">
                <div>
                  <strong>Two Factor Authentication</strong>
                  <span>Added security to your account</span>
                </div>
                <span className="status-pill completed">Enabled</span>
              </div>

              <div className="block-row">
                <div>
                  <strong>Recovery Email</strong>
                  <span>amina.backup@gmail.com</span>
                </div>
                <button className="btn-edit-link">Update →</button>
              </div>
            </div>

            <div className="info-block-card">
              <h3 className="block-title">Active Sessions</h3>

              <div className="session-item-row">
                <Laptop size={20} color="#564468" />
                <div>
                  <strong>Windows PC</strong>
                  <span>Current Session</span>
                </div>
                <span className="current-device-pill">This device</span>
              </div>

              <div className="session-item-row">
                <Smartphone size={20} color="#7C6C8E" />
                <div>
                  <strong>Android Phone</strong>
                  <span>Last active: 2 hours ago</span>
                </div>
                <button className="btn-logout-device">Log out</button>
              </div>

              <div className="session-item-row">
                <Smartphone size={20} color="#7C6C8E" />
                <div>
                  <strong>iPad (Tablet)</strong>
                  <span>Last active: Yesterday</span>
                </div>
                <button className="btn-logout-device">Log out</button>
              </div>
            </div>
          </div>

          {/* Recent Security Activity Log */}
          <div className="info-block-card mt-24">
            <h3 className="block-title">Recent Security Activity</h3>
            <div className="activity-log-list">
              <div className="activity-log-item">
                <KeyRound size={16} color="#7C6C8E" />
                <span>Password Changed</span>
                <span className="log-time">2 days ago</span>
              </div>
              <div className="activity-log-item">
                <ShieldCheck size={16} color="#2E7D32" />
                <span>New Login from Windows PC</span>
                <span className="log-time">Today, 10:30 AM</span>
              </div>
              <div className="activity-log-item">
                <Clock size={16} color="#7C6C8E" />
                <span>Recovery Email Updated</span>
                <span className="log-time">5 days ago</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecuritySettings;
