export function isAllowedAdmin(user) {
  const allowedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(
    allowedEmail &&
    user?.role === 'admin' &&
    user.email?.trim().toLowerCase() === allowedEmail
  );
}
