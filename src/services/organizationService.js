import api from './api';

/**
 * Organization service — the data layer for the Owner / Verifier / Transaction portals.
 * Every call hits the DB-backed APIs; there are no client-side fixtures.
 * Organization portal API client (owner, verifier, transaction endpoints).
 */
export const organizationService = {
  // ---------------------------------------------------------------- profile

  /** Authenticated member's organization profile (owner/verifier/TM). */
  async getProfile() {
    const response = await api.get('/organizations/me');
    return response.data;
  },

  /** Organization detail for the /owner/organization page. */
  async getOrganizationDetail() {
    const response = await api.get('/owner/organization');
    return response.data;
  },

  /** Update organization profile (owner-only). */
  async updateOrganizationProfile(payload) {
    const response = await api.put('/organizations/me', payload);
    return response.data;
  },

  // ---------------------------------------------------------------- members

  /** Team members of the caller's organization. */
  async getMembers() {
    const response = await api.get('/owner/members');
    return response.data || [];
  },

  /** Team composition counts. */
  async getMemberCounts() {
    const response = await api.get('/owner/members/counts');
    return response.data;
  },

  /** Deactivate a member (owner-only). */
  async deactivateMember(memberId) {
    const response = await api.patch(`/owner/members/${memberId}/deactivate`);
    return response.data;
  },

  // ----------------------------------------------------------- invitations

  /** List invitations for the organization. */
  async getInvitations() {
    const response = await api.get('/owner/invitations');
    return response.data || [];
  },

  /** Invite a member (owner-only). */
  async inviteMember(payload) {
    const response = await api.post('/owner/invitations', payload);
    return response.data;
  },

  async resendInvitation(id) {
    const response = await api.post(`/owner/invitations/${id}/resend`);
    return response.data;
  },

  async cancelInvitation(id) {
    const response = await api.delete(`/owner/invitations/${id}`);
    return response.data;
  },

  // ---------------------------------------------------------------- owner

  /** Owner dashboard KPIs (live aggregates across services). */
  async getOwnerDashboard() {
    const response = await api.get('/owner/dashboard');
    return response.data;
  },

  /** Org scholarships. */
  async getOwnerScholarships() {
    const response = await api.get('/owner/scholarships');
    return response.data || [];
  },

  /** Org applications (via application-service). */
  async getOwnerApplications() {
    const response = await api.get('/owner/applications');
    return response.data || [];
  },

  /** Verification oversight (queue + counts). */
  async getVerificationOversight() {
    const response = await api.get('/owner/verification-oversight');
    return response.data;
  },

  /** Transaction oversight (transactions, batches, audit). */
  async getTransactionOversight() {
    const response = await api.get('/owner/transaction-oversight');
    return response.data;
  },

  /** Computed owner report. */
  async getOwnerReports() {
    const response = await api.get('/owner/reports');
    return response.data;
  },

  /** Combined activity feed (verification audits + transaction audits). */
  async getActivityLogs(params = {}) {
    const response = await api.get('/owner/activity', { params });
    return response.data || [];
  },

  // ---------------------------------------------------------- notifications

  /** User notifications (persistent, via notification-service). */
  async getNotifications(params = {}) {
    const response = await api.get('/owner/notifications', { params });
    return response.data || [];
  },

  async markNotificationRead(id) {
    const response = await api.patch(`/owner/notifications/${id}/read`);
    return response.data;
  },

  async markAllNotificationsRead() {
    const response = await api.post('/owner/notifications/read-all');
    return response.data;
  },

  // ------------------------------------------------------------ verifier

  /** Verifier dashboard counts + queue. */
  async getVerifierDashboard() {
    const response = await api.get('/verifier/dashboard');
    return response.data;
  },

  /** Verifier queue (pending cases, enriched). */
  async getVerifierQueue() {
    const response = await api.get('/verifier/queue');
    return response.data || [];
  },

  /** Verification cases (history). */
  async getVerifierCases() {
    const response = await api.get('/verifier/cases');
    return response.data || [];
  },

  /** One case detail (case + AI audit + student + documents). */
  async getCaseDetail(caseId) {
    const response = await api.get(`/verifier/cases/${caseId}`);
    return response.data;
  },

  /** AI extraction audit trail (documents screen). */
  async getVerifierDocuments() {
    const response = await api.get('/verifier/documents');
    return response.data || [];
  },

  /** Submit APPROVE / REJECT decision. */
  async submitDecision(caseId, decision, remarks) {
    const response = await api.post(`/verifier/cases/${caseId}/decision`, { decision, remarks });
    return response.data;
  },

  // --------------------------------------------------------- transactions

  /** Transaction manager dashboard stats. */
  async getTransactionStats() {
    const response = await api.get('/transactions/stats');
    return response.data;
  },

  /** Bank-verification queue. */
  async getTransactionQueue() {
    const response = await api.get('/transactions/queue');
    return response.data || [];
  },

  /** All transactions (optionally filtered by status). */
  async getTransactions(status) {
    const response = await api.get('/transactions/transactions', {
      params: status ? { status } : {}
    });
    return response.data || [];
  },

  /** Payout batches. */
  async getTransactionBatches() {
    const response = await api.get('/transactions/batches');
    return response.data || [];
  },

  /** Transaction audit trail. */
  async getTransactionAudit(params = {}) {
    const response = await api.get('/transactions/audit', { params });
    return response.data || [];
  },

  /** Execute a payout. */
  async disburse(transactionId) {
    const response = await api.post('/transactions/disburse', { transactionId });
    return response.data;
  },

  /** Update transaction status (approve / hold / fail). */
  async updateTransactionStatus(id, status, reason) {
    const response = await api.patch(`/transactions/${id}/status`, { status, reason });
    return response.data;
  },

  /** Create a payout batch from approved transactions. */
  async createBatch(name, transactionIds) {
    const response = await api.post('/transactions/batches', { name, transactionIds });
    return response.data;
  },

  /** Execute a payout batch. */
  async executeBatch(id) {
    const response = await api.post(`/transactions/batches/${id}/execute`);
    return response.data;
  },

  // ------------------------------------------------ legacy method aliases
  // Compatibility aliases retained for pages migrated from the legacy portal; each maps
  // to the canonical DB-backed endpoint.

  /** Owner dashboard (alias for getOwnerDashboard). */
  async getDashboardSummary() {
    return this.getOwnerDashboard();
  },

  /** Org scholarships (alias for getOwnerScholarships). */
  async getScholarshipsList() {
    return this.getOwnerScholarships();
  },

  /** Org applications (alias for getOwnerApplications). */
  async getApplicationsTable() {
    return this.getOwnerApplications();
  },

  /** Pending verification cases (alias). */
  async getVerificationQueue() {
    const data = await this.getVerificationOversight();
    return data?.queue || [];
  },

  /** Transaction oversight (alias for getTransactionOversight). */
  async getAwardManagementData() {
    return this.getTransactionOversight();
  },

  /** Organization profile detail (alias for getOrganizationDetail). */
  async getOrganizationProfile() {
    return this.getOrganizationDetail();
  }
};

export default organizationService;
