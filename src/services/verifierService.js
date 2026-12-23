import api from './api';

/**
 * Verifier portal service. All data comes from the DB-backed /verifier/* API
 * (VerificationCase + VerificationAudit + StudentDocument + StudentProfile).
 * No client-side fixtures: on error, the rejection propagates to the page's
 * error state.
 */
export const verifierService = {
  /** Verifier dashboard: live counts + top of queue. */
  async getDashboard() {
    const response = await api.get('/verifier/dashboard');
    return response.data;
  },

  /** Verifier queue (PENDING_REVIEW cases, enriched). */
  async getQueue() {
    const response = await api.get('/verifier/queue');
    return response.data || [];
  },

  /** Verification cases history. */
  async getCases() {
    const response = await api.get('/verifier/cases');
    return response.data || [];
  },

  /** Full case detail for the review modal. */
  async getCaseDetail(id) {
    const response = await api.get(`/verifier/cases/${id}`);
    return response.data;
  },

  /** Back-compat alias used by existing pages. */
  async getApplicationDetail(id) {
    return this.getCaseDetail(id);
  },

  /** AI extraction audit trail for the documents screen. */
  async getDocuments() {
    const response = await api.get('/verifier/documents');
    return response.data || [];
  },

  /** Submit a decision (APPROVE / REJECT). */
  async submitDecision(id, decision, remarks) {
    const response = await api.post(`/verifier/cases/${id}/decision`, { decision, remarks });
    return response.data;
  },

  /** Authenticated member's organization profile. */
  async getProfile() {
    const response = await api.get('/organizations/me');
    return response.data;
  }
};

export default verifierService;
