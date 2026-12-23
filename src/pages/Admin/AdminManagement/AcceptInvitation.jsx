import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Shield, Lock, CheckCircle2, AlertCircle, RefreshCw, ArrowRight } from 'lucide-react';
import adminService from '../../../services/adminService';
import InputField from '../../../components/InputField';
import './AcceptInvitation.css';

const AcceptInvitation = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successUser, setSuccessUser] = useState(null);

  useEffect(() => {
    if (!token) {
      setError('No invitation token supplied in URL.');
      setLoading(false);
      return;
    }

    adminService.validateAdminInvitationToken(token)
      .then((data) => {
        setInvitation(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Invalid or expired invitation link.');
        setLoading(false);
      });
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password || password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify your entries.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const createdUser = await adminService.acceptAdminInvitation(token, password);
      setSuccessUser(createdUser);
    } catch (err) {
      setError(err.message || 'Failed to complete account registration.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatRoleLabel = (role) => {
    if (!role) return 'Super Admin';
    if (role === 'SUPER_ADMIN' || role === 'ADMIN') return 'Super Admin';
    if (role === 'ORGANIZATION_ADMIN') return 'Organization Admin';
    if (role === 'STUDENT_ADMIN') return 'Student Admin';
    return role.replace('_', ' ');
  };

  const getRoleClass = (role) => {
    if (!role) return 'super-admin';
    if (role === 'SUPER_ADMIN' || role === 'ADMIN') return 'super-admin';
    return role.toLowerCase().replace('_', '-');
  };

  if (loading) {
    return (
      <div className="accept-invitation-page">
        <div className="accept-card text-center">
          <RefreshCw className="animate-spin mb-16 mx-auto" size={36} color="#6B46C1" />
          <h3 style={{ color: '#0F172A', fontWeight: 700, margin: '0 0 4px 0' }}>Validating Invitation Token...</h3>
          <p style={{ color: '#64748B', fontSize: '0.82rem', margin: 0 }}>Connecting securely to EDEN Platform Services.</p>
        </div>
      </div>
    );
  }

  if (successUser) {
    return (
      <div className="accept-invitation-page">
        <div className="accept-card text-center animate-fade-in">
          <div className="success-icon-wrapper">
            <CheckCircle2 size={36} color="#059669" />
          </div>
          <h2 style={{ color: '#0F172A', fontWeight: 800, fontSize: '1.4rem', margin: '0 0 8px 0' }}>Account Created Successfully!</h2>
          <p style={{ color: '#475569', fontSize: '0.86rem', margin: '0 0 24px 0', lineHeight: 1.5 }}>
            Welcome to EDEN, <strong>{successUser.email}</strong>. Your administrative account has been activated as <strong>{formatRoleLabel(successUser.invitedRole || successUser.role)}</strong>.
          </p>

          <button onClick={() => navigate('/admin/login')} className="btn-accept-submit">
            Go to Admin Login <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  if (error && !invitation) {
    return (
      <div className="accept-invitation-page">
        <div className="accept-card text-center animate-fade-in">
          <div className="error-icon-wrapper">
            <AlertCircle size={36} color="#DC2626" />
          </div>
          <h2 style={{ color: '#0F172A', fontWeight: 800, fontSize: '1.3rem', margin: '0 0 12px 0' }}>Invitation Unavailable</h2>
          <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', color: '#991B1B', padding: '12px', borderRadius: '8px', fontSize: '0.82rem', marginBottom: '20px', lineHeight: 1.5 }}>
            {error}
          </div>
          <Link to="/admin/login" className="btn-modal-cancel-outlined" style={{ display: 'inline-block', textDecoration: 'none' }}>
            Return to Admin Portal Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="accept-invitation-page">
      <div className="accept-card animate-fade-in">
        {/* Header */}
        <div className="accept-header">
          <div className="brand-logo-badge">
            <Shield size={30} color="#6B46C1" />
          </div>
          <h1 className="accept-title">
            Accept EDEN Administrator Invitation
          </h1>
          <p className="accept-subtitle">
            Set your secure password to complete account registration.
          </p>
        </div>

        {error && (
          <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', color: '#991B1B', padding: '10px 14px', borderRadius: '8px', fontSize: '0.82rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} color="#DC2626" />
            <span>{error}</span>
          </div>
        )}

        {/* Invited Recipient Meta Card */}
        <div className="invited-details-card">
          <div className="invited-detail-row">
            <span className="invited-detail-label">Invited Administrator</span>
            <span className="invited-detail-value">{invitation.invitedName || invitation.name} ({invitation.invitedEmail || invitation.email})</span>
          </div>
          <div className="invited-detail-row">
            <span className="invited-detail-label">Assigned Role</span>
            <span className={`role-badge ${getRoleClass(invitation.invitedRole || invitation.role)}`}>
              {formatRoleLabel(invitation.invitedRole || invitation.role)}
            </span>
          </div>
          <div className="invited-detail-row">
            <span className="invited-detail-label">Invitation Expiration</span>
            <span className="invited-detail-value">{invitation.expiresAt}</span>
          </div>
        </div>

        {/* Password Setup Form */}
        <form onSubmit={handleSubmit} className="accept-form">
          <InputField
            label="Create Secure Password"
            type="password"
            name="password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={Lock}
            required
            disabled={submitting}
          />

          <InputField
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            icon={Lock}
            required
            disabled={submitting}
          />

          <button type="submit" disabled={submitting} className="btn-accept-submit">
            {submitting ? 'Creating Administrator Account...' : 'Complete & Activate Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AcceptInvitation;
