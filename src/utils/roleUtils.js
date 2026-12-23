export const getCanonicalRole = (role) => {
  if (!role) return null;
  const upper = String(role).trim().toUpperCase();
  if (upper === 'ADMIN') return 'SUPER_ADMIN';
  // Legacy token roles from before the committee → organization migration.
  // JWTs are short-lived; these aliases keep existing sessions working.
  if (upper === 'COMMITTEE') return 'ORGANIZATION_OWNER';
  if (upper === 'COMMITTEE_VERIFIER') return 'VERIFIER';
  return upper;
};

export const getRouteForRole = (role) => {
  const canonical = getCanonicalRole(role);

  switch (canonical) {
    case 'SUPER_ADMIN':
      return '/admin/dashboard';
    case 'ORGANIZATION_ADMIN':
      return '/admin/organizations';
    case 'STUDENT_ADMIN':
      return '/admin/users';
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
