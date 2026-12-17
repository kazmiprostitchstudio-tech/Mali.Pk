export function isAllowedAdmin(user) {
  const allowedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const isAdminRole = user?.role === 'admin';
  const isAdminEmail = allowedEmail
    ? user?.email?.trim().toLowerCase() === allowedEmail
    : false;
  return isAdminRole || isAdminEmail;
}
