import React from 'react';
import { Navigate } from 'react-router-dom';
import { getCanonicalRole } from '../../utils/roleUtils';

const StudentProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('eden_auth_token');
  const rawRole = localStorage.getItem('eden_user_role');
  const userRole = getCanonicalRole(rawRole);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const adminRoles = ['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'STUDENT_ADMIN'];
  if (adminRoles.includes(userRole)) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (userRole === 'ORGANIZATION_OWNER') {
    return <Navigate to="/owner/dashboard" replace />;
  }
  if (userRole === 'VERIFIER') {
    return <Navigate to="/verifier/dashboard" replace />;
  }
  if (userRole === 'TRANSACTION_MANAGER') {
    return <Navigate to="/transaction/dashboard" replace />;
  }

  if (userRole !== 'STUDENT') {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default StudentProtectedRoute;
