import React, { useState, useEffect } from 'react';
import { UserPlus, Shield, UserX, AlertCircle, CheckCircle2, X, Mail, ShieldCheck, UserCheck, RefreshCw, ArrowLeft, ArrowRight, Send, Users, Building, Activity } from 'lucide-react';
import InputField from '../../components/InputField';
import organizationService from '../../services/organizationService';

const OwnerMemberManagement = () => {
  const [profile, setProfile] = useState(null);
  const [governanceData, setGovernanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Multi-step Invite Modal states
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [step, setStep] = useState(1); // 1: Select Role, 2: Member Details, 3: Review
  const [inviteRole, setInviteRole] = useState('VERIFIER'); // 'VERIFIER' or 'TRANSACTION_MANAGER'
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    designation: '',
    employeeId: ''
  });

  const [membersList, setMembersList] = useState([]);
  const [invitationsList, setInvitationsList] = useState([]);

  useEffect(() => {
    fetchRosterData();
  }, []);

  const fetchRosterData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [profileRes, membersRes, invitationsRes] = await Promise.allSettled([
        organizationService.getOrganizationDetail(),
        organizationService.getMembers(),
        organizationService.getInvitations()
      ]);

      if (profileRes.status === 'fulfilled' && profileRes.value) {
        const detail = profileRes.value.profile || profileRes.value;
        setGovernanceData({ organization: detail });
      }
      if (membersRes.status === 'fulfilled' && Array.isArray(membersRes.value)) {
        setMembersList(membersRes.value);
      }
      if (invitationsRes.status === 'fulfilled' && Array.isArray(invitationsRes.value)) {
        setInvitationsList(invitationsRes.value);
      }
    } catch (err) {
      console.error('Failed to load roster data:', err);
      setErrorMsg('Unable to load organization team members.');
    } finally {
      setLoading(false);
    }
  };

  const orgInfo = governanceData?.organization || {};

  const handleOpenAddMemberModal = () => {
    setInviteRole('VERIFIER');
    setStep(1);
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      designation: '',
      employeeId: ''
    });
    setModalError('');
    setShowInviteModal(true);
  };

  const handleStep1Submit = (e) => {
    e.preventDefault();
    setModalError('');
    if (!inviteRole) {
      setModalError('Please select a role to assign.');
      return;
    }
    setFormData(prev => ({
      ...prev,
      designation: prev.designation || (inviteRole === 'VERIFIER' ? 'Verification Officer' : 'Disbursement Officer')
    }));
    setStep(2);
  };

  const handleStep2Submit = (e) => {
    e.preventDefault();
    setModalError('');
    if (!formData.fullName.trim()) {
      setModalError('Full Name is required.');
      return;
    }
    if (!formData.email.trim()) {
      setModalError('Official Email Address is required.');
      return;
    }
    setStep(3);
  };

  const handleSendInvitation = async () => {
    setModalError('');
    setSubmitting(true);
    try {
      await organizationService.inviteMember({
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        role: inviteRole
      });

      const roleDisplay = inviteRole === 'VERIFIER' ? 'Verifier' : 'Disbursement Officer';
      setSuccessMsg(`Invitation successfully sent to ${formData.fullName.trim()} (${formData.email}) as ${roleDisplay}.`);
      setShowInviteModal(false);

      await fetchRosterData();
    } catch (err) {
      console.error('Failed to send invitation:', err);
      setModalError(err?.response?.data?.message || err.message || 'Failed to send invitation.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendInvitation = async (invitationId) => {
    if (!invitationId) return;
    try {
      await organizationService.resendInvitation(invitationId);
      setSuccessMsg('Invitation link successfully resent.');
      await fetchRosterData();
    } catch (err) {
      console.error('Failed to resend invitation:', err);
      setErrorMsg('Failed to resend invitation.');
    }
  };

  const handleCancelInvitation = async (invitationId) => {
    if (!invitationId) return;
    if (!window.confirm('Are you sure you want to cancel this pending invitation?')) return;
    try {
      await organizationService.cancelInvitation(invitationId);
      setSuccessMsg('Pending invitation has been cancelled.');
      await fetchRosterData();
    } catch (err) {
      console.error('Failed to cancel invitation:', err);
      setErrorMsg('Failed to cancel invitation.');
    }
  };

  const handleDeactivateMember = async (memberId, memberName) => {
    if (!memberId) return;
    if (!window.confirm(`Are you sure you want to deactivate ${memberName || 'this team member'}?`)) return;

    try {
      await organizationService.deactivateMember(memberId);
      setSuccessMsg(`Team member ${memberName || ''} has been deactivated.`);
      await fetchRosterData();
    } catch (err) {
      console.error('Failed to deactivate member:', err);
      setErrorMsg('Failed to deactivate member.');
    }
  };

  const formatRole = (roleCode) => {
    if (!roleCode) return 'Member';
    const r = roleCode.toUpperCase();
    if (r === 'ORGANIZATION_OWNER') return 'Organization Owner';
    if (r === 'VERIFIER') return 'Verifier';
    if (r === 'TRANSACTION_MANAGER') return 'Disbursement Officer';
    return roleCode;
  };

  const renderStatusBadge = (statusStr) => {
    const s = (statusStr || 'ACTIVE').toUpperCase();
    if (s === 'PENDING' || s === 'PENDING INVITATION' || s === 'INVITATION_SENT') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 700, color: '#D97706', backgroundColor: '#FEF3C7', padding: '3px 9px', borderRadius: '6px' }}>
          ● Pending Invitation
        </span>
      );
    }
    if (s === 'INACTIVE' || s === 'SUSPENDED' || s === 'DEACTIVATED' || s === 'CANCELLED') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 600, color: '#6B7280', backgroundColor: '#F3F4F6', padding: '3px 9px', borderRadius: '6px' }}>
          ● Deactivated
        </span>
      );
    }
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 700, color: '#166534', backgroundColor: '#DCFCE7', padding: '3px 9px', borderRadius: '6px' }}>
        ● Active
      </span>
    );
  };

  return (
    <div className="settings-page-wrapper animate-fade-in" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* 1. HEADER */}
      <div className="settings-header" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 className="settings-title" style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--bg-dark-purple, #564468)', margin: 0 }}>
            Organization Governance & Team Management
          </h1>
          <p className="settings-subtitle" style={{ fontSize: '0.85rem', color: 'var(--text-muted, #7E7687)', marginTop: '4px' }}>
            Manage operational team members (Verifiers & Disbursement Officers) and pending invitations.
          </p>
        </div>

        <button
          onClick={handleOpenAddMemberModal}
          disabled={loading}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '9px 18px',
            borderRadius: '8px',
            fontSize: '0.82rem',
            fontWeight: 700,
            backgroundColor: 'var(--bg-dark-purple, #564468)',
            color: '#FFFFFF',
            border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: '0 2px 4px rgba(45, 38, 54, 0.15)'
          }}
        >
          <UserPlus size={16} />
          + Invite Member
        </button>
      </div>

      {/* Alerts */}
      {successMsg && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#DCFCE7', border: '1px solid #BBF7D0', color: '#166534', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={16} />
            <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')} style={{ color: 'inherit', background: 'none', border: 'none', cursor: 'pointer' }}><X size={14} /></button>
        </div>
      )}

      {errorMsg && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FEE2E2', border: '1px solid #FCA5A5', color: '#991B1B', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} />
            <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg('')} style={{ color: 'inherit', background: 'none', border: 'none', cursor: 'pointer' }}><X size={14} /></button>
        </div>
      )}

      {/* 2. ORGANIZATION INFORMATION METADATA CARD */}
      <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid var(--border-color, #E6DFD5)', padding: '20px', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--bg-dark-purple, #564468)', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Building size={18} color="#564468" /> Organization Information
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          <div style={{ backgroundColor: '#FAF8F5', padding: '12px 14px', borderRadius: '10px', border: '1px solid #E6DFD5' }}>
            <div style={{ fontSize: '0.72rem', color: '#7E7687', fontWeight: 600, textTransform: 'uppercase' }}>Organization Name</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#2D1557', marginTop: '2px' }}>{orgInfo.name || orgInfo.organizationName || '—'}</div>
          </div>

          <div style={{ backgroundColor: '#FAF8F5', padding: '12px 14px', borderRadius: '10px', border: '1px solid #E6DFD5' }}>
            <div style={{ fontSize: '0.72rem', color: '#7E7687', fontWeight: 600, textTransform: 'uppercase' }}>Verification Status</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: (orgInfo.verificationStatus === 'APPROVED' || orgInfo.verificationStatus === 'VERIFIED' || orgInfo.verificationStatus === 'ACTIVE') ? '#166534' : '#B45309', marginTop: '2px' }}>
              ✓ {(orgInfo.verificationStatus || 'PENDING').toUpperCase()}
            </div>
          </div>

          <div style={{ backgroundColor: '#FAF8F5', padding: '12px 14px', borderRadius: '10px', border: '1px solid #E6DFD5' }}>
            <div style={{ fontSize: '0.72rem', color: '#7E7687', fontWeight: 600, textTransform: 'uppercase' }}>Current Administrator</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#2D1557', marginTop: '2px' }}>
              Organization Owner
            </div>
          </div>

          <div style={{ backgroundColor: '#FAF8F5', padding: '12px 14px', borderRadius: '10px', border: '1px solid #E6DFD5' }}>
            <div style={{ fontSize: '0.72rem', color: '#7E7687', fontWeight: 600, textTransform: 'uppercase' }}>Registration / Tax Ref</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginTop: '2px' }}>
              {orgInfo.registrationNumber || '—'}
            </div>
          </div>
        </div>
      </div>

      {/* 3. TEAM ROSTER TABLE */}
      <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid var(--border-color, #E6DFD5)', padding: '20px', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--bg-dark-purple, #564468)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={18} color="#564468" /> Active Organization Members ({membersList.length})
          </h2>
        </div>

        {loading ? (
          <div style={{ padding: '30px', textAlign: 'center', color: '#7E7687', fontSize: '0.85rem' }}>Loading roster data...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #F3F4F6', color: '#6B7280', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  <th style={{ padding: '12px 10px' }}>Member</th>
                  <th style={{ padding: '12px 10px' }}>Role</th>
                  <th style={{ padding: '12px 10px' }}>Designation</th>
                  <th style={{ padding: '12px 10px' }}>Employee / Office ID</th>
                  <th style={{ padding: '12px 10px' }}>Status</th>
                  <th style={{ padding: '12px 10px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {/* OWNER ROW */}
                {membersList.filter(m => m.role === 'ORGANIZATION_OWNER').slice(0, 1).map((owner, idx) => (
                  <tr key={owner.id || 'owner'} style={{ borderBottom: '1px solid #F3F4F6', fontSize: '0.85rem', backgroundColor: '#FAF9FC' }}>
                  <td style={{ padding: '14px 10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#F3E5F5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6A1B9A', fontWeight: 700, fontSize: '0.85rem' }}>
                        {([owner.firstName, owner.lastName].filter(Boolean).join(' ') || owner.email || 'O').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <strong style={{ color: '#2D1557', fontWeight: 700, fontSize: '0.875rem' }}>
                          {[owner.firstName, owner.lastName].filter(Boolean).join(' ') || 'Organization Owner'}
                        </strong>
                        <span style={{ fontSize: '0.72rem', color: '#6B7280', display: 'block' }}>{owner.email}</span>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 700, color: '#6A1B9A', backgroundColor: '#F3E5F5', padding: '3px 8px', borderRadius: '6px' }}>
                      <ShieldCheck size={12} /> Organization Owner
                    </span>
                  </td>
                  <td style={{ padding: '14px 10px', color: '#475569', fontSize: '0.82rem' }}>
                    {owner.designation || 'Primary Administrator'}
                  </td>
                  <td style={{ padding: '14px 10px', color: '#64748B', fontSize: '0.82rem', fontFamily: 'monospace' }}>
                    {owner.employeeId || `MEM-${owner.id}`}
                  </td>
                  <td style={{ padding: '14px 10px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 700, color: '#166534', backgroundColor: '#DCFCE7', padding: '3px 8px', borderRadius: '6px' }}>
                      ● {owner.status || 'Active'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 10px', textAlign: 'right', color: '#94A3B8', fontSize: '0.75rem', fontStyle: 'italic' }}>
                    Primary Administrator
                  </td>
                </tr>
                ))}

                {/* OPERATIONAL MEMBERS */}
                {membersList.filter(m => m.role !== 'ORGANIZATION_OWNER').map((m, idx) => {
                  const memberName = `${m.firstName || ''} ${m.lastName || ''}`.trim() || m.email || 'Team Member';
                  const isDeactivated = m.status === 'INACTIVE' || m.status === 'SUSPENDED' || m.status === 'DEACTIVATED';

                  return (
                    <tr key={m.id || idx} style={{ borderBottom: '1px solid #F3F4F6', fontSize: '0.85rem' }}>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: isDeactivated ? '#F3F4F6' : '#E0F2FE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isDeactivated ? '#6B7280' : '#0369A1', fontWeight: 700, fontSize: '0.85rem' }}>
                            {memberName[0]?.toUpperCase() || 'M'}
                          </div>
                          <div>
                            <strong style={{ color: '#2D1557', fontWeight: 700, fontSize: '0.875rem' }}>{memberName}</strong>
                            <span style={{ fontSize: '0.72rem', color: '#6B7280', display: 'block' }}>{m.email}</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 700, color: (m.role === 'VERIFIER') ? '#0369A1' : '#15803D', backgroundColor: (m.role === 'VERIFIER') ? '#E0F2FE' : '#DCFCE7', padding: '3px 8px', borderRadius: '6px' }}>
                          {(m.role === 'VERIFIER') ? <Shield size={12} /> : <UserCheck size={12} />}
                          {formatRole(m.role)}
                        </span>
                      </td>
                      <td style={{ padding: '14px 10px', color: '#475569', fontSize: '0.82rem' }}>
                        {m.designation || (m.role === 'VERIFIER' ? 'Verifier' : 'Disbursement Officer')}
                      </td>
                      <td style={{ padding: '14px 10px', color: '#64748B', fontSize: '0.82rem', fontFamily: 'monospace' }}>
                        {m.employeeId || `MEM-${m.id}`}
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        {renderStatusBadge(m.status)}
                      </td>
                      <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                        {isDeactivated ? (
                          <span style={{ color: '#9CA3AF', fontSize: '0.75rem', fontStyle: 'italic' }}>—</span>
                        ) : (
                          <button
                            onClick={() => handleDeactivateMember(m.id, memberName)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#B91C1C', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
                          >
                            <UserX size={14} /> Deactivate
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. PENDING & HISTORICAL INVITATIONS TABLE */}
      <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid var(--border-color, #E6DFD5)', padding: '20px', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--bg-dark-purple, #564468)', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Mail size={18} color="#564468" /> Pending & Sent Member Invitations ({invitationsList.length})
        </h2>

        {invitationsList.length === 0 ? (
          <div style={{ padding: '30px', textAlign: 'center', color: '#7E7687', fontSize: '0.85rem', backgroundColor: '#FAF9FC', borderRadius: '10px', border: '1px dashed #E6DFD5' }}>
            No pending invitations.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #F3F4F6', color: '#6B7280', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  <th style={{ padding: '12px 10px' }}>Invitee</th>
                  <th style={{ padding: '12px 10px' }}>Role</th>
                  <th style={{ padding: '12px 10px' }}>Designation</th>
                  <th style={{ padding: '12px 10px' }}>Employee ID</th>
                  <th style={{ padding: '12px 10px' }}>Status</th>
                  <th style={{ padding: '12px 10px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {invitationsList.map((inv) => (
                  <tr key={inv.id} style={{ borderBottom: '1px solid #F3F4F6', fontSize: '0.85rem' }}>
                    <td style={{ padding: '14px 10px' }}>
                      <strong style={{ color: '#2D1557', fontWeight: 700 }}>{inv.firstName || inv.email}</strong>
                      <span style={{ fontSize: '0.72rem', color: '#6B7280', display: 'block' }}>{inv.email}</span>
                    </td>
                    <td style={{ padding: '14px 10px' }}>
                      <span style={{ fontWeight: 600, color: '#475569' }}>{formatRole(inv.role)}</span>
                    </td>
                    <td style={{ padding: '14px 10px', color: '#475569' }}>{inv.designation || (inv.role === 'VERIFIER' ? 'Verifier' : 'Disbursement Officer')}</td>
                    <td style={{ padding: '14px 10px', color: '#64748B', fontFamily: 'monospace' }}>{inv.employeeId || `INV-${inv.id}`}</td>
                    <td style={{ padding: '14px 10px' }}>{renderStatusBadge(inv.status)}</td>
                    <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                      {inv.status === 'PENDING' ? (
                        <div style={{ display: 'inline-flex', gap: '12px' }}>
                          <button
                            onClick={() => handleResendInvitation(inv.id)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#0369A1', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
                          >
                            <RefreshCw size={13} /> Resend
                          </button>
                          <button
                            onClick={() => handleCancelInvitation(inv.id)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#B91C1C', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
                          >
                            <X size={13} /> Cancel
                          </button>
                        </div>
                      ) : (
                        <span style={{ color: '#9CA3AF', fontSize: '0.75rem', fontStyle: 'italic' }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD MEMBER MULTI-STEP MODAL */}
      {showInviteModal && (
        <div className="modal-backdrop" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(45, 38, 54, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="modal-card animate-fade-in" style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '24px', width: '100%', maxWidth: '520px', boxShadow: 'var(--shadow-lg)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--bg-dark-purple)', margin: 0 }}>
                  Add Organization Member
                </h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Step {step} of 3 — {step === 1 ? 'Select Member Role' : step === 2 ? 'Required Details' : 'Send Invitation'}
                </span>
              </div>
              <button onClick={() => setShowInviteModal(false)} style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>

            {modalError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#FEE2E2', color: '#991B1B', padding: '10px 12px', borderRadius: '8px', fontSize: '0.8rem', marginBottom: '16px' }}>
                <AlertCircle size={16} />
                <span>{modalError}</span>
              </div>
            )}

            {/* STEP 1: SELECT ROLE (ONLY VERIFIER OR TRANSACTION_MANAGER) */}
            {step === 1 && (
              <form onSubmit={handleStep1Submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>
                  Select Member Role *
                </div>

                <div
                  onClick={() => setInviteRole('VERIFIER')}
                  style={{
                    border: `2px solid ${inviteRole === 'VERIFIER' ? 'var(--bg-dark-purple)' : '#E2E8F0'}`,
                    backgroundColor: inviteRole === 'VERIFIER' ? '#FAF5FF' : '#FFFFFF',
                    borderRadius: '12px',
                    padding: '14px',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--bg-dark-purple)' }}>1. Verifier / Reviewer</strong>
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                    Evaluates student applications, document proofs, and background details.
                  </p>
                </div>

                <div
                  onClick={() => setInviteRole('TRANSACTION_MANAGER')}
                  style={{
                    border: `2px solid ${inviteRole === 'TRANSACTION_MANAGER' ? 'var(--bg-dark-purple)' : '#E2E8F0'}`,
                    backgroundColor: inviteRole === 'TRANSACTION_MANAGER' ? '#FAF5FF' : '#FFFFFF',
                    borderRadius: '12px',
                    padding: '14px',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--bg-dark-purple)' }}>2. Disbursement Officer</strong>
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                    Manages payment batches, bank releases, and transaction records.
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                  <button type="submit" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 18px', borderRadius: '8px', backgroundColor: 'var(--bg-dark-purple)', color: '#FFFFFF', border: 'none', fontWeight: 700, cursor: 'pointer' }}>
                    Next <ArrowRight size={15} />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: MEMBER DETAILS */}
            {step === 2 && (
              <form onSubmit={handleStep2Submit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <InputField
                  label="Full Name *"
                  type="text"
                  placeholder="e.g. Priya Sharma"
                  value={formData.fullName}
                  onChange={(e) => setFormData(p => ({ ...p, fullName: e.target.value }))}
                />
                <InputField
                  label="Official Email Address *"
                  type="email"
                  placeholder="e.g. john.doe@organization.org"
                  value={formData.email}
                  onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))}
                />
                <InputField
                  label="Employee / Office ID *"
                  type="text"
                  placeholder="e.g. EMP102"
                  value={formData.employeeId}
                  onChange={(e) => setFormData(p => ({ ...p, employeeId: e.target.value }))}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px' }}>
                  <button type="button" onClick={() => setStep(1)} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '8px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', cursor: 'pointer' }}>
                    <ArrowLeft size={14} /> Back
                  </button>
                  <button type="submit" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 18px', borderRadius: '8px', backgroundColor: 'var(--bg-dark-purple)', color: '#FFFFFF', border: 'none', fontWeight: 700, cursor: 'pointer' }}>
                    Review & Send <ArrowRight size={15} />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: REVIEW & SEND */}
            {step === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ backgroundColor: '#FAF8F5', padding: '14px', borderRadius: '10px', border: '1px solid #E6DFD5' }}>
                  <div style={{ fontSize: '0.78rem', color: '#7E7687' }}>Invitee Name: <strong>{formData.fullName}</strong></div>
                  <div style={{ fontSize: '0.78rem', color: '#7E7687', marginTop: '4px' }}>Email: <strong>{formData.email}</strong></div>
                  <div style={{ fontSize: '0.78rem', color: '#7E7687', marginTop: '4px' }}>Role: <strong>{inviteRole === 'VERIFIER' ? 'Verifier' : 'Disbursement Officer'}</strong></div>
                  <div style={{ fontSize: '0.78rem', color: '#7E7687', marginTop: '4px' }}>Employee ID: <strong>{formData.employeeId || 'EMP102'}</strong></div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
                  <button type="button" onClick={() => setStep(2)} disabled={submitting} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '8px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', cursor: 'pointer' }}>
                    <ArrowLeft size={14} /> Back
                  </button>
                  <button type="button" onClick={handleSendInvitation} disabled={submitting} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 18px', borderRadius: '8px', backgroundColor: 'var(--bg-dark-purple)', color: '#FFFFFF', border: 'none', fontWeight: 700, cursor: 'pointer' }}>
                    {submitting ? 'Sending Invitation...' : 'Confirm & Send Invitation'} <Send size={15} />
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default OwnerMemberManagement;
