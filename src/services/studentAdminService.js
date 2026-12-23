import api from './api';

const studentAdminService = {
  getDashboardStats: async () => {
    const res = await api.get('/admin/student-governance/dashboard');
    return res.data;
  },

  getStudentsDirectory: async (search = '', statusFilter = 'ALL', page = 1, pageSize = 10) => {
    const res = await api.get('/admin/student-governance/students', {
      params: { search, statusFilter, page, pageSize }
    });
    return res.data;
  },

  getStudentDetails: async (id) => {
    const res = await api.get(`/admin/student-governance/students/${id}`);
    return res.data;
  },

  getVerificationQueue: async () => {
    const res = await api.get('/admin/student-governance/verification');
    return res.data;
  },

  approveStudent: async (id) => {
    const res = await api.post(`/admin/student-governance/verification/${id}/approve`);
    return res.data;
  },

  rejectStudent: async (id, reason) => {
    const res = await api.post(`/admin/student-governance/verification/${id}/reject`, { reason });
    return res.data;
  },

  requestAdditionalInfo: async (id, message) => {
    const res = await api.post(`/admin/student-governance/verification/${id}/request-info`, { message });
    return res.data;
  },

  getApplicationsOversight: async () => {
    const res = await api.get('/admin/student-governance/applications');
    return res.data;
  },

  getGovernanceReports: async () => {
    const res = await api.get('/admin/student-governance/reports');
    return res.data;
  },

  getNotifications: async (query = '', view = 'ALL') => {
    const res = await api.get('/admin/student-governance/notifications', {
      params: { query, view }
    });
    return res.data;
  },

  sendNotification: async (data) => {
    const res = await api.post('/admin/student-governance/notifications/send', data);
    return res.data;
  },

  getProfile: async () => {
    const res = await api.get('/admin/student-governance/profile');
    return res.data;
  }
};

export default studentAdminService;
