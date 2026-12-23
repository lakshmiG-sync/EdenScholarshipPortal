import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Public Phase 1 Pages
import LandingPage from '../pages/Landing/LandingPage';
import DiscoveryPage from '../pages/Discovery/DiscoveryPage';
import TrustedBoardsPage from '../pages/TrustedBoards/TrustedBoardsPage';
import HowItWorksPage from '../pages/HowItWorks/HowItWorksPage';
import FAQPage from '../pages/FAQ/FAQPage';
import Login from '../pages/Auth/Login';
import ForgotPassword from '../pages/Auth/ForgotPassword';
import VerifyEmail from '../pages/Auth/VerifyEmail';
import ResetPassword from '../pages/Auth/ResetPassword';

// Registration Routes
import RegisterRoleSelection from '../pages/Register/RegisterRoleSelection';
import RegisterPage from '../pages/Register/RegisterPage';
import OrganizationOwnerRegisterPage from '../pages/Register/OrganizationRegisterPage';
import OrganizationVerifyEmail from '../pages/Auth/OrganizationVerifyEmail';

// Phase 2 Student Dashboard Layout & Pages
import DashboardLayout from '../components/dashboard/DashboardLayout';
import StudentDashboard from '../pages/Dashboard/StudentDashboard';
import DashboardTrustedBoards from '../pages/Dashboard/DashboardTrustedBoards';
import BoardProfile from '../pages/Dashboard/BoardProfile';
import FindScholarships from '../pages/Dashboard/FindScholarships';
import ScholarshipDetail from '../pages/Dashboard/ScholarshipDetail';

// Applications Sub-pages
import ActiveApplications from '../pages/Dashboard/Applications/ActiveApplications';
import SavedScholarships from '../pages/Dashboard/Applications/SavedScholarships';
import ApplicationHistory from '../pages/Dashboard/Applications/ApplicationHistory';
import ApplicationDetail from '../pages/Dashboard/Applications/ApplicationDetail';

// Profile & Settings
import StudentProfile from '../pages/Dashboard/Profile/StudentProfile';

// Settings Sub-pages
import ProfileSettings from '../pages/Dashboard/Settings/ProfileSettings';
import AccountSettings from '../pages/Dashboard/Settings/AccountSettings';
import NotificationSettings from '../pages/Dashboard/Settings/NotificationSettings';
import SecuritySettings from '../pages/Dashboard/Settings/SecuritySettings';
import LinkedAccounts from '../pages/Dashboard/Settings/LinkedAccounts';

// Phase 4 Platform Owner / Super Admin Portal
import AdminLogin from '../pages/Admin/AdminLogin';
import AdminLayout from '../components/admin/AdminLayout';
import AdminDashboard from '../pages/Admin/AdminDashboard';
import UserManagement from '../pages/Admin/Users/UserManagement';
import UserDetail from '../pages/Admin/Users/UserDetail';
import AdminOrganizations from '../pages/Admin/Organizations/AdminOrganizations';
import AdminOrganizationDetails from '../pages/Admin/Organizations/AdminOrganizationDetails';
import AdminScholarships from '../pages/Admin/Scholarships/AdminScholarships';
import AdminScholarshipDetails from '../pages/Admin/Scholarships/AdminScholarshipDetails';
import AdminApplications from '../pages/Admin/Applications/AdminApplications';
import AdminApplicationDetail from '../pages/Admin/Applications/AdminApplicationDetail';
import OrganizationVerification from '../pages/Admin/Verification/OrganizationVerification';
import AdminDisbursements from '../pages/Admin/Disbursements/AdminDisbursements';
import AdminReportsAnalytics from '../pages/Admin/Reports/AdminReportsAnalytics';
import AdminSystemSettings from '../pages/Admin/Settings/AdminSystemSettings';
import AuditComplianceCenter from '../pages/Admin/Audit/AuditComplianceCenter';
import NotificationsManagement from '../pages/Admin/Notifications/NotificationsManagement';
import AdminProfile from '../pages/Admin/Profile/AdminProfile';
import AdminProtectedRoute from '../components/admin/AdminProtectedRoute';
import AdminManagement from '../pages/Admin/AdminManagement/AdminManagement';
import AcceptInvitation from '../pages/Admin/AdminManagement/AcceptInvitation';
import StudentManagement from '../pages/Admin/StudentManagement/StudentManagement';
import OrganizationReviewHub from '../pages/Admin/OrganizationReviewHub/OrganizationReviewHub';
import StudentProtectedRoute from '../components/dashboard/StudentProtectedRoute';

