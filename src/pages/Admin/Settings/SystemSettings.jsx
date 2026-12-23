import React, { useState } from 'react';
import AdminSettingsNav from '../../../components/admin/AdminSettingsNav';
import InputField from '../../../components/InputField';
import './SystemSettings.css';

const SystemSettings = () => {
  const [formData, setFormData] = useState({
    platformName: 'EDEN Scholarship Platform',
    supportEmail: 'support@eden.gov',
    platformPhone: '+1 800-555-0199',
    platformAddress: 'EDEN HQ, New Delhi, India',
    timezone: '(UTC+05:30) Asia/Kolkata'
  });

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="settings-page-wrapper animate-fade-in">
      <div className="settings-header">
        <h1 className="settings-title">System Settings</h1>
        <p className="settings-subtitle">Configure platform settings and preferences.</p>
      </div>

      <div className="settings-layout-grid">
        <AdminSettingsNav />

        <div className="settings-content-card">
          <h2 className="settings-card-title">General Settings</h2>

          {saved && (
            <div className="auth-success-alert mb-16">
              System configuration saved successfully!
            </div>
          )}

          <div className="settings-form-grid single-col-form">
            <InputField
              label="Platform Name"
              value={formData.platformName}
              onChange={(e) => setFormData({ ...formData, platformName: e.target.value })}
            />
            <InputField
              label="Support Email"
              type="email"
              value={formData.supportEmail}
              onChange={(e) => setFormData({ ...formData, supportEmail: e.target.value })}
            />
            <InputField
              label="Platform Phone"
              value={formData.platformPhone}
              onChange={(e) => setFormData({ ...formData, platformPhone: e.target.value })}
            />
            <InputField
              label="Platform Address"
              value={formData.platformAddress}
              onChange={(e) => setFormData({ ...formData, platformAddress: e.target.value })}
            />
            <InputField
              label="Time Zone"
              type="select"
              options={['(UTC+05:30) Asia/Kolkata', '(UTC-05:00) US Eastern', '(UTC+00:00) London GMT']}
              value={formData.timezone}
              onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
            />
          </div>

          <div className="settings-actions-right mt-24">
            <button onClick={handleSave} className="btn-save-settings" style={{ background: '#3B2C4A' }}>
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemSettings;
