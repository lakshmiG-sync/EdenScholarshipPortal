import api from './api';

export const studentService = {
  // Student Dashboard
  async getDashboardData() {
    try {
      const res = await api.get('/students/me/dashboard');
      const raw = res.data;

      const stats = {
        applications: raw.totalApplications ?? 0,
        shortlisted: raw.shortlistedCount ?? 0,
        inReview: raw.inReviewCount ?? (raw.currentWorkflowStage === 'UNDER_REVIEW' ? 1 : 0),
        awarded: raw.awardedCount ?? 0
      };

      const upcomingDeadlines = (raw.recommendedScholarships || []).slice(0, 3).map((s, idx) => ({
        id: s.id || idx + 1,
        title: s.title || s.scholarshipName || 'Scholarship Deadline',
        date: s.applicationDeadline || s.deadlineDate || 'Upcoming'
      }));

      const recentActivity = (raw.recentActivity || []).map((act, idx) => ({
        id: idx + 1,
        title: act.title || act.description || 'Account Update',
        date: act.timestamp ? new Date(act.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently'
      }));

      const recommendedScholarships = (raw.recommendedScholarships || []).map((rec, idx) => ({
        id: rec.id || idx + 1,
        title: rec.title || rec.scholarshipName || 'Scholarship Opportunity',
        deadline: rec.applicationDeadline || rec.deadlineDate || 'Open',
        matchScore: rec.matchScore || '95%'
      }));

      return {
        ...raw,
        user: raw.profile || raw.user,
        stats: raw.stats || stats,
        upcomingDeadlines: raw.upcomingDeadlines || upcomingDeadlines,
        recentActivity: raw.recentActivity && raw.recentActivity[0]?.date ? raw.recentActivity : recentActivity,
        recommendedScholarships: raw.recommendedScholarships && raw.recommendedScholarships[0]?.deadline ? raw.recommendedScholarships : recommendedScholarships
      };
    } catch (err) {
      console.error('Failed to fetch student dashboard data:', err);
      throw new Error(err.response?.data?.message || 'Failed to fetch dashboard data from server.');
    }
  },

  // Student Profile
  async getProfile() {
    try {
      const res = await api.get('/students/me/profile');
      return res.data;
    } catch (err) {
      console.error('Failed to fetch student profile:', err);
      throw new Error(err.response?.data?.message || 'Failed to fetch profile from server.');
    }
  },

  async updateProfile(profileData) {
    try {
      const res = await api.put('/students/me/profile', profileData);
      return res.data;
    } catch (err) {
      console.error('Failed to update student profile:', err);
      throw new Error(err.response?.data?.message || 'Failed to update profile on server.');
    }
  },

  // Verification Status DTO
  async getVerificationStatus() {
    try {
      const res = await api.get('/students/me/verification-status');
      return res.data;
    } catch (err) {
      console.error('Failed to fetch verification status:', err);
      throw new Error(err.response?.data?.message || 'Failed to fetch verification status.');
    }
  },

  // Live Selfie Upload
  async uploadSelfie(file) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/student/selfie/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return res.data;
    } catch (err) {
      console.error('Failed to upload selfie:', err);
      throw new Error(err.response?.data?.message || 'Failed to upload selfie image.');
    }
  },

  // Education
  async getEducationList() {
    try {
      const res = await api.get('/students/me/education');
      return res.data;
    } catch (err) {
      console.error('Failed to fetch education list:', err);
      throw new Error(err.response?.data?.message || 'Failed to fetch education records.');
    }
  },

  async addEducation(educationData) {
    try {
      const res = await api.post('/students/me/education', educationData);
      return res.data;
    } catch (err) {
      console.error('Failed to add education:', err);
      throw new Error(err.response?.data?.message || 'Failed to add education record.');
    }
  },

  async updateEducation(id, educationData) {
    try {
      const res = await api.put(`/students/me/education/${id}`, educationData);
      return res.data;
    } catch (err) {
      console.error('Failed to update education:', err);
      throw new Error(err.response?.data?.message || 'Failed to update education record.');
    }
  },

  async deleteEducation(id) {
    try {
      await api.delete(`/students/me/education/${id}`);
    } catch (err) {
      console.error('Failed to delete education:', err);
      throw new Error(err.response?.data?.message || 'Failed to delete education record.');
    }
  },

  // Guardians
  async getGuardianList() {
    try {
      const res = await api.get('/students/me/guardians');
      return res.data;
    } catch (err) {
      console.error('Failed to fetch guardians list:', err);
      throw new Error(err.response?.data?.message || 'Failed to fetch guardians.');
    }
  },

  async addGuardian(guardianData) {
    try {
      const res = await api.post('/students/me/guardians', guardianData);
      return res.data;
    } catch (err) {
      console.error('Failed to add guardian:', err);
      throw new Error(err.response?.data?.message || 'Failed to add guardian.');
    }
  },

  async deleteGuardian(id) {
    try {
      await api.delete(`/students/me/guardians/${id}`);
    } catch (err) {
      console.error('Failed to delete guardian:', err);
      throw new Error(err.response?.data?.message || 'Failed to delete guardian.');
    }
  },

  // Financial Details
  async getFinancialDetails() {
    try {
      const res = await api.get('/students/me/financial');
      return res.data;
    } catch (err) {
      console.error('Failed to fetch financial details:', err);
      throw new Error(err.response?.data?.message || 'Failed to fetch financial details.');
    }
  },

  async updateFinancialDetails(financialData) {
    try {
      const res = await api.put('/students/me/financial', financialData);
      return res.data;
    } catch (err) {
      console.error('Failed to update financial details:', err);
      throw new Error(err.response?.data?.message || 'Failed to update financial details.');
    }
  },

  // Student Documents
  async getDocuments() {
    try {
      const res = await api.get('/students/me/documents');
      return res.data || [];
    } catch (err) {
      console.error('Failed to fetch student documents:', err);
      return [];
    }
  },

  async uploadDocument(formData) {
    try {
      const res = await api.post('/students/me/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return res.data;
    } catch (err) {
      console.error('Failed to upload document:', err);
      throw new Error(err.response?.data?.message || 'Failed to upload document.');
    }
  },

  async deleteDocument(id) {
    try {
      await api.delete(`/students/me/documents/${id}`);
    } catch (err) {
      console.error(`Failed to delete document ${id}:`, err);
      throw new Error(err.response?.data?.message || 'Failed to delete document.');
    }
  },

  // Scholarships & Eligibility Engine
  async getPublishedScholarships() {
    try {
      const res = await api.get('/student/scholarships');
      return res.data;
    } catch (err) {
      console.error('Failed to fetch published scholarships:', err);
      throw new Error(err.response?.data?.message || 'Failed to fetch scholarships.');
    }
  },

  async getScholarshipById(id) {
    try {
      const res = await api.get(`/student/scholarships/${id}`);
      return res.data;
    } catch (err) {
      console.error(`Failed to fetch scholarship ${id}:`, err);
      throw new Error(err.response?.data?.message || 'Failed to fetch scholarship details.');
    }
  },

  async getEligibleScholarships() {
    try {
      const res = await api.get('/student/scholarships/eligible');
      return res.data;
    } catch (err) {
      console.error('Failed to fetch eligible scholarships:', err);
      throw new Error(err.response?.data?.message || 'Failed to fetch eligible scholarships.');
    }
  },

  async getScholarshipEligibility(id) {
    try {
      const res = await api.get(`/student/scholarships/${id}/eligibility`);
      return res.data;
    } catch (err) {
      console.error(`Failed to fetch eligibility for scholarship ${id}:`, err);
      throw new Error(err.response?.data?.message || 'Failed to fetch scholarship eligibility.');
    }
  },

  async applyForScholarship(id) {
    try {
      const res = await api.post(`/student/scholarships/${id}/apply`);
      return res.data;
    } catch (err) {
      console.error(`Failed to apply for scholarship ${id}:`, err);
      throw new Error(err.response?.data?.message || 'Failed to submit scholarship application.');
    }
  },

  // Student Applications (Real DB Data)
  async getMyApplications() {
    try {
      const res = await api.get('/student/applications');
      return res.data || [];
    } catch (err) {
      console.error('Failed to fetch student applications:', err);
      throw new Error(err.response?.data?.message || 'Failed to fetch applications from server.');
    }
  },

  async getActiveApplications() {
    const apps = await this.getMyApplications();
    const activeStatuses = ['SUBMITTED', 'UNDER_REVIEW', 'PENDING_REVIEW', 'DOCUMENTS_REQUESTED', 'IN_REVIEW'];
    return apps.filter(app => activeStatuses.includes((app.status || '').toUpperCase()));
  },

  async getApplicationHistory() {
    const apps = await this.getMyApplications();
    const historyStatuses = ['APPROVED', 'REJECTED', 'DISBURSED', 'WITHDRAWN', 'AWARDED'];
    return apps.filter(app => historyStatuses.includes((app.status || '').toUpperCase()));
  },

  async getApplicationById(id) {
    try {
      const res = await api.get(`/student/applications/${id}`);
      return res.data;
    } catch (err) {
      console.error(`Failed to fetch application ${id}:`, err);
      throw new Error(err.response?.data?.message || 'Failed to fetch application details.');
    }
  },

  // Saved Scholarships
  async getSavedScholarships() {
    try {
      const res = await api.get('/student/scholarships/saved');
      return res.data;
    } catch (err) {
      console.error('Failed to fetch saved scholarships:', err);
      throw new Error(err.response?.data?.message || 'Failed to fetch saved scholarships.');
    }
  },

  async getSavedScholarshipIds() {
    try {
      const res = await api.get('/student/scholarships/saved/ids');
      return new Set(res.data || []);
    } catch (err) {
      console.error('Failed to fetch saved scholarship IDs:', err);
      return new Set();
    }
  },

  async saveScholarship(id) {
    try {
      await api.post(`/student/scholarships/${id}/save`);
    } catch (err) {
      console.error(`Failed to save scholarship ${id}:`, err);
      throw new Error(err.response?.data?.message || 'Failed to save scholarship.');
    }
  },

  async unsaveScholarship(id) {
    try {
      await api.delete(`/student/scholarships/${id}/save`);
    } catch (err) {
      console.error(`Failed to unsave scholarship ${id}:`, err);
      throw new Error(err.response?.data?.message || 'Failed to remove saved scholarship.');
    }
  },

  // Student Organisations
  async getOrganisations(params = {}) {
    try {
      const res = await api.get('/student/organisations', { params });
      return res.data;
    } catch (err) {
      console.error('Failed to fetch organisations:', err);
      throw new Error(err.response?.data?.message || 'Failed to fetch organisations from server.');
    }
  },

  async getOrganisationById(id) {
    try {
      const res = await api.get(`/student/organisations/${id}`);
      return res.data;
    } catch (err) {
      console.error(`Failed to fetch organisation ${id}:`, err);
      throw new Error(err.response?.data?.message || 'Failed to fetch organisation details.');
    }
  },

  async getOrganisationScholarships(id) {
    try {
      const res = await api.get(`/student/organisations/${id}/scholarships`);
      return res.data;
    } catch (err) {
      console.error(`Failed to fetch scholarships for organisation ${id}:`, err);
      throw new Error(err.response?.data?.message || 'Failed to fetch organisation scholarships.');
    }
  },

  // Legacy Alias
  async getDashboardTrustedBoards() {
    return this.getOrganisations();
  },

  // Verifications & Submission
  async getVerifications() {
    try {
      const res = await api.get('/students/me/verifications');
      return res.data;
    } catch (err) {
      console.error('Failed to fetch verifications:', err);
      throw new Error(err.response?.data?.message || 'Failed to fetch verification status.');
    }
  },

  async submitRegistration() {
    try {
      const res = await api.post('/students/me/submit-registration');
      return res.data;
    } catch (err) {
      console.error('Failed to submit registration:', err);
      throw new Error(err.response?.data?.message || 'Failed to submit registration to backend.');
    }
  }
};

export default studentService;
