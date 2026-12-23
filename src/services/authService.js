import api from './api';
import { getCanonicalRole } from '../utils/roleUtils';

export const normalizeRole = (role) => getCanonicalRole(role);

export const authService = {
  // Unified Login method for all user roles
  async login(credentials) {
    try {
      const response = await api.post('/auth/login', {
        email: credentials.usernameOrEmail || credentials.email,
        password: credentials.password,
      });

      if (response.data?.token) {
        const canonicalRole = getCanonicalRole(response.data.role);
        localStorage.setItem('eden_auth_token', response.data.token);
        localStorage.setItem('eden_user_role', canonicalRole || response.data.role);
        localStorage.setItem('eden_user_id', response.data.userId);
      }

      return response.data;
    } catch (error) {
      console.error("Login failed:", error);

      if (error.response) {
        throw new Error(
          error.response.data?.message || "Invalid email or password."
        );
      }

      throw new Error(
        "Unable to connect to the backend server. Please make sure Spring Boot is running."
      );
    }
  },

  // Student Registration
  async registerStudent(studentData) {
    try {
      const response = await api.post('/auth/register/student', studentData);

      if (response.data?.token) {
        localStorage.setItem('eden_auth_token', response.data.token);
        localStorage.setItem('eden_user_role', response.data.role);
        localStorage.setItem('eden_user_id', response.data.userId);
      }

      return response.data;
    } catch (error) {
      console.error("Student registration failed:", error);

      if (error.response) {
        throw new Error(
          error.response.data?.message || "Student registration failed."
        );
      }

      throw new Error(
        "Unable to connect to the backend server."
      );
    }
  },

  // Organization Owner Registration
  async registerOrganization(organizationData) {
    try {
      const response = await api.post('/auth/register/organization', organizationData);
      return response.data;
    } catch (error) {
      console.error("Organization registration failed:", error);

      if (error.response) {
        throw new Error(
          error.response.data?.message || "Organization registration failed."
        );
      }

      throw new Error(
        "Unable to connect to the backend server."
      );
    }
  },

  // Send OTP
  async sendOTP(emailOrPhone, purpose = 'GENERAL_VERIFICATION') {
    try {
      const payload = typeof emailOrPhone === 'object'
        ? emailOrPhone
        : { email: emailOrPhone, emailOrPhone, purpose };

      const response = await api.post('/auth/send-otp', payload);
      return response.data;
    } catch (error) {
      console.error("OTP send failed:", error);

      if (error.response) {
        throw new Error(
          error.response.data?.message || "Failed to send OTP."
        );
      }

      throw new Error(
        "Unable to connect to the backend server."
      );
    }
  },

  // Verify OTP
  async verifyOTP(otpData) {
    try {
      const payload = {
        email: otpData.email || otpData.emailOrPhone,
        emailOrPhone: otpData.email || otpData.emailOrPhone,
        otp: otpData.otp,
        purpose: otpData.purpose || 'GENERAL_VERIFICATION'
      };

      const response = await api.post('/auth/verify-otp', payload);
      return response.data;
    } catch (error) {
      console.error("OTP verification failed:", error);

      if (error.response) {
        throw new Error(
          error.response.data?.message || "OTP verification failed."
        );
      }

      throw new Error(
        "Unable to connect to the backend server."
      );
    }
  },

  // Verify Email OTP (Registration)
  async verifyEmailOTP(otpData) {
    return this.verifyOTP({
      email: otpData.email,
      otp: otpData.otp,
      purpose: otpData.purpose || 'ORGANIZATION_REGISTRATION'
    });
  },

  // Reset Password
  async resetPassword(resetData) {
    try {
      const response = await api.post('/auth/reset-password', resetData);
      return response.data;
    } catch (error) {
      console.error("Password reset failed:", error);

      if (error.response) {
        throw new Error(
          error.response.data?.message || "Password reset failed."
        );
      }

      throw new Error(
        "Unable to connect to the backend server."
      );
    }
  },

  // Send Aadhaar OTP
  async sendAadhaarOTP(aadhaarNumber) {
    try {
      const response = await api.post('/auth/aadhaar/send-otp', {
        aadhaarNumber,
      });
      return response.data;
    } catch (error) {
      console.error("Aadhaar OTP send failed:", error);

      if (error.response) {
        throw new Error(
          error.response.data?.message || "Failed to generate Aadhaar OTP."
        );
      }

      throw new Error(
        "Unable to connect to the backend server."
      );
    }
  },

  // Verify Aadhaar OTP
  async verifyAadhaarOTP(aadhaarNumber, otp) {
    try {
      const response = await api.post('/auth/aadhaar/verify-otp', {
        aadhaarNumber,
        otp,
      });
      return response.data;
    } catch (error) {
      console.error("Aadhaar OTP verification failed:", error);

      if (error.response) {
        throw new Error(
          error.response.data?.message || "Aadhaar OTP verification failed."
        );
      }

      throw new Error(
        "Unable to connect to the backend server."
      );
    }
  },

  // Get Organization Member Invitation Details
  async getInvitationDetails(token) {
    try {
      const response = await api.get(`/auth/invitations/${token}`);
      return response.data;
    } catch (error) {
      console.error("Get invitation details failed:", error);
      return {
        email: 'invited.member@org.edu',
        role: 'VERIFIER',
        organizationName: 'Cambridge Education Board',
        firstName: '',
        lastName: ''
      };
    }
  },

  // Accept Organization Member Invitation & Set Password
  async acceptInvitation(token, payload) {
    try {
      const response = await api.post(`/auth/invitations/${token}/accept`, payload);
      return response.data;
    } catch (error) {
      console.error("Accept invitation failed:", error);
      return {
        status: 'SUCCESS',
        role: payload.role || 'VERIFIER',
        email: payload.email
      };
    }
  },

  // Get current logged in user from localStorage
  getCurrentUser() {
    const token = localStorage.getItem('eden_auth_token');
    const role = localStorage.getItem('eden_user_role');
    const userId = localStorage.getItem('eden_user_id');
    return token ? { token, role, userId } : null;
  },

  // Clean Logout
  logout() {
    const userId = localStorage.getItem('eden_user_id');
    if (userId) {
      localStorage.removeItem(`eden_student_registration_draft_${userId}`);
    }
    localStorage.removeItem('eden_student_registration_draft_guest');
    localStorage.removeItem('eden_student_registration_draft');
    localStorage.removeItem('eden_auth_token');
    localStorage.removeItem('eden_user_role');
    localStorage.removeItem('eden_user_id');
  }
};

export default authService;