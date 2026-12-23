import React, { useState, useEffect } from 'react';
import { 
  Settings, ShieldCheck, Save, Clock, AlertTriangle, CheckCircle2, Lock, 
  Globe, Shield, Cpu, Wrench, Database, Eye, X, RefreshCw, AlertCircle
} from 'lucide-react';
import adminService from '../../../services/adminService';
import './AdminSystemSettings.css';

const AdminSystemSettings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Modal State
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [auditHistory, setAuditHistory] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getSystemSettings();
      setSettings(res);
    } catch (err) {
      console.error("Failed to load system settings:", err);
      setError(err.message || "Failed to load system settings.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAuditModal = async () => {
    setShowAuditModal(true);
    setAuditLoading(true);
    try {
      const history = await adminService.getSystemSettingsAuditHistory();
      setAuditHistory(history || []);
    } catch (err) {
      console.error("Failed to load settings audit history:", err);
    } finally {
      setAuditLoading(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaveSuccess(false);
    try {
      const updated = await adminService.updateSystemSettings(settings);
      setSettings(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error("Failed to save settings:", err);
      setError(err.message || "Failed to update platform settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="settings-gov-container">
        <div className="table-loading-spinner">Loading platform system settings...</div>
      </div>
    );
  }

  return (
    <div className="settings-gov-container">
      {/* Header */}
      <div className="settings-gov-header">
        <div className="header-title-block">
          <div className="gov-badge"><ShieldCheck size={16} /> Super Admin Governance</div>
          <h2>System Settings & Platform Configuration</h2>
          <p>Configure global platform parameters, security policies, AI governance thresholds, and maintenance modes.</p>
        </div>
        <button 
          className="btn-save-settings"
          onClick={handleSaveSettings}
          disabled={saving}
        >
          <Save size={18} /> {saving ? 'Saving Changes...' : 'Save Settings'}
        </button>
      </div>

      {error && (
        <div className="gov-alert-banner danger">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {saveSuccess && (
        <div className="gov-alert-banner success">
          <CheckCircle2 size={18} />
          <span>System settings updated successfully and logged to audit trail!</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings}>
        {/* Section 1 — Platform Information */}
        <div className="settings-card">
          <div className="card-header">
            <Globe size={18} className="card-icon" />
            <div>
              <h3>Platform Information & Support Meta</h3>
              <p>Primary branding, support contacts, and legal documentation links.</p>
            </div>
          </div>
          <div className="card-body">
            <div className="form-grid-2col">
              <div className="form-group">
                <label className="form-label">Platform Name *</label>
                <input 
                  type="text" 
                  className="form-control"
                  value={settings.platformName || ''}
                  onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Logo URL</label>
                <input 
                  type="text" 
                  className="form-control"
                  value={settings.platformLogoUrl || ''}
                  onChange={(e) => setSettings({ ...settings, platformLogoUrl: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Support Email *</label>
                <input 
                  type="email" 
                  className="form-control"
                  value={settings.supportEmail || ''}
                  onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Support Phone</label>
                <input 
                  type="text" 
                  className="form-control"
                  value={settings.supportPhone || ''}
                  onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                />
              </div>

              <div className="form-group full-width">
                <label className="form-label">Support Office Address</label>
                <input 
                  type="text" 
                  className="form-control"
                  value={settings.supportAddress || ''}
                  onChange={(e) => setSettings({ ...settings, supportAddress: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Terms of Use URL</label>
                <input 
                  type="text" 
                  className="form-control"
                  value={settings.termsUrl || ''}
                  onChange={(e) => setSettings({ ...settings, termsUrl: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Privacy Policy URL</label>
                <input 
                  type="text" 
                  className="form-control"
                  value={settings.privacyPolicyUrl || ''}
                  onChange={(e) => setSettings({ ...settings, privacyPolicyUrl: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2 — Registration & Portal Controls */}
        <div className="settings-card">
          <div className="card-header">
            <Lock size={18} className="card-icon" />
            <div>
              <h3>Portal & Registration Control Toggles</h3>
              <p>Enable or disable portal access and self-service registration endpoints.</p>
            </div>
          </div>
          <div className="card-body">
            <div className="toggle-list">
              <div className="toggle-item">
                <div>
                  <span className="toggle-title">Student Self-Registration</span>
                  <span className="toggle-sub">Allows new students to create profiles and register on the platform.</span>
                </div>
                <label className="switch">
                  <input 
                    type="checkbox"
                    checked={settings.registrationEnabled}
                    onChange={(e) => setSettings({ ...settings, registrationEnabled: e.target.checked })}
                  />
                  <span className="slider round"></span>
                </label>
              </div>

              <div className="toggle-item">
                <div>
                  <span className="toggle-title">Organization Registration</span>
                  <span className="toggle-sub">Allows new philanthropy trusts and educational societies to apply for verification.</span>
                </div>
                <label className="switch">
                  <input 
                    type="checkbox"
                    checked={settings.organizationRegistrationEnabled}
                    onChange={(e) => setSettings({ ...settings, organizationRegistrationEnabled: e.target.checked })}
                  />
                  <span className="slider round"></span>
                </label>
              </div>

              <div className="toggle-item">
                <div>
                  <span className="toggle-title">Scholarship Scheme Submissions</span>
                  <span className="toggle-sub">Allows verified organizations to create and publish new scholarship schemes.</span>
                </div>
                <label className="switch">
                  <input 
                    type="checkbox"
                    checked={settings.scholarshipSubmissionEnabled}
                    onChange={(e) => setSettings({ ...settings, scholarshipSubmissionEnabled: e.target.checked })}
                  />
                  <span className="slider round"></span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3 — Security Configuration */}
        <div className="settings-card">
          <div className="card-header">
            <Shield size={18} className="card-icon" />
            <div>
              <h3>Authentication & Security Policies</h3>
              <p>Configure password strength rules, max login attempt locks, and session timeouts.</p>
            </div>
          </div>
          <div className="card-body">
            <div className="form-grid-3col">
              <div className="form-group">
                <label className="form-label">Session Timeout (Minutes)</label>
                <input 
                  type="number" 
                  className="form-control"
                  value={settings.sessionTimeoutMinutes || 30}
                  onChange={(e) => setSettings({ ...settings, sessionTimeoutMinutes: parseInt(e.target.value) || 30 })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Max Failed Login Attempts</label>
                <input 
                  type="number" 
                  className="form-control"
                  value={settings.maxLoginAttempts || 5}
                  onChange={(e) => setSettings({ ...settings, maxLoginAttempts: parseInt(e.target.value) || 5 })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Min Password Length</label>
                <input 
                  type="number" 
                  className="form-control"
                  value={settings.passwordMinLength || 8}
                  onChange={(e) => setSettings({ ...settings, passwordMinLength: parseInt(e.target.value) || 8 })}
                />
              </div>
            </div>

            <div className="toggle-list mt-16">
              <div className="toggle-item">
                <div>
                  <span className="toggle-title">Require Uppercase Character</span>
                  <span className="toggle-sub">Enforce at least one uppercase letter (A-Z) in passwords.</span>
                </div>
                <label className="switch">
                  <input 
                    type="checkbox"
                    checked={settings.passwordRequireUppercase}
                    onChange={(e) => setSettings({ ...settings, passwordRequireUppercase: e.target.checked })}
                  />
                  <span className="slider round"></span>
                </label>
              </div>

              <div className="toggle-item">
                <div>
                  <span className="toggle-title">Require Special Character</span>
                  <span className="toggle-sub">Enforce at least one special symbol (!@#$%^&*) in passwords.</span>
                </div>
                <label className="switch">
                  <input 
                    type="checkbox"
                    checked={settings.passwordRequireSpecialCharacter}
                    onChange={(e) => setSettings({ ...settings, passwordRequireSpecialCharacter: e.target.checked })}
                  />
                  <span className="slider round"></span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Section 4 — AI Governance Controls */}
        <div className="settings-card">
          <div className="card-header">
            <Cpu size={18} className="card-icon" />
            <div>
              <h3>AI Governance & Compliance Thresholds</h3>
              <p>Configure automated verification match scoring and risk classification limits.</p>
            </div>
          </div>
          <div className="card-body">
            <div className="form-grid-2col">
              <div className="form-group">
                <label className="form-label">AI Recommendation Threshold Score (%)</label>
                <input 
                  type="number" 
                  className="form-control"
                  min="50"
                  max="100"
                  value={settings.aiRecommendationThreshold || 80}
                  onChange={(e) => setSettings({ ...settings, aiRecommendationThreshold: parseInt(e.target.value) || 80 })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">AI Risk Warning Threshold (%)</label>
                <input 
                  type="number" 
                  className="form-control"
                  min="10"
                  max="90"
                  value={settings.aiRiskThreshold || 50}
                  onChange={(e) => setSettings({ ...settings, aiRiskThreshold: parseInt(e.target.value) || 50 })}
                />
              </div>
            </div>

            <div className="ai-explainer-box">
              <ShieldCheck size={16} className="explainer-icon" />
              <p>
                <strong>Governance Policy:</strong> Profiles scoring above <strong>{settings.aiRecommendationThreshold}%</strong> are automatically flagged as <em>RECOMMENDED</em> for fast-track review. Organizations scoring below <strong>{settings.aiRiskThreshold}%</strong> trigger high-risk alerts requiring secondary audit.
              </p>
            </div>
          </div>
        </div>

        {/* Section 5 — Maintenance Mode */}
        <div className="settings-card danger-zone">
          <div className="card-header">
            <AlertTriangle size={18} className="card-icon danger" />
            <div>
              <h3>Platform Maintenance Mode</h3>
              <p>Place the public platform into maintenance mode for critical system upgrades.</p>
            </div>
          </div>
          <div className="card-body">
            <div className="toggle-item">
              <div>
                <span className="toggle-title text-danger">Enable Platform Maintenance Mode</span>
                <span className="toggle-sub">Temporarily restricts student and organization access during upgrades.</span>
              </div>
              <label className="switch">
                <input 
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                />
                <span className="slider round danger"></span>
              </label>
            </div>

            {settings.maintenanceMode && (
              <div className="form-group mt-16">
                <label className="form-label">Maintenance Notice Banner Message *</label>
                <textarea 
                  className="form-control"
                  rows="3"
                  value={settings.maintenanceMessage || ''}
                  onChange={(e) => setSettings({ ...settings, maintenanceMessage: e.target.value })}
                ></textarea>
              </div>
            )}
          </div>
        </div>

        {/* Section 6 — Audit & Retention Configuration */}
        <div className="settings-card">
          <div className="card-header">
            <Database size={18} className="card-icon" />
            <div>
              <h3>Audit Trail Retention & History</h3>
              <p>Manage system audit log retention limits and inspect historical configuration changes.</p>
            </div>
          </div>
          <div className="card-body flex-between">
            <div className="form-group mb-0" style={{ width: '250px' }}>
              <label className="form-label">Audit Retention Period (Days)</label>
              <input 
                type="number" 
                className="form-control"
                value={settings.auditRetentionDays || 365}
                onChange={(e) => setSettings({ ...settings, auditRetentionDays: parseInt(e.target.value) || 365 })}
              />
            </div>

            <button 
              type="button" 
              className="btn-view-history"
              onClick={handleOpenAuditModal}
            >
              <Eye size={16} /> View Settings Audit History
            </button>
          </div>
        </div>

        {/* Bottom Sticky Action Bar */}
        <div className="settings-footer-bar">
          <span className="audit-note"><Lock size={14} /> Changes are immediately saved and recorded in the audit trail.</span>
          <button 
            type="submit" 
            className="btn-save-settings-lg"
            disabled={saving}
          >
            <Save size={18} /> {saving ? 'Saving System Settings...' : 'Save System Settings'}
          </button>
        </div>
      </form>

      {/* Section 7 — Settings Audit History Modal */}
      {showAuditModal && (
        <div className="modal-backdrop" onClick={() => setShowAuditModal(false)}>
          <div className="modal-content-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-block">
                <Database size={20} className="modal-title-icon" />
                <div>
                  <h3>System Settings Change Log Audit</h3>
                  <span className="modal-subtitle">Read-only audit history of configuration updates</span>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setShowAuditModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body-scrollable">
              {auditLoading ? (
                <div className="table-loading-spinner">Loading settings audit history...</div>
              ) : auditHistory.length === 0 ? (
                <div className="no-records-box">No historical setting changes recorded yet.</div>
              ) : (
                <div className="table-responsive">
                  <table className="gov-table">
                    <thead>
                      <tr>
                        <th>Setting Parameter</th>
                        <th>Previous Value</th>
                        <th>New Value</th>
                        <th>Modified By</th>
                        <th>Modified Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditHistory.map(item => (
                        <tr key={item.id}>
                          <td><span className="param-code">{item.settingName}</span></td>
                          <td><span className="old-val">{item.oldValue}</span></td>
                          <td><span className="new-val">{item.newValue}</span></td>
                          <td className="actor-cell">{item.modifiedBy}</td>
                          <td className="date-cell">{item.modifiedAt}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn-close-modal" onClick={() => setShowAuditModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSystemSettings;
