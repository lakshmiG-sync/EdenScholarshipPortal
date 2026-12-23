import React, { useState, useEffect } from 'react';
import { KeyRound, Shield, Monitor, LogOut, CheckCircle2, AlertTriangle, Lock } from 'lucide-react';
import adminService from '../../../services/adminService';

const SecurityPanel = () => {
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [changingPass, setChangingPass] = useState(false);
  const [passError, setPassError] = useState(null);
  const [passSuccess, setPassSuccess] = useState(null);

  // Active Sessions
  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [loggingOutOthers, setLoggingOutOthers] = useState(false);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    setSessionsLoading(true);
    try {
      const res = await adminService.getAdminActiveSessions();
      setSessions(res || []);
    } catch (err) {
      console.error("Failed to load sessions:", err);
    } finally {
      setSessionsLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 8) {
      setPassError("New password must be at least 8 characters long.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPassError("New password and confirm password do not match.");
      return;
    }

    setChangingPass(true);
    setPassError(null);
    setPassSuccess(null);
    try {
      const res = await adminService.changeAdminPassword(passwordForm);
      setPassSuccess(res.message || "Password changed successfully! Audit trail logged.");
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setPassSuccess(null), 4000);
    } catch (err) {
      console.error("Password change failed:", err);
      setPassError(err.message || "Failed to update password.");
    } finally {
      setChangingPass(false);
    }
  };

  const handleLogoutOthers = async () => {
    if (!window.confirm("Are you sure you want to terminate all other active administrative sessions?")) {
      return;
    }

    setLoggingOutOthers(true);
    try {
      await adminService.logoutOtherAdminSessions();
      await fetchSessions();
      alert("All other administrative sessions have been terminated.");
    } catch (err) {
      console.error("Failed to logout other sessions:", err);
      alert(err.message || "Failed to terminate other sessions.");
    } finally {
      setLoggingOutOthers(false);
    }
  };

  return (
    <div className="security-panel-wrapper">
      {/* Change Password Card */}
      <div className="settings-section-box">
        <div className="section-title-row">
          <KeyRound size={18} className="section-icon" />
          <div>
            <h3>Change Account Password</h3>
            <p>Update your Super Admin authentication credentials with strong security rules.</p>
          </div>
        </div>

        {passError && (
          <div className="gov-alert-banner danger mt-16">
            <AlertTriangle size={18} />
            <span>{passError}</span>
          </div>
        )}

        {passSuccess && (
          <div className="gov-alert-banner success mt-16">
            <CheckCircle2 size={18} />
            <span>{passSuccess}</span>
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="mt-16">
          <div className="form-grid-3col">
            <div className="form-group">
              <label className="form-label">Current Password *</label>
              <input 
                type="password" 
                className="form-control"
                placeholder="Enter current password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">New Password *</label>
              <input 
                type="password" 
                className="form-control"
                placeholder="Min. 8 characters"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm New Password *</label>
              <input 
                type="password" 
                className="form-control"
                placeholder="Re-enter new password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-actions-bar mt-16">
            <button type="submit" className="btn-save-settings" disabled={changingPass}>
              <KeyRound size={16} /> {changingPass ? 'Updating Credentials...' : 'Update Password Credentials'}
            </button>
          </div>
        </form>
      </div>

      {/* Active Sessions Card */}
      <div className="settings-section-box mt-20">
        <div className="section-title-row flex-between">
          <div className="flex-items-center gap-12">
            <Monitor size={18} className="section-icon" />
            <div>
              <h3>Active Device Sessions</h3>
              <p>Monitor devices currently logged into your administrator account.</p>
            </div>
          </div>
          <button 
            type="button" 
            className="btn-logout-others"
            onClick={handleLogoutOthers}
            disabled={loggingOutOthers || sessions.length <= 1}
          >
            <LogOut size={14} /> {loggingOutOthers ? 'Terminating...' : 'Logout Other Active Sessions'}
          </button>
        </div>

        <div className="table-responsive mt-16">
          <table className="gov-table text-sm">
            <thead>
              <tr>
                <th>Device & Workstation</th>
                <th>Browser</th>
                <th>IP Address</th>
                <th>Login Timestamp</th>
                <th>Last Activity</th>
                <th>Session Status</th>
              </tr>
            </thead>
            <tbody>
              {sessionsLoading ? (
                <tr><td colSpan="6" className="text-center">Loading active sessions...</td></tr>
              ) : sessions.map(s => (
                <tr key={s.id}>
                  <td>
                    <div className="font-semibold text-slate-800">{s.device}</div>
                    <span className="text-xs text-slate-500">ID: {s.id}</span>
                  </td>
                  <td>{s.browser}</td>
                  <td className="font-mono text-xs text-slate-600">{s.ipAddress}</td>
                  <td className="text-xs text-slate-500">{s.loginTime}</td>
                  <td className="text-xs text-slate-600">{s.lastActivity}</td>
                  <td>
                    {s.currentSession ? (
                      <span className="badge-status delivered">Current Session</span>
                    ) : (
                      <span className="badge-status pending">Active Session</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SecurityPanel;
