import React, { useState } from 'react';
import SettingsNav from '../../../components/dashboard/SettingsNav';
import InputField from '../../../components/InputField';
import { Sun, Moon, Monitor, Download, Trash2, CheckCircle2 } from 'lucide-react';
import './AccountSettings.css';

const AccountSettings = () => {
  const [prefs, setPrefs] = useState({
    username: 'amina_2006',
    language: 'English',
    timezone: 'India (GMT+5:30)',
    theme: 'light',
    dateFormat: 'DD/MM/YYYY'
  });

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="settings-page-wrapper animate-fade-in">
      <div className="settings-header">
        <h1 className="settings-title">Account Settings</h1>
        <p className="settings-subtitle">Manage your account preferences</p>
      </div>

      <div className="settings-layout-grid">
        {/* Left Sub Nav */}
        <SettingsNav />

        {/* Right Main Content */}
        <div className="settings-content-card">
          <h2 className="settings-card-title">Account Preferences</h2>

          {saved && (
            <div className="auth-success-alert mb-16">
              Account preferences saved successfully!
            </div>
          )}

          <div className="settings-form-grid">
            <InputField
              label="Username"
              value={prefs.username}
              onChange={(e) => setPrefs({ ...prefs, username: e.target.value })}
            />

            <InputField
              label="Language"
              type="select"
              options={['English', 'Hindi', 'Tamil', 'Spanish', 'French']}
              value={prefs.language}
              onChange={(e) => setPrefs({ ...prefs, language: e.target.value })}
            />

            <InputField
              label="Time Zone"
              type="select"
              options={['India (GMT+5:30)', 'US Eastern (GMT-5)', 'UK GMT+0', 'Singapore (GMT+8)']}
              value={prefs.timezone}
              onChange={(e) => setPrefs({ ...prefs, timezone: e.target.value })}
            />

            <div className="input-group-field">
              <label className="input-label">Preferred Theme</label>
              <div className="theme-pills-row">
                <button
                  onClick={() => setPrefs({ ...prefs, theme: 'light' })}
                  className={`theme-pill ${prefs.theme === 'light' ? 'selected' : ''}`}
                >
                  <Sun size={16} /> Light
                </button>
                <button
                  onClick={() => setPrefs({ ...prefs, theme: 'dark' })}
                  className={`theme-pill ${prefs.theme === 'dark' ? 'selected' : ''}`}
                >
                  <Moon size={16} /> Dark
                </button>
                <button
                  onClick={() => setPrefs({ ...prefs, theme: 'system' })}
                  className={`theme-pill ${prefs.theme === 'system' ? 'selected' : ''}`}
                >
                  <Monitor size={16} /> System
                </button>
              </div>
            </div>

            <InputField
              label="Date Format"
              type="select"
              options={['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']}
              value={prefs.dateFormat}
              onChange={(e) => setPrefs({ ...prefs, dateFormat: e.target.value })}
            />
          </div>

          <div className="settings-actions-right">
            <button onClick={handleSave} className="btn-save-settings">
              Save changes
            </button>
          </div>

          {/* Account Status & Quick Actions */}
          <div className="settings-bottom-grid mt-24">
            <div className="info-block-card">
              <h3 className="block-title">Account Status</h3>
              <div className="block-row">
                <span>Account Type</span>
                <span className="status-pill completed">Student</span>
              </div>
              <div className="block-row">
                <span>Member Since</span>
                <strong>Jan 2025</strong>
              </div>
              <div className="block-row">
                <span>Account Status</span>
                <span className="status-pill completed"><CheckCircle2 size={12} /> Verified</span>
              </div>
            </div>

            <div className="info-block-card">
              <h3 className="block-title">Quick Actions</h3>
              <button className="quick-action-btn">
                <Download size={16} /> Export Profile Data
              </button>
              <button className="quick-action-btn">
                <Download size={16} /> Download Application History
              </button>
              <button className="quick-action-btn danger">
                <Trash2 size={16} /> Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSettings;
