import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SettingsNav from '../../../components/dashboard/SettingsNav';
import InputField from '../../../components/InputField';
import { Edit2, ShieldCheck, Download, Trash2, Camera } from 'lucide-react';
import './AccountSettings.css';

const ProfileSettings = () => {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: 'Amina',
    email: 'amina23@gmail.com',
    mobile: '+91 92839 02456',
    dob: '2006-08-07',
    gender: 'Female',
    location: 'Salem, TamilNadu, India'
  });

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="settings-page-wrapper animate-fade-in">
      <div className="settings-header">
        <h1 className="settings-title">Settings</h1>
        <p className="settings-subtitle">Manage your personal information and profile details</p>
      </div>

      <div className="settings-layout-grid">
        <SettingsNav />

        <div className="settings-content-card">
          <div className="flex-between mb-16">
            <h2 className="settings-card-title">Profile Settings</h2>
            <button onClick={() => setEditing(!editing)} className="btn-edit-profile-action">
              <Edit2 size={14} /> {editing ? 'Cancel' : 'Edit profile'}
            </button>
          </div>

          {saved && (
            <div className="auth-success-alert mb-16">
              Profile information updated successfully!
            </div>
          )}

          {editing ? (
            <div className="settings-form-grid">
              <InputField
                label="Full Name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
              <InputField
                label="Email Address"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <InputField
                label="Mobile Number"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              />
              <InputField
                label="Date of Birth"
                type="date"
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
              />
              <InputField
                label="Gender"
                type="select"
                options={['Female', 'Male', 'Other']}
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              />
              <InputField
                label="Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
              <div className="settings-actions-right" style={{ gridColumn: 'span 2' }}>
                <button onClick={handleSave} className="btn-save-settings">Save Profile</button>
              </div>
            </div>
          ) : (
            <div className="profile-details-display">
              <div className="profile-display-avatar-row">
                <div className="profile-avatar-wrapper">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                    alt="Amina"
                    className="profile-hero-avatar"
                  />
                  <button className="btn-camera-edit"><Camera size={14} /></button>
                </div>
              </div>

              <div className="display-fields-grid">
                <div className="display-field-item">
                  <span>Full Name</span>
                  <strong>{formData.fullName}</strong>
                </div>

                <div className="display-field-item">
                  <span>Email Address</span>
                  <div className="val-verified-row">
                    <strong>{formData.email}</strong>
                    <span className="verified-pill">Verified</span>
                  </div>
                </div>

                <div className="display-field-item">
                  <span>Mobile Number</span>
                  <div className="val-verified-row">
                    <strong>{formData.mobile}</strong>
                    <span className="verified-pill">Verified</span>
                  </div>
                </div>

                <div className="display-field-item">
                  <span>Date of Birth</span>
                  <strong>07 August 2006</strong>
                </div>

                <div className="display-field-item">
                  <span>Gender</span>
                  <strong>{formData.gender}</strong>
                </div>

                <div className="display-field-item">
                  <span>Location</span>
                  <strong>{formData.location}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Account Security & Quick Actions */}
          <div className="settings-bottom-grid mt-24">
            <div className="info-block-card">
              <h3 className="block-title">Account Security</h3>
              <div className="block-row">
                <span>Password</span>
                <button onClick={() => navigate('/dashboard/settings/security')} className="btn-edit-link">Change</button>
              </div>
              <div className="block-row">
                <span>Two Factor Authentication</span>
                <span className="status-pill completed">Enabled</span>
              </div>
              <div className="block-row">
                <span>Active Sessions</span>
                <span>3 active sessions</span>
              </div>
            </div>

            <div className="info-block-card">
              <h3 className="block-title">Quick Actions</h3>
              <button className="quick-action-btn">
                <Download size={16} /> Download My Data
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

export default ProfileSettings;