// Organization Owner Portal Pages
import OwnerPortalLayout from '../components/portals/OwnerPortalLayout';
import OwnerDashboard from '../pages/OwnerDashboard/OwnerDashboard';
import OwnerMemberManagement from '../pages/OwnerMemberManagement/OwnerMemberManagement';
import OwnerVerificationOversight from '../pages/OwnerVerificationOversight/OwnerVerificationOversight';
import OwnerTransactionOversight from '../pages/OwnerTransactionOversight/OwnerTransactionOversight';
import OwnerReports from '../pages/OwnerReports/OwnerReports';
import OwnerNotifications from '../pages/OwnerNotifications/OwnerNotifications';
import OwnerActivityLogs from '../pages/OwnerActivityLogs/OwnerActivityLogs';
import OrganizationOwnerScholarships from '../pages/Owner/Scholarships/OwnerScholarships';
import CreateScholarshipWizard from '../pages/Owner/Scholarships/CreateScholarshipWizard';
import OrganizationOwnerScholarshipDetail from '../pages/Owner/Scholarships/OwnerScholarshipDetail';
import OwnerApplications from '../pages/Owner/Applications/OwnerApplications';
import OwnerApplicationDetail from '../pages/Owner/Applications/OwnerApplicationDetail';
import OrganizationProfile from '../pages/Owner/OrganizationProfile/OrganizationProfile';

// Verifier Portal Layout & Pages
import VerifierPortalLayout from '../components/portals/VerifierPortalLayout';
import VerifierDashboard from '../pages/VerifierDashboard/VerifierDashboard';
import VerificationQueuePage from '../pages/Verifier/VerificationQueuePage';
import VerifierApplicationsPage from '../pages/Verifier/VerifierApplicationsPage';
import VerifierDocumentsPage from '../pages/Verifier/VerifierDocumentsPage';
import VerifierNotificationsPage from '../pages/Verifier/VerifierNotificationsPage';
import VerifierProfilePage from '../pages/Verifier/VerifierProfilePage';
import VerifierSettingsPage from '../pages/Verifier/VerifierSettingsPage';

// Transaction Manager Portal Layout & Pages
import TransactionManagerPortalLayout from '../components/portals/TransactionManagerPortalLayout';
import DisbursementDashboard from '../pages/Disbursement/DisbursementDashboard';
import PaymentQueuePage from '../pages/Disbursement/PaymentQueuePage';
import BatchDisbursementsPage from '../pages/Disbursement/BatchDisbursementsPage';
import TransactionsPage from '../pages/Disbursement/TransactionsPage';
import DisbursementReportsPage from '../pages/Disbursement/DisbursementReportsPage';
import DisbursementAuditLogsPage from '../pages/Disbursement/DisbursementAuditLogsPage';
import DisbursementProfilePage from '../pages/Disbursement/DisbursementProfilePage';
import DisbursementSettingsPage from '../pages/Disbursement/DisbursementSettingsPage';

// Accept Invitation Page
import AcceptInvitationPage from '../pages/AcceptInvitation/AcceptInvitationPage';

// Role guard
import RoleProtectedRoute from '../components/common/RoleProtectedRoute';

// Support Module & Legal Pages
import HelpCenter from '../pages/HelpCenter/HelpCenter';
import ContactUs from '../pages/ContactUs/ContactUs';
import TermsOfUse from '../pages/TermsOfUse/TermsOfUse';
import PrivacyPolicy from '../pages/PrivacyPolicy/PrivacyPolicy';
import RefundPolicy from '../pages/RefundPolicy/RefundPolicy';

