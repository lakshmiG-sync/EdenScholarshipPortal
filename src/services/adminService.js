import api from './api';

export const adminService = {
  // Fetch Admin Dashboard Summary
  async getDashboardSummary() {
    try {
      const response = await api.get('/admin/dashboard/stats');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch admin dashboard stats:", error);
      throw new Error(error.response?.data?.message || "Unable to load dashboard data from backend.");
    }
  },

  // Students Management
  async getUsersList() {
    try {
      const response = await api.get('/admin/students');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch students list:", error);
      throw new Error(error.response?.data?.message || "Unable to load students list from backend.");
    }
  },

  async getStudentFullProfile(studentId) {
    try {
      const response = await api.get(`/admin/students/${studentId}/full-profile`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch student full profile #${studentId}:`, error);
      throw new Error(error.response?.data?.message || "Unable to load complete student profile.");
    }
  },

  async updateStudentStatus(studentId, status, reason) {
    try {
      const response = await api.put(`/admin/students/${studentId}/status`, { status, reason, remarks: reason });
      return response.data;
    } catch (error) {
      console.error(`Failed to update student status #${studentId}:`, error);
      throw new Error(error.response?.data?.message || "Unable to update student status.");
    }
  },

  async deleteStudent(studentId) {
    try {
      await api.delete(`/admin/students/${studentId}`);
    } catch (error) {
      console.error(`Failed to delete student #${studentId}:`, error);
      throw new Error(error.response?.data?.message || "Unable to delete student record.");
    }
  },

  // Organization Management
  async getOrganizationsList() {
    try {
      const response = await api.get('/admin/organizations');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch organizations:", error);
      throw new Error(error.response?.data?.message || "Unable to load organizations.");
    }
  },

  async getOrganizationDetail(organizationId) {
    try {
      const response = await api.get(`/admin/organizations/${organizationId}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch organization detail #${organizationId}:`, error);
      throw new Error(error.response?.data?.message || "Unable to load organization details.");
    }
  },

  async updateOrganizationVerification(organizationId, status, reason) {
    try {
      const response = await api.put(`/admin/organizations/${organizationId}/verify`, { status, reason, remarks: reason });
      return response.data;
    } catch (error) {
      console.error(`Failed to update organization verification #${organizationId}:`, error);
      throw new Error(error.response?.data?.message || "Unable to update organization status.");
    }
  },

  // Scholarship Oversight Management
  async getScholarshipsList() {
    try {
      const response = await api.get('/admin/scholarships');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch scholarships list:", error);
      throw new Error(error.response?.data?.message || "Unable to load scholarships list.");
    }
  },

  async getScholarshipDetail(scholarshipId) {
    try {
      const response = await api.get(`/admin/scholarships/${scholarshipId}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch scholarship detail #${scholarshipId}:`, error);
      throw new Error(error.response?.data?.message || "Unable to load scholarship details.");
    }
  },

  async updateScholarshipStatus(scholarshipId, status) {
    try {
      const response = await api.put(`/admin/scholarships/${scholarshipId}/status`, { status });
      return response.data;
    } catch (error) {
      console.error(`Failed to update scholarship status #${scholarshipId}:`, error);
      throw new Error(error.response?.data?.message || "Unable to update scholarship status.");
    }
  },

  // Applications Management
  async getApplicationsList() {
    try {
      const response = await api.get('/admin/applications');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch applications list:", error);
      throw new Error(error.response?.data?.message || "Unable to load applications list.");
    }
  },

  async updateApplicationStatus(applicationId, status, reason) {
    try {
      const response = await api.put(`/admin/applications/${applicationId}/status`, { status, reason, remarks: reason });
      return response.data;
    } catch (error) {
      console.error(`Failed to update application status #${applicationId}:`, error);
      throw new Error(error.response?.data?.message || "Unable to update application status.");
    }
  },

  // Document Management
  async getDocumentsList() {
    try {
      const response = await api.get('/admin/documents');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch documents list:", error);
      throw new Error(error.response?.data?.message || "Unable to load documents list.");
    }
  },

  // Verification Management
  async getVerificationsList() {
    try {
      const response = await api.get('/admin/verifications');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch verifications list:", error);
      throw new Error(error.response?.data?.message || "Unable to load verifications list.");
    }
  },

  async createVerification(studentId, stage, type, status, remarks) {
    try {
      const response = await api.post(`/admin/verifications?studentId=${studentId}&stage=${stage}&type=${type}&status=${status}&remarks=${encodeURIComponent(remarks || '')}`);
      return response.data;
    } catch (error) {
      console.error("Failed to create verification record:", error);
      throw new Error(error.response?.data?.message || "Unable to create verification record.");
    }
  },

  async updateVerification(verificationId, status, remarks) {
    try {
      const response = await api.put(`/admin/verifications/${verificationId}`, { status, remarks, reason: remarks });
      return response.data;
    } catch (error) {
      console.error(`Failed to update verification #${verificationId}:`, error);
      throw new Error(error.response?.data?.message || "Unable to update verification record.");
    }
  },

  // Audit Logs Management
  async getAuditLogsList() {
    try {
      const response = await api.get('/admin/audit-logs');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch audit logs:", error);
      throw new Error(error.response?.data?.message || "Unable to load system audit logs.");
    }
  },

  // Admin Management (Phase 2B)
  async getAdminUsers() {
    try {
      const response = await api.get('/admin/manage-admins');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch admin users list:", error);
      throw new Error(error.response?.data?.message || "Unable to load administrative accounts.");
    }
  },

  async getAdminUserDetail(adminId) {
    try {
      const response = await api.get(`/admin/manage-admins/${adminId}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch admin detail #${adminId}:`, error);
      throw new Error(error.response?.data?.message || "Unable to load administrator details.");
    }
  },

  async updateAdminStatus(adminId, status, reason) {
    try {
      const response = await api.put(`/admin/manage-admins/${adminId}/status`, { status, reason, effectiveReason: reason });
      return response.data;
    } catch (error) {
      console.error(`Failed to update admin status #${adminId}:`, error);
      throw new Error(error.response?.data?.message || "Unable to update administrator status.");
    }
  },

  // Admin Invitations (Phase 2C)
  async sendAdminInvitation(name, email, role) {
    try {
      const response = await api.post('/admin/invitations', { name, email, role });
      return response.data;
    } catch (error) {
      console.error("Failed to send admin invitation:", error);
      throw new Error(error.response?.data?.message || "Unable to send administrator invitation.");
    }
  },

  async validateAdminInvitationToken(token) {
    try {
      const response = await api.get(`/admin/invitations/validate/${token}`);
      return response.data;
    } catch (error) {
      console.error("Failed to validate invitation token:", error);
      throw new Error(error.response?.data?.message || "Invalid, expired, or non-existent invitation token.");
    }
  },

  async acceptAdminInvitation(token, password) {
    try {
      const response = await api.post(`/admin/invitations/accept/${token}`, { password });
      return response.data;
    } catch (error) {
      console.error("Failed to accept invitation:", error);
      throw new Error(error.response?.data?.message || "Unable to accept administrator invitation.");
    }
  },

  async getAdminDirectory() {
    try {
      const response = await api.get('/admin/manage-admins/directory');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch admin directory list:", error);
      throw new Error(error.response?.data?.message || "Unable to load administrator directory.");
    }
  },

  async resendAdminInvitation(id) {
    try {
      const response = await api.post(`/admin/invitations/${id}/resend`);
      return response.data;
    } catch (error) {
      console.error(`Failed to resend invitation #${id}:`, error);
      throw new Error(error.response?.data?.message || "Unable to resend invitation.");
    }
  },

  async cancelAdminInvitation(id) {
    try {
      const response = await api.post(`/admin/invitations/${id}/cancel`);
      return response.data;
    } catch (error) {
      console.error(`Failed to cancel invitation #${id}:`, error);
      throw new Error(error.response?.data?.message || "Unable to cancel invitation.");
    }
  },

  async getAdminInvitationDetail(id) {
    try {
      const response = await api.get(`/admin/invitations/detail/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch invitation detail #${id}:`, error);
      throw new Error(error.response?.data?.message || "Unable to load invitation details.");
    }
  },

  async getAllInvitations() {
    try {
      const response = await api.get('/admin/invitations');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch all invitations:", error);
      throw new Error(error.response?.data?.message || "Unable to load invitations list.");
    }
  },

  async getInvitationSummary() {
    try {
      const response = await api.get('/admin/invitations/summary');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch invitation summary stats:", error);
      throw new Error(error.response?.data?.message || "Unable to load invitation metrics.");
    }
  },

  async copyInvitationLink(id) {
    try {
      const response = await api.get(`/admin/invitations/${id}/link`);
      return response.data.link;
    } catch (error) {
      console.error(`Failed to fetch copy link for invitation #${id}:`, error);
      throw new Error(error.response?.data?.message || "Unable to retrieve invitation link.");
    }
  },

  // Phase 3A: Super Admin Governance & Organization Review Hub
  async getStudentManagementStats() {
    try {
      const response = await api.get('/admin/students/stats');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch student governance stats:", error);
      throw new Error(error.response?.data?.message || "Unable to load student governance statistics.");
    }
  },

  async getStudentGovernanceList() {
    try {
      const response = await api.get('/admin/students');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch student governance list:", error);
      throw new Error(error.response?.data?.message || "Unable to load student governance directory.");
    }
  },

  async getStudentGovernanceDetail(id) {
    try {
      const response = await api.get(`/admin/students/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch student governance detail #${id}:`, error);
      throw new Error(error.response?.data?.message || "Unable to load student profile governance data.");
    }
  },

  async getOrganizationReviewStats() {
    try {
      const response = await api.get('/admin/organizations/stats');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch organization review stats:", error);
      throw new Error(error.response?.data?.message || "Unable to load organization review statistics.");
    }
  },

  async getRecommendedOrganizations() {
    try {
      const response = await api.get('/admin/organizations/recommended');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch recommended organizations:", error);
      throw new Error(error.response?.data?.message || "Unable to load recommended organizations list.");
    }
  },

  async getAllOrganizations() {
    try {
      const response = await api.get('/admin/organizations');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch all organizations directory:", error);
      throw new Error(error.response?.data?.message || "Unable to load organizations directory.");
    }
  },

  async getOrganizationReviewDetail(id) {
    try {
      const response = await api.get(`/admin/organizations/review/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch organization review detail #${id}:`, error);
      throw new Error(error.response?.data?.message || "Unable to load organization review breakdown.");
    }
  },

  // ==========================================
  // PHASE 3B: APPLICATIONS & SCHOLARSHIP GOVERNANCE
  // ==========================================
  async getApplicationGovernanceStats() {
    try {
      const response = await api.get('/admin/governance/applications/stats');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch application governance stats:", error);
      throw new Error(error.response?.data?.message || "Unable to load application governance stats.");
    }
  },

  async getApplicationGovernanceList() {
    try {
      const response = await api.get('/admin/governance/applications');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch application governance list:", error);
      throw new Error(error.response?.data?.message || "Unable to load application governance list.");
    }
  },

  async getApplicationGovernanceDetail(id) {
    try {
      const response = await api.get(`/admin/governance/applications/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch application governance detail #${id}:`, error);
      throw new Error(error.response?.data?.message || "Unable to load application governance detail.");
    }
  },

  async getScholarshipGovernanceStats() {
    try {
      const response = await api.get('/admin/governance/scholarships/stats');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch scholarship governance stats:", error);
      throw new Error(error.response?.data?.message || "Unable to load scholarship governance stats.");
    }
  },

  async getScholarshipGovernanceList() {
    try {
      const response = await api.get('/admin/governance/scholarships');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch scholarship governance list:", error);
      throw new Error(error.response?.data?.message || "Unable to load scholarship governance list.");
    }
  },

  async getScholarshipGovernanceDetail(id) {
    try {
      const response = await api.get(`/admin/governance/scholarships/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch scholarship governance detail #${id}:`, error);
      throw new Error(error.response?.data?.message || "Unable to load scholarship governance detail.");
    }
  },

  // ==========================================
  // PHASE 3C: REPORTS & ANALYTICS
  // ==========================================
  async getAnalyticsDashboard() {
    try {
      const response = await api.get('/admin/reports/dashboard');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch analytics dashboard:", error);
      throw new Error(error.response?.data?.message || "Unable to load analytics dashboard.");
    }
  },

  async getStudentAnalytics() {
    try {
      const response = await api.get('/admin/reports/students');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch student analytics:", error);
      throw new Error(error.response?.data?.message || "Unable to load student analytics.");
    }
  },

  async getOrganizationAnalytics() {
    try {
      const response = await api.get('/admin/reports/organizations');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch organization analytics:", error);
      throw new Error(error.response?.data?.message || "Unable to load organization analytics.");
    }
  },

  async getScholarshipAnalytics() {
    try {
      const response = await api.get('/admin/reports/scholarships');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch scholarship analytics:", error);
      throw new Error(error.response?.data?.message || "Unable to load scholarship analytics.");
    }
  },

  async getApplicationAnalytics() {
    try {
      const response = await api.get('/admin/reports/applications');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch application analytics:", error);
      throw new Error(error.response?.data?.message || "Unable to load application analytics.");
    }
  },

  // CSV Exports Helper
  async downloadCsvReport(endpoint, filename) {
    try {
      const response = await api.get(`/admin/reports/export/${endpoint}`, {
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${filename}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(`Failed to export ${filename} CSV:`, error);
      alert(`Failed to download ${filename} CSV report.`);
    }
  },

  // ==========================================
  // PHASE 3D: NOTIFICATIONS & MESSAGING
  // ==========================================
  async getNotificationStats() {
    try {
      const response = await api.get('/admin/notifications/stats');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch notification stats:", error);
      throw new Error(error.response?.data?.message || "Unable to load notification stats.");
    }
  },

  async getNotifications() {
    try {
      const response = await api.get('/admin/notifications');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch notifications list:", error);
      throw new Error(error.response?.data?.message || "Unable to load notifications list.");
    }
  },

  async getNotificationHistory() {
    try {
      const response = await api.get('/admin/notifications/history');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch notification history:", error);
      throw new Error(error.response?.data?.message || "Unable to load notification history.");
    }
  },

  async getNotificationById(id) {
    try {
      const response = await api.get(`/admin/notifications/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch notification #${id}:`, error);
      throw new Error(error.response?.data?.message || "Unable to load notification detail.");
    }
  },

  async createAnnouncement(announcementData) {
    try {
      const response = await api.post('/admin/announcements', announcementData);
      return response.data;
    } catch (error) {
      console.error("Failed to create announcement:", error);
      throw new Error(error.response?.data?.message || "Unable to send announcement broadcast.");
    }
  },

  // ==========================================
  // PHASE 3E: SYSTEM SETTINGS & PLATFORM CONFIGURATION
  // ==========================================
  async getSystemSettings() {
    try {
      const response = await api.get('/admin/settings');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch system settings:", error);
      throw new Error(error.response?.data?.message || "Unable to load system settings.");
    }
  },

  async updateSystemSettings(settingsData) {
    try {
      const response = await api.put('/admin/settings', settingsData);
      return response.data;
    } catch (error) {
      console.error("Failed to update system settings:", error);
      throw new Error(error.response?.data?.message || "Unable to save system settings.");
    }
  },

  async getSystemSettingsAuditHistory() {
    try {
      const response = await api.get('/admin/settings/audit');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch settings audit history:", error);
      throw new Error(error.response?.data?.message || "Unable to load settings audit history.");
    }
  },

  // ==========================================
  // PHASE 3E: AUDIT & COMPLIANCE CENTER
  // ==========================================
  async getAuditStats() {
    try {
      const response = await api.get('/admin/audit/stats');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch audit stats:", error);
      throw new Error(error.response?.data?.message || "Unable to load audit stats.");
    }
  },

  async getAuditEvents() {
    try {
      const response = await api.get('/admin/audit/events');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch audit events:", error);
      throw new Error(error.response?.data?.message || "Unable to load audit events.");
    }
  },

  async getAuditEventById(id) {
    try {
      const response = await api.get(`/admin/audit/events/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch audit event #${id}:`, error);
      throw new Error(error.response?.data?.message || "Unable to load audit event detail.");
    }
  },

  async getSecurityAuditEvents() {
    try {
      const response = await api.get('/admin/audit/security');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch security audit events:", error);
      throw new Error(error.response?.data?.message || "Unable to load security events.");
    }
  },

  async getComplianceAuditEvents() {
    try {
      const response = await api.get('/admin/audit/compliance');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch compliance audit events:", error);
      throw new Error(error.response?.data?.message || "Unable to load compliance events.");
    }
  },

  // ==========================================
  // PHASE 4A: SUPER ADMIN PROFILE & PREFERENCES CENTER
  // ==========================================
  async getAdminProfile() {
    try {
      const response = await api.get('/admin/profile');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch admin profile:", error);
      throw new Error(error.response?.data?.message || "Unable to load admin profile.");
    }
  },

  async updateAdminProfile(profileData) {
    try {
      const response = await api.put('/admin/profile', profileData);
      return response.data;
    } catch (error) {
      console.error("Failed to update admin profile:", error);
      throw new Error(error.response?.data?.message || "Unable to update profile.");
    }
  },

  async changeAdminPassword(passwordData) {
    try {
      const response = await api.put('/admin/profile/password', passwordData);
      return response.data;
    } catch (error) {
      console.error("Failed to change password:", error);
      throw new Error(error.response?.data?.message || "Unable to change password.");
    }
  },

  async getAdminPreferences() {
    try {
      const response = await api.get('/admin/profile/preferences');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch admin preferences:", error);
      throw new Error(error.response?.data?.message || "Unable to load preferences.");
    }
  },

  async updateAdminPreferences(preferencesData) {
    try {
      const response = await api.put('/admin/profile/preferences', preferencesData);
      return response.data;
    } catch (error) {
      console.error("Failed to update admin preferences:", error);
      throw new Error(error.response?.data?.message || "Unable to save preferences.");
    }
  },

  async getAdminActivityTimeline() {
    try {
      const response = await api.get('/admin/profile/activity');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch admin activity timeline:", error);
      throw new Error(error.response?.data?.message || "Unable to load activity timeline.");
    }
  },

  async getAdminActiveSessions() {
    try {
      const response = await api.get('/admin/profile/sessions');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch admin sessions:", error);
      throw new Error(error.response?.data?.message || "Unable to load active sessions.");
    }
  },

  async logoutOtherAdminSessions() {
    try {
      const response = await api.post('/admin/profile/logout-others');
      return response.data;
    } catch (error) {
      console.error("Failed to logout other admin sessions:", error);
      throw new Error(error.response?.data?.message || "Unable to logout other sessions.");
    }
  }
};

export default adminService;
