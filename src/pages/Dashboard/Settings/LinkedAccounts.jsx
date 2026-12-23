import React, { useState } from 'react';
import SettingsNav from '../../../components/dashboard/SettingsNav';
import { CheckCircle2, ShieldCheck, RefreshCw } from 'lucide-react';
import './AccountSettings.css';

const LinkedAccounts = () => {
  const [accounts, setAccounts] = useState({
    google: { connected: true, email: 'amina@gmail.com' },
    microsoft: { connected: false, email: '' },
    apple: { connected: false, email: '' },
    linkedin: { connected: true, email: 'amina_linkedin' }
  });

  const toggleConnect = (key) => {
    setAccounts({
      ...accounts,
      [key]: { ...accounts[key], connected: !accounts[key].connected }
    });
  };

  return (
    <div className="settings-page-wrapper animate-fade-in">
      <div className="settings-header">
        <h1 className="settings-title">Linked Accounts</h1>
        <p className="settings-subtitle">Connect services for faster login and easy access</p>
      </div>

      <div className="settings-layout-grid">
        <SettingsNav />

        <div className="settings-content-card">
          <h2 className="settings-card-title">Connected Accounts</h2>

          <div className="connected-accounts-list mb-24">
            {/* Google */}
            <div className="linked-account-item">
              <div className="acc-logo-name">
                <svg className="google-icon" viewBox="0 0 24 24" width="24" height="24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <div>
                  <strong>Google</strong>
                  <span>{accounts.google.email || 'Not Connected'}</span>
                </div>
              </div>
              <div className="acc-action-col">
                <span className={`status-pill ${accounts.google.connected ? 'completed' : 'pending'}`}>
                  {accounts.google.connected ? 'Connected' : 'Not Connected'}
                </span>
                <button
                  onClick={() => toggleConnect('google')}
                  className={`btn-toggle-connect ${accounts.google.connected ? 'disconnect' : 'connect'}`}
                >
                  {accounts.google.connected ? 'Disconnect' : 'Connect'}
                </button>
              </div>
            </div>

            {/* Microsoft */}
            <div className="linked-account-item">
              <div className="acc-logo-name">
                <span className="dummy-icon ms">MS</span>
                <div>
                  <strong>Microsoft</strong>
                  <span>{accounts.microsoft.email || 'Not Connected'}</span>
                </div>
              </div>
              <div className="acc-action-col">
                <span className={`status-pill ${accounts.microsoft.connected ? 'completed' : 'pending'}`}>
                  {accounts.microsoft.connected ? 'Connected' : 'Not Connected'}
                </span>
                <button
                  onClick={() => toggleConnect('microsoft')}
                  className={`btn-toggle-connect ${accounts.microsoft.connected ? 'disconnect' : 'connect'}`}
                >
                  {accounts.microsoft.connected ? 'Disconnect' : 'Connect'}
                </button>
              </div>
            </div>

            {/* LinkedIn */}
            <div className="linked-account-item">
              <div className="acc-logo-name">
                <span className="dummy-icon in">in</span>
                <div>
                  <strong>LinkedIn</strong>
                  <span>{accounts.linkedin.email || 'Not Connected'}</span>
                </div>
              </div>
              <div className="acc-action-col">
                <span className={`status-pill ${accounts.linkedin.connected ? 'completed' : 'pending'}`}>
                  {accounts.linkedin.connected ? 'Connected' : 'Not Connected'}
                </span>
                <button
                  onClick={() => toggleConnect('linkedin')}
                  className={`btn-toggle-connect ${accounts.linkedin.connected ? 'disconnect' : 'connect'}`}
                >
                  {accounts.linkedin.connected ? 'Disconnect' : 'Connect'}
                </button>
              </div>
            </div>
          </div>

          {/* Benefits Box */}
          <div className="settings-bottom-grid">
            <div className="info-block-card">
              <h3 className="block-title">Benefits of Linking Accounts</h3>
              <ul className="benefits-list">
                <li><CheckCircle2 size={16} color="#2E7D32" /> Faster and easier login</li>
                <li><CheckCircle2 size={16} color="#2E7D32" /> Secure account recovery</li>
                <li><CheckCircle2 size={16} color="#2E7D32" /> Sync your profile information</li>
                <li><CheckCircle2 size={16} color="#2E7D32" /> Better scholarship recommendations</li>
              </ul>
            </div>

            <div className="info-block-card purple-box">
              <ShieldCheck size={32} color="#564468" />
              <h3 className="block-title mt-12">Important</h3>
              <p className="important-text">
                We never post on your behalf or share your data without your permission.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinkedAccounts;
