import React, { useState, useEffect } from 'react';
import { 
  User, ShieldCheck, Camera, Edit, Mail, Phone, Calendar, Clock, Lock, 
  KeyRound, Sliders, Activity, Award, Radio, FileText, Eye, CheckCircle2, AlertTriangle, X, Save
} from 'lucide-react';
import adminService from '../../../services/adminService';
import PreferencesPanel from './PreferencesPanel';
import SecurityPanel from './SecurityPanel';
import ActivityTimeline from './ActivityTimeline';
import './AdminProfile.css';

const AdminProfile = () => {
  const [profile, setProfile] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Active Tab
  const [activeTab, setActiveTab] = useState('PERSONAL'); // 'PERSONAL', 'SECURITY', 'PREFERENCES', 'ACTIVITY'

  // Edit Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: '',
    phone: '',
    profileImage: ''
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [profRes, prefRes] = await Promise.all([
        adminService.getAdminProfile(),
        adminService.getAdminPreferences()
      ]);
      setProfile(profRes);
      setPreferences(prefRes);
      setEditForm({
        fullName: profRes.fullName || '',
        phone: profRes.phone || '',
        profileImage: profRes.profileImage || ''
      });
    } catch (err) {
      console.error("Failed to load admin profile data:", err);
      setError(err.message || "Failed to load admin profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setError(null);
    try {
      const updated = await adminService.updateAdminProfile(editForm);
      setProfile(updated);
      setShowEditModal(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error("Failed to save profile:", err);
      setError(err.message || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-gov-container">
        <div className="table-loading-spinner">Loading administrator profile...</div>
      </div>
    );
  }

  return (
    <div className="profile-gov-container">
      {/* Header */}
      <div className="profile-gov-header">
        <div className="header-title-block">
          <div className="gov-badge"><ShieldCheck size={16} /> Super Admin Governance</div>
          <h2>Super Admin Profile & Preferences Center</h2>
          <p>Manage your personal account credentials, active security sessions, notification alerts, and UI preferences.</p>
        </div>
      </div>

      {error && (
        <div className="gov-alert-banner danger mb-20">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {saveSuccess && (
        <div className="gov-alert-banner success mb-20">
          <CheckCircle2 size={18} />
          <span>Administrator profile updated successfully and logged to audit trail!</span>
        </div>
      )}

      {/* Hero Profile Card */}
      <div className="profile-hero-card">
        <div className="profile-hero-main">
          <div className="profile-avatar-wrapper">
            <img
              src={profile?.profileImage || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"}
              alt={profile?.fullName}
              className="profile-hero-avatar"
            />
            <button className="btn-camera-edit" onClick={() => setShowEditModal(true)} title="Update Avatar">
              <Camera size={14} />
            </button>
          </div>

          <div className="profile-hero-info">
            <div className="name-role-row">
              <h2 className="profile-user-name">{profile?.fullName}</h2>
              <span className="user-role-badge">{profile?.role}</span>
              <span className={`status-badge ${profile?.status?.toLowerCase()}`}>{profile?.status}</span>
            </div>
            <div className="contact-meta-row">
              <span><Mail size={14} /> {profile?.email}</span>
              <span><Phone size={14} /> {profile?.phone}</span>
              <span><Calendar size={14} /> Member Since: {profile?.createdAt}</span>
              <span><Clock size={14} /> Last Login: {profile?.lastLogin}</span>
            </div>
          </div>
        </div>

        <button className="btn-edit-profile-hero" onClick={() => setShowEditModal(true)}>
          <Edit size={16} /> Edit Profile
        </button>
      </div>

      {/* Personal Statistics KPI Row */}
      <div className="profile-stats-grid mt-20">
        <div className="profile-stat-card">
          <div className="stat-icon-wrapper primary"><Calendar size={20} /></div>
          <div className="stat-content">
            <span className="stat-label">Days Active</span>
            <span className="stat-value">215 Days</span>
          </div>
        </div>

        <div className="profile-stat-card">
          <div className="stat-icon-wrapper success"><Radio size={20} /></div>
          <div className="stat-content">
            <span className="stat-label">Announcements Sent</span>
            <span className="stat-value">18 Messages</span>
          </div>
        </div>

        <div className="profile-stat-card">
          <div className="stat-icon-wrapper info"><Award size={20} /></div>
          <div className="stat-content">
            <span className="stat-label">Organizations Reviewed</span>
            <span className="stat-value">42 Verified</span>
          </div>
        </div>

        <div className="profile-stat-card">
          <div className="stat-icon-wrapper warning"><FileText size={20} /></div>
          <div className="stat-content">
            <span className="stat-label">Reports Generated</span>
            <span className="stat-value">124 Exports</span>
          </div>
        </div>

        <div className="profile-stat-card">
          <div className="stat-icon-wrapper dark"><Eye size={20} /></div>
          <div className="stat-content">
            <span className="stat-label">Audit Events Viewed</span>
            <span className="stat-value">530 Log Reviews</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="profile-tabs-bar mt-24">
        <button 
          className={`tab-btn ${activeTab === 'PERSONAL' ? 'active' : ''}`}
          onClick={() => setActiveTab('PERSONAL')}
        >
          <User size={16} /> Personal Information
        </button>
        <button 
          className={`tab-btn ${activeTab === 'SECURITY' ? 'active' : ''}`}
          onClick={() => setActiveTab('SECURITY')}
        >
          <KeyRound size={16} /> Account Security & Sessions
        </button>
        <button 
          className={`tab-btn ${activeTab === 'PREFERENCES' ? 'active' : ''}`}
          onClick={() => setActiveTab('PREFERENCES')}
        >
          <Sliders size={16} /> Preferences & Theme
        </button>
        <button 
          className={`tab-btn ${activeTab === 'ACTIVITY' ? 'active' : ''}`}
          onClick={() => setActiveTab('ACTIVITY')}
        >
          <Activity size={16} /> Recent Activity (Last 6 Events)
        </button>
      </div>

      {/* Tab Content Display */}
      <div className="profile-tab-content mt-20">
        {activeTab === 'PERSONAL' && (
          <div className="settings-section-box">
            <div className="section-title-row flex-between">
              <div className="flex-items-center gap-12">
                <User size={18} className="section-icon" />
                <div>
                  <h3>Personal Account Information</h3>
                  <p>Read-only governance role assignments and editable personal contact info.</p>
                </div>
              </div>
              <button className="btn-edit-profile-hero" onClick={() => setShowEditModal(true)}>
                <Edit size={14} /> Edit Information
              </button>
            </div>

            <div className="info-grid-2col mt-20">
              <div className="info-item-card">
                <span className="label">Full Name</span>
                <span className="value">{profile?.fullName}</span>
              </div>

              <div className="info-item-card">
                <span className="label">Email Address (Read-Only)</span>
                <span className="value"><Lock size={12} /> {profile?.email}</span>
              </div>

              <div className="info-item-card">
                <span className="label">Phone Number</span>
                <span className="value">{profile?.phone}</span>
              </div>

              <div className="info-item-card">
                <span className="label">Administrative Role (Read-Only)</span>
                <span className="value"><Lock size={12} /> {profile?.role}</span>
              </div>

              <div className="info-item-card">
                <span className="label">Account Status (Read-Only)</span>
                <span className="value"><Lock size={12} /> {profile?.status}</span>
              </div>

              <div className="info-item-card">
                <span className="label">Account Created Timestamp</span>
                <span className="value">{profile?.createdAt}</span>
              </div>

              <div className="info-item-card full-width">
                <span className="label">Last Authentication Session</span>
                <span className="value">{profile?.lastLogin}</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'SECURITY' && <SecurityPanel />}

        {activeTab === 'PREFERENCES' && (
          <PreferencesPanel 
            preferences={preferences} 
            onSaveSuccess={(updated) => setPreferences(updated)} 
          />
        )}

        {activeTab === 'ACTIVITY' && <ActivityTimeline />}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="modal-backdrop" onClick={() => setShowEditModal(false)}>
          <div className="modal-content-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-block">
                <Edit size={20} className="modal-title-icon" />
                <div>
                  <h3>Edit Personal Profile</h3>
                  <span className="modal-subtitle">Update editable account details and avatar URL</span>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setShowEditModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile}>
              <div className="modal-body-scrollable">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input 
                    type="text" 
                    className="form-control"
                    value={editForm.fullName}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input 
                    type="text" 
                    className="form-control"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Profile Image Avatar URL</label>
                  <input 
                    type="text" 
                    className="form-control"
                    value={editForm.profileImage}
                    onChange={(e) => setEditForm({ ...editForm, profileImage: e.target.value })}
                  />
                </div>

                <div className="read-only-notice-box">
                  <Lock size={14} />
                  <span>Email address, role assignment, and status are strictly managed by system governance policies and cannot be self-edited.</span>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-close-modal" onClick={() => setShowEditModal(false)}>Cancel</button>
                <button type="submit" className="btn-submit-action" disabled={savingProfile}>
                  <Save size={16} /> {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProfile;
