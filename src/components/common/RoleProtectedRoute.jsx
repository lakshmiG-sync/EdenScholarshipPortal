import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getCanonicalRole } from '../../utils/roleUtils';

/**
 * Canonical role guard for all portal routes.
 * allowedRoles: array of canonical roles permitted to view the subtree.
 * If the authenticated role is not listed, the user is redirected to their own portal.
 */
const RoleProtectedRoute = ({ allowedRoles = [], children }) => {
  const location = useLocation();
  const token = localStorage.getItem('eden_auth_token');
  const userRole = getCanonicalRole(localStorage.getItem('eden_user_role'));

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    // Admins manage the platform from /admin; students from /dashboard.
    return <Navigate to={routeForRole(userRole)} replace />;
  }

  return children;
};

const routeForRole = (role) => {
  switch (role) {
    case 'SUPER_ADMIN':
    case 'ORGANIZATION_ADMIN':
    case 'STUDENT_ADMIN':
      return '/admin/dashboard';
    case 'ORGANIZATION_OWNER':
      return '/owner/dashboard';
    case 'VERIFIER':
      return '/verifier/dashboard';
    case 'TRANSACTION_MANAGER':
      return '/transaction/dashboard';
    case 'STUDENT':
      return '/dashboard';
    default:
      return '/login';
  }
};

export default RoleProtectedRoute;
