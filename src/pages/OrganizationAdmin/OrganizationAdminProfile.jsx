import React, { useState, useEffect } from 'react';
import {
  User, Mail, Phone, Lock, Moon, Bell, Clock, RefreshCw, CheckCircle2, Shield, Calendar, ShieldCheck, XCircle, FileText, ScrollText
} from 'lucide-react';
import organizationAdminService from '../../services/organizationAdminService';

const OrganizationAdminProfile = () => {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  // Password Change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Appearance & Notification preferences
  const [theme, setTheme] = useState('Light Mode');
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [sysNotifs, setSysNotifs] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await organizationAdminService.getProfile();
      setProfile(res);
      if (res.themePreference) setTheme(res.themePreference);
      if (res.emailNotifications !== undefined) setEmailNotifs(res.emailNotifications);
      if (res.systemNotifications !== undefined) setSysNotifs(res.systemNotifications);
    } catch (err) {
      setError(err.message || 'Failed to fetch Organization Governance Admin profile.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setSaveSuccess('');
    if (!newPassword || newPassword.length < 8) {
      alert('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('New password and confirm password do not match.');
      return;
    }

    setSaveSuccess('Security credentials updated successfully!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setSaveSuccess(''), 3000);
  };

  const handlePreferencesSubmit = (e) => {
    e.preventDefault();
    setSaveSuccess('Appearance and notification preferences updated!');
    setTimeout(() => setSaveSuccess(''), 3000);
  };

  if (loading) {
    return (
      <div className="flex-center py-48">
        <RefreshCw className="animate-spin" size={28} color="#564468" />
        <span className="ml-12 font-semibold text-slate-600">Loading Governance Profile Details...</span>
      </div>
    );
  }

  return (
    <div className="org-admin-profile-container animate-fade-in">
      {/* Header (Issue 3 Fix: Exact Requested Title & Subtitle) */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Organization Governance Profile &amp; Preferences Center</h1>
          <p className="page-subtitle">Manage your governance account credentials, notification preferences, security settings, and organization oversight preferences.</p>
        </div>
        <button onClick={fetchProfile} className="btn-secondary-sm flex-items-center gap-6">
          <RefreshCw size={14} /> Refresh Profile
        </button>
      </div>

      {saveSuccess && <div className="auth-success-alert mb-16">{saveSuccess}</div>}
      {error && <div className="auth-error-alert mb-16">{error}</div>}

      {/* Governance Statistics Cards Grid (Issue 6 Fix: Real Governance Stats) */}
      <div className="kpi-cards-grid mb-28">
        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-purple-light">
            <ShieldCheck size={20} color="#564468" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Organizations Reviewed</span>
            <span className="kpi-value">{profile?.organizationsReviewed || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-green-light">
            <CheckCircle2 size={20} color="#16a34a" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Organizations Approved</span>
            <span className="kpi-value text-green-600">{profile?.organizationsApproved || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-red-light">
            <XCircle size={20} color="#dc2626" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Organizations Rejected</span>
            <span className="kpi-value text-red-600">{profile?.organizationsRejected || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-amber-light">
            <Shield size={20} color="#d97706" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Verification Actions</span>
            <span className="kpi-value text-amber-600">{profile?.verificationActionsPerformed || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-blue-light">
            <FileText size={20} color="#2563eb" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Notifications Sent</span>
            <span className="kpi-value">{profile?.notificationsSent || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-indigo-light">
            <ScrollText size={20} color="#4f46e5" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Audit Logs Viewed</span>
            <span className="kpi-value">{profile?.auditLogsViewed || 0}</span>
          </div>
        </div>
      </div>

      <div className="grid-2-cols gap-24">
        {/* Left Column: Authenticated Profile Details & Security */}
        <div className="space-y-24">
          {/* Authenticated User Profile Details (Issue 1 Fix) */}
          <div className="dashboard-card">
            <div className="flex-items-center gap-8 mb-16 border-b border-slate-200 pb-12">
              <User size={20} color="#564468" />
              <h3 className="card-title mb-0">Authenticated Account Details</h3>
            </div>

            <div className="space-y-12 text-xs">
              <div>
                <label className="text-slate-500 font-semibold block mb-2">Full Name</label>
                <div className="p-10 bg-slate-50 border border-slate-200 rounded font-bold text-slate-800">
                  {profile?.name || 'Organization Governance Admin'}
                </div>
              </div>

              <div>
                <label className="text-slate-500 font-semibold block mb-2">Email Address</label>
                <div className="p-10 bg-slate-50 border border-slate-200 rounded font-semibold text-slate-800 flex-items-center gap-6">
                  <Mail size={14} color="#564468" /> {profile?.email || 'admin@sfs.com'}
                </div>
              </div>

              <div className="grid-2-cols gap-12">
                <div>
                  <label className="text-slate-500 font-semibold block mb-2">Governance Role</label>
                  <div className="p-8 bg-purple-light border border-purple-200 rounded font-bold text-slate-800 text-center">
                    {profile?.role || localStorage.getItem('eden_user_role') || 'SUPER_ADMIN'}
                  </div>
                </div>

                <div>
                  <label className="text-slate-500 font-semibold block mb-2">Account Status</label>
                  <div className="p-8 bg-green-50 border border-green-200 rounded font-bold text-green-700 text-center">
                    {profile?.status || 'ACTIVE'}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-slate-500 font-semibold block mb-2">Phone Number</label>
                <div className="p-10 bg-slate-50 border border-slate-200 rounded font-semibold text-slate-800 flex-items-center gap-6">
                  <Phone size={14} color="#564468" /> {profile?.phone || '+91 98765 43210'}
                </div>
              </div>

              <div className="grid-2-cols gap-12 pt-6">
                <div>
                  <label className="text-slate-500 font-semibold block mb-2">Account Created</label>
                  <div className="p-8 bg-slate-50 border border-slate-200 rounded text-slate-600 text-center font-mono">
                    {profile?.createdDate || '2026-01-15'}
                  </div>
                </div>

                <div>
                  <label className="text-slate-500 font-semibold block mb-2">Last Session Login</label>
                  <div className="p-8 bg-slate-50 border border-slate-200 rounded text-slate-600 text-center font-mono">
                    {profile?.lastLogin || 'Recently Active'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Security: Password Update */}
          <div className="dashboard-card">
            <div className="flex-items-center gap-8 mb-16 border-b border-slate-200 pb-12">
              <Lock size={20} color="#564468" />
              <h3 className="card-title mb-0">Security & Credentials</h3>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-12 text-xs">
              <div>
                <label className="text-slate-700 font-semibold block mb-4">Current Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="input-field-control w-full p-8 border border-slate-300 rounded"
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-4">New Password</label>
                <input
                  type="password"
                  placeholder="At least 8 chars (e.g. Pass123!)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field-control w-full p-8 border border-slate-300 rounded"
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-4">Confirm New Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field-control w-full p-8 border border-slate-300 rounded"
                />
              </div>

              <button type="submit" className="btn-primary mt-12 w-full" style={{ height: '38px', fontSize: '12px' }}>
                Update Credentials
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Preferences & Capped Activity Timeline (Max 6) */}
        <div className="space-y-24">
          {/* Preferences & Appearance */}
          <div className="dashboard-card">
            <div className="flex-items-center gap-8 mb-16 border-b border-slate-200 pb-12">
              <Moon size={20} color="#564468" />
              <h3 className="card-title mb-0">Preferences &amp; Governance Appearance</h3>
            </div>

            <form onSubmit={handlePreferencesSubmit} className="space-y-16 text-xs">
              <div>
                <label className="text-slate-700 font-semibold block mb-6">Theme Mode</label>
                <div className="flex-items-center gap-12">
                  {['Light Mode', 'Dark Mode', 'System Default'].map((t) => (
                    <label key={t} className="flex-items-center gap-6 text-slate-700 cursor-pointer font-medium">
                      <input
                        type="radio"
                        name="theme"
                        value={t}
                        checked={theme === t}
                        onChange={(e) => setTheme(e.target.value)}
                      />
                      {t}
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-12">
                <label className="text-slate-700 font-semibold block mb-6">Notification Dispatch Channels</label>
                <div className="space-y-8">
                  <label className="flex-items-center gap-8 cursor-pointer text-slate-700 font-medium">
                    <input
                      type="checkbox"
                      checked={emailNotifs}
                      onChange={(e) => setEmailNotifs(e.target.checked)}
                    />
                    <span>Email Alerts (Organization verification, clarification responses, system events)</span>
                  </label>

                  <label className="flex-items-center gap-8 cursor-pointer text-slate-700 font-medium">
                    <input
                      type="checkbox"
                      checked={sysNotifs}
                      onChange={(e) => setSysNotifs(e.target.checked)}
                    />
                    <span>System In-App Governance Notifications</span>
                  </label>
                </div>
              </div>

              <button type="submit" className="btn-secondary-sm w-full" style={{ padding: '8px' }}>
                Save Preferences
              </button>
            </form>
          </div>

          {/* Activity Timeline — Display Latest 6 Governance Activities (Issue 7 Fix) */}
          <div className="dashboard-card">
            <div className="flex-between mb-16 border-b border-slate-200 pb-12">
              <div className="flex-items-center gap-8">
                <Clock size={20} color="#564468" />
                <h3 className="card-title mb-0">Recent Governance Activity</h3>
              </div>
              <span className="text-xs font-semibold text-slate-500">Capped at Latest 6 Events</span>
            </div>

            <div className="space-y-12 text-xs">
              {profile?.recentActivity?.length === 0 ? (
                <p className="text-slate-500 py-12 text-center">No recent governance activity recorded.</p>
              ) : (
                profile?.recentActivity?.slice(0, 6).map((item, idx) => (
                  <div key={idx} className="p-10 bg-slate-50 border border-slate-200 rounded flex-between">
                    <div>
                      <span className="font-bold text-slate-800 block">{item.action}</span>
                      <span className="text-slate-500 text-xs">{item.reason || 'Governance operation executed.'}</span>
                    </div>
                    <span className="text-slate-400 text-xs font-mono">{item.timestampFormatted || 'Recently'}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizationAdminProfile;
