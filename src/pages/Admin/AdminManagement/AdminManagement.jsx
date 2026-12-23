import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield, Users, Search, RefreshCw, AlertCircle, CheckCircle2,
  X, Eye, ShieldAlert, ShieldCheck, UserCheck, UserX, RotateCcw, UserPlus, Mail,
  Copy, Check, Ban, AlertTriangle
} from 'lucide-react';
import adminService from '../../../services/adminService';
import { getCanonicalRole } from '../../../utils/roleUtils';
import AdminInvitationModal from './AdminInvitationModal';
import AdminInvitationDetailModal from './AdminInvitationDetailModal';
import './AdminManagement.css';

const AdminManagement = () => {
  // Tab State: 'ADMINS' | 'INVITATIONS'
  const [activeTab, setActiveTab] = useState('ADMINS');

  // Data States
  const [adminUsers, setAdminUsers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [summary, setSummary] = useState({
    totalAdmins: 0,
    activeAdmins: 0,
    pendingInvitations: 0,
    acceptedInvitations: 0,
    expiredInvitations: 0,
    failedInvitations: 0,
    cancelledInvitations: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal States
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [selectedInvitation, setSelectedInvitation] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [invitationDetailModalOpen, setInvitationDetailModalOpen] = useState(false);
  
  // Status Modal for Active Admin
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState('SUSPENDED');
  const [deactivationReason, setDeactivationReason] = useState('');

  // Resend / Cancel Confirmation Modals
  const [resendConfirmModalOpen, setResendConfirmModalOpen] = useState(false);
  const [targetResendInv, setTargetResendInv] = useState(null);
  const [cancelConfirmModalOpen, setCancelConfirmModalOpen] = useState(false);
  const [targetCancelInv, setTargetCancelInv] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const userRole = getCanonicalRole(localStorage.getItem('eden_user_role'));
  const isSuperAdmin = userRole === 'SUPER_ADMIN';

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersData, invData, summaryData] = await Promise.all([
        adminService.getAdminUsers(),
        adminService.getAllInvitations(),
        adminService.getInvitationSummary()
      ]);

      setAdminUsers(usersData || []);
      setInvitations(invData || []);
      setSummary(summaryData || {
        totalAdmins: 0,
        activeAdmins: 0,
        pendingInvitations: 0,
        acceptedInvitations: 0,
        expiredInvitations: 0,
        failedInvitations: 0,
        cancelledInvitations: 0
      });
    } catch (err) {
      setError(err.message || 'Failed to load administrative management data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Filter Administrators
  const filteredAdmins = useMemo(() => {
    return adminUsers.filter((user) => {
      const matchesSearch =
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase()));

      const normalizedRole = user.role === 'ADMIN' ? 'SUPER_ADMIN' : user.role;
      const matchesRole =
        roleFilter === 'ALL' || normalizedRole?.toUpperCase() === roleFilter.toUpperCase();

      const matchesStatus =
        statusFilter === 'ALL' || user.status?.toUpperCase() === statusFilter.toUpperCase();

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [adminUsers, searchTerm, roleFilter, statusFilter]);

  // Filter Invitations
  const filteredInvitations = useMemo(() => {
    return invitations.filter((inv) => {
      const roleVal = inv.invitedRole || inv.role;
      const nameVal = inv.invitedName || inv.name;
      const emailVal = inv.invitedEmail || inv.email;

      const matchesSearch =
        (nameVal && nameVal.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (emailVal && emailVal.toLowerCase().includes(searchTerm.toLowerCase()));

      const normalizedRole = roleVal === 'ADMIN' ? 'SUPER_ADMIN' : roleVal;
      const matchesRole =
        roleFilter === 'ALL' || normalizedRole?.toUpperCase() === roleFilter.toUpperCase();

      const matchesStatus =
        statusFilter === 'ALL' || inv.status?.toUpperCase() === statusFilter.toUpperCase();

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [invitations, searchTerm, roleFilter, statusFilter]);

  const isFilterActive = searchTerm !== '' || roleFilter !== 'ALL' || statusFilter !== 'ALL';

  const handleClearFilters = () => {
    setSearchTerm('');
    setRoleFilter('ALL');
    setStatusFilter('ALL');
  };

  // Handlers for Deactivation/Reactivation
  const handleOpenStatusModal = (admin, newStatus) => {
    setSelectedAdmin(admin);
    setTargetStatus(newStatus);
    setDeactivationReason('');
    setModalError(null);
    setStatusModalOpen(true);
  };

  const handleConfirmStatusChange = async (e) => {
    e.preventDefault();
    if (targetStatus === 'SUSPENDED' && (!deactivationReason || !deactivationReason.trim())) {
      setModalError('A valid reason is required for administrator deactivation.');
      return;
    }

    setSubmitting(true);
    setModalError(null);
    try {
      await adminService.updateAdminStatus(
        selectedAdmin.id,
        targetStatus,
        deactivationReason
      );

      setStatusModalOpen(false);
      setActionSuccess(`Successfully ${targetStatus === 'SUSPENDED' ? 'deactivated' : 'reactivated'} administrator ${selectedAdmin.email}`);
      fetchAllData();
      setTimeout(() => setActionSuccess(null), 5000);
    } catch (err) {
      setModalError(err.message || 'Failed to update administrator status.');
    } finally {
      setSubmitting(false);
    }
  };

  // Handlers for Resend & Cancel Confirmation
  const handleOpenResendConfirm = (inv) => {
    setTargetResendInv(inv);
    setResendConfirmModalOpen(true);
  };

  const handleExecuteResend = async () => {
    if (!targetResendInv) return;
    setSubmitting(true);
    try {
      await adminService.resendAdminInvitation(targetResendInv.id);
      setResendConfirmModalOpen(false);
      setActionSuccess(`Successfully resent invitation email to ${targetResendInv.email}`);
      fetchAllData();
      setTimeout(() => setActionSuccess(null), 5000);
    } catch (err) {
      setError(err.message || 'Failed to resend invitation email.');
      setResendConfirmModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenCancelConfirm = (inv) => {
    setTargetCancelInv(inv);
    setCancelConfirmModalOpen(true);
  };

  const handleExecuteCancel = async () => {
    if (!targetCancelInv) return;
    setSubmitting(true);
    try {
      await adminService.cancelAdminInvitation(targetCancelInv.id);
      setCancelConfirmModalOpen(false);
      setActionSuccess(`Successfully cancelled pending invitation for ${targetCancelInv.email}`);
      fetchAllData();
      setTimeout(() => setActionSuccess(null), 5000);
    } catch (err) {
      setError(err.message || 'Failed to cancel invitation.');
      setCancelConfirmModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyLink = async (inv) => {
    try {
      const link = await adminService.copyInvitationLink(inv.id);
      navigator.clipboard.writeText(link);
      setCopiedId(inv.id);
      showToast("Invitation link copied successfully.");
      setTimeout(() => setCopiedId(null), 3000);
    } catch (err) {
      const fallbackUrl = inv.acceptUrl || `${window.location.origin}/admin/accept-invitation?token=${inv.token}`;
      navigator.clipboard.writeText(fallbackUrl);
      setCopiedId(inv.id);
      showToast("Invitation link copied successfully.");
      setTimeout(() => setCopiedId(null), 3000);
    }
  };

  const formatRoleLabel = (role) => {
    if (!role) return 'SUPER ADMIN';
    if (role === 'ADMIN' || role === 'SUPER_ADMIN') return 'SUPER ADMIN';
    if (role === 'ORGANIZATION_ADMIN') return 'ORGANIZATION ADMIN';
    if (role === 'STUDENT_ADMIN') return 'STUDENT ADMIN';
    return role.replace('_', ' ');
  };

  const getRoleClass = (role) => {
    if (!role) return 'super-admin';
    if (role === 'ADMIN' || role === 'SUPER_ADMIN') return 'super-admin';
    return role.toLowerCase().replace('_', '-');
  };

  const getStatusBadgeClass = (status) => {
    if (!status) return 'status-pill active';
    const st = status.toUpperCase();
    if (st === 'ACTIVE' || st === 'ACCEPTED') return 'status-pill active';
    if (st === 'PENDING') return 'status-pill pending';
    if (st === 'EXPIRED') return 'status-pill expired';
    if (st === 'CANCELLED') return 'status-pill cancelled';
    if (st === 'FAILED') return 'status-pill failed';
    if (st === 'SUSPENDED') return 'status-pill suspended';
    return 'status-pill default';
  };

  if (loading) {
    return (
      <div className="admin-layout-container flex-column flex-center py-40">
        <RefreshCw className="animate-spin mb-16" size={32} color="#564468" />
        <p className="text-muted font-medium">Loading Administrative Onboarding Governance...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-page animate-fade-in">
      {/* Toast Notice */}
      {toastMessage && (
        <div className="toast-notification animate-fade-in">
          <CheckCircle2 size={16} color="#059669" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="admin-dashboard-welcome">
        <div>
          <h1 className="admin-welcome-title">Admin Management</h1>
          <p className="admin-welcome-subtitle">Platform Super Admin onboarding governance and invitation lifecycle control.</p>
        </div>
        <div className="flex-items-center gap-12">
          {isSuperAdmin && (
            <button onClick={() => setInviteModalOpen(true)} className="btn-modal-submit-purple flex-items-center gap-6 cursor-pointer">
              <UserPlus size={16} /> Invite Administrator
            </button>
          )}
          <button onClick={fetchAllData} className="top-sch-row flex-items-center gap-8 border-none cursor-pointer">
            <RefreshCw size={14} /> Refresh List
          </button>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-12 mb-20 bg-emerald-50 border-emerald-200 text-emerald-800 rounded-md flex-items-center gap-8 text-sm">
          <CheckCircle2 size={16} color="#059669" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {error && (
        <div className="p-12 mb-20 bg-red-50 border-red-200 text-red-800 rounded-md flex-items-center gap-8 text-sm">
          <AlertCircle size={16} color="#DC2626" />
          <span>{error}</span>
        </div>
      )}

      {/* Real 6-KPI Analytics Bar */}
      <div className="admin-stats-grid mb-24">
        <div className="admin-stat-card">
          <div className="stat-card-header flex-between">
            <span className="stat-card-title">Total Admins</span>
            <div className="stat-icon-bg"><Shield size={18} color="#564468" /></div>
          </div>
          <strong className="stat-big-num mt-8">{summary.totalAdmins}</strong>
        </div>

        <div className="admin-stat-card">
          <div className="stat-card-header flex-between">
            <span className="stat-card-title">Active Admins</span>
            <div className="stat-icon-bg"><UserCheck size={18} color="#059669" /></div>
          </div>
          <strong className="stat-big-num mt-8 text-emerald-600">{summary.activeAdmins}</strong>
        </div>

        <div className="admin-stat-card">
          <div className="stat-card-header flex-between">
            <span className="stat-card-title">Pending Invitations</span>
            <div className="stat-icon-bg"><Mail size={18} color="#6B46C1" /></div>
          </div>
          <strong className="stat-big-num mt-8 text-purple-700">{summary.pendingInvitations}</strong>
        </div>

        <div className="admin-stat-card">
          <div className="stat-card-header flex-between">
            <span className="stat-card-title">Accepted Invitations</span>
            <div className="stat-icon-bg"><CheckCircle2 size={18} color="#2563EB" /></div>
          </div>
          <strong className="stat-big-num mt-8 text-blue-700">{summary.acceptedInvitations}</strong>
        </div>

        <div className="admin-stat-card">
          <div className="stat-card-header flex-between">
            <span className="stat-card-title">Expired Invitations</span>
            <div className="stat-icon-bg"><AlertTriangle size={18} color="#D97706" /></div>
          </div>
          <strong className="stat-big-num mt-8 text-amber-700">{summary.expiredInvitations}</strong>
        </div>

        <div className="admin-stat-card">
          <div className="stat-card-header flex-between">
            <span className="stat-card-title">Failed Invitations</span>
            <div className="stat-icon-bg"><AlertCircle size={18} color="#DC2626" /></div>
          </div>
          <strong className="stat-big-num mt-8 text-red-600">{summary.failedInvitations}</strong>
        </div>
      </div>

      {/* Main Panel Card with Tabs */}
      <div className="comm-panel-card">
        {/* Navigation Tabs Bar */}
        <div className="admin-tabs-header flex-between mb-20">
          <div className="admin-tabs-nav">
            <button
              className={`admin-tab-btn ${activeTab === 'ADMINS' ? 'active' : ''}`}
              onClick={() => setActiveTab('ADMINS')}
            >
              <Shield size={16} /> Administrators ({filteredAdmins.length})
            </button>
            <button
              className={`admin-tab-btn ${activeTab === 'INVITATIONS' ? 'active' : ''}`}
              onClick={() => setActiveTab('INVITATIONS')}
            >
              <Mail size={16} /> Invitations ({filteredInvitations.length})
            </button>
          </div>
        </div>

        {/* Global Search & Filter Toolbar */}
        <div className="admin-filter-toolbar mb-20">
          <div className="admin-search-field">
            <Search size={16} color="#64748B" className="search-icon" />
            <input
              type="text"
              placeholder="Search by name or email across administrators and invitations..."
              aria-label="Search administrators or invitations"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="admin-search-input"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="admin-clear-search-btn"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="admin-filter-select-group">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter by Role"
              className="admin-filter-select"
            >
              <option value="ALL">All Roles</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="ORGANIZATION_ADMIN">Organization Admin</option>
              <option value="STUDENT_ADMIN">Student Admin</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by Status"
              className="admin-filter-select"
            >
              <option value="ALL">All Statuses</option>
              {activeTab === 'ADMINS' ? (
                <>
                  <option value="ACTIVE">Active</option>
                  <option value="SUSPENDED">Suspended</option>
                </>
              ) : (
                <>
                  <option value="PENDING">Pending</option>
                  <option value="ACCEPTED">Accepted</option>
                  <option value="EXPIRED">Expired</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="FAILED">Failed</option>
                </>
              )}
            </select>

            {isFilterActive && (
              <button
                onClick={handleClearFilters}
                className="btn-clear-filters"
                title="Reset filters"
              >
                <RotateCcw size={14} /> Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* TAB 1: ADMINISTRATORS TABLE */}
        {activeTab === 'ADMINS' && (
          <div className="table-card-wrapper">
            <table className="comm-data-table">
              <thead>
                <tr>
                  <th>Administrator</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdmins.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-40">
                      <div className="flex-column flex-center gap-8">
                        <Search size={32} color="#94A3B8" />
                        <h4 className="font-bold text-main m-0" style={{ fontSize: '0.95rem' }}>No administrator accounts found</h4>
                        <p className="text-muted text-xs m-0">No active or suspended administrator accounts match your criteria.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredAdmins.map((admin) => (
                    <tr key={admin.id}>
                      <td>
                        <div className="flex-items-center gap-10">
                          <div className="admin-avatar-circle bg-slate-200 text-slate-700 font-bold">
                            {admin.email?.charAt(0).toUpperCase() || 'A'}
                          </div>
                          <div>
                            <strong className="text-main block">{admin.email?.split('@')[0]}</strong>
                          </div>
                        </div>
                      </td>
                      <td>{admin.email}</td>
                      <td>
                        <span className={`role-badge ${getRoleClass(admin.role)}`}>
                          {formatRoleLabel(admin.role)}
                        </span>
                      </td>
                      <td>
                        <span className={getStatusBadgeClass(admin.status)}>
                          {admin.status}
                        </span>
                      </td>
                      <td>{admin.createdAt || 'N/A'}</td>
                      <td>
                        <div className="flex-items-center gap-8">
                          <button
                            onClick={() => { setSelectedAdmin(admin); setDetailModalOpen(true); }}
                            className="icon-action-btn"
                            title="View Administrator Profile"
                          >
                            <Eye size={14} />
                          </button>

                          {admin.status === 'ACTIVE' ? (
                            <button
                              onClick={() => handleOpenStatusModal(admin, 'SUSPENDED')}
                              className="btn-deactivate-sm"
                              title="Deactivate Administrator"
                            >
                              <UserX size={14} /> Deactivate
                            </button>
                          ) : (
                            <button
                              onClick={() => handleOpenStatusModal(admin, 'ACTIVE')}
                              className="btn-activate-sm"
                              title="Reactivate Administrator"
                            >
                              <UserCheck size={14} /> Reactivate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: INVITATIONS DIRECTORY TABLE */}
        {activeTab === 'INVITATIONS' && (
          <div className="table-card-wrapper">
            <table className="comm-data-table">
              <thead>
                <tr>
                  <th>Invitee</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Invitation Status</th>
                  <th>Sent Date</th>
                  <th>Expires Date</th>
                  <th>Resends</th>
                  <th>Last Activity</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvitations.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="text-center py-40">
                      <div className="flex-column flex-center gap-8">
                        <Mail size={32} color="#94A3B8" />
                        <h4 className="font-bold text-main m-0" style={{ fontSize: '0.95rem' }}>No invitations found</h4>
                        <p className="text-muted text-xs m-0">No administrator invitations match your criteria.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredInvitations.map((inv) => (
                    <tr key={inv.id}>
                      <td>
                        <div className="flex-items-center gap-10">
                          <div className="admin-avatar-circle bg-purple-100 text-purple-700">
                            <Mail size={16} />
                          </div>
                          <strong className="text-main block">{inv.invitedName || inv.name}</strong>
                        </div>
                      </td>
                      <td>{inv.invitedEmail || inv.email}</td>
                      <td>
                        <span className={`role-badge ${getRoleClass(inv.invitedRole || inv.role)}`}>
                          {formatRoleLabel(inv.invitedRole || inv.role)}
                        </span>
                      </td>
                      <td>
                        <span className={getStatusBadgeClass(inv.status)}>
                          {inv.status}
                        </span>
                      </td>
                      <td>{inv.createdAt || inv.lastSentAt || 'N/A'}</td>
                      <td>{inv.expiresAt || 'N/A'}</td>
                      <td>
                        <span className="font-semibold text-slate-700">{inv.resendCount || 0}</span>
                      </td>
                      <td>
                        <span className="text-xs font-medium text-purple-900 bg-purple-50 px-8 py-4 rounded-md inline-block border border-purple-100">
                          {inv.lastActivity || 'Invitation Sent'}
                        </span>
                      </td>
                      <td>
                        <div className="flex-items-center gap-6">
                          <button
                            onClick={() => handleCopyLink(inv)}
                            className="btn-action-icon-sm"
                            title="Copy Invitation Link"
                          >
                            {copiedId === inv.id ? <Check size={13} color="#059669" /> : <Copy size={13} />}
                          </button>

                          {isSuperAdmin && inv.status !== 'ACCEPTED' && inv.status !== 'CANCELLED' && (
                            <>
                              <button
                                onClick={() => handleOpenResendConfirm(inv)}
                                className="btn-resend-sm"
                                title="Resend Invitation Email"
                              >
                                <RotateCcw size={13} /> Resend
                              </button>
                              <button
                                onClick={() => handleOpenCancelConfirm(inv)}
                                className="btn-cancel-sm"
                                title="Cancel Pending Invitation"
                              >
                                <Ban size={13} /> Cancel
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* RESEND CONFIRMATION MODAL */}
      {resendConfirmModalOpen && targetResendInv && (
        <div className="admin-modal-backdrop animate-fade-in">
          <div className="admin-modal-box max-w-md">
            <div className="modal-header flex-between p-16 border-b">
              <h3 className="modal-title flex-items-center gap-8 m-0 text-slate-900">
                <RotateCcw size={20} color="#6B46C1" /> Resend Administrator Invitation
              </h3>
              <button onClick={() => setResendConfirmModalOpen(false)} className="close-btn border-none bg-transparent cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="modal-body p-20 flex-column gap-16 text-sm">
              <div className="p-16 bg-purple-50 border border-purple-200 rounded-lg text-xs leading-relaxed">
                Resend invitation to <strong>{targetResendInv.email}</strong>?
                <br /><br />
                A new secure token will be generated and the previous link will become invalid.
              </div>
            </div>

            <div className="modal-footer p-16 border-t flex-end gap-10">
              <button onClick={() => setResendConfirmModalOpen(false)} className="btn-modal-cancel-outlined" disabled={submitting}>
                Cancel
              </button>
              <button onClick={handleExecuteResend} disabled={submitting} className="btn-modal-submit-purple">
                {submitting ? 'Resending Email...' : 'Confirm & Resend'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CANCEL CONFIRMATION MODAL */}
      {cancelConfirmModalOpen && targetCancelInv && (
        <div className="admin-modal-backdrop animate-fade-in">
          <div className="admin-modal-box max-w-md">
            <div className="modal-header flex-between p-16 border-b">
              <h3 className="modal-title flex-items-center gap-8 m-0 text-slate-900">
                <Ban size={20} color="#DC2626" /> Cancel Administrator Invitation
              </h3>
              <button onClick={() => setCancelConfirmModalOpen(false)} className="close-btn border-none bg-transparent cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="modal-body p-20 flex-column gap-16 text-sm">
              <div className="p-16 bg-red-50 border border-red-200 text-red-900 rounded-lg text-xs leading-relaxed">
                Cancel invitation for <strong>{targetCancelInv.email}</strong>?
                <br /><br />
                The invitation link will immediately stop working.
              </div>
            </div>

            <div className="modal-footer p-16 border-t flex-end gap-10">
              <button onClick={() => setCancelConfirmModalOpen(false)} className="btn-modal-cancel-outlined" disabled={submitting}>
                Back
              </button>
              <button onClick={handleExecuteCancel} disabled={submitting} className="btn-modal-submit-red">
                {submitting ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILS MODAL FOR ACTIVE ADMIN */}
      {detailModalOpen && selectedAdmin && (
        <div className="admin-modal-backdrop animate-fade-in">
          <div className="admin-modal-box max-w-md">
            <div className="modal-header flex-between p-16 border-b">
              <h3 className="modal-title flex-items-center gap-8 m-0 text-slate-900">
                <Shield size={20} color="#564468" /> Administrator Profile
              </h3>
              <button onClick={() => setDetailModalOpen(false)} className="close-btn border-none bg-transparent cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="modal-body p-20 flex-column gap-16 text-sm">
              <div className="p-16 bg-slate-50 border border-slate-200 rounded-lg flex-column gap-12 text-xs">
                <div className="flex-between">
                  <span className="text-slate-500 font-medium">Administrator Email:</span>
                  <strong className="text-slate-900">{selectedAdmin.email}</strong>
                </div>

                <div className="flex-between">
                  <span className="text-slate-500 font-medium">Administrative Role:</span>
                  <span className={`role-badge ${getRoleClass(selectedAdmin.role)}`}>
                    {formatRoleLabel(selectedAdmin.role)}
                  </span>
                </div>

                <div className="flex-between">
                  <span className="text-slate-500 font-medium">Account Status:</span>
                  <span className={getStatusBadgeClass(selectedAdmin.status)}>
                    {selectedAdmin.status}
                  </span>
                </div>

                <div className="flex-between">
                  <span className="text-slate-500 font-medium">Account Created:</span>
                  <span className="text-slate-700 font-semibold">{selectedAdmin.createdAt}</span>
                </div>
              </div>
            </div>

            <div className="modal-footer p-16 border-t flex-end">
              <button onClick={() => setDetailModalOpen(false)} className="btn-modal-cancel-outlined">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATUS MODAL FOR ACTIVE ADMIN (SUSPEND/REACTIVATE) */}
      {statusModalOpen && selectedAdmin && (
        <div className="admin-modal-backdrop animate-fade-in">
          <div className="admin-modal-box max-w-md">
            <div className="modal-header flex-between p-16 border-b">
              <h3 className="modal-title flex-items-center gap-8 m-0 text-slate-900">
                {targetStatus === 'SUSPENDED' ? (
                  <><ShieldAlert size={20} color="#DC2626" /> Deactivate Administrator</>
                ) : (
                  <><ShieldCheck size={20} color="#059669" /> Reactivate Administrator</>
                )}
              </h3>
              <button onClick={() => setStatusModalOpen(false)} className="close-btn border-none bg-transparent cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleConfirmStatusChange}>
              <div className="modal-body p-20 flex-column gap-16 text-sm">
                {modalError && (
                  <div className="p-10 bg-red-50 text-red-700 rounded-md text-xs font-medium flex-items-center gap-8">
                    <AlertCircle size={16} color="#DC2626" />
                    <span>{modalError}</span>
                  </div>
                )}

                <div className="p-12 bg-slate-50 rounded-md text-xs leading-relaxed">
                  You are changing status for administrator <strong>{selectedAdmin.email}</strong> to <strong className={targetStatus === 'SUSPENDED' ? 'text-red-700' : 'text-emerald-700'}>{targetStatus}</strong>.
                </div>

                {targetStatus === 'SUSPENDED' && (
                  <div className="flex-column gap-6">
                    <label className="font-bold text-xs text-slate-700">Deactivation Reason <span className="text-red-600">*</span></label>
                    <textarea
                      rows="3"
                      placeholder="Specify reason for suspension..."
                      value={deactivationReason}
                      onChange={(e) => setDeactivationReason(e.target.value)}
                      className="p-10 border rounded-md text-xs outline-none focus:border-purple-600"
                      required
                    />
                  </div>
                )}
              </div>

              <div className="modal-footer p-16 border-t flex-end gap-10">
                <button type="button" onClick={() => setStatusModalOpen(false)} className="btn-modal-cancel-outlined" disabled={submitting}>
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={targetStatus === 'SUSPENDED' ? 'btn-modal-submit-red' : 'btn-modal-submit-emerald'}
                >
                  {submitting ? 'Updating...' : (targetStatus === 'SUSPENDED' ? 'Confirm Deactivation' : 'Confirm Reactivation')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invitation Modal */}
      <AdminInvitationModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        onSuccess={(inv) => {
          setActionSuccess(`Invitation processed for ${inv.email}`);
          fetchAllData();
          setTimeout(() => setActionSuccess(null), 6000);
        }}
      />
    </div>
  );
};

export default AdminManagement;
