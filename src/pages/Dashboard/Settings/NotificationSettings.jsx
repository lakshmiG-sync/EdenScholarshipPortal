import React, { useState } from 'react';
import SettingsNav from '../../../components/dashboard/SettingsNav';
import './AccountSettings.css';

const NotificationSettings = () => {
  const [toggles, setToggles] = useState({
    scholarshipMatches: true,
    applicationUpdates: true,
    docVerification: true,
    messages: true,
    deadlineReminders: true,
    marketingEmails: false,
    allowAI: true,
    allowMatching: true,
    allowAnalytics: false
  });

  const [delivery, setDelivery] = useState({
    email: true,
    sms: true,
    inApp: true,
    whatsapp: false
  });

  const [frequency, setFrequency] = useState('daily');
  const [visibility, setVisibility] = useState('providers');
  const [saved, setSaved] = useState(false);

  const handleToggle = (key) => {
    setToggles({ ...toggles, [key]: !toggles[key] });
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="settings-page-wrapper animate-fade-in">
      <div className="settings-header">
        <h1 className="settings-title">Notification Settings</h1>
        <p className="settings-subtitle">Manage how you receive updates and privacy controls</p>
      </div>

      <div className="settings-layout-grid">
        <SettingsNav />

        <div className="settings-content-card">
          <h2 className="settings-card-title">Notification Preference</h2>

          {saved && (
            <div className="auth-success-alert mb-16">
              Notification preferences updated successfully!
            </div>
          )}

          <div className="settings-bottom-grid">
            {/* Left Column Toggles */}
            <div className="info-block-card">
              <h3 className="block-title">Email & Push Notifications</h3>

              <div className="toggle-row-item">
                <div>
                  <strong>Scholarship Matches</strong>
                  <span>Get notified about new matching scholarships</span>
                </div>
                <input
                  type="checkbox"
                  checked={toggles.scholarshipMatches}
                  onChange={() => handleToggle('scholarshipMatches')}
                  className="toggle-switch"
                />
              </div>

              <div className="toggle-row-item">
                <div>
                  <strong>Application Updates</strong>
                  <span>Updates about your application status</span>
                </div>
                <input
                  type="checkbox"
                  checked={toggles.applicationUpdates}
                  onChange={() => handleToggle('applicationUpdates')}
                  className="toggle-switch"
                />
              </div>

              <div className="toggle-row-item">
                <div>
                  <strong>Document Verification</strong>
                  <span>Notification about document verification</span>
                </div>
                <input
                  type="checkbox"
                  checked={toggles.docVerification}
                  onChange={() => handleToggle('docVerification')}
                  className="toggle-switch"
                />
              </div>

              <div className="toggle-row-item">
                <div>
                  <strong>Deadline Reminders</strong>
                  <span>Reminder for upcoming deadlines</span>
                </div>
                <input
                  type="checkbox"
                  checked={toggles.deadlineReminders}
                  onChange={() => handleToggle('deadlineReminders')}
                  className="toggle-switch"
                />
              </div>
            </div>

            {/* Right Column Visibility & Delivery */}
            <div className="info-block-card">
              <h3 className="block-title">Profile Visibility</h3>
              <div className="radio-list-group mb-16">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="vis"
                    value="only_me"
                    checked={visibility === 'only_me'}
                    onChange={() => setVisibility('only_me')}
                  />
                  <span>Only me (Your profile is private)</span>
                </label>

                <label className="radio-option">
                  <input
                    type="radio"
                    name="vis"
                    value="providers"
                    checked={visibility === 'providers'}
                    onChange={() => setVisibility('providers')}
                  />
                  <span>Scholarship providers (Visible to scholarship providers only)</span>
                </label>

                <label className="radio-option">
                  <input
                    type="radio"
                    name="vis"
                    value="public"
                    checked={visibility === 'public'}
                    onChange={() => setVisibility('public')}
                  />
                  <span>Public Profile (Visible to every one)</span>
                </label>
              </div>

              <h3 className="block-title mt-24">Notification Frequency</h3>
              <div className="radio-list-group">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="freq"
                    value="instant"
                    checked={frequency === 'instant'}
                    onChange={() => setFrequency('instant')}
                  />
                  <span>Instant</span>
                </label>

                <label className="radio-option">
                  <input
                    type="radio"
                    name="freq"
                    value="daily"
                    checked={frequency === 'daily'}
                    onChange={() => setFrequency('daily')}
                  />
                  <span>Daily summary</span>
                </label>

                <label className="radio-option">
                  <input
                    type="radio"
                    name="freq"
                    value="weekly"
                    checked={frequency === 'weekly'}
                    onChange={() => setFrequency('weekly')}
                  />
                  <span>Weekly Summary</span>
                </label>
              </div>
            </div>
          </div>

          <div className="settings-actions-right">
            <button onClick={handleSave} className="btn-save-settings">
              Save Preferences
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;