// Organization Governance Admin Portal
import OrganizationAdminDashboard from '../pages/OrganizationAdmin/OrganizationAdminDashboard';
import OrganizationDirectory from '../pages/OrganizationAdmin/OrganizationDirectory';
import OrgAdminVerificationCenter from '../pages/OrganizationAdmin/OrganizationVerification';
import OrganizationScholarships from '../pages/OrganizationAdmin/OrganizationScholarships';
import OrganizationReports from '../pages/OrganizationAdmin/OrganizationReports';
import OrganizationNotifications from '../pages/OrganizationAdmin/OrganizationNotifications';
import OrganizationAdminProfile from '../pages/OrganizationAdmin/OrganizationAdminProfile';

// Student Governance Admin Portal
import StudentAdminDashboard from '../pages/StudentAdmin/StudentAdminDashboard';
import StudentDirectory from '../pages/StudentAdmin/StudentDirectory';
import StudentVerification from '../pages/StudentAdmin/StudentVerification';
import StudentApplicationsOversight from '../pages/StudentAdmin/StudentApplicationsOversight';
import StudentReports from '../pages/StudentAdmin/StudentReports';
import StudentNotifications from '../pages/StudentAdmin/StudentNotifications';
import StudentAdminProfile from '../pages/StudentAdmin/StudentAdminProfile';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/scholarships" element={<DiscoveryPage />} />
      <Route path="/trusted-boards" element={<TrustedBoardsPage />} />
      <Route path="/how-it-works" element={<HowItWorksPage />} />
      <Route path="/faq" element={<FAQPage />} />

      {/* Legal & Support */}
      <Route path="/help-center" element={<HelpCenter />} />
      <Route path="/contact-us" element={<ContactUs />} />
      <Route path="/terms-of-use" element={<TermsOfUse />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/refund-policy" element={<RefundPolicy />} />

      {/* Unified Authentication & Role Selection */}
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/register" element={<RegisterRoleSelection />} />
      <Route path="/register/student" element={<RegisterPage />} />
      <Route path="/register/organization" element={<OrganizationOwnerRegisterPage />} />
      <Route path="/register/organization/verify-email" element={<OrganizationVerifyEmail />} />
      <Route path="/organization/verify-email" element={<OrganizationVerifyEmail />} />
      {/* Legacy registration paths */}
      {/* Legacy register paths */}
      <Route path="/register/committee" element={<Navigate to="/register/organization" replace />} />
      <Route path="/register/committee/verify-email" element={<Navigate to="/register/organization/verify-email" replace />} />

      {/* Phase 2 Student Dashboard */}
      <Route path="/dashboard" element={
        <StudentProtectedRoute>
          <DashboardLayout />
        </StudentProtectedRoute>
      }>
        <Route index element={<StudentDashboard />} />
        <Route path="organisations" element={<DashboardTrustedBoards />} />
        <Route path="organisations/:id" element={<BoardProfile />} />
        <Route path="trusted-boards" element={<Navigate to="/dashboard/organisations" replace />} />
        <Route path="trusted-boards/:id" element={<BoardProfile />} />
        <Route path="scholarships" element={<FindScholarships />} />
        <Route path="scholarships/:id" element={<ScholarshipDetail />} />

        {/* Applications */}
        <Route path="applications" element={<Navigate to="/dashboard/applications/active" replace />} />
        <Route path="applications/active" element={<ActiveApplications />} />
        <Route path="applications/saved" element={<SavedScholarships />} />
        <Route path="applications/history" element={<ApplicationHistory />} />
        <Route path="applications/:id" element={<ApplicationDetail />} />

        {/* Profile */}
        <Route path="profile" element={<StudentProfile />} />

        {/* Settings */}
        <Route path="settings" element={<Navigate to="/dashboard/settings/profile" replace />} />
        <Route path="settings/profile" element={<ProfileSettings />} />
        <Route path="settings/account" element={<AccountSettings />} />
        <Route path="settings/notifications" element={<NotificationSettings />} />
        <Route path="settings/security" element={<SecuritySettings />} />
        <Route path="settings/linked-accounts" element={<LinkedAccounts />} />
      </Route>

      {/* ============================================= */}
      {/* ORGANIZATION OWNER PORTAL (canonical routes)  */}
      {/* ============================================= */}
      <Route path="/owner" element={
        <RoleProtectedRoute allowedRoles={['ORGANIZATION_OWNER', 'SUPER_ADMIN']}>
          <OwnerPortalLayout />
        </RoleProtectedRoute>
      }>
        <Route index element={<Navigate to="/owner/dashboard" replace />} />
        <Route path="dashboard" element={<OwnerDashboard />} />
        <Route path="scholarships" element={<OrganizationOwnerScholarships />} />
        <Route path="scholarships/create" element={<CreateScholarshipWizard />} />
        <Route path="scholarships/:id" element={<OrganizationOwnerScholarshipDetail />} />
        <Route path="applications" element={<OwnerApplications />} />
        <Route path="applications/:id" element={<OwnerApplicationDetail />} />
        <Route path="verification-oversight" element={<OwnerVerificationOversight />} />
        <Route path="transaction-oversight" element={<OwnerTransactionOversight />} />
        <Route path="members" element={<OwnerMemberManagement />} />
        <Route path="organization" element={<OrganizationProfile />} />
        <Route path="reports" element={<OwnerReports />} />
        <Route path="notifications" element={<OwnerNotifications />} />
        <Route path="activity" element={<OwnerActivityLogs />} />
      </Route>

      {/* Accept Invitation */}
      <Route path="/accept-invitation" element={<AcceptInvitationPage />} />

      {/* ============================================= */}
      {/* VERIFIER PORTAL (canonical routes)            */}
      {/* ============================================= */}
      <Route path="/verifier" element={
        <RoleProtectedRoute allowedRoles={['VERIFIER', 'ORGANIZATION_OWNER', 'SUPER_ADMIN', 'STUDENT_ADMIN']}>
          <VerifierPortalLayout />
        </RoleProtectedRoute>
      }>
        <Route index element={<Navigate to="/verifier/dashboard" replace />} />
        <Route path="dashboard" element={<VerifierDashboard />} />
        <Route path="queue" element={<VerificationQueuePage />} />
        {/* legacy queue path */}
        <Route path="verification-queue" element={<Navigate to="/verifier/queue" replace />} />
        <Route path="applications" element={<VerifierApplicationsPage />} />
        <Route path="documents" element={<VerifierDocumentsPage />} />
        <Route path="notifications" element={<VerifierNotificationsPage />} />
        <Route path="profile" element={<VerifierProfilePage />} />
        <Route path="settings" element={<VerifierSettingsPage />} />
      </Route>

      {/* ============================================= */}
      {/* TRANSACTION MANAGER PORTAL (canonical routes) */}
      {/* ============================================= */}
      <Route path="/transaction" element={
        <RoleProtectedRoute allowedRoles={['TRANSACTION_MANAGER', 'ORGANIZATION_OWNER', 'SUPER_ADMIN']}>
          <TransactionManagerPortalLayout />
        </RoleProtectedRoute>
      }>
        <Route index element={<Navigate to="/transaction/dashboard" replace />} />
        <Route path="dashboard" element={<DisbursementDashboard />} />
        <Route path="queue" element={<PaymentQueuePage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="batches" element={<BatchDisbursementsPage />} />
        <Route path="reports" element={<DisbursementReportsPage />} />
        <Route path="audit" element={<DisbursementAuditLogsPage />} />
        <Route path="profile" element={<DisbursementProfilePage />} />
        <Route path="settings" element={<DisbursementSettingsPage />} />
      </Route>

      {/* Legacy disbursement paths */}
      <Route path="/disbursement" element={
        <RoleProtectedRoute allowedRoles={['TRANSACTION_MANAGER', 'ORGANIZATION_OWNER', 'SUPER_ADMIN']}>
          <TransactionManagerPortalLayout />
        </RoleProtectedRoute>
      }>
        <Route index element={<Navigate to="/transaction/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/transaction/dashboard" replace />} />
      </Route>
      <Route path="/transaction/payment-queue" element={<Navigate to="/transaction/queue" replace />} />
      <Route path="/transaction/approved-applicants" element={<Navigate to="/transaction/queue" replace />} />
      <Route path="/transaction/bank-details" element={<Navigate to="/transaction/queue" replace />} />
      <Route path="/transaction/history" element={<Navigate to="/transaction/transactions" replace />} />

      {/* Admin Portal */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/accept-invitation" element={<AcceptInvitation />} />

      <Route path="/admin" element={
        <AdminProtectedRoute allowedRoles={['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'STUDENT_ADMIN']}>
          <AdminLayout />
        </AdminProtectedRoute>
      }>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={
          <AdminProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
            <AdminDashboard />
          </AdminProtectedRoute>
        } />
        <Route path="admin-management" element={
          <AdminProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
            <AdminManagement />
          </AdminProtectedRoute>
        } />
        <Route path="students" element={
          <AdminProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
            <StudentManagement />
          </AdminProtectedRoute>
        } />
        <Route path="organizations/review" element={
          <AdminProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
            <OrganizationReviewHub />
          </AdminProtectedRoute>
        } />
        <Route path="users" element={<UserManagement />} />
        <Route path="users/:id" element={<UserDetail />} />
        <Route path="organizations" element={<AdminOrganizations />} />
        <Route path="organizations/:id" element={<AdminOrganizationDetails />} />
        <Route path="scholarships" element={<AdminScholarships />} />
        <Route path="scholarships/:id" element={<AdminScholarshipDetails />} />
        <Route path="applications" element={<AdminApplications />} />
        <Route path="applications/:id" element={<AdminApplicationDetail />} />
        <Route path="verification" element={<OrganizationVerification />} />
        <Route path="disbursements" element={<AdminDisbursements />} />
        <Route path="reports" element={<AdminReportsAnalytics />} />
        <Route path="settings" element={
          <AdminProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <AdminSystemSettings />
          </AdminProtectedRoute>
        } />
        <Route path="audit" element={
          <AdminProtectedRoute allowedRoles={['SUPER_ADMIN']}>
            <AuditComplianceCenter />
          </AdminProtectedRoute>
        } />
        <Route path="notifications" element={<NotificationsManagement />} />
        <Route path="profile" element={<AdminProfile />} />

        {/* Student governance */}
        <Route path="governance/students/dashboard" element={<StudentAdminDashboard />} />
        <Route path="governance/students/students" element={<StudentDirectory />} />
        <Route path="governance/students/verification" element={<StudentVerification />} />
        <Route path="governance/students/applications" element={<StudentApplicationsOversight />} />
        <Route path="governance/students/reports" element={<StudentReports />} />
        <Route path="governance/students/notifications" element={<StudentNotifications />} />
        <Route path="governance/students/profile" element={<StudentAdminProfile />} />

        {/* Organization governance */}
        <Route path="governance/organizations/dashboard" element={<OrganizationAdminDashboard />} />
        <Route path="governance/organizations/organizations" element={<OrganizationDirectory />} />
        <Route path="governance/organizations/verification" element={<OrgAdminVerificationCenter />} />
        <Route path="governance/organizations/scholarships" element={<OrganizationScholarships />} />
        <Route path="governance/organizations/reports" element={<OrganizationReports />} />
        <Route path="governance/organizations/notifications" element={<OrganizationNotifications />} />
        <Route path="governance/organizations/profile" element={<OrganizationAdminProfile />} />
      </Route>

      {/* Committee portal fully retired — legacy bookmarks land on login */}
      <Route path="/committee/*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
