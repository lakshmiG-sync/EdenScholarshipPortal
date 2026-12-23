import React, { useState } from 'react';
import { Lock, Bell, CheckCircle2, AlertCircle } from 'lucide-react';

const VerifierSettingsPage = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Notification Preferences
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [assignmentAlerts, setAssignmentAlerts] = useState(true);

  const handleChangePassword = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!currentPassword) {
      setErrorMsg('Current password is required.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSuccessMsg('Your security password has been updated successfully.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#564468', margin: 0 }}>
          Verifier Personal Settings
        </h1>
        <p style={{ fontSize: '0.85rem', color: '#7E7687', margin: '4px 0 0 0' }}>
          Manage your personal account security and verification notification preferences.
        </p>
      </div>

      {successMsg && (
        <div style={{ padding: '12px 16px', backgroundColor: '#E8F5E9', border: '1px solid #C8E6C9', borderRadius: '8px', color: '#2E7D32', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={16} /> {successMsg}
        </div>
      )}

      {errorMsg && (
        <div style={{ padding: '12px 16px', backgroundColor: '#FFEBEE', border: '1px solid #FFCDD2', borderRadius: '8px', color: '#C62828', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={16} /> {errorMsg}
        </div>
      )}

      {/* 1. Security & Change Password */}
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E6DFD5', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#564468', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Lock size={18} color="#7C6C8E" /> Security & Password
        </h2>

        <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '480px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#564468', marginBottom: '6px' }}>Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E6DFD5', fontSize: '0.85rem', outline: 'none', background: '#FFFFFF' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#564468', marginBottom: '6px' }}>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters..."
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E6DFD5', fontSize: '0.85rem', outline: 'none', background: '#FFFFFF' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#564468', marginBottom: '6px' }}>Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password..."
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E6DFD5', fontSize: '0.85rem', outline: 'none', background: '#FFFFFF' }}
            />
          </div>

          <button
            type="submit"
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#564468',
              color: '#FFFFFF',
              fontSize: '0.82rem',
              fontWeight: 700,
              cursor: 'pointer',
              alignSelf: 'flex-start'
            }}
          >
            Update Password
          </button>
        </form>
      </div>

      {/* 2. Notification Preferences */}
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E6DFD5', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#564468', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bell size={18} color="#7C6C8E" /> Notification Preferences
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
            <div>
              <strong style={{ fontSize: '0.85rem', color: '#564468', display: 'block' }}>Email Alerts for New Applications</strong>
              <span style={{ fontSize: '0.72rem', color: '#7E7687' }}>Receive email notifications when new applications are assigned to your queue.</span>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              style={{ width: '18px', height: '18px', accentColor: '#564468' }}
            />
          </label>

          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
            <div>
              <strong style={{ fontSize: '0.85rem', color: '#564468', display: 'block' }}>Student Correction Alerts</strong>
              <span style={{ fontSize: '0.72rem', color: '#7E7687' }}>Get notified when a student submits requested document corrections.</span>
            </div>
            <input
              type="checkbox"
              checked={assignmentAlerts}
              onChange={(e) => setAssignmentAlerts(e.target.checked)}
              style={{ width: '18px', height: '18px', accentColor: '#564468' }}
            />
          </label>
        </div>
      </div>
    </div>
  );
};

export default VerifierSettingsPage;
