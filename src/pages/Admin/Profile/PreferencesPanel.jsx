import React, { useState, useEffect } from 'react';
import { Sliders, Bell, Moon, Sun, Monitor, Save, CheckCircle2, AlertTriangle } from 'lucide-react';
import adminService from '../../../services/adminService';

const PreferencesPanel = ({ preferences, onSaveSuccess }) => {
  const [formData, setFormData] = useState(preferences || {
    theme: 'System Default',
    dashboardLayout: 'Default Landing Page',
    sidebarCollapsed: false,
    governanceAlerts: true,
    reviewAlerts: true,
    applicationAlerts: true,
    scholarshipAlerts: true,
    auditAlerts: true,
    securityAlerts: true,
    announcementAlerts: true,
    browserNotifications: true,
    dashboardNotifications: true,
    toastNotifications: true
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (preferences) {
      setFormData(preferences);
    }
  }, [preferences]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const updated = await adminService.updateAdminPreferences(formData);
      setFormData(updated);
      setSuccess(true);
      if (onSaveSuccess) onSaveSuccess(updated);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to update preferences:", err);
      setError(err.message || "Failed to save preferences.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="preferences-panel-wrapper">
      {error && (
        <div className="gov-alert-banner danger">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="gov-alert-banner success">
          <CheckCircle2 size={18} />
          <span>Admin preferences updated and persisted across sessions!</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>

        {/* Email Notification Alerts */}
        <div className="settings-section-box mt-20">
          <div className="section-title-row">
            <Bell size={18} className="section-icon" />
            <div>
              <h3>Email Notification Subscription Alerts</h3>
              <p>Configure which governance module events dispatch real-time email alerts.</p>
            </div>
          </div>

          <div className="toggle-list mt-16">
            <div className="toggle-item">
              <div>
                <span className="toggle-title">Governance & System Alerts</span>
                <span className="toggle-sub">Receive email alerts for system configuration updates and platform notifications.</span>
              </div>
              <label className="switch">
                <input 
                  type="checkbox"
                  checked={formData.governanceAlerts}
                  onChange={(e) => setFormData({ ...formData, governanceAlerts: e.target.checked })}
                />
                <span className="slider round"></span>
              </label>
            </div>

            <div className="toggle-item">
              <div>
                <span className="toggle-title">Organization Verification Review Alerts</span>
                <span className="toggle-sub">Alert when new philanthropy trusts submit verification documents.</span>
              </div>
              <label className="switch">
                <input 
                  type="checkbox"
                  checked={formData.reviewAlerts}
                  onChange={(e) => setFormData({ ...formData, reviewAlerts: e.target.checked })}
                />
                <span className="slider round"></span>
              </label>
            </div>

            <div className="toggle-item">
              <div>
                <span className="toggle-title">Scholarship Oversight Alerts</span>
                <span className="toggle-sub">Alert when new scholarship schemes are created or submitted for approval.</span>
              </div>
              <label className="switch">
                <input 
                  type="checkbox"
                  checked={formData.scholarshipAlerts}
                  onChange={(e) => setFormData({ ...formData, scholarshipAlerts: e.target.checked })}
                />
                <span className="slider round"></span>
              </label>
            </div>

            <div className="toggle-item">
              <div>
                <span className="toggle-title">Audit & Security Violation Alerts</span>
                <span className="toggle-sub">Receive high-priority alerts for failed login attempts or security events.</span>
              </div>
              <label className="switch">
                <input 
                  type="checkbox"
                  checked={formData.securityAlerts}
                  onChange={(e) => setFormData({ ...formData, securityAlerts: e.target.checked })}
                />
                <span className="slider round"></span>
              </label>
            </div>
          </div>
        </div>

        {/* In-App Notifications */}
        <div className="settings-section-box mt-20">
          <div className="section-title-row">
            <Sliders size={18} className="section-icon" />
            <div>
              <h3>In-App & Browser Channels</h3>
              <p>Toggle toast popups and browser desktop notifications.</p>
            </div>
          </div>

          <div className="toggle-list mt-16">
            <div className="toggle-item">
              <div>
                <span className="toggle-title">Browser Desktop Notifications</span>
                <span className="toggle-sub">Allow native OS desktop popups when platform alerts trigger.</span>
              </div>
              <label className="switch">
                <input 
                  type="checkbox"
                  checked={formData.browserNotifications}
                  onChange={(e) => setFormData({ ...formData, browserNotifications: e.target.checked })}
                />
                <span className="slider round"></span>
              </label>
            </div>

            <div className="toggle-item">
              <div>
                <span className="toggle-title">In-App Toast Popups</span>
                <span className="toggle-sub">Display floating notification banners inside the admin console.</span>
              </div>
              <label className="switch">
                <input 
                  type="checkbox"
                  checked={formData.toastNotifications}
                  onChange={(e) => setFormData({ ...formData, toastNotifications: e.target.checked })}
                />
                <span className="slider round"></span>
              </label>
            </div>
          </div>
        </div>

        <div className="form-actions-bar mt-24">
          <button type="submit" className="btn-save-settings" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving Preferences...' : 'Save Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PreferencesPanel;
