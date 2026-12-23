import React from 'react';
import { Navigate } from 'react-router-dom';
import { getCanonicalRole } from '../../utils/roleUtils';

const AdminProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('eden_auth_token');
  const rawRole = localStorage.getItem('eden_user_role');
  const userRole = getCanonicalRole(rawRole);

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  const adminRoles = ['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'STUDENT_ADMIN'];
  if (!userRole || !adminRoles.includes(userRole)) {
    if (userRole === 'STUDENT') return <Navigate to="/dashboard" replace />;
    if (userRole === 'ORGANIZATION_OWNER') return <Navigate to="/owner/dashboard" replace />;
    if (userRole === 'VERIFIER') return <Navigate to="/verifier/dashboard" replace />;
    if (userRole === 'TRANSACTION_MANAGER') return <Navigate to="/transaction/dashboard" replace />;
    return <Navigate to="/admin/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const hasPermission = allowedRoles.some(role => {
      const canonicalAllowed = getCanonicalRole(role);
      return userRole === canonicalAllowed || userRole === role;
    });

    if (!hasPermission) {
      return <Navigate to="/admin/login" replace />;
    }
  }

  return children;
};

export default AdminProtectedRoute;
