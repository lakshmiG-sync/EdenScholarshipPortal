import api from './api';

const organizationAdminService = {
  // Module 1: Dashboard Stats & Growth
  async getDashboardStats() {
    try {
      const response = await api.get('/admin/org-governance/dashboard');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch Org Governance Dashboard stats:", error);
      throw error.response?.data?.message ? new Error(error.response.data.message) : error;
    }
  },

  // Module 2: Organization Directory (Read-Only)
  async getOrganizationDirectory(query = '', filter = 'ALL', page = 1, size = 5) {
    try {
      const response = await api.get('/admin/org-governance/organizations', {
        params: { query, filter, page, size }
      });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch Org Directory:", error);
      throw error.response?.data?.message ? new Error(error.response.data.message) : error;
    }
  },

  async getOrganizationDetail(id) {
    try {
      const response = await api.get(`/admin/org-governance/organizations/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch Org Detail ID ${id}:`, error);
      throw error.response?.data?.message ? new Error(error.response.data.message) : error;
    }
  },

  // Module 3: Verification Queue (Manual Review Only AI Score < 85)
  async getVerificationQueue() {
    try {
      const response = await api.get('/admin/org-governance/verification');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch Verification Queue:", error);
      throw error.response?.data?.message ? new Error(error.response.data.message) : error;
    }
  },

  async approveOrganization(id) {
    try {
      const response = await api.post(`/admin/org-governance/verification/${id}/approve`);
      return response.data;
    } catch (error) {
      console.error(`Failed to approve Org ID ${id}:`, error);
      throw error.response?.data?.message ? new Error(error.response.data.message) : error;
    }
  },

  async rejectOrganization(id, reason) {
    try {
      const response = await api.post(`/admin/org-governance/verification/${id}/reject`, { reason });
      return response.data;
    } catch (error) {
      console.error(`Failed to reject Org ID ${id}:`, error);
      throw error.response?.data?.message ? new Error(error.response.data.message) : error;
    }
  },

  async requestAdditionalInfo(id, message) {
    try {
      const response = await api.post(`/admin/org-governance/verification/${id}/request-info`, { message });
      return response.data;
    } catch (error) {
      console.error(`Failed to request info for Org ID ${id}:`, error);
      throw error.response?.data?.message ? new Error(error.response.data.message) : error;
    }
  },

  // Module 4: Scholarships Governance (Read-Only)
  async getScholarshipsOverview() {
    try {
      const response = await api.get('/admin/org-governance/scholarships');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch Scholarships Overview:", error);
      throw error.response?.data?.message ? new Error(error.response.data.message) : error;
    }
  },

  // Module 5: Reports & Analytics
  async getGovernanceReports() {
    try {
      const response = await api.get('/admin/org-governance/reports');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch Governance Reports:", error);
      throw error.response?.data?.message ? new Error(error.response.data.message) : error;
    }
  },

  // Module 6: Notifications & Communications
  async getNotifications(query = '', view = 'ALL') {
    try {
      const response = await api.get('/admin/org-governance/notifications', {
        params: { query, view }
      });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch Notifications:", error);
      throw error.response?.data?.message ? new Error(error.response.data.message) : error;
    }
  },

  async sendNotification(organizationName, subject, responseMessage) {
    try {
      const response = await api.post('/admin/org-governance/notifications/send', {
        organizationName,
        subject,
        responseMessage
      });
      return response.data;
    } catch (error) {
      console.error("Failed to send notification:", error);
      throw error.response?.data?.message ? new Error(error.response.data.message) : error;
    }
  },

  // Module 7: Profile
  async getProfile() {
    try {
      const response = await api.get('/admin/org-governance/profile');
      return response.data;
    } catch (error) {
      console.error("Failed to fetch Org Admin profile:", error);
      throw error.response?.data?.message ? new Error(error.response.data.message) : error;
    }
  }
};

export default organizationAdminService;
